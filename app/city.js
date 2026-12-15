// The isometric KL night city for the DAG room. Everything is drawn in code, in art pixels (Z screen pixels each).
// World units: x runs down-right on screen (south-east), y runs down-left (south-west), so north is up, as on the walking map.
// Streets follow the real order around Muzium Telekom (OpenStreetMap, see design/map), straightened into a grid with one road every P units:
//   along x:  j = 0 Jalan Gereja, 1 Jalan Tun Perak, 2 Lebuh Pasar Besar
//   along y:  i = 0 Jalan Tun H.S. Lee, 1 Jalan Hang Lekiu, 2 Jalan Raja Chulan, 3 Jalan Pudu
export const Z = 1.5, W = 1386, H = 201, WALLS = [[0, 332], [332, 974], [974, 1386]];
export const P = 176, S = 14, R = 34, C = S * 2 + R;   // pitch, pavement, road, whole corridor
const X0 = 477, Y0 = -120;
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
  }
}
// Puts a flat front on a building side: the left side follows x, the right side follows y.
function sideL(c, o, img, x, y) { for (let i = 0; i < img.width; i++) c.drawImage(img, i, 0, 1, img.height, o[0] + x - y + i, Math.round(o[1] + (x + y + i) / 2) - img.height, 1, img.height); }
function sideR(c, o, img, x, y) { for (let i = 0; i < img.width; i++) c.drawImage(img, i, 0, 1, img.height, o[0] + x - y + i, Math.round(o[1] + (x + y - i) / 2) - img.height, 1, img.height); }
const shade = img => { const k = canvas(img.width, img.height), c = k.getContext('2d'); c.drawImage(img, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(7,14,36,.28)'; c.fillRect(0, 0, k.width, k.height); return k; };
function box(c, o, x, y, dx, dy, left, right, roof, edge) {
  const h = left.height;
  flat(c, o, x, y, dx, dy, edge, h); flat(c, o, x + 2, y + 2, dx - 4, dy - 4, roof, h);
  sideL(c, o, left, x, y + dy); sideR(c, o, shade(right), x + dx, y + dy);
}
const front = (w, h, paint) => { const k = canvas(w, h); paint(k.getContext('2d'), w, h); return k; };
const LIT = ['#FFE9A0', '#FFD56B', '#FFF3B0'], DARK = '#1B2036';
const lit = p => (rand() < p ? LIT[Math.floor(rand() * 3)] : DARK);

// ---------- buildings ----------
// KL shophouse: five-foot way and lit shop below, shuttered windows above.
const PAINT = [['#B5654F', '#F0D3B0'], ['#4F868C', '#D9ECE6'], ['#C29A4C', '#FBEBC0'], ['#8674A8', '#E6DDF4'], ['#668A60', '#E2EFD2'], ['#C77F8E', '#FBE0E2'], ['#5C79AE', '#DCE6F8']];
const SIGNS = ['#14532D', '#A3241B', '#1D4FB8', '#8A5A12'];
const shop = (w, h, k, name) => front(w, h, c => {
  const [wall, trim] = PAINT[k % PAINT.length];
  rect(c, 0, 0, w, h, wall); rect(c, 0, 0, w, 3, trim); rect(c, 0, 4, w, 1, 'rgba(22,22,29,.35)');
  const n = Math.max(2, Math.floor(w / 11));
  for (let i = 0; i < n; i++) {
    const x = Math.round((i + .5) * w / n) - 3, g = lit(.62);
    rect(c, x - 1, 7, 8, 14, trim); rect(c, x, 8, 6, 12, g); rect(c, x + 3, 8, 1, 12, trim); rect(c, x, 13, 6, 1, trim);
  }
  rect(c, 0, h - 23, w, 9, SIGNS[k % 4]); if (name) word(c, name, w / 2, h - 16, '#FFF8E0');
  rect(c, 0, h - 14, w, 14, '#2A2230');
  rect(c, 3, h - 12, w - 6, 12, k % 5 === 3 ? '#8E8C85' : '#FFD98A');
  if (k % 5 === 3) for (let y = h - 11; y < h; y += 2) rect(c, 3, y, w - 6, 1, '#6B6963');   // shutter down
  else { for (let x = 6; x < w - 6; x += 5) rect(c, x, h - 9 + (x % 2), 3, 3, SIGNS[(x + k) % 4]); rect(c, 3, h - 5, w - 6, 1, '#8A5A2A'); rect(c, w / 2 - 3, h - 10, 6, 10, '#5A3220'); }
  rect(c, 0, h - 14, 3, 14, trim); rect(c, w - 3, h - 14, 3, 14, trim);
});
const tower = (w, h, wall, line, p = .5) => front(w, h, c => {
  rect(c, 0, 0, w, h, wall);
  for (let y = 4; y < h - 12; y += 7) { rect(c, 0, y + 5, w, 1, line); for (let x = 3; x < w - 4; x += 6) rect(c, x, y, 4, 4, lit(p)); }
  rect(c, 0, h - 11, w, 11, '#16161D'); for (let x = 3; x < w - 6; x += 9) rect(c, x, h - 9, 7, 9, '#FFE9A0');
});
const museum = (w, h, name) => front(w, h, c => {
  rect(c, 0, 0, w, h, '#E9DFC6'); rect(c, 0, 0, w, 4, '#FBFAF6'); rect(c, 0, 5, w, 1, '#A89C7C');
  for (let x = 6; x < w - 8; x += 12) { rect(c, x, 9, 7, 10, '#2B3557'); rect(c, x + 1, 10, 5, 8, lit(.7)); rect(c, x, h - 17, 7, 17, '#2B3557'); rect(c, x + 1, h - 15, 5, 15, lit(.8)); }
  for (let x = 1; x < w; x += 12) { rect(c, x, 6, 3, h - 6, '#FBFAF6'); rect(c, x + 3, 6, 1, h - 6, '#B9AD8C'); }
  if (name) { rect(c, 4, 21, w - 8, 10, '#1D4FB8'); word(c, name, w / 2, 29, '#FBFAF6'); }
});
const puduraya = (w, h, name) => front(w, h, c => {
  rect(c, 0, 0, w, h, '#B9A98A');
  for (let y = 15; y < h - 16; y += 8) { rect(c, 0, y, w, 4, '#4A3B2A'); for (let x = 3; x < w - 3; x += 6) rect(c, x, y + 1, 4, 2, lit(.6)); }
  rect(c, 0, h - 14, w, 14, '#16161D'); for (let x = 4; x < w - 10; x += 16) { rect(c, x, h - 12, 12, 12, '#3A4058'); rect(c, x, h - 12, 12, 3, '#FFE14A'); }
  rect(c, 3, 1, w - 6, 12, '#D93A2F'); word(c, name, w / 2, 10, '#FFF8E0');
});

function tree(c, x, y, r = 11) {
  rect(c, x - 1, y - 9, 3, 9, '#4A3222');
  for (const [dx, dy, q, f] of [[0, 0, r, '#16382B'], [-3, -3, r - 3, '#1F4F38'], [-4, -5, r - 6, '#2F6E48']])
    for (let j = -q; j <= q; j++) { const w = Math.floor(Math.sqrt(q * q - j * j) + (j & 1)); rect(c, x + dx - w, y - 9 - r * .7 + dy + j * .8, w * 2 + 1, 1, f); }
  for (let i = 0; i < r; i++) rect(c, x - r * .6 + rand() * r, y - 14 - rand() * r, 2, 1, '#4C9460');
}

// What stands on each block, by its place in the grid "i,j": east of road i, south of road j. Coordinates are 0 to B inside the block; the near corner is (B, B).
const NAMES = { '0,0': ['BATIK', 'FOTO', 'KASET', 'EMAS', 'TEH'], '0,1': ['KOPI', 'BUKU', 'RADIO', 'GITAR', 'MAMAK'], '1,-1': ['ROTI', 'JAM', 'SURAT', 'CETAK', 'KAIN'], '3,-2': ['HOTEL', 'TIKET', 'KOPI', 'BEG', 'TEKSI'] };
function shophouses(c, o, names, k) {
  const roofs = ['#8A4A38', '#6E3F38', '#7C5844'], D = 36;
  const put = (x, y, dx, dy, i, h) => { box(c, o, x, y, dx, dy, shop(dx, h, i + k, names[i]), shop(dy, h, i + k, names[i]), roofs[(i + k) % 3], PAINT[(i + k) % 7][1]); flat(c, o, x + dx / 2 - 1, y + 2, 2, dy - 4, '#B5654F', h); };
  put(B - D, 6, D, 35, 0, 44); put(B - D, 41, D, 35, 1, 48);      // right-hand row, far to near
  put(6, B - D, 35, D, 2, 46); put(41, B - D, 35, D, 3, 43);      // left-hand row
  put(B - D, B - D, D, D, 4, 52);                                 // corner lot
}
const BLOCKS = {
  '1,0': (c, o) => {
    tree(c, o[0], o[1] + 10, 9);
    box(c, o, 14, 14, 96, 96, museum(96, 42, 'MUZIUM TELEKOM'), museum(96, 42, 'MUZIUM TELEKOM'), '#B9AD8C', '#FBFAF6');
    box(c, [o[0], o[1] - 42], 40, 40, 44, 44, front(44, 9, (k, w, h) => { rect(k, 0, 0, w, h, '#FBFAF6'); for (let x = 3; x < w - 4; x += 7) rect(k, x, 2, 5, 5, lit(.8)); }), front(44, 9, (k, w, h) => { rect(k, 0, 0, w, h, '#FBFAF6'); for (let x = 3; x < w - 4; x += 7) rect(k, x, 2, 5, 5, lit(.8)); }), '#D8CCAA', '#FBFAF6');
  },
  '3,-1': (c, o) => {
    tree(c, o[0], o[1] + 12, 9);
    box(c, o, 22, 22, 88, 88, puduraya(88, 54, 'PUDURAYA'), puduraya(88, 54, 'HENTIAN BAS'), '#8E8066', '#D8CCAA');
    box(c, [o[0], o[1] - 54], 50, 34, 30, 24, tower(30, 22, '#A99B7E', '#6E6248'), tower(24, 22, '#A99B7E', '#6E6248'), '#8E8066', '#D8CCAA');
  },
  // Bukit Nanas and KL Tower
  '2,-1': (c, o) => {
    flat(c, o, 0, 0, B, B, '#1C4234'); flat(c, o, 4, 4, B - 8, B - 8, '#225040');
    for (const [x, y] of [[14, 40], [40, 12]]) tree(c, o[0] + x - y, o[1] + (x + y) / 2, 10);
    const x = o[0], y = o[1] + 76;
    rect(c, x - 10, y - 8, 21, 8, '#6F83B4'); for (let i = -8; i < 9; i += 4) rect(c, x + i, y - 6, 2, 4, '#FFE9A0');
    rect(c, x - 3, y - 70, 7, 63, '#8FA3CC'); rect(c, x - 3, y - 70, 2, 63, '#B9C7E6'); rect(c, x + 2, y - 70, 2, 63, '#6F83B4');
    rect(c, x - 7, y - 74, 15, 4, '#8FA3CC'); rect(c, x - 11, y - 80, 23, 6, '#B9C7E6'); rect(c, x - 10, y - 78, 21, 2, '#FFE14A'); rect(c, x - 8, y - 83, 17, 3, '#8FA3CC'); rect(c, x, y - 96, 1, 13, '#B9C7E6'); rect(c, x, y - 97, 1, 2, '#FF5A4A');
    for (const [a, b] of [[10, 22], [24, 10], [30, 34], [52, 8], [8, 54]]) tree(c, o[0] + a - b, o[1] + (a + b) / 2 + 4, 8);
  },
  // school field
  '2,0': (c, o) => {
    flat(c, o, 0, 0, B, B, '#2B5A3C'); for (let i = 0; i < B; i += 16) flat(c, o, i, 0, 8, B, '#316545');
    for (const a of [[12, 12, 90, 1], [12, 101, 90, 1], [12, 12, 1, 90], [101, 12, 1, 90], [12, 56, 90, 1]]) flat(c, o, ...a, '#C9D8C4');
    for (const [x, y] of [[5, 30], [5, 60], [32, 5], [62, 5]]) tree(c, o[0] + x - y, o[1] + (x + y) / 2, 8);
  },
  // Masjid Jamek, where the two rivers meet
  '-1,1': (c, o) => {
    flat(c, o, 0, 0, B, B, '#225040'); flat(c, o, 0, 0, 16, B, '#2F6D9C'); flat(c, o, 16, 0, 2, B, '#8E93A8');
    const side = w => front(w, 18, (k, _, h) => { for (let y = 0; y < h; y++) rect(k, 0, y, w, 1, y % 4 < 2 ? '#FBFAF6' : '#C96F5A'); for (let x = 4; x < w - 6; x += 10) { rect(k, x, 6, 6, 12, '#FFE9A0'); rect(k, x + 1, 5, 4, 1, '#FFE9A0'); } rect(k, 0, 0, w, 2, '#FBFAF6'); });
    box(c, o, 38, 34, 62, 66, side(62), side(66), '#D8CCAA', '#FBFAF6');
    const dome = (x, y, q) => { const a = o[0] + x - y, b = o[1] + (x + y) / 2 - 18; for (let j = 0; j <= q * 1.3; j++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - (j / (q * 1.3)) ** 2)) * q); rect(c, a - w, b - j, w * 2 + 1, 1, '#FBFAF6'); rect(c, a + Math.round(w * .35), b - j, Math.ceil(w * .65) + 1, 1, '#C9C3B2'); } rect(c, a, b - q * 1.3 - 5, 1, 5, '#FFE14A'); };
    dome(58, 50, 8); dome(56, 82, 8); dome(70, 66, 13);
    for (const [x, y] of [[38, 100], [100, 34]]) { const a = o[0] + x - y, b = o[1] + (x + y) / 2; for (let j = 0; j < 46; j++) rect(c, a - 3, b - j, 7, 1, j % 5 < 2 ? '#C96F5A' : '#FBFAF6'); rect(c, a - 4, b - 36, 9, 2, '#FBFAF6'); rect(c, a - 2, b - 49, 5, 3, '#FBFAF6'); rect(c, a, b - 53, 1, 4, '#FFE14A'); }
    for (const [x, y] of [[106, 58], [106, 84], [62, 108], [84, 108]]) tree(c, o[0] + x - y, o[1] + (x + y) / 2, 7);
  },
  // Medan Pasar and its clock tower
  '0,2': (c, o) => {
    flat(c, o, 0, 0, B, B, '#7A6A5A'); for (let k = 0; k < B; k += 10) { flat(c, o, k, 0, 1, B, '#6B5C4E'); flat(c, o, 0, k, B, 1, '#6B5C4E'); }
    const tow = front(12, 40, (k, w, h) => { rect(k, 0, 0, w, h, '#F2E3B8'); rect(k, 0, 0, w, 3, '#D9A441'); rect(k, 2, 5, 8, 8, '#16161D'); rect(k, 3, 6, 6, 6, '#FFF8E0'); rect(k, 5, 7, 1, 3, '#16161D'); rect(k, 5, 9, 3, 1, '#16161D'); for (let y = 16; y < h; y += 6) rect(k, 2, y, 8, 1, '#D9A441'); });
    flat(c, o, 18, 18, 28, 28, '#8E93A8'); box(c, o, 26, 26, 12, 12, tow, tow, '#D9A441', '#F2E3B8');
    for (const [x, y] of [[10, 60], [60, 10], [90, 40], [40, 90]]) tree(c, o[0] + x - y, o[1] + (x + y) / 2, 8);
  }
};
function plainBlock(i, j) {
  const names = NAMES[`${i},${j}`];
  if (names) return (c, o) => shophouses(c, o, names, Math.abs(i * 3 + j * 2));
  // far behind the walls: office towers, only their lit fronts show
  if (i + j < 0) return (c, o) => box(c, o, 10, 10, B - 14, B - 14, tower(B - 14, 60, '#26335E', '#1B2547', .45), tower(B - 14, 60, '#26335E', '#1B2547', .45), '#1B2547', '#3D4A75');
  return (c, o) => {
    const park = (i + j * 2) % 3 !== 0;
    flat(c, o, 0, 0, B, B, park ? '#1C4234' : '#343A52'); flat(c, o, 3, 3, B - 6, B - 6, park ? '#225040' : '#3A4058');
    if (park) { flat(c, o, B / 2 - 4, 3, 8, B - 6, '#6B6353'); flat(c, o, 3, B / 2 - 4, B - 6, 8, '#6B6353'); flat(c, o, B / 2 - 14, B / 2 - 14, 28, 28, '#6B6353'); flat(c, o, B / 2 - 9, B / 2 - 9, 18, 18, '#2F6D9C'); for (const [x, y] of [[20, 20], [92, 22], [22, 92], [94, 94], [34, 34], [80, 36]]) tree(c, o[0] + x - y, o[1] + (x + y) / 2, 8); }
    else { for (let y = 10; y < B - 10; y += 13) { flat(c, o, 8, y, 34, 1, '#8E93A8'); flat(c, o, B - 42, y, 34, 1, '#8E93A8'); } for (const [x, y, f] of [[12, 24, '#D93A2F'], [12, 50, '#FBFAF6'], [76, 37, '#8FA3CC'], [76, 76, '#E0B23C']]) { const e = front(26, 6, (k, w, h) => rect(k, 0, 0, w, h, f)), g = front(9, 6, (k, w, h) => rect(k, 0, 0, w, h, f)); box(c, o, x, y, 26, 9, e, g, '#9FC3E6', f); } }
  };
}

