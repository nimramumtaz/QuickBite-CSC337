import { Router } from "express";
import { buildSchema, graphql } from "graphql";
import type { OrderService } from "../services/order-service.js";
const schema = buildSchema(`
  type KitchenStats { orders: Int!, delivered: Int!, revenue: Int! }
  type Query { kitchenStats(restaurantId: String!): KitchenStats! }
`);
export function statisticsRoutes(orders: OrderService) {
  const router = Router();
  const root = {
    kitchenStats: ({ restaurantId }: { restaurantId: string }) => {
      const list = orders.list().filter(o => o.restaurantId === restaurantId);
      const delivered = list.filter(o => o.status === "DELIVERED");
      return { orders: list.length, delivered: delivered.length, revenue: delivered.reduce((n, o) => n + o.total, 0) };
    }
  };
  router.post("/", async (req, res) => {
    const result = await graphql({ schema, source: String(req.body?.query ?? ""), rootValue: root, variableValues: req.body?.variables });
    res.json(result);
  });
  return router;
}
