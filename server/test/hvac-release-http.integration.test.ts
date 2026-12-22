
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { test } from 'node:test'
import express from 'express'
import { PrismaClient } from '@prisma/client'
import { createPaidAuditRouter } from '../src/routes/paid-audit.routes'

const url = process.env.DATABASE_URL

if (!url) {
  throw new Error('DATABASE_URL required')
}

const target = new URL(url)

if (
  !['postgresql:', 'postgres:'].includes(target.protocol) ||
  target.hostname !==
    'ep-summer-wind-blpcyvyv.c-17.us-east-1.aws.neon.tech' ||
  target.pathname !== '/neondb' ||
  (target.port && target.port !== '5432')
) {
  throw new Error('STOP: Unapproved database target')
}

test('HVAC release HTTP persistence and cleanup', async () => {
  const db = new PrismaClient()
  const submissionId = randomUUID()

  const app = express()
  app.use(express.json())

  app.use(
    '/api/audit',
    createPaidAuditRouter(
      {
        budget: async () => true,
        verify: async () => true
      },
      db
    )
  )

  const server = app.listen(0, '127.0.0.1')

  try {
    await new Promise<void>((resolve, reject) => {
      if (server.listening) return resolve()
      server.once('listening', resolve)
      server.once('error', reject)
    })

    const address = server.address()

    if (!address || typeof address === 'string') {
      throw new Error('Missing local server address')
    }

    const endpoint =
      `http://127.0.0.1:${address.port}/api/audit/leads`

    const payload = {
      submissionId,
      fullName: 'Fictional HVAC Owner',
      businessName: 'Fictional HVAC Test',
      email: `hvac-${submissionId}@example.test`,
      phone: '(312) 555-0199',
      websiteUrl: '',
      landingPage: '/hvac-lead-recovery',
      consent: false,
      smsConsent: false,
      turnstileToken: 'synthetic-token'
    }

    const post = (body: unknown) =>
      fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(10000)
      })

    // Create a fictional HVAC lead through HTTP.
    const response = await post(payload)

    assert.equal(response.status, 201)
    assert.deepEqual(await response.json(), {
      created: true
    })

    const lead = await db.auditLead.findUniqueOrThrow({
      where: { submissionId },
      include: {
        hvacJobs: true,
        notification: true
      }
    })

    assert.equal(lead.businessName, payload.businessName)
    assert.equal(lead.phone, '+13125550199')
    assert.equal(lead.websiteUrl, null)
    assert.equal(lead.smsConsent, false)
    assert.equal(lead.smsConsentAt, null)
    assert.ok(lead.notification)

    assert.deepEqual(
      lead.hvacJobs.map(job => job.kind).sort(),
      ['lead_email', 'sheets_sync']
    )

    // Identical submission must be idempotent.
    const duplicate = await post(payload)

    assert.equal(duplicate.status, 200)
    assert.deepEqual(await duplicate.json(), {
      created: false
    })

    // Changed submission with the same ID must conflict.
    const changed = await post({
      ...payload,
      businessName: 'Different Fictional HVAC'
    })

    assert.equal(changed.status, 409)

    // Invalid HVAC phone must be rejected.
    const invalid = await post({
      ...payload,
      phone: '123'
    })

    assert.equal(invalid.status, 400)

    // Verify no duplicate lead was created.
    assert.equal(
      await db.auditLead.count({
        where: { submissionId }
      }),
      1
    )
  } finally {
    try {
      await db.auditLead.deleteMany({
        where: { submissionId }
      })

      assert.equal(
        await db.auditLead.count({
          where: { submissionId }
        }),
        0
      )
    } finally {
      await new Promise<void>((resolve, reject) => {
        server.close(error => {
          if (error) reject(error)
          else resolve()
        })
      })

      await db.$disconnect()
    }
  }
})

