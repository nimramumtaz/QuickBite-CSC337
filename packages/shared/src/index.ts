export const orderStatuses = ["PLACED", "ACCEPTED", "PREPARING", "RIDER_ASSIGNED", "PICKED_UP", "ON_THE_WAY", "DELIVERED", "CANCELLED"] as const;
export type OrderStatus = typeof orderStatuses[number];
export type Point = { lat: number; lng: number };
export type MenuItem = { id: string; name: string; description: string; price: number; category: string; art: string; available?: boolean };
export type Restaurant = { id: string; tenantId: string; name: string; city: string; cuisine: string; rating: string; eta: string; fee: number; point: Point; art: string; menu: MenuItem[] };
export type CartLine = { itemId: string; quantity: number };
export type OrderLine = CartLine & { name: string; price: number };
export type DemoOrder = { id: string; restaurantId: string; restaurantName: string; restaurantPoint: Point; destination: Point; riderPoint: Point; lines: OrderLine[]; subtotal: number; fee: number; total: number; status: OrderStatus; createdAt: string };
export const demoRestaurants: Restaurant[] = [
  { id: "vehari-grill", tenantId: "grill", name: "Vehari Grill House", city: "Vehari", cuisine: "Pakistani grills", rating: "4.8", eta: "25–35", fee: 120, point: { lat: 30.0452, lng: 72.3509 }, art: "grill", menu: [
    { id: "tikka", name: "Chicken Tikka Platter", description: "Smoky chargrilled chicken, fresh salad and mint chutney.", price: 850, category: "Grills", art: "grill" },
    { id: "biryani", name: "Chicken Biryani", description: "Fragrant basmati, tender chicken and golden fried onions.", price: 480, category: "Rice", art: "rice" },
    { id: "kebab", name: "Seekh Kebab Roll", description: "Spiced seekh kebab wrapped in warm flaky paratha.", price: 390, category: "Wraps", art: "wrap" }
  ] },
  { id: "harvest-bowl", tenantId: "harvest", name: "Harvest Bowl Kitchen", city: "Vehari", cuisine: "Fresh bowls", rating: "4.7", eta: "20–30", fee: 100, point: { lat: 30.048, lng: 72.354 }, art: "bowl", menu: [
    { id: "harvest", name: "Harvest Power Bowl", description: "Crunchy greens, chickpeas, rice and roasted vegetables.", price: 620, category: "Bowls", art: "bowl" },
    { id: "rice", name: "Garden Rice Bowl", description: "Seasonal vegetables over fragrant rice with herb dressing.", price: 520, category: "Rice", art: "rice" },
    { id: "wrap", name: "Garden Wrap", description: "Fresh vegetables and creamy dressing in a toasted wrap.", price: 420, category: "Wraps", art: "wrap" }
  ] }
];
