import { saveParticipant, saveAnswer, saveTicket, findMe, flush, startSession, mode } from './db.js';
import { drawTicket } from './ticket.js';
import { play } from './sfx.js';
import { OPT, COL, rude, contact, tidy } from './checks.js';
import { STATIONS, MTN_POS, LABELS, ROUTE, byYear } from './stations.js';

// ---------- copy (BM approved 9 Dec; builder option names are new, not yet audited) ----------
const T = {
  BM: {
    intro: 'Lima ilham terlepas ke kota. Tangkap semuanya.', ear: 'Sediakan earphone', start: 'MULA',
    penH1: 'NAMA PENA', penBody: 'Setiap penulis ada nama pena. Siapa dirimu hari ini?', penHelper: 'Nama ini akan terpapar di dinding DAG', suggest: 'Cadangkan nama', next: 'SETERUSNYA',
    errShort: 'Nama pena perlu 2 hingga 20 aksara.', errChars: 'Guna huruf, nombor, titik atau garis bawah sahaja.', errWord: 'Cuba nama lain.', errText: 'Cuba ayat lain.', errContact: 'Jangan tulis pautan, akaun atau nombor telefon.',
    story: 'Ilham hadir tak secara linear. Ia datang tanpa diundang. Sebagai penulis kita tangkap dan simpan ilham ini sebelum dicurahkan ke dalam karya.', storyH1: 'CERITA',
    charH1: 'CIPTA WATAKMU', yourChar: 'Watakmu', charSub: 'Watakmu akan berjalan di dinding DAG.', done: 'SELESAI', random: 'RAWAK', rotL: 'Pusing ke kiri', rotR: 'Pusing ke kanan', selPrev: 'Pilihan sebelum', selNext: 'Pilihan seterusnya',
    slots: { hair: 'RAMBUT', tudung: 'TUDUNG', hat: 'TOPI', extras: 'AKSESORI', skin: 'KULIT', top: 'BAJU', bottom: 'BAWAH', shoes: 'KASUT' },
    style: 'Gaya', colour: 'Warna', shoes: 'Kasut', skinNames: ['cerah', 'kuning langsat', 'sederhana', 'sawo matang', 'hitam manis', 'gelap'],
    mapH1: 'PETA', savedCloud: 'Disimpan.', savedLocal: 'Disimpan dalam telefon ini (mod ujian).', saving: 'Menyimpan...', saveErr: 'Tak dapat simpan. Cuba lagi.',
    here: 'AKU DI STESEN {y}',
    mapAll: 'Kesemua ilham sudah ditangkap. Jumpa di DAG!', mtn: 'MULA · MTN', station: 'STESEN',
    guideTitle: 'penjaga_masa.exe', guideTag: '● TAKLIMAT', guideH1: 'PENJAGA MASA', guideBody: 'Ini penjaga masa anda dan kompangnya. Ikut penjaga masa sepanjang perjalanan.', guideNote: 'Paluan kompang itu penting. Bila ia berbunyi, berhenti dan dengar betul-betul.', guideGo: 'FAHAM',
    pauseTitle: 'luar_talian.exe', pauseH1: 'SIMPAN TELEFONMU', pauseBody: 'Tutup fon anda sebentar dan fokus pada ilham yang terzahir.', pauseNote: 'Ikut paluan kompang untuk aksi seterusnya.', pauseGo: 'AKU SUDAH KEMBALI',
    appears: 'ILHAM MENJELMA!', catchIt: 'TANGKAP ILHAM', play: '▶ MAIN', pause: '❚❚ JEDA', loading: 'MEMUAT...', playErr: 'Audio tak dapat dimainkan. Semak talian dan cuba lagi.', more: 'BACA LAGI', drawArea: 'Ruang melukis', undo: 'Undur', clear: 'Padam semua', sketchOpt: 'Lakar rentak bunyi itu sambil mendengar', tagIt: 'CONTENG!',
    caught: 'ILHAM DITANGKAP!', backMap: 'TERUSKAN PERJALANAN', progress: '{n} / 5 ditemui',
    doneH1: 'KELIMA-LIMA ILHAM DALAM GENGGAMAN', doneBody: 'Karyamu sudah bernyawa. Watakmu sedang menuju ke DAG; temui dia di sana.', toDag: 'IKUT PENJAGA MASA KE DAG', atDag: 'AKU SUDAH DI DAG', find: 'JEJAK WATAKMU', findSub: 'Watakmu akan melambai dan disuluh cahaya.', findSent: 'Lihat dinding. Watakmu sedang melambai! Jika karya lain sedang ditayangkan, dia muncul selepas itu.',
    ticketH1: 'KARYAMU', seeTicket: 'LIHAT KARYAMU', saveTicket: 'SIMPAN KARYA', back: 'KEMBALI', ticketWait: 'Mencetak tiket...', ticketErr: 'Tiket tak dapat dicetak. Kembali dan cuba lagi.',
    errEmpty: 'Tulis sesuatu dulu.', errWords: 'Tidak lebih {n} patah perkataan.', errPick: 'Pilih satu dulu.', errLen: 'Tidak lebih {n} aksara.', errDraw: 'Lukis sesuatu dulu.', errBig: 'Lukisan terlalu besar. Padam sedikit.'
  },
  EN: {
    intro: 'Five inspirations have slipped loose into the city. Catch them all.', ear: 'Bring your earphones', start: 'START',
    penH1: 'PEN NAME', penBody: 'Every writer has a pen name. What’s yours?', penHelper: 'This name will appear on the DAG walls.', suggest: 'Suggest a name', next: 'NEXT',
    errShort: 'Pen names need 2 to 20 characters.', errChars: 'Use letters, numbers, dots or underscores only.', errWord: 'Try another name.', errText: 'Try other words.', errContact: 'No links, accounts or phone numbers.',
    story: 'Inspiration does not arrive in a straight line. It comes uninvited. As writers, we catch it and keep it before pouring it into our work.', storyH1: 'STORY',
    charH1: 'SHAPE YOUR CHARACTER', yourChar: 'Your character', charSub: 'It will walk the DAG walls.', done: 'DONE', random: 'RANDOM', rotL: 'Turn left', rotR: 'Turn right', selPrev: 'Previous option', selNext: 'Next option',
    slots: { hair: 'HAIR', tudung: 'TUDUNG', hat: 'HAT', extras: 'EXTRAS', skin: 'SKIN', top: 'TOP', bottom: 'BOTTOM', shoes: 'SHOES' },
    style: 'Style', colour: 'Colour', shoes: 'Shoes', skinNames: ['light', 'light medium', 'medium', 'medium tan', 'tan', 'deep'],
    mapH1: 'MAP', savedCloud: 'Saved.', savedLocal: 'Saved on this phone (test mode).', saving: 'Saving...', saveErr: 'Could not save. Try again.',
    here: 'I’M AT STATION {y}',
    mapAll: 'All inspirations caught. See you at DAG!', mtn: 'START · MTN', station: 'STATION',
    guideTitle: 'timekeeper.exe', guideTag: '● BRIEFING', guideH1: 'TIMEKEEPER', guideBody: 'This is your timekeeper and their kompang. Follow the timekeeper along the walk.', guideNote: 'The kompang beat matters. When it sounds, stop and listen closely.', guideGo: 'GOT IT',
    pauseTitle: 'offline.exe', pauseH1: 'PHONE AWAY', pauseBody: 'Put your phone down for a moment and focus on the inspiration taking shape.', pauseNote: 'Follow the kompang beat for what comes next.', pauseGo: 'I\'M BACK',
    appears: 'INSPIRATION APPEARS!', catchIt: 'CATCH IT', play: '▶ PLAY', pause: '❚❚ PAUSE', loading: 'LOADING...', playErr: 'Could not play the audio. Check your signal and try again.', more: 'READ MORE', drawArea: 'Drawing area', undo: 'Undo', clear: 'Clear all', sketchOpt: 'Sketch the rhythm of the sound while you listen', tagIt: 'TAG IT!',
    caught: 'INSPIRATION CAUGHT!', backMap: 'KEEP WALKING', progress: '{n} / 5 found',
    doneH1: 'ALL FIVE INSPIRATIONS IN HAND', doneBody: 'Your work has come alive. Your character is heading to DAG; meet them there.', toDag: 'FOLLOW THE TIMEKEEPER TO DAG', atDag: 'I’M AT DAG', find: 'FIND ME', findSub: 'Your character waves and steps into a spotlight.', findSent: 'Look at the walls. Your character is waving! If another work is playing, it appears right after.',
    ticketH1: 'YOUR PIECE', seeTicket: 'SEE YOUR PIECE', saveTicket: 'SAVE IMAGE', back: 'BACK', ticketWait: 'Printing your ticket...', ticketErr: 'Could not print the ticket. Go back and try again.',
    errEmpty: 'Write something first.', errWords: '{n} words max.', errPick: 'Pick one first.', errLen: '{n} characters max.', errDraw: 'Draw something first.', errBig: 'Drawing too big. Erase some.'
  }
};
const VIEWS = ['S', 'SE', 'E', 'NE', 'N', 'NW', 'W', 'SW'];
const GLITCH = {
  welcome: 'top:64%;left:0;width:86px;height:4px;background:#D93A2F|top:calc(64% + 4px);left:8px;width:80px;height:3px;background:#1D4FB8|top:50%;right:0;width:83px;height:4px;background:#D93A2F|top:calc(50% + 4px);right:6px;width:78px;height:3px;background:#1D4FB8|top:33%;right:0;width:63px;height:10px;background:rgba(22,22,29,.4)',
  penname: 'top:85%;left:0;width:82px;height:4px;background:#D93A2F|top:calc(85% + 4px);left:5px;width:74px;height:3px;background:#1D4FB8|top:60%;left:0;width:43px;height:4px;background:#D93A2F|top:44%;right:0;width:48px;height:10px;background:rgba(22,22,29,.4)',
  character: 'top:78%;left:0;width:40px;height:4px;background:#D93A2F|top:calc(78% + 4px);left:4px;width:26px;height:3px;background:#1D4FB8|top:72%;left:0;width:71px;height:16px;background:rgba(29,79,184,.6)|top:71%;right:0;width:110px;height:22px;background:#FFE14A',
  map: 'top:30%;right:0;width:70px;height:4px;background:#D93A2F|top:calc(30% + 4px);right:6px;width:60px;height:3px;background:#1D4FB8|top:58%;left:0;width:52px;height:8px;background:rgba(22,22,29,.4)'
};

