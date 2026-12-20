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
export const leadSchema = z.object({
  fullName: z.string().trim().min(2).max(120), email: z.string().trim().email().max(254), websiteUrl: z.string().max(2048).transform(normalizeWebsite).refine(Boolean),
  landingPage: z.enum(['/free-website-audit', '/hvac-lead-recovery']).default('/free-website-audit'),
  submissionId: z.string().uuid(), consent: z.boolean(), website: z.string().max(0).optional(),
  attribution: z.object({ referrer: attribution, utm_source: attribution, utm_medium: attribution, utm_campaign: attribution, utm_content: attribution, utm_term: attribution, placement: attribution, campaign_id: attribution, adset_id: attribution, ad_id: attribution, fbclid: attribution }).optional(),
})
