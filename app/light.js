// The light over the DAG city: one day from dawn to night in DAY ms, the same moment on every screen.
// It works like light in a game. The sun stands on one side: walls that face it are lit, the other walls are in shade, and everything throws a shadow on the street
// that turns and grows during the day. After dark the street lamps, shop fronts and windows take over. People and their buses are never darkened.
const DAY = 300000;
// when (0 to 1); light from the sky; light from the sun or moon; how much of it falls on left walls, right walls, flat ground;
// shadow on the screen: sideways and down, per pixel of height; lamps; sun flashing in the windows
const HOURS = [
  [0, [.40, .45, .66], [.10, .12, .20], [.2, 1, .6], [-1, .25], 1, 0],           // before dawn
  [.1, [.60, .62, .68], [.62, .46, .22], [.05, 1, .65], [-1.25, .25], .35, .6],  // sunrise, sun on the right
  [.2, [.66, .70, .80], [.46, .40, .28], [.12, 1, .8], [-.8, .22], 0, 0],        // morning
  [.38, [.70, .73, .80], [.42, .38, .28], [.3, .9, .85], [-.35, .2], 0, 0],      // noon
  [.46, [.70, .73, .80], [.42, .38, .28], [.9, .3, .85], [.35, .2], 0, 0],
  [.6, [.66, .69, .80], [.46, .40, .27], [1, .1, .8], [.8, .22], 0, 0],          // afternoon, sun on the left
  [.73, [.55, .55, .58], [.78, .50, .14], [1, 0, .62], [1.3, .26], .3, .8],       // last sun
  [.82, [.43, .48, .64], [.20, .14, .08], [1, .2, .6], [1.1, .25], .95, 0],      // dusk
  [.9, [.33, .37, .54], [.12, .15, .20], [1, .1, .7], [.8, .25], 1, 0],          // night, moon on the left
  [1, [.40, .45, .66], [.10, .12, .20], [.2, 1, .6], [-1, .25], 1, 0]
];
const fixed = new URLSearchParams(location.search).get('cahaya');   // dag.html?cahaya=0.72 holds one moment
export function lightNow() {
  const t = fixed !== null ? Math.min(1, Math.max(0, +fixed || 0)) : (Date.now() % DAY) / DAY, n = Math.max(1, HOURS.findIndex(h => h[0] >= t)), a = HOURS[n - 1], b = HOURS[n], k = (t - a[0]) / (b[0] - a[0]);
  const mix = (x, y) => x.map ? x.map((v, i) => mix(v, y[i])) : x + (y - x) * k, [, sky, sun, [left, right, top], cast, lamps, flash] = a.map((v, i) => i ? mix(v, b[i]) : t);
  const on = f => sky.map((v, i) => v + sun[i] * f), ground = on(top);
  // the colour a shadow multiplies the street by: what is left when the sun is taken away, and a little darker
  return { faces: [on(.6), on(left), on(right), ground], sunny: [0, left, right, 0], cast, lamps, flash, shadow: css(ground.map((v, i) => sky[i] / v * .78)) };
}
const css = c => `rgb(${c.map(v => Math.round(Math.min(1, v) * 255))})`;

const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const QUIET = [204, 200, 192], CALM = .06, COLOUR = .92;   // the paint of the city is pulled a little to grey, so people are the strongest colours
// Windows are painted in these colours. By day they are glass, after dark they shine. Shop insides and sign letters keep their colour by day and shine too.
const GLASS = ['#FFE9A0', '#FFD56B', '#FFF3B0'].map(rgb), SHINE = ['#E9B766', '#E9C88A', '#FFF3C8', '#FFF3D0', '#FFF8E0', '#FFF8E8'].map(rgb), near = (list, d, i) => list.some(q => Math.abs(q[0] - d[i]) < 3 && Math.abs(q[1] - d[i + 1]) < 3 && Math.abs(q[2] - d[i + 2]) < 3);

