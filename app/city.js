// The isometric KL city for the DAG room. Everything is drawn in code in plain daylight, in art pixels (Z stage units each); light.js turns it from dawn to night.
// World units: x runs down-right on screen (south-east), y runs down-left (south-west), so north is up, as on the walking map.
// Streets follow the real order around Muzium Telekom (OpenStreetMap, see design/map), straightened into a grid with one road every P units:
//   along x:  j = 0 Jalan Gereja, 1 Jalan Tun Perak, 2 Lebuh Pasar Besar
//   along y:  i = 0 Jalan Tun H.S. Lee, 1 Jalan Hang Lekiu, 2 Jalan Raja Chulan, 3 Jalan Pudu
// One art pixel is one projector pixel: the room's template is 3840 wide, with walls of 916, 1775 and 1139 by 558 and a floor of 1775 by 1144.
export const Z = 2079 / 3840, W = 3840, H = 558, WALLS = [[0, 920], [920, 2699], [2699, 3840]];
export const P = 176, S = 14, R = 34, C = S * 2 + R;   // pitch, pavement, road, whole corridor
const X0 = 1633, Y0 = 20;   // puts Muzium Telekom in the middle of the centre wall
export const sx = (x, y) => X0 + x - y, sy = (x, y) => Y0 + (x + y) / 2;
const B = P - C;   // size of a block

const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
// The same city every time the page opens.
let seed = 7;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---------- drawing helpers ----------
const rect = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), w, h); };
const word = (c, s, x, y, f, size = 8) => { c.fillStyle = f; c.font = `${size}px Silkscreen, monospace`; c.textAlign = 'center'; c.fillText(s, x, y); };
// Flat rectangle on the ground (or at height z), filled column by column so the edges stay pixel-sharp.
function flat(c, o, x0, y0, dx, dy, f, z = 0) {
  c.fillStyle = f;
  for (let u = x0 - y0 - dy; u < x0 - y0 + dx; u++) {
    const a = Math.max(x0, u + y0), b = Math.min(x0 + dx, u + y0 + dy), top = Math.round((2 * a - u) / 2), bot = Math.round((2 * b - u) / 2);
    c.fillRect(o[0] + u, o[1] + top - z, 1, Math.max(1, bot - top));
    if (plan?.c === c) { plan.s.fillStyle = 'rgb(240,255,0)'; plan.s.fillRect(o[0] + u, o[1] + top - z, 1, Math.max(1, bot - top)); }
  }
}
// What light.js needs to know about the block being drawn: which way every pixel faces, and the boxes that throw a shadow.
let plan = null;   // { c: the block's picture, s: the same shape in "facing" colours, at: where its back corner is, boxes: [x, y, dx, dy, z0, z1] }
const facing = (o, img, x, y, red) => {
  const k = canvas(img.width, img.height), q = k.getContext('2d'), low = Math.abs(o[1] - plan.at[1]) < 1; q.drawImage(img, 0, 0); q.globalCompositeOperation = 'source-in';
  q.fillStyle = `rgb(${red},255,0)`; q.fillRect(0, 0, k.width, k.height); q.globalCompositeOperation = 'source-atop';
  if (low) for (let up = 1; up < 30 && up <= k.height; up++) { q.fillStyle = `rgb(${red},${40 + up * 7},0)`; q.fillRect(0, k.height - up, k.width, 1); }   // darker close to the street
  return k;
};
// Puts a flat front on a building side: the left side follows x, the right side follows y.
function sideL(c, o, img, x, y) { if (plan?.c === c) { const { s } = plan, k = facing(o, img, x, y, 80), was = plan; plan = null; sideL(s, o, k, x, y); plan = was; } for (let i = 0; i < img.width; i++) c.drawImage(img, i, 0, 1, img.height, o[0] + x - y + i, Math.round(o[1] + (x + y + i) / 2) - img.height, 1, img.height); }
function sideR(c, o, img, x, y) { if (plan?.c === c) { const { s } = plan, k = facing(o, img, x, y, 160), was = plan; plan = null; sideR(s, o, k, x, y); plan = was; } for (let i = 0; i < img.width; i++) c.drawImage(img, i, 0, 1, img.height, o[0] + x - y + i, Math.round(o[1] + (x + y - i) / 2) - img.height, 1, img.height); }
const shade = img => { if (plan) return img;   // buildings get their shade from the sun in light.js
  const k = canvas(img.width, img.height), c = k.getContext('2d'); c.drawImage(img, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(7,14,36,.28)'; c.fillRect(0, 0, k.width, k.height); return k; };
function box(c, o, x, y, dx, dy, left, right, roof, edge) {
  const h = left.height;
  if (plan?.c === c) plan.boxes.push([x, y, dx, dy, plan.at[1] - o[1], plan.at[1] - o[1] + h]);
  flat(c, o, x, y, dx, dy, edge, h); flat(c, o, x + 2, y + 2, dx - 4, dy - 4, roof, h);
  sideL(c, o, left, x, y + dy); sideR(c, o, shade(right), x + dx, y + dy);
}
const some = a => a[Math.floor(rand() * a.length)], between = (a, b) => a + rand() * (b - a);
const front = (w, h, paint) => { const k = canvas(w, h); paint(k.getContext('2d'), w, h); return k; };
const LIT = ['#FFE9A0', '#FFD56B', '#FFF3B0'], DARK = '#1B2036';
const lit = p => (rand() < p ? LIT[Math.floor(rand() * 3)] : DARK);

// ---------- buildings ----------
// Drawn after photos of the streets around the museum and Pasar Seni. Four kinds of shoplot:
//   'lama'    Jalan Tun H.S. Lee: two floors, three arched windows, a parapet with a small pediment
//   'gebel'   Medan Pasar: three white floors, yellow shutters, a tall "Dutch" gable
//   'deko'    1930s: plain bands and a stepped parapet with fins
//   'moden'   1970s: concrete grid, long windows, air-cond boxes, a big loud signboard
// All have the five-foot way: pillars in front, the shop set back in the shade.
const PAINT = { lama: [['#D9C9A3', '#F4EAD0'], ['#B9CBC4', '#F1F3EA'], ['#CFA24A', '#8E3A5E'], ['#A8553F', '#EAD9BC'], ['#C9A09A', '#F3E4DC'], ['#8FA58C', '#E9EBD3'], ['#7FA3B5', '#EEF2EE'], ['#E3D7B8', '#9A4A34']], gebel: [['#E4DFD0', '#C9A23F'], ['#D8D4C8', '#8B93A0'], ['#E7DCC0', '#B98B35']], deko: [['#C9BBA0', '#EFE6D2'], ['#A9BBC4', '#E6ECEC'], ['#D0B184', '#F0E2C4'], ['#C98F7A', '#F2E2D0']], moden: [['#A9A79E', '#C4C1B6'], ['#B7AE9C', '#D2CAB8'], ['#93A0A6', '#B5BEC2'], ['#C7B98F', '#E2D8B8']] };
const SHUTTER = ['#4B6B57', '#6A4A34', '#3F6474', '#7A6A3A'];
const SIGNS = [['#B3241C', '#FFE9A0'], ['#E8B923', '#A3241B'], ['#1B5A3A', '#FFF3D0'], ['#1F3F8C', '#FFF3D0'], ['#F1ECDD', '#B3241C']];
const stain = (c, w, y, n) => { for (let i = 0; i < n; i++) rect(c, rand() * w, y, 1, 2 + rand() * 5, 'rgba(40,36,30,.28)'); };   // rain below ledges
// `up` is the number of floors above the shop.
const shop = (w, up, kind, [wall, trim], name) => front(w, 24 + up * 13, (c, _, h) => {
  const sh = some(SHUTTER), G = h - 15, [board, ink] = some(SIGNS), n = Math.max(1, Math.round(w / 11)), gap = (w - 4) / n;   // G: top of the ground floor
  rect(c, 0, 0, w, h, wall);
  for (let f = 0; f < up; f++) {
    const y = 2 + f * 13;
    if (kind === 'moden') { rect(c, 1, y + 1, w - 2, 8, '#3B4650'); for (let x = 2; x < w - 4; x += 5) rect(c, x, y + 2, 4, 6, lit(.4)); rect(c, 0, y + 10, w, 1, trim); if (w > 14 && rand() < .7) { const a = 2 + Math.floor(rand() * (w - 11)); rect(c, a, y + 6, 7, 4, '#D9D7CE'); rect(c, a + 1, y + 7, 3, 2, '#6B6963'); } continue; }
    for (let i = 0; i < n; i++) {
      const x = Math.round(2 + (i + .5) * gap - 3), g = lit(.45);
      if (kind === 'deko') { rect(c, x - 1, y + 1, 8, 9, trim); rect(c, x, y + 2, 6, 7, g === DARK ? '#2E4450' : g); rect(c, x, y + 5, 6, 1, '#3A3A42'); continue; }
      rect(c, x - 1, y + 1, 8, 10, trim); rect(c, x, y, 6, 1, trim); rect(c, x, y + 3, 6, 7, g === DARK ? sh : g); rect(c, x + 1, y + 1, 4, 2, g); for (let j = y + 5; j < y + 10; j += 2) rect(c, x, j, 6, 1, 'rgba(20,16,20,.22)'); rect(c, x + 3, y + 3, 1, 7, trim);
    }
    rect(c, 0, y + 12, w, 1, trim);
  }
  rect(c, 0, 0, w, 1, trim); rect(c, 0, 0, 1, G, trim); rect(c, w - 1, 0, 1, G, trim); stain(c, w, 1, w / 4);
  rect(c, 0, G - 9, w, 9, board); rect(c, 0, G - 9, w, 1, 'rgba(255,255,255,.25)'); name = signFor(w, name); if (name.length * 6 < w) word(c, name, w / 2 + .5, G - 2, ink);
  // five-foot way
  const open = rand() < .75;
  rect(c, 0, G, w, 15, '#1E1822'); rect(c, 2, G + 3, w - 4, 12, open ? '#E9B766' : '#7E7C75');
  if (open) { rect(c, 2, G + 3, w - 4, 1, '#FFF3C8'); for (let x = 4; x < w - 5; x += 4) rect(c, x, G + 6 + (x % 3), 3, 3, some(['#A3382A', '#4B6B57', '#F1ECDD', '#1F3F8C'])); rect(c, 2, G + 11, w - 4, 1, '#6A4A34'); rect(c, w / 2 - 3, G + 5, 5, 10, '#3A2418'); }
  else for (let y = G + 4; y < h; y += 2) rect(c, 2, y, w - 4, 1, '#5F5D57');
  for (const x of [0, w - 2]) { rect(c, x, G, 2, 15, trim); rect(c, x, h - 2, 2, 2, 'rgba(22,22,29,.4)'); }
});
// What stands above the roof line at the front.
const crown = (w, kind, [wall, trim], v) => front(w, 15, (c, _, h) => {
  const m = w >> 1;
  if (kind === 'lama') {
    rect(c, 0, h - 5, w, 5, wall); for (let x = 1; x < w; x += 3) rect(c, x, h - 4, 2, 3, trim); rect(c, 0, h - 5, w, 1, trim);
    if (v % 3 === 0) { for (let j = 0; j < 5; j++) rect(c, m - 10 + j * 2, h - 6 - j, 21 - j * 4, 1, j % 4 ? wall : trim); rect(c, m - 2, h - 5, 5, 3, trim); }
    else if (v % 3 === 1) { rect(c, m - 7, h - 10, 15, 10, wall); rect(c, m - 6, h - 11, 13, 1, trim); rect(c, m - 3, h - 8, 7, 5, trim); rect(c, m - 2, h - 7, 5, 3, '#5A4A3A'); }
    for (const x of [0, w - 2]) rect(c, x, h - 8, 2, 8, trim);
  } else if (kind === 'gebel') {
    const q = Math.min(1, w / 32);
    for (let j = 0; j < 14; j++) { const r = Math.round((j < 4 ? 15 : j < 6 ? 11 : j < 10 ? 10 - (j - 6) : 5 - (j - 10)) * q); rect(c, m - r, h - 1 - j, r * 2 + 1, 1, wall); rect(c, m - r, h - 1 - j, 1, 1, trim); rect(c, m + r, h - 1 - j, 1, 1, trim); }
    rect(c, m - 2, h - 9, 5, 5, trim); rect(c, m - 1, h - 8, 3, 4, '#3B4650'); rect(c, 0, h - 2, w, 2, trim);
  } else if (kind === 'deko') { rect(c, 0, h - 4, w, 4, wall); rect(c, 0, h - 4, w, 1, trim); rect(c, m - 6, h - 9, 13, 9, wall); for (const x of [-4, 0, 4]) rect(c, m + x, h - 11, 1, 11, trim); }
  else rect(c, 0, h - 3, w, 3, trim);
});
const TILE = ['#9A4A34', '#8A4230', '#A3573D'];
// A tiled roof sloping up from the front, with the ridge along the middle.
function pitched(c, o, x, y, dx, dy, h, right, k) {
  const n = Math.floor((right ? dx : dy) / 2) + 2, rise = 9;
  for (let i = 0; i < n; i++) { const z = h + Math.round(i * rise / n), f = i === n - 1 ? '#C98A6A' : i % 3 === 2 ? '#6E3426' : TILE[k % 3]; right ? flat(c, o, x + dx - 2 - i, y, 2, dy, f, z) : flat(c, o, x, y + dy - 2 - i, dx, 2, f, z); }
}
// Four slopes meeting at the top (the museum).
function hip(c, o, x, y, d, h, n, cut) { for (let i = 0; i < n; i++) { const z = h + Math.round(i * .42), e = d - i * 2, b = i % 4 === 3; flat(c, o, x + i, y + i, e, e, b ? '#7A3524' : '#8A4230', z); flat(c, o, x + i, y + d - 1 - i, e, 1, b ? '#8E4430' : '#B05A3E', z); } flat(c, o, x + n, y + n, d - n * 2, d - n * 2, cut, h + Math.round(n * .42)); }
const tower = (w, h, wall, line, p = .5) => front(w, h, c => {
  rect(c, 0, 0, w, h, wall);
  for (let y = 4; y < h - 12; y += 7) { rect(c, 0, y + 5, w, 1, line); for (let x = 3; x < w - 4; x += 6) rect(c, x, y, 4, 4, lit(p)); }
  rect(c, 0, h - 11, w, 11, '#16161D'); for (let x = 3; x < w - 6; x += 9) rect(c, x, h - 9, 7, 9, '#FFE9A0');
});
// Muzium Telekom: tall white columns over two floors, the name on the band above them, an orange line, a red tile roof.
const museum = (w, h, name) => front(w, h, c => {
  rect(c, 0, 0, w, h, '#E6DECB'); rect(c, 0, 0, w, 3, '#FBF8EF'); rect(c, 0, 3, w, 1, '#A89C86'); rect(c, 0, 4, w, 10, '#F1EBDB'); rect(c, 0, 14, w, 2, '#D9743A'); rect(c, 0, 16, w, 1, '#A89C86');
  word(c, name, w / 2, 12, '#3A2A2A');
  rect(c, 3, 17, w - 6, h - 21, '#26304E');
  for (let x = 8; x < w - 8; x += 11) { const a = lit(.75), b = lit(.85); rect(c, x, 19, 5, 8, a); rect(c, x + 2, 19, 1, 8, '#F1EBDB'); rect(c, x, 30, 5, h - 35, b); rect(c, x - 1, 28, 7, 1, '#B9AD98'); }
  for (let x = 3; x < w - 2; x += 11) { rect(c, x - 1, 17, 6, 2, '#FBF8EF'); rect(c, x, 19, 4, h - 23, '#FBF8EF'); rect(c, x + 3, 19, 1, h - 23, '#BDB39E'); rect(c, x + 1, 19, 1, h - 23, '#E6DECB'); }
  rect(c, w / 2 - 5, h - 17, 11, 13, '#D9743A'); rect(c, w / 2 - 3, h - 15, 7, 11, '#FFE9A0');
  rect(c, 0, h - 4, w, 2, '#CFC6B2'); rect(c, 0, h - 2, w, 2, '#B5AB96');
});
// Pasar Seni (Central Market, 1937): baby blue Art Deco with white bands and a stepped entrance.
const pasarSeni = (w, h) => front(w, h, c => {
  rect(c, 0, 0, w, h, '#86BFD6'); rect(c, 0, 0, w, 2, '#F4F8F8'); rect(c, 0, 5, w, 1, '#F4F8F8'); rect(c, 0, h - 3, w, 3, '#5F93AA');
  for (let x = 4; x < w - 8; x += 11) { if (Math.abs(x + 4 - w / 2) < 22) continue; rect(c, x, 9, 8, h - 15, '#F4F8F8'); rect(c, x + 1, 10, 6, h - 17, lit(.7)); rect(c, x + 1, 15, 6, 1, '#F4F8F8'); rect(c, x + 1, 20, 6, 1, '#F4F8F8'); rect(c, x + 4, 10, 1, h - 17, '#F4F8F8'); }
  const m = w >> 1; rect(c, m - 20, 0, 41, h, '#9BCFE3'); for (const d of [20, 17, 14]) { rect(c, m - d, 0, 1, h, '#F4F8F8'); rect(c, m + d, 0, 1, h, '#F4F8F8'); }
  rect(c, m - 12, h - 19, 25, 19, '#F4F8F8'); rect(c, m - 10, h - 17, 21, 17, '#2A2230'); rect(c, m - 9, h - 14, 19, 14, '#FFE1A0'); rect(c, m - 1, h - 14, 2, 14, '#2A2230');
});
const pasarTop = (w, name) => front(w, 18, (c, _, h) => { const m = w >> 1, q = name.length > 10 ? 46 : 32; rect(c, m - q, h - 9, q * 2 + 1, 9, '#9BCFE3'); rect(c, m - q, h - 10, q * 2 + 1, 1, '#F4F8F8'); rect(c, m - 20, h - 14, 41, 4, '#9BCFE3'); rect(c, m - 20, h - 15, 41, 1, '#F4F8F8'); rect(c, m - 8, h - 18, 17, 3, '#F4F8F8'); word(c, name, m + .5, h - 2, '#1D4E6B'); });
const puduraya = (w, h, name) => front(w, h, c => {
  rect(c, 0, 0, w, h, '#B9A98A');
  for (let y = 15; y < h - 16; y += 8) { rect(c, 0, y, w, 4, '#4A3B2A'); for (let x = 3; x < w - 3; x += 6) rect(c, x, y + 1, 4, 2, lit(.6)); }
  rect(c, 0, h - 14, w, 14, '#16161D'); for (let x = 4; x < w - 10; x += 16) { rect(c, x, h - 12, 12, 12, '#3A4058'); rect(c, x, h - 12, 12, 3, '#FFE14A'); }
  rect(c, 3, 1, w - 6, 12, '#D93A2F'); word(c, name, w / 2, 10, '#FFF8E0');
});

function tree(c, x, y, r = 11) {
  if (plan?.c === c) { const a = x - plan.at[0], b = (y - plan.at[1]) * 2; plan.boxes.push([(a + b) / 2 - r * .7, (b - a) / 2 - r * .7, r * 1.4, r * 1.4, 5, r * 2.2]); }
  rect(c, x - 1, y - 9, 3, 9, '#4A3222');
  for (const [dx, dy, q, f] of [[0, 0, r, '#3E6A48'], [-3, -3, r - 3, '#4F7E55'], [-4, -5, r - 6, '#659566']])
    for (let j = -q; j <= q; j++) { const w = Math.floor(Math.sqrt(q * q - j * j) + (j & 1)); rect(c, x + dx - w, y - 9 - r * .7 + dy + j * .8, w * 2 + 1, 1, f); }
  for (let i = 0; i < r; i++) rect(c, x - r * .6 + rand() * r, y - 14 - rand() * r, 2, 1, '#86B07C');
}

function palm(c, x, y, h = 26) {
  for (let j = 0; j < h; j++) rect(c, x + Math.round(j * j / h / 8), y - j, 2, 1, j % 3 ? '#6B5A44' : '#54452F');
  const a = x + Math.round(h / 8) + 1, b = y - h;
  for (const [dx, dy] of [[-1, -.5], [1, -.5], [-1, .1], [1, .1], [-.5, -.9], [.5, -.9], [0, .4]]) for (let i = 0; i < 9; i++) rect(c, a + dx * i, b + dy * i + i * i * .07, 2, 2, i % 3 ? '#2F6E48' : '#1F4F38');
}
function dome(c, a, b, q, main, dark, tip = '#E8C860') {
  for (let j = 0; j <= q * 1.25; j++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - (j / (q * 1.25)) ** 2)) * q); rect(c, a - w, b - j, w * 2 + 1, 1, main); rect(c, a + Math.round(w * .4), b - j, Math.ceil(w * .6) + 1, 1, dark); }
  rect(c, a, b - q * 1.25 - 5, 1, 5, tip);
}
const umbrella = (c, o, x, y, f) => { const a = o[0] + x - y, b = o[1] + (x + y) / 2; rect(c, a, b - 9, 1, 9, '#C3C9CF'); for (let j = 0; j < 5; j++) rect(c, a - 2 - j * 1.6, b - 14 + j, 5 + j * 3.2, 1, j % 2 ? '#F1ECDD' : f); };

