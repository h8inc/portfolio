"""The version before 12, no longer on the page. Versions 12 to 14 and the sun study still use its measurements: two buildings of 6 apartments, with room for a car to turn.

The front block, the turning head and the size of the back building come from the source project (scripts/turn_28_20.py,
variant Б: two narrow sections with private stairs). That variant left one apartment without a garden and had 10 parking
places for 12 homes. Here the second section is mirrored, so each middle flat has a door from its own garden, with its
stairs inside the building, and two more places fit in front of it. The rooms are drawn here. Every number is checked below before anything is drawn.
"""
import os
import re
import sys
from dataclasses import replace

R = os.environ['BRESTNIK_HOUSES']
sys.path[:0] = [R + '/src', R + '/scripts']
import turn_28_20 as t  # noqa: E402
import turnplus_28_20 as tp  # noqa: E402
from bh import narrow28 as nw  # noqa: E402
from bh.unitplan import D as DW, Canvas, Door, E, I, O, P, Plan, Room, Stair, Window, draw_plan  # noqa: E402
from bh.units28 import mirror_plan  # noqa: E402

b2, bk = t.b2, t.bk
L, W, F0, F1 = t.L, t.W, 8.95, 24.95                    # the plot, and the front block along it
U0, SW, D = tp.U3, nw.W, nw.D                           # 13.86 m from the front block; two sections of 8.32 × 14.00
UM, U1, Y0 = U0 + SW, U0 + 2 * SW, 11.10                # 1.6 m between the turning head and the front doors
Y1, SPLIT = Y0 + D, Y0 + 12.30                          # the side gardens change hands here, past the middle flats' doors
BAYS = t.lane_bays() + [tp.FRONT_BAY] + tp.GAP_BAYS + [(40.35, t.BAND, 46.35, t.BAND + t.PAR_W)]
PATHS = [(39.15, t.BAND, 40.35, Y0), (40.35, 9.6, U0 + 4.4, Y0), (46.45, t.BAND, 47.65, Y0), (47.65, 9.7, U1, Y0)]
PA, PB, PE, PT, PF, PN, PG = nw.PA, nw.PB, nw.PE, nw.PT, nw.PF, nw.PN, nw.PG      # the two stair bands, as in the source
XH, XS, XL, X6 = 2.85, nw.XS, nw.XL, 6.55             # XH: the ground-floor hall ends here, 1.32 m wide
YF, YC, YM = nw.YF, nw.YC, nw.YM                        # bedrooms | hallway | bathroom | living
YS, YR = nw.PL + nw.PV, 6.70                            # the store ends here; the flight to the roof starts here
# the middle flat's own stairs, in the inner band: in from its garden at the side, up towards the lane, out in its hallway
SX, TOP, FOOT = (1.60, 2.60), YC, YC + PN * PG          # the flight, its top and its first step
GX, XV, YU, YT = 2.725, 1.54, 7.05, 8.40                # stairs | ground flat; store | stairs; utility | store | entrance
YV, WELL = FOOT + 1.125, FOOT - nw.PV + .06             # entrance | ground-floor living; end of the stair opening upstairs
DOOR, WALK = FOOT + .40, 1.20                           # the middle flat's front door in the side wall; the path to it
WALKS = [(U0 - WALK, 9.6, U0, Y0 + DOOR + .6), (U0, 9.6, 39.15, Y0), (U1, 9.7, U1 + WALK, Y0 + DOOR + .6)]      # from the lane to those doors
LEVEL = {'ground': '#7DBB5B', 'middle': '#EBC53A', 'top': '#C78BD6'}
TINT = {'ground': '#e0edd0', 'middle': '#f7efcb', 'top': '#efdfee'}
HOME = {1: 'ground', 2: 'middle', 3: 'top'}

