import type { MetadataRoute } from "next";
import { demoRestaurants } from "../../../packages/shared/src/index";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.SITE_URL ?? "https://quickbite-web-omega.vercel.app";
  return [ { url: base }, ...demoRestaurants.map(r => ({ url: base + "/restaurants/" + r.id })) ];
}
