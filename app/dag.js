// DAG room screen. Opens on the room laptop, full screen.
//   dag.html             newest 20 people        dag.html?sesi=sab-1   only that session's people
//   dag.html?demo        20 made-up people, nothing read from the database
// Keys: 1 to 5 hold that slot (1 = Grafiti Hati), 0 goes back to the loop, F finds a random person (to test).
import { watchRoom, mode } from './db.js';
import { endDot, waitingFor } from './stations.js';

// ---------- the loop ----------
// Placeholder times and works until Fariz confirms. src: a video made on the DAG template; empty shows a title card.
const SLOTS = [
  { title: 'Grafiti Hati', room: true, seconds: 600 },
  { title: 'UiTM · Art 1', src: '', seconds: 60 },
  { title: 'UiTM · Art 2', src: '', seconds: 60 },
  { title: 'ASWARA · Art 1 · Linocut', src: '', seconds: 60 },
  { title: 'ASWARA · Art 2', src: '', seconds: 60 }
];
const MAX = 20, CHAR = 45, READ = 8000, WAVE = 10000;   // people on the walls; ms per typed letter; ms a bubble stays once typed; ms a "find me" lasts at least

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
  else if (e.key === 'f' && people.size) wave([...people.values()][Math.floor(rnd(0, people.size))]);
});