// What stands on each block, by its place in the grid "i,j": east of road i, south of road j. Coordinates are 0 to B inside the block; the near corner is (B, B).
const NAMES = ['KASET', 'FOTO', 'BATIK', 'EMAS', 'KOPI', 'MAMAK', 'BUKU', 'RADIO', 'UBAT', 'TEH', 'ROTI', 'JAM', 'SURAT', 'CETAK', 'KAIN', 'SATAY', 'DOBI', 'TOPI', 'KASUT', 'NASI', 'TAYAR', 'GITAR', 'CENDOL', 'SONGKOK', 'JAHIT', 'BISKUT', 'GUNTING', 'WAYANG', 'LAKSA', 'BEG', 'BUNGA', 'SAYUR', 'HOTEL', 'TEKSI', 'FILEM'];
// Wide fronts get a full sign, the kind you still read around Jalan Petaling, Medan Pasar and Masjid India. Trades, not brands.
const LONG = ['KOPITIAM', 'TEH TARIK', 'ROTI CANAI', 'NASI KANDAR', 'NASI LEMAK', 'UBAT CINA', 'KEDAI EMAS', 'KEDAI BUKU', 'PAJAK GADAI', 'APAM BALIK', 'TAUFU FA', 'KAIN BATIK', 'KEDAI RUNCIT', 'GUNTING RAMBUT', 'STUDIO FOTO', 'BUNGA MELUR'];
const signFor = (w, name) => { const fits = LONG.filter(s => s.length * 6.4 < w - 2 && s.length * 6.4 > w * .55); return fits.length ? fits[(name.length * 7 + name.charCodeAt(1) + w * 3) % fits.length] : name; };
const UP = { lama: 1, gebel: 2, deko: 1, moden: 2 };   // usual number of floors above the shop
// One lot. face: 'R' looks south-east, 'L' south-west, 'LR' is a corner lot with two fronts. coat: its own colours, when a whole row shares them.
function lot(c, o, x, y, dx, dy, face, kind, k, name, up = UP[kind], coat = PAINT[kind][k % PAINT[kind].length]) {
  const h = 24 + up * 13, [wall, trim] = coat, top = [o[0], o[1] - h];
  const blank = w => front(w, h, g => { rect(g, 0, 0, w, h, wall); rect(g, 0, 0, w, h, 'rgba(60,50,50,.18)'); stain(g, w, 1, 14); for (let q = 8; q < h - 12; q += 13) rect(g, w / 2 - 2, q, 4, 5, lit(.35)); });
  const flatTop = kind === 'moden' || face === 'LR';
  box(c, o, x, y, dx, dy, face === 'R' ? blank(dx) : shop(dx, up, kind, coat, name), face === 'L' ? blank(dy) : shop(dy, up, kind, coat, name), kind === 'moden' ? '#75766F' : flatTop ? '#7E7467' : '#6E3426', trim);
  if (flatTop) { const t = front(9, 8, g => { rect(g, 0, 0, 9, 8, '#4E7FA8'); rect(g, 0, 0, 9, 1, '#8FB7D4'); rect(g, 0, 4, 9, 1, '#3B6488'); }); box(c, top, x + 5 + (k % 3) * 3, y + 6, 9, 9, t, t, '#6E9FC4', '#8FB7D4'); }
  else pitched(c, o, x + 1, y + 1, dx - 2, dy - 2, h, face === 'R', k);
  if (face !== 'R') sideL(c, top, crown(dx, kind, coat, k), x, y + dy);
  if (face !== 'L') sideR(c, top, shade(crown(dy, kind, coat, k)), x + dx, y + dy);
}
// Low zinc roofs, trees and water tanks behind the shops, so a block is full but the street behind it stays in view.
function yard(c, o) {
  flat(c, o, 4, 4, B - 8, B - 8, '#A39C90');
  const z = ['#8C9196', '#9A6A50', '#7C8A86', '#A0A39A'];
  for (const [x, y, dx, dy] of [[18, 18, 28, 26], [48, 16, 28, 30], [16, 46, 30, 30], [50, 50, 26, 26]]) {
    const h = 13 + Math.floor(rand() * 8), f = z[Math.floor(rand() * 4)], w = n => front(n, h, g => { rect(g, 0, 0, n, h, '#8E877A'); stain(g, n, 1, 6); rect(g, n / 2, 5, 4, 4, lit(.5)); });
    box(c, o, x, y, dx, dy, w(dx), w(dy), f, f); for (let k = 3; k < dx; k += 4) flat(c, o, x + k, y + 1, 1, dy - 2, 'rgba(20,20,30,.25)', h);
  }
}
// Old flats over shops: balconies with washing.
const flats = (w, h) => front(w, h, c => {
  rect(c, 0, 0, w, h, '#B9B3A2');
  for (let y = 2; y < h - 24; y += 11) for (let x = 1; x < w - 8; x += 12) { rect(c, x, y, 11, 10, '#6F6B62'); rect(c, x + 1, y + 1, 4, 6, lit(.5)); rect(c, x + 6, y + 1, 4, 4, lit(.4)); rect(c, x, y + 7, 11, 3, ['#D8D2C0', '#C9A23F', '#8FA58C'][(y / 11 | 0) % 3]); if (rand() < .5) for (let k = 0; k < 3; k++) rect(c, x + 1 + k * 3, y + 5, 2, 4, ['#B3241C', '#F1ECDD', '#3F7CC4', '#E8B923'][Math.floor(rand() * 4)]); }
  stain(c, w, 2, 20);
  rect(c, 0, h - 24, w, 9, '#1B5A3A'); word(c, 'KEDAI KOPI', w / 2, h - 17, '#FFF3D0'); rect(c, 0, h - 15, w, 15, '#1E1822'); rect(c, 3, h - 12, w - 6, 12, '#E9B766'); for (let x = 0; x < w; x += 14) rect(c, x, h - 15, 3, 15, '#D8D2C0'); for (let x = 5; x < w - 4; x += 7) rect(c, x, h - 6, 4, 4, '#B3241C');
});
const bands = (w, h) => front(w, h, c => { rect(c, 0, 0, w, h, '#C8C2B2'); for (let y = 4; y < h; y += 9) { rect(c, 0, y, w, 5, '#2C3A4C'); for (let x = 1; x < w - 4; x += 5) rect(c, x, y + 1, 4, 3, lit(.45)); } stain(c, w, 1, w / 2); });
const glass = (w, h) => front(w, h, c => { rect(c, 0, 0, w, h, '#3F6A80'); for (let x = 0; x < w; x += 6) rect(c, x, 0, 1, h, '#7FA9BC'); for (let y = 0; y < h; y += 6) { rect(c, 0, y, w, 1, '#2C4C60'); for (let x = 1; x < w - 4; x += 6) if (rand() < .3) rect(c, x, y + 2, 5, 3, some(LIT)); } rect(c, 0, 0, w, 2, '#BBD3DC'); });
// An office or a hotel: a lit ground floor with a signboard, then h of wall. roof: letters standing on top.
function office(c, o, x, y, dx, dy, side, h, name, roof) {
  const [board, ink] = some(SIGNS), low = w => front(w, 20, g => { rect(g, 0, 0, w, 20, '#A9A79E'); rect(g, 0, 0, w, 9, board); const s = signFor(w, name); if (s.length * 6 < w) word(g, s, w / 2, 8, ink); for (let q = 1; q < w - 5; q += 9) rect(g, q, 11, 7, 9, lit(.85)); });
  box(c, o, x, y, dx, dy, low(dx), low(dy), '#7C7A74', '#C4C1B6');
  box(c, [o[0], o[1] - 20], x + 2, y + 2, dx - 4, dy - 4, side(dx - 4, h), side(dy - 4, h), '#84827A', '#C4C1B6');
  const up = [o[0], o[1] - 20 - h], hut = w => front(w, 8, g => rect(g, 0, 0, w, 8, '#8E8C85')); box(c, up, x + 8, y + 8, 14, 12, hut(14), hut(12), '#6E6C66', '#A9A79E');
  if (roof) { const w = roof.length * 6 + 4; sideL(c, up, front(w, 12, g => { word(g, roof, w / 2, 9, ink === '#FFF3D0' ? '#FFE14A' : '#FF5A4A'); for (let q = 3; q < w; q += 8) rect(g, q, 10, 1, 2, '#8E8C85'); }), x + 3, y + dy - 3); }
}
// A block of shops. No two need look alike: seven plans, and inside them lots of any width, height and kind.
const PLANS = ['shops', 'office', 'terrace', 'market', 'shops', 'hotel', 'court', 'terrace', 'flats', 'shops', 'office'];
const SETS = [['lama', 'lama', 'deko'], ['moden', 'deko', 'moden'], ['lama', 'gebel', 'lama'], ['deko', 'lama', 'moden'], ['lama', 'moden']];
function shophouses(c, o, i, j, plan = PLANS[((i * 3 + j * 4) % PLANS.length + PLANS.length) % PLANS.length], mid) {   // mid: a landmark on the L side's first 42 px, drawn before the shops in front of it
  const k = Math.abs(i * 7 + j * 3 + 40), set = SETS[k % SETS.length], D = 36;
  const floors = kind => Math.max(1, UP[kind] + (rand() < .3 ? 1 : rand() < .25 ? -1 : 0) + (kind === 'moden' && rand() < .25 ? 1 : 0));
  // a run of lots from a to b along one side; a terrace is the same house over and over
  const run = (face, a, b, deep = D, same) => {
    const cuts = [a]; while (b - cuts.at(-1) > 1) { const left = b - cuts.at(-1), w = same ? 23 : Math.round(between(19, 46)); cuts.push(left - w < 18 ? b : cuts.at(-1) + w); }
    cuts.slice(1).forEach((e, n) => { const s = cuts[n], kind = same ? same.kind : some(set), v = Math.floor(rand() * 12), up = same ? same.up : floors(kind), coat = same ? some(same.coats) : some(PAINT[kind]), d = same ? deep : deep - Math.floor(rand() * 3) * 4; face === 'R' ? lot(c, o, B - d, s, d, e - s, 'R', kind, same ? same.v : v, some(NAMES), up, coat) : lot(c, o, s, B - d, e - s, d, 'L', kind, same ? same.v : v, some(NAMES), up, coat); });
  };
  const corner = (d = D) => { const kind = some(set.filter(q => q !== 'gebel')); lot(c, o, B - d, B - d, d, d, 'LR', kind, Math.floor(rand() * 12), some(NAMES), floors(kind)); };
  yard(c, o);
  if (plan === 'office') { run('R', 4, 34); office(c, o, B - 46, 34, 46, 44, some([bands, glass, grid]), between(38, 66) | 0, some(NAMES)); run('L', 4, B - D); corner(); }
  else if (plan === 'terrace') { const kind = some(['lama', 'deko', 'gebel']), same = { kind, up: kind === 'gebel' ? 2 : 1, v: Math.floor(rand() * 9), coats: [some(PAINT[kind]), some(PAINT[kind])] }; run('R', 4, B - 30, 30, same); mid?.(); run('L', mid ? 42 : 4, B - 30, 30, same); corner(30); }
  else if (plan === 'market') {   // an old godown: one long zinc roof, low, with a lorry yard beside it
    const h = 26, w = n => front(n, h, g => { rect(g, 0, 0, n, h, '#C9B98F'); rect(g, 0, 0, n, 2, '#EFE6D2'); for (let x = 4; x < n - 10; x += 14) { rect(g, x, 8, 10, 18, '#3A2A2A'); rect(g, x + 1, 9, 8, 17, lit(.6)); rect(g, x, 8, 10, 3, '#3F6474'); } stain(g, n, 2, 14); });
    run('R', 4, 56); box(c, o, 10, B - 48, B - 10, 48, w(B - 10), w(48), '#8C9196', '#EFE6D2'); for (let n = 0; n < 24; n++) flat(c, o, 12, B - 2 - n * 2, B - 14, 2, n % 4 === 3 ? '#6C7178' : n < 12 ? '#A9AFB4' : '#858B91', h + Math.round(Math.min(n, 23 - n) * .8));
  } else if (plan === 'hotel') { run('R', 4, 40); office(c, o, B - 72, B - 72, 72, 72, some([bands, flats0]), between(30, 46) | 0, some(['BUKIT BINTANG', 'JAYA', 'SERI']), 'HOTEL'); lot(c, o, 4, B - 32, 38, 32, 'L', some(set), k, some(NAMES)); }
  else if (plan === 'flats') { const t = front(8, 7, g => { rect(g, 0, 0, 8, 7, '#4E7FA8'); rect(g, 0, 0, 8, 1, '#8FB7D4'); }), h = between(48, 66) | 0; box(c, o, B - D, 6, D, 70, flats(D, h), flats(70, h), '#75766F', '#C4C1B6'); for (const y of [14, 30, 52]) box(c, [o[0], o[1] - h], B - 24, y, 8, 8, t, t, '#6E9FC4', '#8FB7D4'); run('L', 4, B - D); corner(); }
  else if (plan === 'court') {   // an open-air food court takes the left side
    run('R', 4, B - D); flat(c, o, 4, B - D, 72, D, '#C4B79F'); for (const [x, y, n] of [[14, 84, 0], [34, 82, 1], [56, 84, 2], [22, 100, 3], [44, 100, 0], [66, 102, 1]]) { rect(c, o[0] + x - y - 5, o[1] + (x + y) / 2 - 4, 11, 3, '#F1ECDD'); umbrella(c, o, x, y, ['#B3241C', '#1F5FA8', '#1B7A4A', '#E8B923'][n]); } corner();
  } else { run('R', 4, B - D); run('L', 4, B - D); corner(); }
}
const flats0 = (w, h) => front(w, h, c => { rect(c, 0, 0, w, h, '#D9C9B0'); for (let y = 3; y < h - 6; y += 10) { rect(c, 0, y + 7, w, 2, '#F4EAD0'); for (let x = 2; x < w - 7; x += 9) { rect(c, x, y, 6, 6, '#5A4A44'); rect(c, x + 1, y + 1, 4, 5, lit(.55)); } } });
// A tower on a low podium. It runs out of the top of the wall.
function highrise(c, o, h, side, roof, i) {
  const pod = n => front(n, 24, g => { rect(g, 0, 0, n, 24, '#A9A79E'); rect(g, 0, 0, n, 2, '#C4C1B6'); rect(g, 0, 4, n, 8, SIGNS[i % 5][0]); for (let x = 3; x < n - 8; x += 10) { rect(g, x, 14, 8, 10, '#3B4650'); rect(g, x + 1, 15, 6, 9, lit(.8)); } });
  box(c, o, 8, 8, B - 12, B - 12, pod(B - 12), pod(B - 12), '#7C7A74', '#C4C1B6');
  box(c, [o[0], o[1] - 24], 20, 20, B - 34, B - 34, side(B - 34, h), side(B - 34, h), roof, roof);
}
const slats = (w, h) => front(w, h, c => { rect(c, 0, 0, w, h, '#D9DCE0'); for (let x = 2; x < w - 2; x += 5) rect(c, x, 0, 3, h, '#34486E'); for (let y = 0; y < h; y += 7) { rect(c, 0, y, w, 2, '#D9DCE0'); for (let x = 2; x < w - 2; x += 5) if (rand() < .35) rect(c, x, y + 3, 3, 3, LIT[0]); } });
const grid = (w, h) => front(w, h, c => { rect(c, 0, 0, w, h, '#9C8F7A'); for (let y = 2; y < h; y += 8) for (let x = 2; x < w - 4; x += 8) { rect(c, x, y, 6, 5, '#3B3A40'); rect(c, x + 1, y + 1, 4, 3, lit(.5)); } });
// Dayabumi: white lattice over tall pointed arches
const dayabumi = (w, h) => front(w, h, c => {
  rect(c, 0, 0, w, h, '#E9EAE6'); for (let x = 3; x < w - 3; x += 6) for (let y = 0; y < h - 34; y += 6) { rect(c, x, y, 3, 5, y % 12 ? '#5C6A86' : '#3F4C68'); if (rand() < .2) rect(c, x, y + 1, 3, 3, LIT[0]); }
  for (let x = 2; x < w - 10; x += 17) { for (let j = 0; j < 28; j++) { const r = Math.min(6, 1 + j * .7); rect(c, x + 7 - r, h - 30 + j, r * 2 + 1, 2, '#34405C'); if (j > 8) rect(c, x + 4, h - 30 + j, 7, 2, '#FFE9A0'); } }
  rect(c, 0, h - 2, w, 2, '#C3C6C2');
});
// Merdeka 118: folded blue glass
const merdeka = (w, h) => front(w, h, c => {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x += 2) { const a = (x + y * .45) % 56 < 28, b = (w - x + y * .3) % 72 < 36; rect(c, x, y, 2, 1, a ? (b ? '#8FB6CC' : '#5F88A6') : (b ? '#4A7090' : '#34566F')); }
  for (let y = 4; y < h; y += 5) { rect(c, 0, y, w, 1, 'rgba(20,34,54,.35)'); for (let x = 2; x < w; x += 7) if (rand() < .16) rect(c, x, y + 1, 4, 2, '#FFE9A0'); }
});

