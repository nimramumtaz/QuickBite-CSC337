import Market from "../market";
export const dynamic = "force-dynamic";
export default async function Workspace() {
  const apiUrl = process.env.API_URL ?? "http://localhost:4000";
  return <Market initialRestaurants={null} socketUrl={apiUrl} initialView="rider"/>;
}
