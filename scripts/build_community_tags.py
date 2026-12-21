"""Build company-tags.js from a local liquidslr repository ZIP.
Usage: python scripts/build_community_tags.py archive.zip
"""
import csv
import io
import json
import pathlib
import re
import sys
import zipfile

if len(sys.argv) != 2:
    raise SystemExit(__doc__)
data = {}
with zipfile.ZipFile(sys.argv[1]) as archive:
    for path in archive.namelist():
        if not path.endswith("/5. All.csv"):
            continue
        company = path.split("/")[-2]
        for row in csv.DictReader(io.StringIO(archive.read(path).decode("utf-8-sig"))):
            match = re.fullmatch(r"https://leetcode.com/problems/([a-z0-9-]+)/?", row.get("Link", "").strip())
            if match:
                data.setdefault(match[1], set()).add(company)
data = {slug: sorted(names) for slug, names in sorted(data.items())}
target = pathlib.Path(__file__).resolve().parents[1] / "extension/community-tags.js"
target.write_text("// Company associations from liquidslr/leetcode-company-wise-problems. See SOURCES.txt.\nconst blindRunCommunityTags=" + json.dumps(data, separators=(",", ":")) + ";\n", encoding="utf-8")
print(f"Built {len(data)} problem entries")
