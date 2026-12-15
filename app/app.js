import { saveParticipant, saveAnswer, mode } from './db.js';
import { STATIONS, MTN_POS, LABELS, ROUTE, byYear, byCode } from './stations.js';

// ---------- copy (BM approved 9 Dec; builder option names are new, not yet audited) ----------
const T = {
  BM: {
    intro: 'Lima ilham terlepas ke kota. Tangkap semuanya.', ear: 'Sediakan earphone', icons: 'Lima jejak ilham untuk diburu:', start: 'MULA',
    penH1: 'NAMA PENA', penBody: 'Setiap penulis ada nama pena. Siapa dirimu hari ini?', penHelper: 'Nama ini akan terpapar di dinding DAG', suggest: 'Cadangkan nama', next: 'SETERUSNYA',
    errShort: 'Nama pena perlu 2 hingga 20 aksara.', errChars: 'Guna huruf, nombor, titik atau garis bawah sahaja.', errWord: 'Cuba nama lain.',
    story: 'Ilham hadir tak secara linear. Ia datang tanpa diundang. Sebagai penulis kita tangkap dan simpan ilham ini sebelum dicurahkan ke dalam karya.', storyH1: 'CERITA',
    charH1: 'CIPTA WATAKMU', charSub: 'Watakmu akan berjalan di dinding DAG.', done: 'SELESAI', random: 'RAWAK', rotL: 'Pusing ke kiri', rotR: 'Pusing ke kanan', selPrev: 'Pilihan sebelum', selNext: 'Pilihan seterusnya',
    slots: { hair: 'RAMBUT', tudung: 'TUDUNG', hat: 'TOPI', extras: 'AKSESORI', skin: 'KULIT', top: 'BAJU', bottom: 'BAWAH', shoes: 'KASUT' },
    style: 'Gaya', colour: 'Warna', shoes: 'Kasut',
    mapH1: 'PETA', mapSoon: 'Peta stesen akan menyusul.', savedCloud: 'Disimpan.', savedLocal: 'Disimpan dalam telefon ini (mod ujian).', saving: 'Menyimpan...', saveErr: 'Tak dapat simpan. Cuba lagi.',
    scan: 'IMBAS KOD QR', scanTitle: 'imbas.exe', scanTip: 'Halakan kamera ke kod QR di stesen.', scanTipNoCam: 'Imbas kod QR dengan kamera telefon, atau taip kod yang tertulis di bawahnya.', codeLabel: 'Kod stesen', ok: 'OK', codeErr: 'Kod tak dikenali. Cuba lagi.', close: 'Tutup',
    mapNext: 'Stesen seterusnya: {y}', mapAll: 'Kesemua ilham sudah ditangkap. Jumpa di DAG!', mtn: 'MULA · MTN', station: 'STESEN',
    appears: 'ILHAM MENJELMA!', catchIt: 'TANGKAP ILHAM', play: '▶ MAIN', pause: '❚❚ JEDA', undo: 'Undur', clear: 'Padam semua', sketchOpt: 'Lakar rentak bunyi itu sambil mendengar', tagIt: 'CONTENG!',
    caught: 'ILHAM DITANGKAP!', caughtBody: 'Satu cebisan ilham kini dalam simpananmu.', backMap: 'TERUSKAN PERJALANAN', progress: '{n} / 5 ditemui',
    doneH1: 'KELIMA-LIMA ILHAM DALAM GENGGAMAN', doneBody: 'Karyamu sudah bernyawa. Watakmu sedang menuju ke DAG; temui dia di sana.', toDag: 'IKUT PEMANDU KE DAG',
    errEmpty: 'Tulis sesuatu dulu.', errWords: 'Tidak lebih {n} patah perkataan.', errPick: 'Pilih satu dulu.', errLen: 'Tidak lebih {n} aksara.', errDraw: 'Lukis sesuatu dulu.', errBig: 'Lukisan terlalu besar. Padam sedikit.'
  },
  EN: {
    intro: 'Five inspirations have slipped loose into the city. Catch them all.', ear: 'Bring your earphones', icons: 'Five inspirations to catch', start: 'START',
    penH1: 'PEN NAME', penBody: 'Every writer has a pen name. What’s yours?', penHelper: 'This name will appear on the DAG walls.', suggest: 'Suggest a name', next: 'NEXT',
    errShort: 'Pen names need 2 to 20 characters.', errChars: 'Use letters, numbers, dots or underscores only.', errWord: 'Try another name.',
    story: 'Inspiration does not arrive in a straight line. It comes uninvited. As writers, we catch it and keep it before pouring it into our work.', storyH1: 'STORY',
    charH1: 'SHAPE YOUR CHARACTER', charSub: 'It will walk the DAG walls.', done: 'DONE', random: 'RANDOM', rotL: 'Turn left', rotR: 'Turn right', selPrev: 'Previous option', selNext: 'Next option',
    slots: { hair: 'HAIR', tudung: 'TUDUNG', hat: 'HAT', extras: 'EXTRAS', skin: 'SKIN', top: 'TOP', bottom: 'BOTTOM', shoes: 'SHOES' },
    style: 'Style', colour: 'Colour', shoes: 'Shoes',
    mapH1: 'MAP', mapSoon: 'The station map comes next.', savedCloud: 'Saved.', savedLocal: 'Saved on this phone (test mode).', saving: 'Saving...', saveErr: 'Could not save. Try again.',
    scan: 'SCAN QR CODE', scanTitle: 'scan.exe', scanTip: 'Point your camera at the station QR code.', scanTipNoCam: 'Scan the QR code with your phone camera, or type the code printed under it.', codeLabel: 'Station code', ok: 'OK', codeErr: 'Code not recognised. Try again.', close: 'Close',
    mapNext: 'Next station: {y}', mapAll: 'All inspirations caught. See you at DAG!', mtn: 'START · MTN', station: 'STATION',
    appears: 'INSPIRATION APPEARS!', catchIt: 'CATCH IT', play: '▶ PLAY', pause: '❚❚ PAUSE', undo: 'Undo', clear: 'Clear all', sketchOpt: 'Sketch the rhythm of the sound while you listen', tagIt: 'TAG IT!',
    caught: 'INSPIRATION CAUGHT!', caughtBody: 'A piece of inspiration is now in your keeping.', backMap: 'KEEP WALKING', progress: '{n} / 5 found',
    doneH1: 'ALL FIVE INSPIRATIONS IN HAND', doneBody: 'Your work has come alive. Your character is heading to DAG; meet them there.', toDag: 'FOLLOW THE GUIDE TO DAG',
    errEmpty: 'Write something first.', errWords: '{n} words max.', errPick: 'Pick one first.', errLen: '{n} characters max.', errDraw: 'Draw something first.', errBig: 'Drawing too big. Erase some.'
  }
};
const OPT = {
  hairStyle: [['short', 'pendek', 'short'], ['fringe', 'poni', 'fringe'], ['long', 'panjang', 'long'], ['bun', 'sanggul', 'bun'], ['ponytail', 'ekor kuda', 'ponytail'], ['curly', 'kerinting', 'curly'], ['buzz', 'cepak', 'buzz cut'], ['hijab', 'tudung shawl', 'shawl'], ['hijab2', 'tudung bawal', 'bawal'], ['cap', 'topi', 'cap'], ['songkok', 'songkok', 'songkok'], ['bucket', 'topi baldi', 'bucket hat']],
  topType: [['tee', 'kemeja-T', 'tee'], ['long', 'lengan panjang', 'long sleeve'], ['kemeja', 'kemeja', 'shirt'], ['jacket', 'jaket', 'jacket'], ['hoodie', 'hoodie', 'hoodie'], ['kurung', 'baju kurung', 'baju kurung'], ['baju', 'baju melayu', 'baju melayu']],
  bottomType: [['pants', 'seluar', 'pants'], ['shorts', 'seluar pendek', 'shorts'], ['skirt', 'skirt', 'skirt'], ['kain', 'kain', 'kain']],
  shoes: [['sneakers', 'kasut sukan', 'sneakers'], ['sandals', 'selipar', 'sandals'], ['dark', 'kasut hitam', 'dark shoes']],
  acc: [['none', 'tiada', 'none'], ['glasses', 'cermin mata', 'glasses'], ['earphones', 'earphone', 'earphones'], ['tote', 'beg tote', 'tote bag'], ['sling', 'beg silang', 'sling bag']]
};
const COL = {
  hair: ['#2a1a14', '#5a3220', '#8a5a2a', '#bdbdbd', '#3a2a6e', '#b4532a'],
  hijab: ['#8a6e5a', '#d9a5a0', '#9aa88a', '#16161D', '#efe6d6', '#2e3a5c'],
  hat: ['#1D4FB8', '#FFE14A', '#16161D', '#c9b48a', '#D93A2F', '#2c8a4b'],
  skin: ['#f3cfa8', '#e0a878', '#c98a5a', '#a86c45', '#8a5a3a', '#5e3a24'],
  top: ['#FBFAF6', '#FF2E6E', '#FFE14A', '#16161D', '#2c8a4b', '#1D4FB8', '#f3a6c0', '#8a1c2b'],
  bottom: ['#3b5bb5', '#16161D', '#c9b48a', '#8a1c2b', '#5a4a3a', '#f3a6c0']
};
const VIEWS = ['S', 'SE', 'E', 'NE', 'N', 'NW', 'W', 'SW'];
const BAD = ['babi', 'bodoh', 'sial', 'puki', 'pukimak', 'lancau', 'celaka', 'pantat', 'butoh', 'kote', 'fuck', 'shit', 'bitch', 'cunt', 'dick'];
const GLITCH = {
  welcome: 'top:64%;left:0;width:86px;height:4px;background:#D93A2F|top:calc(64% + 4px);left:8px;width:80px;height:3px;background:#1D4FB8|top:50%;right:0;width:83px;height:4px;background:#D93A2F|top:calc(50% + 4px);right:6px;width:78px;height:3px;background:#1D4FB8|top:33%;right:0;width:63px;height:10px;background:rgba(22,22,29,.4)',
  penname: 'top:85%;left:0;width:82px;height:4px;background:#D93A2F|top:calc(85% + 4px);left:5px;width:74px;height:3px;background:#1D4FB8|top:60%;left:0;width:43px;height:4px;background:#D93A2F|top:44%;right:0;width:48px;height:10px;background:rgba(22,22,29,.4)',
  character: 'top:78%;left:0;width:40px;height:4px;background:#D93A2F|top:calc(78% + 4px);left:4px;width:26px;height:3px;background:#1D4FB8|top:72%;left:0;width:71px;height:16px;background:rgba(29,79,184,.6)|top:71%;right:0;width:110px;height:22px;background:#FFE14A',
  map: 'top:30%;right:0;width:70px;height:4px;background:#D93A2F|top:calc(30% + 4px);right:6px;width:60px;height:3px;background:#1D4FB8|top:58%;left:0;width:52px;height:8px;background:rgba(22,22,29,.4)'
};

