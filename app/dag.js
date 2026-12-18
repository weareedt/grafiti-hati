// DAG room screen. Opens on the room laptop, full screen.
//   dag.html             the DAG laptop: follows control.html (session and work); newest 60 people, made-up fillers up to 20
//   dag.html?sesi=sab-1  always that session        &tahan   stay on Grafiti Hati, no loop (for testing)
//   dag.html?demo        60 made-up people (?demo=20 for another number) plus the real entries of session cuba (&sesi= another)
//   dag.html?demo&kering 20 made-up people, the real cuba entries on top (no rain on any wall now; ?hujan brings it back)
// Keys: F finds a random person (to test),
// T shows if the projector picture is sharp.
// Double-click a ticket to take that person off this wall; U brings the last one back.
// Every drawing shows; staff take one off on control.html (any device) or check.html (this computer only).
import { watchRoom, watchWall, mode, beat } from './db.js';
import { SLOTS } from './slots.js';
import { STATIONS, endDot, waitingFor } from './stations.js';
import { STAIN, serial, strokes, spill } from './ticket.js';
// The phone ticket's ice-cream stain, drawn once per person (about 10 ms) and kept, so a ticket opening again costs nothing.
const stains = new Map();
const stainFor = (key, taste, name) => {
  if (!stains.has(key)) { const k = Object.assign(document.createElement('canvas'), { width: 240, height: 178 }); spill(k.getContext('2d'), taste, name, [40, 140, 55, 70]); stains.set(key, k.toDataURL()); }
  return stains.get(key);
};
import { cleanPerson, drawingKey } from './checks.js';
import { tinted, tinter, lightNow, street, rainfall, castOf, castImage } from './light.js';
import { cats } from './cats.js';
import { Z, W, H, WALLS, P, S, R, C, sx, sy, buildCity, buildTraffic } from './city.js';
// Room sound: only a bling per "Find me" press. OBS needs "Control audio via OBS" ticked.
const bling = new Audio('assets/bling.mp3');
const ding = () => { bling.currentTime = 0; bling.play().catch(() => {}); };

// ---------- the loop ----------
const CARS = 55, MAX = 60, FILL = 20, CHAR = 45, READ = 8000, WAVE = 10000, LATE = 20000;   // people in the city; made-up people while the room is nearly empty; ms per written letter; ms a ticket stays once written; ms a "find me" lasts at least; ms before someone gives up on a bus that is stuck

const BIG = 2;   // people: wall pixels per character pixel

const $ = s => document.querySelector(s);
const params = new URLSearchParams(location.search);
const rnd = (a, b) => a + Math.random() * (b - a);
// Like a 3840 x 1700 video: always exactly 3840 x 1700 real pixels from the top-left corner, never resized, one art pixel = one projector pixel.
// Only the top 558 rows (the three walls) are drawn; the floor below stays black, so the projection mapping is unchanged.
// A smaller window shows only part of it, so give it a 3840 x 1700 output (OBS browser source). Copies inside control.html shrink to fit instead.
const fit = () => {
  const inside = window.top !== window, x = inside ? innerWidth / 3840 : 1 / devicePixelRatio, y = inside ? innerHeight / 1700 : x, real = Math.min(x, y) * devicePixelRatio;
  $('#stage').style.transform = `scale(${x}, ${y})`; $('#stage').classList.toggle('small', real < .999);
  if ($('#check')) sharp(real);
};
// Key T: is the projector sharp? Outlines every surface and says what the screen really gives.
let template;   // DAG's mapping template, 2 MB: loaded the first time the test pattern is shown
function sharp(real) {
  const k = $('#check'), c = k.getContext('2d'), good = Math.abs(real - 1) < .001, text = (s, x, y, size, f) => { c.font = `${size}px Silkscreen, monospace`; c.fillStyle = f; c.fillText(s, x, y); };
  c.fillStyle = '#000'; c.fillRect(0, 0, 3840, 1700); c.textAlign = 'center';
  // DAG's own mapping template underneath, pixel for pixel: our yellow outlines must sit on its borders.
  template ??= Object.assign(new Image(), { src: 'mapping-template.png' });
  if (!template.complete) { template.onload = () => $('#check') && sharp(real); } else if (template.naturalWidth) c.drawImage(template, 0, 0);
  for (const [x, y, w, h, name] of WALLS.map(([a, b], i) => [a, 0, b - a, H, ['LEFT', 'CENTRE', 'RIGHT'][i]])) {
    c.strokeStyle = '#FFE14A'; c.lineWidth = 2; c.strokeRect(x + 1, y + 1, w - 2, h - 2);
    c.fillStyle = 'rgba(0, 0, 0, .75)'; c.fillRect(x + w / 2 - 330, y + 70, 660, 230);
    text(`${name} ${w} x ${h}`, x + w / 2, y + 120, 48, '#FBFAF6');
    for (let i = 0; i < 120; i++) for (const [dx, v] of [[-260, 0], [140, 1]]) { c.fillStyle = i % 2 ? '#000' : '#fff'; const a = x + (w >> 1) + dx, b = y + 170; v ? c.fillRect(a, b + i, 120, 1) : c.fillRect(a + i, b, 1, 120); }   // 1-pixel lines: even stripes when sharp, waves or grey when not
  }
  c.fillStyle = 'rgba(0, 0, 0, .8)'; c.fillRect(1009, 340, 1600, 140);
  text(good ? 'SHARP: 1 ART PIXEL = 1 SCREEN PIXEL' : 'NOT 1:1. SET THIS DISPLAY TO 3840 WIDE, BROWSER ZOOM 100%, FULL SCREEN', 1809, 390, good ? 48 : 32, good ? '#3BE08A' : '#FF6B5E');
  text(`SCREEN GIVES ${Math.round(innerWidth * devicePixelRatio)} x ${Math.round(innerHeight * devicePixelRatio)}   PICTURE SIZE ${Math.round(real * 100)}%`, 1809, 450, 32, '#FBFAF6');
}
addEventListener('resize', fit); fit();

let slot = 0, slotTimer = null;
function play(i, hold = false) {
  clearTimeout(slotTimer);
  slot = i;
  const s = SLOTS[i], box = $('#show');
  box.hidden = !!s.room; box.textContent = '';
  if (!s.room) {
    const title = () => { box.textContent = ''; const h = document.createElement('h1'); h.textContent = s.title; box.append(h); };
    if (s.src) {
      const v = Object.assign(document.createElement('video'), { src: s.src, autoplay: true, loop: true, muted: true });
      v.onerror = title; box.append(v);
    } else title();
  }
  if (!hold && SLOTS.length > 1) slotTimer = setTimeout(() => play((i + 1) % SLOTS.length), s.seconds * 1000);
}
// Key T, or "Test pattern" on control.html for screens nobody can type on (OBS, Resolume).
const toggleCheck = () => { if ($('#check')) $('#check').remove(); else { $('#stage').append(Object.assign(document.createElement('canvas'), { id: 'check', width: 3840, height: 1700 })); fit(); } };
addEventListener('keydown', e => {
  if (e.key === '0') play(slot);
  else if (SLOTS[e.key - 1]) play(e.key - 1, true);
  else if (e.key === 'u') { off.pop(); decide(); }
  else if (e.key === 't') toggleCheck();
  else if (e.key === 'f' && people.size) { wave([...people.values()][Math.floor(rnd(0, people.size))]); ding(); }
});

