import { demoRestaurants, type RestaurantSummary } from "@quickbite/shared";
export interface RestaurantRepository {
  list(): Promise<RestaurantSummary[]>;
}
export class DemoRestaurantRepository implements RestaurantRepository {
  async list(): Promise<RestaurantSummary[]> { return [...demoRestaurants]; }
}
