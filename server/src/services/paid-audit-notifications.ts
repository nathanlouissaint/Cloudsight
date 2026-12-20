import type { PrismaClient } from '@prisma/client'
import { sendResendEmail } from './resend-email.service'

type Config = { apiKey: string; from: string; to: string }
export async function deliverNextNotification(db: PrismaClient, config: Config) {
  const now = new Date()
  const pending = await db.auditNotification.findFirst({ where: { sentAt: null, nextAttemptAt: { lte: now }, OR: [{ leaseUntil: null }, { leaseUntil: { lt: now } }] }, orderBy: { createdAt: 'asc' } })
  if (!pending) return false
  const lease = new Date(now.getTime() + 60_000)
  const claimed = await db.auditNotification.updateMany({ where: { id: pending.id, sentAt: null, OR: [{ leaseUntil: null }, { leaseUntil: { lt: now } }] }, data: { leaseUntil: lease, attempts: { increment: 1 } } })
  if (!claimed.count) return false
  try {
    const lead = await db.auditLead.findUniqueOrThrow({ where: { id: pending.leadId } })
    const text = [ ['Campaign',lead.landingPage === '/hvac-lead-recovery' ? 'HVAC lead recovery' : 'Website audit'], ['Name',lead.fullName], ['Email',lead.email], ['Website',lead.websiteUrl], ['Submitted',lead.createdAt.toISOString()], ['Campaign ID',lead.campaignId || lead.utmCampaign], ['Advertisement ID',lead.adId || lead.utmContent], ['Ad set ID',lead.adsetId || lead.utmTerm], ['Placement',lead.placement], ['UTM source',lead.utmSource], ['UTM medium',lead.utmMedium], ['UTM campaign',lead.utmCampaign], ['UTM content',lead.utmContent], ['UTM term',lead.utmTerm] ].map(([k,v])=>`${k}: ${v || 'Not available'}`).join('\n')
    await sendResendEmail({ apiKey: config.apiKey, from: config.from, to: config.to, subject: 'New CloudSight website audit request', text, signal: AbortSignal.timeout(10_000), idempotencyKey: `audit-lead/${pending.id}` })
    await db.auditNotification.updateMany({ where: { id: pending.id, leaseUntil: lease, sentAt: null }, data: { sentAt: new Date(), leaseUntil: null } })
  } catch {
    const delay = Math.min(60 * 60_000, 60_000 * 2 ** Math.min(pending.attempts, 6))
    await db.auditNotification.updateMany({ where: { id: pending.id, leaseUntil: lease, sentAt: null }, data: { leaseUntil: null, nextAttemptAt: new Date(Date.now() + delay) } })
    console.error('Audit notification delivery failed; retry scheduled.')
  }
  return true
}
export function startNotificationWorker(db: PrismaClient, config: Config) {
  let running = false
  const run = async () => { if (running) return; running = true; try { for (let i=0;i<10;i++) if (!await deliverNextNotification(db, config)) break } catch { console.error('Audit notification worker unavailable.') } finally { running=false } }
  void run(); const timer = setInterval(() => void run(), 30_000); timer.unref()
  return () => clearInterval(timer)
}
