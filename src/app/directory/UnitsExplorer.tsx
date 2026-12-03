"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { ArrowLeft, Maximize2, MapPin, Search, Users } from "lucide-react";
import type { PublicUnit } from "@/lib/directory";
import { AREAS, type Area } from "@/lib/places";
import { cn } from "@/lib/utils";
import { STATUS, STATUS_ORDER, formatDate, kgFmt, type Status } from "./status";

// Leaflet touches `window`, so the map only renders in the browser.
const UnitsMap = dynamic(() => import("./UnitsMap"), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center text-sm text-muted-foreground">Loading map…</div>,
});

export function UnitsExplorer({ units }: { units: PublicUnit[] }) {
  const [wereda, setWereda] = useState<number | "all">("all");
  const [hidden, setHidden] = useState<Set<Status>>(new Set());
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [focus, setFocus] = useState<string | null>(null);

  const inWereda = useMemo(
    () => units.filter((u) => wereda === "all" || u.weredaId === wereda),
    [units, wereda],
  );
  const visible = useMemo(() => inWereda.filter((u) => !hidden.has(u.status)), [inWereda, hidden]);
  const onMap = visible.filter((u) => STATUS[u.status].onMap && u.lat !== null && u.lng !== null);

  const counts = useMemo(() => {
    const c = Object.fromEntries(STATUS_ORDER.map((s) => [s, 0])) as Record<Status, number>;
    inWereda.forEach((u) => c[u.status]++);
    return c;
  }, [inWereda]);

  const listed = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return visible;
    return visible.filter((u) =>
      [u.code, u.team, u.teamName, u.kebele, u.wereda].some((v) => v?.toLowerCase().includes(q)),
    );
  }, [visible, query]);

  const sel = units.find((u) => u.code === selected) ?? null;

  const toggle = (s: Status) =>
    setHidden((h) => {
      const n = new Set(h);
      if (n.has(s)) n.delete(s);
      else n.add(s);
      return n;
    });

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="inline-flex rounded-full bg-sand p-1" role="tablist" aria-label="Wereda">
          {[{ id: "all" as const, name: "Overview" }, ...AREAS.map((a) => ({ id: a.weredaId, name: a.name }))].map(
            (w) => (
              <button
                key={w.id}
                role="tab"
                aria-selected={wereda === w.id}
                onClick={() => setWereda(w.id)}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  wereda === w.id ? "bg-forest text-white shadow-sm" : "text-forest/70 hover:text-forest",
                )}
              >
                {w.name}
              </button>
            ),
          )}
        </div>
        <div className="flex flex-wrap gap-2" aria-label="Show statuses">
          {STATUS_ORDER.map((s) => (
            <button
              key={s}
              onClick={() => toggle(s)}
              aria-pressed={!hidden.has(s)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-opacity",
                hidden.has(s) ? "border-border bg-transparent opacity-45" : "border-border bg-white",
              )}
            >
              <span className="size-2.5 rounded-full" style={{ background: STATUS[s].color }} />
              {STATUS[s].label}
              <span className="tabular-nums text-muted-foreground">{counts[s]}</span>
            </button>
          ))}
        </div>
      </div>

      {wereda === "all" && (
        <div className="grid gap-6 md:grid-cols-2">
          {AREAS.map((a) => (
            <MapCard
              key={a.weredaId}
              area={a}
              units={onMap.filter((u) => u.weredaId === a.weredaId)}
              total={units.filter((u) => u.weredaId === a.weredaId).length}
              selected={selected}
              onSelect={setSelected}
              focus={focus}
              onExpand={() => setWereda(a.weredaId)}
            />
          ))}
        </div>
      )}

      <div className={cn("grid gap-6", wereda !== "all" && "lg:grid-cols-[minmax(0,1fr)_23rem]")}>
        {wereda !== "all" && (
          <MapCard
            key={wereda}
            area={AREAS.find((a) => a.weredaId === wereda)!}
            units={onMap}
            total={inWereda.length}
            selected={selected}
            onSelect={setSelected}
            focus={focus}
            onBack={() => setWereda("all")}
            large
          />
        )}

        {/* Side panel */}
        <aside className={cn("flex flex-col gap-4", wereda !== "all" ? "lg:h-[44rem]" : "lg:grid lg:grid-cols-[23rem_1fr] lg:items-start")}>
          <div className="card-bloom p-5">
            {sel ? (
              <SelectedUnit unit={sel} />
            ) : (
              <div className="flex items-start gap-3 text-sm text-muted-foreground">
                <MapPin className="mt-0.5 size-5 shrink-0 text-gold-deep" />
                Hover over or tap a point on the map, or pick a unit from the list, to see its details here.
              </div>
            )}
          </div>

          <div className={cn("card-bloom flex min-h-[18rem] flex-1 flex-col overflow-hidden", wereda === "all" && "lg:h-[26rem]")}>
            <label className="flex items-center gap-2 border-b border-border px-4 py-3">
              <Search className="size-4 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search unit, team or kebele"
                className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
            </label>
            <ul className="flex-1 divide-y divide-border overflow-y-auto">
              {listed.slice(0, 300).map((u) => (
                <li key={u.code}>
                  <button
                    onClick={() => {
                      setSelected(u.code);
                      setFocus(u.code);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm hover:bg-muted",
                      selected === u.code && "bg-mint",
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="size-2.5 rounded-full" style={{ background: STATUS[u.status].color }} />
                      <span className="font-medium text-forest">{u.code}</span>
                      <span className="text-muted-foreground">{u.kebele}</span>
                    </span>
                    <span className="text-xs text-muted-foreground">{u.wereda}</span>
                  </button>
                </li>
              ))}
              {listed.length === 0 && <li className="px-4 py-6 text-center text-sm text-muted-foreground">No units match.</li>}
              {listed.length > 300 && (
                <li className="px-4 py-3 text-center text-xs text-muted-foreground">
                  Showing 300 of {listed.length} - search to narrow down.
                </li>
              )}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

function SelectedUnit({ unit: u }: { unit: PublicUnit }) {
  const s = STATUS[u.status];
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-serif text-2xl font-semibold text-forest">{u.code}</h3>
        <span className="rounded-full px-2.5 py-1 text-xs font-semibold text-white" style={{ background: s.color }}>
          {s.label}
        </span>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        {u.kebele}, {u.wereda} wereda
      </p>
      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <Fact label="Bloom Team" value={u.teamName ?? u.team} />
        <Fact label="Installed" value={formatDate(u.installedAt)} />
        <Fact
          label="Team"
          value={
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-3.5" /> {u.members} women
            </span>
          }
        />
        <Fact label="Location" value={u.lat !== null ? `${u.lat.toFixed(3)}, ${u.lng!.toFixed(3)}` : "Not installed yet"} />
      </dl>
      {u.coffee.length > 0 && (
        <div className="mt-4 rounded-xl bg-muted p-3">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Coffee processed</p>
          <div className="mt-2 flex items-end gap-4">
            {[...u.coffee].reverse().map((c) => (
              <div key={c.year}>
                <p className="font-serif text-xl font-semibold text-forest">{kgFmt.format(c.kg)} kg</p>
                <p className="text-xs text-muted-foreground">{c.year}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 font-medium text-forest">{value}</dd>
    </div>
  );
}

function MapCard({
  area,
  units,
  total,
  selected,
  onSelect,
  focus,
  onExpand,
  onBack,
  large = false,
}: {
  area: Area;
  units: PublicUnit[];
  total: number;
  selected: string | null;
  onSelect: (code: string | null) => void;
  focus: string | null;
  onExpand?: () => void;
  onBack?: () => void;
  large?: boolean;
}) {
  return (
    <div className="card-bloom flex flex-col overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3.5">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="grid size-8 place-items-center rounded-full hover:bg-muted"
              aria-label="Back to overview"
            >
              <ArrowLeft className="size-4" />
            </button>
          )}
          <div>
            <h3 className="font-serif text-xl font-semibold text-forest">{area.name} wereda</h3>
            <p className="text-xs text-muted-foreground">
              {units.length} of {total} units on the map
              {area.approximate && " · area outline approximate"}
            </p>
          </div>
        </div>
        {onExpand && (
          <button
            onClick={onExpand}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-border px-3 py-1.5 text-sm font-medium text-forest hover:bg-muted"
          >
            <Maximize2 className="size-3.5" /> Full view
          </button>
        )}
      </div>
      <div className={cn("relative", large ? "h-[62vh] min-h-[420px] lg:h-[40rem]" : "h-[20rem] sm:h-[26rem] lg:h-[32rem]")}>
        <UnitsMap units={units} selected={selected} onSelect={onSelect} focus={focus} area={area} compact={!large} />
      </div>
    </div>
  );
}
