#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WEB_DIR="${ROOT_DIR}/web"
DIST_DIR="${ROOT_DIR}/dist"
OUTPUT_FILE="${DIST_DIR}/unit_ed_single_file.html"

mkdir -p "${DIST_DIR}"

python3 - "${WEB_DIR}" "${OUTPUT_FILE}" <<'PYEOF'
import os
import re
import sys

web_dir, out_file = sys.argv[1], sys.argv[2]

with open(os.path.join(web_dir, "index.html"), "r", encoding="utf-8") as f:
    html = f.read()

def inline_css(match):
    href = match.group(1)
    path = os.path.join(web_dir, href)
    with open(path, "r", encoding="utf-8") as f:
        css = f.read()
    return f"<style>\n{css}\n</style>"

def inline_js(match):
    src = match.group(1)
    path = os.path.join(web_dir, src)
    with open(path, "r", encoding="utf-8") as f:
        js = f.read()
    return f"<script>\n{js}\n</script>"

html = re.sub(r'<link\s+rel="stylesheet"\s+href="([^"]+)"\s*/?>', inline_css, html)
html = re.sub(r'<script\s+src="([^"]+)"></script>', inline_js, html)

with open(out_file, "w", encoding="utf-8") as f:
    f.write(html)
PYEOF

if grep -qE '<script[^>]+src=|<link[^>]+href=' "${OUTPUT_FILE}"; then
  echo "ERROR: External asset references remain in ${OUTPUT_FILE}" >&2
  exit 1
fi

echo "Packaged single-file app at ${OUTPUT_FILE} ($(wc -c < "${OUTPUT_FILE}") bytes)"
