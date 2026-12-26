import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";

test("catalog search, category filters and storefront photos", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Good food/ })).toBeVisible();
  await expect(page.locator(".dish-card").first()).toBeVisible();
  expect(await page.locator(".dish-card").count()).toBeGreaterThanOrEqual(24);
  await mkdir("docs/evidence", { recursive: true });
  await page.screenshot({ path: "docs/evidence/storefront.png" });
  await page.getByRole("button", { name: "Pizza", exact: true }).click();
  await expect(page.locator(".dish-card")).toHaveCount(2);
  await page.getByLabel("Search dishes").fill("Margherita");
  await expect(page.locator(".dish-card")).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "Margherita Pizza" })).toBeVisible();
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await page.getByRole("button", { name: "Cart 1" }).click();
  await expect(page.getByRole("dialog", { name: "Your cart" })).toContainText("Margherita Pizza");
});

test("admin creates a menu item and the storefront displays it", async ({ page }) => {
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "Admin dashboard" })).toBeVisible();
  await expect(page.getByRole("button", { name: "+ Add menu item" })).toBeVisible();
  await mkdir("docs/evidence", { recursive: true });
  await page.screenshot({ path: "docs/evidence/admin.png" });
  await page.getByRole("button", { name: "+ Add menu item" }).click();
  const form = page.locator(".menu-create");
  const dishName = "Viva Test Platter " + Date.now();
  await form.getByLabel("Dish name").fill(dishName);
  await form.getByLabel("Description").fill("Sample platter for functional testing.");
  await form.getByLabel("Price (Rs)").fill("650");
  await form.getByLabel("Category").selectOption("Grills");
  await form.getByLabel("Photo").selectOption("grill");
  await form.getByRole("button", { name: "Add item", exact: true }).click();
  await expect(page.getByText("Menu item added.")).toBeVisible();
  await expect(page.locator(".menu-edit-list")).toContainText(dishName);
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("button", { name: "Storefront" }).click();
  await page.getByLabel("Search dishes").fill("Viva Test Platter");
  await expect(page.getByRole("heading", { name: dishName })).toBeVisible();
});

test("rider workspace displays delivery counters on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/rider");
  await expect(page.getByRole("heading", { name: "Rider dashboard" })).toBeVisible();
  await expect(page.getByText("Awaiting pickup", { exact: true })).toBeVisible();
  await expect(page.getByText("On the way", { exact: true })).toBeVisible();
  await mkdir("docs/evidence", { recursive: true });
  await page.screenshot({ path: "docs/evidence/rider-mobile.png" });
});
