import assert from 'node:assert/strict'
import { test } from 'node:test'
import { submitAuditRequest } from '../src/paid-audit/PaidAudit'
import { analytics } from '../src/lib/analytics'

test('mocked HVAC submissions redirect by funnel, handle failures, and respect conversion consent', async () => {
  const saved = { fetch: globalThis.fetch, window: globalThis.window, location: globalThis.location, document: globalThis.document, track: analytics.track }
  let preferences = { analytics: false, marketing: false }
  const events: string[] = []
  const redirects: Array<[string, unknown]> = []
  const failures: string[] = []
  let completed = 0
  let response = { ok: true, status: 201, json: async () => ({ created: true }) }
  let requests = 0
  Object.assign(globalThis, {
    fetch: async (url: string, init: RequestInit) => {
      assert.equal(url, 'https://mock.invalid/api/audit/leads')
      assert.equal(init.method, 'POST')
      assert.equal(JSON.parse(String(init.body)).landingPage, '/hvac-lead-recovery')
      requests++
      return response
    },
    window: { localStorage: { getItem: () => JSON.stringify(preferences) }, fbq: (_action: string, event: string) => events.push(`meta:${event}`) },
    location: { origin: 'https://example.test', pathname: '/austin-hvac-lead-recovery' },
    document: { referrer: '' }
  })
  analytics.track = (event) => { events.push(`ga:${event}`) }
  const submit = (hvacThankYouPath: string) => submitAuditRequest({
    endpoint: 'https://mock.invalid/api/audit/leads', payload: { landingPage: '/hvac-lead-recovery' }, campaign: 'hvac', hvacThankYouPath,
    go: (path, options) => redirects.push([path, options]), onConflict: () => {}, onComplete: () => { completed++ }, onFailure: message => failures.push(message)
  })
  try {
    await submit('/austin-hvac-lead-recovery/thank-you')
    assert.deepEqual(redirects, [['/austin-hvac-lead-recovery/thank-you', { state: { hvacSubmitted: true } }]])
    assert.deepEqual(events, [])
    preferences = { analytics: true, marketing: true }
    await submit('/hvac-lead-recovery/thank-you')
    assert.equal(redirects[1][0], '/hvac-lead-recovery/thank-you')
    assert.deepEqual(events, ['ga:audit_form_submitted', 'ga:generate_lead', 'meta:Lead'])
    response = { ok: false, status: 503, json: async () => ({ created: false }) }
    await submit('/austin-hvac-lead-recovery/thank-you')
    assert.equal(redirects.length, 2)
    assert.equal(completed, 2)
    assert.deepEqual(failures, ['We could not save your request. Please try again.'])
    assert.equal(events.filter(event => event === 'meta:Lead').length, 1)
    assert.equal(events.filter(event => event === 'ga:generate_lead').length, 1)
    assert.equal(requests, 3)
  } finally {
    analytics.track = saved.track
    Object.assign(globalThis, { fetch: saved.fetch, window: saved.window, location: saved.location, document: saved.document })
  }
})