// A mamak that never closes: zinc awning, tube lights, stools on the pavement and football on the big screen.
function mamak(c, o, i, j) {
  yard(c, o); lot(c, o, B - 36, 4, 36, 34, 'R', 'lama', i + 9, 'KASET'); lot(c, o, 4, B - 36, 30, 36, 'L', 'deko', j + 9, 'JAM');
  const side = s => w => front(w, 30, g => {
    rect(g, 0, 0, w, 30, '#F1ECDD'); rect(g, 0, 1, w, 11, '#2C6B4A'); rect(g, 0, 12, w, 1, '#D9A93A'); word(g, s, w / 2 + .5, 9, '#FFF3D0');
    rect(g, 0, 13, w, 17, '#5A4636'); rect(g, 2, 14, w - 4, 2, '#FFF3B0'); rect(g, 2, 16, w - 4, 8, '#E9C88A');
    for (let x = 5; x < w - 6; x += 9) { rect(g, x, 17, 6, 4, ['#B8543F', '#D9A93A', '#8A9A5B'][x % 3]); rect(g, x, 24, 7, 4, '#C9CED2'); } for (let x = 0; x < w; x += 18) rect(g, x, 13, 2, 17, '#F1ECDD');
  });
  box(c, o, 42, 42, 54, 54, side('MAMAK')(54), side('24 JAM')(54), '#A9AFB4', '#D9D7CE'); for (let k = 4; k < 52; k += 5) flat(c, o, 42 + k, 43, 1, 52, '#8C9196', 30);
  flat(c, o, 38, 96, 74, 16, '#CFC3AC'); flat(c, o, 96, 38, 16, 74, '#CFC3AC');
  const set = (x, y) => { const a = o[0] + x - y, b = o[1] + (x + y) / 2; for (const [p, q] of [[-8, -1], [6, -1], [-1, 3]]) { rect(c, a + p, b + q, 4, 2, '#C2473A'); rect(c, a + p, b + q + 2, 1, 2, '#8E2F26'); rect(c, a + p + 3, b + q + 2, 1, 2, '#8E2F26'); } rect(c, a - 4, b - 4, 9, 3, '#F4F1E8'); rect(c, a, b - 1, 1, 4, '#8E8C85'); rect(c, a - 2, b - 6, 2, 2, '#C98A4A'); };
  for (const q of [46, 64, 82, 102]) { set(q, 104); if (q < 100) set(104, q); }
  sideR(c, [o[0], o[1] - 32], front(26, 16, g => { rect(g, 0, 0, 26, 16, '#3A3A42'); rect(g, 1, 1, 24, 14, '#5E9A5A'); rect(g, 12, 1, 1, 14, '#E9F0DC'); rect(g, 10, 6, 5, 4, '#E9F0DC'); rect(g, 11, 7, 3, 2, '#5E9A5A'); rect(g, 6, 5, 1, 2, '#C2473A'); rect(g, 18, 9, 1, 2, '#F1ECDD'); }), 96, 84);
}
// The 24-hour shop on the corner, every shelf lit. No brand on purpose.
function kedai24(c, o, i, j) {
  yard(c, o); lot(c, o, B - 38, 4, 38, 40, 'R', 'gebel', i + 9, 'FOTO'); lot(c, o, 4, B - 38, 40, 38, 'L', 'lama', j + 12, 'KAIN');
  const side = s => w => front(w, 38, g => {
    rect(g, 0, 0, w, 38, '#E9E6DC'); for (let x = 5; x < w - 8; x += 13) { rect(g, x, 3, 8, 6, '#8FA3B0'); rect(g, x, 3, 8, 1, '#F4F1E8'); }
    rect(g, 0, 11, w, 11, '#B8443A'); rect(g, 0, 11, w, 1, '#F4F1E8'); rect(g, 0, 22, w, 2, '#2F5D94'); word(g, s, w / 2 + .5, 19, '#FFF8E8');
    rect(g, 1, 24, w - 2, 14, '#FFF3B0'); for (let x = 3; x < w - 5; x += 6) { rect(g, x, 27, 4, 2, '#B8543F'); rect(g, x, 30, 4, 2, '#4A6FA5'); rect(g, x, 33, 4, 2, '#8A9A5B'); } for (let x = 0; x < w; x += 15) rect(g, x, 24, 1, 14, '#C9CED2');
  });
  box(c, o, 46, 46, 66, 66, side('KEDAI')(66), side('24 JAM')(66), '#B4B0A6', '#E9E6DC');
  const ac = front(10, 8, g => { rect(g, 0, 0, 10, 8, '#D9D7CE'); rect(g, 2, 2, 5, 4, '#8E8C85'); }); box(c, [o[0], o[1] - 38], 56, 60, 10, 10, ac, ac, '#C9C6BA', '#E6E9EC');
}
// Sri Mahamariamman: its own yard and gopuram, where the first shops of the row would be
function temple(c, o) {
  flat(c, o, 4, 78, 37, 36, '#C4B79F');
  const tint = ['#C9473F', '#3F8CA8', '#E0A63A', '#4F9A62', '#B85A8E'];
  for (let n = 0; n < 6; n++) { const w = 30 - n * 4, h = n ? 9 : 16, z = n ? 16 + (n - 1) * 9 : 0, f = n ? front(w, h, k => { rect(k, 0, 0, w, h, '#E9D9B4'); rect(k, 0, h - 2, w, 2, tint[n % 5]); for (let x = 1; x < w - 1; x += 3) { rect(k, x, 2, 2, h - 4, tint[(x + n) % 5]); rect(k, x, 1, 2, 2, '#F3D9B8'); } }) : front(w, h, k => { rect(k, 0, 0, w, h, '#D9C9A3'); for (let y = 1; y < h; y += 4) rect(k, 0, y, w, 1, '#B3241C'); rect(k, w / 2 - 4, 3, 9, 13, '#3A2418'); rect(k, w / 2 - 3, 4, 7, 12, '#FFD98A'); }); box(c, [o[0], o[1] - z], 7 + n * 2, 80 + n * 2, w, w, f, f, '#E9D9B4', tint[(n + 2) % 5]); }
  for (let x = 0; x < 3; x++) rect(c, o[0] + 22 - 95 - 4 + x * 4, o[1] + 58 - 66, 2, 5, '#E8C860');
}
const BLOCKS = {
  ...Object.fromEntries(['1,2', '-2,5', '7,-3', '-4,5'].map(k => [k, (c, o) => mamak(c, o, ...k.split(',').map(Number))])),
  ...Object.fromEntries(['2,1', '-3,5', '6,-3', '8,-5'].map(k => [k, (c, o) => kedai24(c, o, ...k.split(',').map(Number))])),
  // Bangunan Sultan Abdul Samad: striped brick arcades, copper domes, the clock tower
  '-1,1': (c, o) => {
    yard(c, o);
    const arc = w => front(w, 30, (k, _, h) => { rect(k, 0, 0, w, h, '#C08A6A'); for (let y = 2; y < h; y += 4) rect(k, 0, y, w, 1, '#EAD9C4'); rect(k, 0, 0, w, 2, '#F1E6D6'); rect(k, 0, 14, w, 2, '#F1E6D6'); for (let x = 3; x < w - 6; x += 9) for (const y of [4, 18]) { rect(k, x, y + 1, 6, 10, '#F1E6D6'); rect(k, x + 1, y + 2, 4, 10, lit(.6)); rect(k, x + 2, y, 2, 2, '#F1E6D6'); } });
    const tow = (w, h, clock) => front(w, h, k => { rect(k, 0, 0, w, h, '#C08A6A'); for (let y = 2; y < h; y += 4) rect(k, 0, y, w, 1, '#EAD9C4'); rect(k, 0, 0, w, 2, '#F1E6D6'); if (clock) { rect(k, w / 2 - 4, 4, 9, 9, '#F1E6D6'); rect(k, w / 2 - 3, 5, 7, 7, '#FFF8E0'); rect(k, w / 2, 6, 1, 3, '#16161D'); rect(k, w / 2, 8, 2, 1, '#16161D'); } for (let y = clock ? 18 : 6; y < h - 8; y += 12) { rect(k, w / 2 - 2, y, 5, 8, '#F1E6D6'); rect(k, w / 2 - 1, y + 1, 3, 7, '#3A2A2A'); } });
    const at = (x, y, z) => [o[0] + x - y, o[1] + (x + y) / 2 - z], CU = ['#9C6B4A', '#6E4630'];
    box(c, o, 82, 6, 28, 76, arc(28), arc(76), '#8A4230', '#F1E6D6'); box(c, o, 6, 82, 104, 28, arc(104), arc(28), '#8A4230', '#F1E6D6');
    for (const [x, y] of [[8, 98], [48, 98], [98, 10], [98, 50]]) { box(c, o, x, y, 12, 12, tow(12, 32), tow(12, 32), '#F1E6D6', '#F1E6D6'); dome(c, ...at(x + 6, y + 6, 32), 7, ...CU); }
    box(c, o, 95, 95, 17, 17, tow(17, 54, 1), tow(17, 54, 1), '#F1E6D6', '#F1E6D6'); dome(c, ...at(103, 103, 54), 9, ...CU);
  },
  '-2,2': (c, o) => highrise(c, o, 180, dayabumi, '#E9EAE6', 0),
  '2,-2': (c, o) => highrise(c, o, 170, slats, '#D9DCE0', 3),
  '3,-3': (c, o) => highrise(c, o, 170, grid, '#9C8F7A', 0),
  '4,-3': (c, o) => highrise(c, o, 200, merdeka, '#8FB6CC', 3),
  // Jalan Tun H.S. Lee: the gopuram of Sri Mahamariamman between the shops
  '0,1': (c, o) => {
    shophouses(c, o, 0, 0, 'terrace', () => temple(c, o));
  },
  // Petaling Street: the gate, the green roof over the stalls, shops on both sides
  '1,1': (c, o) => {
    flat(c, o, 0, 0, B, B, '#C6BDAE');
    lot(c, o, 2, 8, 28, 35, 'R', 'lama', 2, 'EMAS'); lot(c, o, 2, 43, 28, 35, 'R', 'deko', 1, 'UBAT'); lot(c, o, 2, 78, 28, 34, 'LR', 'moden', 4, 'TEH');
    for (let y = 18; y < 108; y += 8) for (const x of [36, 72]) { rect(c, o[0] + x - y, o[1] + (x + y) / 2 - 10, 5, 8, ['#B3241C', '#E8B923', '#3F7CC4', '#F1ECDD'][(y + x) / 4 % 4 | 0]); }
    for (let k = 0; k < 22; k++) { const z = 22 + Math.round(k * .35); flat(c, o, 34 + k, 10, 2, 98, k % 5 === 4 ? '#2F7F62' : '#3E9E7A', z); flat(c, o, 77 - k, 10, 2, 98, k % 5 === 4 ? '#1F5F4A' : '#2C7A5E', z); }
    for (let y = 16; y < 108; y += 13) { rect(c, o[0] + 56 - y - 1, o[1] + (56 + y) / 2 - 33, 4, 4, '#D93A2F'); rect(c, o[0] + 56 - y, o[1] + (56 + y) / 2 - 29, 2, 1, '#FFE14A'); }
    const gate = front(52, 40, k => { for (const x of [1, 46]) { rect(k, x, 10, 5, 30, '#B3241C'); rect(k, x + 1, 10, 1, 30, '#D9574E'); } rect(k, 0, 8, 52, 11, '#1B5A3A'); word(k, 'PETALING', 26.5, 16, '#FFE14A'); rect(k, 0, 6, 52, 2, '#E8B923'); for (let j = 0; j < 6; j++) rect(k, 2 + j * 3, 5 - j, 48 - j * 6, 1, j % 2 ? '#2F7F62' : '#1B5A3A'); for (const x of [11, 20, 29, 38]) { rect(k, x, 20, 4, 5, '#E0432F'); rect(k, x + 1, 25, 2, 2, '#FFE14A'); } });
    sideL(c, o, gate, 30, 112);
    lot(c, o, 82, 8, 30, 35, 'R', 'gebel', 0, 'KASUT'); lot(c, o, 82, 43, 30, 35, 'R', 'lama', 4, 'BEG'); lot(c, o, 82, 78, 30, 34, 'LR', 'lama', 2, 'KOPI');
  },
  // The way up to the LRT platform, with shops along the other side
  '2,0': (c, o) => {
    shophouses(c, o, 2, 0, 'shops'); flat(c, o, 74, 4, 40, 74, '#6C7080');
    const hall = w => front(w, 36, (k, _, h) => { rect(k, 0, 0, w, h, '#4A545E'); rect(k, 0, 0, w, 3, '#E6E9EC'); rect(k, 0, 4, w, 8, '#1F3F8C'); for (let x = 2; x < w - 4; x += 8) { rect(k, x, 14, 6, 13, '#9CC0D0'); rect(k, x, 14, 2, 13, '#C9E0E8'); rect(k, x, 28, 6, 8, '#FFE9A0'); } word(k, 'LRT', w / 2, 11, '#FFF8E0'); });
    box(c, o, 78, 8, 34, 66, hall(34), hall(66), '#C3C9CF', '#F4F6F7'); for (let y = 14; y < 70; y += 9) flat(c, o, 82, y, 26, 3, '#8FB3C4', 36);
  },
  // Menara Maybank, white, narrow in the waist
  '4,0': (c, o) => {
    shophouses(c, o, 1, 4, 'shops');
    const ring = z => front(90, 6, g => { rect(g, 0, 0, 90, 6, '#E4E2DA'); if (z % 12 === 0) { rect(g, 2, 2, 86, 3, '#34486E'); for (let x = 3; x < 86; x += 5) if (rand() < .4) rect(g, x, 2, 3, 2, LIT[0]); } });
    for (let z = 0; z < 156; z += 6) { const w = Math.round(52 + Math.abs(z - 60) * .16), p = Math.round(40 - w / 2), f = ring(z), cutTo = front(w, 6, g => g.drawImage(f, 0, 0)); box(c, [o[0], o[1] - z], p, p, w, w, cutTo, cutTo, '#C8C6BE', '#E4E2DA'); }
    const w = 54; sideL(c, [o[0], o[1] - 108], front(w, 11, g => word(g, 'MAYBANK', w / 2, 9, '#E8B923')), 13, 67); sideR(c, [o[0], o[1] - 108], front(w, 11, g => word(g, 'MAYBANK', w / 2, 9, '#E8B923')), 67, 67);
  },
  // St John's Cathedral: white, two spires, under old trees
  '6,-2': (c, o) => {
    flat(c, o, 0, 0, B, B, '#7E9A6C'); for (const [x, y] of [[14, 20], [34, 12], [60, 14], [12, 48], [90, 16]]) tree(c, o[0] + x - y, o[1] + (x + y) / 2, 9);
    const wall = h => w => front(w, h, k => { rect(k, 0, 0, w, h, '#E9E6DC'); for (let x = 3; x < w - 5; x += 9) { rect(k, x, 8, 5, h - 12, '#C9C4B4'); rect(k, x + 1, 9, 3, h - 14, lit(.8)); } rect(k, 0, 0, w, 2, '#FBFAF6'); });
    box(c, o, 34, 26, 40, 66, wall(30)(40), wall(30)(66), '#8A4230', '#FBFAF6'); pitched(c, o, 35, 27, 38, 64, 30, true, 1);
    for (const x of [32, 62]) { box(c, o, x, 88, 14, 14, wall(48)(14), wall(48)(14), '#C9C4B4', '#FBFAF6'); for (let n = 0; n < 7; n++) flat(c, [o[0], o[1] - 48 - n * 3], x + n, 88 + n, 14 - n * 2, 14 - n * 2, n % 2 ? '#8E98A4' : '#B4BEC9'); }
    for (const [x, y] of [[96, 60], [98, 96], [18, 100]]) tree(c, o[0] + x - y, o[1] + (x + y) / 2, 8);
  },
  '1,0': (c, o) => {
    tree(c, o[0], o[1] + 10, 9);
    box(c, o, 14, 14, 96, 96, museum(96, 46, 'MUZIUM TELEKOM'), museum(96, 46, 'MUZIUM TELEKOM'), '#B9AD98', '#FBF8EF');
    hip(c, o, 18, 18, 88, 46, 34, '#C98A6A');
  },
  '3,-2': (c, o) => {
    tree(c, o[0], o[1] + 12, 9);
    box(c, o, 22, 22, 88, 88, puduraya(88, 54, 'PUDURAYA'), puduraya(88, 54, 'HENTIAN BAS'), '#8E8066', '#D8CCAA');
    box(c, [o[0], o[1] - 54], 50, 34, 30, 24, tower(30, 22, '#A99B7E', '#6E6248'), tower(24, 22, '#A99B7E', '#6E6248'), '#8E8066', '#D8CCAA');
  },
  // Bukit Nanas: a hill of old forest, with KL Tower out of the middle of it
  '2,-1': (c, o) => {
    flat(c, o, 0, 0, B, B, '#8E93A8', 1); for (let k = 0; k < 9; k++) flat(c, o, 2 + k * 4, 2 + k * 4, B - 4 - k * 8, B - 4 - k * 8, ['#5E7D54', '#6E8C5E'][k % 2], k * 2);
    const all = []; for (let x = 10; x < B - 6; x += 12) for (let y = 10; y < B - 6; y += 12) all.push([x + rand() * 6, y + rand() * 6]);
    const grow = near => { for (const [x, y] of all.sort((a, b) => a[0] + a[1] - b[0] - b[1])) if ((x + y > 118) === near && Math.hypot(x - 57, y - 57) > 9) tree(c, o[0] + x - y, o[1] + (x + y) / 2 - Math.max(0, 16 - Math.max(Math.abs(x - 57), Math.abs(y - 57)) * .3), 7 + rand() * 4); };
    grow(false);
    const x = o[0], y = o[1] + 57 - 14;
    plan.boxes.push([52, 52, 10, 10, 0, 120], [12, 12, B - 24, B - 24, 0, 24]);
    rect(c, x - 5, y - 54, 11, 54, '#A9B4C4'); rect(c, x - 5, y - 54, 3, 54, '#D6DDE6'); rect(c, x + 3, y - 54, 3, 54, '#76849A');
    for (const [w, h, f] of [[7, 57, '#A9B4C4'], [11, 60, '#8E9AAE'], [15, 63, '#C9D2DC'], [17, 67, '#FFE9A0'], [17, 70, '#B23A4E'], [15, 73, '#D6DDE6'], [10, 76, '#A9B4C4'], [5, 80, '#C9D2DC']]) rect(c, x - w, y - h, w * 2 + 1, 4, f);
    rect(c, x - 1, y - 92, 3, 13, '#D6DDE6'); rect(c, x, y - 104, 1, 13, '#E6543F');
    grow(true);
  },
  // Masjid Jamek, where the two rivers meet
  '-1,2': (c, o) => {
    flat(c, o, 0, 0, B, B, '#7E9A6C'); flat(c, o, 0, 0, 16, B, '#7FB0C4'); flat(c, o, 16, 0, 2, B, '#8E93A8');
    const side = w => front(w, 18, (k, _, h) => { for (let y = 0; y < h; y++) rect(k, 0, y, w, 1, y % 4 < 2 ? '#FBFAF6' : '#C96F5A'); for (let x = 4; x < w - 6; x += 10) { rect(k, x, 6, 6, 12, '#FFE9A0'); rect(k, x + 1, 5, 4, 1, '#FFE9A0'); } rect(k, 0, 0, w, 2, '#FBFAF6'); });
    box(c, o, 38, 34, 62, 66, side(62), side(66), '#A89A88', '#FBFAF6');
    for (const [x, y, q] of [[58, 48, 10], [52, 84, 10], [70, 66, 16]]) { const a = o[0] + x - y, b = o[1] + (x + y) / 2 - 18; rect(c, a - q, b - 2, q * 2 + 1, 5, '#E4DED0'); dome(c, a, b - 2, q, '#FBFAF6', '#B4BAC6'); }
    for (const [x, y] of [[38, 100], [100, 34]]) { const a = o[0] + x - y, b = o[1] + (x + y) / 2; for (let j = 0; j < 46; j++) rect(c, a - 3, b - j, 7, 1, j % 5 < 2 ? '#C96F5A' : '#FBFAF6'); rect(c, a - 4, b - 36, 9, 2, '#FBFAF6'); rect(c, a - 2, b - 49, 5, 3, '#FBFAF6'); rect(c, a, b - 53, 1, 4, '#FFE14A'); }
    for (const [x, y, h] of [[24, 60, 30], [28, 88, 26], [106, 50, 24], [107, 78, 30], [56, 107, 28], [84, 108, 24], [108, 104, 32]]) palm(c, o[0] + x - y, o[1] + (x + y) / 2, h);
  },
  // Medan Pasar: the clock tower, with the gabled three-storey row behind it
  '0,2': (c, o) => {
    flat(c, o, 0, 0, B, B, '#C2B39A'); for (let k = 0; k < B; k += 10) { flat(c, o, k, 0, 1, B, '#B3A48C'); flat(c, o, 0, k, B, 1, '#B3A48C'); }
    lot(c, o, 36, 0, 35, 30, 'L', 'gebel', 0, 'UBAT'); lot(c, o, 71, 0, 35, 30, 'L', 'gebel', 1, 'EMAS');
    lot(c, o, 0, 36, 30, 35, 'R', 'gebel', 2, 'TEH'); lot(c, o, 0, 71, 30, 35, 'R', 'gebel', 3, 'BUKU');
    const tow = front(12, 40, (k, w, h) => { rect(k, 0, 0, w, h, '#E9D9AE'); rect(k, 0, 0, w, 3, '#B98B35'); rect(k, 2, 5, 8, 8, '#3A2A2A'); rect(k, 3, 6, 6, 6, '#FFF8E0'); rect(k, 5, 7, 1, 3, '#16161D'); rect(k, 5, 9, 3, 1, '#16161D'); for (let x = 2; x < w - 1; x += 3) rect(k, x, 16, 1, h - 20, '#B98B35'); });
    flat(c, o, 62, 62, 28, 28, '#9A8F80'); box(c, o, 70, 70, 12, 12, tow, tow, '#B98B35', '#E9D9AE');
    for (const [x, y] of [[104, 60], [60, 104], [106, 106]]) tree(c, o[0] + x - y, o[1] + (x + y) / 2, 8);
  },
  '-1,3': (c, o) => {
    flat(c, o, 0, 0, B, B, '#C4B79F'); for (let k = 0; k < B; k += 10) { flat(c, o, k, 0, 1, B, '#B5A78F'); flat(c, o, 0, k, B, 1, '#B5A78F'); }
    box(c, o, 8, 8, 94, 94, pasarSeni(94, 32), pasarSeni(94, 32), '#B9C4C6', '#F4F8F8');
    for (let y = 16; y < 92; y += 15) { flat(c, [o[0], o[1] - 32], 14, y, 78, 6, '#9AA8AC'); flat(c, [o[0], o[1] - 35], 14, y, 78, 3, '#DCE6E8'); }
    const up = [o[0], o[1] - 32]; sideL(c, up, pasarTop(94, 'PASAR SENI'), 8, 102); sideR(c, up, shade(pasarTop(94, 'CENTRAL MARKET')), 102, 102);
    for (const [x, y] of [[106, 20], [20, 106]]) tree(c, o[0] + x - y, o[1] + (x + y) / 2, 7);
  }
};
// One block as a picture. The wall and the floor share it, so it carries on across the join.
const made = new Map();
function block(i, j) {
  const key = `${i},${j}`;
  if (!made.has(key)) { seed = 101 + (i + 20) * 997 + (j + 20) * 37; const b = canvas(B * 2 + 60, B + 290), at = [B + 30, 270], sides = canvas(b.width, b.height), boxes = [], slow = { willReadFrequently: true };   // light.js reads every pixel of these
    plan = { c: b.getContext('2d', slow), s: sides.getContext('2d', slow), at, boxes }; BLOCKS[key] ? BLOCKS[key](b.getContext('2d'), at) : i + j < 0 ? highrise(b.getContext('2d'), at, 170, [slats, grid][i & 1], ['#D9DCE0', '#9C8F7A'][i & 1], Math.abs(i * 2 + j)) : shophouses(b.getContext('2d'), at, i, j); plan = null; made.set(key, { img: b, at, sides, boxes }); }
  return made.get(key);
}