// ---------- state (kept on the phone so a refresh does not lose progress) ----------
// One QR at the start opens /?sesi=<name>. It tags every entry, so DAG can show that session's group.
const opened = new URLSearchParams(location.search);
startSession(opened.get('sesi'), opened.has('baru'));
if (opened.has('baru')) { opened.delete('baru'); history.replaceState(null, '', '?' + opened); }   // a reload keeps this new person
const saved = JSON.parse(localStorage.getItem('gh.state') || '{}');
const S = Object.assign({
  lang: 'BM', penName: '', view: 0, slot: 'hair', done: {}, extra: {}, cur: null,
  char: { hairStyle: 'short', hair: COL.hair[0], hijab: COL.hijab[0], hat: COL.hat[0], skin: COL.skin[1], topType: 'tee', top: COL.top[1], bottomType: 'pants', bottom: COL.bottom[0], shoes: 'sneakers', acc: 'none' }
}, saved);
if (['', '#welcome'].includes(location.hash)) S.lang = 'BM';   // every start is in BM; a refresh mid-journey keeps the visitor's choice
if (!['hair', 'tudung', 'hat', 'extras', 'skin', 'top', 'bottom', 'shoes'].includes(S.slot)) S.slot = 'hair';
const persist = () => localStorage.setItem('gh.state', JSON.stringify({ lang: S.lang, penName: S.penName, char: S.char, done: S.done, extra: S.extra, cur: S.cur }));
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
  if (current === 'character') renderBuilder();
  if (RENDER[current]) RENDER[current]();
  SAYS.forEach((key, el) => { el.textContent = typeof key === 'function' ? key() : t()[key]; });
}
// Messages (errors, saving, find me) remember which line they show, so a language switch translates them too.
const SAYS = new Map();
const say = (sel, key = '') => { const el = $(sel); if (key) SAYS.set(el, key); else SAYS.delete(el); el.textContent = typeof key === 'function' ? key() : key && t()[key];
  if (typeof key === 'function' || /^err|Err$/.test(key)) play('err');   // error lines are err… / …Err keys, or a function for the ones with a number
};

