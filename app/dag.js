// DAG room screen. Opens on the room laptop, full screen.
//   dag.html             the DAG laptop: follows control.html (session and work); newest 20 people until it is set
//   dag.html?sesi=sab-1  always that session        &tahan   stay on Grafiti Hati, no loop (for testing)
//   dag.html?demo        20 made-up people, nothing read from the database
// Keys: 1 to 5 hold that slot (1 = Grafiti Hati), 0 goes back to the loop, F finds a random person (to test).
// Double-click a ticket to take that person off this wall; U brings the last one back.
// Drawings stay off the wall until staff approve them: on control.html (any device) or check.html (this computer only).
import { watchRoom, watchWall, mode } from './db.js';
import { SLOTS } from './slots.js';
import { STATIONS, endDot, waitingFor } from './stations.js';
import { STAIN, serial, strokes } from './ticket.js';
import { cleanPerson, drawingKey } from './checks.js';
import { startFloor } from './floor.js';
import { Z, W, H, WALLS, P, S, R, C, sx, sy, buildCity, buildTraffic } from './city.js';

// ---------- the loop ----------
const CARS = 55, MAX = 20, CHAR = 45, READ = 8000, WAVE = 10000, LATE = 12000;   // people in the city; ms per written letter; ms a ticket stays once written; ms a "find me" lasts at least; ms before a ticket opens without its bus

const $ = s => document.querySelector(s);
const params = new URLSearchParams(location.search);
const rnd = (a, b) => a + Math.random() * (b - a);
const fit = () => { $('#stage').style.transform = `scale(${Math.min(innerWidth / 2079, innerHeight / 920)})`; };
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
  if (!hold) slotTimer = setTimeout(() => play((i + 1) % SLOTS.length), s.seconds * 1000);
}
addEventListener('keydown', e => {
  if (e.key === '0') play(slot);
  else if (SLOTS[e.key - 1]) play(e.key - 1, true);
  else if (e.key === 'u') { off.pop(); decide(); }
  else if (e.key === 'f' && people.size) wave([...people.values()][Math.floor(rnd(0, people.size))]);
});

// ---------- the city ----------
const ctx = $('#city').getContext('2d');
let town = buildCity();
document.fonts.load('8px Silkscreen').then(() => { town = buildCity(); covers.clear(); edges.clear(); });   // again once the sign font is in
const traffic = buildTraffic();
// Everything happens on the three walls. The floor only has the streets carrying on (floor.js). slots: how many random tickets may be open on a wall at once.
const ZONES = WALLS.map(([x0, x1], i) => ({ x0, x1, y0: 0, y1: H, slots: [3, 5, 4][i] }));
const zoneAt = (a, b) => ZONES.find(z => a >= z.x0 + 12 && a <= z.x1 - 12 && b >= z.y0 + 29 && b <= z.y1 - 3);
const depth = (x, y) => Math.floor(x / P) + Math.floor(y / P);
// Is this spot on the street hidden behind a building?
const covers = new Map();
function hidden(x, y) {
  const a = Math.round(sx(x, y)), b = Math.round(sy(x, y)), d = depth(x, y);
  if (!covers.has(town.cover)) covers.set(town.cover, town.cover.getContext('2d').getImageData(0, 0, W, H).data);
  if ([3, 20].some(up => b - up >= 0 && b - up < H && a >= 0 && a < W && covers.get(town.cover)[((b - up) * W + a) * 4 + 3] > 0)) return true;
  return town.blocks.some(k => {
    if (k.d < d || a < k.x || a >= k.x + k.img.width) return false;
    if (!covers.has(k)) covers.set(k, k.img.getContext('2d').getImageData(0, 0, k.img.width, k.img.height).data);
    return [3, 20].some(up => { const v = b - up - k.y; return v >= 0 && v < k.img.height && covers.get(k)[(v * k.img.width + a - k.x) * 4 + 3] > 0; });
  });
}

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
const kinds = () => (Math.random() < .5 ? pick(traffic.buses) : pick(traffic.cars));
const sameLane = (v, o) => o !== v && o.axis === v.axis && o.dir === v.dir && o.n === v.n;
const clear = v => ![...vehicles].some(o => sameLane(v, o) && Math.abs(o.u - v.u) < (o.kind.len + v.kind.len) / 2 + 8);
function addTraffic(anywhere) {
  const l = pick(lanes), v = { ...l, kind: kinds(), speed: 0, max: rnd(26, 38), idle: 0 };
  v.u = anywhere ? rnd(l.from, l.to) : l.dir > 0 ? l.from : l.to;
  if (((v.u % P) + P) % P < C + 24 && anywhere) return;
  if (clear(v)) vehicles.add(v);
}
for (let i = 0; i < 220 && vehicles.size < CARS; i++) addTraffic(true);