old = b2.gardens()
sec = lambda n: [(F0 + .75, 16.1 - 9.0, F0 + 15.25, 15.5)] if n == 1 else [(F0 + .75, 16.7, F0 + 15.25, 25.1)]
roof = lambda u: [(u + .6, Y0 + .75, u + SW - .6, Y1 - .75)]
# (level, private outdoor space in plot metres, where its label goes)
ON_GROUND = [('middle', old['Б1-С1-ап.2'], (4.6, 13.2)), ('middle', old['Б1-С2-ап.2'], (4.6, 19.9)),
             ('ground', [(F1, 8.9, 31.6, 16.1), (F1, 6.5, 25.95, 8.9)], (28.1, 12.4)), ('ground', old['Б1-С2-ап.1'], (27.6, 20.6)),
             ('middle', [(31.6, 8.9, U0, 16.1), (30.2, 16.1, U0, SPLIT)], (35.2, 14.6)), ('ground', [(30.2, SPLIT, U0, W), (U0, Y1, UM, W)], (34.5, 25.6)),
             ('middle', [(U1, Y0, L, SPLIT), (57.0, 10.1, L, Y0)], (57.95, 15.4)), ('ground', [(U1, SPLIT, L, W), (UM, Y1, U1, W)], (57.95, 25.2))]
ON_ROOF = [('top', sec(1), (F0 + 8, 11.0)), ('top', sec(2), (F0 + 8, 20.7)), ('top', roof(U0), (U0 + SW / 2, 17.8)), ('top', roof(UM), (UM + SW / 2, 17.8))]
FENCES = [(31.6, 8.9, 31.6, 16.1), (F1, 16.1, 31.6, 16.1), (30.2, 16.1, 30.2, W), (30.2, SPLIT, U0, SPLIT), (U1, SPLIT, L, SPLIT), (UM, Y1, UM, W)]
size = lambda rs: sum((c - a) * (d - b) for a, b, c, d in rs)