// ---------- router ----------
let current = null;
const STEP = { welcome: ['LITERATUR', '19.12.2026'], penname: ['GRAFITI HATI', '1 / 2'], character: ['GRAFITI HATI', '2 / 2'], guide: ['GRAFITI HATI', ''], story: ['GRAFITI HATI', ''], map: ['GRAFITI HATI', ''], artist: ['GRAFITI HATI', ''], pause: ['GRAFITI HATI', ''], listen: ['GRAFITI HATI', ''], station: ['GRAFITI HATI', ''], input: ['GRAFITI HATI', ''], caught: ['GRAFITI HATI', ''], complete: ['GRAFITI HATI', ''], room: ['GRAFITI HATI', ''], ticket: ['GRAFITI HATI', ''] };
const WALK = ['map', 'artist', 'pause', 'listen', 'station', 'input', 'caught', 'complete', 'room', 'ticket'];
// The bar's back button, for a tap made too soon. Not after a catch: that answer is already saved.
const BACK = { penname: 'welcome', character: 'penname', guide: 'character', story: 'guide', map: 'story', artist: 'map', pause: 'artist', listen: 'artist', station: 'pause', input: 'station', complete: 'map', room: 'complete', ticket: 'room' };
function show(name, push = true) {
  if (['character', 'guide', 'story'].includes(name) && !S.penName) name = 'penname';
  if (WALK.includes(name) && !S.penName) name = 'welcome';
  if (['artist', 'pause', 'station', 'listen', 'input', 'caught'].includes(name) && !byYear(S.cur)) name = 'map';
  const listening = byYear(S.cur)?.kind === 'listen';   // Khairul's 2026: artist > listen (dark) > station > input, no phones-away screen
  if (name === 'pause' && listening) name = 'listen';
  if (name === 'listen' && !listening) name = 'station';
  if (['complete', 'room', 'ticket'].includes(name) && doneCount() < STATIONS.length) name = 'map';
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
  $('.app').classList.toggle('offline', ['guide', 'pause', 'listen'].includes(name));   // the dark screens: guide briefing, phones away, and the 2026 listen
  let back = BACK[name];
  if (back === 'pause' && listening) back = 'listen';
  $('#backBtn').hidden = !back; $('#backBtn').dataset.go = back || '';
  if (push) history.pushState({ s: name }, '', '#' + name);
  if (name === 'penname') { $('#penname').value = S.penName; }
  if (name === 'character') { $('#stageName').textContent = S.penName; renderBuilder(); }
  if (name === 'map') sprite($('#mapChar'), { ...S.char, view: 'S', anim: 'wave' });
  if (RENDER[name]) RENDER[name]();
  if (!['listen', 'station', 'input'].includes(name)) $('#bunyi').pause();   // the sound may run on through the story and the sketch
  if (name === 'room') say('#findState');
  if (push && name === 'caught') { play('spray'); play('catch', 0.3); }   // forward only: Back or a reload stays quiet
  if (push && name === 'complete') play('fanfare');
  if (push && name === 'ticket') punchDue = true;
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
  if (n.length < 2 || n.length > 20) return 'errShort';
  if (!/^[\p{L}\p{N}_.]+$/u.test(n)) return 'errChars';
  if (rude(n) || contact(n)) return 'errWord';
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
    $('#selName').textContent = sl.col === 'skin' ? t().skinNames[i] : `${t().colour} ${i + 1}`;
    $('#selCount').textContent = `${i + 1} / ${COL[sl.col].length}`;
  }
  $('#swatches').innerHTML = swatchColours(sl).map((c, i) => `<button type="button" class="sw" style="background:${c}" data-c="${c}" aria-pressed="${S.char[sl.col] === c}" aria-label="${sl.col === 'skin' ? t().skinNames[i] : `${t().colour} ${i + 1}`}"></button>`).join('');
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
document.addEventListener('click', e => { const b = e.target.closest('button, [data-go]'); if (b && !b.disabled) play('tap'); }, true);
document.addEventListener('click', e => { const go = e.target.closest('[data-go]'); if (go) show(go.dataset.go); });