// ---------- the city ----------
const ctx = $('#city').getContext('2d');
// Every picture of the city is kept in daylight (src) and in the light of the moment (img).
let town, sun, base;
const traffic = buildTraffic(), views = [...traffic.buses, ...traffic.cars, ...traffic.motos, ...traffic.motos.map(k => k.bare), traffic.durian].flatMap(k => Object.values(k.views)), seen = new Map();
const under = o => { if (!seen.has(o.img)) seen.set(o.img, tinted(o.img, o.sides)); const e = seen.get(o.img); o.src = e.src; o.img = e.img; return e; };
const carLight = views.map(v => under(v));
function build() {
  seen.clear(); town = buildCity();
  base = street(tinted(town.ground, null, 3), town.pools, town.mirror, town.casts, town.props.map(p => ({ img: p.img, a: sx(p.x, p.y), b: sy(p.x, p.y), ax: p.ax, ay: p.ay })));
  const flat = k => { const o = { img: town[k] }, e = under(o); town[k] = o.img; return e; };
  sun = tinter([...new Set([flat('rail'), flat('canopy'), under(town.train), ...town.blocks.map(b => under(b)), ...town.props.map(p => under(p)), ...carLight])]);
  covers.clear(); edges.clear(); stands = null;
}
let stands = null;   // see standing()
// Everything happens on the three walls. The floor is not used: it stays black (floor.js is no longer loaded). slots: how many random tickets may be open on a wall at once.
const ZONES = WALLS.map(([x0, x1], i) => ({ x0, x1, y0: 0, y1: H, slots: [3, 5, 4][i] }));
const zoneAt = (a, b) => ZONES.find(z => a >= z.x0 + 12 * BIG && a <= z.x1 - 12 * BIG && b >= z.y0 + 29 * BIG && b <= z.y1 - 3);
const depth = (x, y) => Math.floor(x / P) + Math.floor(y / P);
// How many of these points, [pixels right, pixels up] from a spot on the street, are behind a building or the train line?
const covers = new Map();
const solid = (k, img, a, b) => { if (!covers.has(k)) covers.set(k, img.getContext('2d').getImageData(0, 0, img.width, img.height).data); return a >= 0 && b >= 0 && a < img.width && b < img.height && covers.get(k)[(b * img.width + a) * 4 + 3] > 0; };
function behind(x, y, points) {
  const a = Math.round(sx(x, y)), b = Math.round(sy(x, y)), d = depth(x, y);
  return points.filter(([right, up]) => solid(town.cover, town.cover, a + right, b - up) || town.blocks.some(k => k.d >= d && solid(k, k.src, a + right - k.x, b - up - k.y))).length;
}
const hidden = (x, y) => behind(x, y, [[0, 3], [0, 20], [0, 20 * BIG]]) > 0;
const BODY = [-7, -3, 3, 7].flatMap(a => [2, 8, 14, 20, 25].map(b => [a * BIG, b * BIG]));
const inFull = (x, y) => behind(x, y, BODY) < 2;   // the whole person can be seen

// ---------- traffic: keeps left, queues, gives way at junctions and to people crossing ----------
const vehicles = new Set(), pick = a => a[Math.floor(Math.random() * a.length)];
const LANE = { x1: 8.5, 'x-1': 25.5, 'y-1': 8.5, y1: 25.5 };   // where each heading drives within its road
const at = (v, u = v.u) => { const c = v.n * P + S + LANE[v.axis + v.dir]; return v.axis === 'x' ? [u, c] : [c, u]; };
const inView = (v, u, m = 0) => { const [x, y] = at(v, u), a = sx(x, y), b = sy(x, y); return ZONES.some(z => a > z.x0 - 36 - m && a < z.x1 + 36 + m && b > z.y0 - 22 - m && b < z.y1 + 40 + m); };
const lanes = [];
for (const axis of ['x', 'y']) for (const dir of [1, -1]) for (let n = -8; n <= 12; n++) {
  const on = []; for (let u = -10 * P; u < 14 * P; u += 8) if (inView({ axis, dir, n }, u)) on.push(u);
  if (on.length > 24) lanes.push({ axis, dir, n, from: on[0] - 30, to: on.at(-1) + 30 });
}
const busesIn = list => [...list].filter(v => traffic.buses.includes(v.kind));
const kinds = () => (Math.random() < .05 && ![...vehicles].some(v => v.kind === traffic.durian) ? traffic.durian : Math.random() < .3 && busesIn(vehicles).length < 14 ? pick(traffic.buses) : Math.random() < .3 ? pick(traffic.motos) : pick(traffic.cars));
const sameLane = (v, o) => o !== v && o.axis === v.axis && o.dir === v.dir && o.n === v.n;
const clear = v => ![...vehicles].some(o => sameLane(v, o) && Math.abs(o.u - v.u) < (o.kind.len + v.kind.len) / 2 + 8);
function addTraffic(anywhere) {
  const l = pick(lanes), kind = kinds(), v = { ...l, kind, speed: 0, max: traffic.motos.includes(kind) ? rnd(34, 46) : rnd(26, 38), idle: 0 };   // motorbikes a little quicker
  v.u = anywhere ? rnd(l.from, l.to) : l.dir > 0 ? l.from : l.to;
  if (((v.u % P) + P) % P < C + 24 && anywhere) return;
  const ahead = [...vehicles].filter(o => sameLane(v, o));   // no second bus in a lane, and nobody joins a queue behind a waiting one
  if (ahead.length > 3 || ahead.some(o => o.call) || (traffic.buses.includes(v.kind) && busesIn(ahead).length)) return;
  if (clear(v)) vehicles.add(v);
}
for (let i = 0; i < 220 && vehicles.size < CARS; i++) addTraffic(true);

function drive(v, dt) {
  const q = v.u * v.dir, half = v.kind.len / 2, nose = q + half;
  let limit = v.stop != null ? v.stop * v.dir : Infinity, room = Infinity, slow = false;
  for (const o of vehicles) if (sameLane(v, o) && o.u * o.dir > q) { const r = o.u * o.dir - o.kind.len / 2; if (r < room) { room = r; slow = o.speed < 6; } }
  limit = Math.min(limit, room - half - 7);
  const hurry = [...vehicles].some(o => o.call && !o.easy && sameLane(v, o) && o.u * o.dir < q && (o.stop - v.u) * v.dir > -30);   // a called bus is behind
  // the next junction: [kP, kP + C] along this road
  const e = v.dir > 0 ? Math.ceil((nose - .5) / P) * P : Math.ceil((nose - .5 + C) / P) * P - C;
  if (e - nose < 30) {
    const k = v.dir > 0 ? e / P : -(e + C) / P, road = v.n * P;
    if (v.idle > 6 || (v.call && !v.easy) || hurry) v.pushTo = e;   // stuck too long, called by someone, or in the way of a called bus: go through this junction anyway
    const push = v.pushTo === e, crossing = !push && [...vehicles].some(o => o.axis !== v.axis && o.n === k && o.u + o.kind.len / 2 > road && o.u - o.kind.len / 2 < road + C);
    const walker = [...people.values()].some(p => { if (p.held || p.gone) return false; const [a, b] = v.axis === 'x' ? [p.x, p.y] : [p.y, p.x]; return a > k * P - 2 && a < k * P + C + 2 && b > road + S - 2 && b < road + S + R + 2; });
    if (crossing || walker || (!push && slow && room < e + C + v.kind.len + 4)) limit = Math.min(limit, e - half - 1);
  }
  const left = Math.max(0, limit - q), top = Math.min(v.call && !v.easy ? 120 : hurry ? 100 : v.max, left * 2.2 + (left > .5 ? 5 : 0));
  v.speed = Math.min(top, v.speed + 50 * dt);
  v.u += Math.min(left, v.speed * dt) * v.dir;
  v.idle = v.speed < 1 && !v.call ? v.idle + dt : 0;
  if (v.dir > 0 ? v.u > v.to : v.u < v.from) vehicles.delete(v);
}

