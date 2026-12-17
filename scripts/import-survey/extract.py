"""
Read a cleaned household-survey workbook (one "All Data" sheet with kebele
heading rows, plus "Notes" and "Repetitions") and write one JSON file of
groups and people, with a list of issues per person.

    python -I scripts/import-survey/extract.py <workbook.xlsx> <Wereda> <out.json>

The output holds personal data: write it OUTSIDE the project folder and delete
it after importing. Then run import.ts on it.
"""
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

import openpyxl

VALID_PHONE = re.compile(r"^0[79]\d{8}$")
RED = "FFFF0000"


def text(v):
    if v is None:
        return None
    s = str(v).strip()
    return s or None


def clean_kebele(name):
    return re.sub(r"\s+kebele$", "", name.strip(), flags=re.I)


def main(path, wereda, out):
    wb = openpyxl.load_workbook(path, data_only=True)
    ws = wb["All Data"]
    header = [c.value for c in ws[1]]
    col = {h: i for i, h in enumerate(header)}
    source_name = Path(path).name

    people, kebele, group = [], None, None
    for row in ws.iter_rows(min_row=2):
        v = [c.value for c in row]
        if all(x is None for x in v):
            continue
        if isinstance(v[0], str) and all(x is None for x in v[1:]):  # kebele heading
            kebele, group = clean_kebele(v[0]), None
            continue
        if v[col["Group"]] is not None:
            group = int(v[col["Group"]])
        name_cell = row[col["Name"]]
        red = bool(name_cell.fill and name_cell.fill.fill_type and name_cell.fill.fgColor.rgb == RED)
        g = lambda h: v[col[h]] if h in col else None
        people.append({
            "no": g("No."), "kebele": kebele, "group": group, "name": text(g("Name")),
            "age": g("Age"), "sex": text(g("Sex")), "phone": text(g("Phone")),
            "relationship": text(g("Relationship to household head")), "education": text(g("Education")),
            "marital": text(g("Marital status")), "family": g("Family size"),
            "responsibility": text(g("Household responsibility")), "income": text(g("Income source")),
            "energy": text(g("Electricity source")), "population": text(g("Population composition")),
            "land": g("Land size (ha)"), "settlement": text(g("Geographical location")),
            "sourceRow": g("Source row"), "red": red, "issues": [],
        })

    where = lambda p: f"{p['kebele']} group {p['group']}"

    # --- notes written by whoever cleaned the file -------------------------
    notes = [[text(c) for c in r] for r in wb["Notes"].iter_rows(values_only=True)] if "Notes" in wb.sheetnames else []
    responsibility_estimated = any(r[0] and "this split is NOT from the survey data" in r[0] for r in notes)
    phone_notes, cell_notes = {}, defaultdict(list)
    for r in notes:
        if r[0] and len(r) >= 5 and r[1] and r[2] and r[4] and str(r[1]).isdigit():
            phone_notes[(r[0], int(r[1]), r[2])] = r[4]
        m = r[0] and re.match(r"^\W*(.+?) group (\d+) - (.+?) \(source row \d+\): (.+)$", r[0])
        if m:
            cell_notes[(clean_kebele(m[1]), int(m[2]), m[3].strip())].append(m[4].strip())

    # --- similar names flagged in Repetitions table D ----------------------
    similar = []
    if "Repetitions" in wb.sheetnames:
        rows = list(wb["Repetitions"].iter_rows(values_only=True))
        in_d = False
        for r in rows:
            if isinstance(r[0], str) and r[0].startswith("D."):
                in_d = True
                continue
            if in_d and isinstance(r[0], str) and r[0] != "Name" and r[2]:
                similar.append((r[0].strip(), clean_kebele(r[2])))
        similar = [similar[i:i + 2] for i in range(0, len(similar) - 1, 2)]

    by_phone = defaultdict(list)
    by_name = defaultdict(list)
    for p in people:
        if p["phone"]:
            by_phone[p["phone"]].append(p)
        if p["name"]:
            by_name[(p["kebele"], p["name"].lower())].append(p)

    for p in people:
        iss = p["issues"]
        # phone
        if not p["phone"]:
            iss.append("No phone number in the list")
        elif not VALID_PHONE.match(p["phone"]):
            iss.append(f"Phone number incomplete or wrong length (as listed: {p['phone']})")
        note = phone_notes.get((p["kebele"], p["group"], p["name"]))
        if note and VALID_PHONE.match(p["phone"] or ""):
            iss.append(f"Phone may be wrong: {note}")
        others = [o for o in by_phone.get(p["phone"], []) if o is not p]
        if others:
            same = [o for o in others if (o["kebele"], o["group"]) == (p["kebele"], p["group"])]
            diff = [o for o in others if o not in same]
            if same:
                iss.append("Shares a phone number with " + ", ".join(o["name"] for o in same) + " in her group")
            if diff:
                iss.append("Same phone number as " + "; ".join(f"{o['name']} ({where(o)})" for o in diff))
        # age
        if not isinstance(p["age"], (int, float)):
            iss.append("Age missing")
            p["age"] = None
        elif p["age"] < 18 or p["age"] > 35:
            iss.append(f"Age {int(p['age'])} is outside 18-35: check")
        if p["red"] and p["age"] is not None and 18 <= p["age"] <= 35:
            iss.append("Marked red in the original list (reason not given)")
        # duplicates
        twins = [o for o in by_name[(p["kebele"], (p["name"] or "").lower())] if o is not p]
        for o in twins:
            iss.append(f"Same name as another woman in {p['kebele']} ({where(o)}): same person?")
        for a, b in similar:
            for me, other in ((a, b), (b, a)):
                if me == (p["name"], p["kebele"]):
                    iss.append(f"Possibly the same woman as {other[0]} in {other[1]} (similar name, same age)")
        # values
        if isinstance(p["land"], (int, float)) and p["land"] > 10:
            iss.append(f"Land size {p['land']:g} ha looks unusually large: check")
        if p["name"] and len(p["name"].split()) < 2:
            iss.append("Only one name given")
        iss.extend("Unreadable in source: " + n for n in cell_notes.get((p["kebele"], p["group"], p["name"]), []))

        # Household responsibility: the cleaner turned the survey's "Medium" into
        # Limited / Extensive at random. Keep what the survey actually recorded.
        if responsibility_estimated and p["responsibility"] in ("Limited", "Extensive"):
            p["responsibility"] = "Medium"
        if p["population"] in ("N/A", "None"):
            p["population"] = None
        p["source"] = f"{source_name}: {where(p)}, No. {p['no']}"

    groups = defaultdict(list)
    for p in people:
        groups[(p["kebele"], p["group"])].append(p)
    data = {
        "wereda": wereda,
        "source": source_name,
        "groups": [
            {"kebele": k, "number": n, "members": members}
            for (k, n), members in groups.items()
        ],
    }
    Path(out).write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    flagged = sum(1 for p in people if p["issues"])
    print(f"{len(people)} people in {len(groups)} groups; {flagged} with at least one issue -> {out}")


if __name__ == "__main__":
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    main(*sys.argv[1:])
