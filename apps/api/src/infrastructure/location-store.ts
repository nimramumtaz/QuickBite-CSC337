import { Redis } from "ioredis";
import pino from "pino";
import type { DemoOrder } from "@quickbite/shared";
const log = pino();
export class LocationStore {
  private readonly redis = process.env.REDIS_URL ? new Redis(process.env.REDIS_URL, { lazyConnect: true, maxRetriesPerRequest: 1 }) : undefined;
  async record(order: DemoOrder) {
    if (!this.redis) return;
    const key = "quickbite:demo:rider-location:" + order.id;
    try {
      await this.redis.geoadd(key, order.riderPoint.lng, order.riderPoint.lat, order.id);
      await this.redis.expire(key, 60);
    } catch (err) { log.warn({ err }, "Demo location cache unavailable"); }
  }
  close() { this.redis?.disconnect(); }
}