// ---------- state (kept on the phone so a refresh does not lose progress) ----------
const saved = JSON.parse(localStorage.getItem('gh.state') || '{}');
const S = Object.assign({
  lang: 'BM', penName: '', view: 0, slot: 'hair', done: {}, cur: null,
  char: { hairStyle: 'short', hair: COL.hair[0], hijab: COL.hijab[0], hat: COL.hat[0], skin: COL.skin[1], topType: 'tee', top: COL.top[1], bottomType: 'pants', bottom: COL.bottom[0], shoes: 'sneakers', acc: 'none' }
}, saved);
if (!['hair', 'tudung', 'hat', 'extras', 'skin', 'top', 'bottom', 'shoes'].includes(S.slot)) S.slot = 'hair';
const persist = () => localStorage.setItem('gh.state', JSON.stringify({ lang: S.lang, penName: S.penName, char: S.char, done: S.done, cur: S.cur }));
const t = () => T[S.lang];
const $ = (s, el = document) => el.querySelector(s);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- language ----------
function applyLang() {
  document.documentElement.lang = S.lang === 'BM' ? 'ms' : 'en';
  $('#langBtn').textContent = S.lang === 'BM' ? 'EN' : 'BM';
  $('#langBtn').setAttribute('aria-label', S.lang === 'BM' ? 'Switch to English' : 'Tukar ke Bahasa Melayu');
  document.querySelectorAll('[data-t]').forEach(el => { el.textContent = t()[el.dataset.t]; });
  document.querySelectorAll('[data-tl]').forEach(el => el.setAttribute('aria-label', t()[el.dataset.tl]));
  document.querySelectorAll('[data-en]').forEach(el => { el.textContent = T.EN[el.dataset.en]; el.hidden = S.lang !== 'BM'; });
  if (current === 'character') renderBuilder();
  if (RENDER[current]) RENDER[current]();
}

