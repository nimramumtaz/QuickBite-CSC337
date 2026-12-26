import { test, expect, type Page } from "@playwright/test";
async function placeOrder(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Add", exact: true }).first().click();
  await page.getByRole("button", { name: "Cart 1" }).click();
  await page.getByRole("button", { name: "Continue to checkout" }).click();
  await expect(page.locator(".leaflet-container")).toBeVisible();
  await page.getByRole("button", { name: "Place order" }).click();
  await expect(page.getByRole("heading", { name: "Follow your order" })).toBeVisible();
}
test("customer places an order with a map pin", async ({ page }) => {
  await placeOrder(page);
  await expect(page.getByText("Placed", { exact: true }).first()).toBeVisible();
  await page.getByRole("button", { name: "← My orders" }).click();
  await expect(page.getByRole("heading", { name: "Vehari Grill House" })).toBeVisible();
});
test("kitchen and rider complete an order while customer watches", async ({ page, context }) => {
  await placeOrder(page);
  await expect(page.getByText("Live updates connected")).toBeVisible();
  const workspace = await context.newPage();
  await workspace.goto("/");
  await workspace.getByRole("button", { name: "Admin workspace" }).click();
  await workspace.getByRole("button", { name: "Advance status" }).first().click();
  await expect(page.locator(".status-pill")).toHaveText("Accepted");
  await workspace.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Rider workspace" }).click();
  await workspace.getByRole("button", { name: "Simulate delivery" }).first().click();
  await expect(page.locator(".status-pill")).toHaveText("On the way");
  await expect(page.locator(".status-pill")).toHaveText("Delivered", { timeout: 35000 });
  await expect(page.getByRole("link", { name: "Download invoice (PDF)" })).toBeVisible();
  await workspace.close();
});
