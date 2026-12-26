import type { CartLine, DemoOrder, Point } from "@quickbite/shared";
import { advanceOrder, interpolate, makeOrder } from "../domain/orders.js";
import { DemoOrderRepository } from "../repositories/order-repository.js";
export class OrderService {
  private readonly timers = new Map<string, ReturnType<typeof setInterval>>();
  constructor(private readonly repo = new DemoOrderRepository(), private readonly changed: (order: DemoOrder) => void = () => {}) {}
  private save(order: DemoOrder) { this.repo.save(order); this.changed(order); return order; }
  list() { return this.repo.list(); }
  get(id: string) { const order = this.repo.find(id); if (!order) throw new Error("Order not found."); return order; }
  create(restaurantId: string, lines: CartLine[], destination: Point) { return this.save(makeOrder(restaurantId, lines, destination)); }
  advance(id: string) { return this.save(advanceOrder(this.get(id))); }
  simulate(id: string) {
    let order = this.get(id);
    if (this.timers.has(id)) return order;
    if (order.status === "DELIVERED" || order.status === "CANCELLED") throw new Error("Order is already closed.");
    while (order.status !== "ON_THE_WAY") order = advanceOrder(order);
    this.save(order);
    const from = order.riderPoint;
    let step = 0;
    const timer = setInterval(() => {
      step++;
      const current = this.get(id);
      const updated = { ...current, riderPoint: interpolate(from, current.destination, Math.min(step / 20, 1)),
        status: step >= 20 ? "DELIVERED" as const : "ON_THE_WAY" as const };
      this.save(updated);
      if (step >= 20) { clearInterval(timer); this.timers.delete(id); }
    }, 1000);
    this.timers.set(id, timer);
    return order;
  }
  stop() { for (const timer of this.timers.values()) clearInterval(timer); this.timers.clear(); }
}
