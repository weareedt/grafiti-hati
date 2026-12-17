// Staff control board: links and QR, what the DAG laptop shows, live entries, drawing approval, a full test run.
// Works from any device. Staff sign in with Google; firestore.rules holds the list of allowed emails.
import { staff, watchRoom, watchWall } from './db.js';
import { SLOTS } from './slots.js';
import { cleanPerson, drawingKey } from './checks.js';

const $ = s => document.querySelector(s);
const make = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids); return e; };
const YEARS = ['1900', '1850', '2026', '2010', '1994'], TEST = 'cuba';
const here = path => new URL(path, location.href).href;
const why = er => (/billing/i.test(er?.message) ? 'The database is switched off: billing is needed on its Firebase project.'
  : er?.code === 'permission-denied' ? 'The database refused this. Check that the newest firestore.rules are deployed and that your email is on the staff list.'
    : er?.code === 'resource-exhausted' ? 'The free daily limit of the database is used up. It starts again at about 4 pm Malaysia time.'
      : `Could not reach the database (${er?.code || er?.message || er}).`);
const state = (text, bad = false) => { $('#state').textContent = text; $('#state').className = bad ? 'bad' : ''; };

let desk, session = localStorage.getItem('gh.board') ?? '', people = [], wall = {};
const act = run => run.catch(er => { console.error(er); state(why(er), true); });

// ---------- sign-in ----------
let started = false;
async function onUser(user) {
  const b = $('#sign'); b.hidden = false; b.disabled = false;
  b.textContent = user ? 'Sign out' : 'Sign in with Google';
  b.onclick = () => act(user ? desk.signOut().then(() => location.reload()) : desk.signIn());
  if (!user) return state('Staff only. Sign in to open the board.');
  state('Checking...');
  try {
    if (!await desk.allowed()) return state(`${user.email} is not on the staff list.`, true);
  } catch (er) { return state(why(er), true); }
  state(user.email);
  if (started) return;
  started = true; $('#board').hidden = false;
  $('#sesi').value = session; $('#live').src = 'dag.html';
  links(); buttons(); follow(); watchScreen();
}
// shortcut: the wall setting is watched without a retry timer; reload the board if the signal was lost while opening it.
const watchScreen = () => watchWall(d => { wall = d; buttons(); }, er => state(why(er), true)).catch(er => state(why(er), true));

// ---------- session, links, QR ----------
let qrLib = null, qrUrl = '';
async function links() {
  const q = session ? `?sesi=${session}` : '', phone = here('./') + q;
  const link = (id, url) => Object.assign($(id), { href: url, textContent: url });
  link('#lPhone', phone); link('#lWall', here('dag.html') + q + (q ? '&' : '?') + 'tahan'); link('#lMain', here('dag.html'));
  $('#peopleH').textContent = session ? `People in ${session}` : 'People, newest 60 from every session';
  $('#wipe').hidden = session !== TEST; $('#wipe').textContent = `Delete everyone in ${TEST}`;
  try {
    qrLib ??= import('https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/+esm');
    const { default: qrcode } = await qrLib;
    if (phone !== $('#lPhone').href) return;   // the name changed while the QR code was loading
    const qr = qrcode(0, 'M'); qr.addData(phone); qr.make();
    const svg = qr.createSvgTag({ cellSize: 8, margin: 32, scalable: true });
    $('#qr').innerHTML = svg;
    URL.revokeObjectURL(qrUrl); qrUrl = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    Object.assign($('#qrSave'), { href: qrUrl, download: `qr-${session || 'grafiti-hati'}.svg`, hidden: false });
  } catch (er) { qrLib = null; console.error(er); $('#qr').textContent = 'The QR code could not load. The link above still works.'; $('#qrSave').hidden = true; }
}
$('#sesi').addEventListener('input', () => {
  const clean = $('#sesi').value.toLowerCase().replace(/[^a-z0-9-]/g, '');
  if (clean !== $('#sesi').value) $('#sesi').value = clean;
});
$('#sesi').addEventListener('change', () => { session = $('#sesi').value; localStorage.setItem('gh.board', session); links(); buttons(); follow(); });

// ---------- the DAG laptop ----------
function buttons() {
  const held = SLOTS[wall.slot], on = wall.session || '';
  $('#now').textContent = `People: ${on || 'newest 20 from every session'}.${SLOTS.length > 1 ? ` Screen: ${held ? `staying on ${held.title}` : 'playing the loop'}.` : ''}`;
  const b = (text, data, pressed) => make('button', { type: 'button', textContent: text, ariaPressed: String(pressed), onclick: () => act(desk.wall(data)) });
  $('#slots').replaceChildren(
    b(session ? `Show people from ${session}` : 'Show people from every session', { session }, on === session),
    ...SLOTS.length > 1 ? [b('Play the loop', { slot: null }, !held), ...SLOTS.map((s, i) => b(`Stay on ${s.title}`, { slot: i }, wall.slot === i))] : []);
}

