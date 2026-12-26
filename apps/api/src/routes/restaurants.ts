import { Router } from "express";
import type { RestaurantService } from "../services/restaurant-service.js";
export function restaurantRoutes(service: RestaurantService) {
  const router = Router();
  router.get("/", async (_req, res) => {
    res.set("Cache-Control", "public, max-age=30");
    res.json({ data: await service.list(), source: "demo" });
  });
  router.post("/:id/menu", async (req, res) => {
    try { res.status(201).json({ data: await service.addMenu(req.params.id, req.body) }); }
    catch (error) { res.status(400).json({ error: { message: error instanceof Error ? error.message : "Unable to add item." } }); }
  });
  router.post("/:id/menu/:itemId", async (req, res) => {
    try { res.json({ data: await service.updateMenu(req.params.id, req.params.itemId, req.body ?? {}) }); }
    catch (error) { res.status(400).json({ error: { message: error instanceof Error ? error.message : "Update failed." } }); }
  });
  return router;
}