// ---------- people ----------
const people = new Map(), sprites = new Map(), edges = new Map();
await Promise.race([document.fonts.load('8px Silkscreen'), new Promise(ok => setTimeout(ok, 4000))]);   // the signs are painted with it
build();
// Pavements make a grid of lines, two per road. Between an odd line and the next even one is a block; the rest are zebra crossings.
const line = n => Math.floor(n / 2) * P + (n & 1 ? C - S / 2 : S / 2);
const STEPS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
// Only pavements people can mostly see are used.
function walkable(a, b, [i, j]) {
  const c = a + i, d = b + j, key = [Math.min(a, c), Math.min(b, d), i ? 'x' : 'y'].join();
  if (!edges.has(key)) {
    let n = 0;
    for (let t = .05; t < 1; t += .1) { const x = line(a) + (line(c) - line(a)) * t, y = line(b) + (line(d) - line(b)) * t; if (zoneAt(sx(x, y), sy(x, y)) && !hidden(x, y)) n++; }
    edges.set(key, n >= 6);
  }
  return edges.get(key);
}
// New people are shared out between the walls.
let nextZone = 0;
function place() {
  const z = ZONES[nextZone++ % ZONES.length], all = [];
  for (let a = -16; a < 26; a++) for (let b = -16; b < 26; b++) { const u = sx(line(a), line(b)), v = sy(line(a), line(b)); if (u > z.x0 && u < z.x1 && v > z.y0 && v < z.y1) for (const go of STEPS) if (walkable(a, b, go)) all.push([a, b, go]); }
  const [a, b, go] = pick(all.length ? all : [[2, 2, STEPS[0]]]), ox = rnd(-4, 4), oy = rnd(-4, 4), t = rnd(.1, .9);
  return { a: a + go[0], b: b + go[1], go, ox, oy, x: line(a) + ox + (line(a + go[0]) - line(a)) * t, y: line(b) + oy + (line(b + go[1]) - line(b)) * t };
}
const inRoad = (p, x = p.x, y = p.y) => { const u = p.go[0] ? x : y, k = ((u % P) + P) % P; return k > S - 1 && k < S + R + 1; };
function walk(p, dt) {
  const tx = line(p.a) + p.ox, ty = line(p.b) + p.oy, d = Math.abs(tx - p.x) + Math.abs(ty - p.y), n = Math.min(d, p.v * (p.wait ? 3 : 1) * dt);
  const x = p.x + p.go[0] * n, y = p.y + p.go[1] * n;
  p.held = false;
  if (inRoad(p, x, y) && !inRoad(p)) {   // look before crossing
    const axis = p.go[0] ? 'y' : 'x', along = p.go[0] ? p.y : p.x, road = Math.floor((p.go[0] ? x : y) / P);
    for (const v of vehicles) if (v.axis === axis && v.n === road) { const m = (along - v.u) * v.dir, h = v.kind.len / 2; if (m > -h - 4 && m < h + (v.speed > 3 ? 36 : 2)) { p.held = true; return; } }
  }
  p.x = x; p.y = y;
  if (d > n) return;
  p.x = tx; p.y = ty;
  const on = STEPS.filter(g => !(g[0] === -p.go[0] && g[1] === -p.go[1]) && walkable(p.a, p.b, g));
  p.go = on.length ? pick(on) : p.go.map(v => -v); p.a += p.go[0]; p.b += p.go[1];
}
function sprite(char, view, anim, glow) {
  const key = JSON.stringify([char, view, anim, glow]);
  if (!sprites.has(key)) {
    if (sprites.size > 1500) sprites.clear();
    const { frames, fps } = buildFrames({ ...char, view, anim });
    sprites.set(key, { fps, frames: frames.map(f => {
      const c = Object.assign(document.createElement('canvas'), { width: 24 * BIG, height: 29 * BIG }), g = c.getContext('2d');
      g.scale(BIG, BIG);
      if (glow) { g.fillStyle = glow; for (const p of f) g.fillRect(p.x, p.y, 5, 5); }
      for (const p of f) { g.fillStyle = p.f; g.fillRect(p.x + 2, p.y + 2, 1, 1); }
      return c;
    }) });
  }
  return sprites.get(key);
}
// A solid line of colour around a vehicle, without its shadow or headlights.
const rims = new Map();
function rim(img, colour) {
  const key = colour + img.width + 'x' + img.height, seen = rims.get(img) || rims.set(img, {}).get(img);
  if (!seen[key]) {
    const k = seen[key] = Object.assign(document.createElement('canvas'), { width: img.width + 8, height: img.height + 8 }), c = k.getContext('2d'), d = img.getContext('2d').getImageData(0, 0, img.width, img.height).data;
    c.fillStyle = colour;
    for (let i = 0; i < d.length / 4; i++) if (d[i * 4 + 3] > 200) c.fillRect(i % img.width + 1, Math.floor(i / img.width) + 1, 7, 7);
  }
  return seen[key];
}
// Staff decisions made beside this wall: people taken off, drawings taken off.
// control.html makes the same decisions for every screen, in the database (`hidden`, `drawOk`).
const kept = k => JSON.parse(localStorage.getItem(k) || '[]');
const off = kept('gh.off'), ok = kept('gh.ok'), no = kept('gh.no');
const mayShow = (p, key) => !no.includes(key) && p.drawOk !== '-' + key;   // every drawing shows until staff take it off (drawOk '-' + key)
const desk = new BroadcastChannel('gh.wall');   // talks to check.html
let feed = [];
const set = (list, x, on) => { const i = list.indexOf(x); if (on && i < 0) list.push(x); else if (!on && i >= 0) list.splice(i, 1); };
function decide() { localStorage.setItem('gh.off', JSON.stringify(off)); localStorage.setItem('gh.ok', JSON.stringify(ok)); localStorage.setItem('gh.no', JSON.stringify(no)); sync(feed); }
function hide(p) { set(off, p.id, true); decide(); }
function report() {
  desk.postMessage({ people: feed.map(d => {
    const p = cleanPerson(d), drawing = p?.extra['1850'].drawing;
    return { id: d.id, penName: String(d.penName), answers: d.answers, blocked: !p, cut: Object.keys(d.answers || {}).filter(y => d.answers[y] && !p?.answers[y]), drawing, key: drawing && drawingKey(d.id, drawing), shown: !!drawing && mayShow(d, drawingKey(d.id, drawing)), off: off.includes(d.id) };
  }) });
}
desk.onmessage = ({ data: m }) => { if (m.hide) set(off, m.hide, m.on); if (m.draw) { set(ok, m.draw, m.on); set(no, m.draw, !m.on); } if (m.hide || m.draw) decide(); else if (m.ask) report(); };   // other walls in this browser also send their people here: never answer those
function sync(all) {
  feed = all;
  const list = all.filter(p => !off.includes(p.id)).map(cleanPerson).filter(Boolean);
  for (const p of list) { const d = p.extra['1850']; if (d.drawing && !mayShow(p, drawingKey(p.id, d.drawing))) d.drawing = undefined; }
  report();
  const ids = new Set(list.map(p => p.id));
  for (const [id, p] of people) if (!ids.has(id)) { const bus = p.ride?.bus || p.board?.bus || p.off; drop(p); p.tag?.remove(); people.delete(id); if (bus) release(bus); }
  for (const d of list) {
    const waved = d.waveAt?.toMillis?.() ?? 0;
    const p = people.get(d.id);
    if (!p) { people.set(d.id, { ...d, waved, ...place(), v: rnd(12, 20), ride: null, wave: 0, wait: false, said: -1e6 }); continue; }
    Object.assign(p, { penName: d.penName, char: d.char, answers: d.answers, extra: d.extra });
    if (waved > p.waved) { p.waved = waved; wave(p); if (SLOTS[slot].room) ding(); }   // one bling per press
  }
}
// "Find me": wave and spotlight at once, and the next bus brings the ticket. A ticket already open stays open.
// p.wait = still needs a bus: during the student works, or when there is no free place for their ticket.
function wave(p) {
  if (!SLOTS[slot].room) { p.wait = true; return; }
  if (p.board) { p.wait = true; return; }   // stepping onto the bus: found as soon as they are aboard
  if (p.gone) { p.wait = true; return; }   // riding: they get off at the next stop and wave there
  const now = performance.now();
  if (!(p.shout > now - GROW)) p.shout = now;   // the moment they are found: they grow for a moment
  p.wave = now + WAVE; p.wait = false;
  if (p.ride?.open) p.ride.until = p.wave = Math.max(p.ride.until, p.wave);
  else if (!p.ride) { p.wait = hasPiece(p); p.waitFrom = now; summon(p); }
}

