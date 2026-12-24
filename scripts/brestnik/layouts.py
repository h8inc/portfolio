"""Seven layouts of the same plot in one style, the sun study, and the figures for every layout.

Reads the site model in the houses project and only writes inside this repo.
"""
import datetime as dt
import json
import math
import os
import re
import sys
from pathlib import Path

HOUSES = Path(os.environ['BRESTNIK_HOUSES'])
sys.path[:0] = [str(HOUSES / 'src'), str(HOUSES / 'scripts')]

from bh import geo, sun, views  # noqa: E402
from bh import site as st  # noqa: E402
from bh.homes28 import homes  # noqa: E402
from bh.rowland import landscape_sheet  # noqa: E402
from bh.sheets28 import S  # noqa: E402
from site_28_20 import SITES  # noqa: E402
import back_building  # noqa: E402
import versions  # noqa: E402

OUT = Path('public/assets/brestnik')
INK = '#130F25'
FONT = 'font-family="Helvetica Neue,Helvetica,Arial,sans-serif"'
TEXT = re.compile(r'<text([^>]*)>(.*?)</text>', re.S)

LAYOUTS = {  # page id: (key in the model, folder of its README)
    'houses-6': ('k6', '6houses-6homes-*'),
    'houses-7': ('k7', '7houses-7homes-*'),
    'mix-10': ('s2k4', '2multi-family+4houses-*'),
    'mix-11': ('3k2p', '3three-flat-buildings-own-stairs+2houses-*'),
    'mix-13': ('13v', '4multi-family+1house-*'),
    'mix-13-own': ('3k1p', '4three-flat-buildings-own-stairs+1house-13homes-*'),
    'mix-16': ('m16b', '5three-flat-buildings+1house-16homes-rzp-2014'),
}


def label(x, y, t, size=30, weight=700, fill=INK, extra=''):
    return f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size}" font-weight="{weight}" fill="{fill}" text-anchor="middle"{extra}>{t}</text>'


def box(x, y, w, h):
    return f'<rect x="{x - w / 2:.1f}" y="{y - h / 2:.1f}" width="{w}" height="{h}" rx="10" fill="#fff" fill-opacity=".93"/>'