// ---------- the whole city ----------
export function buildCity() {
  seed = 7;
  const ground = canvas(W, H), g = ground.getContext('2d'), o = [X0, Y0], blocks = [];
  rect(g, 0, 0, W, H, '#070E24');
  for (let i = -5; i <= 7; i++) for (let j = -5; j <= 7; j++) {
    const x = i * P, y = j * P, cx = sx(x + P / 2, y + P / 2), cy = sy(x + P / 2, y + P / 2);
    if (cx < -P || cx > W + P || cy < -P || cy > H + P) continue;
    flat(g, o, x, y, P, P, '#565C78');                                      // pavement
    for (let k = 0; k < P; k += 14) { flat(g, o, x + k, y, 1, C, '#4A5069'); flat(g, o, x, y + k, C, 1, '#4A5069'); }
    flat(g, o, x + S - 1, y, R + 2, P, '#8E93A8'); flat(g, o, x, y + S - 1, P, R + 2, '#8E93A8');   // kerbs
    flat(g, o, x + S, y, R, P, '#262B40'); flat(g, o, x, y + S, P, R, '#262B40');
    for (let k = C + 6; k < P - 6; k += 16) { flat(g, o, x + k, y + S + R / 2 - 1, 8, 1, '#B9BDCC'); flat(g, o, x + S + R / 2 - 1, y + k, 1, 8, '#B9BDCC'); }
    for (let k = 2; k < R - 2; k += 6) for (const q of [1, C - S + 1]) { flat(g, o, x + S + k, y + q, 3, S - 2, '#C9CCD6'); flat(g, o, x + q, y + S + k, S - 2, 3, '#C9CCD6'); }   // zebra crossings
    const b = canvas(B * 2 + 60, B + 150), at = [B + 30, 130];
    (BLOCKS[`${i},${j}`] || plainBlock(i, j))(b.getContext('2d'), at);
    blocks.push({ d: i + j, img: b, x: sx(x + C, y + C) - at[0], y: sy(x + C, y + C) - at[1] });
  }
  return { ground, blocks: blocks.sort((a, b) => a.d - b.d), props: props() };
}

