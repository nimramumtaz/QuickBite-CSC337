"use client";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import type { Point } from "../../../packages/shared/src/index";
const pin = (label: string, color: string) => L.divIcon({
  className: "map-icon", html: '<span style="background:' + color + '">' + label + '</span>',
  iconSize: [36, 36], iconAnchor: [18, 18]
});
const destinationIcon = pin("⌂", "#e25d3d");
const riderIcon = pin("➜", "#194c38");
const kitchenIcon = pin("K", "#735140");
function ClickPin({ onPick }: { onPick?: (p: Point) => void }) {
  useMapEvents({ click(event) { onPick?.({ lat: event.latlng.lat, lng: event.latlng.lng }); } });
  return null;
}
export default function DeliveryMap({ point, rider, kitchen, onPick }: { point: Point; rider?: Point; kitchen?: Point; onPick?: (p: Point) => void }) {
  const center = kitchen ? [(point.lat + kitchen.lat) / 2, (point.lng + kitchen.lng) / 2] as [number, number] : [point.lat, point.lng] as [number, number];
  return <MapContainer center={center} zoom={14} scrollWheelZoom={false} className="delivery-map">
    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' />
    <ClickPin onPick={onPick} />
    <Marker position={[point.lat, point.lng]} icon={destinationIcon} />
    {kitchen && <Marker position={[kitchen.lat, kitchen.lng]} icon={kitchenIcon} />}
    {rider && <Marker position={[rider.lat, rider.lng]} icon={riderIcon} />}
  </MapContainer>;
}