// ---------- router ----------
let current = null;
const STEP = { welcome: ['LITERATUR', '19.12.2026'], penname: ['GRAFITI HATI', '1 / 2'], character: ['GRAFITI HATI', '2 / 2'], story: ['GRAFITI HATI', ''], map: ['GRAFITI HATI', ''], station: ['GRAFITI HATI', ''], input: ['GRAFITI HATI', ''], caught: ['GRAFITI HATI', ''], complete: ['GRAFITI HATI', ''] };
const WALK = ['map', 'station', 'input', 'caught', 'complete'];
function show(name, push = true) {
  if ((name === 'character' || name === 'story') && !S.penName) name = 'penname';
  if (WALK.includes(name) && !S.penName) name = 'welcome';
  if (['station', 'input', 'caught'].includes(name) && !byYear(S.cur)) name = 'map';
  if (name === 'complete' && doneCount() < STATIONS.length) name = 'map';
  if (name === current) return;
  document.querySelectorAll('[data-screen]').forEach(s => { s.hidden = s.dataset.screen !== name; });
  const sc = $(`[data-screen="${name}"]`);
  sc.classList.remove('screen-in'); void sc.offsetWidth; sc.classList.add('screen-in');
  const g = $('#glitch');
  g.innerHTML = (GLITCH[name] || '').split('|').map(st => `<span style="${st}"></span>`).join('');
  g.classList.remove('on'); void g.offsetWidth; g.classList.add('on');
  [$('#barTitle').textContent, $('#barStep').textContent] = STEP[name];
  if (WALK.includes(name)) $('#barStep').textContent = `${doneCount()} / 5`;
  current = name;
  if (push) history.pushState({ s: name }, '', '#' + name);
  if (name === 'penname') { $('#penname').value = S.penName; }
  if (name === 'character') { $('#stageName').textContent = S.penName; renderBuilder(); }
  if (name === 'map') sprite($('#mapChar'), { ...S.char, view: 'S', anim: 'wave' });
  if (RENDER[name]) RENDER[name]();
  if (name !== 'input') $('#bunyi').pause();
  const h = sc.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
}
addEventListener('popstate', e => show((e.state && e.state.s) || 'welcome', false));