def flat(level):
    """One apartment on one floor. x from the outside wall (0) to the middle wall, y from the lane (0) to the garden."""
    h, up = HOME[level], level > 1
    lv = 'Living, kitchen, dining'
    rooms = [
        Room('Hallway', {1: XH, 2: PA, 3: PB}[level], X6, YF, YC, (O if level == 1 else DW, I, I, O), 'circ', h, label=False),
        *([Room('Hallway', XH, XS, YC, PE, (O, I, O, O), 'circ', h, label=False), Room('Hallway', GX, XS, PE, YM, (DW, I, O, O), 'circ', h, label=False)] if level == 1
          else [Room('Hallway', PB, XS, YC, YM, (DW if level == 3 else O, I, O, O), 'circ', h, label=False)]),
        Room('Laundry', X6, SW, YF, YC, (I, P, I, I), 'wet', h, at=((X6 + SW) / 2 - .1, YF + .3)),
        Room('Bathroom', XS, SW, YC, YM, (I, P, I, I), 'wet', h, at=(6.75, 6.6)),
        Room('Main bedroom', XL, SW, YM, D, (I, P, I, E), 'dry', h, at=((XL + SW) / 2, D - 1.2)),
    ]
    doors = [Door(X6, 4.85, .7, 'v', .12, 1, 1), Door(XS, 6.9, .7, 'v', .12, 1, 1), Door(XL, YM + .75, .8, 'v', .12, 1, 1)]
    windows = [Window((XL + SW) / 2, D - .15, 1.6, 'h')]
    furniture = [('bed', SW - 2.35, 9.9, SW - .3, 11.5, 'r'), ('wardrobe', 6.1, YM + .12, SW - .3, YM + .72),
                 ('tub', SW - .97, YC + .1, SW - .3, YM - .1), ('wc', 5.8, YC + .08, 6.2, YC + .68, 't'), ('basin', 6.5, YC + .08, 7.05, YC + .5),
                 ('washer', SW - .9, YF + .5, SW - .3, YF + 1.1),
                 ('counter', GX + .20, 7.55, GX + .80, YV - .2, 'fridge@0.06,sink@0.45,hob@0.78') if level == 1 else
                 ('counter', XL - .68, *{2: (9.0,), 3: (8.75,)}[level], XL - .08, {2: 11.2, 3: 11.35}[level], 'fridge@0.1,sink@0.45,hob@0.78'),
                 ('table', *{1: (3.45, 11.65, 4.75, 12.45), 2: (1.95, 9.55, 3.35, 10.4), 3: (1.9, 8.6, 3.4, 9.5)}[level], '2')]
    stairs, rails, over = [], [], []
    x3 = {1: XH, 2: PA, 3: PB}[level]
    rooms += [Room('Bedroom 3', x3, XS, 0, YF, (I if level == 1 else DW, I, E, I), 'dry', h, at=(3.65, {1: 1.2, 2: 2.75, 3: 2.55}[level])),
              Room('Bedroom 2', XS, SW, 0, YF, (I, P, E, I), 'dry', h, at=(6.3, 1.3))]
    doors += [Door(PB + 1.0, YF, .8, 'h', .12, -1, -1), Door(XS + .52, YF, .8, 'h', .12, -1, -1)]
    windows += [Window((x3 + XS) / 2, .15, 1.4, 'h'), Window((XS + SW) / 2, .15, 1.4, 'h')]
    furniture += [('bed', SW - 1.3, .5, SW - .35, 2.5, 't'), ('wardrobe', SW - 1.5, YF - .7, SW - .3, YF - .1)]
    if level == 1:
        rooms += [
            Room('Stairs', 0, PA, 0, PE, (E, I, E, DW), 'circ', 'top', at=(PA / 2 + .08, 3.9)),
            Room('Hall', PA, XH, 0, YF, (I, I, E, O), 'circ', h, at=((PA + XH) / 2, 2.4)),
            Room('Hallway', PA, XH, YF, PE, (I, O, O, I), 'circ', h, label=False),
            Room('Utility', 0, GX, PE, YU, (E, DW, DW, DW), 'wet', h, at=(.95, 6.42)),
            Room(lv, GX, XL, YM, YV, (DW, I, O, O), 'dry', h, label=False),
            Room(lv, GX, XL, YV, YV + .125, (O, I, O, O), 'dry', h, label=False),
            Room('', 0, GX, YV, YV + .125, (O, O, O, O), 'void', '', label=False),        # the rest of the wall behind the entrance
            Room(lv, 0, XL, YV + .125, D, (E, I, O, E), 'dry', h, at=(2.55, D - .75)),
            Room('Store', 0, XV, YU, YT, (E, I, DW, I), 'dry', 'middle', at=(.9, 7.45)),
            Room('Stairs', XV, GX, YU, YT, (I, DW, DW, O), 'circ', 'middle', label=False),
            Room('Stairs', XV, GX, YT, FOOT, (O, DW, O, O), 'circ', 'middle', label=False),
            Room('Entrance', 0, XV, YT, FOOT, (E, O, I, O), 'circ', 'middle', at=(.93, 9.3)),
            Room('Entrance', 0, GX, FOOT, YV, (E, DW, O, DW), 'circ', 'middle', label=False),
        ]
        doors += [Door(sum(nw.FA) / 2, .15, 1.0, 'h', .3, 1, -1), Door((PA + XH) / 2, .15, 1.0, 'h', .3, 1, -1),
                  Door(GX, 6.42, .7, 'v', .25, -1, 1), Door(2.6, D - .15, 2.4, 'h', .3, 1, -1, leaf=False),
                  Door(.15, DOOR, 1.0, 'v', .3, 1, 1), Door(.9, YT, .7, 'h', .12, -1, -1)]       # the middle flat's front door, and its store
        windows += [Window(.15, 13.0, 1.3, 'v'), Window(.15, (YT + DOOR - .49) / 2, DOOR - .67 - YT, 'v')]
        furniture += [('wardrobe', XH + .1, 1.75, XH + .7, 3.1), ('bed', 4.45, .5, 5.4, 2.5, 't'),
                      ('sofa', .35, 11.35, 1.25, 13.35, 'l'), ('coffee', 1.65, 11.8, 2.2, 12.8)]
        stairs = [Stair(*nw.FA, PF, PN, 1, PG, cut=True, label='to top'), Stair(*SX, FOOT, 10, -1, PG, cut=True, label='')]
        rails = [(SX[0] - .03, YT + .1, SX[0] - .03, FOOT)]
        over = [(SX[0], PE + .13, SX[1], YU - .13, '')]                                   # the flight over the utility room
    else:
        rooms.append(Room(lv, 0, PA, PT, D, (E, O, DW if level == 2 else O, E), 'dry', h, label=False))
        windows += [Window(3.2, D - .15, 2.8, 'h'), Window(.15, 12.5, 2.0, 'v')]
        furniture += [('sofa', XL - .98, 11.7, XL - .08, 13.6, 'r'), ('coffee', 3.3, 11.9, 3.8, 12.7)]
        if level == 2:
            rooms += [Room('Stairs', 0, PA, 0, PT, (E, DW, E, DW), 'circ', 'top', at=(PA / 2 + .08, 9.0)),
                      Room('Stairs', PA, PB, YC, YM, (DW, O, O, O), 'circ', h, at=(sum(SX) / 2, 6.9)),
                      Room('Stairs', PA, PB, YM, WELL, (DW, I, O, I), 'circ', h, label=False),
                      Room(lv, PB, XL, YM, WELL, (I, I, O, O), 'dry', h, label=False),
                      Room(lv, PB, XL, WELL, WELL + .1, (O, I, O, O), 'dry', h, label=False),
                      Room(lv, PA, PB, WELL, WELL + .1, (DW, O, I, O), 'dry', h, label=False),      # beside the wall at the end of the stair opening
                      Room(lv, PA, XL, WELL + .1, PT, (DW, I, O, O), 'dry', h, label=False),
                      Room(lv, PA, XL, PT, D, (O, I, O, E), 'dry', h, at=(2.5, D - .9))]
            stairs = [Stair(*nw.FA, nw.PL, PN, 1, PG, label=''), Stair(*nw.FA, PF, PN, 1, PG, label=''), Stair(*SX, TOP + 13 * PG, 13, -1, PG, label='')]
            rails = [(PB, YC + .02, PB, YM)]
            furniture += [('bed', 1.6, .55, 3.6, 2.15, 'l'), ('wardrobe', 4.8, .9, 5.4, 2.9)]
        else:
            furniture.append(('bed', 4.45, .5, 5.4, 2.5, 't'))
            rooms += [Room(lv, PA, XL, YM, D, (O, I, O, E), 'dry', h, at=(2.5, D - .9)),
                      Room('Store', 0, PA, 0, YS, (E, I, E, I), 'dry', h, at=(PA / 2 + .08, 3.0)),
                      Room('Wardrobe', PA, PB, 0, YR - PN * PG - .06, (I, DW, E, I), 'dry', h),
                      Room('Stairs', PA, PB, YR - PN * PG - .06, YM, (I, DW, I, O), 'circ', h, at=((PA + PB) / 2, 4.4)),
                      Room('Stairs', 0, PA, YS, PT, (E, O, I, O), 'circ', h, at=(PA / 2 + .08, 9.0))]
            doors += [Door(PB, 1.1, .8, 'v', .25, -1, -1), Door(PA, 7.03, .66, 'v', .12, -1, 1)]
            stairs = [Stair(*nw.FA, YS + .06, 13, 1, PG, label=''), Stair(*nw.FB, YR, PN, -1, PG, label='')]
            rails = [(PA, YS, PA, PT)]
    return Plan('', '', SW, D, rooms, doors, windows, stairs, furniture, dims_x=[0, PA, PB, XS, SW], dims_y=[], rails=rails, over=over)


