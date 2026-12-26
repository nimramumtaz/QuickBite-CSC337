import { Router } from "express";
import type { RestaurantService } from "../services/restaurant-service.js";
export function restaurantRoutes(service: RestaurantService) {
  const router = Router();
  router.get("/", async (_req, res) => {
    res.json({ data: await service.list(), source: "demo" });
  });
  return router;
}
