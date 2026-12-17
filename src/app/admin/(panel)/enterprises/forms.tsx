"use client";

import { useActionState, useMemo, useState } from "react";
import { Field, FormAlert, SelectField, SubmitButton, useRemountKey } from "@/components/admin/form";
import { btn, inputClass } from "@/components/admin/ui";
import { cn } from "@/lib/utils";
import { ROLES, WEREDAS, type ActionState, type RoleValue } from "@/lib/admin/validation";

type Action = (prev: ActionState, fd: FormData) => Promise<ActionState>;

export type Candidate = { id: number; code: string; name: string; weredaId: number; kebele: string | null };

function candidateLabel(c: Candidate) {
  return `${c.code} · ${c.name}${c.kebele ? ` (${c.kebele})` : ""}`;
}

// ---------------------------------------------------------------------------
// New enterprise: wereda + 3 members
// ---------------------------------------------------------------------------
export function NewEnterpriseForm({ action, candidates }: { action: Action; candidates: Candidate[] }) {
  const [state, formAction] = useActionState(action, {});
  const [weredaId, setWeredaId] = useState<number | null>(null);
  const [kebeleFilter, setKebeleFilter] = useState("");
  const [search, setSearch] = useState("");
  const [picked, setPicked] = useState<Record<RoleValue, string>>({ coordinator: "", lead_technician: "", technician: "" });

  const pool = useMemo(() => {
    const s = search.trim().toLowerCase();
    const k = kebeleFilter.trim().toLowerCase();
    return candidates.filter(
      (c) =>
        c.weredaId === weredaId &&
        (!k || (c.kebele ?? "").toLowerCase().includes(k)) &&
        (!s || c.name.toLowerCase().includes(s) || c.code.toLowerCase().includes(s)),
    );
  }, [candidates, weredaId, search, kebeleFilter]);

  const byId = useMemo(() => new Map(candidates.map((c) => [String(c.id), c])), [candidates]);
  const available = weredaId ? candidates.filter((c) => c.weredaId === weredaId).length : 0;

  return (
    <form action={formAction} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <SelectField
          label="Wereda"
          name="weredaId"
          required
          defaultValue=""
          error={state.fieldErrors?.weredaId}
          onChange={(e) => {
            setWeredaId(Number(e.target.value) || null);
            setPicked({ coordinator: "", lead_technician: "", technician: "" });
          }}
        >
          <option value="" disabled>
            Choose…
          </option>
          {WEREDAS.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}
            </option>
          ))}
        </SelectField>
        <Field label="Kebele" name="kebele" value={kebeleFilter} onChange={(e) => setKebeleFilter(e.target.value)} hint="Also filters the women below" />
        <Field label="Enterprise name (optional)" name="name" />
      </div>

      {weredaId && (
        <div className="space-y-4 rounded-xl border border-neutral-200 bg-neutral-50 p-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <p className="text-sm text-neutral-700">
              {available} woman/women in this wereda are not yet in an enterprise.
              {pool.length !== available && ` ${pool.length} match the filters.`}
            </p>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or code…"
              className={`${inputClass} max-w-xs`}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {ROLES.map((r) => {
              const takenElsewhere = new Set(Object.entries(picked).filter(([role]) => role !== r.value).map(([, id]) => id));
              const current = picked[r.value] ? byId.get(picked[r.value]) : undefined;
              const options = pool.filter((c) => !takenElsewhere.has(String(c.id)));
              if (current && !options.includes(current)) options.unshift(current);
              return (
                <SelectField
                  key={r.value}
                  label={r.label}
                  name={r.value}
                  value={picked[r.value]}
                  onChange={(e) => setPicked((p) => ({ ...p, [r.value]: e.target.value }))}
                >
                  <option value="">— none yet —</option>
                  {options.map((c) => (
                    <option key={c.id} value={c.id}>
                      {candidateLabel(c)}
                    </option>
                  ))}
                </SelectField>
              );
            })}
          </div>
        </div>
      )}

      <FormAlert state={state} />
      <SubmitButton pendingText="Creating…">Create enterprise</SubmitButton>
    </form>
  );
}

// ---------------------------------------------------------------------------
// Enterprise details
// ---------------------------------------------------------------------------
export function EnterpriseDetailsForm({
  action,
  initial,
}: {
  action: Action;
  initial: { name: string; kebele: string; status: string };
}) {
  const [state, formAction] = useActionState(action, {});
  const formKey = useRemountKey(state);
  return (
    <form key={`${formKey}-${initial.status}`} action={formAction} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Name" name="name" defaultValue={initial.name} />
        <Field label="Kebele" name="kebele" defaultValue={initial.kebele} />
        <SelectField label="Status" name="status" defaultValue={initial.status}>
          <option value="forming">forming</option>
          <option value="formed">formed</option>
          <option value="operational">operational</option>
          <option value="inactive">inactive</option>
        </SelectField>
      </div>
      <FormAlert state={state} />
      <SubmitButton>Save details</SubmitButton>
    </form>
  );
}