$('#suggestBtn').addEventListener('click', () => { const n = pick(A) + pick(B); $('#penname').value = n; $('#penname').removeAttribute('aria-invalid'); say('#penErr'); });
$('#penForm').addEventListener('submit', e => {
  e.preventDefault();
  const n = $('#penname').value.trim();
  const err = checkName(n);
  say('#penErr', err);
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
  say('#saveState', 'saving');
  show('guide');
  try {
    const r = await saveParticipant({ penName: S.penName, char: S.char, lang: S.lang });
    say('#saveState', r.mode === 'firebase' ? 'savedCloud' : 'savedLocal');
  } catch (err) {
    console.error(err);
    say('#saveState', 'saveErr');
  } finally { btn.disabled = false; }
});

// ---------- story page (RPG-style text box, types out; tap the box to skip) ----------
let typeTimer = null;
function renderStory() {
  fetchArtists();
  clearTimeout(typeTimer);
  sprite($('#storyChar'), { ...S.char, view: 'S', anim: 'idle' });
  $('#storyName').textContent = S.penName;
  const full = t().story, el = $('#storyType');
  let i = reduced || el.textContent ? full.length : 0;   // types once; a language switch shows the whole text
  let heard = 0;
  const tick = () => {
    el.textContent = full.slice(0, i);
    if (i > 0 && full[i - 1].trim() && performance.now() - heard > 75) { heard = performance.now(); play('key'); }   // a key for each letter, at most ~13 a second
    if (i++ < full.length) typeTimer = setTimeout(tick, /[.,]/.test(full[i - 2]) ? 320 : 38);
  };
  tick();
  $('#storyBox').onclick = () => { clearTimeout(typeTimer); el.textContent = full; };
}
$('#storyNext').addEventListener('click', () => show('map'));

