import type { Metadata } from "next";
import "leaflet/dist/leaflet.css";
import "./style.css";
export const metadata: Metadata = { title: "QuickBite | Food delivery in Vehari", description: "Explore local kitchens, order your favourites and follow your delivery." };
export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