// ---------- the city: streets around MTN at night. Art pixels, 2 screen pixels each ----------
const W = 1040, H = 151, GROUND = 112, WALLS = [[0, 249], [249, 730], [730, 1040]];
const ctx = $('#walls').getContext('2d');
const bg = Object.assign(document.createElement('canvas'), { width: W, height: H });
const stars = Array.from({ length: 90 }, () => [Math.floor(rnd(0, W)), Math.floor(rnd(0, 38)), rnd(0, 6)]);
function paintCity() {
  const c = bg.getContext('2d');
  const r = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), w, h); };
  const text = (s, x, y, f, size = 8) => { c.fillStyle = f; c.font = `${size}px Silkscreen, monospace`; c.textAlign = 'center'; c.fillText(s, x, y); };
  const lights = (x, y, w, h, dx, dy, p, f = '#FFE14A') => { for (let j = y; j < y + h; j += dy) for (let i = x; i < x + w; i += dx) if (Math.random() < p) r(i, j, 2, 2, f); };
  r(0, 0, W, H, '#070E24');
  // far towers
  for (let x = 0; x < W;) { const w = Math.floor(rnd(14, 34)), h = Math.floor(rnd(22, 58)); r(x, GROUND - h, w, h, '#0D1A42'); lights(x + 3, GROUND - h + 4, w - 5, h - 8, 5, 6, .14, '#6E6A3C'); x += w + Math.floor(rnd(0, 8)); }
  // LEFT: Bukit Nanas and KL Tower
  for (let x = 0; x < 150; x++) { const h = Math.round(34 * Math.sin(Math.PI * (x + 14) / 178)); for (let y = GROUND - h; y < GROUND; y++) r(x, y, 1, 1, (x * 3 + y * 5) % 7 < 2 ? '#1F4A3A' : '#15332F'); }
  r(66, 22, 5, 60, '#8FA3CC'); r(68, 22, 2, 60, '#B9C7E6'); r(68, 2, 1, 14, '#B9C7E6'); r(61, 13, 15, 3, '#8FA3CC'); r(58, 16, 21, 5, '#B9C7E6'); r(60, 21, 17, 2, '#8FA3CC'); r(59, 18, 19, 1, '#FFE14A'); r(68, 1, 1, 1, '#D93A2F');
  // shophouses with the five-foot way
  const shop = (x, w, h, wall, trim) => {
    const y = GROUND - h;
    r(x, y, w, h, wall); r(x, y - 3, w, 3, trim); r(x + w / 2 - 5, y - 7, 10, 4, trim);
    for (let i = 0; i < 3; i++) { const wx = x + 4 + i * ((w - 12) / 2); r(wx, y + 6, 5, 11, '#16161D'); r(wx, y + 6, 5, 2, trim); if (Math.random() < .6) r(wx + 1, y + 9, 3, 7, '#FFE14A'); }
    r(x, GROUND - 19, w, 3, trim); r(x + 3, GROUND - 16, w - 6, 16, '#16161D'); r(x + 6, GROUND - 12, w - 12, 12, '#4A3B2A'); r(x, GROUND - 16, 3, 16, trim); r(x + w - 3, GROUND - 16, 3, 16, trim);
  };
  const paint = [['#9C5B4A', '#E6C9A8'], ['#4C7A80', '#CFE0DC'], ['#B08A45', '#F2E3B8'], ['#7A6A99', '#DAD2EA'], ['#5E7F5A', '#D8E4C8']];
  const row = (x0, n) => { for (let i = 0; i < n; i++) shop(x0 + i * 32, 32, 42 + (i * 5) % 9, ...paint[(i + n) % 5]); };
  row(150, 3); row(258, 4); row(606, 3);
  const sign = (s, x) => { const w = s.length * 6 + 8; r(x - w / 2, GROUND - 30, w, 11, '#14532D'); text(s, x, GROUND - 22, '#FBFAF6'); r(x - 1, GROUND - 19, 2, 19, '#8E8C85'); };
  // CENTRE: Menara Maybank behind Muzium Telekom
  for (let i = 0; i < 34; i++) r(560 + i, 18 + Math.floor(i / 3), 1, GROUND - 18 - Math.floor(i / 3), i < 17 ? '#9FB0D6' : '#6F83B4');
  lights(563, 34, 28, 70, 5, 5, .4, '#FFF3B0');
  r(400, 62, 176, 50, '#E9DFC6'); r(396, 58, 184, 5, '#FBFAF6'); r(396, 63, 184, 1, '#A89C7C');
  for (let i = 0; i < 18; i++) r(452 + i * 2, 57 - i, 72 - i * 4, 1, '#FBFAF6');   // pediment
  for (let i = 0; i < 9; i++) { const x = 408 + i * 19; r(x, 72, 9, 14, '#2B3557'); r(x + 1, 73, 7, 12, i % 3 ? '#FFE9A0' : '#3D4A75'); r(x, 94, 9, 18, '#2B3557'); }
  for (let i = 0; i < 6; i++) r(450 + i * 15, 64, 4, 48, '#FBFAF6');   // columns
  r(436, 86, 104, 9, '#1D4FB8'); text('MUZIUM TELEKOM', 488, 93, '#FBFAF6');
  sign('JLN HANG LEKIU', 322); sign('JLN RAJA CHULAN', 655);
  // RIGHT: Merdeka 118, Puduraya and the school bus stop
  for (let y = 6; y < GROUND; y++) { const w = y < 22 ? 1 : 6 + Math.floor((y - 22) / 5); r(992 - w / 2, y, w, 1, y % 4 ? '#7F93C4' : '#B9C7E6'); }
  r(790, 66, 170, 46, '#B9A98A');
  for (let i = 0; i < 4; i++) { r(790, 71 + i * 7, 170, 3, '#4A3B2A'); lights(794, 71 + i * 7, 162, 2, 7, 7, .45); }
  r(826, 54, 98, 13, '#D93A2F'); text('PUDURAYA', 875, 64, '#FBFAF6', 11);
  for (let i = 0; i < 5; i++) r(796 + i * 33, 100, 26, 12, '#16161D');
  r(742, 88, 40, 3, '#3F7CC4'); r(744, 91, 2, 21, '#B9C7E6'); r(778, 91, 2, 21, '#B9C7E6'); r(750, 104, 24, 2, '#B08A45'); r(752, 78, 20, 10, '#FFE14A'); text('BAS', 762, 86, '#16161D');
  // pavement and road
  r(0, GROUND, W, 39, '#3A4058'); r(0, GROUND, W, 2, '#8E8C85');
  for (let x = 0; x < W; x += 13) r(x, GROUND + 2, 1, 9, '#2C3147');
  r(0, GROUND + 11, W, 28, '#1B2036'); for (let x = 4; x < W; x += 24) r(x, GROUND + 25, 12, 1, '#8E8C85');
}
paintCity(); document.fonts.load('8px Silkscreen').then(paintCity);   // again once the sign font is in

