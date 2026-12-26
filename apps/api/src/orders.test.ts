import { describe, it, expect, afterEach } from "vitest";
import request from "supertest";
import { createApp } from "./app.js";
import { OrderService } from "./services/order-service.js";
const service = new OrderService();
afterEach(() => service.stop());
describe("demo orders", () => {
  it("places an order with server-calculated totals and advances it", async () => {
    const app = createApp(service);
    const response = await request(app).post("/api/v1/orders").send({
      restaurantId: "vehari-grill", lines: [{ itemId: "tikka", quantity: 2 }],
      destination: { lat: 30.05, lng: 72.355 }
    });
    expect(response.status).toBe(201);
    expect(response.body.data.total).toBe(1820);
    const id = response.body.data.id;
    const advanced = await request(app).post("/api/v1/orders/" + id + "/advance");
    expect(advanced.body.data.status).toBe("ACCEPTED");
    const simulated = await request(app).post("/api/v1/orders/" + id + "/simulate");
    expect(simulated.body.data.status).toBe("ON_THE_WAY");
  });
  it("rejects an item outside the selected restaurant menu", async () => {
    const response = await request(createApp(service)).post("/api/v1/orders").send({
      restaurantId: "vehari-grill", lines: [{ itemId: "harvest", quantity: 1 }],
      destination: { lat: 30.05, lng: 72.355 }
    });
    expect(response.status).toBe(400);
  });
});
