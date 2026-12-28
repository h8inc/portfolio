"""Versions 12, 13 and 14: their site plans, floor plans, every home with its garden, and the figures.

The plans, the checks and the drawing live with the project (brestnik-projects, folder 2026-12-28-gradini, on top of 2026-12-23-varianti-12-13-14).
This only writes them into the site, in English, plus one PDF with every home in Bulgarian. Nothing is written unless every check there passes.
On its own it needs numpy: uv run -q --project ../brestnik-houses --with numpy --with cairosvg python scripts/brestnik/versions.py
"""
import json
import os
import sys
from pathlib import Path

HOUSES = Path(os.environ.get('BRESTNIK_HOUSES', '../brestnik-houses')).resolve()
PROJECTS = Path(os.environ.get('BRESTNIK_PROJECTS', HOUSES.parent / 'brestnik-projects'))
import back_building  # noqa: E402,F401  the site's own copy, loaded before the project's

sys.path.insert(0, str(next(PROJECTS.glob('1-*/2026-12-23-varianti-12-13-14'))))
import risuvane as drawings  # noqa: E402

sys.path.insert(0, str(next(PROJECTS.glob('1-*/2026-12-28-gradini'))))
import za_saita as gardens  # noqa: E402

OUT = Path('public/assets/brestnik')


def figures():
    """Net area counts each home's own stairs, like every other layout on the page."""
    return {f'v{n}': {'homes': f['homes'], 'gross': round(f['gross']), 'net': round(f['net']), 'green': round(f['green'], 1), 'parking': f['parking']}
            for n, f in drawings.check().items()}


def sheets():
    figs = gardens.check()
    gardens.write(OUT, figs)
    Path('src/data/brestnik-homes.json').write_text(json.dumps(gardens.homes(), indent=1) + '\n', encoding='utf-8')


if __name__ == '__main__':
    sheets()
