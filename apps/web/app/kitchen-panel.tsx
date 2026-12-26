"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Restaurant, MenuItem } from "../../../packages/shared/src/index";
const formSchema = z.object({ price: z.number().int().min(1).max(100000), available: z.boolean() });
type FormValues = z.infer<typeof formSchema>;
async function post(path: string, body: unknown) {
  const response = await fetch("/api/" + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const result = await response.json();
  if (!response.ok || result.errors) throw new Error(result.error?.message ?? result.errors?.[0]?.message ?? "Request failed.");
  return result;
}
function MenuEditor({ restaurantId, item, onNotice }: { restaurantId: string; item: MenuItem; onNotice: (s: string) => void }) {
  const client = useQueryClient();
  const form = useForm<FormValues>({ resolver: zodResolver(formSchema), defaultValues: { price: item.price, available: item.available !== false } });
  const save = useMutation({
    mutationFn: (values: FormValues) => post("restaurants/" + restaurantId + "/menu/" + item.id, values),
    onSuccess() { client.invalidateQueries({ queryKey: ["catalog"] }); onNotice("Menu item updated."); },
    onError(error: Error) { onNotice(error.message); }
  });
  return <form className="menu-editor" onSubmit={form.handleSubmit(values => save.mutate(values))}>
    <div><b>{item.name}</b><label className="availability"><input type="checkbox" {...form.register("available")}/> Available</label></div>
    <label>Price (Rs)<input type="number" {...form.register("price", { valueAsNumber: true })}/></label>
    <button className="outline" disabled={save.isPending}>Save</button>
    {form.formState.errors.price && <small role="alert">Enter a valid price.</small>}
  </form>;
}
export default function KitchenPanel({ restaurants, onNotice }: { restaurants: Restaurant[]; onNotice: (s: string) => void }) {
  const [id, setId] = useState("");
  const restaurant = restaurants.find(r => r.id === id) ?? restaurants[0];
  const stats = useQuery({
    queryKey: ["stats", restaurant?.id], enabled: !!restaurant, refetchInterval: 15000,
    queryFn: async () => (await post("graphql", { query: "query($id:String!){ kitchenStats(restaurantId:$id){ orders delivered revenue } }", variables: { id: restaurant.id } })).data.kitchenStats as { orders: number; delivered: number; revenue: number }
  });
  if (!restaurant) return null;
  return <div className="kitchen-panel">
    <div className="section-title"><div><span className="eyebrow">KITCHEN MANAGEMENT</span><h2>Operations</h2></div>
      <select aria-label="Choose kitchen" value={restaurant.id} onChange={e => setId(e.target.value)}>{restaurants.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}</select></div>
    <div className="stat-grid">
      <div><small>Orders</small><b>{stats.data?.orders ?? "—"}</b></div>
      <div><small>Delivered</small><b>{stats.data?.delivered ?? "—"}</b></div>
      <div><small>Delivered revenue</small><b>Rs {(stats.data?.revenue ?? 0).toLocaleString()}</b></div>
    </div>
    {stats.isError && <p role="alert">Statistics could not be loaded.</p>}
    <h3>Menu management</h3>
    <div className="menu-edit-list">{restaurant.menu.map(item => <MenuEditor key={restaurant.id + item.id} restaurantId={restaurant.id} item={item} onNotice={onNotice}/>)}</div>
    <p className="muted">Changes apply to this temporary demo catalog.</p>
  </div>;
}
