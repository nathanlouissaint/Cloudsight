import assert from 'node:assert/strict'
import { test } from 'node:test'
import express from 'express'
import { verifyPaidAuditToken } from '../src/services/paid-audit-protection'
import { createPaidAuditRouter } from '../src/routes/paid-audit.routes'
process.env.PAID_AUDIT_HMAC_SECRET='a-unique-test-secret-that-is-over-32-characters'
process.env.TURNSTILE_SECRET_KEY='test-cloudflare-secret'
process.env.TURNSTILE_EXPECTED_HOSTNAME='example.test'
process.env.PAID_AUDIT_FRONTEND_ORIGIN='https://example.test'
const result = (overrides: object = {}) => new Response(JSON.stringify({success:true,hostname:'example.test',action:'paid_audit',challenge_ts:new Date().toISOString(),...overrides}),{status:200})
function deps(response: Response) { return { claim: async (_digest:string) => true, fetch: (async () => response) as typeof fetch } }
test('verification requires success, expected hostname and action, and unexpired timestamp', async()=>{
 assert.equal(await verifyPaidAuditToken('fresh',deps(result())),true)
 for (const bad of [{success:false},{hostname:'evil.test'},{action:'other'},{challenge_ts:new Date(Date.now()-301000).toISOString()},{challenge_ts:'invalid'}]) assert.equal(await verifyPaidAuditToken('fresh',deps(result(bad))),false)
 assert.equal(await verifyPaidAuditToken('',deps(result())),false)
})
test('concurrent replay cannot reach verification twice',async()=>{
 const claims=new Set<string>();let calls=0
 const d={claim:async (key:string)=>{if(claims.has(key))return false;claims.add(key);return true},fetch:(async()=>{calls++;return result()}) as typeof fetch}
 assert.deepEqual((await Promise.all([verifyPaidAuditToken('token',d),verifyPaidAuditToken('token',d)])).sort(),[false,true]);assert.equal(calls,1)
})
test('verification and redis failures fail closed',async()=>{
 const d={claim:async()=>true,fetch:(async()=>{throw new Error('timeout')}) as typeof fetch}
 await assert.rejects(()=>verifyPaidAuditToken('token',d))
 const app=express();app.use(express.json());app.use('/api/audit',createPaidAuditRouter({budget:async()=>{throw Error('redis')},verify:async()=>true}))
 const server=app.listen(0);await new Promise<void>(r=>server.once('listening',r));const address=server.address();if(!address || typeof address==='string')throw Error('address')
 try{const response=await fetch(`http://127.0.0.1:${address.port}/api/audit/leads`,{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});assert.equal(response.status,503)}finally{await new Promise<void>(r=>server.close(()=>r()))}
})
test('paid route permits only configured origin preflight',async()=>{
 const { default: app } = await import('../src/app')
 const server=app.listen(0);await new Promise<void>(r=>server.once('listening',r));const address=server.address();if(!address || typeof address==='string')throw Error('address')
 try {
  const send=(origin:string)=>fetch(`http://127.0.0.1:${address.port}/api/audit/leads`,{method:'OPTIONS',headers:{Origin:origin,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'content-type'}})
  const ok=await send('https://example.test');assert.equal(ok.status,204);assert.equal(ok.headers.get('access-control-allow-origin'),'https://example.test')
  assert.equal((await send('https://evil.test')).status,403)
 } finally {await new Promise<void>(r=>server.close(()=>r()))}
})
