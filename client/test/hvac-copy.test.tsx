import React from 'react'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import HvacLanding, { HvacThanks, calculateEstimate } from '../src/hvac/HvacPage'
import { PaidAudit } from '../src/paid-audit/PaidAudit'

test('HVAC page presents the offer, illustrative demo, and scoped CTAs',()=>{
 const html=renderToStaticMarkup(<MemoryRouter><HvacLanding/></MemoryRouter>)
 for(const text of ['Get More Jobs on the Schedule','Without Wasting More Money on Marketing.','Get My Free Lead Flow Review','No payment. No commitment.','DEMONSTRATION','No messages are sent','Hypothetical revenue, not profit','Know Who&#x27;s Behind the Work.']) assert.ok(html.includes(text),text)
 assert.match(html,/id="audit-form"/)
 assert.match(html,/Mobile phone number \(optional\)/)
 assert.match(html,/Reply STOP to opt out or HELP for help/)
 assert.match(html,/href="\/terms"/)
 assert.ok((html.match(/href="#audit-form"/g)||[]).length>=3)
})
test('calculator handles decimals, empty values, boundaries and invalid numbers',()=>{
 assert.equal(calculateEstimate({inquiries:'100',missed:'20',recovery:'25',value:'500'}),2500)
 assert.ok(Math.abs(calculateEstimate({inquiries:'10.5',missed:'20.5',recovery:'50',value:'99.5'})! - 107.086875) < 1e-9)
 for(const values of [{inquiries:'',missed:'20',recovery:'25',value:'500'},{inquiries:'1',missed:'101',recovery:'25',value:'500'},{inquiries:'-1',missed:'20',recovery:'25',value:'500'},{inquiries:'1',missed:'20',recovery:'25',value:'Infinity'}]) assert.equal(calculateEstimate(values),null)
 assert.equal(calculateEstimate({inquiries:'0',missed:'100',recovery:'100',value:'0'}),0)
})
test('HVAC thank-you and original audit remain distinct',()=>{
 const thanks=renderToStaticMarkup(<MemoryRouter><HvacThanks/></MemoryRouter>)
 assert.match(thanks,/Your HVAC Lead Flow Review Has Been Requested/)
 const original=renderToStaticMarkup(<MemoryRouter><PaidAudit/></MemoryRouter>)
 assert.match(original,/Get Your Free Website Audit/)
 assert.doesNotMatch(original,/Get Your Free HVAC Lead Flow Review/)
})

test('HVAC proof uses labeled demonstrations without unrelated portfolios or fictional reviews',()=>{
 const html=renderToStaticMarkup(<MemoryRouter><HvacLanding/></MemoryRouter>)
 for(const text of ['Build Trust','Get More Customer Inquiries','Follow Up With Customers','ILLUSTRATIVE BOOKING EXAMPLE','Built for HVAC business owners.','Personalized business review.']) assert.ok(html.includes(text),text)
 assert.doesNotMatch(html,/100\+ sample reviews|SAMPLE — DESIGN PREVIEW ONLY|Forma|Aether|Our old website didn/)
})

test('review overview follows the hero and links to the form',()=>{
 const html=renderToStaticMarkup(<MemoryRouter><HvacLanding/></MemoryRouter>)
 const overview=html.indexOf('Find Out Where You&#x27;re Losing Jobs.')
 assert.ok(overview > html.indexOf('id="audit-form"'))
 assert.ok(overview < html.indexOf('The Bills Don&#x27;t Stop'))
 for (const text of ['Google Visibility','Website Performance','Customer Follow-Up','Personalized Action Plan','30 minutes. No payment. No commitment.']) assert.ok(html.includes(text),text)
 assert.doesNotMatch(html,/>Testimonials<|Preview testimonials/i)
 assert.doesNotMatch(html.replace(/<[^>]*>/g, ' '), /\bcrew\b/i)
})
