import React from 'react'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MemoryRouter } from 'react-router-dom'
import { renderToStaticMarkup } from 'react-dom/server'
import Demo from '../src/hvac-demo/Demo'
import { makeLead, readLeads, saveLead, updateLeadStatus } from '../src/hvac-demo/state'

test('all demo pages render with fictional business and no actual contact form',()=>{
 for(const path of ['/hvac-demo','/hvac-demo/services','/hvac-demo/services/ac-repair','/hvac-demo/services/heating-repair','/hvac-demo/services/installation','/hvac-demo/services/maintenance','/hvac-demo/about','/hvac-demo/service-areas','/hvac-demo/contact','/hvac-demo/request-service','/hvac-demo/thank-you','/hvac-demo/dashboard']) {
  const html=renderToStaticMarkup(<MemoryRouter initialEntries={[path]}><Demo/></MemoryRouter>)
  assert.match(html,/SUMMIT/); assert.match(html,/FICTIONAL BUSINESS/); assert.doesNotMatch(html,/type="email"|type="tel"/)
 }
})
test('fictional requests and missed calls persist and support status updates',()=>{
 const memory=new Map<string,string>();const storage={getItem:(key:string)=>memory.get(key)??null,setItem:(key:string,value:string)=>{memory.set(key,value)}}
 Object.assign(globalThis,{sessionStorage:storage})
 const request=makeLead('ac-repair','Tomorrow morning','request');saveLead(request)
 const missed={...makeLead('heating-repair','Next available weekday','missed-call'),id:'DEMO-missed'};saveLead(missed)
 assert.equal(readLeads().length,2);assert.equal(readLeads()[0].status,'Follow-up needed')
 assert.equal(updateLeadStatus(request.id,'Contacted').find(lead=>lead.id===request.id)?.status,'Contacted')
 assert.equal(readLeads().find(lead=>lead.id===request.id)?.status,'Contacted')
})

test('request uses a service selector and accessible preset time cards',()=>{
 const html=renderToStaticMarkup(<MemoryRouter initialEntries={['/hvac-demo/request-service']}><Demo/></MemoryRouter>)
 assert.match(html,/id="sd-service"/);assert.match(html,/<fieldset/);assert.match(html,/<legend>Preferred time for a follow-up/)
 for(const label of ['Morning','Afternoon','Evening','Anytime']) assert.match(html,new RegExp(`value="${label}"`))
 assert.equal((html.match(/type="radio"/g)||[]).length,4);assert.equal((html.match(/checked=""/g)||[]).length,1)
 assert.doesNotMatch(html,/type="email"|type="tel"/)
})
