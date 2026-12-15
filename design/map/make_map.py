# Builds the phone map from cached OSM tiles (osm_*.xml, from api.openstreetmap.org/api/0.6/map).
# Writes app/assets/map.png (simplified cyanotype map) and route.json (route + label positions as % of the map).
# Bounds are those of the first OSM map (fitted to its roads at 99.5%), so pin positions carry over.
import json, heapq, math, re
import png
from osm import load

N, W, S, E = 3.150206, 101.695794, 3.146206, 101.700219
WPX, HPX = 177, 160
def px(la, lo): return ((lo - W) / (E - W) * WPX, (N - la) / (N - S) * HPX)

ways, _ = load()
ROUTE_STREETS = ['Jalan Tun H.S. Lee', 'Jalan Tun Perak', 'Leboh Ampang', 'Jalan Gereja', 'Jalan Hang Lekiu', 'Jalan Raja Chulan']
CAR = {'primary': 5, 'secondary': 4, 'tertiary': 4, 'trunk': 5, 'residential': 3, 'unclassified': 3, 'primary_link': 3, 'secondary_link': 3, 'tertiary_link': 3}
WALK = set(CAR) | {'service', 'pedestrian', 'footway', 'living_street', 'path', 'steps', 'crossing'}

# ---------- palette (cyanotype) ----------
PAPER = (238, 243, 251); LIGHT = (127, 162, 226); BLUE = (29, 79, 184); DEEP = (22, 48, 110); NAVY = (14, 46, 120); YEL = (255, 225, 74); INK = (22, 22, 29)
BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
def dither(x, y, a, b, level): return b if BAYER[y % 4][x % 4] < level else a   # level 0..16 = share of b

img = [[dither(x, y, BLUE, DEEP, 3) for x in range(WPX)] for y in range(HPX)]

def poly_fill(pts, colour_fn):
    P = [px(*p) for p in pts]
    ys = [p[1] for p in P]
    for y in range(max(0, int(min(ys))), min(HPX, int(max(ys)) + 1)):
        cy = y + .5; xs = []
        for (x1, y1), (x2, y2) in zip(P, P[1:] + P[:1]):
            if (y1 <= cy) != (y2 <= cy): xs.append(x1 + (cy - y1) * (x2 - x1) / (y2 - y1))
        xs.sort()
        for a, b in zip(xs[::2], xs[1::2]):
            for x in range(max(0, int(a + .5)), min(WPX, int(b + .5))): img[y][x] = colour_fn(x, y)

def stroke(pts, width, colour):
    P = [px(*p) for p in pts]; r = width / 2
    for (x1, y1), (x2, y2) in zip(P, P[1:]):
        for y in range(max(0, int(min(y1, y2) - r - 1)), min(HPX, int(max(y1, y2) + r + 2))):
            for x in range(max(0, int(min(x1, x2) - r - 1)), min(WPX, int(max(x1, x2) + r + 2))):
                cx, cy = x + .5, y + .5; dx, dy = x2 - x1, y2 - y1; L = dx * dx + dy * dy
                t = 0 if L == 0 else max(0, min(1, ((cx - x1) * dx + (cy - y1) * dy) / L))
                if (cx - x1 - t * dx) ** 2 + (cy - y1 - t * dy) ** 2 <= r * r: img[y][x] = colour

# blocks: building footprints only as a faint lighter dither, so streets read first
for t, p in ways:
    if 'building' in t and len(p) > 2: poly_fill(p, lambda x, y: dither(x, y, BLUE, LIGHT, 4))
# parks / green
for t, p in ways:
    if (t.get('leisure') in ('park', 'garden') or t.get('landuse') in ('grass', 'forest') or t.get('natural') == 'wood') and len(p) > 2:
        poly_fill(p, lambda x, y: dither(x, y, BLUE, NAVY, 10))
# river: deep navy with sparse light ripples
for t, p in ways:
    if t.get('natural') == 'water' or t.get('waterway') == 'riverbank' or t.get('water') == 'river':
        if len(p) > 2: poly_fill(p, lambda x, y: LIGHT if (x * 7 + y * 3) % 23 == 0 else NAVY)
for t, p in ways:
    if t.get('waterway') == 'river': stroke(p, 9, NAVY)
