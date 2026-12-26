import type { DemoOrder } from "@quickbite/shared";
// Ephemeral demonstration store. A process restart clears the orders.
export class DemoOrderRepository {
  private readonly orders = new Map<string, DemoOrder>();
  save(order: DemoOrder) { this.orders.set(order.id, order); return order; }
  find(id: string) { return this.orders.get(id); }
  list() { return [...this.orders.values()].reverse(); }
}
