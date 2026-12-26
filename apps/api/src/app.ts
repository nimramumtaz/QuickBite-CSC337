import express from "express";
import swaggerUi from "swagger-ui-express";
import { DemoRestaurantRepository } from "./repositories/restaurant-repository.js";
import { RestaurantService } from "./services/restaurant-service.js";
import { restaurantRoutes } from "./routes/restaurants.js";
import { orderRoutes } from "./routes/orders.js";
import { statisticsRoutes } from "./routes/statistics.js";
import { OrderService } from "./services/order-service.js";
import { openapi } from "./openapi.js";
import { InvoiceStore } from "./services/event-consumer.js";
export function createApp(orders = new OrderService(), invoices = new InvoiceStore()) {
  const app = express();
  app.use(express.json());
  const restaurants = new RestaurantService(new DemoRestaurantRepository());
  app.get("/healthz", (_req, res) => { res.json({ status: "ok", mode: "demo" }); });
  app.get("/openapi.json", (_req, res) => { res.json(openapi); });
  app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapi));
  app.use("/api/v1/restaurants", restaurantRoutes(restaurants));
  app.get("/api/v1/orders/:id/invoice", (req, res) => {
    const file = invoices.get(req.params.id);
    if (!file) { res.status(404).json({ error: { message: "Invoice not ready." } }); return; }
    res.type("application/pdf").attachment("quickbite-invoice.pdf").send(file);
  });
  app.use("/api/v1/orders", orderRoutes(orders));
  app.use("/api/v1/graphql", statisticsRoutes(orders));
  return app;
}
