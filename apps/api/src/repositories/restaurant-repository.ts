import { randomUUID } from "node:crypto";
import { demoRestaurants, type Restaurant, type MenuItem } from "@quickbite/shared";
export interface RestaurantRepository {
  list(): Promise<Restaurant[]>;
  addMenu(restaurantId: string, item: Omit<MenuItem, "id">): Promise<MenuItem>;
  updateMenu(restaurantId: string, itemId: string, changes: Pick<MenuItem, "price"> & { available: boolean }): Promise<MenuItem>;
}
export class DemoRestaurantRepository implements RestaurantRepository {
  async list(): Promise<Restaurant[]> { return [...demoRestaurants]; }
  async addMenu(restaurantId: string, item: Omit<MenuItem, "id">) {
    const restaurant = demoRestaurants.find(r => r.id === restaurantId);
    if (!restaurant) throw new Error("Kitchen not found.");
    const categories = ["Grills","Rice","Bowls","Wraps","Curries","Snacks","Pizza","Burgers","Pasta","Salads","Soups"];
    const photos = ["grill","rice","wrap","bowl","bbq","curry","pizza","burger","samosa","salad","pasta","tacos","masala","curry2","snack","biryani"];
    if (!item || typeof item.name !== "string" || !item.name.trim() || item.name.length > 80 ||
      typeof item.description !== "string" || !item.description.trim() || item.description.length > 200 ||
      !Number.isInteger(item.price) || item.price < 1 || item.price > 100000 ||
      !categories.includes(item.category) || !photos.includes(item.art)) throw new Error("Enter a valid menu item.");
    const created = { id: randomUUID(), name: item.name.trim(), description: item.description.trim(), price: item.price, category: item.category, art: item.art, available: true };
    restaurant.menu.push(created);
    return created;
  }
  async updateMenu(restaurantId: string, itemId: string, changes: Pick<MenuItem, "price"> & { available: boolean }) {
    const item = demoRestaurants.find(r => r.id === restaurantId)?.menu.find(m => m.id === itemId);
    if (!item) throw new Error("Menu item not found.");
    if (!Number.isInteger(changes.price) || changes.price < 1 || changes.price > 100000 || typeof changes.available !== "boolean") throw new Error("Enter a valid price and availability.");
    Object.assign(item, changes);
    return item;
  }
}