// ---------- the whole city ----------
// Quiet on purpose: few lines, little contrast, so people are what you see first.
function streets(g, o, x, y) {
  flat(g, o, x, y, P, P, '#C0B5A3');                                      // pavement
  for (let k = 0; k < P; k += 28) { flat(g, o, x + k, y, 1, C, '#BBB2A3'); flat(g, o, x, y + k, C, 1, '#BBB2A3'); }
  flat(g, o, x + S - 1, y, R + 2, P, '#DAD3C6'); flat(g, o, x, y + S - 1, P, R + 2, '#DAD3C6');   // kerbs
  flat(g, o, x + S, y, R, P, '#62646D'); flat(g, o, x, y + S, P, R, '#62646D');
  for (let k = C + 10; k < P - 10; k += 24) { flat(g, o, x + k, y + S + R / 2 - 1, 10, 1, '#A4A4A6'); flat(g, o, x + S + R / 2 - 1, y + k, 1, 10, '#A4A4A6'); }
  for (let k = 2; k < R - 2; k += 6) for (const q of [2, C - S + 2]) { flat(g, o, x + S + k, y + q, 3, S - 4, '#9C9CA0'); flat(g, o, x + q, y + S + k, S - 4, 3, '#9C9CA0'); }   // zebra crossings
}
// The floor beyond the first row is left open: parks, squares and car parks, all flat.
const kindOf = (i, j) => (((i * 2 + j + i * j) % 4) + 4) % 4;   // 0 car park, 1 park with a pond, 2 park, 3 paved square
function openBlock(c, o, i, j) {
  const kind = kindOf(i, j);
  if (!kind) { flat(c, o, 0, 0, B, B, '#A7A39B'); flat(c, o, 3, 3, B - 6, B - 6, '#AFAAA1'); for (let y = 10; y < B - 10; y += 13) { flat(c, o, 8, y, 34, 1, '#8E93A8'); flat(c, o, B - 42, y, 34, 1, '#8E93A8'); } return; }
  if (kind === 3) { flat(c, o, 0, 0, B, B, '#B3A48C'); for (let x = 2; x < B - 4; x += 12) for (let y = 2; y < B - 4; y += 12) flat(c, o, x, y, 11, 11, (x + y) % 24 === 4 ? '#C2B39A' : '#BBAB92'); return; }
  flat(c, o, 0, 0, B, B, '#6E8C5E'); flat(c, o, 3, 3, B - 6, B - 6, '#7E9A6C');
  flat(c, o, B / 2 - 4, 3, 8, B - 6, '#C9BFA9'); flat(c, o, 3, B / 2 - 4, B - 6, 8, '#C9BFA9'); flat(c, o, B / 2 - 14, B / 2 - 14, 28, 28, '#C9BFA9');
  flat(c, o, B / 2 - 9, B / 2 - 9, 18, 18, kind === 1 ? '#7FB0C4' : '#C2B39A');
}
// The same streets, carried on over the floor below the centre wall. Only the buildings that stand across the join, then open ground and the empty LRT track: no people, buses, trains or tickets.
// Light on the ground after dark: white where it falls, see lamplit() in light.js.
function pool(c, a, b, r, strength) { const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(255,255,255,${strength})`); g.addColorStop(.45, `rgba(255,255,255,${strength * .55})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.save(); c.translate(a, b); c.scale(1, .5); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); }
const LAMPS = [[C + 44, 2], [2, C + 70]];   // where the two street lamps of every block stand
// The boxes of a block as corners on the screen, for the shadows.
const cast = (b, o, x, y) => b.boxes.map(([u, v, dx, dy, z0, z1]) => ({ z0, z1, spots: [[u, v], [u + dx, v], [u + dx, v + dy], [u, v + dy]].map(([p, q]) => [o[0] + x + p - y - q, o[1] + (x + p + y + q) / 2]) }));
const railCast = o => Array.from({ length: 13 }, (_, n) => (n - 5) * P).map(y => ({ z0: DECK - 6, z1: DECK + 2, spots: [[LINE - 8, y], [LINE + 8, y], [LINE + 8, y + P], [LINE - 8, y + P]].map(([p, q]) => [o[0] + p - q, o[1] + (p + q) / 2]) }));
// A soft dark edge where a building meets the pavement.
const touch = (c, o, x, y) => { for (const q of [5, 3, 1]) flat(c, o, x - q, y - q, B + q * 2, B + q * 2, 'rgba(24,26,48,.09)'); };
// What a wet street shows: every column of a block's front, upside down below the line where it meets the pavement, fading out.
function reflect(c, b, x, y) {
  const [a, top] = b.at, w = b.img.width, k = canvas(w, 190), q = k.getContext('2d', { willReadFrequently: true }), tall = 46;
  for (let i = 0; i < w; i++) { const u = Math.abs(i - a); if (u > B) continue; const low = Math.round(top + B - u / 2); q.save(); q.translate(0, low - top + tall); q.scale(1, -1); q.drawImage(b.img, i, low - tall, 1, tall, i, 0, 1, tall); q.restore(); }
  // the fade follows the slanted front, so it is done in steps
  q.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < w; i++) { const u = Math.abs(i - a); if (u > B) continue; const low = Math.round(B - u / 2); for (let n = 0; n < 6; n++) { q.fillStyle = `rgba(0,0,0,${.1 + n * .17})`; q.fillRect(i, low + n * 8, 1, 8); } }
  c.drawImage(k, x, y + top);
}
export function buildFloor(w, h) {
  const stand = [], casts = [], mirror = canvas(w, h), k = canvas(w, h), c = k.getContext('2d'), pools = canvas(w, h), n = pools.getContext('2d'), o = [X0 - WALLS[1][0], Y0 - H];
  for (let i = -3; i <= 18; i++) for (let j = -3; j <= 18; j++) {
    const cx = o[0] + (i - j) * P, cy = o[1] + (i + j + 1) * P / 2, y = o[1] + (i + j) * P / 2 + C;
    if (i + j < 4 || cx < -P || cx > w + P || cy > h + P) continue;
    const b = i + j < 6 && block(i, j); if (b) casts.push(...cast(b, o, i * P + C, j * P + C));
    if (i + j < 5) continue;
    streets(c, o, i * P, j * P);
    if (b) { touch(c, o, i * P + C, j * P + C); stand.push({ img: b.img, at: b.at, sides: b.sides, x: cx - b.at[0], y: y - b.at[1] }); } else openBlock(c, [cx, y], i, j);
    for (const [u, v] of LAMPS) pool(n, cx + u - v, o[1] + (i + j) * P / 2 + (u + v) / 2, 62, .7);
  }
  const legs = canvas(w, h), c2 = legs.getContext('2d'), rail = buildRail(w, h, o);
  LEGS.filter(u => u > P / 2).forEach(y => box(c2, o, LINE, y, 5, 5, pillar(), pillar(), '#9A978D', '#9A978D')); c2.drawImage(rail, 0, 0);
  for (const b of stand) reflect(mirror.getContext('2d'), b, b.x, b.y);
  return { img: k, pools, mirror, stand, rail: legs, casts: [...casts, ...railCast(o)], at: (x, y) => [o[0] + x - y, o[1] + (x + y) / 2] };
}
export function buildCity() {
  seed = 7;
  const ground = canvas(W, H), g = ground.getContext('2d'), o = [X0, Y0], blocks = [], casts = railCast([X0, Y0]), pools = canvas(W, H), mirror = canvas(W, H), n = pools.getContext('2d');
  rect(g, 0, 0, W, H, '#070E24'); made.clear();
  for (let i = -8; i <= 12; i++) for (let j = -8; j <= 12; j++) {
    const x = i * P, y = j * P, cx = sx(x + P / 2, y + P / 2), cy = sy(x + P / 2, y + P / 2);
    if (cx < -P || cx > W + P || cy < -P || cy > H + P) continue;
    streets(g, o, x, y);
    const b = block(i, j);
    touch(g, o, x + C, y + C); for (let q = 14; q < B; q += 28) for (const [u, v] of [[B + 9, q], [q, B + 9]]) pool(n, sx(x + C + u, y + C + v), sy(x + C + u, y + C + v), 30, .55);   // shop fronts spill light on the pavement
    for (const [u, v] of LAMPS) pool(n, sx(x + u, y + v), sy(x + u, y + v), 66, .8);
    casts.push(...cast(b, o, x + C, y + C)); reflect(mirror.getContext('2d'), b, sx(x + C, y + C) - b.at[0], sy(x + C, y + C) - b.at[1]);
    blocks.push({ d: i + j, img: b.img, sides: b.sides, x: sx(x + C, y + C) - b.at[0], y: sy(x + C, y + C) - b.at[1] });
  }
  return { ground, pools, mirror, casts, blocks: blocks.sort((a, b) => a.d - b.d), props: props(), ...buildLine(), train: buildTrain() };
}

