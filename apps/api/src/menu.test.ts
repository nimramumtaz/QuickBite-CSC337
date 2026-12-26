import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "./app.js";
import { demoRestaurants } from "@quickbite/shared";

describe("menu management", () => {
  it("adds a menu item and makes it available in the catalog", async () => {
    const app = createApp();
    const menu = demoRestaurants[0].menu;
    const length = menu.length;
    try {
      const response = await request(app).post("/api/v1/restaurants/vehari-grill/menu")
        .send({ name: "Test platter", description: "Sample dish", price: 450, category: "Grills", art: "grill" });
      expect(response.status).toBe(201);
      expect(response.body.data.name).toBe("Test platter");
      const catalog = await request(app).get("/api/v1/restaurants");
      expect(catalog.body.data[0].menu).toContainEqual(response.body.data);
    } finally { menu.splice(length); }
  });
  it("rejects an incomplete menu item", async () => {
    const response = await request(createApp()).post("/api/v1/restaurants/vehari-grill/menu").send({ name: "" });
    expect(response.status).toBe(400);
  });
});