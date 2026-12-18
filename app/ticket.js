// Tiket Sehala: the final piece as one 1080 x 1920 picture, drawn on the phone (design/tiket-sehala-brief.md, option A).
// Printed lines are drafts until Fariz approves them. Units below are the design's: the ticket is 300 wide.
import { ROUTE, STATIONS, endDot, waitingFor } from './stations.js';

const PRINT = {
  BM: { co: 'SYARIKAT BAS', from: 'DARI · PUDURAYA', to: 'KE ·', type: 'JENIS · SEHALA    TAMBANG · 5 ILHAM', bring: 'Bawa', sound: 'Bunyi malam ini:', wait: 'Aku masih menunggu', holder: 'PEMEGANG TIKET', keep: 'Simpan tiket ini untuk pemeriksaan.' },
  EN: { co: 'BUS COMPANY', from: 'FROM · PUDURAYA', to: 'TO ·', type: 'TYPE · ONE-WAY    FARE · 5 IDEAS', bring: 'Bring', sound: 'Tonight’s sound:', wait: 'I am still waiting for', holder: 'TICKET HOLDER', keep: 'Keep this ticket for inspection.' }
};
export const STAIN = { neapolitan: ['#F2A1B3', '#FFFAEC', '#6B4A2E'], keladi: ['#9B7BB8'], kacangmerah: ['#8A2E3B'], jagung: ['#F4D35E'], durian: ['#D8C778'] };
const INK = '#5A1E2A', PEN = '#1D3FA0', STAMP = '#1D4FB8';
const W = 1080, H = 1920, BAR = 84;
const mono = (px, w = 400) => `${w} ${px}px "IBM Plex Mono", monospace`, hand = px => `${px}px "Reenie Beanie", cursive`, sans = px => `${px}px Silkscreen, monospace`, crt = px => `${px}px VT323, monospace`;

const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

// Breaks text into lines no wider than max; a single long word is broken too.
function wrap(c, text, max) {
  const out = []; let line = '';
  for (let word of text.split(' ')) {
    const next = line ? line + ' ' + word : word;
    if (c.measureText(next).width <= max) { line = next; continue; }
    if (line) out.push(line);
    while (c.measureText(word).width > max) { let n = word.length - 1; while (n > 1 && c.measureText(word.slice(0, n)).width > max) n--; out.push(word.slice(0, n)); word = word.slice(n); }
    line = word;
  }
  return line ? [...out, line] : out;
}
// Long answers shrink until they fit the number of lines they are given.
function written(c, text, max, lines, px) {
  for (; ; px -= 1) { c.font = hand(px); const l = wrap(c, text, max); if (l.length <= lines || px <= 12) return { l, px, h: l.length * px * .95 }; }
}
// The sketch was saved as black on white: keep only its strokes, in stamp blue, cropped to what was drawn.
export async function strokes(url) {
  const img = await load(url), k = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height }), c = k.getContext('2d');
  c.drawImage(img, 0, 0);
  const d = c.getImageData(0, 0, k.width, k.height), box = [k.width, k.height, 0, 0];
  for (let i = 0; i < d.data.length; i += 4) {
    const a = 255 - d.data[i], x = i / 4 % k.width, y = Math.floor(i / 4 / k.width);
    d.data.set([0x1D, 0x4F, 0xB8, a], i);
    if (a > 60) { box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x + 1); box[3] = Math.max(box[3], y + 1); }
  }
  c.putImageData(d, 0, 0);
  return box[2] > box[0] ? { k, x: box[0], y: box[1], w: box[2] - box[0], h: box[3] - box[1] } : null;
}

// The red serial number: the same person gets the same number on the phone and on the DAG wall.
export const serial = (penName, street) => 'Nº 0' + String([...penName + street].reduce((n, ch) => (n * 31 + ch.codePointAt(0)) % 100000, 7)).padStart(5, '0');

