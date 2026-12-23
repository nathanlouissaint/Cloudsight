import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createGa4Tracker } from '../src/lib/ga4'
import { analytics } from '../src/lib/analytics'
import { trackAudit } from '../src/paid-audit/auditAnalytics'

test('GA4 loads once after consent and sends one sanitized page view per navigation', () => {
  const saved = { window: globalThis.window, location: globalThis.location, document: globalThis.document }
  const scripts: Array<{ src?: string }> = []
  let allowed = false
  const browser: any = { localStorage: { getItem: () => JSON.stringify({ analytics: allowed, marketing: false }) } }
  Object.assign(globalThis, {
    window: browser,
    location: { origin: 'https://example.test', pathname: '/hvac-lead-recovery', search: '?email=person@example.test' },
    document: { referrer: 'https://referrer.test/private/person@example.test', createElement: () => ({}), head: { append: (script: { src?: string }) => scripts.push(script) } }
  })
  try {
    const ga = createGa4Tracker(() => 'G-TEST', () => allowed)
    ga.pageView('/hvac-lead-recovery')
    assert.equal(scripts.length, 0)
    allowed = true; ga.applyConsent(true)
    ga.pageView('/hvac-lead-recovery'); ga.pageView('/hvac-lead-recovery')
    ga.track('audit_form_submitted', 'development')
    ga.pageView('/hvac-lead-recovery/thank-you'); ga.pageView('/hvac-lead-recovery/thank-you')
    assert.equal(scripts.length, 1)
    assert.equal(scripts[0].src, 'https://www.googletagmanager.com/gtag/js?id=G-TEST')
    const calls = browser.dataLayer.map((args: IArguments) => Array.from(args))
    const configuration = calls.find((args: unknown[]) => args[0] === 'config')
    assert.equal(configuration[1], 'G-TEST')
    assert.equal(configuration[2].send_page_view, false)
    assert.equal(configuration[2].page_referrer, '')
    const views = calls.filter((args: unknown[]) => args[0] === 'event' && args[1] === 'page_view')
    assert.equal(views.length, 2)
    assert.deepEqual(views.map((args: any[]) => args[2].page_location), ['https://example.test/hvac-lead-recovery', 'https://example.test/hvac-lead-recovery/thank-you'])
    assert.equal(JSON.stringify(calls).includes('person@example.test'), false)
    ga.pageView('/private/person@example.test')
    assert.equal(JSON.stringify(browser.dataLayer).includes('person@example.test'), false)
    allowed = false; ga.applyConsent(false)
    const count = browser.dataLayer.length
    ga.track('generate_lead', 'development'); ga.pageView('/hvac-lead-recovery')
    assert.equal(browser.dataLayer.length, count)
    assert.equal(browser['ga-disable-G-TEST'], true)
    allowed = true; ga.applyConsent(true); ga.pageView('/hvac-lead-recovery')
    assert.equal(browser['ga-disable-G-TEST'], false)
    assert.equal(scripts.length, 1)
  } finally { Object.assign(globalThis, saved) }
})

test('accepted lead and Calendly event names are preserved and consent gated', () => {
  const savedWindow = globalThis.window
  const savedLocation = globalThis.location
  const savedDocument = globalThis.document
  const original = analytics.track
  const calls: string[] = []
  let allowed = false
  Object.assign(globalThis, { window: { localStorage: { getItem: () => JSON.stringify({ analytics: allowed, marketing: false }) } }, location: { origin: 'https://example.test', pathname: '/hvac-lead-recovery' }, document: { referrer: '' } })
  analytics.track = event => { calls.push(event) }
  try {
    trackAudit('audit_form_submitted'); trackAudit('strategy_call_clicked'); assert.deepEqual(calls, [])
    allowed = true; trackAudit('audit_form_submitted'); trackAudit('strategy_call_clicked')
    assert.deepEqual(calls, ['audit_form_submitted', 'generate_lead', 'strategy_call_clicked'])
  } finally { analytics.track = original; Object.assign(globalThis, { window: savedWindow, location: savedLocation, document: savedDocument }) }
})