// 1990s pink mini bus
function drawBus(now) {
  const x = Math.floor((now / 22) % (W + 900)) - 60, y = GROUND - 11, r = (a, b, w, h, f) => { ctx.fillStyle = f; ctx.fillRect(x + a, y + b, w, h); };
  if (x > W) return;
  r(0, 0, 50, 19, '#E77BA0'); r(0, 11, 50, 2, '#FBFAF6'); for (let i = 0; i < 5; i++) r(3 + i * 8, 3, 6, 6, '#FFF3B0'); r(43, 3, 6, 8, '#CFE3FF'); r(49, 13, 1, 3, '#FFE14A');
  r(7, 16, 7, 6, '#16161D'); r(35, 16, 7, 6, '#16161D');
}

// ---------- people ----------
const people = new Map(), sprites = new Map();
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
function sync(list) {
  const ids = new Set(list.map(p => p.id));
  for (const [id, p] of people) if (!ids.has(id)) { p.bubble?.close(); p.tag?.remove(); people.delete(id); }
  for (const d of list) {
    const at = d.waveAt?.toMillis?.() ?? 0;
    const p = people.get(d.id);
    if (!p) { people.set(d.id, { ...d, at, x: rnd(20, W - 20), y: Math.floor(rnd(GROUND + 8, H - 2)), v: rnd(5, 10) * (Math.random() < .5 ? -1 : 1), bubble: null, wave: 0, wait: false, said: 0 }); continue; }
    Object.assign(p, { penName: d.penName, char: d.char, answers: d.answers });
    if (at > p.at) { p.at = at; wave(p); }
  }
}
// "Find me": wave, spotlight, and the bubble opens where the person stands. A bubble already open stays open.
// During the student works, or when another found person's bubble is in the way, p.wait puts them first in line.
function wave(p) {
  if (!SLOTS[slot].room) { p.wait = true; return; }
  const now = performance.now();
  p.wait = false; p.wave = now + WAVE;
  if (p.bubble) p.bubble.until = Math.max(p.bubble.until, p.wave);
  else if (hasPiece(p)) { if (free(p)) openBubble(p); else p.wait = true; }
  if (p.bubble) { p.wave = p.bubble.until; return; }
  if (p.tag) return;
  p.tag = Object.assign(document.createElement('div'), { className: 'tag', textContent: p.penName });
  $('#over').append(p.tag);
}

// The small final piece, in walking order (title 1900, then 1850, 2026, 2010, 1994), from the Tiket Sehala frame lines (drafts until Fariz approves them).
function piece(a) {
  const out = [];
  if (a['1850']) out.push(endDot(`Bawa ${a['1850']}`));
  if (a['2026']) out.push(endDot(`Bunyi malam ini: ${a['2026']}`));
  if (a['2010']) out.push(`Aku masih menunggu ${waitingFor(a['2010'])}`);
  if (a['1994']) out.push(endDot(a['1994']));
  return out;
}
const hasPiece = p => !!p.answers['1900'] || piece(p.answers).length > 0;
const wallOf = p => Math.max(0, WALLS.findIndex(([, x1]) => p.x < x1));
const leftOf = (p, w) => Math.max(WALLS[w][0] * 2 + 8, Math.min(p.x * 2 - 150, WALLS[w][1] * 2 - 308));
const openOn = w => [...people.values()].filter(q => q.bubble?.w === w);
const found = q => q.wave > performance.now();
// A found person may push random bubbles off the wall, but never cover another found person's bubble.
const free = p => { const w = wallOf(p), left = leftOf(p, w); return !openOn(w).some(q => found(q) && Math.abs(q.bubble.left - left) < 312); };

