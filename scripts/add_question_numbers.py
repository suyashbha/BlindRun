"""Add problem numbers to an existing company catalog.

Usage: python scripts/add_question_numbers.py public-index.json [catalog.md ...]
The public index is the simplified_problems.json from juyingnan/leetcode_problems.
Optional Markdown catalogs supply additional slug matches.
"""
import json
import re
import sys
from pathlib import Path

if len(sys.argv) < 2:
    raise SystemExit(__doc__)

numbers = {}
for name in sys.argv[2:]:
    text = Path(name).read_text(encoding="utf8")
    for number, slug in re.findall(
        r"(\d+)\s*\|\s*\[[^\]]+\]\(https?://leetcode\.com/problems/([a-z0-9-]+)", text
    ):
        numbers[slug] = int(number)

index = json.loads(Path(sys.argv[1]).read_text(encoding="utf8"))
for row in index["stat_status_pairs"]:
    numbers[row["slug"]] = int(row["id"])

# Public references for entries absent from the two indexes.
numbers.update({"bold-words-in-string": 758, "equal-tree-partition": 663, "user-purchase-platform": 1127})
path = Path(__file__).resolve().parents[1] / "extension/company-catalog.json"
catalog = json.loads(path.read_text(encoding="utf8"))
missing = set()
for questions in catalog.values():
    for row in questions:
        number = numbers.get(row[0], row[4] if len(row) > 4 else None)
        row[4:] = [number]
        if number is None:
            missing.add(row[0])
path.write_text(json.dumps(catalog, separators=(",", ":")), encoding="utf8")
print(f"Updated {path}; {len(missing)} slugs without numbers")