// Street furniture, drawn in depth order with the people.
function props() {
  const out = [], add = (x, y, img, ax, ay) => { const a = sx(x, y), b = sy(x, y); if (a > -20 && a < W + 20 && b > 0 && b < H + 40) out.push({ x, y, img, ax, ay }); };
  const lamp = front(44, 50, c => {
    for (let y = 8; y < 48; y++) { const w = 3 + (y - 8) * .42; rect(c, 22 - w, y, Math.round(w * 2), 1, `rgba(255,236,170,${.2 - y * .0028})`); }
    rect(c, 21, 6, 2, 42, '#16161D'); rect(c, 18, 4, 8, 3, '#16161D'); rect(c, 19, 7, 6, 2, '#FFF3B0');
  });
  const stop = front(34, 32, c => {   // bus shelter
    rect(c, 2, 4, 30, 4, '#3F7CC4'); rect(c, 2, 8, 30, 1, '#244E80'); rect(c, 4, 9, 2, 21, '#B9C7E6'); rect(c, 28, 9, 2, 21, '#B9C7E6'); rect(c, 7, 10, 20, 12, 'rgba(185,199,230,.35)'); rect(c, 8, 22, 18, 2, '#C29A4C'); rect(c, 9, 24, 1, 5, '#16161D'); rect(c, 24, 24, 1, 5, '#16161D');
    rect(c, 10, 0, 14, 8, '#FFE14A'); word(c, 'BAS', 17.5, 7, '#16161D');
  });
  const phone = front(12, 26, c => { rect(c, 0, 0, 12, 26, '#E07A2A'); rect(c, 1, 4, 10, 16, '#9FD0E6'); rect(c, 4, 8, 4, 6, '#16161D'); rect(c, 0, 0, 12, 3, '#B5541A'); });
  const stall = front(26, 26, c => { for (let i = 0; i < 6; i++) rect(c, 1 + i * 4, 2 + Math.abs(i - 2.5), 4, 6, i % 2 ? '#FBFAF6' : '#D93A2F'); rect(c, 12, 8, 2, 10, '#8E8C85'); rect(c, 4, 16, 18, 8, '#B9C7E6'); rect(c, 4, 16, 18, 2, '#FFE9A0'); rect(c, 6, 24, 3, 2, '#16161D'); rect(c, 17, 24, 3, 2, '#16161D'); });
  const sign = s => front(s.length * 6 + 6, 24, (c, w) => { rect(c, w / 2 - 1, 9, 2, 15, '#8E8C85'); rect(c, 0, 0, w, 10, '#14532D'); word(c, s, w / 2, 8, '#FBFAF6'); });
  for (let i = -4; i <= 5; i++) for (let j = -4; j <= 5; j++) { const x = i * P, y = j * P; add(x + C + 44, y + 2, lamp, 22, 48); add(x + 2, y + C + 70, lamp, 22, 48); }
  // the 2010 school bus stop is on Jalan Tun Perak; the others stand where buses pull up most
  add(C + 60, P + 2, stop, 17, 30); add(2 * P + C + 50, 2, stop, 17, 30); add(3 * P + 2, -P + C + 60, stop, 17, 30); add(2 * P + 2, P + C + 60, stop, 17, 30);
  add(P + C + 24, P + 1, phone, 6, 25); add(3 * P + 1, -P + C + 24, phone, 6, 25); add(2 * P + C + 20, 2 * P + 1, phone, 6, 25);
  add(P + 1, C + 84, stall, 13, 25); add(C + 24, 2 * P + 1, stall, 13, 25); add(P + C + 84, 2 * P + 1, stall, 13, 25); add(3 * P + 1, P + C + 84, stall, 13, 25);
  const name = (s, x, y) => { const k = sign(s); add(x, y, k, k.width / 2, 23); };
  name('JLN TUN PERAK', P + C + 34, P + C - 2); name('JLN HANG LEKIU', P + C - 2, P - 22); name('JLN RAJA CHULAN', 2 * P + C - 2, C + 34); name('JLN GEREJA', 2 * P - 34, C - 2); name('JLN TUN H.S. LEE', C - 2, P + C + 70); name('JLN PUDU', 3 * P + 3, -P + C + 84);
  return out;
}