// ---------- people ----------
let stop = Promise.resolve(() => {}), turn = 0;
function follow() {
  const mine = ++turn;
  stop.then(f => f()); people = []; draw(); $('#feed').textContent = 'Loading...';
  const lost = er => { console.error(er); if (mine === turn) { $('#feed').textContent = `${why(er)} Trying again every 20 seconds.`; setTimeout(() => { if (mine === turn) follow(); }, 20000); } return () => {}; };
  stop = watchRoom(session, 60, list => { if (mine !== turn) return; people = list; $('#feed').textContent = ''; draw(); }, lost, true).catch(lost);
}
function draw() {
  const focus = document.activeElement?.dataset?.k;
  const rows = people.map(d => {
    const p = cleanPerson(d), drawing = p?.extra['1850'].drawing, key = drawing && drawingKey(d.id, drawing);
    return { ...d, p, drawing, key, shown: !!key && d.drawOk === key, done: YEARS.filter(y => d.answers?.[y]).length };
  });
  const waiting = r => r.drawing && !r.shown && !r.hidden;
  const num = (n, text) => make('span', {}, make('b', { textContent: n }), text);
  $('#nums').replaceChildren(num(rows.length, 'joined'), num(rows.filter(r => r.done === 5).length, 'finished 5 / 5'), num(rows.filter(waiting).length, 'drawings to check'), num(rows.filter(r => r.hidden).length, 'hidden'));
  for (const s of new Set(people.map(d => d.session).filter(Boolean))) if (![...$('#sesis').options].some(o => o.value === s)) $('#sesis').append(make('option', { value: s }));
  $('#list').replaceChildren(...rows.sort((a, b) => !!waiting(b) - !!waiting(a)).map(r => {
    const button = (k, text, run, go) => { const b = make('button', { type: 'button', textContent: text, className: go ? 'go' : '', onclick: () => act(run()) }); b.dataset.k = k + r.id; return b; };
    const card = make('article', { className: r.hidden ? 'off' : waiting(r) ? 'todo' : '' },
      make('h3', { textContent: r.penName }), make('p', { className: 'hint', textContent: `${r.done} / 5 stations${r.session ? ` · ${r.session}` : ''}` }));
    if (!r.p) card.append(make('p', { className: 'bad', textContent: 'Not on the wall: the filter refused this pen name.' }));
    card.append(make('dl', {}, ...YEARS.filter(y => r.answers?.[y]).flatMap(y => [make('dt', { textContent: y }), make('dd', { textContent: String(r.answers[y]), className: r.p?.answers[y] ? '' : 'cut' })])));
    if (r.drawing) card.append(make('img', { src: r.drawing, alt: `Drawing by ${r.penName}` }));
    card.append(make('p', { textContent: r.hidden ? 'Hidden from every wall' : !r.drawing ? 'No 1850 drawing' : r.shown ? 'Drawing is on the ticket' : 'Drawing waiting: the ticket shows their word instead' }));
    const row = make('div', { className: 'row' });
    if (r.drawing) row.append(button('d', r.shown ? 'Take drawing off' : 'Show drawing', () => desk.set(r.id, { drawOk: r.shown ? '' : r.key }), !r.shown));
    row.append(button('h', r.hidden ? 'Bring back' : 'Hide', () => desk.set(r.id, { hidden: !r.hidden })));
    if (!r.hidden && r.p) row.append(button('f', 'Find on wall', () => desk.find(r.id)));
    card.append(row); return card;
  }));
  if (focus) $(`[data-k="${CSS.escape(focus)}"]`)?.focus();
}
$('#wipe').addEventListener('click', () => {
  const list = people.filter(d => d.session === TEST);
  if (list.length && confirm(`Delete ${list.length} test people from ${TEST}, with their answers? This cannot be undone.`)) act(Promise.all(list.map(d => desk.remove(d.id))));
});

// ---------- test run ----------
$('#tryNew').addEventListener('click', () => {
  // The phone page keeps its visitor in this browser. Forget them, and ask for a new sign-in.
  ['gh.state', 'gh.participant', 'gh.answers', 'gh.pending'].forEach(k => localStorage.removeItem(k));
  localStorage.setItem('gh.session', JSON.stringify(TEST)); localStorage.setItem('gh.fresh', 'true');
  $('#tryBox').hidden = false;
  $('#phone').src = `./?sesi=${TEST}&t=${Date.now()}`;
  if (!$('#tryWall').src) $('#tryWall').src = `dag.html?sesi=${TEST}&tahan`;
});

staff(onUser).then(d => { desk = d; }, er => state(why(er), true));