// The elevated LRT, as it runs past Puduraya: over road i = 3, above people and buses, below nothing. The deck is one picture on top of everything; the pillars are street furniture, so buses pass in front of them.
const DECK = 46, LINE = 3 * P + C / 2;   // height of the track, and where it stands
const LEGS = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7].flatMap(j => [j * P + C + 4, j * P + C + 100]);   // pillars stand between junctions, on the centre line
const pillar = () => front(5, DECK - 6, (k, w, h) => { rect(k, 0, 0, w, h, '#9A978D'); rect(k, 0, 0, 1, h, '#B5B2A6'); rect(k, 0, h - 2, w, 2, '#6E6C66'); });
function buildRail(w, h, o) {
  const img = canvas(w, h), c = img.getContext('2d'), y0 = -5 * P, y1 = 8 * P;
  const side = front(y1 - y0, 7, (k, w, h) => { rect(k, 0, 0, w, h, '#A7A49A'); rect(k, 0, 0, w, 2, '#C9C6BA'); rect(k, 0, h - 1, w, 1, '#6E6C66'); for (let x = 0; x < w; x += 44) rect(k, x, 0, 1, h, '#7E7C75'); stain(k, w, 2, 180); });
  sideR(c, [o[0], o[1] - DECK + 6], shade(side), LINE + 8, y1); flat(c, o, LINE - 8, y0, 16, y1 - y0, '#8E8C84', DECK);
  for (const [x, f, z] of [[-8, '#C9C6BA', 1], [7, '#C9C6BA', 1], [-4, '#4A4A50', 0], [3, '#4A4A50', 0]]) flat(c, o, LINE + x, y0, 1, y1 - y0, f, DECK + z);
  return img;
}
// The track on the wall with its station, between Jalan Gereja and Jalan Tun Perak. `canopy` goes over the train; `cover` is everything that can hide a person.
function buildLine() {
  const rail = buildRail(W, H, [X0, Y0]), canopy = canvas(W, H), cover = canvas(W, H), o = [X0, Y0], y = C + 2, L = B - 6, r = rail.getContext('2d'), c = canopy.getContext('2d'), z = DECK - 4;
  const up = h => [o[0], o[1] - h], slab = n => front(n, 6, g => { rect(g, 0, 0, n, 6, '#C9C6BA'); rect(g, 0, 5, n, 1, '#7E7C75'); });
  for (const x of [LINE - 24, LINE + 9]) { box(r, up(z), x, y, 15, L, slab(15), slab(L), '#9A9CA4', '#E8B923'); }
  const glass = front(L, 9, g => { for (let x = 0; x < L; x += 9) { rect(g, x, 0, 8, 9, 'rgba(143,179,196,.55)'); rect(g, x, 0, 8, 1, '#E6E9EC'); } }); sideR(c, up(z + 6), glass, LINE + 24, y + L);
  for (let k = 4; k < L; k += 24) for (const x of [LINE - 20, LINE + 20]) { const a = o[0] + x - y - k, b = o[1] + (x + y + k) / 2 - z - 6; rect(c, a, b - 22, 2, 22, '#E6E9EC'); }
  for (let k = 0; k < 54; k++) { const h = z + 28 + Math.round(Math.sin((k + 2) / 57 * Math.PI) * 9); flat(c, o, LINE - 27 + k, y - 4, 2, L + 8, k % 9 === 8 ? '#8E98A4' : k < 27 ? '#D6DDE6' : '#B4BEC9', h); }   // curved roof
  const name = front(L, 10, g => { rect(g, 8, 0, L - 16, 10, '#1F3F8C'); word(g, 'PLAZA RAKYAT', L / 2, 8, '#FFF8E0'); }); sideR(c, up(z + 18), name, LINE + 25, y + L);
  const all = cover.getContext('2d'); all.drawImage(rail, 0, 0); all.drawImage(canopy, 0, 0);
  return { rail, canopy, cover };
}
// The train: three cars, red and blue on white. Its picture is the same all along the line.
function buildTrain() {
  const car = front(52, 13, (c, w, h) => { rect(c, 0, 0, w, h, '#E6E9EC'); rect(c, 0, 0, w, 1, '#B5BCC4'); rect(c, 2, 3, w - 4, 5, '#26304E'); for (let x = 3; x < w - 6; x += 6) rect(c, x, 4, 4, 3, '#FFF3B0'); for (const x of [13, 34]) { rect(c, x, 2, 6, 10, '#C9D0D6'); rect(c, x + 1, 4, 4, 4, '#FFF3B0'); } rect(c, 0, 9, w, 2, '#1F3F8C'); rect(c, 0, 11, w, 1, '#B3241C'); });
  const end = front(11, 13, (c, w, h) => { rect(c, 0, 0, w, h, '#E6E9EC'); rect(c, 1, 2, w - 2, 5, '#26304E'); rect(c, 0, 9, w, 2, '#1F3F8C'); rect(c, 1, 8, 2, 1, '#FFF8C8'); rect(c, w - 3, 8, 2, 1, '#FFF8C8'); });
  const k = canvas(190, 120), c = k.getContext('2d'), o = [170, 20];
  for (let n = 0; n < 3; n++) box(c, o, 0, n * 54, 11, 52, end, car, '#C3C9CF', '#F4F6F7');
  return { img: k, len: 160, at: u => [Math.round(X0 + LINE - 5 - u - o[0]), Math.round(Y0 + (LINE - 5 + u) / 2 - DECK - o[1])], from: -5 * P, to: 5 * P };
}

