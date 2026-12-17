// The DAG floor: the walking map, with the route people have just walked drawing itself from station to station.
// No people, buses or tickets come here; those stay on the walls.
import { STATIONS, ROUTE, MTN_POS } from './stations.js';

const W = 321, H = 206, MAP = 290, TOP = -38;   // art pixels, 3 stage pixels each; the map is taller than the floor, so its top and bottom are cut
const at = ([x, y]) => [x / 100 * W, TOP + y / 100 * MAP];
const DRAW = 50000, HOLD = 12000, FADE = 3000;   // ms to draw the route, keep it, fade it

const LABEL = { 1850: [-36, 0], 1900: [8, -17], 2026: [0, -17] };   // where a year sits beside its dot, when below would cover something

// The route as evenly spaced dots, so the line grows at walking pace.
const path = [];
ROUTE.map(at).forEach((b, i, all) => {
  if (!i) return;
  const a = all[i - 1], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]));
  for (let k = 0; k < n; k++) path.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
});
// How far along the route each station is, searched in walking order.
let from = 0;
const stops = STATIONS.map(s => {
  const p = at(s.pos); let best = from;
  for (let i = from; i < path.length; i++) if (Math.hypot(path[i][0] - p[0], path[i][1] - p[1]) < Math.hypot(path[best][0] - p[0], path[best][1] - p[1]) - .01) best = i;
  from = best;
  return { year: s.year, p, i: best };
});

export function startFloor(canvas) {
  const c = canvas.getContext('2d'), map = new Image(), t0 = performance.now();
  map.src = 'assets/map.png';
  c.imageSmoothingEnabled = false;
  const dot = (x, y, r, f) => { c.fillStyle = f; for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j)); c.fillRect(Math.round(x) - w, Math.round(y) + j, w * 2 + 1, 1); } };
  const ring = (x, y, r, f) => { c.fillStyle = f; for (let a = 0, n = Math.ceil(r * 7); a < n; a++) c.fillRect(Math.round(x + Math.cos(a / n * 6.283) * r), Math.round(y + Math.sin(a / n * 6.283) * r), 1, 1); };
  const sign = (text, x, y, bg, fg) => {
    c.font = '16px Silkscreen, monospace'; c.textBaseline = 'middle'; c.textAlign = 'center';
    const w = Math.ceil(c.measureText(text).width) + 8, cx = Math.max(w / 2 + 3, Math.min(x, W - w / 2 - 3));
    c.fillStyle = '#16161D'; c.fillRect(Math.round(cx - w / 2) - 1, y - 9, w + 2, 18); c.fillStyle = bg; c.fillRect(Math.round(cx - w / 2), y - 8, w, 16);
    c.fillStyle = fg; c.fillText(text, Math.round(cx), y + 1);
  };
  const draw = () => {
    const now = performance.now() - t0, t = now % (DRAW + HOLD + FADE), n = Math.min(path.length, Math.floor(t / DRAW * path.length)), seen = t > DRAW + HOLD ? 1 - (t - DRAW - HOLD) / FADE : 1;
    c.fillStyle = '#070E24'; c.fillRect(0, 0, W, H);
    if (map.complete && map.naturalWidth) c.drawImage(map, 0, TOP, W, MAP);
    c.fillStyle = 'rgba(7, 14, 36, .5)'; c.fillRect(0, 0, W, H);   // darker than the walls, so eyes go up
    c.globalAlpha = seen;
    for (let i = 0; i < n; i++) if (i % 8 < 5) { c.fillStyle = '#FFE14A'; c.fillRect(Math.round(path[i][0]) - 1, Math.round(path[i][1]) - 1, 3, 3); }
    c.globalAlpha = 1;
    const [mx, my] = at(MTN_POS);
    dot(mx, my, 5, '#D93A2F');
    stops.forEach(({ year, p: [x, y], i }) => {
      const on = n >= i && seen > .5, age = t / DRAW * path.length - i;
      if (on && age < 60) for (const d of [0, 16, 32]) if (age > d) { c.globalAlpha = Math.max(0, 1 - (age - d) / 28); ring(x, y, 6 + (age - d) * .9, '#FFE14A'); c.globalAlpha = 1; }
      dot(x, y, 5, '#16161D'); dot(x, y, 4, on ? '#FFE14A' : '#8FA3C8');
      const [lx, ly] = LABEL[year] || [0, 17];
      sign(year, x + lx, Math.round(y) + ly, on ? '#FFE14A' : '#33466F', on ? '#16161D' : '#FBFAF6');
    });
    sign('MTN', mx + 25, Math.round(my) - 16, '#D93A2F', '#FFFFFF');
    if (n && n < path.length) { const [x, y] = path[n - 1]; dot(x, y, 4, '#FBFAF6'); dot(x, y, 2, '#FFE14A'); }
  };
  document.fonts.load('16px Silkscreen').then(draw);
  setInterval(draw, 80);
}