// The person stops where they are and the piece types itself out. The full text holds its space from the start, so the box never jumps.
function openBubble(p) {
  const w = wallOf(p), left = leftOf(p, w), t0 = performance.now(), typed = [];
  openOn(w).filter(q => !found(q)).forEach(q => q.bubble.close());
  const el = Object.assign(document.createElement('div'), { className: 'bubble' });
  const add = (tag, text, cls = '') => {
    const n = document.createElement(tag), on = document.createElement('span'), off = document.createElement('span');
    n.className = cls; off.className = 'off'; off.textContent = text; n.append(on, off); el.append(n);
    typed.push({ n, on, off, c: [...text] });
  };
  if (p.answers['1900']) add('b', p.answers['1900']);
  piece(p.answers).forEach(l => add('p', l));
  add('p', `oleh ${p.penName}`, 'by');
  el.style.left = left + 'px'; el.style.bottom = 920 - (p.y - 27) * 2 + 12 + 'px';
  const tail = document.createElement('i'); tail.style.left = Math.max(8, Math.min(p.x * 2 - left - 6, 272)) + 'px'; el.append(tail);
  $('#over').append(el);
  requestAnimationFrame(() => el.classList.add('on'));
  const tick = () => {
    const now = performance.now();
    let n = Math.floor((now - t0) / CHAR);
    for (const l of typed) {
      const k = Math.max(0, Math.min(n, l.c.length));
      l.n.classList.toggle('now', n >= 0 && n < l.c.length);
      if (l.k !== k) { l.k = k; l.on.textContent = l.c.slice(0, k).join(''); l.off.textContent = l.c.slice(k).join(''); }
      n -= l.c.length;
    }
    el.classList.toggle('found', p.wave > now);
    if (now > p.bubble.until) p.bubble.close();
  };
  const timer = setInterval(tick, CHAR);
  p.said = t0;
  p.bubble = {
    w, left, until: t0 + typed.reduce((n, l) => n + l.c.length, 0) * CHAR + READ,
    close() { clearInterval(timer); p.bubble = null; el.classList.remove('on'); setTimeout(() => el.remove(), 500); }
  };
}
// Each wall opens one random bubble at a time. Found people still waiting go first, then whoever spoke longest ago.
function talk(w) {
  setTimeout(talk, rnd(1000, 2500), w);
  if (!SLOTS[slot].room) return;
  const here = [...people.values()].filter(q => wallOf(q) === w && !q.bubble);
  const next = here.find(q => q.wait && (!hasPiece(q) || free(q)));
  if (next) { wave(next); return; }
  if (openOn(w).length || here.some(q => q.wait || found(q))) return;
  const [p] = here.filter(hasPiece).sort((a, b) => a.said - b.said);
  if (p) openBubble(p);
}
WALLS.forEach((_, w) => setTimeout(talk, 1500 + w * 2500, w));

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  if (now - last < 80) return;   // 12 frames a second suits the pixel look
  const dt = Math.min(now - last, 500) / 1000; last = now;
  if (!SLOTS[slot].room) return;
  ctx.drawImage(bg, 0, 0);
  for (const [x, y, d] of stars) if ((now / 900 + d) % 6 > 1) { ctx.fillStyle = 'rgba(232,238,249,.55)'; ctx.fillRect(x, y, 1, 1); }
  drawBus(now);
  const all = [...people.values()].sort((a, b) => a.y - b.y), lit = all.filter(p => p.wave > now);
  const draw = p => {
    const still = !!p.bubble, hi = p.wave > now;
    if (!still && !hi) { p.x += p.v * dt; if (p.x < 12 || p.x > W - 12) { p.x = Math.max(12, Math.min(W - 12, p.x)); p.v *= -1; } }
    const s = sprite(p.char, hi || still ? 'S' : p.v > 0 ? 'E' : 'W', hi ? 'wave' : still ? 'idle' : 'walk', hi);
    ctx.drawImage(s.frames[Math.floor(now / 1000 * s.fps) % s.frames.length], Math.round(p.x) - 12, p.y - 27);
  };
  all.filter(p => p.wave <= now).forEach(draw);
  if (lit.length) {
    ctx.fillStyle = 'rgba(7,14,36,.6)'; ctx.fillRect(0, 0, W, H);
    for (const p of lit) for (let y = 0; y < p.y; y++) { const w = 8 + Math.floor(y / 6); ctx.fillStyle = 'rgba(255,225,74,.28)'; ctx.fillRect(Math.round(p.x) - w, y, w * 2, 1); }
    lit.forEach(draw);
  }
  for (const p of all) if (p.tag) { if (p.wave > now && !p.bubble) { p.tag.style.left = Math.max(90, Math.min(p.x * 2, 1989)) + 'px'; p.tag.style.top = (p.y - 27) * 2 - 42 + 'px'; } else { p.tag.remove(); p.tag = null; } }
}
requestAnimationFrame(frame);
play(0);

