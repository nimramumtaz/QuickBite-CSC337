type Restaurant = { id: string; name: string; city: string; cuisine: string };
export const dynamic = "force-dynamic";
async function getRestaurants(): Promise<Restaurant[] | null> {
  try {
    const response = await fetch((process.env.API_URL ?? "http://localhost:4000") + "/api/v1/restaurants", { cache: "no-store" });
    if (!response.ok) return null;
    const body = await response.json() as { data: Restaurant[] };
    return body.data;
  } catch { return null; }
}
export default async function Home() {
  const restaurants = await getRestaurants();
  return <main>
    <header><span className="brand">QuickBite</span><span className="location">Vehari, Pakistan</span></header>
    <section className="hero"><p className="eyebrow">LOCAL FOOD DELIVERY</p><h1>Discover your next bite.</h1><p>Explore kitchens in Vehari. Live delivery features are coming in the next phases.</p></section>
    <section><h2>Restaurants</h2>{restaurants === null ? <p role="status">The catalog is temporarily unavailable. Please try again later.</p> :
      <div className="grid">{restaurants.map(r => <article key={r.id}><span className="tag">Demo kitchen</span><h3>{r.name}</h3><p>{r.cuisine} · {r.city}</p></article>)}</div>}</section>
    <footer>QuickBite · CSC337 project</footer>
  </main>;
}