// ---------- sprite on canvas ----------
const loops = new WeakMap();
function sprite(canvas, opts) {
  clearTimeout(loops.get(canvas));
  const { frames, fps } = buildFrames({ ...opts, anim: reduced ? 'none' : opts.anim });
  const ctx = canvas.getContext('2d');
  let i = 0;
  const draw = () => {
    ctx.clearRect(0, 0, 20, 25);
    for (const p of frames[i]) { ctx.fillStyle = p.f; ctx.fillRect(p.x, p.y, 1, 1); }
    i = (i + 1) % frames.length;
    if (frames.length > 1) loops.set(canvas, setTimeout(draw, 1000 / fps));
  };
  draw();
}

// ---------- screen 1: pen name ----------
function checkName(n) {
  if (n.length < 2 || n.length > 20) return t().errShort;
  if (!/^[\p{L}\p{N}_.]+$/u.test(n)) return t().errChars;
  const flat = n.toLowerCase().replace(/[^a-z]/g, '');
  if (BAD.some(w => flat.includes(w))) return t().errWord;
  return '';
}
const A = ['kucing', 'merpati', 'bas', 'lampu', 'menara', 'kopi', 'hujan', 'radio', 'telefon', 'surat', 'nanas', 'gitar'];
const B = ['oren', 'biru', 'malam', 'senyap', 'laju', 'kecil', 'lama', 'kuning', 'rindu', 'jauh'];
const pick = a => a[Math.floor(Math.random() * a.length)];

