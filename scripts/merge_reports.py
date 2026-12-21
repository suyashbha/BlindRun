"""Add exact-title matches from a local TrueInterview archive.
Usage: python scripts/merge_reports.py reports.zip catalog.md [catalog...]
"""
import csv
import io
import json
import pathlib
import re
import sys
import zipfile

if len(sys.argv) < 3:
    raise SystemExit(__doc__)
titles = {}
ambiguous = set()
for filename in sys.argv[2:]:
    text = pathlib.Path(filename).read_text(encoding="utf-8-sig")
    for title, slug in re.findall(r'\d+\s*\|\s*\[([^\]]+)\]\(https?://leetcode.com/problems/([a-z0-9-]+)', text):
        key = title.strip().casefold()
        if key in titles and titles[key] != slug:
            ambiguous.add(key)
        titles[key] = slug
target = pathlib.Path(__file__).resolve().parents[1] / "extension/companies.js"
index = json.loads(target.read_text(encoding="utf-8").split("const blindRunIndex=", 1)[1].strip().removesuffix(";"))
added = 0
with zipfile.ZipFile(sys.argv[1]) as archive:
    for path in archive.namelist():
        if "/companies/" not in path or not path.endswith("/all.csv"):
            continue
        readme = archive.read(path.removesuffix("all.csv") + "README.md").decode("utf-8")
        name = re.search(r"^# (.+?) interview questions", readme, re.M | re.I)
        if not name:
            continue
        for row in csv.DictReader(io.StringIO(archive.read(path).decode("utf-8-sig"))):
            key = row["Title"].strip().casefold()
            slug = titles.get(key)
            if not slug or key in ambiguous or row["Format"] not in ("SQL", "Object-Oriented Programming", "AI Coding"):
                continue
            match = re.fullmatch(r"https://trueinterview.io/questions/([a-z0-9-]+)", row["Link"])
            if not match:
                continue
            entries = index.setdefault(slug, [])
            if any(entry[0].casefold() == name[1].casefold() for entry in entries):
                continue
            meta = {"format": row["Format"]}
            if row.get("Last Reported"):
                meta["lastReported"] = row["Last Reported"]
            entries.append([name[1], match[1], meta])
            added += 1
target.write_text("// Adapted from TrueInterview (CC BY 4.0). See SOURCES.txt.\nconst blindRunIndex=" + json.dumps(index, separators=(",", ":")) + ";\n", encoding="utf-8")
print(f"Added {added} matches")