// ---------- screens 3 to 8: map, artist, station, input, caught, complete, room ----------
let picked = null;   // station tapped on the map; otherwise the next one not caught yet
const target = () => byYear(picked) || STATIONS.find(s => !S.done[s.year]);
const doneCount = () => STATIONS.filter(s => S.done[s.year]).length;
const fill = (str, o) => str.replace(/\{(\w)\}/g, (_, k) => o[k]);
const st = () => byYear(S.cur);
const progressBar = el => {
  el.innerHTML = STATIONS.map(s => `<span class="${S.done[s.year] ? 'on' : ''}"></span>`).join('');
  el.setAttribute('aria-label', fill(t().progress, { n: doneCount() }));
};
function renderMap() {
  fetchArtists();
  $('#route').setAttribute('points', ROUTE.map(p => p.join(',')).join(' '));
  $('#mapLabels').innerHTML = LABELS.map(([n, x, y, a]) => `<span class="map-label" style="left:${x}%;top:${y}%;transform:translate(${{ start: 0, middle: -50, end: -100 }[a]}%,-50%)">${n}</span>`).join('');
  const m = $('#mtnTag'); m.textContent = t().mtn; m.style.left = MTN_POS[0] + '%'; m.style.top = MTN_POS[1] + '%';
  const to = target();
  $('#pins').innerHTML = STATIONS.map(s => `<button type="button" class="pin${S.done[s.year] ? ' done' : ''}${s === to ? ' next' : ''}" data-year="${s.year}" aria-pressed="${s === to}" aria-label="${t().station} ${s.year}, ${s.place}" style="left:${s.pos[0]}%;top:${s.pos[1]}%">${s.year}</button>`).join('');
  progressBar($('#progress'));
  renderYears($('#mapYears'));
  $('#mapName').textContent = S.penName;
  $('#mapHint').textContent = to ? '' : t().mapAll;
  $('#hereBtn').textContent = to ? fill(t().here, { y: to.year }) : t().next;
}
$('#pins').addEventListener('click', e => { const b = e.target.closest('[data-year]'); if (!b) return; picked = b.dataset.year; renderMap(); $(`#pins [data-year="${picked}"]`).focus(); });
// Self check-in: no QR at the stations. A station is only crossed off once its answer is in.
$('#hereBtn').addEventListener('click', () => {
  const to = target();
  if (!to) return show('complete');
  S.cur = to.year; picked = null; persist(); show('artist');
});
// Long texts show their first sentences; the button opens the rest. Nothing is rewritten.
function brief(el, text) {
  const parts = text.match(/.+?[.!?](?=\s|$)\s*/g) || [text];
  let n = 1;
  while (n < parts.length && parts.slice(0, n + 1).join('').length <= 130) n++;
  el.textContent = parts.slice(0, n).join('');
  if (n === parts.length) return;
  const b = Object.assign(document.createElement('button'), { type: 'button', className: 'more', textContent: t().more });
  b.onclick = () => { el.textContent = text; el.tabIndex = -1; el.focus({ preventScroll: true }); };
  el.append(' ', b);
}
// Artist pictures are fetched while people are still on the story and map, so check-in shows them at once.
let fetched = null;
const fetchArtists = () => { fetched ??= STATIONS.map(s => Object.assign(new Image(), { src: s.avatar })); };
function renderArtist() {
  const s = st();
  $('#arTitle').innerHTML = `${s.year}.profil <span class="place">${s.place}</span>`;
  const img = $('#arImg');
  if (img.getAttribute('src') !== s.avatar) { img.hidden = true; img.onload = () => { img.hidden = false; }; img.src = s.avatar; }   // never show the previous artist while this one loads
  $('#arName').textContent = s.writer;
  $('#arBio').textContent = s.bio[S.lang];
}
function renderListen() {
  const s = st();
  $('#liTitle').textContent = `${s.year}_${s[S.lang].status.toLowerCase()}.exe`;
  $('#liPrompt').textContent = s[S.lang].prompt;
  syncPlay();
}
function renderStation() {
  const s = st();
  $('#stTitle').innerHTML = `${s.year}.ilham <span class="place">${s.place}</span>`;
  $('#stName').textContent = `${t().station} ${s.year}`;
  if (['2026', '2010'].includes(s.year)) $('#stStory').textContent = s[S.lang].story;   // short enough to show whole, no BACA LAGI
  else brief($('#stStory'), s[S.lang].story);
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

const inked = () => strokes.reduce((n, s) => n + s.reduce((m, p, i) => m + (i ? Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]) : 0), 0), 0);   // length of the lines: a dot or two is not a drawing