// Find me, for a bright room: the found person grows to 3x for a moment (whole pixels), drawn on the top layer so no ticket covers them.
const GROW = 4000;
const grow = (p, now) => { const t = now - (p.shout ?? -1e9); return t < 0 || t >= GROW ? 1 : t < 120 || t > GROW - 200 ? 2 : 3; };
const top = $('#shout').getContext('2d');
top.imageSmoothingEnabled = false;
let drawn = false, grown = [];   // grown: people drawn big this frame
function shout() {
  if (drawn) top.clearRect(0, 0, W, H);
  drawn = grown.length > 0;
  for (const [img, x, y, k] of grown) top.drawImage(img, x, y, img.width * k, img.height * k);
  grown = [];
}

const hasPiece = p => Object.values(p.answers || {}).filter(Boolean).length >= 3;   // a ticket needs three answers, so none opens nearly blank
const found = q => q.wait || q.wave > performance.now();

// ---------- tickets: a bus pulls up beside someone, then their ticket opens right next to them ----------
// Person, ticket and bus wear the same colour, and no ticket ever covers an owner or the bus they wait for.
const TW = 356 / Z, TH = 178 / Z, SIZE = .32, GAP = 20, SIGHTS = [{ x: 1711, y: 170, w: 196, h: 116 }];   // ticket in art pixels, how big it is drawn, the length of its pointer, and what tickets would rather not cover: the museum
const FOUND = '#F2C14E', TINTS = ['#B8543F', '#2F7F79', '#4A6FA5', '#8A5580', '#6F7F3A'];   // gold for found people; the rest are old ticket inks
const meet = (a, b, m = 0) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + m) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + m);
const box = (x, y) => ({ x: x - 12 * BIG, y: y - 28 * BIG, w: 24 * BIG, h: 28 * BIG + 4 }), boxOf = p => box(sx(p.x, p.y), sy(p.x, p.y));
const tagOf = p => { const b = boxOf(p), w = p.penName.length * 22 + 30; return { x: b.x + b.w / 2 - w / 2, y: b.y - 50, w, h: 50 }; };   // the name over a found person
const tint = p => (found(p) ? FOUND : p.tint);
// Where a ticket can go: over the owner's head, beside them, or under their feet. null when every place is taken.
function spotFor(p, z, me, ride) {
  const others = [...people.values()].filter(q => q !== p && !q.gone), w = TW * SIZE, h = TH * SIZE, mid = me.x + me.w / 2;
  const keepOff = others.flatMap(q => (q.ride ? [q.ride.spot, q.ride.park, boxOf(q)] : q.board || found(q) ? [boxOf(q)] : [])).concat(others.filter(q => found(q) && !q.ride?.open).map(tagOf)), crowd = others.filter(q => !q.ride).map(boxOf);
  if (keepOff.some(o => meet(me, o, 4) || meet(ride, o))) return null;   // owners stay apart from each other too
  const places = [];
  for (let k = 20; k <= w - 20; k += 10) places.push([mid - k, me.y - GAP - h, 0], [mid - k, me.y + me.h + GAP, 30]);
  for (let k = 20; k <= h - 20; k += 10) places.push([me.x + me.w + GAP, me.y + 24 - k, 15], [me.x - GAP - w, me.y + 24 - k, 15]);
  let best = null;
  for (const [x, y, side] of places) {
    const t = { x, y, w, h };
    if (x < z.x0 + 6 || x + w > z.x1 - 6 || y < z.y0 + 6 || y + h > z.y1 - 6 || meet(t, ride, 6) || keepOff.some(o => meet(t, o, 8))) continue;
    t.cost = side + crowd.reduce((n, o) => n + meet(t, o), 0) * .03 + SIGHTS.reduce((n, o) => n + meet(t, o), 0) * .006 + Math.hypot(x + w / 2 - mid, y + h / 2 - me.y - me.h / 2) * .1;
    if (!best || t.cost < best.cost) best = t;
  }
  return best;
}
// The stop beside someone: which lane, and where the bus stands so it neither hides them nor blocks a junction. null when this is not a good place.
function stopBy(p) {
  const axis = p.go[0] ? 'x' : 'y', u = axis === 'x' ? p.x : p.y, c = axis === 'x' ? p.y : p.x, n = Math.floor(c / P), far = c - n * P > C / 2, dir = (axis === 'x') !== far ? 1 : -1, k = ((u % P) + P) % P;
  const lane = lanes.find(l => l.axis === axis && l.dir === dir && l.n === n), start = Math.floor(u / P) * P + C;
  if (!lane || inRoad(p) || k < C + 4) return null;
  const stop = [u - dir * 36, u + dir * 36].find(s => s > start + 24 && s < start + P - C - 24 && !hidden(...at(lane, s)) && zoneAt(sx(...at(lane, s)), sy(...at(lane, s)) + 12));
  return stop == null ? null : { ...lane, stop };
}
// Sends a bus. False when this is not a good place to stop, or there is no room for the ticket.
function call(p) {
  const me = boxOf(p), z = zoneAt(sx(p.x, p.y), sy(p.x, p.y)), lane = z && stopBy(p);
  if (!lane || !inFull(p.x, p.y)) return false;
  const v = { ...lane, kind: pick(traffic.buses), speed: 60, max: 34, idle: 0, call: true }, { dir, stop } = lane, mine = [...vehicles].filter(o => sameLane(v, o));
  if (mine.some(o => o.call)) return false;   // one called bus per lane, so nobody's bus is stuck behind another
  if (!found(p) && busesIn(mine).length > 1) return false;   // enough buses on this road; someone pressing "find me" never has to wait for that
  const [a, b] = at(v, stop), park = { x: sx(a, b) - 32, y: sy(a, b) - 38, w: 64, h: 54 }, spot = spotFor(p, z, me, park);
  if (!spot) return false;
  let bus = mine.filter(o => traffic.buses.includes(o.kind) && (stop - o.u) * dir > 20 && (stop - o.u) * dir < 260).sort((x, y) => Math.abs(x.u - stop) - Math.abs(y.u - stop))[0];
  if (bus) Object.assign(bus, { call: true, easy: false, stop });
  else {
    v.u = stop - dir * 60;
    for (let i = 0; i < 200 && (inView(v, v.u) || !clear(v)); i++) v.u -= dir * 4;
    vehicles.add(bus = v);
  }
  // the colour whose nearest other wearer is furthest away
  const away = t => Math.min(9999, ...[...people.values()].filter(q => q !== p && (q.ride || q.board) && q.tint === t).map(q => Math.hypot(sx(q.x, q.y) - sx(p.x, p.y), sy(q.x, q.y) - sy(p.x, p.y))));
  p.tint = [...TINTS].sort(() => Math.random() - .5).sort((s, t) => away(t) - away(s))[0]; p.wait = false; p.waitFrom = 0; p.said = performance.now(); bus.owner = p;
  p.ride = { bus, spot, park, from: p.said, until: Infinity, open: false };
  return true;
}
// Every place on the walls where someone can be seen from head to foot with a bus beside them.
function standing() {
  if (stands) return stands;
  stands = [];
  for (let a = -16; a < 26; a++) for (let b = -16; b < 26; b++) for (const go of [[1, 0], [0, 1]]) for (const t of [.3, .5, .7]) {
    const s = { a: a + go[0], b: b + go[1], go, ox: 0, oy: 0, x: line(a) + (line(a + go[0]) - line(a)) * t, y: line(b) + (line(b + go[1]) - line(b)) * t };
    if (zoneAt(sx(s.x, s.y), sy(s.x, s.y) - 46) && walkable(a, b, go) && stopBy(s) && inFull(s.x, s.y)) stands.push(s);
  }
  return stands;
}
const uncovered = p => { const me = boxOf(p); return inFull(p.x, p.y) && me.y > 46 && ![...people.values()].some(q => q !== p && q.ride && meet(me, q.ride.spot)); };
// A found person is always in full view: they stay where they are if that works, or else step out at the nearest place with room for their bus and ticket.
function summon(p) {
  if (p.wait && call(p)) return true;
  const was = { a: p.a, b: p.b, go: p.go, ox: p.ox, oy: p.oy, x: p.x, y: p.y }, near = s => Math.hypot(sx(s.x, s.y) - sx(was.x, was.y), sy(s.x, s.y) - sy(was.x, was.y)), all = [...standing()].sort((s, t) => near(s) - near(t));
  if (p.wait) for (const s of all) { Object.assign(p, s); if (call(p)) return true; }
  Object.assign(p, was);
  if (!uncovered(p)) { const s = all.find(s => uncovered(Object.assign(p, s))); if (!s) Object.assign(p, was); }
  return false;
}
// Tickets open and close one after another, never in step. Found people get a shorter wait.
let moved = 0;
function turn(p) {
  const now = performance.now();
  if (now - moved < (found(p) ? 500 : 1500)) return false;
  moved = now; return true;
}
// A bus drives on once nobody is waiting for it, boarding it or getting off it.
function release(bus) {
  if (![...people.values()].some(q => q.ride?.bus === bus || q.board?.bus === bus || q.off === bus)) { bus.call = bus.easy = false; bus.stop = bus.owner = null; }
}
// The ticket folds up, then its owner gets on the bus.
function drop(p) {
  const r = p.ride; if (!r) return;
  p.ride = null; clearInterval(r.timer);
  if (!r.el) return release(r.bus);
  r.el.classList.remove('in'); setTimeout(() => r.el.remove(), 900);
  if (vehicles.has(r.bus) && Math.abs(r.bus.u - r.bus.stop) < 2) p.board = { bus: r.bus, from: performance.now() + 900 }; else release(r.bus);
}
function board(p, dt, now) {
  const { bus, from } = p.board, [x, y] = at(bus), side = bus.axis === 'x' ? [0, Math.sign(p.y - y) * 9] : [Math.sign(p.x - x) * 9, 0];
  if (now < from) return;
  const dx = x + side[0] - p.x, dy = y + side[1] - p.y, d = Math.hypot(dx, dy), n = Math.min(d, 26 * dt);
  if (d > 1) { p.x += dx / d * n; p.y += dy / d * n; p.go = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]; return; }
  p.board = null; p.gone = now; p.last = bus; p.tint = null; release(bus);
  if (p.wait) wave(p);
}
function back(p, where) { const bus = p.off; Object.assign(p, where); p.gone = p.off = p.last = null; if (bus) release(bus); }
// Riders get off at a later stop: from their own bus, or from another one when theirs has left the walls.
// Nobody appears out of nowhere: they always step off a bus. A rider who waited long, or pressed "find me", takes the nearest free bus stop.
function ashore(p, now) {
  if (p.off) {
    const v = p.off;
    if (vehicles.has(v) && Math.abs(v.u - v.stop) < 1.5) {
      const k = kerb(v, v.stop);
      if (k) { back(p, k); if (p.wait) wave(p); return; }
      p.off = null; release(v);   // no pavement there after all: ride on to another stop
    } else if (vehicles.has(v)) return;
    else p.off = null;
  }
  if (now - p.gone < 3000) return;
  const free = [...vehicles].filter(v => !v.call && traffic.buses.includes(v.kind)), soon = p.wait || now - p.gone > 25000, own = !soon && free.includes(p.last);
  for (const v of own ? [p.last] : soon || !vehicles.has(p.last) ? free : []) for (let d = own ? 130 : 40; d < 400; d += 8) {
    const u = v.u + v.dir * d, k = ((u % P) + P) % P;
    if (k < C + 28 || k > P - 28 || !kerb(v, u)) continue;
    v.call = v.easy = true; v.stop = u; p.off = v; return;
  }
  if (own) p.last = null;   // no more stops on this road
}
// The pavement beside a bus at u, or null when people cannot see or use it.
function kerb(v, u) {
  const n = v.n * 2 + ((v.axis === 'x') === (v.dir > 0) ? 0 : 1), m = Math.floor(u / P) * 2 + 1, s = Math.random() < .5 ? 1 : -1, to = s > 0 ? m + 1 : m, x = v.axis === 'x';
  const [a, b] = x ? [u, line(n)] : [line(n), u];
  if (!(x ? walkable(m, n, [1, 0]) : walkable(n, m, [0, 1])) || !zoneAt(sx(a, b), sy(a, b)) || hidden(a, b)) return null;
  return { x: a, y: b, ox: 0, oy: 0, go: x ? [s, 0] : [0, s], a: x ? to : n, b: x ? n : to };
}
// Tiket Sehala on its side, with every part of the phone ticket: punched holes, flavour stain, serial number and their own drawing as the stamp.
function unfold(p) {
  const r = p.ride, { spot } = r, el = document.createElement('div'), typed = [], a = p.answers, extra = p.extra || {};
  r.open = true; el.className = 'ticket'; el.dataset.who = p.penName; el.style.setProperty('--c', tint(p));
  Object.assign(el.style, { left: Math.round(spot.x) * Z / SIZE + 'px', top: Math.round(spot.y) * Z / SIZE + 'px', zoom: SIZE });   // whole wall pixels: lines and letters land on the pixel grid
  // it comes out of their hand and goes back there
  el.style.setProperty('--dx', (sx(p.x, p.y) - spot.x) * Z / SIZE + 'px'); el.style.setProperty('--dy', (sy(p.x, p.y) - 14 * BIG - spot.y) * Z / SIZE + 'px');
  const make = (tag, cls, text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text });
  const stub = make('section', 'stub'), one = make('section', 'fold one'), two = make('section', 'fold two');
  stub.append(...STATIONS.map(s => make('span', '', s.year)));
  const write = (to, label, text, cls = '') => {
    if (!text) return;
    const l = make('p', cls), on = make('span', 'on'), rest = make('span', 'off', text);
    if (label) l.append(make('small', '', label));
    l.append(on, rest); to.append(l); typed.push({ n: l, on, off: rest, c: [...text] });
  };
  const street = (a['1900'] || '').replace(/^\S+/, w => w[0] + w.slice(1).toLowerCase());
  one.append(make('h2', '', 'BAS GRAFITI HATI'));
  write(one, 'KE · ', street, 'to');
  write(one, 'Bawa ', a['1850'] && endDot(a['1850']));
  write(one, 'Bunyi malam ini: ', a['2026'] && endDot(a['2026']));
  write(one, 'Aku masih menunggu ', a['2010'] && waitingFor(a['2010']));
  write(one, '', a['1994'] && endDot(a['1994']));
  const taste = extra['2010']?.choice, tones = Object.hasOwn(STAIN, taste) ? STAIN[taste] : [];
  if (tones.length) one.style.background = `url(${stainFor(p.id + taste, taste, p.penName || p.id)}) 0 0 / 100% 100% no-repeat, #F1D3C2`;
  const stamp = make('div', 'stamp'), pic = extra['1850']?.drawing;
  stamp.append(make('em', '', a['1850'] || ''), make('small', '', '1850'));
  if (pic) strokes(pic).then(s => {
    if (!s) return;
    const z = Math.min(56 / s.w, 44 / s.h), k = Object.assign(document.createElement('canvas'), { width: Math.ceil(s.w * z * 2), height: Math.ceil(s.h * z * 2) });
    k.getContext('2d').drawImage(s.k, s.x, s.y, s.w, s.h, 0, 0, k.width, k.height);
    k.style.width = k.width / 2 + 'px'; stamp.firstChild.replaceWith(k);
  }).catch(er => console.warn('No stamp picture', er));
  two.append(make('b', '', serial(p.penName, street)), make('h2', '', 'SEHALA'), stamp, make('small', 'holder', 'PEMEGANG'));
  write(two, '', p.penName, 'by');
  el.append(stub, one, two); $('#over').append(el);
  el.ondblclick = () => hide(p);
  for (const [box, f, from] of [[one, one, 30], [two.lastChild, two.lastChild, 29]]) for (let px = from; px > 6 && (box.scrollHeight > box.clientHeight + 1 || box.scrollWidth > box.clientWidth); px--) f.style.fontSize = px + 'px';   // long answers shrink to fit
  el.offsetWidth; el.classList.add('in');   // reading the size first makes the browser play the move
  const t0 = performance.now() + 1350, end = t0 + typed.reduce((n, l) => n + l.c.length, 0) * CHAR + 250;
  r.el = el; r.landed = t0 - 650; r.until = end + READ + rnd(0, 4000);
  if (found(p)) p.wave = r.until;
  r.timer = setInterval(() => {
    const now = performance.now(); let n = Math.floor((now - t0) / CHAR);
    for (const l of typed) {
      const k = Math.max(0, Math.min(n, l.c.length));
      l.n.classList.toggle('now', n >= 0 && n < l.c.length);
      if (l.k !== k) { l.k = k; l.on.textContent = l.c.slice(0, k).join(''); l.off.textContent = l.c.slice(k).join(''); }
      n -= l.c.length;
    }
    if (now > end) stamp.classList.add('down');   // the stamp comes last
    el.style.setProperty('--c', tint(p));
    if (now > r.until && turn(p)) drop(p);
  }, CHAR);
}
// Every second: found people first, then one more random person wherever a surface has room, whoever spoke longest ago.
setInterval(() => {
  if (performance.now() - last > 1000) return;   // the picture is paused (hidden tab, busy computer): no bus could drive away, so call none
  if (!SLOTS[slot].room) return;
  const now = performance.now(), all = [...people.values()].filter(p => !p.gone && !p.board);
  for (const p of all) {
    if (p.ride && !p.ride.open && now - p.ride.from > LATE) { if (found(p)) { p.wait = true; p.waitFrom = now; } drop(p); }
    if (!p.wait) continue;
    if (!hasPiece(p)) { p.wait = false; wave(p); continue; }
    p.waitFrom ||= now; p.wave = now + WAVE;
    if (p.ride || summon(p)) continue;
    // no room: close someone else's ticket early
    if (now - p.waitFrom > 2000) { const q = all.find(q => q.ride?.open && !found(q) && q.ride.until > now); if (q) { q.ride.until = 0; p.waitFrom = now; } }
  }
  for (const z of ZONES) {
    const here = all.filter(p => zoneAt(sx(p.x, p.y), sy(p.x, p.y)) === z);
    if (here.some(p => p.wait) || here.filter(p => p.ride).length >= z.slots || Math.random() < .4) continue;
    here.filter(p => !p.ride && hasPiece(p) && now - p.said > 25000).sort((a, b) => a.said - b.said).some(p => call(p));
  }
}, 1000);