function drive(v, dt) {
  const q = v.u * v.dir, half = v.kind.len / 2, nose = q + half;
  let limit = v.stop != null ? v.stop * v.dir : Infinity, room = Infinity, slow = false;
  for (const o of vehicles) if (sameLane(v, o) && o.u * o.dir > q) { const r = o.u * o.dir - o.kind.len / 2; if (r < room) { room = r; slow = o.speed < 6; } }
  limit = Math.min(limit, room - half - 7);
  // the next junction: [kP, kP + C] along this road
  const e = v.dir > 0 ? Math.ceil((nose - .5) / P) * P : Math.ceil((nose - .5 + C) / P) * P - C;
  if (e - nose < 30) {
    const k = v.dir > 0 ? e / P : -(e + C) / P, road = v.n * P;
    if (v.idle > 6) v.pushTo = e;   // stuck too long: go through this junction anyway, so a jam always clears
    const push = v.pushTo === e, crossing = !push && [...vehicles].some(o => o.axis !== v.axis && o.n === k && o.u + o.kind.len / 2 > road && o.u - o.kind.len / 2 < road + C);
    const walker = [...people.values()].some(p => { if (p.held || p.gone) return false; const [a, b] = v.axis === 'x' ? [p.x, p.y] : [p.y, p.x]; return a > k * P - 2 && a < k * P + C + 2 && b > road + S - 2 && b < road + S + R + 2; });
    if (crossing || walker || (!push && slow && room < e + C + v.kind.len + 4)) limit = Math.min(limit, e - half - 1);
  }
  const left = Math.max(0, limit - q), top = Math.min(v.call && !v.easy ? 85 : v.max, left * 2.2 + (left > .5 ? 5 : 0));
  v.speed = Math.min(top, v.speed + 50 * dt);
  v.u += Math.min(left, v.speed * dt) * v.dir;
  v.idle = v.speed < 1 && !v.call ? v.idle + dt : 0;
  if (v.dir > 0 ? v.u > v.to : v.u < v.from) vehicles.delete(v);
}

// ---------- people ----------
const people = new Map(), sprites = new Map(), edges = new Map();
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
      const c = Object.assign(document.createElement('canvas'), { width: 24, height: 29 }), g = c.getContext('2d');
      if (glow) { g.fillStyle = '#FFE14A'; for (const p of f) g.fillRect(p.x, p.y, 5, 5); }
      for (const p of f) { g.fillStyle = p.f; g.fillRect(p.x + 2, p.y + 2, 1, 1); }
      return c;
    }) });
  }
  return sprites.get(key);
}
// Staff decisions made beside this wall: people taken off, drawings that may be shown, drawings taken off again.
// control.html makes the same decisions for every screen, in the database (`hidden`, `drawOk`).
const kept = k => JSON.parse(localStorage.getItem(k) || '[]');
const off = kept('gh.off'), ok = kept('gh.ok'), no = kept('gh.no');
const mayShow = (p, key) => !no.includes(key) && (ok.includes(key) || p.drawOk === key);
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
    if (waved > p.waved) { p.waved = waved; wave(p); }
  }
}
// "Find me": wave and spotlight at once, and the next bus brings the ticket. A ticket already open stays open.
// p.wait = still needs a bus: during the student works, in the middle of a road, or when another found person's ticket is in the way.
function wave(p) {
  if (!SLOTS[slot].room) { p.wait = true; return; }
  if (p.board) { p.wait = true; return; }   // stepping onto the bus: found as soon as they are aboard
  if (p.gone) back(p, place());
  const now = performance.now();
  p.wave = now + WAVE; p.wait = false;
  if (p.ride?.open) p.ride.until = p.wave = Math.max(p.ride.until, p.wave);
  else if (!p.ride && hasPiece(p)) { p.wait = true; p.waitFrom ||= now; call(p); }
}

