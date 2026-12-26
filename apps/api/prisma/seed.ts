import { PrismaClient, Role, OrderStatus } from "@prisma/client";
const db = new PrismaClient();
const kitchens = [
  { slug: "vehari-grill", name: "Vehari Grill House", cuisine: "Pakistani grills", dish: "Chicken tikka", price: 45000 },
  { slug: "harvest-bowl", name: "Harvest Bowl Kitchen", cuisine: "Fresh bowls", dish: "Vegetable rice bowl", price: 38000 }
];
async function main() {
  const customer = await db.user.upsert({ where: { email: "customer@example.test" }, update: {}, create: { email: "customer@example.test", name: "Demo Customer" } });
  for (const k of kitchens) {
    const tenant = await db.tenant.upsert({ where: { slug: k.slug }, update: {}, create: { slug: k.slug, name: k.name } });
    const admin = await db.user.upsert({ where: { email: k.slug + "-admin@example.test" }, update: {}, create: { email: k.slug + "-admin@example.test", name: k.name + " Admin", role: Role.RESTAURANT_ADMIN } });
    const riderUser = await db.user.upsert({ where: { email: k.slug + "-rider@example.test" }, update: {}, create: { email: k.slug + "-rider@example.test", name: k.name + " Rider", role: Role.RIDER } });
    for (const [userId, role] of [[admin.id, Role.RESTAURANT_ADMIN], [riderUser.id, Role.RIDER]] as const) {
      await db.membership.upsert({ where: { tenantId_userId: { tenantId: tenant.id, userId } }, update: {}, create: { tenantId: tenant.id, userId, role } });
    }
    const restaurant = await db.restaurant.upsert({ where: { tenantId_slug: { tenantId: tenant.id, slug: k.slug } }, update: {}, create: { tenantId: tenant.id, slug: k.slug, name: k.name, city: "Vehari", cuisine: k.cuisine, latitude: 30.0452, longitude: 72.3509 } });
    const rider = await db.rider.upsert({ where: { userId: riderUser.id }, update: {}, create: { userId: riderUser.id, tenantId: tenant.id } });
    const menuId = k.slug + "-demo-item";
    await db.menuItem.upsert({ where: { id: menuId }, update: {}, create: { id: menuId, restaurantId: restaurant.id, name: k.dish, pricePaisa: k.price } });
    const orderId = k.slug + "-demo-order";
    await db.order.upsert({ where: { id: orderId }, update: {}, create: { id: orderId, tenantId: tenant.id, restaurantId: restaurant.id, customerId: customer.id, riderId: rider.id, status: OrderStatus.ON_THE_WAY, totalPaisa: k.price, latitude: 30.0500, longitude: 72.3550, items: { create: { menuItemId: menuId, name: k.dish, quantity: 1, unitPricePaisa: k.price } } } });
  }
}
main().finally(() => db.$disconnect()).catch((error: unknown) => { process.stderr.write(String(error) + "\n"); process.exitCode = 1; });
