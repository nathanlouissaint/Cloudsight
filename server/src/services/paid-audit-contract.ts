import { z } from 'zod'

export function normalizeWebsite(value: string): string | null {
  try {
    const input = value.trim()
    if (!input || /\s/.test(input) || /^(?!https?:\/\/)[a-z][a-z0-9+.-]*:\/\//i.test(input)) return null
    const url = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`)
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.port || !url.hostname.includes('.') || url.hostname.endsWith('.') || !/^[a-z0-9.-]+$/i.test(url.hostname) || url.hostname.split('.').some(part => !part || part.startsWith('-') || part.endsWith('-')) || /^\d+(\.\d+){3}$/.test(url.hostname)) return null
    url.hash = ''; url.search = ''
    return url.toString()
  } catch { return null }
}
const attribution = z.string().max(200).optional().default('')
export function normalizeUsPhone(value: string): string | null {
  if (!/^[+\d\s().-]+$/.test(value)) return null
  if (value.includes('+') && !/^\s*\+1[\d\s().-]*$/.test(value)) return null
  const digits = value.replace(/\D/g, '')
  const national = digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits
  return /^[2-9]\d{2}[2-9]\d{6}$/.test(national) ? `+1${national}` : null
}
export const leadSchema = z.object({
  fullName: z.string().trim().min(2).max(120), businessName: z.string().trim().max(120).optional(), email: z.string().trim().email().max(254), websiteUrl: z.string().max(2048).optional(),
  landingPage: z.enum(['/free-website-audit', '/hvac-lead-recovery']).default('/free-website-audit'),
  submissionId: z.string().uuid(), consent: z.boolean(), website: z.string().max(0).optional(),
  phone: z.string().max(30).optional(), smsConsent: z.boolean().optional().default(false),
  attribution: z.object({ referrer: attribution, utm_source: attribution, utm_medium: attribution, utm_campaign: attribution, utm_content: attribution, utm_term: attribution, placement: attribution, campaign_id: attribution, adset_id: attribution, ad_id: attribution, fbclid: attribution, advertising_angle: attribution }).optional(),
}).superRefine((data, ctx) => {
  const phone = data.phone?.trim()
  const website = data.websiteUrl?.trim()
  if (data.landingPage === '/hvac-lead-recovery' && (!data.businessName || data.businessName.length < 2)) ctx.addIssue({code:'custom', path:['businessName'], message:'Enter your business name.'})
  if (data.landingPage === '/hvac-lead-recovery' && !phone) ctx.addIssue({code:'custom', path:['phone'], message:'Enter a valid US phone number.'})
  if ((data.landingPage !== '/hvac-lead-recovery' && !website) || (website && !normalizeWebsite(website))) ctx.addIssue({code:'custom', path:['websiteUrl'], message:'Enter a valid website.'})
  if (data.landingPage !== '/hvac-lead-recovery' && (phone || data.smsConsent)) ctx.addIssue({code:'custom', message:'Phone is only supported for HVAC requests.'})
  if ((phone && !normalizeUsPhone(phone)) || (data.smsConsent && !phone)) ctx.addIssue({code:'custom', message:'Enter a valid US phone number for SMS consent.'})
}).transform(data => ({...data, websiteUrl: data.websiteUrl?.trim() ? normalizeWebsite(data.websiteUrl) : null}))
