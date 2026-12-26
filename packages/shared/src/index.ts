export const orderStatuses = ["PLACED", "ACCEPTED", "PREPARING", "RIDER_ASSIGNED", "PICKED_UP", "ON_THE_WAY", "DELIVERED", "CANCELLED"] as const;
export type OrderStatus = typeof orderStatuses[number];
export interface RestaurantSummary { id: string; name: string; city: string; cuisine: string; }
export const demoRestaurants: RestaurantSummary[] = [
  { id: "vehari-grill", name: "Vehari Grill House", city: "Vehari", cuisine: "Pakistani grills" },
  { id: "harvest-bowl", name: "Harvest Bowl Kitchen", city: "Vehari", cuisine: "Fresh bowls" }
];