// ---------- data ----------
if (params.has('demo') || mode() === 'local') {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const names = ['Anak Tangga', 'kucingoren', 'merpati', 'Mak_Su', 'kopioren', 'busakhir', 'surat.lama', 'hujanpetang', 'radiosenyap', 'lampukuning', 'gitarjauh', 'nanasmalam', 'menaralama', 'telefonbiru', 'kopilaju', 'bas13', 'rindu_kecil', 'payungmerah', 'tiketsehala', 'abangsayur'];
  const A = {
    '1900': ['Jalan Lampu Dapur', 'Lorong Pagi Raya', 'Jalan Rindu', 'Lorong Kedai Mak', 'Jalan Balik Lambat'], '1850': ['kunci rumah', 'periuk nenek', 'gambar ayah', 'lampu suluh', 'buku lama'],
    '1994': ['Kalau sesat, telefon Mak', 'Jangan pulang sebelum namamu dipanggil', 'Gitar ini saja yang tahu jalan', 'Esok kita cuba lagi'], '2010': ['bas yang lalu depan rumah lama', 'kawan yang janji datang', 'loceng terakhir', 'hujan berhenti'], '2026': ['Brek bas', 'Hon teksi', 'Azan dari jauh', 'Kipas siling']
  };
  const look = { hairStyle: ['short', 'fringe', 'long', 'bun', 'curly', 'hijab', 'hijab2', 'cap', 'songkok', 'bucket'], topType: ['tee', 'long', 'kemeja', 'jacket', 'hoodie', 'kurung', 'baju'], bottomType: ['pants', 'shorts', 'skirt', 'kain'], shoes: ['sneakers', 'sandals', 'dark'], acc: ['none', 'glasses', 'earphones', 'tote', 'sling'], hair: ['#2a1a14', '#5a3220', '#8a5a2a', '#3a2a6e'], hijab: ['#8a6e5a', '#d9a5a0', '#9aa88a', '#efe6d6'], hat: ['#1D4FB8', '#FFE14A', '#c9b48a'], skin: ['#f3cfa8', '#e0a878', '#c98a5a', '#8a5a3a'], top: ['#FBFAF6', '#FF2E6E', '#FFE14A', '#2c8a4b', '#1D4FB8', '#f3a6c0'], bottom: ['#3b5bb5', '#16161D', '#c9b48a', '#8a1c2b'] };
  const some = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, pick(v)]));
  sync(names.map(n => ({ id: n, penName: n, char: some(look), answers: some(A) })));
} else watchRoom(params.get('sesi'), MAX, sync).catch(er => console.error('Could not open the room feed', er));
