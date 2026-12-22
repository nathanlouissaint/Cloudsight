import React from 'react'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import HvacLanding, { HvacThanks, calculateEstimate } from '../src/hvac/HvacPage'
import { PaidAudit, validHvacPhone, hvacContactFields } from '../src/paid-audit/PaidAudit'

const input = { missedCalls:'20', serviceRevenue:'500', bookingRate:'50', recoveryRate:'25' }
test('calculator computes missed and recovered revenue for month and year',()=>{
 assert.deepEqual(calculateEstimate(input), { monthlyMissed:5000, annualMissed:60000, monthlyRecovered:1250, annualRecovered:15000 })
 assert.deepEqual(calculateEstimate({...input, missedCalls:'0'}), { monthlyMissed:0, annualMissed:0, monthlyRecovered:0, annualRecovered:0 })
 assert.equal(calculateEstimate({...input, bookingRate:'12.5', serviceRevenue:'99.5'})?.monthlyMissed, 248.75)
})
test('calculator rejects invalid, out of range, fractional and empty inputs',()=>{
 for(const change of [{missedCalls:''},{missedCalls:'-1'},{missedCalls:'1.5'},{missedCalls:'100001'},{serviceRevenue:'Infinity'},{bookingRate:'101'},{recoveryRate:'-1'}]) assert.equal(calculateEstimate({...input,...change}),null)
})
test('application offer and calculator retain required safeguards',()=>{
 const html=renderToStaticMarkup(<MemoryRouter><HvacLanding/></MemoryRouter>)
 for(const text of ['Get a Free HVAC Website That','Follows Up With Your Leads Automatically.','Monthly management and automation plan required.','Monthly missed calls','Potential annual recovered revenue','Claim Your Free HVAC Website','Phone number','Reply STOP to opt out or HELP for help','ILLUSTRATIVE DEMONSTRATION']) assert.ok(html.includes(text),text)
 assert.match(html,/type="checkbox"/)
 assert.doesNotMatch(html,/type="checkbox"[^>]*checked/)
 assert.doesNotMatch(html,/>Testimonials</)
 assert.match(html,/Imagine This Was Your HVAC Website/)
 assert.match(html,/Simulate Service Request/)
 assert.match(html,/No personal information is collected/)
 assert.ok(html.indexOf('Imagine This Was Your HVAC Website') < html.indexOf('Questions? We&#x27;re here to help.'))
 assert.equal((html.match(/id="audit-form"/g)||[]).length,1)
})
test('confirmation requires successful navigation and audit remains distinct',()=>{
 const direct=renderToStaticMarkup(<MemoryRouter><HvacThanks/></MemoryRouter>)
 assert.doesNotMatch(direct,/Your HVAC Website Application Has Been Received/)
 const confirmed=renderToStaticMarkup(<MemoryRouter initialEntries={[{pathname:'/hvac-lead-recovery/thank-you',state:{hvacSubmitted:true}}]}><HvacThanks/></MemoryRouter>)
 assert.match(confirmed,/Your HVAC Website Application Has Been Received/)
 assert.match(confirmed,/Schedule My Free Website Consultation/)
 assert.match(confirmed,/calendly.com/)
 const original=renderToStaticMarkup(<MemoryRouter><PaidAudit/></MemoryRouter>)
 assert.match(original,/Get Your Free Website Audit/)
})

test('HVAC requires a valid US phone without implying SMS consent',()=>{
 for (const phone of ['', ' ', '123', '1234567890', '+44 20 7946 0958', '312-555-0123 ext 4', '+1+3125550123']) assert.equal(validHvacPhone(phone),false,phone)
 for (const phone of ['3125550123', '(312) 555-0123', '+1 312 555 0123', '13125550123']) assert.equal(validHvacPhone(phone),true,phone)
 assert.deepEqual(hvacContactFields('3125550123', false), {landingPage:'/hvac-lead-recovery',phone:'3125550123',smsConsent:false})
 assert.deepEqual(hvacContactFields('3125550123', true), {landingPage:'/hvac-lead-recovery',phone:'3125550123',smsConsent:true})
 const html=renderToStaticMarkup(<MemoryRouter><HvacLanding/></MemoryRouter>)
 assert.match(html, /id="pa-phone"[^>]*required/)
 assert.doesNotMatch(html, /phone number \(optional\)/i)
 assert.doesNotMatch(html, /type="checkbox"[^>]*checked/)
})
