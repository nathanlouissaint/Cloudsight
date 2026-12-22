import assert from 'node:assert/strict'
import { test } from 'node:test'
import { captureAttribution } from '../src/paid-audit/auditAnalytics'
function storage(){const m=new Map<string,string>();return {getItem:(k:string)=>m.get(k)??null,setItem:(k:string,v:string)=>m.set(k,v),removeItem:(k:string)=>m.delete(k)}}
test('paid attribution respects consent, handles returning visits and clears on rejection',()=>{
 const old={window:globalThis.window,sessionStorage:globalThis.sessionStorage,location:globalThis.location,document:globalThis.document}
 const local=storage(),session=storage();const location={search:'?utm_source=instagram&utm_medium=paid_social&utm_campaign=campaign123&utm_content=ad456&utm_term=set789&placement=feed'}
 Object.assign(globalThis,{window:{localStorage:local},sessionStorage:session,location,document:{referrer:'https://referrer.test/private?secret=hidden'}})
 try { assert.deepEqual(captureAttribution(),{});local.setItem('cloudsight-consent-v1',JSON.stringify({analytics:true,marketing:true}));assert.deepEqual(captureAttribution(),{utm_source:'instagram',utm_medium:'paid_social',utm_campaign:'campaign123',utm_content:'ad456',utm_term:'set789',placement:'feed',campaign_id:'campaign123',ad_id:'ad456',adset_id:'set789',referrer:'https://referrer.test'});location.search='';assert.equal(captureAttribution().ad_id,'ad456');local.setItem('cloudsight-consent-v1',JSON.stringify({analytics:true,marketing:false}));assert.deepEqual(captureAttribution(),{});assert.equal(session.getItem('cloudsight-audit-attribution'),null) } finally { Object.assign(globalThis,old) }
})