const hasPiece = p => Object.values(p.answers || {}).some(Boolean);
const found = q => q.wait || q.wave > performance.now();

// ---------- tickets: a bus pulls up, the ticket unfolds and writes itself ----------
const TW = 356 / Z, TH = 178 / Z, SIZE = .48, NEAR = 8, MUSEUM = { x: 1711, y: 170, w: 196, h: 116 };   // ticket in art pixels, and how big it is drawn
const meet = (a, b, m = 0) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + m) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + m);
const box = (x, y) => ({ x: x - 12, y: y - 30, w: 24, h: 33 });
// A free place right beside the owner. rush: a found person has waited too long, so take the nearest place, even one that covers them a little.
function spotFor(p, z, bus, any, rush) {
  const me = box(sx(p.x, p.y), sy(p.x, p.y)), ride = { x: sx(...bus) - 30, y: sy(...bus) - 24, w: 60, h: 42 };
  const others = [...people.values()].filter(q => q !== p && q.ride), keep = others.filter(q => !any || found(q)), taken = keep.map(q => q.ride.spot), crowd = [...people.values()].filter(q => q !== p && !q.ride && !q.gone).map(q => box(sx(q.x, q.y), sy(q.x, q.y))), faces = keep.map(q => box(sx(q.x, q.y), sy(q.x, q.y)));
  const w = TW * SIZE, h = TH * SIZE;
  let worst = null, best = null;
  for (let x = z.x0 + 3; x + w <= z.x1 - 3; x += 6) for (let y = z.y0 + 3; y + h <= z.y1 - 3; y += 5) {
    const t = { x, y, w, h }, own = meet(t, me);
    const gap = Math.max(me.x - x - w, x - me.x - me.w, 0) + Math.max(me.y - y - h, y - me.y - me.h, 0);
    if (gap > (rush ? 50 : NEAR)) continue;   // always beside its owner; in a crowd they wait until there is room
    if (taken.some(o => meet(t, o, 4)) || faces.some(o => meet(t, o))) continue;
    t.cost = own * 50 + meet(t, ride) * .6 + meet(t, MUSEUM) * .02 + crowd.reduce((n, o) => n + meet(t, o), 0) * .1 + gap * 8 + Math.hypot(x + w / 2 - me.x - 12, y + h / 2 - me.y - 16) * .3;
    if (own) { if (!worst || t.cost < worst.cost) worst = t; } else if (!best || t.cost < best.cost) best = t;
  }
  if (best) return best;
  return rush ? worst : null;
}
// Finds the kerb, the lane beside it and room for the ticket, then sends a bus. False when this is not a good place to stop.
function call(p, rush) {
  const a = sx(p.x, p.y), b = sy(p.x, p.y), z = zoneAt(a, b), axis = p.go[0] ? 'x' : 'y', u = axis === 'x' ? p.x : p.y, c = axis === 'x' ? p.y : p.x;
  const n = Math.floor(c / P), far = c - n * P > C / 2, dir = (axis === 'x') !== far ? 1 : -1, k = ((u % P) + P) % P;
  if (!z || inRoad(p) || (!rush && (k < C + 4 || hidden(p.x, p.y)))) return false;
  const start = Math.floor(u / P) * P + C, v = { axis, dir, n, kind: pick(traffic.buses), speed: 60, max: 34, idle: 0, call: true, ...lanes.find(l => l.axis === axis && l.dir === dir && l.n === n) };
  // stop just short of the person, or just past when the junction is too close
  v.stop = [u - dir * 34, u + dir * 34].find(s => s > start + 24 && s < start + P - C - 24) ?? start + (P - C) / 2;
  const spot = spotFor(p, z, at(v, v.stop), found(p), rush);
  if (!spot) return false;
  if (found(p)) for (const q of people.values()) if (q !== p && q.ride && !found(q) && meet(spot, q.ride.spot, 4)) { if (q.ride.open) q.ride.until = 0; else drop(q); }
  const now = performance.now(), mine = [...vehicles].filter(o => sameLane(v, o));
  let bus = mine.find(o => o.call && Math.abs(o.stop - v.stop) < 60);   // neighbours share a bus
  if (!bus) bus = mine.filter(o => !o.call && traffic.buses.includes(o.kind) && (v.stop - o.u) * dir > 20 && (v.stop - o.u) * dir < 260).sort((x, y) => Math.abs(x.u - v.stop) - Math.abs(y.u - v.stop))[0];
  if (bus) { if (!bus.call) { bus.call = true; bus.easy = false; bus.stop = v.stop; } }
  else {
    v.from ??= v.stop - 400; v.to ??= v.stop + 400;
    v.u = v.stop - dir * 60;
    for (let i = 0; i < 200 && (inView(v, v.u) || !clear(v)); i++) v.u -= dir * 4;
    vehicles.add(bus = v);
  }
  p.wait = false; p.waitFrom = 0; p.said = now;
  p.ride = { bus, spot, from: now, until: Infinity, open: false };
  return true;
}
// Tickets open and close one after another, never in step. Found people get a shorter wait.
let moved = 0;
function turn(p) {
  const now = performance.now();
  if (now - moved < (found(p) ? 800 : 1500)) return false;
  moved = now; return true;
}
// A bus drives on once nobody is waiting for it, boarding it or getting off it.
function release(bus) {
  if (![...people.values()].some(q => q.ride?.bus === bus || q.board?.bus === bus || q.off === bus)) { bus.call = bus.easy = false; bus.stop = null; }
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
  p.board = null; p.gone = now; p.last = bus; release(bus);
  if (p.wait) wave(p);
}
function back(p, where) { const bus = p.off; Object.assign(p, where); p.gone = p.off = p.last = null; if (bus) release(bus); }
// Riders get off at a later stop: from their own bus, or from another one when theirs has left the walls.
function ashore(p, now) {
  if (p.off) {
    const v = p.off;
    if (vehicles.has(v) && Math.abs(v.u - v.stop) < 1.5) return back(p, kerb(v, v.stop) || place());
    if (!vehicles.has(v)) p.off = null;
  }
  if (now - p.gone > 25000) return back(p, place());
  if (p.off || now - p.gone < 3000) return;
  const free = [...vehicles].filter(v => !v.call && traffic.buses.includes(v.kind)), own = free.includes(p.last);
  for (const v of own ? [p.last] : vehicles.has(p.last) ? [] : free) for (let d = own ? 130 : 40; d < 400; d += 8) {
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
  r.open = true; el.className = 'ticket';
  Object.assign(el.style, { left: spot.x * Z / SIZE + 'px', top: spot.y * Z / SIZE + 'px', zoom: SIZE });
  // it comes out of their hand and goes back there
  el.style.setProperty('--dx', (sx(p.x, p.y) - spot.x) * Z / SIZE + 'px'); el.style.setProperty('--dy', (sy(p.x, p.y) - 14 - spot.y) * Z / SIZE + 'px');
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
  one.append(make('h2', '', 'SYARIKAT BAS GRAFITI HATI BHD.'));
  write(one, 'KE · ', street, 'to');
  write(one, 'Bawa ', a['1850'] && endDot(a['1850']));
  write(one, 'Bunyi malam ini: ', a['2026'] && endDot(a['2026']));
  write(one, 'Aku masih menunggu ', a['2010'] && waitingFor(a['2010']));
  write(one, '', a['1994'] && endDot(a['1994']));
  const taste = extra['2010']?.choice, tones = Object.hasOwn(STAIN, taste) ? STAIN[taste] : [];
  one.style.backgroundImage = tones.map((c, i) => `radial-gradient(circle ${tones.length > 1 ? 32 : 46}px at ${tones.length > 1 ? 112 + i * 34 : 150}px ${116 + [0, 10, -4][i]}px, ${c}8C, ${c}30 75%, ${c}00)`).join();
  const stamp = make('div', 'stamp'), pic = extra['1850']?.drawing;
  stamp.append(make('em', '', a['1850'] || ''), make('small', '', 'BUKIT NANAS 1850'));
  if (pic) strokes(pic).then(s => {
    if (!s) return;
    const z = Math.min(62 / s.w, 44 / s.h), k = Object.assign(document.createElement('canvas'), { width: Math.ceil(s.w * z * 2), height: Math.ceil(s.h * z * 2) });
    k.getContext('2d').drawImage(s.k, s.x, s.y, s.w, s.h, 0, 0, k.width, k.height);
    k.style.width = k.width / 2 + 'px'; stamp.firstChild.replaceWith(k);
  }).catch(er => console.warn('No stamp picture', er));
  two.append(make('b', '', serial(p.penName, street)), make('h2', '', 'SEHALA'), stamp, make('small', 'holder', 'PEMEGANG TIKET'));
  write(two, '', p.penName, 'by');
  el.append(stub, one, two); $('#over').append(el);
  el.ondblclick = () => hide(p);
  for (const [box, f, from] of [[one, one, 24], [two.lastChild, two.lastChild, 25]]) for (let px = from; px > 6 && (box.scrollHeight > box.clientHeight + 1 || box.scrollWidth > box.clientWidth); px--) f.style.fontSize = px + 'px';   // long answers shrink to fit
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
    el.classList.toggle('found', p.wave > now);
    if (now > r.until && turn(p)) drop(p);
  }, CHAR);
}
// Every second: found people first, then one more random person wherever a surface has room, whoever spoke longest ago.
setInterval(() => {
  if (!SLOTS[slot].room) return;
  const now = performance.now(), all = [...people.values()].filter(p => !p.gone && !p.board);
  for (const p of all) if (p.wait) { if (!hasPiece(p)) { p.wait = false; wave(p); continue; } p.waitFrom ||= now; p.wave = now + WAVE; if (!p.ride) call(p, now - p.waitFrom > LATE); }
  for (const z of ZONES) {
    const here = all.filter(p => zoneAt(sx(p.x, p.y), sy(p.x, p.y)) === z);
    if (here.some(p => p.wait) || here.filter(p => p.ride).length >= z.slots || Math.random() < .4) continue;
    here.filter(p => !p.ride && hasPiece(p) && now - p.said > 25000).sort((a, b) => a.said - b.said).some(p => call(p));
  }
}, 1000);

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  if (now - last < 55) return;   // 18 frames a second suits the pixel look
  const dt = Math.min(now - last, 250) / 1000; last = now;
  if (!SLOTS[slot].room) return;
  if (vehicles.size < CARS && Math.random() < .1) addTraffic();
  for (const v of vehicles) drive(v, dt);
  for (const p of people.values()) if (p.board) board(p, dt, now); else if (p.gone) ashore(p, now);
  const all = [...people.values()].filter(p => !p.gone);
  for (const p of all) {
    if (p.board) continue;
    if (!p.ride) walk(p, dt);
    else if (!p.ride.open && (Math.abs(p.ride.bus.u - p.ride.bus.stop) < 1.5 || now - p.ride.from > LATE) && !all.some(q => q !== p && q.ride?.open && meet(p.ride.spot, q.ride.spot)) && turn(p)) unfold(p);
    if (p.ride && !p.ride.open && found(p)) p.wave = Math.max(p.wave, now + 2000);
  }
  const put = (img, x, y, ax, ay) => ctx.drawImage(img, Math.round(sx(x, y) - ax), Math.round(sy(x, y) - ay));
  const person = p => {
    const hi = p.wave > now, [i, j] = p.go, still = p.ride || (p.board && now < p.board.from), view = hi || still ? 'S' : i > 0 ? 'SE' : i < 0 ? 'NW' : j > 0 ? 'SW' : 'NE';
    const s = sprite(p.char, view, still || (hi && !p.wait) ? (hi || (p.ride && (now - p.ride.from) % 5000 < 3000) ? 'wave' : 'idle') : p.held ? 'idle' : 'walk', hi);
    put(s.frames[Math.floor(now / 1000 * s.fps) % s.frames.length], p.x, p.y, 12, 27);
  };
  const vehicle = v => { const a = v.kind.views[v.axis + v.dir]; put(a.img, ...at(v), a.ax, a.ay); };
  const items = [
    ...town.props.map(o => ({ d: depth(o.x, o.y), k: o.x + o.y, f: () => put(o.img, o.x, o.y, o.ax, o.ay) })),
    ...all.map(p => ({ d: depth(p.x, p.y), k: p.x + p.y, f: () => person(p) })),
    ...[...vehicles].map(v => { const [x, y] = at(v), h = v.kind.len / 2; return { d: v.axis === 'x' ? depth(x - h, y) : depth(x, y - h), k: x + y, f: () => vehicle(v) }; })
  ].sort((a, b) => a.d - b.d || a.k - b.k);
  ctx.drawImage(town.ground, 0, 0);
  let i = 0;
  for (const b of town.blocks) { while (i < items.length && items[i].d <= b.d) items[i++].f(); ctx.drawImage(b.img, b.x, b.y); }
  while (i < items.length) items[i++].f();
  ctx.drawImage(town.rail, 0, 0);
  const T = town.train, run = now / 1000 * 70 % ((T.to - T.from + T.len) * 2.5);   // a train, then a quiet track
  ctx.drawImage(T.img, ...T.at(T.from - T.len + run));
  ctx.drawImage(town.canopy, 0, 0);
  // found people: a spotlight falls on them, and they are drawn over everything else
  const lit = all.filter(p => p.wave > now).sort((a, b) => a.x + a.y - b.x - b.y);
  if (lit.length) {
    for (const p of lit) {
      const a = Math.round(sx(p.x, p.y)), b = Math.round(sy(p.x, p.y)), top = Math.max(0, b - 110);
      for (let y = top; y < b + 7; y++) { const w = y < b ? 6 + Math.floor((y - top) / 7) : 20 - (y - b) * 3; ctx.fillStyle = 'rgba(255,225,74,.42)'; ctx.fillRect(a - w, y, w * 2, 1); }
    }
    lit.forEach(person);
  }
  // a dotted line joins each open ticket to its owner
  for (const p of all) if (p.ride?.open && now > p.ride.landed) {
    const s = p.ride.spot, a = sx(p.x, p.y), b = sy(p.x, p.y) - 29, x = Math.max(s.x + 4, Math.min(a, s.x + s.w - 4)), y = Math.max(s.y + 4, Math.min(b, s.y + s.h - 4)), n = Math.floor(Math.hypot(x - a, y - b) / 4);
    ctx.fillStyle = p.wave > now ? '#FFE14A' : '#FBFAF6'; for (let i = 0; i < n; i++) ctx.fillRect(Math.round(a + (x - a) * i / n), Math.round(b + (y - b) * i / n), 2, 2);
  }
  for (const p of all) {
    const show = p.wave > now && !p.ride?.open;
    if (show && !p.tag) { p.tag = Object.assign(document.createElement('div'), { className: 'tag', textContent: p.penName }); $('#over').append(p.tag); }
    if (show) { p.tag.style.left = Math.max(70, Math.min(sx(p.x, p.y) * Z, 2009)) + 'px'; p.tag.style.top = Math.max(2, (sy(p.x, p.y) - 27) * Z - 28) + 'px'; } else if (p.tag) { p.tag.remove(); p.tag = null; }
  }
}
requestAnimationFrame(frame);
startFloor($('#floor'));
play(0, params.has('tahan'));