// Street furniture, drawn in depth order with the people.
function props() {
  const out = [], add = (x, y, img, ax, ay, night) => { const a = sx(x, y), b = sy(x, y); if (a > -20 && a < W + 20 && b > 0 && b < H - 1) out.push({ x, y, img, ax, ay, night }); };
  const glow = front(44, 50, c => {   // a soft halo around the bulb; its light on the street is in `pools`
    const g = c.createRadialGradient(22, 8, 0, 22, 8, 15); g.addColorStop(0, 'rgba(255,240,200,.95)'); g.addColorStop(.25, 'rgba(255,214,140,.5)'); g.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = g; c.fillRect(0, 0, 44, 30);
  }), lamp = front(44, 50, c => {
    rect(c, 21, 6, 2, 42, '#5B5A60'); rect(c, 18, 4, 8, 3, '#5B5A60'); rect(c, 19, 7, 6, 2, '#FFF3B0');
  });
  const stop = front(34, 32, c => {   // bus shelter
    rect(c, 2, 4, 30, 4, '#3F7CC4'); rect(c, 2, 8, 30, 1, '#244E80'); rect(c, 4, 9, 2, 21, '#B9C7E6'); rect(c, 28, 9, 2, 21, '#B9C7E6'); rect(c, 7, 10, 20, 12, 'rgba(185,199,230,.35)'); rect(c, 8, 22, 18, 2, '#C29A4C'); rect(c, 9, 24, 1, 5, '#16161D'); rect(c, 24, 24, 1, 5, '#16161D');
    rect(c, 10, 0, 14, 8, '#FFE14A'); word(c, 'BAS', 17.5, 7, '#16161D');
  });
  const light = front(8, 33, c => { rect(c, 3, 10, 2, 23, '#E8B923'); for (let y = 13; y < 33; y += 6) rect(c, 3, y, 2, 3, '#16161D'); rect(c, 1, 0, 6, 12, '#16161D'); rect(c, 3, 1, 2, 2, '#5A1E1E'); rect(c, 3, 5, 2, 2, '#5A4A1E'); rect(c, 3, 9, 2, 2, '#3BE08A'); });
  const bikes = ['#B3241C', '#1F5FA8', '#E8B923', '#2A2A32'].map(f => front(13, 10, c => { rect(c, 1, 6, 4, 4, '#0B0B10'); rect(c, 8, 6, 4, 4, '#0B0B10'); rect(c, 2, 7, 2, 2, '#8E8C85'); rect(c, 9, 7, 2, 2, '#8E8C85'); rect(c, 3, 4, 7, 3, f); rect(c, 2, 3, 5, 2, '#16161D'); rect(c, 9, 1, 1, 4, '#8E8C85'); rect(c, 8, 1, 3, 1, '#16161D'); }));
  const phone = front(12, 26, c => { rect(c, 0, 0, 12, 26, '#E07A2A'); rect(c, 1, 4, 10, 16, '#9FD0E6'); rect(c, 4, 8, 4, 6, '#16161D'); rect(c, 0, 0, 12, 3, '#B5541A'); });
  const stall = front(26, 26, c => { for (let i = 0; i < 6; i++) rect(c, 1 + i * 4, 2 + Math.abs(i - 2.5), 4, 6, i % 2 ? '#FBFAF6' : '#D93A2F'); rect(c, 12, 8, 2, 10, '#8E8C85'); rect(c, 4, 16, 18, 8, '#B9C7E6'); rect(c, 4, 16, 18, 2, '#FFE9A0'); rect(c, 6, 24, 3, 2, '#16161D'); rect(c, 17, 24, 3, 2, '#16161D'); });
  const sign = s => front(s.length * 6 + 6, 24, (c, w) => { rect(c, w / 2 - 1, 9, 2, 15, '#8E8C85'); rect(c, 0, 0, w, 10, '#14532D'); word(c, s, w / 2, 8, '#FBFAF6'); });
  for (let i = -8; i <= 12; i++) for (let j = -8; j <= 12; j++) { const x = i * P, y = j * P; add(x + C + 44, y + 2, lamp, 22, 48, glow); add(x + 2, y + C + 70, lamp, 22, 48, glow); }
  // the 2010 school bus stop is on Jalan Tun Perak; the others stand where buses pull up most
  add(C + 60, P + 2, stop, 17, 30); add(2 * P + C + 50, 2, stop, 17, 30); add(3 * P + 2, -P + C + 60, stop, 17, 30); add(2 * P + 2, P + C + 60, stop, 17, 30);
  for (let i = -8; i <= 12; i++) for (let j = -8; j <= 12; j++) {
    add(i * P + C - 3, j * P + C - 3, light, 4, 32);
    if ((i + j * 2) % 4 === 1) for (let n = 0; n < 4; n++) add(i * P + C + 66 + n * 7, j * P + S - 4, bikes[(n + i + 12) % 4], 6, 9);   // motorbikes along the kerb
  }
  const leg = canvas(14, DECK + 10); box(leg.getContext('2d'), [6, DECK], 0, 0, 5, 5, pillar(), pillar(), '#9A978D', '#9A978D'); for (const y of LEGS) add(LINE, y, leg, 6, DECK + 2);
  add(P + C + 24, P + 1, phone, 6, 25); add(3 * P + 1, -P + C + 24, phone, 6, 25); add(2 * P + C + 20, 2 * P + 1, phone, 6, 25);
  add(P + 1, C + 84, stall, 13, 25); add(C + 24, 2 * P + 1, stall, 13, 25); add(P + C + 84, 2 * P + 1, stall, 13, 25); add(3 * P + 1, P + C + 84, stall, 13, 25);
  const name = (s, x, y) => { const k = sign(s); add(x, y, k, k.width / 2, 23); };
  name('JLN TUN PERAK', P + 8, P + C - 4); name('JLN HANG LEKIU', P + C - 2, P - 22); name('JLN RAJA CHULAN', 2 * P + C - 2, C + 34); name('JLN GEREJA', 2 * P - 34, C - 2); name('JLN TUN H.S. LEE', C - 2, P + C + 70); name('JLN PUDU', 3 * P + 3, -P + C + 84);
  return out;
}