// ---------- screen 2: builder (game-style: item slots either side, ◀ ▶ selector) ----------
const label = ([, bm, en]) => (S.lang === 'BM' ? bm : en);
const byIds = ids => OPT.hairStyle.filter(o => ids.includes(o[0]));
const SLOTS = [
  { k: 'hair', key: 'hairStyle', opts: byIds(['short', 'fringe', 'long', 'bun', 'ponytail', 'curly', 'buzz']), col: 'hair', head: true },
  { k: 'tudung', key: 'hairStyle', opts: byIds(['hijab', 'hijab2']), col: 'hijab', head: true },
  { k: 'hat', key: 'hairStyle', opts: byIds(['cap', 'songkok', 'bucket']), col: 'hat', head: true },
  { k: 'extras', key: 'acc', opts: OPT.acc },
  { k: 'skin', col: 'skin' },
  { k: 'top', key: 'topType', opts: OPT.topType, col: 'top' },
  { k: 'bottom', key: 'bottomType', opts: OPT.bottomType, col: 'bottom' },
  { k: 'shoes', key: 'shoes', opts: OPT.shoes }
];
const slotOf = k => SLOTS.find(s => s.k === k);
const headSlot = () => SLOTS.find(s => s.head && s.opts.some(o => o[0] === S.char.hairStyle));
// 10x10 pixel icons for the slots
const IP = { k: '#16161D', h: '#2a1a14', s: '#e0a878', u: '#8a6e5a', c: '#1D4FB8', l: '#cfe3ff', p: '#f08a9a', r: '#FF2E6E', n: '#3b5bb5', w: '#f2f2f2' };
const ICON = {
  hair: ['..kkkkkk..', '.khhhhhhk.', 'khhhhhhhhk', 'khhsssshhk', 'khsksskshk', 'khsssssshk', 'kh.kkkk.hk', 'kk......kk'],
  tudung: ['..kkkkkk..', '.kuuuuuuk.', 'kuuuuuuuuk', 'kuussssuuk', 'kusksskusk', 'kussssssuk', 'kuussssuuk', 'kuuuuuuuuk', '.kuuuuuuk.', '..kkkkkk..'],
  hat: ['...kkkk...', '..kcccck..', '.kcccccck.', '.kcccccck.', 'kkkkkkkkkk', 'kcccccccck', 'kkkkkkkkkk'],
  extras: ['kkkk..kkkk', 'kllk..kllk', 'kllkkkkllk', 'kllk..kllk', 'kkkk..kkkk'],
  skin: ['..kkkkkk..', '.kssssssk.', 'kssssssssk', 'kskssssksk', 'kssssssssk', 'kspsssspsk', '.ksskkssk.', '..kkkkkk..'],
  top: ['.kkk..kkk.', 'krrkkkkrrk', 'krrrrrrrrk', 'kkrrrrrrkk', '.krrrrrrk.', '.krrrrrrk.', '.kkkkkkkk.'],
  bottom: ['.kkkkkkkk.', '.knnnnnnk.', '.knnnnnnk.', '.knnkknnk.', '.knnkknnk.', '.knnkknnk.', '.kkk..kkk.'],
  shoes: ['kkkk..kkkk', 'kwwk..kwwk', 'kwwwkkwwwk', 'kkkkkkkkkk']
};
const iconSvg = k => {
  const rows = ICON[k], top = Math.floor((10 - rows.length) / 2);
  let r = '';
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (IP[ch]) r += `<rect x="${x}" y="${y + top}" width="1" height="1" fill="${IP[ch]}"/>`; }));
  return `<svg viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
};
function slotBtn(sl) {
  const on = S.slot === sl.k, dim = sl.head && headSlot() !== sl;
  return `<button type="button" class="bv slot${dim ? ' dim' : ''}" data-slot="${sl.k}" aria-pressed="${on}">${iconSvg(sl.k)}<span>${t().slots[sl.k]}</span></button>`;
}
function swatchColours(sl) {
  if (!sl.col || (sl.k === 'hat' && S.char.hairStyle === 'songkok')) return [];
  return COL[sl.col];
}
function renderBuilder() {
  if (slotOf(S.slot).head && headSlot() !== slotOf(S.slot)) S.slot = headSlot().k;
  $('#slotsL').innerHTML = SLOTS.slice(0, 4).map(slotBtn).join('');
  $('#slotsR').innerHTML = SLOTS.slice(4).map(slotBtn).join('');
  const sl = slotOf(S.slot);
  $('#selSlot').textContent = t().slots[sl.k];
  if (sl.opts) {
    const i = Math.max(0, sl.opts.findIndex(o => o[0] === S.char[sl.key]));
    $('#selName').textContent = label(sl.opts[i]);
    $('#selCount').textContent = `${i + 1} / ${sl.opts.length}`;
  } else {
    const i = COL[sl.col].indexOf(S.char[sl.col]);
    $('#selName').textContent = `${t().colour} ${i + 1}`;
    $('#selCount').textContent = `${i + 1} / ${COL[sl.col].length}`;
  }
  $('#swatches').innerHTML = swatchColours(sl).map((c, i) => `<button type="button" class="sw" style="background:${c}" data-c="${c}" aria-pressed="${S.char[sl.col] === c}" aria-label="${t().colour} ${i + 1}"></button>`).join('');
  sprite($('#charCanvas'), { ...S.char, view: VIEWS[S.view], anim: 'idle' });
}
function pickSlot(k) {
  S.slot = k;
  const sl = slotOf(k);
  // tapping a head slot puts that kind of headwear on
  if (sl.head && headSlot() !== sl) S.char.hairStyle = sl.opts[0][0];
  persist(); renderBuilder();
}
function step(dir) {
  const sl = slotOf(S.slot);
  if (sl.opts) {
    const i = sl.opts.findIndex(o => o[0] === S.char[sl.key]);
    S.char[sl.key] = sl.opts[(Math.max(0, i) + dir + sl.opts.length) % sl.opts.length][0];
  } else {
    const list = COL[sl.col], i = list.indexOf(S.char[sl.col]);
    S.char[sl.col] = list[(Math.max(0, i) + dir + list.length) % list.length];
  }
  persist(); renderBuilder();
}
function randomise() {
  const c = S.char;
  for (const k of ['hairStyle', 'topType', 'bottomType', 'shoes']) c[k] = pick(OPT[k])[0];
  c.acc = Math.random() < 0.5 ? 'none' : pick(OPT.acc)[0];
  for (const k of ['hair', 'hijab', 'hat', 'skin', 'top', 'bottom']) c[k] = pick(COL[k]);
  if (slotOf(S.slot).head) S.slot = headSlot().k;
}

// ---------- wire up ----------
// Pixel folders (UI kit board). Locked: closed grey 16x13. Done: open yellow folder with a page (19x13).
// Both sit in a 19x13 box so the row stays even.
const K = '#16161D';
const pxSvg = (r, dx = 0) => `<svg class="folder" viewBox="0 0 19 13" shape-rendering="crispEdges" aria-hidden="true"><g transform="translate(${dx} 0)">${r}</g></svg>`;
const FOLDER_OFF = (() => {
  let r = '';
  const px = (x, y, f) => { r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${f}"/>`; };
  for (let y = 0; y < 13; y++) for (let x = 0; x < 16; x++) {
    let f = null;
    if (y === 0) f = x >= 1 && x <= 5 ? K : null;
    else if (y === 1) f = x === 0 || x === 6 ? K : x < 6 ? '#D4D2CB' : null;
    else if (y === 12 || x === 0 || x === 15 || (y === 2 && x >= 6) || y === 4) f = K;
    else if (y <= 3) f = '#D4D2CB';
    else f = (x + y) % 2 ? '#D4D2CB' : '#A9A7A0';
    if (f) px(x, y, f);
  }
  return pxSvg(r, 1.5);
})();
const FOLDER_ON = (() => {
  const g = {}, set = (x, y, f) => { g[x + ',' + y] = f; };
  for (let x = 1; x <= 5; x++) set(x, 0, K);                                  // tab
  for (let y = 1; y < 13; y++) for (let x = 0; x < 16; x++) {                   // back panel
    if (y === 1 && x > 6) continue;
    set(x, y, x === 0 || x === 15 || y === 12 || (y === 2 && x >= 6) || (y === 1 && x === 6) ? K : '#E0BE22');
  }
  for (let y = 1; y <= 8; y++) for (let x = 3; x <= 13; x++) set(x, y, x === 3 || x === 13 || y === 1 ? K : '#FBFAF6');   // page
  for (let x = 5; x <= 11; x++) { set(x, 3, '#8E8C85'); set(x, 5, '#8E8C85'); }
  for (let x = 5; x <= 9; x++) set(x, 7, '#8E8C85');
  for (let y = 6; y <= 12; y++) {                                               // front flap, tipped forward
    const left = Math.floor((12 - y) / 2) + 1, right = left + 16;
    for (let x = left - 1; x < Math.min(right, 19); x++) set(x, y, x === left - 1 || x === right - 1 || y === 6 || y === 12 ? K : (x + y) % 2 ? '#FFE14A' : '#E0BE22');
  }
  return pxSvg(Object.entries(g).map(([k, f]) => { const [x, y] = k.split(','); return `<rect x="${x}" y="${y}" width="1" height="1" fill="${f}"/>`; }).join(''));
})();
function renderYears(el = $('#years')) {
  el.innerHTML = STATIONS.map(s => S.done[s.year]
    ? `<div class="year on">${FOLDER_ON}<span>${s.year}</span></div>`
    : `<div class="year">${FOLDER_OFF}<span>${s.year}</span></div>`).join('');
  el.setAttribute('aria-label', fill(t().progress, { n: doneCount() }));
}
$('#langBtn').addEventListener('click', () => { S.lang = S.lang === 'BM' ? 'EN' : 'BM'; persist(); applyLang(); });
document.addEventListener('click', e => { const go = e.target.closest('[data-go]'); if (go) show(go.dataset.go); });

