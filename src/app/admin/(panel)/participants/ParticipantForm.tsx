"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Field, FormAlert, SelectField, SubmitButton, useRemountKey } from "@/components/admin/form";
import { btn } from "@/components/admin/ui";
import { WEREDAS, type ActionState } from "@/lib/admin/validation";

export type ParticipantFormValues = {
  firstName: string;
  fatherName: string;
  grandfatherName: string;
  faydaId: string;
  phone: string;
  householdSize: string;
  dateOfBirth: string;
  weredaId: string;
  kebele: string;
};

export function ParticipantForm({
  action,
  initial,
  mode,
}: {
  action: (prev: ActionState, fd: FormData) => Promise<ActionState>;
  initial?: Partial<ParticipantFormValues>;
  mode: "create" | "edit";
}) {
  const [state, formAction] = useActionState(action, {});
  const e = state.fieldErrors ?? {};
  const v: Partial<ParticipantFormValues> = state.values ?? initial ?? {};
  const formKey = useRemountKey(state);

  return (
    <form key={formKey} action={formAction} className="space-y-6">
      <fieldset className="grid gap-4 sm:grid-cols-3">
        <legend className="mb-2 text-sm font-semibold text-neutral-700">Name</legend>
        <Field label="First name" name="firstName" defaultValue={v.firstName} error={e.firstName} required />
        <Field label="Father's name" name="fatherName" defaultValue={v.fatherName} error={e.fatherName} required />
        <Field label="Grandfather's name" name="grandfatherName" defaultValue={v.grandfatherName} error={e.grandfatherName} />
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-3">
        <legend className="mb-2 text-sm font-semibold text-neutral-700">Identity and contact</legend>
        <Field
          label="Fayda FAN"
          name="faydaId"
          inputMode="numeric"
          defaultValue={v.faydaId}
          error={e.faydaId}
          hint="16-digit FAN (front of the card)"
        />
        <Field label="Phone" name="phone" type="tel" defaultValue={v.phone} error={e.phone} hint="e.g. 0911234567" />
        <Field
          label="Household size"
          name="householdSize"
          type="number"
          min={1}
          max={30}
          defaultValue={v.householdSize}
          error={e.householdSize}
          hint="Number of people in her household"
        />
        <Field label="Date of birth" name="dateOfBirth" type="date" defaultValue={v.dateOfBirth} error={e.dateOfBirth} />
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-3">
        <legend className="mb-2 text-sm font-semibold text-neutral-700">Location</legend>
        <SelectField label="Wereda" name="weredaId" defaultValue={v.weredaId ?? ""} error={e.weredaId} required>
          <option value="" disabled>
            Choose…
          </option>
          {WEREDAS.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}
            </option>
          ))}
        </SelectField>
        <Field label="Kebele" name="kebele" defaultValue={v.kebele} error={e.kebele} />
      </fieldset>

      <FormAlert state={state} />

      <div className="flex flex-wrap gap-2">
        <SubmitButton>{mode === "create" ? "Save participant" : "Save changes"}</SubmitButton>
        {mode === "create" && (
          <button type="submit" name="addAnother" value="1" className={btn.secondary}>
            Save and add another
          </button>
        )}
        <Link href="/admin/participants" className={btn.secondary}>
          Back to list
        </Link>
      </div>
    </form>
  );
}
