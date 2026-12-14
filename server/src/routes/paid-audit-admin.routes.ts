import { Router } from 'express'
import { z } from 'zod'
import { authenticateToken, type AuthenticatedRequest } from '../middleware/auth.middleware'
import { prisma } from '../config/prisma'

const router = Router()
router.use((_req, res, next) => { res.set('Cache-Control','no-store'); next() })
router.use(authenticateToken)
router.use(async (req: AuthenticatedRequest, res, next) => {
  const allowed = (process.env.PAID_AUDIT_ADMIN_USER_IDS || '').split(',').map(x=>x.trim()).filter(Boolean)
  if (!req.user?.userId || !allowed.includes(req.user.userId)) return res.status(403).json({error:'Forbidden'})
  try { if (!await prisma.user.findUnique({where:{id:req.user.userId},select:{id:true}})) return res.status(403).json({error:'Forbidden'}); return next() } catch {return res.status(503).json({error:'Service unavailable'})}
})
const statuses=['new','reviewing','audit delivered','contacted','call booked','qualified','client acquired','closed'] as const
router.get('/leads', async (_req,res) => {try {return res.json({leads:await prisma.auditLead.findMany({orderBy:{createdAt:'desc'},take:1000})})} catch {return res.status(503).json({error:'Lead storage unavailable.'})}})
router.get('/leads.csv', async (_req,res) => {try {
  const leads=await prisma.auditLead.findMany({orderBy:{createdAt:'desc'},take:10000})
  const columns=['id','createdAt','fullName','email','websiteUrl','status','landingPage','referrer','utmSource','utmMedium','utmCampaign','utmContent','utmTerm','campaignId','adsetId','adId','placement','fbclid','consent'] as const
  const cell=(value:unknown)=>{let s=value instanceof Date?value.toISOString():String(value??'');if(/^[\t\r\n ]*[=+\-@]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
  return res.type('text/csv').set('Content-Disposition','attachment; filename="audit-leads.csv"').send([columns.join(','),...leads.map(lead=>columns.map(column=>cell(lead[column])).join(','))].join('\r\n'))
} catch {return res.status(503).json({error:'Lead storage unavailable.'})}})
router.patch('/leads/:id',async (req,res)=>{const parsed=z.object({status:z.enum(statuses)}).strict().safeParse(req.body);if(!parsed.success)return res.status(400).json({error:'Invalid status.'});try{const changed=await prisma.auditLead.updateMany({where:{id:req.params.id},data:{status:parsed.data.status}});if(!changed.count)return res.status(404).json({error:'Lead not found.'});return res.json({updated:true})}catch{return res.status(503).json({error:'Lead storage unavailable.'})}})
export default router