// ---------- traffic ----------
// Four headings: +x, -x, +y, -y. The long side is drawn once and the visible end shows the front or the back.
function vehicle(len, wid, h, side, ends, roof, top) {
  const out = {};
  for (const axis of ['x', 'y']) for (const dir of [1, -1]) {
    const k = canvas(len + wid + 40, h + (len + wid) / 2 + 24), c = k.getContext('2d'), dx = axis === 'x' ? len : wid, dy = axis === 'x' ? wid : len, o = [dy + 20, h + 4];
    flat(c, o, 1, 2, dx + 1, dy + 1, 'rgba(0,0,0,.35)');
    const end = ends[dir > 0 ? 0 : 1];
    const flip = img => { const f = canvas(img.width, img.height), q = f.getContext('2d'); q.translate(img.width, 0); q.scale(-1, 1); q.drawImage(img, 0, 0); return f; };
    const long = (axis === 'x') === (dir > 0) ? side : flip(side);   // "side" has its front on the right
    box(c, o, 0, 0, dx, dy, axis === 'x' ? long : end, axis === 'x' ? end : long, roof, top);
    if (dir > 0) for (let i = 0; i < 18; i++) axis === 'x' ? flat(c, o, dx + i, 1 - i * .2, 1, dy - 2 + i * .4, `rgba(255,243,176,${.3 - i * .016})`) : flat(c, o, 1 - i * .2, dy + i, dx - 2 + i * .4, 1, `rgba(255,243,176,${.3 - i * .016})`);
    out[axis + dir] = { img: k, ax: o[0] + dx / 2 - dy / 2, ay: o[1] + (dx + dy) / 4 };   // anchor = middle of its footprint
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
  return {
    buses: [bus('#E77BA0', '#FBFAF6'), bus('#3F7CC4', '#FBFAF6'), bus('#F2E3B8', '#D93A2F'), bus('#3E8E6A', '#F2E3B8')],   // pink mini bus first
    cars: [car('#D93A2F', true), car('#FBFAF6'), car('#8FA3CC'), car('#7A2B3A'), car('#E0B23C')]
  };
}
