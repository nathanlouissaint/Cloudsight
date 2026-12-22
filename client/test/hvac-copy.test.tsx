import React from 'react'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import HvacLanding, { HvacThanks } from '../src/hvac/HvacPage'
import { PaidAudit, validHvacPhone, hvacContactFields } from '../src/paid-audit/PaidAudit'

test('application offer retains required safeguards',()=>{
 const html=renderToStaticMarkup(<MemoryRouter><HvacLanding/></MemoryRouter>)
 for(const text of ['Get a Free HVAC Website That','Follows Up With Your Leads Automatically.','Monthly management and automation plan required.','Claim Your Free HVAC Website','Phone number','Reply STOP to opt out or HELP for help','ILLUSTRATIVE DEMONSTRATION']) assert.ok(html.includes(text),text)
 assert.match(html,/type="checkbox"/)
 assert.doesNotMatch(html,/type="checkbox"[^>]*checked/)
 assert.doesNotMatch(html,/>Testimonials</)
 assert.doesNotMatch(html,/Missed Call Recovery Calculator|How Much Could Missed Calls Be Costing Your Business/)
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
