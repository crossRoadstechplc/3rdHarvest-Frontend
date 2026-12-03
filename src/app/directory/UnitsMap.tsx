"use client";

import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import { Circle, CircleMarker, MapContainer, TileLayer, Tooltip, useMap } from "react-leaflet";
import type { PublicUnit } from "@/lib/directory";
import type { Area } from "@/lib/places";
import { STATUS, formatDate, kgFmt } from "./status";

export default function UnitsMap({
  units,
  selected,
  onSelect,
  focus,
  area,
  compact = false,
}: {
  units: PublicUnit[];
  selected: string | null;
  onSelect: (code: string | null) => void;
  /** unit picked from the list: pan to it */
  focus: string | null;
  /** the wereda this map shows; the view is fitted to its area */
  area: Area;
  /** smaller markers for the side-by-side overview */
  compact?: boolean;
}) {
  return (
    <MapContainer
      center={area.center}
      zoom={11}
      minZoom={8}
      zoomSnap={0.25}
      zoomDelta={0.5}
      maxZoom={16}
      scrollWheelZoom={false}
      // On phones, one-finger drags on the small overview maps would trap page scrolling;
      // panning stays available in the full view.
      dragging={!(compact && window.matchMedia("(pointer: coarse)").matches)}
      preferCanvas
      className="h-full w-full"
    >
      {/* OpenStreetMap standard tiles - fine for modest traffic; for a busy public
          site switch to a keyed provider (MapTiler, Stadia) per OSM tile policy. */}
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        className="bloom-tiles"
      />

      <Circle
        center={area.center}
        radius={area.radiusKm * 1000}
        pathOptions={{ color: "#1c3b2b", weight: 1.5, dashArray: "6 6", fillColor: "#3f7a57", fillOpacity: 0.05 }}
        interactive={false}
      />
      <Camera units={units} focus={focus} area={area} />

      {units.map((u) => {
        const s = STATUS[u.status];
        const isSel = selected === u.code;
        const [now, prev] = u.coffee;
        const change = now && prev && prev.kg > 0 ? ((now.kg - prev.kg) / prev.kg) * 100 : null;
        return (
          <CircleMarker
            key={u.code}
            center={[u.lat!, u.lng!]}
            radius={isSel ? 10 : compact ? 5 : 7}
            pathOptions={{
              color: "#ffffff",
              weight: isSel ? 3 : 1.5,
              fillColor: s.color,
              fillOpacity: 0.95,
            }}
            eventHandlers={{
              mouseover: () => onSelect(u.code),
              click: () => onSelect(u.code),
            }}
          >
            <Tooltip direction="top" offset={[0, -8]} className="bloom-tip" opacity={1}>
              <div className="w-64 p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-serif text-lg font-semibold">{u.code}</span>
                  <span
                    className="rounded-full px-2 py-0.5 text-[11px] font-semibold text-white"
                    style={{ background: s.color }}
                  >
                    {s.label}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-forest/60">
                  {u.kebele}, {u.wereda} wereda
                </p>
                <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
                  <dt className="text-forest/55">Bloom Team</dt>
                  <dd className="text-right font-medium">{u.teamName ?? u.team}</dd>
                  <dt className="text-forest/55">Members</dt>
                  <dd className="text-right font-medium">{u.members} women</dd>
                  <dt className="text-forest/55">Installed</dt>
                  <dd className="text-right font-medium">{formatDate(u.installedAt)}</dd>
                  {now && (
                    <>
                      <dt className="text-forest/55">Coffee {now.year}</dt>
                      <dd className="text-right font-medium">
                        {kgFmt.format(now.kg)} kg
                        {change !== null && (
                          <span className={change >= 0 ? "ml-1 text-[#2f7d4f]" : "ml-1 text-[#c2410c]"}>
                            {change >= 0 ? "▲" : "▼"}
                            {Math.abs(change).toFixed(0)}%
                          </span>
                        )}
                      </dd>
                    </>
                  )}
                </dl>
              </div>
            </Tooltip>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}

function Camera({ units, focus, area }: { units: PublicUnit[]; focus: string | null; area: Area }) {
  const map = useMap();
  // Fit the whole wereda (area circle + every unit) once the map mounts.
  useEffect(() => {
    const dLat = area.radiusKm / 110.6;
    const dLng = area.radiusKm / (111.3 * Math.cos((area.center[0] * Math.PI) / 180));
    const pts: [number, number][] = [
      [area.center[0] - dLat, area.center[1] - dLng],
      [area.center[0] + dLat, area.center[1] + dLng],
      ...units.filter((u) => u.lat !== null && u.lng !== null).map((u) => [u.lat!, u.lng!] as [number, number]),
    ];
    // wait a frame so the container has its final size before fitting
    const t = setTimeout(() => {
      map.invalidateSize();
      map.fitBounds(pts, { padding: [16, 16] });
    }, 60);
    return () => clearTimeout(t);
    // fit once per mount; filters only hide/show markers
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, area]);
  useEffect(() => {
    const u = units.find((x) => x.code === focus);
    if (u && u.lat !== null && u.lng !== null) map.flyTo([u.lat, u.lng], Math.max(map.getZoom(), 13), { duration: 0.8 });
    // only react to a new focus, not to filter changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus, map]);
  return null;
}
