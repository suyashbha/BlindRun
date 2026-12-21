"""Enrich existing matches from a local CSV or JSONL export.
Rows must identify an existing report with slug, company, reportId.
Optional columns are round, platform, lastReported, level, variant.
No network requests are made. The original index is preserved until written.
"""
import csv
import json
import pathlib
import sys

root = pathlib.Path(__file__).resolve().parents[1]
target = root / "extension" / "companies.js"
if len(sys.argv) != 2:
    raise SystemExit("Usage: python scripts/build_companies.py local.csv|local.jsonl")
source = pathlib.Path(sys.argv[1])
with source.open(encoding="utf-8-sig", newline="") as stream:
    rows = list(csv.DictReader(stream)) if source.suffix.lower() == ".csv" else [json.loads(line) for line in stream if line.strip()]
text = target.read_text(encoding="utf-8")
index = json.loads(text.split("const blindRunIndex=", 1)[1].strip().removesuffix(";"))
updated = 0
for row in rows:
    for entry in index.get(row.get("slug", ""), []):
        if entry[0] != row.get("company") or entry[1] != row.get("reportId"):
            continue
        meta = dict(entry[2]) if len(entry) > 2 else {}
        for key in ("round", "platform", "lastReported", "level"):
            if row.get(key):
                meta[key] = str(row[key])[:80]
        if "variant" in row:
            meta["variant"] = str(row["variant"]).lower() in ("true", "1")
        entry[2:] = [meta]
        updated += 1
target.write_text("// Adapted from TrueInterview (CC BY 4.0). See SOURCES.txt.\nconst blindRunIndex=" + json.dumps(index, separators=(",", ":")) + ";\n", encoding="utf-8")
print(f"Updated {updated} existing matches")
