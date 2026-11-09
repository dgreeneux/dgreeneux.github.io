#!/bin/sh
# Build public/DavidGreene_CV.pdf from DavidGreene_CV.md on macOS.
# Needs Google Chrome and Python 3. Uses the same styling as md-to-html.mjs.
set -e
cd "$(dirname "$0")/.."
VENV="${TMPDIR:-/tmp}/cv-build-venv"
[ -x "$VENV/bin/python" ] || { python3 -m venv "$VENV"; "$VENV/bin/pip" -q install markdown; }
HTML="${TMPDIR:-/tmp}/DavidGreene_CV.html"
"$VENV/bin/python" - "$HTML" <<'PY'
import re, sys, pathlib, markdown
css = re.search(r"const css = `(.*?)`", pathlib.Path("scripts/md-to-html.mjs").read_text(), re.S).group(1)
body = markdown.markdown(pathlib.Path("DavidGreene_CV.md").read_text(), extensions=["tables", "md_in_html"])
pathlib.Path(sys.argv[1]).write_text(f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><title>David Greene</title>
<style>{css}
@page {{ size: A4; margin: 18mm 16mm; }}</style></head><body>{body}</body></html>""")
PY
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu \
  --no-pdf-header-footer --print-to-pdf="public/DavidGreene_CV.pdf" "file://$HTML" 2>/dev/null
echo "Built public/DavidGreene_CV.pdf. Bump the ?v= date on the CV links in src/App.jsx and src/components/Header.jsx."
