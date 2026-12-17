// Street cats of the DAG city: three that walk a little, sit down and walk back, and three asleep in front of the shops.
import { P, C, sx, sy } from './city.js';

// o coat, d markings, w white parts, e eyes, p nose and ears, k closed eyes
const BODY = [
  'oo..............o..o...', '.oo.............oo.oo..', '..o.............opopo..', '..oo...........oodododo', '...o..........ooooeooe.',
  '...ooododoododoooooowp.', '....oododoododooowwww..', '....ooododoodoooowww...', '....oooooooooooowww....', '....ooowwwwwwwooow.....'];
const WALK = [['....oo.oo....oo.oo.....', '...oo...oo..oo...oo....', '...ww...ww..ww...ww....'], ['....oooo.....oooo......', '.....ooo......ooo......', '.....www......www......']].map(legs => [...BODY, ...legs]);
const FRONT = ['...o.....o......', '..opo...opo.....', '..oooodoooo.....', '.ooodododooo....', '.ooeoooooeoo....', '.ooeoowooeoo....', '.ooowwpwwooo....', '..ooowwwooo.....', '...owwwwwo......', '..oowwwwwoo.....'];
const SIT = [['..odowwwodo...oo', '.oodowwwodoo...o', '.odoowwwoodo..oo', '.ooowwwwwoooooo.', '.oowwoooowwooo..'], ['..odowwwodo.....', '.oodowwwodoo..oo', '.odoowwwoodo...o', '.ooowwwwwoooooo.', '.oowwoooowwooo..']].map(low => [...FRONT, ...low]);
const CURL = ['..o...oodoodoodoo...', '..oo.oodoodoodoodoo.', '..oooooodoodoodoodo.', '.oodoodooooooooooooo', '.okkookkooooooooodoo', '.oowpwoodoodoodoodoo', '..owwwoooddooddoooo.', '...wwoooooooooooo...'];
const SLEEP = [['........oooooo......', ...CURL], ['....................', ...CURL]];   // breathing
const COATS = {
  orange: { o: '#E08A3C', d: '#B8622A', w: '#F8EBD6', e: '#3E5A2A' }, grey: { o: '#8E929C', d: '#5C606C', w: '#ECECEA', e: '#B8C24A' },
  black: { o: '#34343E', d: '#26262F', w: '#F4F1E8', e: '#E6C84A' }, calico: { o: '#F1E6D2', d: '#D07A38', w: '#FFFBF2', e: '#3E5A2A' }
};
const darker = h => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * .78).toString(16).padStart(2, '0')).join('');
// Two wall pixels per letter like the people, with the same dark outline, and shade along the underside.
function picture(rows, coat, flip) {
  const w = rows[0].length, h = rows.length, k = Object.assign(document.createElement('canvas'), { width: (w + 2) * 2, height: (h + 2) * 2 }), c = k.getContext('2d');
  const at = (x, y) => rows[y]?.[x] ?? '.', all = f => rows.forEach((r, y) => [...r].forEach((q, x) => { if (q !== '.') f(q, flip ? w - x : x + 1, y + 1, at(x, y + 1) === '.'); })), dot = (x, y, f) => { c.fillStyle = f; c.fillRect(x * 2, y * 2, 2, 2); };
  all((q, x, y) => { for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + a, y + b, '#1A1020'); });
  all((q, x, y, low) => { const f = { p: '#E58C92', k: '#1A1020' }[q] || coat[q]; dot(x, y, low ? darker(f) : f); });
  return k;
}
const put = (c, img, x, y, wide) => {
  const a = Math.round(sx(x, y)), b = Math.round(sy(x, y));
  c.fillStyle = 'rgba(20,24,48,.3)'; c.beginPath(); c.ellipse(a, b - 2, wide, wide / 3, 0, 0, 7); c.fill();
  c.drawImage(img, a - (img.width >> 1), b - img.height);
};
// Always on the pavement in front of a block's shops, so no building hides them: [i, j] is the road corner, as in city.js.
const asleep = ([i, j], coat, n) => { const looks = SLEEP.map(r => picture(r, COATS[coat], n % 2)); return { x: i * P + C + 70, y: j * P + 6, draw(c, now) { put(c, looks[Math.floor(now / 1100 + n) % 2], this.x, this.y, 19); } }; };
const WAY = 6000, REST = 7000, LAP = 2 * (WAY + REST);   // ms to walk one way, ms to sit
const strolling = ([i, j], coat, n) => {
  const right = WALK.map(r => picture(r, COATS[coat])), left = WALK.map(r => picture(r, COATS[coat], true)), sit = SIT.map(r => picture(r, COATS[coat]));
  return { y: j * P + 6, get x() { const t = (performance.now() + n * 4700) % LAP, u = t < WAY ? t / WAY : t < WAY + REST ? 1 : t < LAP - REST ? 1 - (t - WAY - REST) / WAY : 0; return i * P + C + 12 + u * 88; },
    draw(c, now) {
      const t = (now + n * 4700) % LAP, half = t % (WAY + REST);
      if (half < WAY) put(c, (t < WAY ? right : left)[Math.floor(now / 190) % 2], this.x, this.y, 18); else put(c, sit[Math.floor(now / 700) % 4 ? 0 : 1], this.x, this.y, 13);
    } };
};
export const cats = [
  strolling([-2, 4], 'orange', 0), asleep([-3, 5], 'grey', 0),      // left wall
  strolling([1, 2], 'black', 1), asleep([2, 1], 'orange', 1),       // centre wall
  strolling([5, -2], 'calico', 2), asleep([6, -4], 'black', 2)      // right wall
];
