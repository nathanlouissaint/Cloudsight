import { Router } from 'express'
import { Prisma } from '@prisma/client'
import { prisma } from '../config/prisma'
import { checkPaidAuditBudget, verifyPaidAuditToken } from '../services/paid-audit-protection'
import { leadSchema } from '../services/paid-audit-contract'

type Protection = { budget: typeof checkPaidAuditBudget; verify: typeof verifyPaidAuditToken }
export function createPaidAuditRouter(protection: Protection = { budget: checkPaidAuditBudget, verify: verifyPaidAuditToken }) {
const router = Router()
router.post('/leads', async (request, response) => {
  try { if (!await protection.budget()) return response.status(429).json({error:'Too many attempts. Please try again later.'}) }
  catch { return response.status(503).json({error:'The service is unavailable. Please try again.'}) }
  const parsed = leadSchema.safeParse(request.body)
  const token = request.body?.turnstileToken
  if (!parsed.success || typeof token !== 'string' || !token || token.length > 2048) return response.status(400).json({error:'Please check your details and enter a valid website.'})
  try {
    if (!await protection.budget(parsed.data.email)) return response.status(429).json({error:'Too many attempts. Please try again later.'})
    if (!await protection.verify(token)) return response.status(400).json({error:'Verification failed. Please try again.'})
  } catch { return response.status(503).json({error:'The service is unavailable. Please try again.'}) }
  const {fullName,email,websiteUrl,submissionId,consent,attribution,landingPage} = parsed.data
  const a = consent ? attribution : undefined
  try {
    await prisma.auditLead.create({data:{submissionId,fullName,email,websiteUrl:websiteUrl!,landingPage,consent,referrer:a?.referrer,utmSource:a?.utm_source,utmMedium:a?.utm_medium,utmCampaign:a?.utm_campaign,utmContent:a?.utm_content,utmTerm:a?.utm_term,placement:a?.placement,campaignId:a?.campaign_id,adsetId:a?.adset_id,adId:a?.ad_id,fbclid:a?.fbclid,notification:{create:{}}}})
    return response.status(201).json({created:true})
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      try { const lead = await prisma.auditLead.findUnique({where:{submissionId}}); if (lead && lead.fullName === fullName && lead.email === email && lead.websiteUrl === websiteUrl && lead.landingPage === landingPage) return response.status(200).json({created:false}); return response.status(409).json({error:'Your details changed after an earlier attempt. Please submit again.'}) } catch { return response.status(503).json({error:'We could not confirm your request. Please try again.'}) }
    }
    return response.status(503).json({error:'We could not save your request. Please try again.'})
  }
})
return router
}
export default createPaidAuditRouter()
