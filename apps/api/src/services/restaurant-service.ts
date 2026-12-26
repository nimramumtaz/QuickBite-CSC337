import type { MenuItem } from "@quickbite/shared";
import type { RestaurantRepository } from "../repositories/restaurant-repository.js";
import { CatalogCache } from "../infrastructure/catalog-cache.js";
export class RestaurantService {
  constructor(private readonly repository: RestaurantRepository, private readonly cache = new CatalogCache()) {}
  async list() {
    const cached = await this.cache.get();
    if (cached) return cached;
    const restaurants = await this.repository.list();
    await this.cache.set(restaurants);
    return restaurants;
  }
  async addMenu(restaurantId: string, item: Omit<MenuItem, "id">) {
    const created = await this.repository.addMenu(restaurantId, item);
    await this.cache.invalidate();
    return created;
  }
  async updateMenu(restaurantId: string, itemId: string, changes: { price: number; available: boolean }) {
    const item = await this.repository.updateMenu(restaurantId, itemId, changes);
    await this.cache.invalidate();
    return item;
  }
}