// ---------- data ----------
if (params.has('demo') || mode() === 'local') {
  const names = ['Anak Tangga', 'kucingoren', 'merpati', 'Mak_Su', 'kopioren', 'busakhir', 'surat.lama', 'hujanpetang', 'radiosenyap', 'lampukuning', 'gitarjauh', 'nanasmalam', 'menaralama', 'telefonbiru', 'kopilaju', 'bas13', 'rindu_kecil', 'payungmerah', 'tiketsehala', 'abangsayur'];
  const A = {
    '1900': ['Jalan Lampu Dapur', 'Lorong Pagi Raya', 'Jalan Rindu', 'Lorong Kedai Mak', 'Jalan Balik Lambat'], '1850': ['kunci rumah', 'periuk nenek', 'gambar ayah', 'lampu suluh', 'buku lama'],
    '1994': ['Kalau sesat, telefon Mak', 'Jangan pulang sebelum namamu dipanggil', 'Gitar ini saja yang tahu jalan', 'Esok kita cuba lagi'], '2010': ['bas yang lalu depan rumah lama', 'kawan yang janji datang', 'loceng terakhir', 'hujan berhenti'], '2026': ['Brek bas', 'Hon teksi', 'Azan dari jauh', 'Kipas siling']
  };
  const look = { hairStyle: ['short', 'fringe', 'long', 'bun', 'curly', 'hijab', 'hijab2', 'cap', 'songkok', 'bucket'], topType: ['tee', 'long', 'kemeja', 'jacket', 'hoodie', 'kurung', 'baju'], bottomType: ['pants', 'shorts', 'skirt', 'kain'], shoes: ['sneakers', 'sandals', 'dark'], acc: ['none', 'glasses', 'earphones', 'tote', 'sling'], hair: ['#2a1a14', '#5a3220', '#8a5a2a', '#3a2a6e'], hijab: ['#8a6e5a', '#d9a5a0', '#9aa88a', '#efe6d6'], hat: ['#1D4FB8', '#FFE14A', '#c9b48a'], skin: ['#f3cfa8', '#e0a878', '#c98a5a', '#8a5a3a'], top: ['#FBFAF6', '#FF2E6E', '#FFE14A', '#2c8a4b', '#1D4FB8', '#f3a6c0'], bottom: ['#3b5bb5', '#16161D', '#c9b48a', '#8a1c2b'] };
  // made-up stamps: key, pineapple, umbrella, lamp
  const sketches = ['M90 110a35 35 0 1 1 0 1M125 110L240 110M215 110L215 145M240 110L240 140', 'M110 100Q95 190 150 195Q205 190 190 100Q150 80 110 100M120 120L180 175M180 120L120 175M150 90L150 30M150 85Q120 60 105 30M150 85Q180 60 195 30', 'M60 120Q150 10 240 120ZM150 120L150 190Q150 210 130 205M105 120Q150 60 195 120', 'M100 110L130 40L170 40L200 110ZM150 110L150 180M110 185L190 185'].map(d => {
    const k = Object.assign(document.createElement('canvas'), { width: 300, height: 220 }), c = k.getContext('2d');
    c.fillStyle = '#fff'; c.fillRect(0, 0, 300, 220); c.lineWidth = 9; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); return k.toDataURL();
  });
  const some = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, pick(v)]));
  sync(names.map(n => ({ id: n, penName: n, char: some(look), answers: some(A), extra: { '1850': { drawing: pick([...sketches, undefined]) }, '2010': { choice: pick(Object.keys(STAIN)) } } })));
} else {
  // Shows one session at a time. A feed that stops (no signal, database refused) is opened again.
  let showing = null, stop = Promise.resolve(() => {}), held;
  const follow = sesi => {
    if (sesi === showing) return;
    showing = sesi; stop.then(f => f()); sync([]);
    const again = er => { console.error('Room feed stopped', er); setTimeout(() => { if (showing === sesi) { showing = null; follow(sesi); } }, 20000); return () => {}; };
    stop = watchRoom(sesi, MAX, list => { if (showing === sesi) sync(list); }, again).catch(again);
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
