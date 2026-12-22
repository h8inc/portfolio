#!/bin/sh
# Pull the latest Brestnik drawings, figures and 360° pictures into the site.
# Expects the two source projects next to this repo, or set BRESTNIK_HOUSES / BRESTNIK_APP. Pack its 3D map first (scripts/twin_pack.py there).
set -e
cd "$(dirname "$0")/../.."
export BRESTNIK_HOUSES="${BRESTNIK_HOUSES:-$(cd ../brestnik-houses && pwd)}"
export BRESTNIK_APP="${BRESTNIK_APP:-$(cd ../brestnik-app && pwd)}"
export PYTHONDONTWRITEBYTECODE=1
PY="$BRESTNIK_HOUSES/.venv/bin/python"
"$PY" scripts/brestnik/plot.py
"$PY" scripts/brestnik/blocks.py
"$PY" scripts/brestnik/layouts.py
uv run -q --with numpy --with pillow python scripts/brestnik/panoramas.py
echo "Done. Look at /brestnik, then commit."