// The city's paint for one colour, and what it does after dark: 0 nothing, 1 glass, 2 shines. Each colour is worked out once; there are few.
const mixed = new Map();
function mixOf(...c) {
  const win = c[0] < 180 ? 0 : near(GLASS, c, 0) ? 1 : near(SHINE, c, 0) ? 2 : 0, q = win === 1 ? [96, 122, 138] : c, grey = q[0] * .3 + q[1] * .59 + q[2] * .11;
  return [...q.map((v, n) => (grey + (v - grey) * COLOUR) * (1 - CALM) + QUIET[n] * CALM), win];
}
// Takes a picture in plain daylight; `img` is the same picture in the light of the moment.
// sides: the same shape, red = which way each pixel faces (80 left, 160 right, 240 up), green = how open it is to the sky (dark close to the street). Without it the whole picture gets one light: `face`.
export function tinted(src, sides, face = 0) {
  const w = src.width, h = src.height, e = { src, w, h, face, img: canvas(w, h) };
  if (!sides) return e;
  const d = src.getContext('2d').getImageData(0, 0, w, h).data, s = sides.getContext('2d').getImageData(0, 0, w, h).data, full = [], win = new Uint8Array(w * h);
  Object.assign(e, { paint: new Uint8ClampedArray(d), own: d, side: new Uint8Array(w * h), open: new Float32Array(w * h), win, out: new ImageData(w, h) });
  for (let p = 0, i = 0; p < w * h; p++, i += 4) if (d[i + 3] > 8) {
    full.push(p); e.out.data[i + 3] = d[i + 3];
    e.side[p] = s[i + 3] > 128 ? Math.round(s[i] / 80) : 0; e.open[p] = s[i + 3] > 128 ? s[i + 1] / 255 : 1;
    const key = d[i] << 16 | d[i + 1] << 8 | d[i + 2]; let m = mixed.get(key); if (!m) mixed.set(key, m = mixOf(d[i], d[i + 1], d[i + 2]));
    e.paint[i] = m[0]; e.paint[i + 1] = m[1]; e.paint[i + 2] = m[2]; win[p] = m[3];
  }
  e.full = Uint32Array.from(full);
  // light spilling from the windows over the wall around them
  const R = 5, blur = (from, step, len, lines, jump) => { const to = new Float32Array(w * h); for (let l = 0; l < lines; l++) { let sum = 0; for (let k = -R; k < len; k++) { if (k + R < len) sum += from[l * jump + (k + R) * step]; if (k - R - 1 >= 0) sum -= from[l * jump + (k - R - 1) * step]; if (k >= 0) to[l * jump + k * step] = sum / (R * 2 + 1); } } return to; };
  e.spill = blur(blur(win.map(v => v && 1), 1, w, h, w), w, h, w, 1);
  return e;
}
const scratch = {};
export function tint(e, l) {
  const c = e.img.getContext('2d');
  if (!e.side) {
    const lay = (mode, f, a = 1) => { c.globalCompositeOperation = mode; c.globalAlpha = a; c.fillStyle = f; c.fillRect(0, 0, e.w, e.h); };
    c.globalAlpha = 1; c.globalCompositeOperation = 'copy'; c.drawImage(e.src, 0, 0);
    lay('saturation', '#808080', 1 - COLOUR); lay('source-over', `rgb(${QUIET})`, CALM); lay('multiply', css(l.faces[e.face]));
    c.globalAlpha = 1; c.globalCompositeOperation = 'destination-in'; c.drawImage(e.src, 0, 0); c.globalCompositeOperation = 'source-over';
    return;
  }
  const { paint, own, side, open, win, spill, full } = e, o = e.out.data, { faces, sunny, lamps, flash } = l;
  for (let n = 0; n < full.length; n++) {
    const p = full[n], i = p * 4, f = faces[side[p]], a = open[p], k = .64 + .36 * a, warm = (1 - a) * lamps * .75, glow = spill[p] * lamps * 95;
    let r = paint[i] * (f[0] * k + warm) + glow, g = paint[i + 1] * (f[1] * k + warm * .74) + glow * .7, b = paint[i + 2] * (f[2] * k + warm * .42) + glow * .3;
    if (win[p]) { const s = win[p] === 1 ? Math.max(lamps, flash * sunny[side[p]]) : lamps; r += (own[i] - r) * s; g += (own[i + 1] - g) * s; b += (own[i + 2] - b) * s; }
    o[i] = r; o[i + 1] = g; o[i + 2] = b;
  }
  // by way of a scratch picture: one that gets raw pixels is kept in slow memory, and this one is drawn 60 times a second
  const size = e.w + 'x' + e.h, raw = scratch[size] ||= canvas(e.w, e.h); raw.getContext('2d', { willReadFrequently: true }).putImageData(e.out, 0, 0);
  c.globalCompositeOperation = 'copy'; c.drawImage(raw, 0, 0);
}
// Lights everything once, then one picture at every step, so a change of light costs nothing you can see.
export function tinter(list) {
  let n = 0; const l = lightNow(); list.forEach(e => tint(e, l));
  return { step: () => { if (fixed === null) tint(list[n++ % list.length], lightNow()); } };
}
// The street as the lamps show it: its own colours in warm light, only where `pools` is painted. Laid over the dark street after dark.
function lamplit(src, pools) {
  const k = canvas(src.width, src.height), c = k.getContext('2d');
  c.drawImage(src, 0, 0); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#FFDCA0'; c.fillRect(0, 0, k.width, k.height); c.globalCompositeOperation = 'destination-in'; c.drawImage(pools, 0, 0);
  return k;
}

