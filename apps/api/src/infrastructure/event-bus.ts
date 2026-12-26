import { Kafka } from "kafkajs";
import { randomUUID } from "node:crypto";
import pino from "pino";
import type { DemoOrder } from "@quickbite/shared";
const log = pino();
export type OrderEvent = { id: string; kind: "order.placed" | "order.status" | "order.delivered"; order: DemoOrder };
export type EventHandler = (event: OrderEvent) => Promise<void>;
export interface EventBus { start(handler: EventHandler): Promise<void>; publish(event: OrderEvent): Promise<void>; stop(): Promise<void>; }
export function orderEvent(order: DemoOrder): OrderEvent {
  return { id: randomUUID(), kind: order.status === "PLACED" ? "order.placed" : order.status === "DELIVERED" ? "order.delivered" : "order.status", order };
}
async function attempt(handler: EventHandler, event: OrderEvent) {
  for (let i = 0; i < 3; i++) {
    try { await handler(event); return true; }
    catch (err) { log.warn({ eventId: event.id, attempt: i + 1, err }, "Event processing failed"); }
  }
  return false;
}
export class MemoryEventBus implements EventBus {
  private handler?: EventHandler;
  private readonly completed = new Set<string>();
  private readonly dead: OrderEvent[] = [];
  async start(handler: EventHandler) { this.handler = handler; }
  async publish(event: OrderEvent) {
    if (!this.handler) throw new Error("Event consumer is not running.");
    const handler = this.handler;
    setImmediate(() => { void (async () => {
      if (this.completed.has(event.id)) return;
      if (await attempt(handler, event)) this.completed.add(event.id);
      else { this.dead.push(event); log.error({ eventId: event.id }, "Event moved to memory dead-letter queue"); }
    })(); });
    log.info({ eventId: event.id, kind: event.kind }, "Event produced");
  }
  async stop() {}
}
export class KafkaEventBus implements EventBus {
  private readonly producer;
  private readonly consumer;
  private readonly completed = new Set<string>();
  constructor(kafka: Kafka) {
    this.producer = kafka.producer();
    this.consumer = kafka.consumer({ groupId: "quickbite-demo-workers" });
  }
  async start(handler: EventHandler) {
    await this.producer.connect(); await this.consumer.connect();
    await this.consumer.subscribe({ topic: "quickbite.events", fromBeginning: false });
    await this.consumer.run({ eachMessage: async ({ message }) => {
      if (!message.value) return;
      const event = JSON.parse(message.value.toString()) as OrderEvent;
      if (this.completed.has(event.id)) return;
      if (await attempt(handler, event)) this.completed.add(event.id);
      else await this.producer.send({ topic: "quickbite.events.dlq", messages: [{ key: event.order.id, value: JSON.stringify(event) }] });
    } });
  }
  async publish(event: OrderEvent) {
    await this.producer.send({ topic: "quickbite.events", messages: [{ key: event.order.id, value: JSON.stringify(event) }] });
    log.info({ eventId: event.id, kind: event.kind }, "Kafka event produced");
  }
  async stop() { await this.consumer.disconnect(); await this.producer.disconnect(); }
}