$('#suggestBtn').addEventListener('click', () => { const n = pick(A) + pick(B); $('#penname').value = n; $('#penname').removeAttribute('aria-invalid'); $('#penErr').textContent = ''; });
$('#penForm').addEventListener('submit', e => {
  e.preventDefault();
  const n = $('#penname').value.trim();
  const err = checkName(n);
  $('#penErr').textContent = err;
  if (err) { $('#penname').setAttribute('aria-invalid', 'true'); $('#penname').focus(); return; }
  $('#penname').removeAttribute('aria-invalid');
  S.penName = n; persist(); show('character');
});

const keepFocus = sel => { renderBuilder(); $(sel)?.focus(); };
$('#slotsL').parentElement.addEventListener('click', e => { const b = e.target.closest('[data-slot]'); if (b) { pickSlot(b.dataset.slot); $(`[data-slot="${b.dataset.slot}"]`).focus(); } });
$('#swatches').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; S.char[slotOf(S.slot).col] = b.dataset.c; persist(); keepFocus(`#swatches [data-c="${b.dataset.c}"]`); });
$('#selPrev').addEventListener('click', () => step(-1));
$('#selNext').addEventListener('click', () => step(1));
$('#rotL').addEventListener('click', () => { S.view = (S.view + VIEWS.length - 1) % VIEWS.length; renderBuilder(); });
$('#rotR').addEventListener('click', () => { S.view = (S.view + 1) % VIEWS.length; renderBuilder(); });
$('#rndBtn').addEventListener('click', () => { randomise(); persist(); renderBuilder(); });
$('#charDone').addEventListener('click', async () => {
  const btn = $('#charDone');
  btn.disabled = true;
  $('#saveState').textContent = t().saving;
  show('story');
  try {
    const r = await saveParticipant({ penName: S.penName, char: S.char, lang: S.lang });
    $('#saveState').textContent = r.mode === 'firebase' ? t().savedCloud : t().savedLocal;
  } catch (err) {
    console.error(err);
    $('#saveState').textContent = t().saveErr;
  } finally { btn.disabled = false; }
});

// ---------- story page (RPG-style text box, types out; tap the box to skip) ----------
let typeTimer = null;
function renderStory() {
  clearTimeout(typeTimer);
  sprite($('#storyChar'), { ...S.char, view: 'S', anim: 'idle' });
  $('#storyName').textContent = S.penName;
  const full = t().story, el = $('#storyType');
  let i = reduced ? full.length : 0;
  const tick = () => { el.textContent = full.slice(0, i); if (i++ < full.length) typeTimer = setTimeout(tick, /[.,]/.test(full[i - 2]) ? 320 : 38); };
  tick();
  $('#storyBox').onclick = () => { clearTimeout(typeTimer); el.textContent = full; };
}
$('#storyNext').addEventListener('click', () => show(byYear(S.cur) && !S.done[S.cur] ? 'station' : 'map'));

