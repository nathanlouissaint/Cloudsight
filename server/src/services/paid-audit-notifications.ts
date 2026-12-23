
import type { PrismaClient } from '@prisma/client'
import { sendResendEmail } from './resend-email.service'

type Config = {
  apiKey: string
  from: string
  to: string
}

export async function deliverNextNotification(
  db: PrismaClient,
  config: Config
) {
  const now = new Date()

  const pending = await db.auditNotification.findFirst({
    where: {
      sentAt: null,
      nextAttemptAt: { lte: now },
      OR: [
        { leaseUntil: null },
        { leaseUntil: { lt: now } }
      ]
    },
    orderBy: {
      createdAt: 'asc'
    }
  })

  if (!pending) {
    return false
  }

  const lease = new Date(now.getTime() + 60_000)

  const claimed = await db.auditNotification.updateMany({
    where: {
      id: pending.id,
      sentAt: null,
      OR: [
        { leaseUntil: null },
        { leaseUntil: { lt: now } }
      ]
    },
    data: {
      leaseUntil: lease,
      attempts: { increment: 1 }
    }
  })

  if (!claimed.count) {
    return false
  }

  try {
    const lead = await db.auditLead.findUniqueOrThrow({
      where: {
        id: pending.leadId
      }
    })

    const isHvac =
      lead.landingPage === '/hvac-lead-recovery'

    // Preserve the existing website-audit notification fields.
    const fields: Array<
      [string, string | null | undefined]
    > = [
      ['Name', lead.fullName],
      ['Email', lead.email],
      ['Website', lead.websiteUrl],
      ['Submitted', lead.createdAt.toISOString()],
      ['Campaign ID', lead.campaignId || lead.utmCampaign],
      ['Advertisement ID', lead.adId || lead.utmContent],
      ['Ad set ID', lead.adsetId || lead.utmTerm],
      ['Placement', lead.placement],
      ['UTM source', lead.utmSource],
      ['UTM medium', lead.utmMedium],
      ['UTM campaign', lead.utmCampaign],
      ['UTM content', lead.utmContent],
      ['UTM term', lead.utmTerm]
    ]

    // Add HVAC-specific contact and consent information.
    if (isHvac) {
      fields.splice(
        2,
        0,
        ['Business name', lead.businessName],
        ['Phone', lead.phone],
        [
          'SMS consent',
          lead.smsConsent ? 'Yes' : 'No'
        ]
      )
    }

    const text = fields
      .map(([key, value]) =>
        `${key}: ${value || 'Not available'}`
      )
      .join('\n')

    // Existing audit notifications retain their original subject.
    const subject = isHvac
      ? 'New CloudSight HVAC Lead Flow Review'
      : 'New CloudSight website audit request'

    await sendResendEmail({
      apiKey: config.apiKey,
      from: config.from,
      to: config.to,
      subject,
      text,
      signal: AbortSignal.timeout(10_000),
      idempotencyKey: `audit-lead/${pending.id}`
    })

    // Mark the notification as sent only after successful delivery.
    await db.auditNotification.updateMany({
      where: {
        id: pending.id,
        leaseUntil: lease,
        sentAt: null
      },
      data: {
        sentAt: new Date(),
        leaseUntil: null
      }
    })
  } catch {
    // Preserve the existing bounded retry behavior.
    const delay = Math.min(
      60 * 60_000,
      60_000 * 2 ** Math.min(pending.attempts, 6)
    )

    await db.auditNotification.updateMany({
      where: {
        id: pending.id,
        leaseUntil: lease,
        sentAt: null
      },
      data: {
        leaseUntil: null,
        nextAttemptAt: new Date(
          Date.now() + delay
        )
      }
    })

    console.error(
      'Audit notification delivery failed; retry scheduled.'
    )
  }

  return true
}

export function startNotificationWorker(
  db: PrismaClient,
  config: Config
) {
  let running = false

  const run = async () => {
    if (running) {
      return
    }

    running = true

    try {
      for (let i = 0; i < 10; i++) {
        if (!await deliverNextNotification(db, config)) {
          break
        }
      }
    } catch {
      console.error(
        'Audit notification worker unavailable.'
      )
    } finally {
      running = false
    }
  }

  // Process pending notifications when the worker starts.
  void run()

  // Continue processing pending notifications every 30 seconds.
  const timer = setInterval(
    () => void run(),
    30_000
  )

  timer.unref()

  return () => clearInterval(timer)
}
