import Market from "./market";
import type { Restaurant } from "../../../packages/shared/src/index";
export const dynamic = "force-dynamic";
export default async function Home() {
  const apiUrl = process.env.API_URL ?? "http://localhost:4000";
  let restaurants: Restaurant[] | null = null;
  try {
    const response = await fetch(apiUrl + "/api/v1/restaurants", { cache: "no-store" });
    if (response.ok) restaurants = (await response.json()).data as Restaurant[];
  } catch { /* The interface shows an unavailable state. */ }
  return <Market initialRestaurants={restaurants} socketUrl={apiUrl} />;
}