def terrace():
    p = nw.roof(left=True)
    for r in p.rooms:
        r.name = 'Roof terrace' if r.kind != 'void' else ''
        r.home = 'top' if r.home else ''
    top = YR - PN * PG
    p.stairs = [Stair(*nw.FB, YR, PN, -1, PG, label='')]
    p.over = [(nw.FB[0], top, nw.FB[1], YR - nw.PV, 'hatch'), (*p.over[1][:4], 'solar panels')]
    p.title = p.subtitle = ''
    return p


def plans():
    """Ground, middle, top and roof of the first section. The second section is the same, mirrored."""
    return [flat(1), flat(2), flat(3), terrace()]


def check_flat(p):
    """No overlaps or gaps, every door joins two places of one home, no bedroom is reached through a bathroom or another bedroom."""
    e, bad = 1e-6, []
    ok = lambda good, why: None if good else bad.append(why)
    ok(abs(sum((r.x1 - r.x0) * (r.y1 - r.y0) for r in p.rooms) - SW * D) < .01, 'gaps')
    for i, r in enumerate(p.rooms):
        for q in p.rooms[i + 1:]:
            ok(not (min(r.x1, q.x1) - max(r.x0, q.x0) > e and min(r.y1, q.y1) - max(r.y0, q.y0) > e), (r.name, q.name))
    at = lambda x, y: next((r for r in p.rooms if r.clear[0] - e <= x <= r.clear[2] + e and r.clear[1] - e <= y <= r.clear[3] + e), None)
    out = lambda x, y: x < 0 or x > SW or y < 0 or y > D
    for o, k in [(o, 'door') for o in p.doors] + [(o, 'window') for o in p.windows]:
        n = o.t / 2 + .05
        for s in (-.48, 0, .48):
            pt = [(o.x + s * o.width, o.y - n), (o.x + s * o.width, o.y + n)] if o.axis == 'h' else [(o.x - n, o.y + s * o.width), (o.x + n, o.y + s * o.width)]
            rs = [at(*q) for q in pt]
            ok(all(r or out(*q) for r, q in zip(rs, pt)), (k, round(o.x, 2), round(o.y, 2), 'runs into a wall'))
            ok(len({r.home for r in rs if r}) == 1, (k, o.x, o.y, 'joins two homes'))
            ok(k == 'door' or any(out(*q) for q in pt), ('inside window', o.x, o.y))
            private = [r.name for r in rs if r and re.match('Bed|Main|Bath', r.name)]
            ok(k != 'door' or len(private) < 2, ('through', private))
    for f in p.furniture:
        for q in ((f[1] + .01, f[2] + .01), (f[3] - .01, f[4] - .01)):
            ok(at(*q) and at(*q) is at((f[1] + f[3]) / 2, (f[2] + f[4]) / 2), ('furniture in a wall', f))
    assert not bad, '\n' + '\n'.join(map(str, bad))


