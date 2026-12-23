import assert from 'node:assert/strict'
import { test } from 'node:test'
import { analytics } from '../src/lib/analytics'
import { createAuditLandingTracker } from '../src/paid-audit/auditAnalytics'

test('HVAC landing emits once per consent category in either order', () => {
  const original = { window: globalThis.window, location: globalThis.location, document: globalThis.document, track: analytics.track, page: analytics.marketingPageView }
  let preferences = { analytics: false, marketing: false }
  const events: string[] = []
  Object.assign(globalThis, {
    window: { localStorage: { getItem: () => JSON.stringify(preferences) }, fbq: (_action: string, event: string) => events.push(`meta:${event}`) },
    location: { origin: 'https://example.test', pathname: '/hvac-lead-recovery' },
    document: { referrer: '' }
  })
  analytics.track = (event) => { events.push(`ga:${event}`) }
  analytics.marketingPageView = () => { events.push('meta:PageView') }
  try {
    for (const first of ['analytics', 'marketing'] as const) {
      events.length = 0
      preferences = { analytics: false, marketing: false }
      const track = createAuditLandingTracker()
      track()
      assert.deepEqual(events, [])
      preferences[first] = true
      track()
      track()
      assert.deepEqual(events, first === 'analytics' ? ['ga:audit_landing_view'] : ['meta:PageView', 'meta:ViewContent'])
      preferences = { analytics: true, marketing: true }
      track()
      track()
      assert.equal(events.filter(event => event === 'ga:audit_landing_view').length, 1)
      assert.equal(events.filter(event => event === 'meta:ViewContent').length, 1)
      assert.equal(events.filter(event => event === 'meta:PageView').length, 1)
      preferences = { analytics: false, marketing: false }
      track()
      assert.equal(events.length, 3)
    }
  } finally {
    analytics.track = original.track
    analytics.marketingPageView = original.page
    Object.assign(globalThis, { window: original.window, location: original.location, document: original.document })
  }
})