def write(name, s):
    s = re.sub(r'<!--.*?-->|<(title|desc)>.*?</\1>', '', s, flags=re.S)
    assert not re.search('[А-Яа-я]', s), name
    assert not re.search(r'\d{5}\.\d+\.\d+', s), name
    (OUT / name).write_text(s, encoding='utf-8')
    print(name, len(s) // 1024, 'KB')


def plan(name, key):
    site = SITES[key]
    s, _ = landscape_sheet(site, '')
    gardens = [(float(re.search(r'\bx="([\d.]+)"', a).group(1)), int(m.group(1)))
               for a, t in TEXT.findall(s) if (m := re.match(r'двор (\d+) м²', re.sub('<[^>]+>', '', t).strip()))]
    s = TEXT.sub('', s)
    s = re.sub(r'<rect[^>]*fill="#ffffff" fill-opacity="[^"]*"[^>]*/>', '', s)
    X, Y = (lambda x: 96 + x * S), (lambda y: 214 + y * S)
    g, x = '', st.STRIP + site.front
    for b in site.blocks:
        cx, cy = X(x + b.width / 2), Y(site.apron + b.ground * 0.52)
        t = '1 house' if b.kind == 'house' else '3 homes'
        g += box(cx, cy, 170, 56) + label(cx, cy + 11, t, 32)
        x += b.width
    for gx, m2 in gardens:
        g += box(gx, 1150, 118, 42) + label(gx, 1160, f'{m2} m²', 28)
    g += label(130, 700, 'ROAD', 26, 600, '#5a5a5a', ' transform="rotate(-90 130 700)"')
    vb = (92, 198, 2150, 1008)
    s = re.sub(r'<svg [^>]*>', f'<svg xmlns="http://www.w3.org/2000/svg" width="{vb[2]}" height="{vb[3]}" viewBox="{vb[0]} {vb[1]} {vb[2]} {vb[3]}" {FONT}>', s, count=1)
    write(f'layout-{name}.svg', s.replace('</svg>', g + '</svg>'))


FLOORS = {'parter': 'ground', 'etaj2': 'middle', 'pokriv': 'top'}  # 'pokriv' is the top floor of the twin buildings and the roof of the houses
PARTS = {  # page id: the parts of its sheets to show. The houses of a row are alike, so of 6 and 7 only the end of the row is shown, big enough to read
    'mix-10': {'mix-10-twins': (339, 474, 706, 716), 'mix-10-houses': (1038, 474, 987, 716)},
    'houses-7': {'houses-7': (1073, 446, 989, 744)},
    'houses-6': {'houses-6': (1195, 446, 867, 744)},
}
WORDS = {
    'Антре': 'Hall', 'Коридор': 'Hallway', 'Техн.': 'Utility', 'Гардеробна': 'Wardrobe', 'Дрешник': 'Wardrobe', 'Перално': 'Laundry', 'Баня': 'Bathroom',
    'Баня род.': 'En suite', 'WC и душ': 'WC, shower', 'WC': 'WC', 'Кабинет': 'Study', 'Килер': 'Pantry', 'Склад': 'Store', 'Дневна': 'Living room',
    'Дневна, кухня, трапезария': 'Living, kitchen, dining', 'Кухня и трапезария': 'Kitchen, dining', 'Родителска спалня': 'Main bedroom', 'Спалня 2': 'Bedroom 2',
    'Спалня 3': 'Bedroom 3', 'Зимна градина': 'Winter garden', 'Тераса': 'Terrace', 'пергола': 'pergola', 'фотоволтаици': 'solar panels',
    'стъклен покрив': 'glass roof', 'покрив': 'roof', 'нагоре': 'up', 'надолу': 'down', 'ТВ': 'TV', 'Вход М1': 'Entry M1', 'Вход М2': 'Entry M2',
}


def floors(page_id):
    """Every floor of a layout with town houses, from the sheets in its own folder."""
    key, folder = LAYOUTS[page_id]
    folder = next((HOUSES / 'out').glob(folder))

    def english(m):
        a, t = m.group(1), re.sub('<[^>]+>', '', m.group(2)).strip()
        x, y = (float(re.search(rf'\b{k}="([\d.]+)"', a).group(1)) for k in 'xy')
        if not any(x0 < x < x0 + w and y0 < y < y0 + h for x0, y0, w, h in PARTS[page_id].values()):
            return ''
        if t in WORDS:
            t = WORDS[t]
        elif n := re.match(r'СЕКЦИЯ (\d)', t):
            t = f'Building {n.group(1)}'
        elif n := re.match(r'КЪЩА (\d)', t):
            t = f'House {n.group(1)}'
        elif n := re.match(r'двор .*= (\d+) м²', t):
            t = f'Garden, {n.group(1)} m²'
        elif re.fullmatch(r'[\d,]+( м²)?|(ниша )?h [\d,]+', t):
            t = t.replace(',', '.').replace('м²', 'm²').replace('ниша', 'niche')
        else:
            raise ValueError(t)
        return f'<text{a}>{t}</text>'

    for sheet, floor in FLOORS.items():
        s = TEXT.sub(english, (folder / f'28-20-situatsia-{key}-{sheet}.svg').read_text(encoding='utf-8'))
        for part, (x, y, w, h) in PARTS[page_id].items():
            write(f'{part}-{floor}.svg', re.sub(r'<svg [^>]*>', f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{x} {y} {w} {h}" {FONT}>', s, count=1))


def version_12():
    """Version 12 as boxes in plan metres: the front block SHIFT closer to the road, the back building wider by as much."""
    b = lambda x0, x1, y0, y1, z1: {'x0': st.STRIP + x0, 'x1': st.STRIP + x1, 'y0': y0, 'y1': y1, 'z1': z1}
    k, d = back_building, versions.drawings.SHIFT
    return [b(k.F0 - d, k.F1 - d, 6.5, 25.7, 9.9), b(k.U0 - d, k.U1, k.Y0, k.Y1, 9.9)]


def place():
    lon, lat = geo.to_world(st.PARCEL_L / 2, st.W / 2)
    return (lat, lon) if lat > lon else (lon, lat)


def sun_study():
    boxes = version_12()
    lat, lon = place()
    sc, pw, ph = 7.0, st.PARCEL_L * 7.0, st.W * 7.0
    cw, ch, left, top = pw + 130, ph + 150, 65, 92
    w, h = cw * 3, ch * 3 + 40
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{w:.0f}" height="{h:.0f}" viewBox="0 0 {w:.0f} {h:.0f}" {FONT}>', f'<rect width="{w:.0f}" height="{h:.0f}" fill="#fff"/>']
    for r, (day, name) in enumerate(((sun.KEY_DAYS[0][0], '21 December'), (sun.KEY_DAYS[1][0], '20 March'), (sun.KEY_DAYS[2][0], '21 June'))):
        for c, hour in enumerate((9, 13, 17)):
            az, alt = sun.position(sun.to_utc(dt.datetime.combine(day, dt.time(hour))), lat, lon)
            ox, oy, k = c * cw + left, r * ch + top, f'{r}{c}'
            X, Y = (lambda v: ox + v * sc), (lambda v: oy + v * sc)
            up = alt > 0.5
            o.append(f'<text x="{ox}" y="{oy - 52}" font-size="25" font-weight="700" fill="{INK}">{name}, {hour:02d}:00{"" if up else " (sun is down)"}</text>')
            o.append(f'<clipPath id="c{k}"><rect x="{ox}" y="{oy}" width="{pw:.1f}" height="{ph:.1f}"/></clipPath><g clip-path="url(#c{k})">')
            o.append(f'<rect x="{ox}" y="{oy}" width="{pw:.1f}" height="{ph:.1f}" fill="{"#FFE08A" if up else "#5b6472"}"/>')
            o.append(f'<rect x="{X(st.STRIP):.1f}" y="{Y(back_building.t.LANE_Y0):.1f}" width="{pw:.1f}" height="{back_building.t.LANE * sc:.1f}" fill="{"#F3E7C4" if up else "#6b7482"}"/>')
            if up:
                o.append('<g opacity=".72" fill="#4A5568">' + ''.join('<polygon points="' + ' '.join(f'{X(x):.1f},{Y(y):.1f}' for x, y in sh) + '"/>'
                         for b in boxes if (sh := views.shadow(b, az, alt, geo.AXIS_BEARING))) + '</g>')
            o.append(''.join(f'<rect x="{X(b["x0"]):.1f}" y="{Y(b["y0"]):.1f}" width="{(b["x1"] - b["x0"]) * sc:.1f}" height="{(b["y1"] - b["y0"]) * sc:.1f}" fill="#fff" stroke="{INK}" stroke-width="1.5"/>' for b in boxes) + '</g>')
            o.append(f'<rect x="{ox}" y="{oy}" width="{pw:.1f}" height="{ph:.1f}" fill="none" stroke="{INK}" stroke-width="2"/>')
            if up:  # the sun stands outside the plot, on the side it shines from
                a = math.radians(az - geo.AXIS_BEARING)
                ux, uy, mx, my = math.cos(a), math.sin(a), ox + pw / 2, oy + ph / 2
                t = min((pw / 2 + 32) / max(abs(ux), 1e-6), (ph / 2 + 32) / max(abs(uy), 1e-6))
                sx, sy = mx + ux * t, my + uy * t
                for i in range(8):
                    q = math.pi * i / 4
                    o.append(f'<path d="M{sx + 18 * math.cos(q):.1f} {sy + 18 * math.sin(q):.1f}L{sx + 26 * math.cos(q):.1f} {sy + 26 * math.sin(q):.1f}" stroke="#FF6B00" stroke-width="4" stroke-linecap="round"/>')
                o.append(f'<circle cx="{sx:.1f}" cy="{sy:.1f}" r="13" fill="#FF6B00"/>')
                ax, ay, bx, by = sx - ux * 38, sy - uy * 38, sx - ux * 86, sy - uy * 86
                o.append(f'<path d="M{ax:.1f} {ay:.1f}L{bx:.1f} {by:.1f}M{bx + 14 * (ux * .8 - uy * .6):.1f} {by + 14 * (uy * .8 + ux * .6):.1f}L{bx:.1f} {by:.1f}L{bx + 14 * (ux * .8 + uy * .6):.1f} {by + 14 * (uy * .8 - ux * .6):.1f}" fill="none" stroke="#FF6B00" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>')
            print(name, hour, 'az', round(az), 'alt', round(alt, 1))
    y = h - 18
    o.append(f'<rect x="65" y="{y - 18}" width="26" height="20" fill="#FFE08A" stroke="{INK}"/><text x="101" y="{y}" font-size="22" fill="{INK}">Sun</text><rect x="175" y="{y - 18}" width="26" height="20" fill="#7d8078" stroke="{INK}"/><text x="211" y="{y}" font-size="22" fill="{INK}">Shade</text><text x="310" y="{y}" font-size="22" fill="{INK}">The lane runs along the top. Gardens are between the buildings, along the bottom and at the right-hand end</text></svg>')
    write('sun.svg', ''.join(o))


def figures():
    out = {}
    for name, (key, folder) in LAYOUTS.items():
        site, m = SITES[key], SITES[key].metrics()
        hs = list(homes(site))
        readme = next((HOUSES / 'out').glob(folder)).joinpath('README.md').read_text(encoding='utf-8')
        green = re.search(r'Озеленяване \| [^|]*\| ([\d,]+) %', readme).group(1).replace(',', '.')
        out[name] = {'homes': m['homes'], 'gross': round(m['rzp']), 'net': round(sum(h.net for h in hs)), 'green': float(green),
                     'parking': m['cars']}
    # the first block version is drawn by hand: its totals are printed on its own sheet
    num = lambda p, s: float(re.search(p, s).group(1).replace('\u00a0', '').replace(' ', '').replace(',', '.'))
    plain = lambda f: re.sub(r'<[^>]+>', ' ', (HOUSES / 'out' / f).read_text(encoding='utf-8'))
    b = plain('2blocks-own-stairs-12homes/28-20-blokove-situatsia.svg')
    # one section of the front block, with each home's own stairs, as homes() counts every other layout
    sect = sum(r.area for p in back_building.bk.section_plans_a() for r in p.rooms if r.home and r.kind != 'void')
    gross = num(r'РЗП ([\d\s\u00a0]+) м²', b)
    out['blocks-12'] = {'homes': 12, 'gross': round(gross), 'net': round(4 * sect), 'green': num(r'озеленяване ([\d,]+) %', b), 'parking': 12}
    out.update(versions.figures())
    Path('src/data/brestnik-figures.json').write_text(json.dumps(out, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(out))


for n, (k, _) in LAYOUTS.items():
    plan(n, k)
for page_id in PARTS:
    floors(page_id)
sun_study()
versions.sheets()
figures()