def figures():
    """Everything the page says about this layout, measured from the plans. Each home's own stairs are part of its net area."""
    front = 2 * (3 * bk.W * bk.D + 2 * bk.balcony_area())
    back = 2 * 3 * SW * D
    net = 2 * sum(r.area for p in plans()[:3] for r in p.rooms if r.kind != 'void')
    head = t.hammer_area()[1]
    v = replace(t.VARIANTS['b'], n=0)                     # the front block's own paths and terraces, as the source counts them
    paved = t.rect_area(t.paved(v)) + t.rect_area(t.terraces(v)) + b2.STONE * (F0 + t.SIDE_DOOR + .55) + size(PATHS + WALKS) + 2 * 4.2 * 2
    green = t.UPI - 2 * bk.W * bk.D - 2 * SW * D - L * t.LANE - head - .4 * size(BAYS) - paved
    return {'homes': 12, 'gross': round(front + back), 'back_net': net, 'green': round(green / t.UPI * 100, 1), 'parking': len(BAYS)}


def check():
    hits = lambda a, b: min(a[2], b[2]) - max(a[0], b[0]) > .01 and min(a[3], b[3]) - max(a[1], b[1]) > .01
    houses = [(F0, 6.5, F1, 25.7), (U0, Y0, U1, Y1)]
    f = figures()
    assert f['parking'] == f['homes'] == len(ON_GROUND) + len(ON_ROOF), f
    assert f['green'] >= 40 and f['gross'] <= 1.2 * t.UPI, f
    assert U0 - F1 >= 1.4 * 9.9 - .01 and L - U1 >= 5 - .01
    head = [(u, y) for u, y in t.hammer()]
    for k, rs, _ in ON_GROUND + ON_ROOF:
        assert size(rs) >= 50, (k, rs, size(rs))
    used = [q for _, rs, _ in ON_GROUND for q in rs]
    for i, q in enumerate(used):
        assert not any(hits(q, o) for o in used[i + 1:] + houses), ('gardens overlap', q)
        assert not any(q[0] < u < q[2] and q[1] < y < q[3] for u, y in head), ('garden in the turning head', q)
        assert not any(hits(q, o) for o in BAYS[:9] + BAYS[-1:]), ('garden under a car', q)
    for i, q in enumerate(BAYS):
        assert not any(hits(q, o) for o in BAYS[i + 1:] + PATHS + houses), ('parking', q)
        assert i < 8 or not any(q[0] - 1 < u < q[2] + 1 and q[1] < y < q[3] for u, y in head), ('parking in the turning head', q)
    for q in PATHS + WALKS:
        assert not any(q[0] < u < q[2] and q[1] < y < q[3] for u, y in head), ('path in the turning head', q)
    for p in plans()[:3]:
        check_flat(p)
    # the middle flat's stairs: slope, landings, entrance width and headroom under the edge of the floor above
    rise = 3.0 / (PN + 1)
    assert PG / rise >= 1.5 and YV - .125 - FOOT >= SX[1] - SX[0] >= .9 and TOP - YF - .06 >= SX[1] - SX[0] and SX[0] - .30 >= 1.3 - .001
    assert 2.7 - int((FOOT - WELL + .06) / PG + 1e-6) * rise >= 2.1
    # doors and windows in the side wall open onto the garden of their own flat
    g = plans()[0]
    for o in [o for o in g.doors + g.windows if o.axis == 'v' and o.x == .15]:
        home = next(r.home for r in g.rooms if r.clear[0] - .01 <= .31 <= r.clear[2] and r.clear[1] <= o.y <= r.clear[3])
        assert o.y + o.width / 2 <= SPLIT - Y0 if home == 'middle' else o.y - o.width / 2 >= SPLIT - Y0, ('door or window on the wrong garden', o)


