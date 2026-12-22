import React from 'react'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { PaidAudit, AuditThanks } from '../src/paid-audit/PaidAudit'

test('paid audit renders the requested form and single header CTA',()=>{const html=renderToStaticMarkup(<MemoryRouter><PaidAudit/></MemoryRouter>);for(const label of ['Full name','Email address','Website URL','Get My Free Website Audit'])assert.ok(html.includes(label));assert.match(html,/href="#audit-form"/);assert.ok(!html.includes('Phone number'))})
test('thank-you offers an optional booking link',()=>{const html=renderToStaticMarkup(<MemoryRouter><AuditThanks/></MemoryRouter>);assert.match(html,/Your website audit request is in/);assert.match(html,/calendly\.com/);assert.doesNotMatch(html,/audit-form/)})
