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
    { id: "biryani", name: "Chicken Biryani", description: "Fragrant basmati, tender chicken and golden fried onions.", price: 480, category: "Rice", art: "biryani" },
    { id: "kebab", name: "Seekh Kebab Roll", description: "Spiced seekh kebab wrapped in warm flaky paratha.", price: 390, category: "Wraps", art: "rice" }
  ] },
  { id: "harvest-bowl", tenantId: "harvest", name: "Harvest Bowl Kitchen", city: "Vehari", cuisine: "Fresh bowls", rating: "4.7", eta: "20–30", fee: 100, point: { lat: 30.048, lng: 72.354 }, art: "bowl", menu: [
    { id: "harvest", name: "Harvest Power Bowl", description: "Crunchy greens, chickpeas, rice and roasted vegetables.", price: 620, category: "Bowls", art: "bowl" },
    { id: "rice", name: "Garden Rice Bowl", description: "Seasonal vegetables over fragrant rice with herb dressing.", price: 520, category: "Rice", art: "bowl" },
    { id: "wrap", name: "Garden Wrap", description: "Fresh vegetables and creamy dressing in a toasted wrap.", price: 420, category: "Wraps", art: "wrap" }
  ] }
];

const extraMenus: Record<string, MenuItem[]> = {
  "vehari-grill": [
    { id: "bbq-mix", name: "Mixed BBQ Platter", description: "A selection of grilled meats and roasted vegetables.", price: 1290, category: "Grills", art: "bbq" },
    { id: "chicken-karahi", name: "Chicken Karahi", description: "Tomato-based chicken curry with fresh herbs.", price: 890, category: "Curries", art: "masala" },
    { id: "tandoori", name: "Tandoori Chicken", description: "Chargrilled marinated chicken with lemon.", price: 780, category: "Grills", art: "grill" },
    { id: "seekh", name: "Seekh Kebab Platter", description: "Grilled spiced kebab skewers with chutney.", price: 690, category: "Grills", art: "rice" },
    { id: "samosa", name: "Vegetable Samosas", description: "Crisp pastry parcels with a spiced potato filling.", price: 240, category: "Snacks", art: "samosa" },
    { id: "margherita", name: "Margherita Pizza", description: "Tomato, mozzarella and basil on a baked crust.", price: 1050, category: "Pizza", art: "pizza" },
    { id: "burger", name: "Grill House Burger", description: "A grilled beef patty with lettuce and cheese.", price: 640, category: "Burgers", art: "burger" },
    { id: "chicken-pasta", name: "Chicken Pasta", description: "Pasta tossed with chicken and seasonal vegetables.", price: 720, category: "Pasta", art: "pasta" },
    { id: "curry", name: "House Curry", description: "Slow-cooked aromatic curry served with rice.", price: 760, category: "Curries", art: "curry" }
  ],
  "harvest-bowl": [
    { id: "green-salad", name: "Garden Crunch Salad", description: "Fresh greens, cucumber and colourful seasonal vegetables.", price: 490, category: "Salads", art: "salad" },
    { id: "protein-bowl", name: "Grilled Protein Bowl", description: "Grilled chicken, greens and a balanced grain base.", price: 740, category: "Bowls", art: "bowl" },
    { id: "toasted", name: "Toasted Garden Sandwich", description: "Warm toasted sandwich with vegetables and cheese.", price: 450, category: "Wraps", art: "wrap" },
    { id: "taco", name: "Fresh Street Tacos", description: "Soft tortillas with fresh vegetables and herb dressing.", price: 580, category: "Wraps", art: "tacos" },
    { id: "tomato-soup", name: "Tomato Soup", description: "Smooth tomato soup finished with herbs.", price: 390, category: "Soups", art: "curry2" },
    { id: "veggie-pizza", name: "Garden Pizza", description: "Baked vegetable pizza with mozzarella and basil.", price: 890, category: "Pizza", art: "pizza" },
    { id: "veg-pasta", name: "Garden Pasta", description: "Pasta with vegetables and a light herb sauce.", price: 610, category: "Pasta", art: "pasta" },
    { id: "samosa-bites", name: "Vegetable Samosa Bites", description: "Crispy vegetable pastries with a dipping sauce.", price: 260, category: "Snacks", art: "snack" },
    { id: "salad-bowl", name: "Seasonal Salad Bowl", description: "A generous mix of fresh vegetables and greens.", price: 530, category: "Salads", art: "salad" }
  ]
};
for (const restaurant of demoRestaurants) restaurant.menu.push(...(extraMenus[restaurant.id] ?? []));
