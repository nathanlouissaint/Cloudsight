import React from 'react'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { HvacThanks } from '../src/hvac/HvacPage'
import pages from '../src/seo/pages.json'

test('HVAC confirmation offers manual follow-up and uses application metadata', () => {
  const html = renderToStaticMarkup(
    <MemoryRouter initialEntries={[{ pathname: '/hvac-lead-recovery/thank-you', state: { hvacSubmitted: true } }]}>
      <HvacThanks />
    </MemoryRouter>
  )
  assert.match(html, /We&#x27;ll contact you about your review\./)
  assert.doesNotMatch(html, /calendly\.com/)
  assert.match(html, /Your HVAC Website Application/)
  assert.match(pages['/hvac-lead-recovery'].title, /Website Application/)
  assert.match(pages['/hvac-lead-recovery/thank-you'].title, /Application Received/)
})

test('Austin confirmation and fallback use their own messaging and return route', () => {
  const confirmed = renderToStaticMarkup(
    <MemoryRouter initialEntries={[{ pathname: '/austin-hvac-lead-recovery/thank-you', state: { hvacSubmitted: true } }]}>
      <HvacThanks austin />
    </MemoryRouter>
  )
  assert.match(confirmed, /Your Austin HVAC Business Review Request Has Been Received/)
  assert.match(confirmed, /We&#x27;ll contact you about your review\./)
  assert.doesNotMatch(confirmed, /calendly\.com/)
  const fallback = renderToStaticMarkup(
    <MemoryRouter initialEntries={['/austin-hvac-lead-recovery/thank-you']}>
      <HvacThanks austin />
    </MemoryRouter>
  )
  assert.match(fallback, /href="\/austin-hvac-lead-recovery#audit-form"/)
  assert.match(pages['/austin-hvac-lead-recovery'].title, /Austin HVAC Business Review/)
})