// The picture of a person at this moment. Shadows use it without the coloured edge.
function poseOf(p, now, edge) {
  const hi = p.wave > now, [i, j] = p.go, still = p.ride || (p.board && now < p.board.from), view = hi || still ? 'S' : i > 0 ? 'SE' : i < 0 ? 'NW' : j > 0 ? 'SW' : 'NE';
  const s = sprite(p.char, view, still || hi ? (hi || (p.ride && (now - p.ride.from) % 5000 < 3000) ? 'wave' : 'idle') : p.held ? 'idle' : 'walk', edge && (hi || p.ride || p.board) ? tint(p) : null);
  return s.frames[Math.floor(now / 1000 * s.fps) % s.frames.length];
}
// Everyone's name under their feet, when they can be seen. Names that would lie on each other move apart.
const names = new Map(), shower = rainfall(W, H, 520, 620);
function nameOf(text) {
  if (!names.has(text)) {
    if (names.size > 300) names.clear();
    const k = document.createElement('canvas'), c = k.getContext('2d'), font = '16px Silkscreen, monospace'; c.font = font;
    k.width = Math.ceil(c.measureText(text).width) + 10; k.height = 20; c.font = font; c.textBaseline = 'middle';
    c.lineWidth = 6; c.lineJoin = 'round'; c.strokeStyle = '#1A1020'; c.strokeText(text, 5, 10); c.fillStyle = '#FBF3E0'; c.fillText(text, 5, 10); names.set(text, k);   // the same dark edge as the people
  }
  return names.get(text);
}
function showNames(all, now) {
  const put = [];
  for (const p of [...all].sort((a, b) => a.x + a.y - b.x - b.y)) {
    if (!(now < p.look)) { p.look = now + 250; p.seen = !hidden(p.x, p.y); }
    if (p.tag || (!p.seen && !p.ride)) continue;
    const k = nameOf(p.penName), a = sx(p.x, p.y), z = WALLS.find(([l, r]) => a >= l && a < r) || WALLS[1], x = Math.round(Math.max(z[0] + 2, Math.min(a - k.width / 2, z[1] - k.width - 2))), y = sy(p.x, p.y) + 3;
    let low = 0; for (const o of put) if (x < o.x + o.w && x + k.width > o.x && y + low < o.y + 20 && y + low + 20 > o.y) low = o.y + 20 - y;
    p.low = (p.low ?? low) + (low - (p.low ?? low)) * .25;
    const at = Math.min(H - 20, Math.round(y + p.low)); put.push({ x, y: y + low, w: k.width }); ctx.drawImage(k, x, at);
  }
}
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  if (now - last < 12) return;   // 60 frames a second at most
  const dt = Math.min(now - last, 250) / 1000; last = now;
  if (!SLOTS[slot].room) return;
  const t0 = performance.now(); tele.n++;
  if (vehicles.size < CARS && Math.random() < 1.6 * dt) addTraffic();
  for (const v of vehicles) drive(v, dt);
  for (const p of people.values()) if (p.board) board(p, dt, now); else if (p.gone) ashore(p, now);
  const all = [...people.values()].filter(p => !p.gone);
  for (const p of all) {
    if (p.board) continue;
    if (!p.ride) { if (!found(p)) walk(p, dt); }   // found people stand still and wave
    else if (!p.ride.open && Math.abs(p.ride.bus.u - p.ride.bus.stop) < 1.5 && turn(p)) unfold(p);   // only once their own bus is there
    if (p.ride && !p.ride.open && found(p)) p.wave = Math.max(p.wave, now + 2000);
  }
  sun.step(); const light = lightNow(), { lamps, rain, wet } = light;
  const put = (img, x, y, ax, ay) => ctx.drawImage(img, Math.round(sx(x, y) - ax), Math.round(sy(x, y) - ay));
  const person = p => {
    const img = poseOf(p, now, true), k = grow(p, now);
    if (k === 1) return put(img, p.x, p.y, 12 * BIG, 27 * BIG);
    grown.push([img, Math.round(sx(p.x, p.y) - 12 * BIG * k), Math.round(sy(p.x, p.y) - 27 * BIG * k), k]);   // drawn by shout(), over the tickets
  };
  const vehicle = v => {
    const moto = traffic.motos.includes(v.kind);
    if (moto && v.rider === undefined) v.rider = Math.random() < .8 && cityChar ? { ...cityChar(), hairStyle: 'helmet', hat: pick(['#FBFAF6', '#D93A2F', '#E0B23C', '#16161D', '#3F7CC4']) } : null;   // most bikes carry a made-up city character in a helmet, no name, no ticket
    const a = (v.rider ? v.kind.bare : v.kind).views[v.axis + v.dir], [x, y] = at(v);
    if (lamps > .02) { ctx.globalAlpha = lamps; put(a.night, x, y, a.ax, a.ay); ctx.globalAlpha = 1; }
    if (v.owner) put(rim(a.src, tint(v.owner) || FOUND), x, y, a.ax + 4, a.ay + 4);
    put(v.owner || v.kind === traffic.durian ? a.src : a.img, x, y, a.ax, a.ay);   // a bus someone waits for keeps its full colour
    if (v.rider) {   // seated on the bike, at the characters' own pixel size (half the walkers' size)
      const s = sprite(v.rider, { x1: 'SE', 'x-1': 'NW', y1: 'SW', 'y-1': 'NE' }[v.axis + v.dir], 'ride').frames[0];
      const [rx, ry] = v.axis === 'x' ? [x - 3 * v.dir, y] : [x, y - 3 * v.dir];   // on the seat, behind the leg shield
      ctx.drawImage(s, Math.round(sx(rx, ry)) - 12, Math.round(sy(rx, ry)) - 32, s.width / BIG, s.height / BIG);
    }
  };
  const items = [
    ...town.props.map(o => ({ d: depth(o.x, o.y), k: o.x + o.y, f: () => { put(o.img, o.x, o.y, o.ax, o.ay); if (o.night && lamps > .02) { ctx.globalAlpha = lamps; put(o.night, o.x, o.y, o.ax, o.ay); ctx.globalAlpha = 1; } } })),
    ...cats.map(o => ({ d: depth(o.x, o.y), k: o.x + o.y + .5, f: () => o.draw(ctx, now) })),
    ...all.map(p => ({ d: depth(p.x, p.y), k: p.x + p.y, f: () => person(p) })),
    ...[...vehicles].map(v => { const [x, y] = at(v), h = v.kind.len / 2; return { d: v.axis === 'x' ? depth(x - h, y) : depth(x, y - h), k: x + y, f: () => vehicle(v) }; })
  ].sort((a, b) => a.d - b.d || a.k - b.k);
  // the street, then the shadows of everything that moves
  ctx.drawImage(base, 0, 0);
  const moving = new Path2D();
  for (const v of vehicles) { const [x, y] = at(v), a = v.kind.len / 2, b = 7, [p, q] = v.axis === 'x' ? [a, b] : [b, a]; castOf(moving, [[-p, -q], [p, -q], [p, q], [-p, q]].map(([u, w]) => [sx(x + u, y + w), sy(x + u, y + w)]), 0, v.kind.len > 30 ? 20 : 11, light.cast); }
  ctx.fillStyle = `rgba(22,25,48,${.36 * light.dark})`; ctx.fill(moving);
  if (wet) {   // people upside down on the wet street
    ctx.globalAlpha = wet * .3;
    for (const p of all) { const s = poseOf(p, now); ctx.save(); ctx.translate(Math.round(sx(p.x, p.y)) - 12 * BIG, Math.round(sy(p.x, p.y)) - 2); ctx.scale(1, -1); ctx.drawImage(s, 0, -26 * BIG); ctx.restore(); }
    ctx.globalAlpha = 1;
  }
  if (rain) shower.ground(ctx, rain, dt);

  ctx.globalAlpha = .3 * light.dark;
  for (const p of all) { const s = poseOf(p, now); castImage(ctx, s, Math.round(sx(p.x, p.y)), Math.round(sy(p.x, p.y)) - 2, 12 * BIG, 26 * BIG, light.cast, .7); }
  ctx.globalAlpha = 1;
  let i = 0;
  for (const b of town.blocks) { while (i < items.length && items[i].d <= b.d) items[i++].f(); ctx.drawImage(b.img, b.x, b.y); }
  while (i < items.length) items[i++].f();
  ctx.drawImage(town.rail, 0, 0);
  const T = town.train, run = now / 1000 * 70 % ((T.to - T.from + T.len) * 2.5);   // a train, then a quiet track
  ctx.drawImage(T.img, ...T.at(T.from - T.len + run));
  ctx.drawImage(town.canopy, 0, 0);
  if (rain) shower.air(ctx, rain, dt);
  // found people and everyone with a ticket are drawn over the city; a spotlight falls on the found ones
  const lit = all.filter(p => p.wave > now || p.ride || p.board).sort((a, b) => a.x + a.y - b.x - b.y);
  for (const p of lit) if (p.wave > now) {
    const a = Math.round(sx(p.x, p.y)), b = Math.round(sy(p.x, p.y)), top = Math.max(0, b - 80 * BIG);
    for (let y = top; y < b + 7; y++) { const w = y < b ? 6 * BIG + Math.floor((y - top) / 7) : 14 + 6 * BIG - (y - b) * 3; ctx.fillStyle = 'rgba(255,236,190,.34)'; ctx.fillRect(a - w, y, w * 2, 1); }
  }
  lit.forEach(person);
  showNames(all, now);
  // the pointer: a solid arrow from the ticket to its owner
  for (const p of all) if (p.ride?.open && now > p.ride.landed && now < p.ride.until) {
    const s = p.ride.spot, me = boxOf(p), x = me.x + me.w / 2, y = me.y + 24;
    ctx.fillStyle = tint(p);
    for (let i = 0; i < GAP; i += 2) {
      const w = Math.round((GAP + 4 - i) * .7);
      if (s.y + s.h <= me.y) ctx.fillRect(Math.round(x) - w, Math.round(s.y + s.h) + i, w * 2, 2);
      else if (s.y >= me.y + me.h) ctx.fillRect(Math.round(x) - w, Math.round(s.y) - i - 2, w * 2, 2);
      else if (s.x >= me.x + me.w) ctx.fillRect(Math.round(s.x) - i - 2, Math.round(y) - w, 2, w * 2);
      else ctx.fillRect(Math.round(s.x + s.w) + i, Math.round(y) - w, 2, w * 2);
    }
  }
  for (const p of all) {
    const show = p.wave > now && !p.ride?.open;
    if (show && !p.tag) { p.tag = Object.assign(document.createElement('div'), { className: 'tag', textContent: p.penName }); $('#over').append(p.tag); }
    if (show) { p.tag.style.left = Math.max(70, Math.min(sx(p.x, p.y) * Z, 2009)) + 'px'; p.tag.style.top = Math.max(2, (sy(p.x, p.y) - 27 * BIG * grow(p, now)) * Z - 28) + 'px'; } else if (p.tag) { p.tag.remove(); p.tag = null; }
  }
  shout();
  tele.ms += performance.now() - t0;
}
requestAnimationFrame(frame);
play(0, params.has('tahan'));

