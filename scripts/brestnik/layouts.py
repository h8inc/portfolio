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


def latest_boxes():
    """The latest version as boxes in plan metres: the front block and the back building."""
    b = lambda x0, x1, y0, y1, z1: {'x0': st.STRIP + x0, 'x1': st.STRIP + x1, 'y0': y0, 'y1': y1, 'z1': z1}
    k = back_building
    return [b(k.F0, k.F1, 6.5, 25.7, 9.9), b(k.U0, k.U1, k.Y0, k.Y1, 9.9)]


def place():
    lon, lat = geo.to_world(st.PARCEL_L / 2, st.W / 2)
    return (lat, lon) if lat > lon else (lon, lat)


def sun_study():
    boxes = latest_boxes()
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


def facade_hours(side, day):
    """Direct sun on the middle of one open side of the back building, 1.6 m up: hours, first and last minute."""
    boxes = latest_boxes()
    lat, lon = place()
    top = boxes[1]
    x, y, n = {'lane': ((top['x0'] + top['x1']) / 2, top['y0'] - .01, -90), 'garden': ((top['x0'] + top['x1']) / 2, top['y1'] + .01, 90),
               'far': (top['x1'] + .01, 18, 0)}[side]
    n = math.radians(n)
    seen = []
    for m in range(4 * 60, 22 * 60, 5):
        when = dt.datetime.combine(day, dt.time(m // 60, m % 60))
        az, alt = sun.position(sun.to_utc(when), lat, lon)
        a = math.radians(az - geo.AXIS_BEARING)
        if alt < 1 or math.cos(a - n) * math.cos(math.radians(alt)) < .05:
            continue
        # these three sides have nothing in front of them, so only the angle of the sun matters
        seen.append(when)
    return len(seen) * 5 / 60, seen[0], seen[-1]


def living_study():
    """One building seen from above: how much sun each side gets, and what that means for the rooms."""
    winter, summer = sun.KEY_DAYS[0][0], sun.KEY_DAYS[2][0]
    w, h, x0, y0, bw, bh = 760, 640, 172, 140, 416, 350
    half = lambda v: f'{int(v)}½' if .25 <= v % 1 < .75 else f'{round(v)}'
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" {FONT}>', f'<rect width="{w}" height="{h}" fill="#fff"/>']
    for y, dh, fill in ((0, 115, '#DCE6F2'), (115, 75, '#EFEDE8'), (190, 160, '#FFE08A')):
        o.append(f'<rect x="{x0}" y="{y0 + y}" width="{bw}" height="{dh}" fill="{fill}"/>')
    o.append(f'<rect x="{x0}" y="{y0}" width="{bw}" height="{bh}" fill="none" stroke="{INK}" stroke-width="6"/>')
    cx = x0 + bw / 2
    o.append(label(cx, y0 + 68, 'Bedrooms', 28) + label(cx, y0 + 160, 'Stairs and bathrooms', 23, 500))
    o.append(label(cx, y0 + 265, 'Living, kitchen, dining', 30) + label(cx, y0 + 300, 'best at the far corner', 23, 400))
    sides = {'lane': (cx, 36, 'Lane side'), 'garden': (cx, y0 + bh + 46, 'Garden side'), 'far': (x0 + bw + 86, y0 + 135, 'Far end')}
    for side, (x, y, name) in sides.items():
        v, _, _ = facade_hours(side, winter)
        s, first_s, last_s = facade_hours(side, summer)
        o.append(label(x, y, name, 28))
        dec, jun = f'{half(v)} h', f'{first_s:%H:%M}–{last_s:%H:%M}'
        lines = [('December', '#C2410C', 500), (dec, '#C2410C', 700), ('June', '#3F3A2F', 500), (jun, '#3F3A2F', 700)] if side == 'far' else [(f'December: {dec} of sun', '#C2410C', 700), (f'June: {jun}', '#3F3A2F', 500)]
        for k, (t, c, wt) in enumerate(lines):
            o.append(label(x, y + 32 * (k + 1), t, 23, wt, c))
        print(side, round(v, 1), round(s, 1), first_s.time(), last_s.time())
    o.append(label(84, y0 + 150, 'Road end', 28) + label(84, y0 + 182, 'December', 23, 500, '#5a5a5a') + label(84, y0 + 214, 'no sun', 23, 700, '#5a5a5a'))
    o.append('</svg>')
    write('living.svg', ''.join(o))


def figures():
    out = {}
    for name, (key, folder) in LAYOUTS.items():
        site, m = SITES[key], SITES[key].metrics()
        hs = list(homes(site))
        readme = next((HOUSES / 'out').glob(folder)).joinpath('README.md').read_text(encoding='utf-8')
        green = re.search(r'Озеленяване \| [^|]*\| ([\d,]+) %', readme).group(1).replace(',', '.')
        out[name] = {'homes': m['homes'], 'gross': round(m['rzp']), 'net': round(sum(h.net for h in hs)), 'green': float(green),
                     'parking': m['cars']}
    # the two block versions are drawn by hand: their totals are printed on their own sheets
    num = lambda p, s: float(re.search(p, s).group(1).replace('\u00a0', '').replace(' ', '').replace(',', '.'))
    plain = lambda f: re.sub(r'<[^>]+>', ' ', (HOUSES / 'out' / f).read_text(encoding='utf-8'))
    b = plain('2blocks-own-stairs-12homes/28-20-blokove-situatsia.svg')
    sect = [float(v.replace(',', '.')) for v in re.findall(r'Общо ([\d,]+) м² чисти', plain('2blocks-own-stairs-12homes/28-20-blokove-sektsia.svg'))]
    assert len(sect) == 3
    gross = num(r'РЗП ([\d\s\u00a0]+) м²', b)
    out['blocks-12'] = {'homes': 12, 'gross': round(gross), 'net': round(4 * sum(sect)), 'green': num(r'озеленяване ([\d,]+) %', b), 'parking': 12}
    # the front block's sections and the back building's rooms, both measured without the stairs
    m = back_building.figures()
    out['latest-12'] = {'homes': m['homes'], 'gross': m['gross'], 'net': round(2 * sum(sect) + m['back_net']), 'green': m['green'], 'parking': m['parking']}
    Path('src/data/brestnik-figures.json').write_text(json.dumps(out, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(out))


for n, (k, _) in LAYOUTS.items():
    plan(n, k)
sun_study()
living_study()
figures()
