"use client";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { io } from "socket.io-client";
import type { Restaurant, MenuItem, DemoOrder, Point, CartLine } from "../../../packages/shared/src/index";
import Providers from "./providers";
import KitchenPanel from "./kitchen-panel";
const DeliveryMap = dynamic(() => import("./map"), { ssr: false, loading: () => <div className="map-loading">Loading map…</div> });
type View = "explore" | "orders" | "kitchen" | "admin" | "rider" | "tracking";
type Cart = { restaurantId: string; lines: CartLine[] };
const emptyCart: Cart = { restaurantId: "", lines: [] };
const defaultPin: Point = { lat: 30.0500, lng: 72.3550 };
const labels: Record<string, string> = { PLACED: "Placed", ACCEPTED: "Accepted", PREPARING: "Preparing", RIDER_ASSIGNED: "Rider assigned", PICKED_UP: "Picked up", ON_THE_WAY: "On the way", DELIVERED: "Delivered", CANCELLED: "Cancelled" };
const steps = ["PLACED", "ACCEPTED", "PREPARING", "RIDER_ASSIGNED", "PICKED_UP", "ON_THE_WAY", "DELIVERED"];
const money = (n: number) => "Rs " + n.toLocaleString("en-PK");
async function api<T>(path: string, body?: unknown): Promise<T> {
  const response = await fetch("/api/" + path, body === undefined ? { cache: "no-store" } : {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error?.message ?? "Something went wrong. Please try again.");
  return result.data as T;
}
function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, React.ReactNode> = {
    pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
    cart: <><path d="M3 4h3l2 12h11l2-8H7"/><circle cx="10" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/></>,
    search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
    arrow: <><path d="M4 12h15m-6-6 6 6-6 6"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 3"/></>,
    plus: <path d="M12 5v14M5 12h14"/>, minus: <path d="M5 12h14"/>,
    close: <path d="m6 6 12 12M18 6 6 18"/>,
    bike: <><circle cx="5" cy="17" r="3.5"/><circle cx="19" cy="17" r="3.5"/><path d="m5 17 5-9 5 9H5m10 0 3-11h-4m-6 2h4"/></>,
    bag: <><path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></>,
    star: <path d="m12 2 3 6.5 7 .9-5.1 5 1.2 7L12 18l-6.1 3.4 1.2-7L2 9.4l7-.9Z"/>
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}
function Brand() {
  return <span className="brand-lockup"><span className="brand-mark"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9 5v8q0 4 4 5v9m-7-22v7q0 5 7 6m3-13v7q0 4-3 6m10-13q-6 5-5 13h5v9" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg></span>QuickBite<span className="brand-dot">.</span></span>;
}
function Art({ art, alt, className = "" }: { art: string; alt: string; className?: string }) {
  return <Image className={className} src={"/food/" + art + ".jpg"} alt={alt} width={600} height={500} unoptimized />;
}
function Counter({ value, change }: { value: number; change: (v: number) => void }) {
  return <span className="counter"><button aria-label="Decrease quantity" onClick={() => change(value - 1)}><Icon name="minus" size={15}/></button><b>{value}</b><button aria-label="Increase quantity" onClick={() => change(value + 1)}><Icon name="plus" size={15}/></button></span>;
}
function MarketInner({ initialRestaurants, socketUrl, initialRestaurantId, initialView }: { initialRestaurants: Restaurant[] | null; socketUrl: string; initialRestaurantId?: string; initialView?: View }) {
  const client = useQueryClient();
  const [view, setView] = useState<View>(initialView ?? "explore");
  const [selected, setSelected] = useState<string | null>(initialRestaurantId ?? null);
  const [category, setCategory] = useState("All food");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<Cart>(emptyCart);
  const [history, setHistory] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [drawer, setDrawer] = useState<"cart" | "checkout" | null>(null);
  const [pin, setPin] = useState<Point>(defaultPin);
  const [trackingId, setTrackingId] = useState("");
  const [notice, setNotice] = useState("");
  const [connected, setConnected] = useState(false);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("quickbite-demo");
      if (saved) { const data = JSON.parse(saved); setCart(data.cart ?? emptyCart); setHistory(data.history ?? []); }
    } catch { /* Start with an empty local cart. */ }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem("quickbite-demo", JSON.stringify({ cart, history }));
  }, [cart, history, loaded]);
  useEffect(() => {
    const socket = io(socketUrl, { transports: ["websocket"], reconnection: true });
    socket.on("connect", () => { setConnected(true); client.invalidateQueries({ queryKey: ["orders"] }); client.invalidateQueries({ queryKey: ["order"] }); });
    socket.on("disconnect", () => setConnected(false));
    socket.on("orders:changed", (order: DemoOrder) => {
      client.setQueryData(["order", order.id], order);
      client.invalidateQueries({ queryKey: ["orders"] });
    });
    return () => { socket.disconnect(); };
  }, [socketUrl, client]);
  useEffect(() => {
    function onBack() {
      const parts = window.location.pathname.split("/");
      setSelected(parts[1] === "restaurants" ? decodeURIComponent(parts[2] ?? "") || null : null); setView(parts[1] === "admin" ? "admin" : parts[1] === "rider" ? "rider" : "explore");
      const params = new URLSearchParams(window.location.search);
      setSearch(params.get("q") ?? ""); setCategory(params.get("category") ?? "All food");
    }
    window.addEventListener("popstate", onBack);
    const params = new URLSearchParams(window.location.search);
    setSearch(params.get("q") ?? ""); setCategory(params.get("category") ?? "All food");
    return () => window.removeEventListener("popstate", onBack);
  }, []);
  function filterUrl(key: string, value: string) {
    const url = new URL(window.location.href);
    if (!value || value === "All food") url.searchParams.delete(key); else url.searchParams.set(key, value);
    window.history.replaceState(null, "", url.pathname + url.search);
  }
  useEffect(() => { if (!notice) return; const timer = setTimeout(() => setNotice(""), 4000); return () => clearTimeout(timer); }, [notice]);
  const catalog = useQuery({ queryKey: ["catalog"], queryFn: () => api<Restaurant[]>("restaurants"), initialData: initialRestaurants ?? undefined });
  const restaurants = catalog.data ?? [];
  const active = restaurants.find(r => r.id === selected);
  const cartRestaurant = restaurants.find(r => r.id === cart.restaurantId);
  const cartCount = cart.lines.reduce((n, l) => n + l.quantity, 0);
  const cartTotal = cart.lines.reduce((n, l) => n + (cartRestaurant?.menu.find(m => m.id === l.itemId)?.price ?? 0) * l.quantity, 0);
  const allOrders = useQuery({ queryKey: ["orders"], queryFn: () => api<DemoOrder[]>("orders"), enabled: ["orders", "kitchen", "admin", "rider"].includes(view), refetchInterval: 15000 });
  const tracking = useQuery({ queryKey: ["order", trackingId], queryFn: () => api<DemoOrder>("orders/" + trackingId), enabled: view === "tracking" && !!trackingId, refetchInterval: connected ? false : 5000 });
  const place = useMutation({
    mutationFn: () => api<DemoOrder>("orders", { restaurantId: cart.restaurantId, lines: cart.lines, destination: pin }),
    onSuccess(order) {
      setHistory(h => [order.id, ...h]); setCart(emptyCart); setDrawer(null); setTrackingId(order.id); setView("tracking");
      client.setQueryData(["order", order.id], order); client.invalidateQueries({ queryKey: ["orders"] });
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    onError(error: Error) { setNotice(error.message); }
  });
  const action = useMutation({
    mutationFn: ({ id, kind }: { id: string; kind: "advance" | "simulate" }) => api<DemoOrder>("orders/" + id + "/" + kind, {}),
    onSuccess(order) { client.setQueryData(["order", order.id], order); client.invalidateQueries({ queryKey: ["orders"] }); setNotice("Order updated."); },
    onError(error: Error) { setNotice(error.message); }
  });
  function navigate(next: View) { const path = next === "admin" ? "/admin" : next === "rider" ? "/rider" : "/"; if (window.location.pathname !== path || window.location.search) window.history.pushState(null, "", path); setView(next); setSelected(null); setCategory("All food"); setSearch(""); setDrawer(null); window.scrollTo({ top: 0, behavior: "smooth" }); }
  function showRestaurant(id: string) { window.history.pushState(null, "", "/restaurants/" + encodeURIComponent(id)); setSelected(id); setView("explore"); setCategory("All food"); setSearch(""); window.scrollTo({ top: 0, behavior: "smooth" }); }
  function changeQty(itemId: string, quantity: number) {
    setCart(c => { const lines = c.lines.map(l => l.itemId === itemId ? { ...l, quantity: Math.min(20, quantity) } : l).filter(l => l.quantity > 0);
      return lines.length ? { ...c, lines } : emptyCart; });
  }
  function add(r: Restaurant, item: MenuItem) {
    if (cart.lines.length && cart.restaurantId !== r.id) { setNotice("Your cart is from another kitchen. Clear it to switch kitchens."); setDrawer("cart"); return; }
    setCart(c => {
      const existing = c.lines.find(l => l.itemId === item.id);
      return { restaurantId: r.id, lines: existing ? c.lines.map(l => l.itemId === item.id ? { ...l, quantity: Math.min(20, l.quantity + 1) } : l) : [...c.lines, { itemId: item.id, quantity: 1 }] };
    }); setNotice(item.name + " added to cart.");
  }
  function track(id: string) { setTrackingId(id); setView("tracking"); window.scrollTo({ top: 0, behavior: "smooth" }); }
  const dishes = useMemo(() => restaurants.filter(r => !selected || r.id === selected).flatMap(r => r.menu.map(item => ({ r, item }))).filter(({ r, item }) =>
    item.available !== false && (category === "All food" || item.category === category) && (r.name + " " + item.name + " " + item.category).toLowerCase().includes(search.toLowerCase())
  ), [restaurants, selected, category, search]);
  const visibleOrders = (allOrders.data ?? []).filter(o => view !== "orders" || history.includes(o.id));
  return <>
    <header className="topbar"><div className="nav-inner">
      <button className="brand-button" onClick={() => navigate("explore")} aria-label="QuickBite home"><Brand /></button>
      <nav aria-label="Main navigation" className="main-nav">
        {(view === "admin" || view === "rider" ? [["explore","Storefront"],["admin","Admin workspace"],["rider","Rider workspace"]] : [["explore","Explore"],["orders","My orders"]] as [View,string][]).map(([key,label]) =>
          <button key={key} className={view === key || (key === "orders" && view === "tracking") ? "nav-active" : ""} onClick={() => navigate(key as View)}>{label}</button>)}
      </nav>
      <button className="cart-button" onClick={() => setDrawer("cart")}><Icon name="bag" size={19}/> <span>Cart</span><b>{cartCount}</b></button>
    </div></header>
    <main className="shell">
      {view === "explore" && <>
        {!active ? <section className="hero">
          <div className="hero-copy"><div className="location-pill"><Icon name="pin" size={16}/> Vehari, Pakistan</div>
            <h1>Good food,<br/><em>on the way.</em></h1>
            <p>Discover local kitchens, pick your favourites and follow every delivery from kitchen to doorstep.</p>
            <button className="primary" onClick={() => document.getElementById("dishes")?.scrollIntoView({ behavior: "smooth" })}>Explore the menu <Icon name="arrow" size={19}/></button>
          </div>
          <div className="hero-art"><span className="hero-orbit orbit-one"/><span className="hero-orbit orbit-two"/><Art art="grill" alt="Grilled chicken platter"/>
            <div className="eta-badge"><span><Icon name="bike" size={23}/></span><div><small>LOCAL DELIVERY</small><b>20–35 min</b></div></div>
          </div>
        </section> : <section className="restaurant-head">
          <button className="text-button" onClick={() => navigate("explore")}>← All kitchens</button>
          <div className="restaurant-title"><div><span className="eyebrow">LOCAL KITCHEN</span><h1>{active.name}</h1><p>{active.cuisine} · ★ {active.rating} · {active.eta} min · {money(active.fee)} delivery</p></div><Art art={active.art} alt={active.name}/></div>
        </section>}
        {catalog.isError && !restaurants.length && <div className="empty"><h2>Catalog unavailable</h2><p>Render may be waking up.</p><button className="primary" onClick={() => catalog.refetch()}>Try again</button></div>}
        {!active && <section className="section"><div className="section-title"><div><span className="eyebrow">NEAR YOU</span><h2>Featured kitchens</h2></div><span className="muted">Vehari delivery zone</span></div>
          <div className="kitchen-grid">{restaurants.map(r => <a className="kitchen-card" key={r.id} href={"/restaurants/" + r.id} onClick={e => { e.preventDefault(); showRestaurant(r.id); }}>
            <div className={"kitchen-art art-" + r.art}><Art art={r.art} alt=""/><span className="rating"><Icon name="star" size={14}/> {r.rating}</span></div>
            <div className="kitchen-info"><div><h3>{r.name}</h3><p>{r.cuisine} <span>·</span> {r.eta} min</p></div><span className="round-arrow"><Icon name="arrow"/></span></div>
          </a>)}</div>
        </section>}
        <section className="section" id="dishes"><div className="section-title"><div><span className="eyebrow">{active ? "KITCHEN MENU" : "FRESHLY MADE"}</span><h2>{active ? "Menu" : "Popular dishes"}</h2></div>
          <label className="search"><Icon name="search" size={18}/><input value={search} onChange={e => { setSearch(e.target.value); filterUrl("q", e.target.value); }} placeholder="Search dishes" aria-label="Search dishes"/></label></div>
          <div className="chips">{["All food", ...Array.from(new Set(restaurants.flatMap(r => r.menu.map(m => m.category))))].map(c => <button key={c} className={category === c ? "chip active" : "chip"} onClick={() => { setCategory(c); filterUrl("category", c); }}>{c}</button>)}</div>
          <div className="dish-grid">{dishes.map(({ r, item }) => <article className="dish-card" key={r.id + item.id}>
            <div className={"dish-art art-" + item.art}><Art art={item.art} alt={"Food photograph for " + item.name}/></div>
            <div className="dish-body"><span className="dish-kitchen">{r.name}</span><h3>{item.name}</h3><p>{item.description}</p>
              <div className="dish-bottom"><b>{money(item.price)}</b><button className="add-button" onClick={() => add(r, item)}><Icon name="plus" size={16}/> Add</button></div>
            </div></article>)}</div>
          {!dishes.length && restaurants.length > 0 && <p className="empty">No dishes match this search. Try another category.</p>}
        </section>
      </>}
      {(view === "orders" || view === "kitchen" || view === "admin" || view === "rider") && <section className="section dashboard">
        <span className="eyebrow">{view === "orders" ? "YOUR ACTIVITY" : "OPERATIONS WORKSPACE"}</span>
        <h1>{view === "orders" ? "My orders" : view === "admin" ? "Admin dashboard" : view === "kitchen" ? "Kitchen dashboard" : "Rider dashboard"}</h1>
        <p className="muted">{view === "orders" ? "Orders placed in this browser appear here." : "Workspace preview for managing sample operations. This workspace is public and uses temporary data."}</p>
        {allOrders.isLoading && <p>Loading orders…</p>}
        {allOrders.isError && <p className="empty">Could not load orders. <button className="text-button" onClick={() => allOrders.refetch()}>Retry</button></p>}
        {!allOrders.isLoading && !visibleOrders.length && <div className="empty"><Icon name="bag" size={32}/><h2>No orders yet</h2><p>Place a demo order to start the delivery journey.</p><button className="primary" onClick={() => navigate("explore")}>Explore kitchens</button></div>}
        {view === "admin" && <div className="admin-summary">
          <div className="stat-grid"><div><small>Total orders</small><b>{allOrders.data?.length ?? 0}</b></div>
          <div><small>Active deliveries</small><b>{(allOrders.data ?? []).filter(o => !["DELIVERED","CANCELLED"].includes(o.status)).length}</b></div>
          <div><small>Delivered revenue</small><b>{money((allOrders.data ?? []).filter(o => o.status === "DELIVERED").reduce((n,o) => n + o.total, 0))}</b></div></div>
          <h2>Kitchen catalog</h2><KitchenPanel restaurants={restaurants} onNotice={setNotice}/>
          <h2>Order queue</h2>
        </div>}
        {view === "rider" && <div className="stat-grid">
          <div><small>Awaiting pickup</small><b>{(allOrders.data ?? []).filter(o => o.status === "RIDER_ASSIGNED" || o.status === "PICKED_UP").length}</b></div>
          <div><small>On the way</small><b>{(allOrders.data ?? []).filter(o => o.status === "ON_THE_WAY").length}</b></div>
          <div><small>Delivered</small><b>{(allOrders.data ?? []).filter(o => o.status === "DELIVERED").length}</b></div>
        </div>}
        {view === "kitchen" && <KitchenPanel restaurants={restaurants} onNotice={setNotice}/>}<div className="order-list">{visibleOrders.map(o => <article className="order-card" key={o.id}>
          <div><span className="status-pill">{labels[o.status]}</span><h3>{o.restaurantName}</h3><p>{o.lines.map(l => l.quantity + " × " + l.name).join(", ")}</p><b>{money(o.total)}</b></div>
          <div className="order-actions"><button className="outline" onClick={() => track(o.id)}>Track order</button>
            {(view === "kitchen" || view === "admin") && !["DELIVERED","CANCELLED","ON_THE_WAY"].includes(o.status) && <button className="primary" disabled={action.isPending} onClick={() => action.mutate({ id: o.id, kind: "advance" })}>Advance status</button>}
            {view === "rider" && !["DELIVERED","CANCELLED"].includes(o.status) && <button className="primary" disabled={action.isPending} onClick={() => action.mutate({ id: o.id, kind: "simulate" })}><Icon name="bike"/> Simulate delivery</button>}
          </div></article>)}</div>
      </section>}
      {view === "tracking" && <section className="section dashboard">
        <button className="text-button" onClick={() => navigate("orders")}>← My orders</button>
        <span className="eyebrow">DELIVERY TRACKING</span><h1>Follow your order</h1>
        {tracking.isLoading && <p>Loading order…</p>}
        {tracking.isError && <p className="empty">This demo order is no longer available. The API may have restarted.</p>}
        {tracking.data && <div className="tracking-grid"><div>
          <DeliveryMap point={tracking.data.destination} kitchen={tracking.data.restaurantPoint} rider={tracking.data.riderPoint}/>
          <p className="map-caption"><span className="live-dot"/> {connected ? "Live updates connected" : "Reconnecting · polling for updates"}</p>
        </div><div className="tracking-panel"><span className="status-pill">{labels[tracking.data.status]}</span><h2>{tracking.data.restaurantName}</h2>
          <ol className="timeline">{steps.map((s, i) => <li key={s} className={i <= steps.indexOf(tracking.data!.status) ? "complete" : ""}><span/>{labels[s]}</li>)}</ol>
          <b>{money(tracking.data.total)} · Cash on delivery</b>
          {tracking.data.status === "DELIVERED" && <a className="invoice-link" href={socketUrl + "/api/v1/orders/" + trackingId + "/invoice"}>Download invoice (PDF)</a>}
          {tracking.data.status !== "DELIVERED" && <button className="primary" disabled={action.isPending} onClick={() => action.mutate({ id: trackingId, kind: "simulate" })}><Icon name="bike"/> Simulate delivery</button>}
        </div></div>}
      </section>}
    </main>
    <footer className="footer"><div><Brand/><span>Local food, delivered in Vehari.</span></div>{view !== "admin" && view !== "rider" && <div className="footer-tools"><button onClick={() => navigate("admin")}>Admin workspace</button><button onClick={() => navigate("rider")}>Rider workspace</button></div>}<small>CSC337 demo · Cash on delivery · Orders are temporary</small></footer>
    {drawer && <div className="overlay" onClick={() => setDrawer(null)}><aside className="drawer" role="dialog" aria-modal="true" aria-label={drawer === "cart" ? "Your cart" : "Checkout"} onClick={e => e.stopPropagation()}>
      <div className="drawer-head"><div><span className="eyebrow">{drawer === "cart" ? "YOUR BASKET" : "DELIVERY DETAILS"}</span><h2>{drawer === "cart" ? "Your cart" : "Checkout"}</h2></div><button className="icon-button" aria-label="Close" onClick={() => setDrawer(null)}><Icon name="close"/></button></div>
      {drawer === "cart" ? <>
        {!cartCount ? <div className="empty"><Icon name="bag" size={32}/><h3>Your cart is empty</h3><p>Add a dish to get started.</p><button className="primary" onClick={() => { setDrawer(null); navigate("explore"); }}>Browse food</button></div> : <>
          <p className="muted">{cartRestaurant?.name}</p>
          {cart.lines.map(l => { const item = cartRestaurant?.menu.find(m => m.id === l.itemId); return item && <div className="cart-line" key={l.itemId}>
            <div><b>{item.name}</b><p>{money(item.price * l.quantity)}</p></div><Counter value={l.quantity} change={q => changeQty(l.itemId, q)}/></div>; })}
          <div className="summary"><p><span>Subtotal</span><b>{money(cartTotal)}</b></p><p><span>Delivery fee</span><b>{money(cartRestaurant?.fee ?? 0)}</b></p><p className="total"><span>Total</span><b>{money(cartTotal + (cartRestaurant?.fee ?? 0))}</b></p></div>
          <button className="primary wide" onClick={() => { setPin(defaultPin); setDrawer("checkout"); }}>Continue to checkout <Icon name="arrow"/></button>
          <button className="text-button" onClick={() => setCart(emptyCart)}>Clear cart</button>
        </>}
      </> : <>
        <p>Tap the map to place your delivery pin. Use a sample location for this public demo.</p>
        <DeliveryMap point={pin} onPick={setPin}/>
        <p className="map-caption">{pin.lat.toFixed(5)}, {pin.lng.toFixed(5)}</p>
        <div className="payment"><Icon name="bag"/> <div><b>Cash on delivery</b><small>Pay when the rider arrives</small></div></div>
        <div className="summary"><p className="total"><span>Order total</span><b>{money(cartTotal + (cartRestaurant?.fee ?? 0))}</b></p></div>
        <button className="primary wide" disabled={place.isPending || !cartCount} onClick={() => place.mutate()}>{place.isPending ? "Placing order…" : "Place order"} <Icon name="arrow"/></button>
        <button className="text-button" onClick={() => setDrawer("cart")}>← Back to cart</button>
      </>}
    </aside></div>}
    {notice && <div className="toast" role="status">{notice}</div>}
  </>;
}
export default function Market(props: { initialRestaurants: Restaurant[] | null; socketUrl: string; initialRestaurantId?: string; initialView?: View }) {
  return <Providers><MarketInner {...props}/></Providers>;
}