// ---------- data ----------
let fill, fake;
// Made-up people: the whole crowd on the demo link, and fillers on the real walls until real people take their places.
const DEMO = params.has('demo') || mode() === 'local';
let cityChar = null;   // a random made-up look, for motorbike riders
{
  const names = ['Anak Tangga', 'kucingoren', 'merpati', 'Mak_Su', 'kopioren', 'busakhir', 'surat.lama', 'hujanpetang', 'radiosenyap', 'lampukuning', 'gitarjauh', 'nanasmalam', 'menaralama', 'telefonbiru', 'kopilaju', 'bas13', 'rindu_kecil', 'payungmerah', 'tiketsehala', 'abangsayur'];
  const A = {
    '1900': ['Jalan Lampu Dapur', 'Lorong Pagi Raya', 'Jalan Rindu', 'Lorong Kedai Mak', 'Jalan Balik Lambat'], '1850': ['kunci rumah', 'periuk nenek', 'gambar ayah', 'lampu suluh', 'buku lama'],
    '1994': ['Kalau sesat, telefon Mak', 'Jangan pulang sebelum namamu dipanggil', 'Gitar ini saja yang tahu jalan', 'Esok kita cuba lagi'], '2010': ['bas yang lalu depan rumah lama', 'kawan yang janji datang', 'loceng terakhir', 'hujan berhenti'], '2026': ['Brek bas', 'Hon teksi', 'Azan dari jauh', 'Kipas siling']
  };
  const look = { hairStyle: ['short', 'fringe', 'long', 'bun', 'curly', 'hijab', 'hijab2', 'cap', 'songkok', 'bucket'], topType: ['tee', 'long', 'kemeja', 'jacket', 'hoodie', 'kurung', 'baju'], bottomType: ['pants', 'shorts', 'skirt', 'kain'], shoes: ['sneakers', 'sandals', 'dark'], acc: ['none', 'glasses', 'earphones', 'tote', 'sling'], hair: ['#2a1a14', '#5a3220', '#8a5a2a', '#3a2a6e'], hijab: ['#8a6e5a', '#d9a5a0', '#9aa88a', '#efe6d6'], hat: ['#1D4FB8', '#FFE14A', '#c9b48a'], skin: ['#f3cfa8', '#e0a878', '#c98a5a', '#8a5a3a'], top: ['#FBFAF6', '#FF2E6E', '#FFE14A', '#2c8a4b', '#1D4FB8', '#f3a6c0'], bottom: ['#3b5bb5', '#16161D', '#c9b48a', '#8a1c2b'] };
  // made-up stamps, one for each thing they bring (A['1850'], same order): key, pot, father's photo, torch, book
  const sketches = ['M90 110a35 35 0 1 1 0 1M125 110L240 112M215 111L214 145M240 112L241 140', 'M78 92Q74 178 112 184Q152 190 190 183Q226 176 221 92M66 92Q150 84 234 91M78 108Q50 106 54 126Q58 140 80 136M221 108Q250 106 246 126Q242 140 220 136M100 78Q150 50 200 78M150 62L150 48', 'M78 34L224 30L228 192L74 190ZM92 48L210 45L213 177L89 176ZM124 94a27 28 0 1 1 0 1M100 176Q108 132 151 131Q196 132 202 176M140 92L141 94M162 92L163 94M142 108Q152 115 162 107', 'M60 92L160 90L161 128L61 130ZM160 90L196 70L198 150L161 128M196 70Q206 110 198 150M96 91L96 80L118 79L118 90M218 84L250 70M222 110L258 110M218 136L250 150', 'M150 60Q110 40 58 52L60 172Q112 160 150 180Q190 160 242 172L244 52Q190 40 150 60ZM150 60L150 180M76 80Q108 74 134 84M77 104Q108 98 134 108M166 84Q196 74 226 80M166 108Q196 98 226 104'].map(d => {
    const k = Object.assign(document.createElement('canvas'), { width: 300, height: 220 }), c = k.getContext('2d');
    c.fillStyle = '#fff'; c.fillRect(0, 0, 300, 220); c.lineWidth = 9; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); return k.toDataURL();
  });
  const some = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, pick(v)]));
  cityChar = () => some(look);
  const crowd = Array.from({ length: DEMO ? +params.get('demo') || (params.has('kering') ? 20 : 60) : FILL }, (_, i) => names[i % names.length] + (i < names.length ? '' : Math.floor(i / names.length) + 1));
  fake = crowd.map(n => { const answers = some(A), drawing = sketches[A['1850'].indexOf(answers['1850'])]; return { id: n, penName: n, char: some(look), answers, extra: { '1850': { drawing }, '2010': { choice: pick(Object.keys(STAIN)) } } }; });
  fill = list => [...list, ...fake.slice(0, Math.max(0, FILL - list.length))];
  if (DEMO) sync(fake);
}
if (DEMO) {
  // Real entries from a test session join the made-up crowd, so phones can be tried on the demo link (?demo&sesi=…, default cuba).
  if (mode() !== 'local') {
    const again = er => { console.error('Room feed stopped', er); setTimeout(join, 20000); return () => {}; };
    const join = () => watchRoom(params.get('sesi') || 'cuba', MAX, list => sync([...list, ...fake]), again).catch(again);
    join();
  }
} else {
  // Shows one session at a time. A feed that stops (no signal, database refused) is opened again.
  // Always the newest MAX people, topped up to FILL with made-up people. Nothing leaves at midnight: earlier people stay until newcomers take their places.
  let showing = null, stop = Promise.resolve(() => {}), held, last = [];
  const show = () => sync(fill(last));
  const follow = sesi => {
    if (sesi === showing) return;
    showing = sesi; stop.then(f => f()); last = []; show();
    const again = er => { console.error('Room feed stopped', er); setTimeout(() => { if (showing === sesi) { showing = null; follow(sesi); } }, 20000); return () => {}; };
    stop = watchRoom(sesi, MAX, list => { if (showing === sesi) { last = list; show(); } }, again).catch(again);
  };
  if (params.get('sesi')) follow(params.get('sesi'));
  else {
    const board = () => watchWall(d => {
      follow(d.session || '');
      if (d.slot !== held) { held = d.slot; if (SLOTS[held]) play(held, true); else play(slot); }
    }, lost).catch(lost);
    const lost = er => { console.error('Control board not reachable', er); if (showing === null) follow(''); setTimeout(board, 20000); };
    board();
  }
}

