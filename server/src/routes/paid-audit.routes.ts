import { Router } from 'express'
import { Prisma } from '@prisma/client'
import { prisma } from '../config/prisma'
import { checkPaidAuditBudget, verifyPaidAuditToken } from '../services/paid-audit-protection'
import { leadSchema, normalizeUsPhone } from '../services/paid-audit-contract'

type Protection = { budget: typeof checkPaidAuditBudget; verify: typeof verifyPaidAuditToken }
export function createPaidAuditRouter(protection: Protection = { budget: checkPaidAuditBudget, verify: verifyPaidAuditToken }, db: typeof prisma = prisma) {
const router = Router()
router.post('/leads', async (request, response) => {
  try { if (!await protection.budget()) return response.status(429).json({error:'Too many attempts. Please try again later.'}) }
  catch { return response.status(503).json({error:'The service is unavailable. Please try again.'}) }
  const parsed = leadSchema.safeParse(request.body)
  const token = request.body?.turnstileToken
  if (!parsed.success || typeof token !== 'string' || !token || token.length > 2048) return response.status(400).json({error: request.body?.landingPage === '/hvac-lead-recovery' ? 'Please check your application details.' : 'Please check your details and enter a valid website.'})
  try {
    if (!await protection.budget(parsed.data.email)) return response.status(429).json({error:'Too many attempts. Please try again later.'})
    if (!await protection.verify(token)) return response.status(400).json({error:'Verification failed. Please try again.'})
  } catch { return response.status(503).json({error:'The service is unavailable. Please try again.'}) }
  const {fullName,email,submissionId,consent,attribution,landingPage} = parsed.data
  const websiteUrl = parsed.data.websiteUrl
  const businessName = landingPage === '/hvac-lead-recovery' ? parsed.data.businessName! : null
  const phone = parsed.data.phone?.trim() ? normalizeUsPhone(parsed.data.phone) : null
  const smsConsent = parsed.data.smsConsent
  const a = consent ? attribution : undefined
  try {
    await db.auditLead.create({data:{submissionId,fullName,businessName,email,websiteUrl,landingPage,consent,phone,smsConsent,smsConsentAt:smsConsent ? new Date() : null,smsConsentVersion:smsConsent ? 'hvac-sms-v1' : null,smsConsentSource:smsConsent ? landingPage : null,advertisingAngle:a?.advertising_angle,referrer:a?.referrer,utmSource:a?.utm_source,utmMedium:a?.utm_medium,utmCampaign:a?.utm_campaign,utmContent:a?.utm_content,utmTerm:a?.utm_term,placement:a?.placement,campaignId:a?.campaign_id,adsetId:a?.adset_id,adId:a?.ad_id,fbclid:a?.fbclid,notification:{create:{}},...(landingPage === '/hvac-lead-recovery' ? {hvacJobs:{create:[...(smsConsent ? [{kind:'sms_confirmation'}] : []),{kind:'lead_email'},{kind:'sheets_sync'}]}} : {})}})
    return response.status(201).json({created:true})
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      try { const lead = await db.auditLead.findUnique({where:{submissionId}}); if (lead && lead.fullName === fullName && lead.businessName === businessName && lead.email === email && lead.websiteUrl === websiteUrl && lead.landingPage === landingPage && lead.phone === phone && lead.smsConsent === smsConsent) return response.status(200).json({created:false}); return response.status(409).json({error:'Your details changed after an earlier attempt. Please submit again.'}) } catch { return response.status(503).json({error:'We could not confirm your request. Please try again.'}) }
    }
    return response.status(503).json({error:'We could not save your request. Please try again.'})
  }
})
return router
}
export default createPaidAuditRouter()