def english(svg):
    svg = re.sub(r'>(\d+),(\d+)( м²)?<', lambda m: f'>{m[1]}.{m[2]}{" m²" if m[3] else ""}<', svg)
    assert not re.search('[А-Яа-я]', svg), re.findall('[А-Яа-я]+', svg)[:5]
    return svg


X, Y = (lambda u: t.OX + t.SC * u), (lambda y: t.OY + t.SC * y)
_text = lambda x, y, s, z=17, w=700, c='#130F25', extra='': f'<text x="{x:.1f}" y="{y:.1f}" font-size="{z}" font-weight="{w}" fill="{c}" text-anchor="middle"{extra}>{s}</text>'


def walls(p):
    """The rooms to cut out of the solid plan. A void on the ground floor is a piece of wall."""
    return [r for r in p.rooms if r.kind != 'void']


def site(roofs):
    """The plot from above, drawn with the source project's own site tools. roofs: buildings from above, not cut open."""
    v = t.VARIANTS['b']
    cv, _, _, s = t._canvas('', '')
    keep = t.side_bays
    t.side_bays = lambda _v: BAYS[8:]                     # our own places beside the lane
    try:
        t._base(v, cv, X, Y, s)
    finally:
        t.side_bays = keep
    for a, b, c, d in BAYS[8:]:
        s.hedge(a, d, c, d + t.BAY_HEDGE)
    for q in PATHS:
        s.paving(*q)
    for k in range(18):
        s.rect(.3 + .9 * k, t.EDGE[1] + .15, .8 + .9 * k, t.EDGE[2] - .15, fill='#e9e5dc', stroke='#c9c2b2', sw=.6, rx=.06)
    s.hedge(t.STREET, t.EDGE[2], L, W)
    for u, y, r in ((2.6, 11.0, 1.4), (2.8, 23.2, 1.5), (33.6, 11.2, 1.5), (39.6, 26.7, 1.2), (58.9, 18.6, 1.3), (54.0, 26.9, 1.2)):
        s.tree(u, y, r)
    shade = lambda items, op: ''.join(f'<rect x="{X(a):.1f}" y="{Y(b):.1f}" width="{(c - a) * t.SC:.1f}" height="{(d - b) * t.SC:.1f}" fill="{LEVEL[k]}" fill-opacity="{op}"/>' for k, rs, _ in items for a, b, c, d in rs)
    cv.add(shade(ON_GROUND, .5 if roofs else .32))
    for a, b, c, d in FENCES:
        cv.add(f'<path d="M{X(a):.1f} {Y(b):.1f}L{X(c):.1f} {Y(d):.1f}" stroke="#fff" stroke-width="4"/>')
    for q in WALKS:
        s.paving(*q)
    if roofs:
        for a, b, c, d in ((F0, 6.5, F1, 16.1), (F0, 16.1, F1, 25.7), (U0, Y0, UM, Y1), (UM, Y0, U1, Y1)):
            s.rect(a, b, c, d, fill='#f1efea', stroke='#141414', sw=4)
        cv.add(shade(ON_ROOF, .5))
        for _, rs, _ in ON_ROOF:
            s.rect(*rs[0], stroke='#141414', sw=1.5)
    else:
        t._block1(v, cv, X, Y, 1)
        g = plans()[0]
        for r in g.rooms:
            r.label = False
        for p, u in ((g, U0), (mirror_plan(g), UM)):
            sub = Canvas(10, 10)
            with t_no_dims():
                draw_plan(sub, replace(p, dims_x=[], dims_y=[], rooms=walls(p)), X(u), Y(Y0), t.SC)
            cv.add(''.join(sub.out))
    s.arrow_in(U0 - .4, Y0 + DOOR, 0, .7)
    s.arrow_in(U1 + .4, Y0 + DOOR, 180, .7)
    for o in plans()[0].doors:
        if abs(o.y - .15) < .01:
            for u in (U0 + o.x, U1 - o.x):
                s.arrow_in(u, Y0 - .35, 90, .7)
    out = re.sub(r'<text.*?</text>', '', ''.join(cv.out), flags=re.S)
    out = re.sub(r'<rect[^>]*height="22" fill="#ffffff" fill-opacity="0\.85"/>', '', out)
    out += ''.join(_text(X(u), Y(y), f'{k.capitalize()} floor') + _text(X(u), Y(y) + 22, f'{size(rs):.0f} m²', 19, 400) for k, rs, (u, y) in ON_GROUND + (ON_ROOF if roofs else []))
    out += _text(1440, 300, 'Room to turn', 22) + _text(1440, 326, 'a car around', 22)
    out += '<rect x="60" y="150" width="68" height="770" fill="#d9d9d3"/>' + _text(103, 560, 'ROAD', 17, 600, '#5a5a5a', ' transform="rotate(-90 103 560)"')
    if not roofs:
        for x, y in ((X(F0 + 8), 625), (X(UM), Y(Y0 + 8.2))):
            out += f'<rect x="{x - 90:.1f}" y="{y - 22:.1f}" width="180" height="44" rx="8" fill="#fff" fill-opacity=".92"/>' + _text(x, y + 8, '6 apartments', 24)
    return english(f'<svg xmlns="http://www.w3.org/2000/svg" width="1522" height="704" viewBox="78 184 1522 704" font-family="Helvetica Neue,Helvetica,Arial,sans-serif">{out}</svg>')


