#!/bin/sh
# Pull the latest Brestnik drawings, figures and 360° pictures into the site.
# Expects the source projects next to this repo, or set BRESTNIK_HOUSES / BRESTNIK_APP / BRESTNIK_PROJECTS. Pack its 3D map first (scripts/twin_pack.py there).
set -e
cd "$(dirname "$0")/../.."
export BRESTNIK_HOUSES="${BRESTNIK_HOUSES:-$(cd ../brestnik-houses && pwd)}"
export BRESTNIK_APP="${BRESTNIK_APP:-$(cd ../brestnik-app && pwd)}"
export BRESTNIK_PROJECTS="${BRESTNIK_PROJECTS:-$(cd ../brestnik-projects && pwd)}"
export PYTHONDONTWRITEBYTECODE=1
PY="$BRESTNIK_HOUSES/.venv/bin/python"
"$PY" scripts/brestnik/plot.py
"$PY" scripts/brestnik/blocks.py
uv run -q --project "$BRESTNIK_HOUSES" --with numpy --with cairosvg python scripts/brestnik/layouts.py
uv run -q --with numpy --with pillow python scripts/brestnik/panoramas.py
uv run -q --with numpy --with pillow python scripts/brestnik/pictures.py
rsync -a --delete --exclude .twin-site --exclude cover.jpg "$BRESTNIK_HOUSES/out/twin-site/" public/brestnik-map/
python3 scripts/brestnik/map_views.py
echo "Done. Look at /brestnik, then commit."