// ---------- report to control.html ----------
// Every 30 s this screen tells the database how it runs, with a small picture. Not from a copy inside the control board.
const tele = { n: 0, ms: 0, errors: 0, error: '', since: Date.now() };
addEventListener('error', e => { tele.errors++; tele.error = String(e.message || e.error).slice(0, 280); });
addEventListener('unhandledrejection', e => { tele.errors++; tele.error = String(e.reason?.message || e.reason).slice(0, 280); });
if (mode() !== 'local' && window.top === window) {
  const id = localStorage.getItem('gh.screen') || Math.random().toString(36).slice(2, 12).padEnd(10, '0');
  localStorage.setItem('gh.screen', id);
  const pic = () => {
    const k = Object.assign(document.createElement('canvas'), { width: 960, height: 425 }), c = k.getContext('2d'), f = 960 / 3840;
    c.fillStyle = '#000'; c.fillRect(0, 0, 960, 425);
    c.drawImage($('#city'), 0, 0, 960, 558 * f);
    if ($('#check')) { c.drawImage($('#check'), 0, 0, 960, 425); return k.toDataURL('image/jpeg', .8); }   // the test pattern is what the projectors show
    const st = $('#stage').getBoundingClientRect(), g = 960 / st.width;   // tickets and name tags are page elements: drawn as boxes with the name
    for (const e of document.querySelectorAll('#over .ticket, #over .tag')) {
      const r = e.getBoundingClientRect(); if (!r.width) continue;
      const x = (r.x - st.x) * g, y = (r.y - st.y) * g, tag = e.classList.contains('tag');
      c.fillStyle = tag ? '#F2C14E' : '#F3E6D2'; c.fillRect(x, y, r.width * g, r.height * g);
      c.fillStyle = '#5A1E2A'; c.font = '600 11px system-ui, sans-serif'; c.fillText(String(tag ? e.textContent : e.dataset.who || '').slice(0, 18), x + 3, y + 12, r.width * g - 6);
    }
    return k.toDataURL('image/jpeg', .6);
  };
  // Which computer this is, so the control room can tell the DAG PC (OBS on Windows) from laptops. No address or place.
  const ua = navigator.userAgent, os = /Windows/.test(ua) ? 'Windows' : /iPhone|iPad/.test(ua) ? 'iPhone / iPad' : /Mac OS X/.test(ua) ? 'Mac' : /Android/.test(ua) ? 'Android' : /Linux/.test(ua) ? 'Linux' : 'unknown system';
  const app = window.obsstudio ? `OBS browser source ${window.obsstudio.pluginVersion || ''}`.trim() : /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'a browser';
  const device = `${app} on ${os} · screen ${screen.width} × ${screen.height}`.slice(0, 150);
  let at = performance.now();
  const send = () => {
    const real = Math.min(innerWidth / 3840, innerHeight / 1700) * devicePixelRatio, secs = (performance.now() - at) / 1000; at = performance.now();
    const data = { since: tele.since, session: (params.has('demo') ? params.get('sesi') || 'cuba' : params.get('sesi')) || '', demo: params.has('demo'), people: people.size,
      tickets: document.querySelectorAll('#over .ticket').length, fps: Math.round(tele.n / secs), ms: tele.n ? Math.round(tele.ms / tele.n * 10) / 10 : 0,
      w: Math.round(innerWidth * devicePixelRatio), h: Math.round(innerHeight * devicePixelRatio), scale: Math.round(real * 1000) / 1000, sharp: Math.round(innerWidth * devicePixelRatio) === 3840 && Math.round(innerHeight * devicePixelRatio) === 1700,
      errors: tele.errors, error: tele.error, day: Math.round(lightNow().day * 1000) / 1000, pic: pic(), device,
      open: [...document.querySelectorAll('#over .ticket')].map(e => String(e.dataset.who || '').slice(0, 40)).slice(0, 30) };
    tele.n = tele.ms = 0;
    beat(id, data).catch(er => console.warn('report to control board', er));
  };
  setInterval(() => { if (!document.hidden) send(); }, 30000);   // about 1,300 database writes per screen in a 11-hour day (free limit 20,000)
  // Buttons on control.html: { cmd: { to: screen id or 'all', what: 'reload' | 'look' } }. Only a new command counts, not the one already there.
  let seen;
  watchWall(d => {
    const now = JSON.stringify(d.cmd ?? null);
    if (seen === undefined || now === seen) { seen = now; return; }
    seen = now;
    if (d.cmd?.to !== 'all' && d.cmd?.to !== id) return;
    if (d.cmd.what === 'reload') location.reload(); else { if (d.cmd.what === 'test') toggleCheck(); send(); }
  }, er => console.warn('control room commands', er)).catch(er => console.warn('control room commands', er));
}
