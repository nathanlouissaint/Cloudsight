import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createMetaPixelTracker } from '../src/lib/metaPixel'
import { analytics } from '../src/lib/analytics'
import { trackAudit } from '../src/paid-audit/auditAnalytics'

test('Pixel initializes once after consent, deduplicates page views and honors revocation', () => {
  const saved = { window: globalThis.window, document: globalThis.document }
  let allowed = false
  const scripts: Array<{ src?: string }> = []
  const browser: any = {}
  Object.assign(globalThis, { window: browser, document: { createElement: () => ({}), head: { append: (script: { src?: string }) => scripts.push(script) } } })
  try {
    const pixel = createMetaPixelTracker(() => 'test-pixel', () => allowed)
    pixel.pageView('/hvac-lead-recovery'); assert.equal(scripts.length, 0)
    allowed = true; pixel.applyConsent(true)
    pixel.pageView('/hvac-lead-recovery'); pixel.pageView('/hvac-lead-recovery')
    pixel.pageView('/hvac-lead-recovery/thank-you'); pixel.pageView('/hvac-lead-recovery/thank-you')
    assert.equal(scripts.length, 1)
    assert.equal(scripts[0].src, 'https://connect.facebook.net/en_US/fbevents.js')
    assert.equal(browser.fbq.queue.filter((a: unknown[]) => a[0] === 'init').length, 1)
    assert.equal(browser.fbq.queue.filter((a: unknown[]) => a[0] === 'track' && a[1] === 'PageView').length, 2)
    assert.deepEqual(browser.fbq.queue[0], ['set', 'autoConfig', false, 'test-pixel'])
    allowed = false; pixel.applyConsent(false)
    assert.equal(browser.fbq.queue.filter((a: unknown[]) => a[0] === 'track').length, 0)
    assert.deepEqual(browser.fbq.queue.at(-1), ['consent', 'revoke'])
    pixel.pageView('/hvac-lead-recovery'); assert.equal(scripts.length, 1)
    const delivered: unknown[][] = []
    browser.fbq.callMethod = (...args: unknown[]) => delivered.push(args)
    allowed = true; pixel.applyConsent(true); pixel.pageView('/hvac-lead-recovery')
    assert.deepEqual(delivered, [['consent', 'grant'], ['track', 'PageView']])
    assert.equal(scripts.length, 1)
  } finally { Object.assign(globalThis, saved) }
})

test('Meta Lead is consent gated and never emitted by thank-you views or Calendly clicks', () => {
  const saved = { window: globalThis.window, location: globalThis.location, document: globalThis.document, page: analytics.marketingPageView }
  let marketing = false
  const calls: unknown[][] = []
  Object.assign(globalThis, { window: { localStorage: { getItem: () => JSON.stringify({ analytics: false, marketing }) }, fbq: (...args: unknown[]) => calls.push(args) }, location: { origin: 'https://example.test', pathname: '/hvac-lead-recovery/thank-you' }, document: { referrer: '' } })
  analytics.marketingPageView = () => {}
  try {
    trackAudit('audit_form_submitted'); assert.deepEqual(calls, [])
    marketing = true
    trackAudit('audit_form_submitted'); trackAudit('audit_thank_you_viewed'); trackAudit('audit_thank_you_viewed'); trackAudit('strategy_call_clicked')
    assert.deepEqual(calls, [['track', 'Lead']])
  } finally { analytics.marketingPageView = saved.page; Object.assign(globalThis, { window: saved.window, location: saved.location, document: saved.document }) }
})
