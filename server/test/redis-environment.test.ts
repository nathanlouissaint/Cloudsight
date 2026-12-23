import assert from 'node:assert/strict'
import { test } from 'node:test'
import { validateEnvironment } from '../src/config/environment'

test('production validation accepts Redis TLS and existing Redis URLs but rejects other protocols', () => {
  const saved = { ...process.env }
  try {
    Object.assign(process.env, {
      NODE_ENV: 'production', DATABASE_URL: 'postgresql://localhost/test',
      JWT_SECRET: 'test-only-secret-at-least-32-characters',
      CORS_ORIGIN: 'https://example.test', AWS_REGION: 'us-east-1', AWS_PROVIDER: 'aws',
    })
    delete process.env.SPEND_GUARD_MOCK_AWS
    for (const url of ['rediss://localhost:6379', 'redis://localhost:6379']) {
      process.env.REDIS_URL = url
      assert.doesNotThrow(validateEnvironment)
    }
    process.env.REDIS_URL = 'https://localhost'
    assert.throws(validateEnvironment, /REDIS_URL must use/)
  } finally { process.env = saved }
})
