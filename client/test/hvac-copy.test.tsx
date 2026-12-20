import React from 'react'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import HvacLanding, { HvacThanks } from '../src/hvac/HvacPage'
import { PaidAudit } from '../src/paid-audit/PaidAudit'

test('HVAC campaign presents its review, illustrative follow-up and estimate',()=>{
 const html=renderToStaticMarkup(<MemoryRouter><HvacLanding/></MemoryRouter>)
 for(const text of ['Stop Losing Service Calls','Slow Responses.','More Leads Won','Get My Free Review','No payment. No commitment.','DEMONSTRATION','No messages are sent','not actual or guaranteed revenue','current phone number']) assert.ok(html.includes(text),text)
 assert.match(html,/id="audit-form"/)
})
test('HVAC thank-you is distinct and original audit copy remains',()=>{
 const thanks=renderToStaticMarkup(<MemoryRouter><HvacThanks/></MemoryRouter>)
 assert.match(thanks,/Your request is in/)
 const original=renderToStaticMarkup(<MemoryRouter><PaidAudit/></MemoryRouter>)
 assert.match(original,/Get My Free Website Audit/)
 assert.doesNotMatch(original,/Find Out Where You/)
})
