import { demoRestaurants, type Restaurant, type MenuItem } from "@quickbite/shared";
export interface RestaurantRepository {
  list(): Promise<Restaurant[]>;
  updateMenu(restaurantId: string, itemId: string, changes: Pick<MenuItem, "price"> & { available: boolean }): Promise<MenuItem>;
}
export class DemoRestaurantRepository implements RestaurantRepository {
  async list(): Promise<Restaurant[]> { return [...demoRestaurants]; }
  async updateMenu(restaurantId: string, itemId: string, changes: Pick<MenuItem, "price"> & { available: boolean }) {
    const item = demoRestaurants.find(r => r.id === restaurantId)?.menu.find(m => m.id === itemId);
    if (!item) throw new Error("Menu item not found.");
    if (!Number.isInteger(changes.price) || changes.price < 1 || changes.price > 100000 || typeof changes.available !== "boolean") throw new Error("Enter a valid price and availability.");
    Object.assign(item, changes);
    return item;
  }
}
