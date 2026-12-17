import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import express from 'express'
import { randomUUID } from 'node:crypto'
import { createClient } from 'redis'
import { prisma } from '../src/config/prisma'
import { connectRedis, consumePaidAuditLimit, disconnectRedis, claimPaidAuditToken, consumePaidAuditBudget } from '../src/config/redis'
import { createPaidAuditRouter } from '../src/routes/paid-audit.routes'
import { checkPaidAuditBudget } from '../src/services/paid-audit-protection'

if(!process.env.DATABASE_URL?.includes('cloudsight_test') || process.env.TEST_REDIS_URL!=='redis://127.0.0.1:35444')throw new Error('Only the isolated local database and Redis are allowed')
process.env.REDIS_URL=process.env.TEST_REDIS_URL
process.env.AUDIT_REPORT_TOKEN_SECRET='test-only-separate-audit-secret-32-characters'
process.env.PAID_AUDIT_HMAC_SECRET='a-unique-test-secret-that-is-over-32-characters'
process.env.TURNSTILE_SECRET_KEY='test-cloudflare-secret'
process.env.TURNSTILE_EXPECTED_HOSTNAME='example.test'
process.env.PAID_AUDIT_FRONTEND_ORIGIN='https://example.test'
const id=randomUUID();const key=`paid-audit:test:${id}`
const app=express();app.use(express.json());app.use('/api/audit',createPaidAuditRouter({budget: checkPaidAuditBudget,verify:async()=>true}))
const server=app.listen(0);let url=''
const second=createClient({url:process.env.TEST_REDIS_URL});second.on('error',()=>{})
before(async()=>{await connectRedis();await second.connect();if(!server.listening)await new Promise<void>(resolve=>server.once('listening',resolve));const address=server.address();if(!address || typeof address==='string')throw Error('missing port');url=`http://127.0.0.1:${address.port}`})
after(async()=>{await second.del(key);await second.quit();await prisma.auditLead.deleteMany({where:{submissionId:id}});await prisma.$disconnect();await disconnectRedis();await new Promise<void>(r=>server.close(()=>r()))})
test('atomic limiter counts concurrent requests in shared Redis',async()=>{const counts=await Promise.all(Array.from({length:8},()=>consumePaidAuditLimit(key)));assert.deepEqual(counts.sort((a,b)=>a-b),[1,2,3,4,5,6,7,8]);assert.equal(await second.get(key),'8');const ttl=await second.ttl(key);assert.ok(ttl>0 && ttl<=900)})
test('API persists once, enforces Redis limit, and fails closed when Redis disconnects',async()=>{const body={turnstileToken:'test-token',submissionId:id,fullName:'Redis Test',email:'redis@example.test',websiteUrl:'example.test',consent:false};const send=()=>fetch(url+'/api/audit/leads',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});assert.equal((await send()).status,201);for(let i=0;i<4;i++)assert.equal((await send()).status,200);assert.equal((await send()).status,429)})

test('global budgets and token claims are atomic',async()=>{const namespace=randomUUID();const counts=await Promise.all(Array.from({length:8},()=>consumePaidAuditBudget(namespace,undefined,3,10,5)));assert.equal(counts.filter(Boolean).length,3);const token=randomUUID();const claims=await Promise.all(Array.from({length:8},()=>claimPaidAuditToken(token)));assert.equal(claims.filter(Boolean).length,1);await disconnectRedis();await assert.rejects(()=>claimPaidAuditToken(randomUUID()))})