# context roads thin, route streets wide and white
for t, p in ways:
    hw = t.get('highway')
    if hw in CAR and t.get('name') not in ROUTE_STREETS: stroke(p, 2, LIGHT)
for t, p in ways:
    if t.get('highway') in CAR and t.get('name') in ROUTE_STREETS: stroke(p, CAR[t['highway']] + 1, PAPER)
# MTN
for t, p in ways:
    if t.get('name') == 'Muzium Telekom': poly_fill(p, lambda x, y: YEL)

png.write('../../app/assets/map.png', img)

# ---------- route along walkable streets ----------
G = {}
def add(a, b):
    d = math.hypot(a[0] - b[0], (a[1] - b[1]) * math.cos(math.radians(3.15)))
    G.setdefault(a, []).append((b, d)); G.setdefault(b, []).append((a, d))
for t, p in ways:
    if t.get('highway') in WALK:
        for a, b in zip(p, p[1:]): add(a, b)
def nearest(la, lo): return min(G, key=lambda n: (n[0] - la) ** 2 + (n[1] - lo) ** 2)
def path(a, b):
    dist, prev, q = {a: 0}, {}, [(0, a)]
    while q:
        d, n = heapq.heappop(q)
        if n == b: break
        if d > dist[n]: continue
        for m, w in G[n]:
            if d + w < dist.get(m, 1e9): dist[m] = d + w; prev[m] = n; heapq.heappush(q, (d + w, m))
    out = [b]
    while out[-1] != a: out.append(prev[out[-1]])
    return out[::-1]
src = open('../../app/stations.js').read()
pct = lambda la, lo: [round(v, 1) for v in ((lo - W) / (E - W) * 100, (N - la) / (N - S) * 100)]
geo = lambda x, y: (N - float(y) / 100 * (N - S), W + float(x) / 100 * (E - W))
mtn = re.search(r'MTN_POS = \[([\d.]+), ([\d.]+)\]', src).groups()
stops = [geo(*mtn)] + [geo(x, y) for x, y in re.findall(r"pos: \[([\d.]+), ([\d.]+)\]", src)] + [geo(*mtn)]   # DAG is inside MTN, so the walk ends where it starts
nodes = [nearest(*s) for s in stops]
legs = [path(a, b) for a, b in zip(nodes, nodes[1:])]
# drop points that sit on a straight line, to keep the array short
def simplify(P, tol=.6):
    if len(P) < 3: return P
    (x1, y1), (x2, y2) = P[0], P[-1]; L = math.hypot(x2 - x1, y2 - y1) or 1
    d = [abs((x2 - x1) * (y1 - y) - (x1 - x) * (y2 - y1)) / L for x, y in P[1:-1]]
    i = max(range(len(d)), key=d.__getitem__)
    return simplify(P[:i + 2], tol)[:-1] + simplify(P[i + 1:], tol) if d[i] > tol else [P[0], P[-1]]
R = [pct(*nodes[0])]; R2 = [pct(*nodes[0])]
for leg in legs:   # leg by leg: every station stays a point, and a loop does not collapse to its start
    pts = [pct(*n) for n in leg]; R += pts[1:]; R2 += simplify(pts)[1:]
# street labels: middle of the longest visible run of each route street
labels = []
for name in ROUTE_STREETS:
    best = None
    for t, p in ways:
        if t.get('name') == name and t.get('highway'):
            for a, b in zip(p, p[1:]):
                xa, ya = pct(*a); xb, yb = pct(*b); mx, my = (xa + xb) / 2, (ya + yb) / 2
                if 8 < mx < 85 and 6 < my < 94:
                    L = math.hypot(xb - xa, yb - ya)
                    if not best or L > best[0]: best = (L, round(mx, 1), round(my, 1))
    if best: labels.append([name, best[1], best[2]])
open('../../app/stations.js', 'w').write(re.sub(r'export const ROUTE = .*;', f'export const ROUTE = {json.dumps(R2)};', src))
json.dump({'route': R2, 'snapped': [pct(*n) for n in nodes], 'labels': labels}, open('route.json', 'w'))
print(len(R), '->', len(R2), 'route points'); print('snapped', [pct(*n) for n in nodes]); print('labels', labels)
