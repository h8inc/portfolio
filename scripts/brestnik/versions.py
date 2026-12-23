"""Versions 12, 13 and 14: their site plans, floor plans and figures.

The plans, the checks and the drawing live with the project (brestnik-projects, folder 2026-12-23-varianti-12-13-14).
This only writes them into the site, in English, plus one PDF with every drawing in Bulgarian. Nothing is written unless every check there passes.
"""
import os
import sys
from pathlib import Path

HOUSES = Path(os.environ['BRESTNIK_HOUSES'])
PROJECTS = Path(os.environ.get('BRESTNIK_PROJECTS', HOUSES.parent / 'brestnik-projects'))
import back_building  # noqa: E402,F401  the site's own copy, loaded before the project's

sys.path.insert(0, str(next(PROJECTS.glob('1-*/2026-12-23-varianti-12-13-14'))))
import risuvane as drawings  # noqa: E402

OUT = Path('public/assets/brestnik')
NAMES = {'site-': 'layout-v', 'back-': 'back-v', 'front-': 'front-new-'}


def figures():
    """Net area counts each home's own stairs, like every other layout on the page."""
    return {f'v{n}': {'homes': f['homes'], 'gross': round(f['gross']), 'net': round(f['net']), 'green': round(f['green'], 1), 'parking': f['parking']}
            for n, f in drawings.check().items()}


def sheets():
    figs = drawings.check()
    for name, (draw, *a) in drawings.sheets():
        old = next(k for k in NAMES if name.startswith(k))
        target = OUT / f'{name.replace(old, NAMES[old], 1)}.svg'
        target.write_text(draw(*a, lang='en'), encoding='utf-8')
        print(target.name, target.stat().st_size // 1024, 'KB')
    drawings.pdf(OUT / 'versions-12-14-bg.pdf', figs)


if __name__ == '__main__':
    sheets()
