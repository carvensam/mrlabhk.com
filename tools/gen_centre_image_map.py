# -*- coding: utf-8 -*-
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
src = json.loads((root / "tools" / "logo_sources.json").read_text(encoding="utf-8"))
names = {"1": "香港生物醫學核心化驗所"}
for entry in src:
    names[str(entry["index"])] = entry["name"]

keys = sorted(names, key=lambda x: int(x))
lines = ["/* 體檢中心識別圖 */", "window.CENTRE_IMAGES = {"]
for i, key in enumerate(keys):
    comma = "," if i < len(keys) - 1 else ""
    lines.append('  "%s": "assets/images/centre-%02d.png"%s' % (key, int(key), comma))
lines.append("};")
lines.append("window.CENTRE_IMAGE_NAMES = {")
for i, key in enumerate(keys):
    comma = "," if i < len(keys) - 1 else ""
    lines.append("  %s: \"assets/images/centre-%02d.png\"%s" % (json.dumps(names[key], ensure_ascii=False), int(key), comma))
lines.append("};")

target = root / "data" / "centre-images.js"
target.write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
print("written", len(keys), target)