// a: { penName, char, lang, done: {year: text}, extra: {year: {choice, drawing}} }. Resolves to a PNG blob.
// Ice-cream stain for the phone ticket and the DAG wall ticket. Draws on c (in c's own units, `zoom` pixels each) somewhere in the box x0..x0+xr, y0..y0+yr.
export function spill(c, taste, name, [x0, xr, y0, yr], zoom = 1) {
  // a spill that soaked into the paper and dried: merged blobs with a wobbly edge, a blotchy pale middle, a darker tide line where it dried,
  // a few loose droplets. Worked out pixel by pixel and multiplied into the paper, so the paper lines show through. Same stain for the same person.
  const tones = Object.hasOwn(STAIN, taste) ? STAIN[taste] : []; if (!tones.length) return;
  let seed = [...name].reduce((n, ch) => (n * 31 + ch.codePointAt(0)) % 2147483647, 11);
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const sx = x0 + rnd() * (tones.length > 1 ? xr - 30 : xr), sy = y0 + rnd() * yr;   // a different spot on each person's ticket
  tones.forEach((tone, i) => {
    const r = tones.length > 1 ? 24 : 32, cx = sx + (tones.length > 1 ? i * 30 : 0), cy = sy + [0, 12, -8][i];
    const balls = [[0, 0, r * .62]];
    for (let n = 0; n < 4; n++) { const t = rnd() * 6.3, d = r * (.2 + rnd() * .45); balls.push([Math.cos(t) * d, Math.sin(t) * d * .8, r * (.28 + rnd() * .3)]); }
    for (let n = 0; n < 3 + rnd() * 4; n++) { const t = rnd() * 6.3, d = r * (1.05 + rnd() * .6); balls.push([Math.cos(t) * d, Math.sin(t) * d * .85, r * (.04 + rnd() * .07)]); }
    const cell = 7, grid = Array.from({ length: 64 }, () => rnd());   // value noise, two sizes
    const noise = (x, y, sz) => { x /= sz; y /= sz; const X = Math.floor(x), Y = Math.floor(y), fx = x - X, fy = y - Y, g = (u, v) => grid[((u * 7 + v * 13) % 64 + 64) % 64], sm = q => q * q * (3 - 2 * q);
      const a1 = g(X, Y) + (g(X + 1, Y) - g(X, Y)) * sm(fx), a2 = g(X, Y + 1) + (g(X + 1, Y + 1) - g(X, Y + 1)) * sm(fx); return a1 + (a2 - a1) * sm(fy); };
    const span = r * 1.9, w = Math.ceil(span * 2 * zoom), k = Object.assign(document.createElement('canvas'), { width: w, height: w }), q = k.getContext('2d'), img = q.createImageData(w, w);
    const [R, G, B] = [1, 3, 5].map(o => parseInt(tone.slice(o, o + 2), 16));
    for (let py = 0; py < w; py++) for (let px = 0; px < w; px++) {
      const x = px / zoom - span, y = py / zoom - span;
      let f = 0; for (const [bx, by, br] of balls) f += br * br / ((x - bx) ** 2 + (y - by) ** 2 + .01);
      f *= .8 + .4 * noise(x + 40, y + 40, cell);   // wobbly edge
      if (f < .9) continue;
      const edge = Math.min(1, Math.max(0, (f - .95) / .1)), deep = Math.min(1, (f - 1) / .9);
      const tide = Math.pow(1 - Math.max(0, deep), 4) * .55, wash = .16 + .2 * noise(x, y, cell * 1.6);
      const al = Math.min(.8, (wash + tide) * edge), o = (py * w + px) * 4;
      img.data[o] = R; img.data[o + 1] = G; img.data[o + 2] = B; img.data[o + 3] = al * 255;
    }
    q.putImageData(img, 0, 0);
    c.save(); c.globalCompositeOperation = R + G + B > 690 ? 'source-over' : 'multiply';   // a cream spill would vanish when multiplied
    c.drawImage(k, cx - span, cy - span, span * 2, span * 2); c.restore();
  });
}

