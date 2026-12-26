import type { RestaurantRepository } from "../repositories/restaurant-repository.js";
export class RestaurantService {
  constructor(private readonly repository: RestaurantRepository) {}
  list() { return this.repository.list(); }
}