// ---------------------------------------------------------------------------
// Add a member (role optional)
// ---------------------------------------------------------------------------
export function AddMemberForm({ action, roles, candidates }: { action: Action; roles: RoleValue[]; candidates: Candidate[] }) {
  const [state, formAction] = useActionState(action, {});
  const [search, setSearch] = useState("");
  const s = search.trim().toLowerCase();
  const options = candidates.filter((c) => !s || c.name.toLowerCase().includes(s) || c.code.toLowerCase().includes(s) || (c.kebele ?? "").toLowerCase().includes(s));

  if (candidates.length === 0) {
    return <p className="text-sm text-neutral-600">No ungrouped women left in this wereda to add.</p>;
  }
  return (
    <form action={formAction} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_2fr]">
        <SelectField label="Role" name="role" defaultValue="">
          <option value="">Assign later</option>
          {roles.map((r) => (
            <option key={r} value={r}>
              {ROLES.find((x) => x.value === r)?.label}
            </option>
          ))}
        </SelectField>
        <Field label="Search" name="_search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name, code, kebele" />
        <SelectField label="Participant" name="participantId" required defaultValue="">
          <option value="" disabled>
            {options.length} available…
          </option>
          {options.map((c) => (
            <option key={c.id} value={c.id}>
              {candidateLabel(c)}
            </option>
          ))}
        </SelectField>
      </div>
      <FormAlert state={state} />
      <SubmitButton>Add member</SubmitButton>
    </form>
  );
}

// ---------------------------------------------------------------------------
// Role of one member: saves as soon as it changes
// ---------------------------------------------------------------------------
export function MemberRoleForm({ action, role, taken }: { action: Action; role: RoleValue | null; taken: RoleValue[] }) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="flex items-center gap-2">
      <select
        name="role"
        aria-label="Role"
        defaultValue={role ?? ""}
        disabled={pending}
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
        className={cn(inputClass, "w-44 py-1.5")}
      >
        <option value="">Not assigned</option>
        {ROLES.map((r) => (
          <option key={r.value} value={r.value} disabled={r.value !== role && taken.includes(r.value)}>
            {r.label}
          </option>
        ))}
      </select>
      {state.error && <span className="text-xs text-red-700">{state.error}</span>}
    </form>
  );
}

// ---------------------------------------------------------------------------
// Bloom Unit installation
// ---------------------------------------------------------------------------
type UnitValues = { siteName: string; latitude: string; longitude: string; installedAt: string; status: string };

export function UnitForm({ action, initial }: { action: Action; initial: UnitValues }) {
  const [state, formAction] = useActionState(action, {});
  const formKey = useRemountKey(state);
  return (
    <UnitFormFields
      key={formKey}
      formAction={formAction}
      state={state}
      v={(state.values as UnitValues | undefined) ?? initial}
    />
  );
}

function UnitFormFields({ formAction, state, v }: { formAction: (fd: FormData) => void; state: ActionState; v: UnitValues }) {
  const e = state.fieldErrors ?? {};
  const [lat, setLat] = useState(v.latitude);
  const [lng, setLng] = useState(v.longitude);
  const [geoMsg, setGeoMsg] = useState("");

  function captureLocation() {
    if (!navigator.geolocation) return setGeoMsg("This device can't share its location.");
    setGeoMsg("Getting location…");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(6));
        setLng(pos.coords.longitude.toFixed(6));
        setGeoMsg(`Location captured (±${Math.round(pos.coords.accuracy)} m).`);
      },
      (err) => setGeoMsg(`Couldn't get location: ${err.message}`),
      { enableHighAccuracy: true, timeout: 20000 },
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField label="Status" name="status" defaultValue={v.status} error={e.status}>
          <option value="pending">pending (not installed yet)</option>
          <option value="installed">installed</option>
          <option value="operational">operational</option>
          <option value="faulty">faulty</option>
          <option value="decommissioned">decommissioned</option>
        </SelectField>
        <Field label="Install date" name="installedAt" type="date" defaultValue={v.installedAt} error={e.installedAt} />
        <Field label="Site name" name="siteName" defaultValue={v.siteName} className="sm:col-span-2" hint="e.g. village or landmark" />
        <Field
          label="Latitude"
          name="latitude"
          inputMode="decimal"
          value={lat}
          onChange={(ev) => setLat(ev.target.value)}
          error={e.latitude}
          placeholder="7.xxxxxx"
        />
        <Field
          label="Longitude"
          name="longitude"
          inputMode="decimal"
          value={lng}
          onChange={(ev) => setLng(ev.target.value)}
          error={e.longitude}
          placeholder="35.xxxxxx"
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={captureLocation} className={btn.secondary}>
          Use my current location
        </button>
        {geoMsg && <span className="text-sm text-neutral-600">{geoMsg}</span>}
      </div>
      <FormAlert state={state} />
      <SubmitButton>Save Bloom Unit</SubmitButton>
    </form>
  );
}

// ---------------------------------------------------------------------------
// Coffee kg / year
// ---------------------------------------------------------------------------
export function CoffeeForm({ action }: { action: Action }) {
  const [state, formAction] = useActionState(action, {});
  const v = state.values ?? { year: String(new Date().getFullYear()), quantityKg: "", notes: "" };
  const e = state.fieldErrors ?? {};
  return (
    <form action={formAction} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-[120px_160px_1fr]">
        <Field label="Year" name="year" type="number" defaultValue={v.year} error={e.year} />
        <Field label="Coffee (kg)" name="quantityKg" type="number" step="0.01" min={0} defaultValue={v.quantityKg} error={e.quantityKg} />
        <Field label="Notes" name="notes" defaultValue={v.notes} />
      </div>
      <FormAlert state={state} />
      <SubmitButton>Save year</SubmitButton>
      <p className="text-xs text-neutral-500">Saving a year that already exists replaces its figure.</p>
    </form>
  );
}
