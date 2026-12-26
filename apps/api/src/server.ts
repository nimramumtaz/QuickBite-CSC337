import pino from "pino";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { Kafka } from "kafkajs";
import { createApp } from "./app.js";
import { OrderService } from "./services/order-service.js";
import { InvoiceStore, createEventConsumer } from "./services/event-consumer.js";
import { KafkaEventBus, MemoryEventBus, orderEvent, type EventBus } from "./infrastructure/event-bus.js";
import { LocationStore } from "./infrastructure/location-store.js";
const logger = pino();
const port = Number(process.env.PORT ?? 4000);
const brokers = process.env.KAFKA_BROKERS?.split(",").filter(Boolean);
const bus: EventBus = brokers?.length ? new KafkaEventBus(new Kafka({ clientId: "quickbite", brokers })) : new MemoryEventBus();
const invoices = new InvoiceStore();
const locations = new LocationStore();
const statuses = new Map<string, string>();
let io: Server;
const orders = new OrderService(undefined, order => {
  io.emit("orders:changed", order);
  void locations.record(order);
  if (statuses.get(order.id) !== order.status) {
    statuses.set(order.id, order.status);
    void bus.publish(orderEvent(order)).catch(err => logger.error({ err }, "Event publish failed"));
  }
});
const server = createServer(createApp(orders, invoices));
io = new Server(server, { transports: ["websocket"] });
async function start() {
  await bus.start(createEventConsumer(invoices));
  server.listen(port, "0.0.0.0", () => logger.info({ port }, "QuickBite demo API listening"));
}
void start().catch(err => { logger.error({ err }, "API startup failed"); process.exitCode = 1; });
