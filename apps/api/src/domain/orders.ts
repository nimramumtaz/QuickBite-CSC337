import { demoRestaurants, orderStatuses, type CartLine, type DemoOrder, type OrderStatus, type Point } from "@quickbite/shared";
import { randomUUID } from "node:crypto";
const next: Partial<Record<OrderStatus, OrderStatus>> = {
  PLACED: "ACCEPTED", ACCEPTED: "PREPARING", PREPARING: "RIDER_ASSIGNED",
  RIDER_ASSIGNED: "PICKED_UP", PICKED_UP: "ON_THE_WAY", ON_THE_WAY: "DELIVERED"
};
export function makeOrder(restaurantId: string, lines: CartLine[], destination: Point): DemoOrder {
  const restaurant = demoRestaurants.find(r => r.id === restaurantId);
  if (!restaurant || !Array.isArray(lines) || !lines.length) throw new Error("Choose a restaurant and at least one item.");
  if (!destination || !Number.isFinite(destination.lat) || !Number.isFinite(destination.lng) || Math.abs(destination.lat) > 90 || Math.abs(destination.lng) > 180) throw new Error("Choose a valid map pin.");
  const items = lines.map(line => {
    const item = restaurant.menu.find(m => m.id === line.itemId);
    if (!item || item.available === false || !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 20) throw new Error("Invalid menu item or quantity.");
    return { itemId: item.id, name: item.name, price: item.price, quantity: line.quantity };
  });
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return { id: randomUUID(), restaurantId, restaurantName: restaurant.name, restaurantPoint: restaurant.point,
    destination, riderPoint: restaurant.point, lines: items, subtotal, fee: restaurant.fee, total: subtotal + restaurant.fee,
    status: "PLACED", createdAt: new Date().toISOString() };
}
export function advanceOrder(order: DemoOrder): DemoOrder {
  const status = next[order.status];
  if (!status || !orderStatuses.includes(status)) throw new Error("This order has no next step.");
  return { ...order, status };
}
export function interpolate(from: Point, to: Point, fraction: number): Point {
  return { lat: from.lat + (to.lat - from.lat) * fraction, lng: from.lng + (to.lng - from.lng) * fraction };
}