// ---------- shadows ----------
// Adds the shadow of an upright block to a path: its outline on the ground, pulled along from its foot (z0) to its top (z1). spots: corners on the screen.
export function castOf(path, spots, z0, z1, [vx, vy]) {
  const all = [z0, Math.min(z1, 120)].flatMap(z => spots.map(([x, y]) => [x + vx * z, y + vy * z])).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = list => { const out = []; for (const p of list) { while (out.length > 1) { const [a, b] = out.slice(-2); if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break; out.pop(); } out.push(p); } return out.slice(0, -1); };
  [...half(all), ...half([...all].reverse())].forEach((p, i) => i ? path.lineTo(...p) : path.moveTo(...p)); path.closePath();
}
const dark = new WeakMap();
const outline = img => { if (!dark.has(img)) { const k = canvas(img.width, img.height), c = k.getContext('2d'); c.drawImage(img, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillRect(0, 0, k.width, k.height); dark.set(img, k); } return dark.get(img); };
// The shadow of a flat picture that stands at (x, y), with its foot at (ax, ay) inside the picture.
export function castImage(c, img, x, y, ax, ay, [vx, vy], stretch = 1) {
  c.save(); c.transform(1, 0, -vx * stretch, -vy * stretch, x, y); c.drawImage(outline(img), -ax, -ay); c.restore();
}
// The street as it looks now: its picture in this light, every shadow that stands still, and the lamps on top. Put together once a second as the sun moves.
// ground: from tinted(); blocks and things: what throws a shadow; pools: where lamp light falls.
export function street(ground, pools, blocks, things = []) {
  const { w, h } = ground, img = canvas(w, h), dim = canvas(w, h), out = img.getContext('2d'), c = dim.getContext('2d'), glow = lamplit(ground.src, pools);
  // in small pieces, one at a time, so no frame has to wait for all of it
  const near = blocks.filter(b => b.z1 - b.z0 > 3 && b.spots.some(([x, y]) => x > -160 && x < w + 160 && y > -60 && y < h + 20)), size = Math.ceil(near.length / 8);
  let l; const part = Math.ceil(things.length / 3), some = n => () => { for (const t of things.slice(n * part, (n + 1) * part)) castImage(c, t.img, t.a, t.b, t.ax, t.ay, l.cast); };
  const work = [
    () => { l = lightNow(); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h); c.fillStyle = '#000'; },
    ...Array.from({ length: 8 }, (_, n) => () => { for (const b of near.slice(n * size, (n + 1) * size)) { const path = new Path2D(); castOf(path, b.spots, b.z0, b.z1, l.cast); c.fill(path); } }),
    some(0), some(1), some(2),
    () => { c.globalCompositeOperation = 'source-in'; c.fillStyle = l.shadow; c.fillRect(0, 0, w, h); tint(ground, l); },
    () => {
      out.globalAlpha = 1; out.globalCompositeOperation = 'copy'; out.drawImage(ground.img, 0, 0); out.globalCompositeOperation = 'multiply'; out.drawImage(dim, 0, 0);
      out.globalCompositeOperation = 'source-over'; out.globalAlpha = l.lamps * .9; out.drawImage(glow, 0, 0);
    }
  ];
  let n = 0; work.forEach(f => f()); if (fixed === null) setInterval(() => work[n++ % work.length](), 110);
  return img;
}