def t_no_dims():
    from bh.landscape import no_dims
    return no_dims()


def sheets(out):
    """The back building, one floor at a time, both sections."""
    sc, ox, oy, w, h = 56.0, 85, 92, 1102, 960
    for name, p in zip(('ground', 'middle', 'top', 'roof'), plans()):
        cv, body = Canvas(w, h), []
        px, py = (lambda x: ox + x * sc), (lambda y: oy + y * sc)
        box = lambda a, b, c, d, f: f'<rect x="{px(a):.1f}" y="{py(b):.1f}" width="{(c - a) * sc:.1f}" height="{(d - b) * sc:.1f}" fill="{f}"/>'
        if name == 'ground':
            s = SPLIT - Y0
            for x0, x1 in ((-1.3, 0), (2 * SW, 2 * SW + 1.3)):
                body += [box(x0, 0, x1, s, '#f5e9b5'), box(x0, s, x1, D + 1.4, '#d5e6c6')]
            body.append(box(0, D, 2 * SW, D + 1.4, '#d5e6c6') + box(SW - .04, D, SW + .04, D + 1.4, '#fff'))
            for x0 in (-WALK, 2 * SW):
                body.append(box(x0, 0, x0 + WALK, DOOR + .6, '#eeece6'))
        tint = ''
        for q, x in ((p, 0.0), (mirror_plan(p), SW)):
            draw_plan(cv, replace(q, dims_y=[], rooms=walls(q) if name == 'ground' else q.rooms), ox + x * sc, oy, sc)
            for r in q.rooms:
                if r.home and r.kind != 'void':
                    a, b, c, d = r.clear
                    tint += f'<rect x="{px(x + a):.1f}" y="{py(b):.1f}" width="{(c - a) * sc:.1f}" height="{(d - b) * sc:.1f}" fill="{TINT[r.home]}" style="mix-blend-mode:multiply"/>'
        svg = ''.join(body) + ''.join(cv.out) + tint
        title = {'ground': 'Ground-floor apartment', 'middle': 'Middle-floor apartment', 'top': 'Top-floor apartment', 'roof': 'Terrace of the top-floor apartment'}[name]
        for i in (0, 1):
            svg += _text(px(SW * (i + .5)), py(-1.2), title, 16)
            if name == 'ground':
                svg += _text(px(SW * (i + .5)), py(D + .85), f'Garden, {size(ON_GROUND[(5, 7)[i]][1]):.0f} m²', 15)
                x, k = (-.15, 1) if i == 0 else (2 * SW + .15, -1)       # in through the side door
                svg += f'<path d="M{px(x - k * .8):.1f} {py(DOOR):.1f}H{px(x):.1f}m{-9 * k} -7l{9 * k} 7l{-9 * k} 7" fill="none" stroke="#C2410C" stroke-width="3"/>'
                x = (-.55, 2 * SW + .75)[i]
                svg += _text(px(x), py(3.3), f'Middle-floor garden, {size(ON_GROUND[(4, 6)[i]][1]):.0f} m²', 14, 700, '#130F25', f' transform="rotate(-90 {px(x):.1f} {py(3.3):.1f})"')
        # each section's own overall width line would clash with the title row
        doc = english(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" font-family="Helvetica Neue,Helvetica,Arial,sans-serif"><rect width="{w}" height="{h}" fill="#fff"/>{svg}</svg>')
        open(f'{out}back-{name}.svg', 'w').write(doc)
    for name, roofs in (('latest-12', False), ('gardens', True)):
        doc = site(roofs)
        assert not re.search(r'\d{5}\.\d+\.\d+', doc)
        open(f'{out}{name}.svg', 'w').write(doc)
    print('latest', figures(), [(k, round(size(rs))) for k, rs, _ in ON_GROUND + ON_ROOF])


check()
