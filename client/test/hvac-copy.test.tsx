import React from 'react'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import HvacLanding, { HvacThanks, calculateEstimate } from '../src/hvac/HvacPage'
import { PaidAudit } from '../src/paid-audit/PaidAudit'

const input = { missedCalls:'20', serviceRevenue:'500', bookingRate:'50', recoveryRate:'25' }
test('calculator computes missed and recovered revenue for month and year',()=>{
 assert.deepEqual(calculateEstimate(input), { monthlyMissed:5000, annualMissed:60000, monthlyRecovered:1250, annualRecovered:15000 })
 assert.deepEqual(calculateEstimate({...input, missedCalls:'0'}), { monthlyMissed:0, annualMissed:0, monthlyRecovered:0, annualRecovered:0 })
 assert.equal(calculateEstimate({...input, bookingRate:'12.5', serviceRevenue:'99.5'})?.monthlyMissed, 248.75)
})
test('calculator rejects invalid, out of range, fractional and empty inputs',()=>{
 for(const change of [{missedCalls:''},{missedCalls:'-1'},{missedCalls:'1.5'},{missedCalls:'100001'},{serviceRevenue:'Infinity'},{bookingRate:'101'},{recoveryRate:'-1'}]) assert.equal(calculateEstimate({...input,...change}),null)
})
test('calculator is ungated and report limitations are clear',()=>{
 const html=renderToStaticMarkup(<MemoryRouter><HvacLanding/></MemoryRouter>)
 for(const text of ['How Much Money Are Your','Missed Calls Costing You?','Monthly missed calls','Potential annual recovered revenue','Report generation and delivery are not yet available','Send My Free Recovery Report','Mobile phone number (optional)','Reply STOP to opt out or HELP for help']) assert.ok(html.includes(text),text)
 assert.ok(html.indexOf('id="calculator"') < html.indexOf('id="audit-form"'))
 assert.match(html,/type="checkbox"/)
 assert.doesNotMatch(html, /type="checkbox"[^>]*checked/)
 assert.match(html,/Send My Free Recovery Report/)
 assert.doesNotMatch(html,/>Testimonials</)
})
test('thank-you offers a review and original audit remains distinct',()=>{
 const thanks=renderToStaticMarkup(<MemoryRouter><HvacThanks/></MemoryRouter>)
 assert.match(thanks,/Now That You Know What You Could Be Losing/)
 assert.match(thanks,/Book My Free Recovery Review/)
 assert.match(thanks,/calendly.com/)
 const original=renderToStaticMarkup(<MemoryRouter><PaidAudit/></MemoryRouter>)
 assert.match(original,/Get Your Free Website Audit/)
})
