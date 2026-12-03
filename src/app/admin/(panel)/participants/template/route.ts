import { isAdmin } from "@/lib/admin/session";
import { toCsv } from "@/lib/admin/csv";

// Blank import template with one fictional example row.
export async function GET() {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 });
  const csv = toCsv([
    ["first_name", "father_name", "grandfather_name", "fayda_id", "phone", "household_size", "date_of_birth", "wereda", "kebele"],
    ["Example", "Name", "Delete-this-row", "123456789012", "0911234567", "5", "2001-04-15", "Tello", "Example kebele"],
  ]);
  return new Response("﻿" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="bloom-participants-template.csv"',
    },
  });
}
