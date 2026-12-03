"use client";

import { useActionState } from "react";
import Link from "next/link";
import { FormAlert, SubmitButton } from "@/components/admin/form";
import { btn, inputClass } from "@/components/admin/ui";
import { importParticipants, type ImportState } from "../actions";

export function ImportForm() {
  const [state, action] = useActionState<ImportState, FormData>(importParticipants, {});
  return (
    <form action={action} className="space-y-4">
      <input type="file" name="file" accept=".csv,text/csv" required className={inputClass} />
      <FormAlert state={state} />
      {state.rowErrors && state.rowErrors.length > 0 && (
        <div className="max-h-80 overflow-auto rounded-lg border border-red-200">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-red-50">
              <tr>
                <th className="px-3 py-2 font-semibold text-red-900">Row</th>
                <th className="px-3 py-2 font-semibold text-red-900">Problem</th>
              </tr>
            </thead>
            <tbody>
              {state.rowErrors.map((r, i) => (
                <tr key={i} className="border-t border-red-100">
                  <td className="px-3 py-1.5 tabular-nums">{r.row}</td>
                  <td className="px-3 py-1.5">{r.message}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="flex gap-2">
        <SubmitButton pendingText="Checking and importing…">Import</SubmitButton>
        {state.ok && (
          <Link href="/admin/participants" className={btn.secondary}>
            View participants
          </Link>
        )}
      </div>
    </form>
  );
}