// ---------- screens 3 to 6: map, station, input, caught ----------
const doneCount = () => STATIONS.filter(s => S.done[s.year]).length;
const fill = (str, o) => str.replace(/\{(\w)\}/g, (_, k) => o[k]);
const st = () => byYear(S.cur);
const progressBar = el => {
  el.innerHTML = STATIONS.map(s => `<span class="${S.done[s.year] ? 'on' : ''}"></span>`).join('');
  el.setAttribute('aria-label', fill(t().progress, { n: doneCount() }));
};
function renderMap() {
  $('#route').setAttribute('points', ROUTE.map(p => p.join(',')).join(' '));
  $('#mapLabels').innerHTML = LABELS.map(([n, x, y, a]) => `<span class="map-label" style="left:${x}%;top:${y}%;transform:translate(${{ start: 0, middle: -50, end: -100 }[a]}%,-50%)">${n}</span>`).join('');
  const m = $('#mtnTag'); m.textContent = t().mtn; m.style.left = MTN_POS[0] + '%'; m.style.top = MTN_POS[1] + '%';
  const next = STATIONS.find(s => !S.done[s.year]);
  $('#pins').innerHTML = STATIONS.map(s => `<span class="pin${S.done[s.year] ? ' done' : ''}${s === next ? ' next' : ''}" style="left:${s.pos[0]}%;top:${s.pos[1]}%">${s.year}</span>`).join('');
  progressBar($('#progress'));
  renderYears($('#mapYears'));
  $('#mapName').textContent = S.penName;
  $('#mapHint').textContent = next ? fill(t().mapNext, { y: next.year }) : t().mapAll;
}
function renderStation() {
  const s = st();
  $('#stTitle').innerHTML = `${s.year}.ilham <span class="place">${s.place}</span>`;
  $('#stName').textContent = `${t().station} ${s.year}`;
  $('#stStory').textContent = s[S.lang].story;
  $('#stStoryEn').textContent = s.EN.story; $('#stStoryEn').hidden = S.lang !== 'BM';
}

// input screen
let choice = null, prefix = null, strokes = [];
const dc = $('#drawCanvas'), dctx = dc.getContext('2d');
function redraw() {
  dctx.fillStyle = '#fff'; dctx.fillRect(0, 0, dc.width, dc.height);
  dctx.strokeStyle = '#16161D'; dctx.lineWidth = 4; dctx.lineCap = dctx.lineJoin = 'round';
  for (const s of strokes) { dctx.beginPath(); s.forEach(([x, y], i) => (i ? dctx.lineTo(x, y) : dctx.moveTo(x, y))); if (s.length === 1) dctx.lineTo(s[0][0] + .1, s[0][1]); dctx.stroke(); }
}
const pt = e => { const r = dc.getBoundingClientRect(); return [(e.clientX - r.left) * dc.width / r.width, (e.clientY - r.top) * dc.height / r.height]; };
dc.addEventListener('pointerdown', e => { dc.setPointerCapture(e.pointerId); strokes.push([pt(e)]); redraw(); });
dc.addEventListener('pointermove', e => { if (dc.hasPointerCapture(e.pointerId)) { strokes.at(-1).push(pt(e)); redraw(); } });
$('#undoBtn').addEventListener('click', () => { strokes.pop(); redraw(); });
$('#clearBtn').addEventListener('click', () => { strokes = []; redraw(); });

function renderInput(reset) {
  const s = st(), L = s[S.lang];
  $('#inTitle').textContent = `${s.year}_${L.status.toLowerCase().replace(/[^a-z]+/g, '_')}.exe`;
  $('#inPrompt').textContent = L.prompt;
  $('#inPromptEn').textContent = s.EN.prompt; $('#inPromptEn').hidden = S.lang !== 'BM';
  $('#inLabel').textContent = L.label;
  $('#inAudio').hidden = s.kind !== 'listen';
  $('#inDraw').hidden = !['draw', 'listen'].includes(s.kind);
  $('#drawOpt').hidden = s.kind !== 'listen';
  $('#inSign').hidden = s.kind !== 'sign';
  $('#inFlavours').hidden = s.kind !== 'pick';
  $('#inPrefix').hidden = s.kind !== 'sign';
  if (reset) { choice = null; prefix = s.prefixes ? s.prefixes[0] : null; strokes = []; $('#inText').value = ''; $('#inErr').textContent = ''; }
  $('#inText').maxLength = s.maxChars || 80;
  $('#inText').placeholder = L.ph || '';
  $('#inFlavours').classList.toggle('wide', !!s.options && !s.options[0][3]);
  if (s.kind === 'pick') {
    $('#inFlavours').innerHTML = s.options.map(([v, bm, en, c]) => `<button type="button" class="bv flavour" role="radio" aria-checked="${choice === v}" data-c="${v}"${choice === v ? ' style="background:#FFE14A"' : ''}>${c ? `<i style="background:${c}"></i>` : ''}${S.lang === 'BM' ? bm : en}</button>`).join('');
  }
  if (s.kind === 'sign') {
    $('#inPrefix').innerHTML = s.prefixes.map(p => `<button type="button" class="bv flavour" role="radio" aria-checked="${prefix === p}" data-p="${p}"${prefix === p ? ' style="background:#FFE14A"' : ''}>${p}</button>`).join('');
  }
  signPreview(); redraw(); syncPlay();
}
function signPreview() { $('#inSign').textContent = `${prefix || 'JALAN'} ${$('#inText').value.trim().toUpperCase() || '...'}`; }
$('#inText').addEventListener('input', signPreview);
$('#inFlavours').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) { choice = b.dataset.c; renderInput(false); } });
$('#inPrefix').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) { prefix = b.dataset.p; renderInput(false); } });

