import express from "express";
import { DemoRestaurantRepository } from "./repositories/restaurant-repository.js";
import { RestaurantService } from "./services/restaurant-service.js";
import { restaurantRoutes } from "./routes/restaurants.js";

export function createApp() {
  const app = express();
  const restaurants = new RestaurantService(new DemoRestaurantRepository());
  app.get("/healthz", (_req, res) => { res.json({ status: "ok", mode: "phase-1" }); });
  app.use("/api/v1/restaurants", restaurantRoutes(restaurants));
  return app;
}
