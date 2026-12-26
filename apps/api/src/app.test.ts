import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "./app.js";
describe("Phase 1 API", () => {
  it("reports process health", async () => {
    const response = await request(createApp()).get("/healthz");
    expect(response.status).toBe(200);
    expect(response.body.status).toBe("ok");
  });
  it("lists the two demo restaurants", async () => {
    const response = await request(createApp()).get("/api/v1/restaurants");
    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(2);
    expect(response.body.source).toBe("demo");
  });
});

