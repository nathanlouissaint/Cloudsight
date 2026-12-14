import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { WebsiteAuditLead } from '@prisma/client'
import { WebsiteAuditNotificationService } from '../src/services/website-audit-notification.service'

test('existing website audit notifier retains existing sender, recipient and message semantics',async()=>{
  const original=global.fetch;const saved={...process.env}
  process.env.RESEND_API_KEY='test-key';process.env.EMAIL_FROM='sender@example.test';process.env.WEBSITE_AUDIT_NOTIFICATION_EMAIL='recipient@example.test'
  let body:Record<string,unknown>={}
  try {global.fetch=async (_url,opts)=>{body=JSON.parse(String(opts?.body));return new Response('{}',{status:200})};const lead={firstName:'Ada',lastName:'Example',workEmail:'ada@example.test',company:'Example',websiteUrl:'https://example.test',budgetRange:'Not sure yet',launchTimeline:'Exploring options',companyDescription:'',websiteProblem:'',status:'NEW',createdAt:new Date('2026-01-01Z')} as WebsiteAuditLead;assert.equal(await new WebsiteAuditNotificationService().notifyNewWebsiteAuditLead(lead),'sent');assert.equal(body.from,'sender@example.test');assert.deepEqual(body.to,['recipient@example.test']);assert.match(String(body.text),/Ada Example/)}finally{global.fetch=original;process.env=saved}
})
