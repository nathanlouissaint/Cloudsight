import { createClient, type RedisClientType } from "redis";
import { logger } from "./logger";

let client: RedisClientType | null = null;
let connectionAttempted = false;

function getClient() {
  if (!process.env.REDIS_URL) {
    return null;
  }

  if (!client) {
    client = createClient({ url: process.env.REDIS_URL });
    client.on("error", (error) => {
      logger.warn({ err: error }, "Redis cache unavailable");
    });
  }

  return client;
}

export async function connectRedis() {
  const redis = getClient();

  if (!redis || redis.isOpen || connectionAttempted) {
    return;
  }

  connectionAttempted = true;

  try {
    await redis.connect();
  } catch (error) {
    logger.warn({ err: error }, "Redis cache connection failed; continuing without cache");
  }
}

export async function getCachedJson<T>(key: string): Promise<T | null> {
  const redis = getClient();

  if (!redis?.isOpen) {
    return null;
  }

  try {
    const value = await redis.get(key);

    return value ? (JSON.parse(value) as T) : null;
  } catch (error) {
    logger.warn({ err: error }, "Redis cache read failed; continuing without cache");

    return null;
  }
}

export async function setCachedJson(
  key: string,
  value: unknown,
  ttlSeconds: number,
) {
  const redis = getClient();

  if (!redis?.isOpen) {
    return;
  }

  try {
    await redis.set(key, JSON.stringify(value), { EX: ttlSeconds });
  } catch (error) {
    logger.warn({ err: error }, "Redis cache write failed; continuing without cache");
  }
}

export async function deleteCached(...keys: string[]) {
  const redis = getClient();

  if (!redis?.isOpen || keys.length === 0) {
    return;
  }

  try {
    await redis.del(keys);
  } catch (error) {
    logger.warn({ err: error }, "Redis cache invalidation failed; continuing without cache");
  }
}

export async function disconnectRedis() {
  if (client?.isOpen) {
    await client.quit();
  }
}

export async function isRedisHealthy() {
  const redis = getClient();

  if (!redis?.isOpen) {
    return false;
  }

  try {
    return (await redis.ping()) === "PONG";
  } catch (error) {
    logger.warn({ err: error }, "Redis health check failed");

    return false;
  }
}

// Paid lead capture fails closed if the distributed limiter is unavailable.
export async function consumePaidAuditLimit(key: string): Promise<number> {
  const redis = getClient();
  if (!redis?.isReady) throw new Error("Redis unavailable");
  const result = await redis.eval("local n = redis.call('INCR', KEYS[1]); if n == 1 then redis.call('PEXPIRE', KEYS[1], ARGV[1]) end; return n", { keys: [key], arguments: ['900000'] });
  return Number(result);
}

// All counters update atomically; rejected attempts count toward the limits.
export async function consumePaidAuditBudget(namespace: string, emailDigest: string | undefined, burst: number, sustained: number, emailLimit: number): Promise<boolean> {
  const redis = getClient()
  if (!redis?.isReady) throw new Error('Redis unavailable')
  const keys = emailDigest ? ['paid-audit:' + namespace + ':email:' + emailDigest] : ['paid-audit:' + namespace + ':global:burst', 'paid-audit:' + namespace + ':global:sustained']
  const args = emailDigest ? [String(emailLimit), '3600000'] : [String(burst), '60000', String(sustained), '3600000']
  const value = await redis.eval(`local allowed=1
for i,key in ipairs(KEYS) do
 local n=redis.call('INCR',key)
 if n==1 then redis.call('PEXPIRE',key,ARGV[i*2]) end
 if n>tonumber(ARGV[i*2-1]) then allowed=0 end
end
return allowed`, { keys, arguments: args })
  return Number(value) === 1
}
export async function claimPaidAuditToken(digest: string): Promise<boolean> {
  const redis = getClient()
  if (!redis?.isReady) throw new Error('Redis unavailable')
  return (await redis.set('paid-audit:token:' + digest, '1', { NX: true, EX: 330 })) === 'OK'
}
