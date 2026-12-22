#!/bin/sh
# Pull the latest Brestnik drawings, figures and 360° pictures into the site.
# Expects the two source projects next to this repo, or set BRESTNIK_HOUSES / BRESTNIK_APP.
set -e
cd "$(dirname "$0")/../.."
export BRESTNIK_HOUSES="${BRESTNIK_HOUSES:-$(cd ../brestnik-houses && pwd)}"
export BRESTNIK_APP="${BRESTNIK_APP:-$(cd ../brestnik-app && pwd)}"
export PYTHONDONTWRITEBYTECODE=1
PY="$BRESTNIK_HOUSES/.venv/bin/python"
"$PY" scripts/brestnik/plot.py
"$PY" scripts/brestnik/blocks.py
"$PY" scripts/brestnik/layouts.py
A="$BRESTNIK_APP/public/28-20/assets"
T=public/brestnik-tour/assets
for f in ulitsa vhod gradina mezhdu gradina2 pokriv; do cwebp -quiet -q 80 "$A/pano-2bl-$f-4096.jpg" -o "$T/apt-$f.webp"; done
for f in $(cd "$T" && ls *.webp | grep -v '^apt-' | sed 's/\.webp$//'); do
  if [ -f "$A/pano-k6-$f-4096.jpg" ]; then cwebp -quiet -q 80 "$A/pano-k6-$f-4096.jpg" -o "$T/$f.webp"; fi
done
echo "Done. Look at /brestnik, then commit."