export async function drawTicket(a) {
  const P = PRINT[a.lang], x1900 = a.extra['1900']?.choice || '';
  const street = `${x1900.slice(0, 1)}${x1900.slice(1).toLowerCase()} ${a.done['1900']}`.trim();
  const [map, sketch] = await Promise.all([load('assets/map.png'), a.extra['1850']?.drawing ? strokes(a.extra['1850'].drawing).catch(() => null) : null,
    ...[mono(12), hand(27), sans(12), crt(22)].map(f => document.fonts.load(f, 'Aa').catch(() => {}))]);
  const layer = () => Object.assign(document.createElement('canvas'), { width: W, height: H });
  const cv = layer(), tk = layer(), top = layer();   // map behind, the paper ticket, the character in front: the phone prints only the ticket
  let c = cv.getContext('2d');
  c.textBaseline = 'alphabetic';

  // the walking map behind, with the route in yellow
  const s = Math.max(W / map.width, (H - BAR) / map.height), mw = map.width * s, mh = map.height * s, mx = (W - mw) / 2, my = BAR;
  c.imageSmoothingEnabled = false; c.drawImage(map, mx, my, mw, mh);
  c.strokeStyle = '#FFE14A'; c.lineWidth = 9; c.setLineDash([9, 18]);
  c.beginPath(); ROUTE.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](mx + x / 100 * mw, my + y / 100 * mh)); c.stroke(); c.setLineDash([]);
  // window bar
  c.fillStyle = STAMP; c.fillRect(0, 0, W, BAR); c.fillStyle = '#16161D'; c.fillRect(0, BAR - 6, W, 6);
  c.fillStyle = '#fff'; c.font = crt(56); c.fillText('tiket_sehala.png', 28, 56);

  // ---- measure the poem first: the ticket is as long as its words ----
  const LX = 66, LW = 218;   // text column
  const to = written(c, street, 226, 1, 29);
  const part = (label, text) => ({ label, t: written(c, text, LW, 3, 27.5) });
  const poem = [part(P.bring, endDot(a.done['1850'])), part(P.sound, endDot(a.done['2026'])), part(P.wait, waitingFor(a.done['2010'])), part('', endDot(a.done['1994']))];
  const TOP = 58, BODY = 134;
  const bodyH = Math.max(236, 12 + poem.reduce((n, p) => n + (p.label ? 17 : 0) + p.t.h + 13, 0));
  const SIG = BODY + bodyH, FOOT = SIG + 92, TH = FOOT + 42;
  const k = Math.min(2.95, (H - BAR - 130) / TH);

  c = tk.getContext('2d'); c.textBaseline = 'alphabetic';
  c.translate(W / 2, BAR + (H - BAR) / 2); c.rotate(-.02); c.scale(k, k); c.translate(-150, -TH / 2);
  // paper with a torn top edge and five real holes: the map shows through them
  const holeY = i => BODY + 18 + i * (bodyH - 48) / 4;
  const paper = (dx, dy) => {
    c.beginPath(); c.moveTo(dx, TH + dy); c.lineTo(dx, 3 + dy); for (let x = 0; x <= 300; x += 6) c.lineTo(x + dx, (x / 6 % 2 ? 0 : 4) + dy); c.lineTo(300 + dx, TH + dy); c.closePath();
    STATIONS.forEach((_, i) => { c.moveTo(34 + dx, holeY(i) + dy); c.arc(26 + dx, holeY(i) + dy, 8, 0, 7); });
  };
  paper(5, 6); c.fillStyle = 'rgba(22,22,29,.35)'; c.fill('evenodd');
  paper(0, 0); c.fillStyle = '#F1D3C2'; c.fill('evenodd'); c.save(); c.clip('evenodd');
  c.fillStyle = 'rgba(90,30,42,.035)'; for (let x = 0; x < 300; x += 5) c.fillRect(x, 0, 2, TH);
  // ice-cream stain, behind the words
  // ice-cream stain, behind the words
  spill(c, a.extra['2010']?.choice, a.penName, [92, 150, BODY + 40, Math.max(0, SIG - BODY - 80)], c.getTransform().a);

  const say = (t, x, y, font, fill, right) => { c.font = font; c.fillStyle = fill; c.textAlign = right ? 'right' : 'left'; c.fillText(t, x, y); };
  const rule = (y, dash) => { c.strokeStyle = INK; c.lineWidth = dash ? 1 : 2; c.setLineDash(dash ? [3, 3] : []); c.beginPath(); c.moveTo(0, y); c.lineTo(300, y); c.stroke(); c.setLineDash([]); };
  say(P.co, 16, 28, sans(11), INK); say('GRAFITI HATI BHD.', 16, 42, sans(11), INK);
  say(serial(a.penName, street), 285, 34, crt(22), '#B3261E', true);
  rule(TOP);
  say(P.from, 16, 76, mono(10.5), INK);
  say(P.to, 16, 102, mono(12), INK); say(to.l.join(' '), 52, 103, hand(to.px), PEN);
  say(P.type, 16, 123, mono(9.5), INK);
  rule(BODY, true);
  // five punched holes, in walking order
  c.strokeStyle = INK; c.lineWidth = 1; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(52, BODY); c.lineTo(52, SIG); c.stroke(); c.setLineDash([]);
  STATIONS.forEach(({ year }, i) => {
    const y = holeY(i);
    c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(26, y, 8, 0, 7); c.stroke();
    c.textAlign = 'center'; c.font = crt(15); c.fillStyle = INK; c.fillText(year, 26, y + 20);
  });
  let y = BODY + 12;
  for (const p of poem) {
    if (p.label) { say(p.label, LX, y + 11, mono(12), INK); y += 17; }
    p.t.l.forEach((line, i) => say(line, LX, y + p.t.px * (.72 + i * .95), hand(p.t.px), PEN));
    y += p.t.h + 13;
  }
  rule(SIG, true);
  say(P.holder, 16, SIG + 26, mono(9.5), INK);
  const by = written(c, a.penName, 168, 1, 32.5); say(by.l.join(''), 16, SIG + 60, hand(by.px), PEN);
  // rubber stamp with their own drawing
  c.save(); c.translate(241, SIG + 46); c.rotate(.12); c.globalAlpha = .85;
  c.strokeStyle = STAMP; c.lineWidth = 2; c.beginPath(); c.roundRect(-44, -35, 88, 70, 6); c.stroke();
  if (sketch) { const z = Math.min(74 / sketch.w, 48 / sketch.h, 1.2); c.imageSmoothingEnabled = true; c.drawImage(sketch.k, sketch.x, sketch.y, sketch.w, sketch.h, -sketch.w * z / 2, -5 - sketch.h * z / 2, sketch.w * z, sketch.h * z); }
  c.textAlign = 'center'; c.font = sans(6.5); c.fillStyle = STAMP; c.fillText('BUKIT NANAS 1850', 0, 30); c.restore();
  rule(FOOT);
  say(P.keep, 16, FOOT + 17, mono(8.5), INK); say('LiteraTUR × Kaos Nol · Muzium Telekom · 12.2026', 16, FOOT + 30, mono(8.5), INK);
  c.restore();

  // their character waits beside the ticket
  c = top.getContext('2d'); c.setTransform(8, 0, 0, 8, W - 176, H - 216);
  for (const p of buildFrames({ ...a.char, view: 'S', anim: 'none' }).frames[0]) { c.fillStyle = p.f; c.fillRect(p.x, p.y, 1, 1); }
  const out = layer(), o = out.getContext('2d'); for (const l of [cv, tk, top]) o.drawImage(l, 0, 0);
  const paperTop = BAR / H;   // the ticket comes out from under the window bar (share of the picture's height)
  const paperH = Math.min(1, (BAR + (H - BAR) / 2 + TH * k / 2 + 30 - BAR) / H);   // from the bar down to the ticket's lower edge with shadow, same share
  return new Promise((ok, no) => out.toBlob(b => (b ? ok(Object.assign(b, { layers: [cv, tk, top], paperTop, paperH })) : no(new Error('No picture'))), 'image/png'));
}
