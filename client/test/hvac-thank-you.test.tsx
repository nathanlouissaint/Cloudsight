import React from 'react'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { HvacThanks } from '../src/hvac/HvacPage'
import pages from '../src/seo/pages.json'

test('HVAC confirmation links to the requested consultation and uses application metadata', () => {
  const html = renderToStaticMarkup(
    <MemoryRouter initialEntries={[{ pathname: '/hvac-lead-recovery/thank-you', state: { hvacSubmitted: true } }]}>
      <HvacThanks />
    </MemoryRouter>
  )
  assert.match(html, /https:\/\/calendly\.com\/nathanlouissaint-cloudsightmail\/30min/)
  assert.match(html, /Your HVAC Website Application/)
  assert.match(pages['/hvac-lead-recovery'].title, /Website Application/)
  assert.match(pages['/hvac-lead-recovery/thank-you'].title, /Application Received/)
})
