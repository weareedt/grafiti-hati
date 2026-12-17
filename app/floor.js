// The DAG floor: the streets of the wall carry on over it at the same size, so wall and floor read as one city.
// The only thing that moves is the walk people have just done: painted on the road, five years joined by a yellow line.
// It is left open, so people standing on it are not lost in detail. No people, buses, trains or tickets come here; those stay on the walls.
import { P, S, R, buildFloor } from './city.js';
import { STATIONS } from './stations.js';
import { tinted, tinter, lightNow, street, rainfall } from './light.js';

const DRAW = 50000, HOLD = 12000, FADE = 3000;   // ms to draw the line, keep it, fade it
// The walk in road junctions [i, j]. It leaves the wall below Muzium Telekom and comes back to it.
// The order of the stations is real, the streets are the wall's simplified grid.
const WALK = [[2, 3], [2, 4], [2, 5], [3, 5], [3, 6], [4, 6], [4, 7], [5, 7], [6, 7], [7, 7], [8, 7], [8, 6], [8, 5], [8, 4], [8, 3], [7, 3], [7, 2], [6, 2], [6, 1], [5, 1], [4, 1]];
const YEARS = [2, 6, 8, 12, 17];   // the leg of the walk each year is painted on, in STATIONS order
const mid = k => k * P + S + R / 2;

const dots = [], signs = [];
WALK.slice(1).forEach(([i, j], n) => {
  const [a, b] = WALK[n], dx = i - a, dy = j - b, st = YEARS.indexOf(n);
  if (st >= 0) signs.push({ year: STATIONS[st].year, x: mid(a) + dx * 80, y: mid(b) + dy * 80, dx, from: dots.length + P / 4 });
  for (let k = 0; k < P; k += 2) dots.push({ x: mid(a) + dx * k, y: mid(b) + dy * k, dx, off: k % 16 > 9 || (st >= 0 && Math.abs(k - 80) < 54) });
});

export function startFloor(canvas) {
  const c = canvas.getContext('2d'), t0 = performance.now(), w = canvas.width, h = canvas.height, { img, pools, mirror, stand, rail, casts, at } = buildFloor(w, h);
  // full brightness where it meets the centre wall, a little darker toward the open side
  const veil = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = veil.getContext('2d'), down = g.createLinearGradient(0, 0, 0, h);
  down.addColorStop(0, 'rgba(30,26,48,0)'); down.addColorStop(.25, 'rgba(30,26,48,.06)'); down.addColorStop(1, 'rgba(30,26,48,.42)');
  g.fillStyle = down; g.fillRect(0, 0, w, h);
  const ground = tinted(img, null, 3), track = tinted(rail), houses = stand.map(b => ({ ...b, pic: tinted(b.img, b.sides) })), base = street(ground, pools, mirror, casts), shower = rainfall(w, h, 420, 0), light = tinter([track, ...houses.map(b => b.pic)]);
  setInterval(light.step, 200);
  // paint lying on the road: right follows the street, and the years read upright from the open side
  const onRoad = (x, y, alongX) => { const [a, b] = at(x, y); if (alongX) c.setTransform(1, .5, -1, .5, a, b); else c.setTransform(1, -.5, 1, .5, a, b); };
  const draw = () => {
    const t = (performance.now() - t0) % (DRAW + HOLD + FADE), n = Math.min(1, t / DRAW) * dots.length, seen = t > DRAW + HOLD ? 1 - (t - DRAW - HOLD) / FADE : 1;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(base, 0, 0); const { rain } = lightNow(); if (rain) shower.ground(c, rain, .033, 2.2); c.drawImage(veil, 0, 0);
    c.fillStyle = '#FFE14A'; c.globalAlpha = .95 * seen;
    for (let i = 0; i < n; i++) if (!dots[i].off) { onRoad(dots[i].x, dots[i].y, dots[i].dx); c.fillRect(-1, -3, 2, 6); }
    c.font = '32px Silkscreen, monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const s of signs) {
      const on = Math.max(0, Math.min(1, (n - s.from) / 8)) * seen;   // each year lights up as the line reaches it
      onRoad(s.x, s.y, s.dx);
      c.fillStyle = '#B9BDCC'; c.globalAlpha = .45 * (1 - on); c.fillText(s.year, 0, 1);
      c.fillStyle = '#FFE14A'; c.globalAlpha = .95 * on; c.fillText(s.year, 0, 1);
    }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; for (const b of houses) c.drawImage(b.pic.img, b.x, b.y); c.drawImage(track.img, 0, 0);
  };
  document.fonts.load('32px Silkscreen').then(draw);
  setInterval(draw, 33);
}
