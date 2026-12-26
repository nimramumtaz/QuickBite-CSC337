import { Redis } from "ioredis";
import pino from "pino";
import type { Restaurant } from "@quickbite/shared";
const log = pino();
export class CatalogCache {
  private local: { value: Restaurant[]; expires: number } | undefined;
  private readonly redis = process.env.REDIS_URL ? new Redis(process.env.REDIS_URL, { lazyConnect: true, maxRetriesPerRequest: 1 }) : undefined;
  async get(): Promise<Restaurant[] | undefined> {
    const start = Date.now();
    try {
      const value = this.redis ? await this.redis.get("quickbite:public:catalog:v1") : undefined;
      const result = this.redis ? (value ? JSON.parse(value) as Restaurant[] : undefined) : (this.local && this.local.expires > Date.now() ? this.local.value : undefined);
      log.info({ cache: result ? "HIT" : "MISS", backend: this.redis ? "redis" : "memory", latencyMs: Date.now() - start }, "Catalog cache");
      return result;
    } catch (err) { log.warn({ err }, "Catalog cache unavailable"); return undefined; }
  }
  async set(value: Restaurant[]) {
    if (this.redis) { try { await this.redis.set("quickbite:public:catalog:v1", JSON.stringify(value), "EX", 60); } catch (err) { log.warn({ err }, "Catalog cache write failed"); } }
    else this.local = { value, expires: Date.now() + 60000 };
  }
  async invalidate() {
    this.local = undefined;
    if (this.redis) { try { await this.redis.del("quickbite:public:catalog:v1"); } catch (err) { log.warn({ err }, "Catalog cache invalidation failed"); } }
  }
  async close() { if (this.redis) this.redis.disconnect(); }
}
