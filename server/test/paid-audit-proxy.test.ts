import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Request } from 'express'
import { paidAuditClientIp } from '../src/services/paid-audit-client-ip'
function req(peer:string, forwarded?:string){return {socket:{remoteAddress:peer},headers:forwarded?{'x-forwarded-for':forwarded}:{}} as unknown as Request}
test('paid limiter requires configured trusted proxy and ignores spoofed leftmost forwarded IP',()=>{assert.equal(paidAuditClientIp(req('10.0.0.2','1.1.1.1, 203.0.113.7, 10.0.0.3'),'10.0.0.0/8',true),'203.0.113.7');assert.equal(paidAuditClientIp(req('10.0.0.2','203.0.113.7'),undefined,true),null);assert.equal(paidAuditClientIp(req('198.51.100.1','203.0.113.7'),'10.0.0.0/8',true),null);assert.equal(paidAuditClientIp(req('10.0.0.2','garbage, 203.0.113.7'),'10.0.0.0/8',true),null);assert.equal(paidAuditClientIp(req('10.0.0.2','203.0.113.7'),'0.0.0.0/0',true),null);assert.equal(paidAuditClientIp(req('127.0.0.1'),undefined,false),'127.0.0.1')})