// ---------- traffic ----------
// Four headings: +x, -x, +y, -y. The long side is drawn once and the visible end shows the front or the back.
function vehicle(len, wid, h, side, ends, roof, top) {
  const out = {};
  for (const axis of ['x', 'y']) for (const dir of [1, -1]) {
    const k = canvas(len + wid + 40, h + (len + wid) / 2 + 24), beam = canvas(k.width, k.height), b = beam.getContext('2d'), c = k.getContext('2d'), dx = axis === 'x' ? len : wid, dy = axis === 'x' ? wid : len, o = [dy + 20, h + 4];
    flat(c, o, 1, 2, dx + 1, dy + 1, 'rgba(0,0,0,.35)');
    const end = ends[dir > 0 ? 0 : 1];
    const flip = img => { const f = canvas(img.width, img.height), q = f.getContext('2d'); q.translate(img.width, 0); q.scale(-1, 1); q.drawImage(img, 0, 0); return f; };
    const long = (axis === 'x') === (dir > 0) ? side : flip(side);   // "side" has its front on the right
    box(c, o, 0, 0, dx, dy, axis === 'x' ? long : end, axis === 'x' ? end : long, roof, top);
    if (dir > 0) for (let i = 0; i < 18; i++) axis === 'x' ? flat(b, o, dx + i, 1 - i * .2, 1, dy - 2 + i * .4, `rgba(255,243,176,${.3 - i * .016})`) : flat(b, o, 1 - i * .2, dy + i, dx - 2 + i * .4, 1, `rgba(255,243,176,${.3 - i * .016})`);
    out[axis + dir] = { img: k, night: beam, ax: o[0] + dx / 2 - dy / 2, ay: o[1] + (dx + dy) / 4 };   // anchor = middle of its footprint
  }
  return { len, views: out };
}
export function buildTraffic() {
  const wheel = (c, x, h) => { rect(c, x, h - 4, 6, 4, '#0B0B10'); rect(c, x + 2, h - 3, 2, 2, '#8E8C85'); };
  const bus = (body, band) => vehicle(44, 16, 21,
    front(44, 21, (c, w, h) => { rect(c, 0, 0, w, h - 2, body); rect(c, 0, 10, w, 3, band); for (let x = 2; x < 34; x += 7) rect(c, x, 3, 5, 6, '#FFF3B0'); rect(c, 37, 3, 6, 7, '#CFE3FF'); rect(c, 30, 11, 5, 8, '#2A2230'); wheel(c, 5, h); wheel(c, 35, h); }),
    [front(16, 21, (c, w, h) => { rect(c, 0, 0, w, h - 1, body); rect(c, 1, 0, w - 2, 3, '#16161D'); rect(c, 3, 1, w - 6, 1, '#FFE14A'); rect(c, 1, 4, w - 2, 7, '#CFE3FF'); rect(c, 0, 12, w, 2, band); rect(c, 1, 15, 3, 2, '#FFF8C8'); rect(c, w - 4, 15, 3, 2, '#FFF8C8'); }),
      front(16, 21, (c, w, h) => { rect(c, 0, 0, w, h - 1, body); rect(c, 2, 4, w - 4, 6, '#3A4058'); rect(c, 0, 12, w, 2, band); rect(c, 1, 15, 3, 2, '#FF3B30'); rect(c, w - 4, 15, 3, 2, '#FF3B30'); })], body, band);
  const car = (body, taxi) => vehicle(26, 13, 11,
    front(26, 11, (c, w, h) => { rect(c, 0, 5, w, 5, body); rect(c, 4, 0, 16, 6, body); rect(c, 6, 1, 5, 4, '#9FC3E6'); rect(c, 13, 1, 5, 4, '#9FC3E6'); if (taxi) rect(c, 0, 7, w, 2, '#FBFAF6'); wheel(c, 3, h); wheel(c, 17, h); }),
    [front(13, 11, (c, w, h) => { rect(c, 0, 5, w, 5, body); rect(c, 1, 0, w - 2, 6, body); rect(c, 2, 1, w - 4, 4, '#9FC3E6'); rect(c, 1, 6, 2, 2, '#FFF8C8'); rect(c, w - 3, 6, 2, 2, '#FFF8C8'); }),
      front(13, 11, (c, w, h) => { rect(c, 0, 5, w, 5, body); rect(c, 1, 0, w - 2, 6, body); rect(c, 2, 1, w - 4, 4, '#3A4058'); rect(c, 1, 6, 2, 2, '#FF3B30'); rect(c, w - 3, 6, 2, 2, '#FF3B30'); })], body, body);
  // the durian lorry: green body, a heap of spiky fruit behind the cab
  const heap = (c, w) => { for (let x = 0; x < w; x += 5) for (let y = 0; y < 2; y++) { rect(c, x + y * 2, 4 - y * 4, 5, 5, '#6F7A24'); rect(c, x + y * 2 + 1, 4 - y * 4, 3, 3, '#A3AE3C'); rect(c, x + y * 2 + 2, 5 - y * 4, 1, 1, '#5A641C'); } };
  const durian = vehicle(36, 15, 17,
    front(36, 17, (c, w, h) => { heap(c, 22); rect(c, 0, 8, 25, 6, '#2C6B3F'); rect(c, 0, 8, 25, 1, '#E8B923'); rect(c, 26, 2, 10, 12, '#2C6B3F'); rect(c, 28, 4, 6, 4, '#9FC3E6'); wheel(c, 4, h); wheel(c, 27, h); }),
    [front(15, 17, (c, w, h) => { rect(c, 0, 2, w, h - 3, '#2C6B3F'); rect(c, 1, 4, w - 2, 5, '#CFE3FF'); rect(c, 1, 11, 2, 2, '#FFF8C8'); rect(c, w - 3, 11, 2, 2, '#FFF8C8'); rect(c, 0, 10, w, 1, '#E8B923'); }),
      front(15, 17, (c, w, h) => { heap(c, 12); rect(c, 0, 8, w, 8, '#2C6B3F'); rect(c, 0, 8, w, 1, '#E8B923'); rect(c, 1, 12, 2, 2, '#FF3B30'); rect(c, w - 3, 12, 2, 2, '#FF3B30'); })], '#7E8A2C', '#A3AE3C');
  // scooters: short, step-through floor, front leg shield, handlebar up high; the rider is drawn once, on the long side
  const moto = (body, shirt, helmet, rider = true) => vehicle(14, 3, 18,
    front(14, 18, (c, w, h) => {
      for (const x of [0, 10]) { rect(c, x, h - 4, 4, 4, '#0B0B10'); rect(c, x + 1, h - 3, 2, 2, '#8E8C85'); }
      rect(c, 0, h - 9, 6, 5, body); rect(c, 1, h - 10, 5, 1, '#2A2A30'); rect(c, 0, h - 8, 1, 1, '#FF3B30');
      rect(c, 4, h - 6, 7, 2, body); rect(c, 10, h - 13, 3, 9, body); rect(c, 13, h - 11, 1, 2, '#FFF8C8');
      rect(c, 11, h - 17, 1, 4, '#2A2A30'); rect(c, 9, h - 18, 5, 1, '#2A2A30');
      if (rider) { rect(c, 3, h - 14, 2, 4, '#2E3550'); rect(c, 3, 3, 4, 6, shirt); rect(c, 6, 4, 4, 1, shirt); rect(c, 3, 0, 4, 3, helmet); rect(c, 6, 1, 1, 1, '#1B2036'); }
    }),
    [front(3, 18, (c, w, h) => { rect(c, 0, h - 18, 3, 1, '#2A2A30'); rect(c, 1, h - 17, 1, 4, '#2A2A30'); rect(c, 0, h - 13, 3, 9, body); rect(c, 1, h - 11, 1, 2, '#FFF8C8'); rect(c, 1, h - 4, 1, 4, '#0B0B10'); }),
      front(3, 18, (c, w, h) => { rect(c, 0, h - 9, 3, 5, body); rect(c, 1, h - 8, 1, 1, '#FF3B30'); rect(c, 1, h - 4, 1, 4, '#0B0B10'); })], 'rgba(0,0,0,0)', 'rgba(0,0,0,0)');
  return {
    durian,
    // each bike also comes bare (.bare), for the wall to seat one of its city characters on it
    motos: [['#D93A2F', '#3F7CC4', '#FBFAF6'], ['#1F3F8C', '#F2E3B8', '#E0B23C'], ['#E9EBE6', '#7A2B3A', '#D93A2F'], ['#2C6B3F', '#FBFAF6', '#16161D'], ['#E0B23C', '#E77BA0', '#3F7CC4']].map(a => Object.assign(moto(...a), { bare: moto(...a, false) })),
    buses: [bus('#E77BA0', '#FBFAF6'), bus('#3F7CC4', '#FBFAF6'), bus('#F2E3B8', '#D93A2F'), bus('#E9EBE6', '#1F3F8C')],   // pink mini bus first, the last is today's white and blue
    cars: [car('#D93A2F', true), car('#FBFAF6'), car('#8FA3CC'), car('#7A2B3A'), car('#E0B23C')]
  };
}
