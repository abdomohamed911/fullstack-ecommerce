import Redis from "ioredis";

/**
 * The catalogue read path sits behind this interface so the app has one cache
 * contract and two implementations: Redis in docker-compose and production, an
 * in-process map when REDIS_URL is unset (tests, and running the API alone).
 */
export interface Cache {
  readonly kind: "redis" | "memory";
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttlSeconds: number): Promise<void>;
  deleteByPrefix(prefix: string): Promise<void>;
  close(): Promise<void>;
}

interface MemoryEntry {
  value: string;
  expiresAt: number;
}

export class MemoryCache implements Cache {
  readonly kind = "memory" as const;
  private readonly store = new Map<string, MemoryEntry>();

  async get(key: string): Promise<string | null> {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (entry.expiresAt <= Date.now()) {
      this.store.delete(key);
      return null;
    }
    return entry.value;
  }

  async set(key: string, value: string, ttlSeconds: number): Promise<void> {
    this.store.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
  }

  async deleteByPrefix(prefix: string): Promise<void> {
    for (const key of [...this.store.keys()]) {
      if (key.startsWith(prefix)) this.store.delete(key);
    }
  }

  async close(): Promise<void> {
    this.store.clear();
  }

  /** Test helper: how many keys are currently held. */
  get size(): number {
    return this.store.size;
  }
}

export class RedisCache implements Cache {
  readonly kind = "redis" as const;

  constructor(private readonly client: Redis) {}

  async get(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  async set(key: string, value: string, ttlSeconds: number): Promise<void> {
    await this.client.set(key, value, "EX", ttlSeconds);
  }

  /**
   * SCAN + DEL instead of KEYS: KEYS blocks the whole Redis instance, which is
   * exactly the wrong thing to do on a cache invalidation triggered by a write.
   */
  async deleteByPrefix(prefix: string): Promise<void> {
    let cursor = "0";
    do {
      const [next, keys] = await this.client.scan(cursor, "MATCH", `${prefix}*`, "COUNT", 200);
      if (keys.length > 0) await this.client.del(...keys);
      cursor = next;
    } while (cursor !== "0");
  }

  async close(): Promise<void> {
    await this.client.quit();
  }

  async ping(): Promise<string> {
    return this.client.ping();
  }
}

export function createCache(redisUrl?: string): Cache {
  if (!redisUrl) return new MemoryCache();
  const client = new Redis(redisUrl, { maxRetriesPerRequest: 2 });
  client.on("error", (error: Error) => {
    console.error("[cache] redis error:", error.message);
  });
  return new RedisCache(client);
}
