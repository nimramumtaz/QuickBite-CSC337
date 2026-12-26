import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { demoRestaurants, type Restaurant } from "../../../../../packages/shared/src/index";
import Market from "../../market";
export const revalidate = 60;
export function generateStaticParams() { return demoRestaurants.map(r => ({ id: r.id })); }
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const restaurant = demoRestaurants.find(r => r.id === id);
  if (!restaurant) return {};
  return { title: restaurant.name + " | QuickBite", description: restaurant.cuisine + " in Vehari. Explore the menu on QuickBite." };
}
export default async function RestaurantPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!demoRestaurants.some(r => r.id === id)) notFound();
  const apiUrl = process.env.API_URL ?? "http://localhost:4000";
  let restaurants: Restaurant[] = demoRestaurants;
  try {
    const response = await fetch(apiUrl + "/api/v1/restaurants", { next: { revalidate: 60 } });
    if (response.ok) { const body = await response.json(); if (Array.isArray(body.data) && body.data.every((r: Restaurant) => Array.isArray(r.menu))) restaurants = body.data as Restaurant[]; }
  } catch { /* The bundled demonstration catalog is available during builds. */ }
  return <Market initialRestaurants={restaurants} socketUrl={apiUrl} initialRestaurantId={id}/>;
}
