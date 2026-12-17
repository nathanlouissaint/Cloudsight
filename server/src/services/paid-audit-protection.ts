import { createHmac, randomUUID } from 'node:crypto'
import { consumePaidAuditBudget, claimPaidAuditToken } from '../config/redis'

const action = 'paid_audit'
function positive(name: string, fallback: number) {
  const raw = process.env[name]
  if (!raw) return fallback
  if (!/^[1-9]\d*$/.test(raw) || !Number.isSafeInteger(Number(raw))) throw new Error('Invalid rate limit configuration')
  return Number(raw)
}
export function paidAuditConfig() {
  const secret = process.env.PAID_AUDIT_HMAC_SECRET || ''
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY || ''
  const hostname = process.env.TURNSTILE_EXPECTED_HOSTNAME || ''
  const origin = process.env.PAID_AUDIT_FRONTEND_ORIGIN || ''
  let parsed: URL
  try { parsed = new URL(origin) } catch { throw new Error('Invalid paid audit origin') }
  if (parsed.protocol !== 'https:' || parsed.origin !== origin || parsed.hostname !== hostname || secret.length < 32 || !turnstileSecret || secret === process.env.JWT_SECRET || secret === process.env.AUDIT_REPORT_TOKEN_SECRET || secret === turnstileSecret) throw new Error('Invalid paid audit security configuration')
  return { secret, turnstileSecret, hostname, origin,
    burst: positive('PAID_AUDIT_GLOBAL_BURST_LIMIT', 30), sustained: positive('PAID_AUDIT_GLOBAL_SUSTAINED_LIMIT', 300), email: positive('PAID_AUDIT_EMAIL_LIMIT', 5) }
}
export async function checkPaidAuditBudget(email?: string) {
  const c = paidAuditConfig()
  const digest = email ? createHmac('sha256', c.secret).update(email.trim().toLowerCase()).digest('hex') : undefined
  const namespace = createHmac('sha256', c.secret).update('paid-audit-budget').digest('hex')
  return consumePaidAuditBudget(namespace, digest, c.burst, c.sustained, c.email)
}
export async function verifyPaidAuditToken(token: string, deps = { claim: claimPaidAuditToken, fetch: globalThis.fetch }) {
  const c = paidAuditConfig()
  if (!token || token.length > 2048) return false
  const digest = createHmac('sha256', c.secret).update(token).digest('hex')
  if (!await deps.claim(digest)) return false
  const response = await deps.fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST', headers: { 'content-type': 'application/json' }, signal: AbortSignal.timeout(5000),
    body: JSON.stringify({ secret: c.turnstileSecret, response: token, idempotency_key: randomUUID() }),
  })
  if (!response.ok) throw new Error('Turnstile unavailable')
  const data: unknown = await response.json()
  if (!data || typeof data !== 'object') throw new Error('Invalid verification response')
  const result = data as { success?: boolean; hostname?: string; action?: string; challenge_ts?: string }
  const issued = Date.parse(result.challenge_ts || '')
  return result.success === true && result.hostname === c.hostname && result.action === action && Number.isFinite(issued) && issued <= Date.now() + 30000 && Date.now() - issued <= 300000
}
