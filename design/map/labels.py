# Place street labels on their street, clear of pins, the MTN tag and each other. Writes LABELS into app/stations.js
# as [text, x %, y %, align]: the app anchors the label's start, middle or end at (x, y), so it holds at any map width.
import json, math, re
from osm import load
N, W, S, E = 3.150206, 101.695794, 3.146206, 101.700219
pct = lambda la, lo: ((lo - W) / (E - W) * 100, (N - la) / (N - S) * 100)
SHORT = {'Jalan Hang Lekiu': 'JLN HANG LEKIU', 'Jalan Raja Chulan': 'JLN RAJA CHULAN', 'Jalan Gereja': 'JLN GEREJA', 'Jalan Tun Perak': 'JLN TUN PERAK', 'Jalan Tun H.S. Lee': 'JLN TUN H.S. LEE', 'Leboh Ampang': 'LEBOH AMPANG'}   # earlier labels get the space
NEAR = {'Jalan Hang Lekiu': '1900'}   # station whose pin this label should sit beside
src = open('../../app/stations.js').read()
stations = {yr: (float(x), float(y)) for yr, x, y in re.findall(r"year: '(\d+)'.*?pos: \[([\d.]+), ([\d.]+)\]", src)}
pins = list(stations.values())
mx, my = map(float, re.search(r"MTN_POS = \[([\d.]+), ([\d.]+)\]", src).groups())
# boxes in %: (x0, y0, x1, y1). Pin about 12% wide, 8% tall, centred. MTN tag sits below its point.
boxes = [(x - 9.5, y - 4.3, x + 9.5, y + 4.3) for x, y in pins] + [(mx - 17.2, my + 5.2, mx + 17.2, my + 12.3)]   # measured sizes + margin
CH_W = 2.6   # % of map width per label character at the narrowest map (300px, measured); wider maps only add room
ways, _ = load()
hit = lambda a, b: a[0] < b[2] and b[0] < a[2] and a[1] < b[3] and b[1] < a[3]
out = []
for name, full in SHORT.items():
    for short in (full, full.replace('JLN ', '')):   # drop JLN when the full name has no room
        w = len(short) * CH_W + 1.5; cands = []
        for t, p in ways:
            if t.get('name') != name or not t.get('highway'): continue
            for a, b in zip(p, p[1:]):
                (xa, ya), (xb, yb) = pct(*a), pct(*b); n = max(1, int(math.hypot(xb - xa, yb - ya) / 1.5))
                for k in range(n + 1):
                    x, y = xa + (xb - xa) * k / n, ya + (yb - ya) * k / n
                    near = stations.get(NEAR.get(name))
                    for align, left in ((('middle', x - w / 2), ('end', x - w), ('start', x)) if near else (('middle', x - w / 2),)):   # a station label may also end or start at the street point
                        box = (left, y - 2.7, left + w, y + 2.7)
                        if box[0] < 1 or box[2] > 99 or box[1] < 1 or box[3] > 99: continue
                        if any(hit(box, o) for o in boxes): continue
                        cands.append((math.hypot(x - near[0], y - near[1]) if near else abs(x - 50) + abs(y - 50) * .5, x, y, box, align))   # beside its station, else nearer the middle
        if cands:
            _, x, y, box, align = min(cands); boxes.append(box); out.append([short, round(x, 1), round(y, 1), align]); break
        else: print('no room for', short)
line = "export const LABELS = " + json.dumps(out).replace('"', "'") + ";"
open('../../app/stations.js', 'w').write(re.sub(r"export const LABELS = .*;", line, src))
print(line)