$('#inForm').addEventListener('submit', async e => {
  e.preventDefault();
  const s = st(), text = $('#inText').value.trim().replace(/\s+/g, ' ');
  const words = text ? text.split(' ').length : 0;
  let err = '';
  if (!text) err = t().errEmpty;
  else if (s.maxWords && words > s.maxWords) err = fill(t().errWords, { n: s.maxWords });
  else if (s.maxChars && text.length > s.maxChars) err = fill(t().errLen, { n: s.maxChars });
  else if (BAD.some(w => text.toLowerCase().replace(/[^a-z]/g, '').includes(w))) err = t().errWord;
  else if (s.kind === 'pick' && !choice) err = t().errPick;
  else if (s.kind === 'draw' && !strokes.length) err = t().errDraw;
  const answer = { kind: s.kind, text, lang: S.lang };
  if (s.kind === 'pick') answer.choice = choice;
  if (s.kind === 'sign') answer.choice = prefix;
  if (!err && strokes.length) { answer.drawing = dc.toDataURL('image/png'); if (answer.drawing.length > 150000) err = t().errBig; }
  $('#inErr').textContent = err;
  if (err) { $('#inText').focus(); return; }
  S.done[s.year] = text; persist();
  show('caught');
  try {
    const r = await saveAnswer(s.year, answer);
    $('#saveState').textContent = r.mode === 'firebase' ? t().savedCloud : t().savedLocal;
  } catch (er) { console.error(er); $('#saveState').textContent = t().saveErr; }
});
function renderCaught() {
  const s = st();
  $('#cFrag').textContent = S.done[s.year] || '';
  $('#cBadge').textContent = '+ ' + s.keepsake[S.lang];
  progressBar($('#cProgress'));
  $('#cCount').textContent = fill(t().progress, { n: doneCount() });
  $('#cNext').dataset.go = doneCount() === STATIONS.length ? 'complete' : 'map';
}
function renderComplete() {
  progressBar($('#dProgress'));
  sprite($('#doneChar'), { ...S.char, view: 'E', anim: 'walk' });   // walking off toward DAG
}
// 2026 listen station audio
const au = $('#bunyi');
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const syncPlay = () => {
  $('#playBtn').textContent = au.paused ? t().play : t().pause;
  $('#playBtn').setAttribute('aria-pressed', String(!au.paused));
};
$('#playBtn').addEventListener('click', () => (au.paused ? au.play() : au.pause()));
['play', 'pause', 'ended'].forEach(ev => au.addEventListener(ev, syncPlay));
au.addEventListener('timeupdate', () => {
  $('#playTime').textContent = mmss(au.currentTime);
  $('#playBar').style.width = (au.duration ? au.currentTime / au.duration * 100 : 0) + '%';
});
const RENDER = { welcome: renderYears, story: renderStory, map: renderMap, station: renderStation, input: () => renderInput(false), caught: renderCaught, complete: renderComplete };
document.querySelector('[data-go="input"]').addEventListener('click', () => renderInput(true), true);

// QR: each station QR opens https://grafiti-hati.vercel.app/?s=<code>; the code is also printed under it.
function goStation(code) {
  const s = byCode(String(code).trim().toLowerCase());
  if (!s) return false;
  S.cur = s.year; persist();
  current = null; show(S.penName ? 'station' : 'welcome');
  return true;
}
const sheet = $('#scanSheet'), video = $('#scanVideo');
let stream = null, scanTimer = null;
function stopCam() { clearTimeout(scanTimer); if (stream) stream.getTracks().forEach(tr => tr.stop()); stream = null; video.hidden = true; }
function codeFrom(raw) { try { return new URL(raw).searchParams.get('s') || raw; } catch { return raw; } }
$('#scanBtn').addEventListener('click', async () => {
  $('#codeErr').textContent = ''; $('#codeIn').value = '';
  $('#scanTip').textContent = t().scanTipNoCam;
  sheet.showModal();
  if (!('BarcodeDetector' in window) || !navigator.mediaDevices) return; // iPhone Safari: camera app + typed code
  try {
    const det = new BarcodeDetector({ formats: ['qr_code'] });
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    video.srcObject = stream; video.hidden = false; await video.play();
    $('#scanTip').textContent = t().scanTip;
    const tick = async () => {
      const [hit] = await det.detect(video).catch(() => []);
      if (hit && goStation(codeFrom(hit.rawValue))) { stopCam(); sheet.close(); return; }
      if (stream) scanTimer = setTimeout(tick, 300);
    };
    tick();
  } catch (er) { console.warn(er); stopCam(); }
});
$('#scanClose').addEventListener('click', () => sheet.close());
sheet.addEventListener('close', stopCam);
$('#codeForm').addEventListener('submit', e => {
  e.preventDefault();
  if (goStation($('#codeIn').value)) sheet.close(); else $('#codeErr').textContent = t().codeErr;
});

applyLang();
const qr = new URLSearchParams(location.search).get('s');
if (qr && byCode(qr.toLowerCase())) { S.cur = byCode(qr.toLowerCase()).year; persist(); history.replaceState(null, '', location.pathname); }
const start = qr && byCode(qr.toLowerCase()) ? 'station' : location.hash.slice(1);
show(STEP[start] ? start : 'welcome', false);
history.replaceState({ s: current }, '', '#' + current);
console.info('Grafiti Hati data mode:', mode());
