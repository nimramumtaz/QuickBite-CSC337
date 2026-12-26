import { Router } from "express";
import type { OrderService } from "../services/order-service.js";
export function orderRoutes(service: OrderService) {
  const router = Router();
  router.get("/", (_req, res) => { res.json({ data: service.list(), mode: "demo" }); });
  router.get("/:id", (req, res) => { try { res.json({ data: service.get(req.params.id) }); } catch { res.status(404).json({ error: { message: "Order not found." } }); } });
  router.post("/", (req, res) => {
    try { const { restaurantId, lines, destination } = req.body ?? {}; res.status(201).json({ data: service.create(restaurantId, lines, destination) }); }
    catch (error) { res.status(400).json({ error: { message: error instanceof Error ? error.message : "Unable to place order." } }); }
  });
  router.post("/:id/advance", (req, res) => {
    try { res.json({ data: service.advance(req.params.id) }); }
    catch (error) { res.status(400).json({ error: { message: error instanceof Error ? error.message : "Unable to advance." } }); }
  });
  router.post("/:id/simulate", (req, res) => {
    try { res.json({ data: service.simulate(req.params.id) }); }
    catch (error) { res.status(400).json({ error: { message: error instanceof Error ? error.message : "Unable to simulate." } }); }
  });
  return router;
}