function renderInput(reset) {
  const s = st(), L = s[S.lang];
  $('#inTitle').textContent = `${s.year}_${L.status.toLowerCase().replace(/[^a-z]+/g, '_')}.exe`;
  $('#inPrompt').textContent = L.prompt;
  $('#inLabel').textContent = L.label;
  $('#inDraw').hidden = !['draw', 'listen'].includes(s.kind);
  $('#drawOpt').hidden = s.kind !== 'listen';
  $('#inSign').hidden = s.kind !== 'sign';
  $('#inFlavours').hidden = s.kind !== 'pick';
  $('#inPrefix').hidden = s.kind !== 'sign';
  if (reset) { choice = null; prefix = s.prefixes ? s.prefixes[0] : null; strokes = []; $('#inText').value = ''; say('#inErr'); say('#playErr'); }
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
  const s = st(), text = tidy($('#inText').value);
  const words = text ? text.split(' ').length : 0;
  let err = '';
  if (!text) err = 'errEmpty';
  else if (s.maxWords && words > s.maxWords) err = () => fill(t().errWords, { n: s.maxWords });
  else if (s.maxChars && text.length > s.maxChars) err = () => fill(t().errLen, { n: s.maxChars });
  else if (text.length > 80) err = () => fill(t().errLen, { n: 80 });
  else if (rude(text)) err = 'errText';
  else if (contact(text)) err = 'errContact';
  else if (s.kind === 'pick' && !choice) err = 'errPick';
  else if (s.kind === 'draw' && inked() < 60) err = 'errDraw';
  const answer = { kind: s.kind, text, lang: S.lang };
  if (s.kind === 'pick') answer.choice = choice;
  if (s.kind === 'sign') answer.choice = prefix;
  if (!err && strokes.length) { answer.drawing = dc.toDataURL('image/png'); if (answer.drawing.length > 150000) err = 'errBig'; }
  say('#inErr', err);
  if (err) { $('#inText').focus(); return; }
  S.done[s.year] = text; S.extra[s.year] = { choice: answer.choice, drawing: answer.drawing }; persist();
  show('caught');
  try {
    const r = await saveAnswer(s.year, answer);
    say('#saveState', r.mode === 'firebase' ? 'savedCloud' : 'savedLocal');
  } catch (er) { console.error(er); say('#saveState', 'saveErr'); }
});
function renderCaught() {
  const s = st();
  $('#cFrag').textContent = S.done[s.year] || '';
  $('#cBadge').textContent = '+ ' + s.keepsake[S.lang];
  progressBar($('#cProgress'));
  $('#cCount').textContent = fill(t().progress, { n: doneCount() });
  $('#cNext').dataset.go = doneCount() === STATIONS.length ? 'complete' : 'map';
}
function renderRoom() {
  sprite($('#roomChar'), { ...S.char, view: 'S', anim: 'wave' });
  $('#roomName').textContent = S.penName;
}
$('#findBtn').addEventListener('click', async () => {
  const b = $('#findBtn'); b.disabled = true;
  try { await findMe(); say('#findState', 'findSent'); play('bell'); }
  catch (er) { console.error(er); say('#findState', 'saveErr'); }
  setTimeout(() => { b.disabled = false; }, 5000);   // one wave at a time
});
function renderComplete() {
  progressBar($('#dProgress'));
  sprite($('#doneChar'), { ...S.char, view: 'E', anim: 'walk' });   // walking off toward DAG
}
// the final piece: drawn once per visit, shown as a picture (long-press also saves it) and shared or downloaded
let ticket = null, punchDue = false;   // punch once when the ticket is reached, not on a language redraw
async function renderTicket() {
  const img = $('#ticketImg'), btn = $('#saveTicket');
  btn.disabled = true; img.hidden = true; $('#ticketState').textContent = t().ticketWait;
  const run = renderTicket.run = {};   // a language switch while drawing starts a newer one
  try {
    const blob = await drawTicket(S);
    if (renderTicket.run !== run) return;
    ticket = new File([blob], `tiket-sehala-${S.penName}.png`, { type: 'image/png' });
    URL.revokeObjectURL(img.src); img.src = URL.createObjectURL(blob);
    img.alt = `${t().ticketH1}: ${STATIONS.map(s => S.done[s.year]).join(' / ')}`;
    img.hidden = false; btn.disabled = false; $('#ticketState').textContent = '';
    if (punchDue) { punchDue = false; play('punch', reduced || !blob.layers ? 0 : 1.55); if (!reduced) printOut(img, blob); }   // the ticket prints out, then the punch lands
    // keep a copy for staff; sent again on the next visit to this page if it failed, skipped if this exact ticket is already there
    const sig = JSON.stringify([S.penName, S.lang, S.done]);
    if (localStorage.getItem('gh.ticketSent') !== sig) saveTicket(blob, S.penName)
      .then(() => localStorage.setItem('gh.ticketSent', sig)).catch(er => console.warn('Ticket not stored yet', er));
  } catch (er) { console.error(er); if (renderTicket.run === run) { $('#ticketState').textContent = t().ticketErr; play('err'); } }
}
// The finished picture stays hidden (but keeps its place) while its layers play the printing over it.
function printOut(img, { layers, paperTop, paperH }) {
  if (!layers) return;
  img.style.visibility = 'hidden';
  img.decode().catch(() => {}).then(() => {
    const box = document.createElement('div');   // layout position, not on-screen: the page may still be sliding in
    box.className = 'tix-anim'; box.setAttribute('aria-hidden', 'true');
    box.style.cssText = `left:${img.offsetLeft}px;top:${img.offsetTop}px;width:${img.offsetWidth}px;height:${img.offsetHeight}px;--top:${paperTop * 100}%;--h:${paperH * 100}%`;
    const slot = Object.assign(document.createElement('div'), { className: 'tix-slot' });
    layers[1].className = 'tix-paper'; slot.append(layers[1]); box.append(layers[0], slot, layers[2]); img.parentElement.append(box); play('print');
    const done = () => { box.remove(); img.style.visibility = ''; };
    layers[1].addEventListener('animationend', e => { if (e.animationName === 'tix-punch') done(); });
    setTimeout(done, 3000);   // in case the animation never ends (tab hidden)
  });
}
$('#saveTicket').addEventListener('click', async () => {
  if (navigator.canShare?.({ files: [ticket] })) {
    try { await navigator.share({ files: [ticket] }); return; }
    catch (er) { if (er.name === 'AbortError') return; }
  }
  Object.assign(document.createElement('a'), { href: $('#ticketImg').src, download: ticket.name }).click();
});
$('#ticketBack').addEventListener('click', () => show('room'));
// 2026 listen station audio
const au = $('#bunyi');
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let waiting = false;
const syncPlay = () => {
  $('#playBtn').textContent = waiting ? t().loading : au.paused ? t().play : t().pause;
  $('#playBtn').setAttribute('aria-pressed', String(!au.paused));
  $('#playTime').textContent = mmss(au.currentTime) + (au.duration ? ' / ' + mmss(au.duration) : '');
};
$('#playBtn').addEventListener('click', async () => {
  if (!au.paused) return au.pause();
  say('#playErr');
  if (au.error) au.load();
  try { await au.play(); }
  catch (er) { if (er.name !== 'AbortError') { console.error(er); waiting = false; syncPlay(); say('#playErr', 'playErr'); } }
});
['play', 'waiting'].forEach(ev => au.addEventListener(ev, () => { waiting = au.readyState < 3; syncPlay(); }));
['playing', 'pause', 'ended', 'loadedmetadata'].forEach(ev => au.addEventListener(ev, () => { waiting = false; syncPlay(); }));
au.addEventListener('timeupdate', () => {
  syncPlay();
  $('#playBar').style.width = (au.duration ? au.currentTime / au.duration * 100 : 0) + '%';
});
const RENDER = { welcome: renderYears, story: renderStory, map: renderMap, artist: renderArtist, station: renderStation, listen: renderListen, input: () => renderInput(false), caught: renderCaught, complete: renderComplete, room: renderRoom, ticket: renderTicket };
document.querySelector('[data-screen="station"] [data-go]').addEventListener('click', () => renderInput(true), true);   // a fresh answer for each station

applyLang();
const start = location.hash.slice(1);
show(STEP[start] ? start : 'welcome', false);
history.replaceState({ s: current }, '', location.pathname + '#' + current);
flush();   // send anything a past visit could not
addEventListener('online', flush);
console.info('Grafiti Hati data mode:', mode());
