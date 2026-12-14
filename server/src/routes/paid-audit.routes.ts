import { Router } from 'express'
import { createHmac } from 'node:crypto'
import { Prisma } from '@prisma/client'
import { prisma } from '../config/prisma'
import { consumePaidAuditLimit } from '../config/redis'
import { leadSchema } from '../services/paid-audit-contract'
import { paidAuditClientIp } from '../services/paid-audit-client-ip'

export function createPaidAuditRouter(rateLimit = consumePaidAuditLimit) {
const router = Router()
router.post('/leads', async (request, response) => {
  const secret = process.env.AUDIT_REPORT_TOKEN_SECRET
  if (!secret || secret.length < 32) return response.status(503).json({error:'The service is unavailable. Please try again.'})
  const ip=paidAuditClientIp(request,process.env.PAID_AUDIT_TRUSTED_PROXIES,process.env.NODE_ENV === 'production')
  if (!ip) return response.status(503).json({error:'The service is unavailable. Please try again.'})
  const key = 'paid-audit:lead:' + createHmac('sha256', secret).update(ip).digest('hex')
  try { if (await rateLimit(key) > 5) return response.status(429).json({error:'Too many attempts. Please try again later.'}) }
  catch { return response.status(503).json({error:'The service is unavailable. Please try again.'}) }
  const parsed = leadSchema.safeParse(request.body)
  if (!parsed.success) return response.status(400).json({error:'Please check your details and enter a valid website.'})
  const {fullName,email,websiteUrl,submissionId,consent,attribution} = parsed.data
  const a = consent ? attribution : undefined
  try {
    await prisma.auditLead.create({data:{submissionId,fullName,email,websiteUrl:websiteUrl!,consent,referrer:a?.referrer,utmSource:a?.utm_source,utmMedium:a?.utm_medium,utmCampaign:a?.utm_campaign,utmContent:a?.utm_content,utmTerm:a?.utm_term,placement:a?.placement,campaignId:a?.campaign_id,adsetId:a?.adset_id,adId:a?.ad_id,fbclid:a?.fbclid,notification:{create:{}}}})
    return response.status(201).json({created:true})
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      try { const lead = await prisma.auditLead.findUnique({where:{submissionId}}); if (lead && lead.fullName === fullName && lead.email === email && lead.websiteUrl === websiteUrl) return response.status(200).json({created:false}); return response.status(409).json({error:'Your details changed after an earlier attempt. Please submit again.'}) } catch { return response.status(503).json({error:'We could not confirm your request. Please try again.'}) }
    }
    return response.status(503).json({error:'We could not save your request. Please try again.'})
  }
})
return router
}
export default createPaidAuditRouter()
