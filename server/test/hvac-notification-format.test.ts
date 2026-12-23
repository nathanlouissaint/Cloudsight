import assert from 'node:assert/strict'
import { deliverNextNotification } from '../src/services/paid-audit-notifications'

async function main() {
  const original = globalThis.fetch
  let calls = 0
  const payloads: any[] = []
  globalThis.fetch = async (url, init) => {
    calls++
    assert.equal(String(url), 'https://api.resend.com/emails')
    assert.equal(new Headers(init?.headers).get('idempotency-key'), 'audit-lead/test-notification')
    payloads.push(JSON.parse(String(init?.body)))
    return new Response('{}', { status: 200 })
  }
  try {
    for (const landingPage of ['/hvac-lead-recovery', '/free-website-audit']) {
      const updates: any[] = []
      const db: any = {
        auditNotification: { findFirst: async () => ({ id: 'test-notification', leadId: 'test-lead', attempts: 0 }), updateMany: async (input: any) => { updates.push(input); return { count: 1 } } },
        auditLead: { findUniqueOrThrow: async () => ({ landingPage, fullName: 'Alex Example', email: 'alex@example.test', businessName: 'Example HVAC', phone: '5555550123', smsConsent: false, websiteUrl: null, createdAt: new Date('2026-01-01T00:00:00Z'), campaignId: 'test-campaign', adId: 'test-ad' }) }
      }
      assert.equal(await deliverNextNotification(db, { apiKey: 'fake', from: 'from@example.test', to: 'to@example.test' }), true)
      assert.equal(updates.length, 2)
      assert.ok(updates[1].data.sentAt instanceof Date)
    }
    assert.equal(calls, 2)
    assert.equal(payloads[0].subject, 'New CloudSight HVAC Lead Flow Review')
    for (const text of ['Business name: Example HVAC', 'Phone: 5555550123', 'SMS consent: No', 'Campaign ID: test-campaign', 'Advertisement ID: test-ad']) assert.ok(payloads[0].text.includes(text), text)
    assert.equal(payloads[1].subject, 'New CloudSight website audit request')
    assert.equal(payloads[1].text.includes('Business name:'), false)
    assert.equal(payloads[1].text.includes('SMS consent:'), false)
    assert.ok(payloads[1].text.includes('Campaign ID: test-campaign'))
    console.log('PASS: HVAC and website-audit notifications; mocked fetch intercepted both requests; no network or email sent')
  } finally { globalThis.fetch = original }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
