# Place street labels on their street, clear of pins, the MTN tag and each other. Writes LABELS into app/stations.js.
import json, math, re
from osm import load
N, W, S, E = 3.150206, 101.695794, 3.146206, 101.700219
pct = lambda la, lo: ((lo - W) / (E - W) * 100, (N - la) / (N - S) * 100)
SHORT = {'Jalan Raja Chulan': 'JLN RAJA CHULAN', 'Jalan Hang Lekiu': 'JLN HANG LEKIU', 'Jalan Gereja': 'JLN GEREJA', 'Jalan Tun Perak': 'JLN TUN PERAK', 'Jalan Tun H.S. Lee': 'JLN TUN H.S. LEE', 'Leboh Ampang': 'LEBOH AMPANG'}   # station streets first: earlier labels get the space
src = open('../../app/stations.js').read()
pins = [(float(x), float(y)) for x, y in re.findall(r"pos: \[([\d.]+), ([\d.]+)\]", src)]
mx, my = map(float, re.search(r"MTN_POS = \[([\d.]+), ([\d.]+)\]", src).groups())
# boxes in %: (x0, y0, x1, y1). Pin about 12% wide, 8% tall, centred. MTN tag sits below its point.
boxes = [(x - 9.5, y - 4.5, x + 9.5, y + 4.5) for x, y in pins] + [(mx - 17.5, my + 5, mx + 17.5, my + 13)]
CH_W = 2.6   # % of map width per VT323 13px character on a 300px map (measured)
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
                    box = (x - w / 2, y - 3, x + w / 2, y + 3)
                    if box[0] < 1 or box[2] > 99 or box[1] < 1 or box[3] > 99: continue
                    if any(hit(box, o) for o in boxes): continue
                    cands.append((abs(x - 50) + abs(y - 50) * .5, x, y, box))   # prefer nearer the middle
        if cands:
            _, x, y, box = min(cands); boxes.append(box); out.append([short, round(x - w / 2 + .75, 1), round(y, 1)]); break
        else: print('no room for', short)
line = "export const LABELS = " + json.dumps(out).replace('"', "'") + ";"
open('../../app/stations.js', 'w').write(re.sub(r"export const LABELS = .*;", line, src))
print(line)
