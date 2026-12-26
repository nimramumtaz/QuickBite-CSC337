import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "./app.js";
import { OrderService } from "./services/order-service.js";
import { InvoiceStore, createEventConsumer } from "./services/event-consumer.js";
import { orderEvent } from "./infrastructure/event-bus.js";
describe("demo integrations", () => {
  it("updates a menu and refreshes the catalog cache", async () => {
    const app = createApp();
    await request(app).get("/api/v1/restaurants");
    const updated = await request(app).post("/api/v1/restaurants/vehari-grill/menu/tikka").send({ price: 900, available: true });
    expect(updated.status).toBe(200);
    const catalog = await request(app).get("/api/v1/restaurants");
    expect(catalog.body.data[0].menu[0].price).toBe(900);
    await request(app).post("/api/v1/restaurants/vehari-grill/menu/tikka").send({ price: 850, available: true });
  });
  it("exposes dashboard statistics and a delivered invoice", async () => {
    const orders = new OrderService();
    const invoices = new InvoiceStore();
    const app = createApp(orders, invoices);
    const created = orders.create("vehari-grill", [{ itemId: "tikka", quantity: 1 }], { lat: 30.05, lng: 72.355 });
    const stats = await request(app).post("/api/v1/graphql").send({ query: '{ kitchenStats(restaurantId:"vehari-grill"){ orders delivered revenue } }' });
    expect(stats.body.data.kitchenStats.orders).toBe(1);
    let order = created;
    for (let i = 0; i < 6; i++) order = orders.advance(order.id);
    await createEventConsumer(invoices)(orderEvent(order));
    const invoice = await request(app).get("/api/v1/orders/" + order.id + "/invoice");
    expect(invoice.status).toBe(200);
    expect(invoice.headers["content-type"]).toContain("application/pdf");
    expect((invoice.body as Buffer).subarray(0, 4).toString()).toBe("%PDF");
    expect((await request(app).get("/openapi.json")).body.openapi).toBe("3.0.3");
  });
});
