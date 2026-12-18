// Staff control room: status cards, today's counts, what every DAG screen shows (each reports every 30 s),
// links and QR, what the DAG laptop shows, live entries with hide / take drawing off / find, a full test run.
// Opened with the staff link (?key=…): the key is checked by firestore.rules and kept in this browser.
import { staff, watchRoom, watchWall, watchPeople, watchGroups } from './db.js';
import { SLOTS } from './slots.js';
import { cleanPerson, drawingKey } from './checks.js';

const $ = s => document.querySelector(s);
const make = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids); return e; };
const YEARS = ['1900', '1850', '2026', '2010', '1994'], TEST = 'cuba', ONLINE = 75000;
const here = path => new URL(path, location.href).href;
const why = er => (/billing/i.test(er?.message) ? 'The database is switched off: billing is needed on its Firebase project.'
  : er?.code === 'permission-denied' ? 'The database refused this. Open the board again from the staff link.'
    : er?.code === 'resource-exhausted' ? 'The free daily limit of the database is used up. It starts again at about 4 pm Malaysia time.'
      : `Could not reach the database (${er?.code || er?.message || er}).`);
const link = (text, kind = '') => { $('#link').textContent = text; $('#link').className = `badge ${kind}`; };
const ago = ms => { const s = Math.max(0, Math.round((Date.now() - ms) / 1000)); return s < 60 ? `${s} s ago` : s < 3600 ? `${Math.round(s / 60)} min ago` : `${Math.round(s / 3600)} h ago`; };
const time = ms => new Date(ms).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

let desk, session = localStorage.getItem('gh.board') ?? '', people = [], wall = {}, screens = [];
const act = run => run.catch(er => { console.error(er); link(why(er), 'bad'); });

// ---------- staff key ----------
const url = new URL(location.href);
if (url.searchParams.get('key')) { localStorage.setItem('gh.key', url.searchParams.get('key')); url.searchParams.delete('key'); history.replaceState(null, '', url); }
$('#env').textContent = ['localhost', '127.0.0.1'].includes(location.hostname) ? 'This computer' : location.hostname;
staff(localStorage.getItem('gh.key')).then(d => {
  desk = d; $('#board').hidden = false;
  $('#sesi').value = session;
  links(); buttons(); follow(); watchScreen();
  watchGroups(200, l => { presses = l; groups(); }, er => console.error('group history', er)).catch(er => console.error('group history', er));
  watchPeople(500, l => { everyone = l; groups(); }, er => { console.error(er); $('#grpNow').textContent = `${why(er)} Reload this board to try again.`; }).catch(er => { console.error(er); $('#grpNow').textContent = why(er); });
  desk.screens(list => { screens = list; drawScreens(); kpis(); link('Live', 'ok'); }, er => link(why(er), 'bad'));
}, er => {
  console.error(er); $('#gate').hidden = false;
  $('#gateText').textContent = er.code === 'no-key' ? 'Open this board from the staff link.'
    : er.code === 'permission-denied' ? 'This staff link is wrong or old. Ask Dayang for the current one.' : why(er);
  if (er.code === 'permission-denied') localStorage.removeItem('gh.key');
});
// shortcut: the wall setting is watched without a retry timer; reload the board if the signal was lost while opening it.
const watchScreen = () => watchWall(d => { wall = d; buttons(); groups(); }, er => link(why(er), 'bad')).catch(er => link(why(er), 'bad'));
setInterval(() => { $('#clock').textContent = new Date().toLocaleTimeString('en-GB'); if (desk) { kpis(); drawScreens(); document.querySelectorAll('[data-at]').forEach(e => { e.textContent = `Picture from ${ago(+e.dataset.at)}`; }); } }, 1000);

// ---------- session, links, QR ----------
let qrLib = null, qrUrl = '';
async function links() {
  const q = session ? `?sesi=${session}` : '', phone = here('./') + q;
  const put = (id, u) => Object.assign($(id), { href: u, textContent: u });
  put('#lPhone', phone); put('#lWall', here('dag.html') + q + (q ? '&' : '?') + 'tahan'); put('#lMain', here('dag.html'));
  put('#lDemo', here('dag.html') + '?demo' + (session && session !== TEST ? `&sesi=${session}` : ''));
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

// ---------- groups: has a group started, and the groups before it ----------
// Each "New group starts now" press is kept (db.js: groups). Everyone who joins after a press, until the next press or undo, is that group.
// People who joined with no group started are grouped by join time: 20 minutes with nobody joining starts the next group.
// Each session name is grouped on its own, so test entries do not split a real group.
const GAP = 20 * 60000;
let everyone = [], presses = [];
const day = ms => new Date(ms).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
function groups() {
  const from = wall.from?.toMillis?.() ?? 0, out = [], open = new Map();
  const log = presses.map(p => ({ at: p.at?.toMillis?.(), on: p.on, by: p.by })).filter(p => p.at);
  if (from && !log.some(p => p.on && Math.abs(p.at - from) < 5000)) log.push({ at: from, on: true, by: '' });   // pressed before presses were kept
  log.sort((a, b) => a.at - b.at);
  const pressAt = t => { let k = null; for (const p of log) { if (p.at > t) break; k = p.on ? p : null; } return k; };
  const list = everyone.filter(d => d.createdAt?.toMillis).map(d => ({ ...d, t: d.createdAt.toMillis() })).sort((a, b) => a.t - b.t);
  for (const d of list) {
    const sesi = d.session || '', press = pressAt(d.t), g = open.get(sesi);
    if (g && g.press === press && (press || d.t - g.to < GAP)) { g.to = d.t; g.people.push(d); }
    else { const n = { from: d.t, to: d.t, session: sesi, people: [d], press }; out.push(n); open.set(sesi, n); }
  }
  for (const p of log) if (p.on && !out.some(g => g.press === p)) out.push({ from: p.at, to: p.at, session: '', people: [], press: p });   // a group nobody has joined (yet)
  // who the DAG laptop shows now: the newest 60 of its session (dag.js MAX)
  const onWall = new Set(list.filter(d => !d.hidden && (!wall.session || d.session === wall.session)).slice(-60).map(d => d.id));
  const since = from ? list.filter(d => d.t >= from) : [], last = list[list.length - 1]?.t, busy = last && Date.now() - last < 15 * 60000;
  $('#grpBadge').className = `badge ${from && since.length && busy ? 'ok' : from ? 'warn' : ''}`;
  $('#grpBadge').textContent = !from ? 'No group started' : !since.length ? 'Waiting for people' : busy ? 'Group joining' : 'Group under way';
  $('#grpNow').textContent = from
    ? `A guide started a group at ${time(from)}${day(from) === day(Date.now()) ? '' : `, ${day(from)}`}. ${since.length ? `${since.length} ${since.length === 1 ? 'person has' : 'people have'} joined since, the last at ${time(since[since.length - 1].t)}.` : 'Nobody has scanned the QR since.'}`
    : `Nobody has pressed "New group starts now" yet.${last ? ` The last person joined at ${time(last)}, ${day(last)}.` : ''}`;
  const by = { guide: 'by a guide', staff: 'from this board', '': '' };
  const rows = out.sort((a, b) => (b.press?.at ?? b.from) - (a.press?.at ?? a.from)).map(g => {
    const seen = g.people.filter(d => onWall.has(d.id)).length, now = from && g.press && Math.abs(g.press.at - from) < 5000, n = g.people.length;
    return make('tr', {},
      make('td', { textContent: day(g.press?.at ?? g.from) }),
      make('td', { textContent: g.press ? `${time(g.press.at)} ${by[g.press.by] ?? ''}`.trim() : 'no group started' }),
      make('td', { textContent: !n ? '–' : g.from === g.to ? time(g.from) : `${time(g.from)}–${time(g.to)}` }),
      make('td', { textContent: g.session || 'main QR' }),
      make('td', { textContent: g.people.length }),
      make('td', { textContent: g.people.filter(d => d.hidden).length || '' }),
      make('td', { textContent: !seen ? '–' : seen === g.people.length ? 'all' : `${seen} of ${g.people.length}` }),
      make('td', {}, ...now ? [make('span', { className: 'badge ok', textContent: 'Current' })] : []));
  });
  $('#grpList').replaceChildren(rows.length ? make('table', {},
    make('thead', {}, make('tr', {}, ...['Day', 'Started', 'Joined', 'Session', 'People', 'Hidden', 'On the wall', ''].map(t => make('th', { textContent: t })))),
    make('tbody', {}, ...rows)) : make('p', { className: 'empty', textContent: 'Nobody has joined yet.' }));
}

// ---------- the DAG laptop ----------
function buttons() {
  const held = SLOTS[wall.slot], on = wall.session || '';
  const since = wall.from?.toDate?.();
  $('#now').textContent = `People: ${on || 'newest 60 from every session'}${since ? `, group started ${since.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} (earlier people stay on the walls until newcomers replace them)` : ''}.${SLOTS.length > 1 ? ` Screen: ${held ? `staying on ${held.title}` : 'playing the loop'}.` : ''}`;
  const b = (text, data, pressed) => make('button', { type: 'button', className: 'btn small', textContent: text, ariaPressed: String(pressed), onclick: () => act(desk.wall(data)) });
  $('#slots').replaceChildren(
    b(session ? `Show people from ${session}` : 'Show people from every session', { session }, on === session),
    b('New group starts now', { from: 'now' }, false),
    ...since ? [b('Clear group start', { from: null }, false)] : [],
    ...SLOTS.length > 1 ? [b('Play the loop', { slot: null }, !held), ...SLOTS.map((s, i) => b(`Stay on ${s.title}`, { slot: i }, wall.slot === i))] : []);
}

// ---------- screens: what each DAG page reported ----------
// Every screen watches wall/main; a new cmd makes the named screen (or all) reload or send a picture now.
const tell = (to, what) => act(desk.wall({ cmd: { to, what, at: Date.now() } }));
$('#reloadAll').addEventListener('click', () => { if (confirm('Reload every DAG screen now? Each goes blank for a few seconds.')) tell('all', 'reload'); });
let shown = '';
const stamp = at => { const e = make('span', { textContent: `Picture from ${ago(at)}` }); e.dataset.at = at; return e; };   // its text is updated every second
function drawScreens() {
  const list = screens.filter(s => Date.now() - s.at < 86400000).sort((a, b) => b.at - a.at);
  const key = JSON.stringify(list.map(s => [s.id, s.at, Date.now() - s.at < ONLINE]));
  if (key === shown) return; shown = key;
  if (!list.length) return $('#screenList').replaceChildren(make('p', { className: 'empty', textContent: 'No DAG screen has reported yet. Open dag.html on the DAG computer; it reports every 30 seconds.' }));
  $('#screenList').replaceChildren(...list.map(s => {
    const on = Date.now() - s.at < ONLINE, tag = (t, k = '') => make('span', { className: `badge ${k}`, textContent: t });
    const tags = make('div', { className: 'tags' }, tag(on ? 'Live' : 'Offline', on ? '' : 'bad'), ...String(s.device).startsWith('OBS') ? [tag('OBS', 'warn')] : [], tag(`${s.fps} fps`, s.fps < 40 ? 'warn' : ''),
      tag(s.sharp ? 'Sharp' : `${s.w} × ${s.h}`, s.sharp ? '' : 'warn'), ...s.errors ? [tag(`${s.errors} errors`, 'bad')] : []);
    const name = `${s.demo ? `Demo wall · ${s.session}` : s.session ? `Wall · ${s.session}` : 'DAG laptop (follows this board)'} · ${s.device || 'older version: reload it to see which computer'}`;
    return make('div', { className: 'screen' },
      make('div', { className: 'feed' }, s.pic ? make('img', { src: s.pic, alt: `Last picture from ${name}` }) : make('div', { className: 'nofeed', textContent: 'No picture' }), tags),
      make('div', { className: 'meta' }, make('b', { textContent: name }), make('span', {}, stamp(s.at), ` · ${s.people} people · ${s.ms} ms a frame · open since ${time(s.since)}`)),
      make('p', { className: 'note', textContent: s.open?.length ? `Tickets open: ${s.open.join(', ')}` : `${s.tickets || 'No'} tickets open` }),
      ...s.error ? [make('p', { className: 'note', textContent: `Last error: ${s.error}` })] : [],
      make('div', { className: 'row' }, ...on ? [
        make('button', { type: 'button', className: 'btn small primary', textContent: 'Picture now', onclick: () => tell(s.id, 'look') }),
        make('button', { type: 'button', className: 'btn small', textContent: 'Test pattern on / off', onclick: () => tell(s.id, 'test') }),
        make('button', { type: 'button', className: 'btn small', textContent: 'Refresh this screen', onclick: () => { if (confirm(`Reload ${name}? It goes blank for a few seconds.`)) tell(s.id, 'reload'); } })]
        : [make('button', { type: 'button', className: 'btn small', textContent: 'Forget this screen', onclick: () => act(desk.forget(s.id)) })]));
  }));
}

// ---------- status cards and Today ----------
function kpis() {
  const live = screens.filter(s => Date.now() - s.at < ONLINE), dot = (id, k) => { $(id).className = `dot ${k}`; };
  $('#kWall').textContent = `${live.length} live`;
  $('#kWallSub').textContent = live.length ? live.map(s => `${s.fps} fps`).join(' · ') : screens.length ? 'None reported in the last minute' : 'Open dag.html on the DAG computer';
  dot('#kWallDot', live.length ? (live.some(s => s.fps < 40 || s.errors) ? 'warn' : 'ok') : 'bad');
  const at = people.map(d => d.createdAt?.toMillis?.()).filter(Boolean), last = Math.max(0, ...at);
  $('#kJoin').textContent = people.length; $('#kJoinSub').textContent = session ? `in ${session}` : 'newest 60, every session'; dot('#kJoinDot', people.length ? 'ok' : '');
  const done = people.filter(d => YEARS.every(y => d.answers?.[y])).length;
  $('#kDone').textContent = done; $('#kDoneSub').textContent = people.length ? `${Math.round(done / people.length * 100)}% of those who joined` : ''; dot('#kDoneDot', done ? 'ok' : '');
  $('#kLast').textContent = last ? ago(last) : '–'; $('#kLastSub').textContent = last ? `at ${time(last)}` : 'Nobody yet';
  dot('#kLastDot', !last ? '' : Date.now() - last < 1800000 ? 'ok' : 'warn');
}
function today() {
  const start = new Date().setHours(0, 0, 0, 0), mine = people.filter(d => (d.createdAt?.toMillis?.() ?? Date.now()) >= start);
  $('#todayNote').textContent = session ? `Session ${session}` : 'Newest 60 people';
  const drawings = mine.filter(d => cleanPerson(d)?.extra['1850'].drawing).length;
  const stat = (n, t) => make('div', { className: 't-stat' }, make('b', { textContent: n }), make('span', { textContent: t }));
  $('#tStats').replaceChildren(stat(mine.length, 'joined today'), stat(mine.filter(d => YEARS.every(y => d.answers?.[y])).length, 'finished 5 / 5'),
    stat(drawings, 'drawings'), stat(mine.filter(d => d.hidden).length, 'hidden by staff'));
  const hours = Array.from({ length: 14 }, (_, i) => i + 9), now = new Date().getHours();   // 9 am to 10 pm
  const per = hours.map(h => mine.filter(d => new Date(d.createdAt?.toMillis?.() ?? Date.now()).getHours() === h).length), top = Math.max(1, ...per);
  $('#tBars').replaceChildren(...per.map(n => make('div', { className: 't-bar', title: `${n} people` }, ...n ? [make('em', { textContent: n, style: `bottom: calc(${n / top * 100}% + 2px)` })] : [], make('i', { style: `height: ${n / top * 100}%` }))));
  $('#tHours').replaceChildren(...hours.map(h => make('span', { className: h === now ? 'now' : '', textContent: h > 12 ? h - 12 : h })));
  $('#tTable').replaceChildren(make('caption', { textContent: 'New people per hour today' }), ...hours.map((h, i) => make('tr', {}, make('th', { textContent: `${h}:00` }), make('td', { textContent: per[i] }))));
  const count = YEARS.map(y => mine.filter(d => d.answers?.[y]).length), most = Math.max(1, mine.length);
  $('#tFunnel').replaceChildren(...YEARS.map((y, i) => make('li', {}, make('span', { textContent: y }), make('div', { className: 'track' }, make('i', { style: `width: ${count[i] / most * 100}%` })), make('b', { textContent: count[i] }))));
}

// ---------- people ----------
let stop = Promise.resolve(() => {}), turn = 0;
function follow() {
  const mine = ++turn;
  stop.then(f => f()); people = []; draw(); $('#feed').textContent = 'Loading...';
  const lost = er => { console.error(er); if (mine === turn) { $('#feed').textContent = `${why(er)} Trying again every 20 seconds.`; setTimeout(() => { if (mine === turn) follow(); }, 20000); } return () => {}; };
  stop = watchRoom(session, 100, list => { if (mine !== turn) return; people = list; $('#feed').textContent = ''; draw(); }, lost, true).catch(lost);
}
function draw() {
  kpis(); today();
  const focus = document.activeElement?.dataset?.k;
  const rows = people.map(d => {
    const p = cleanPerson(d), drawing = p?.extra['1850'].drawing, key = drawing && drawingKey(d.id, drawing);
    return { ...d, p, drawing, key, off: !!key && d.drawOk === '-' + key, done: YEARS.filter(y => d.answers?.[y]).length };
  });
  for (const s of new Set(people.map(d => d.session).filter(Boolean))) if (![...$('#sesis').options].some(o => o.value === s)) $('#sesis').append(make('option', { value: s }));
  if (!rows.length) return $('#list').replaceChildren(make('p', { className: 'empty', textContent: session ? `Nobody in ${session} yet.` : 'Nobody yet.' }));
  $('#list').replaceChildren(...rows.map(r => {
    const button = (k, text, run, kind = '') => { const b = make('button', { type: 'button', className: `btn small ${kind}`, textContent: text, onclick: () => act(run()) }); b.dataset.k = k + r.id; return b; };
    const when = r.createdAt?.toMillis?.();
    const card = make('article', { className: r.hidden ? 'off' : !r.p ? 'cut' : '' },
      make('h4', {}, make('span', { textContent: r.penName }), make('span', { className: 'note', textContent: when ? time(when) : '' })),
      make('p', { className: 'note', textContent: `${r.done} / 5 stations${r.session ? ` · ${r.session}` : ''}${r.hidden ? ' · hidden from every wall' : ''}` }));
    if (!r.p) card.append(make('p', { className: 'note', style: 'color: var(--bad)', textContent: 'Not on the wall: the filter refused this pen name.' }));
    card.append(make('dl', {}, ...YEARS.filter(y => r.answers?.[y]).flatMap(y => [make('dt', { textContent: y }), make('dd', { textContent: String(r.answers[y]), className: r.p?.answers[y] ? '' : 'cut' })])));
    if (r.drawing && !r.off) card.append(make('img', { src: r.drawing, alt: `Drawing by ${r.penName}` }));
    if (r.off) card.append(make('p', { className: 'note', textContent: 'Drawing taken off: the ticket shows their word instead.' }));
    const row = make('div', { className: 'row' });
    if (r.drawing) row.append(button('d', r.off ? 'Put drawing back' : 'Take drawing off', () => desk.set(r.id, { drawOk: r.off ? '' : '-' + r.key })));
    row.append(button('h', r.hidden ? 'Bring back' : 'Hide', () => desk.set(r.id, { hidden: !r.hidden }), r.hidden ? '' : 'danger'));
    if (!r.hidden && r.p) row.append(button('f', 'Find on wall', () => desk.find(r.id), 'primary'));
    card.append(row); return card;
  }));
  if (focus) $(`[data-k="${CSS.escape(focus)}"]`)?.focus();
}
$('#wipe').addEventListener('click', () => {
  const list = people.filter(d => d.session === TEST);
  if (list.length && confirm(`Delete ${list.length} test people from ${TEST}, with their answers? This cannot be undone.`)) act(Promise.all(list.map(d => desk.remove(d.id))));
});

// ---------- archive ----------
let archive = [];
const text = (y, a) => !a ? '' : y === '1900' ? `${a.choice || ''} ${a.text || ''}`.trim() : a.text || a.choice || '';
const save = (name, body, type) => { const a = make('a', { href: URL.createObjectURL(new Blob([body], { type })), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
const stampName = () => `grafiti-hati-${session || 'semua'}-${new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '')}`;
$('#archOpen').addEventListener('click', () => act((async () => {
  $('#archNote').textContent = 'Loading...';
  archive = (await desk.archive(session)).sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0));
  $('#archNote').textContent = `${archive.length} people${session ? ` in ${session}` : ' in every session'}, ${archive.filter(p => p.answers['1850']?.drawing).length} drawings. Oldest first.`;
  $('#archCsv').disabled = $('#archJson').disabled = !archive.length;
  $('#archList').replaceChildren(make('table', {}, make('tr', {}, ...['When', 'Pen name', 'Session', ...YEARS, 'Drawing'].map(t => make('th', { textContent: t }))),
    ...archive.map(p => make('tr', { className: p.hidden ? 'off' : '' }, make('td', { textContent: p.createdAt ? new Date(p.createdAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '' }),
      make('td', { textContent: p.penName + (p.hidden ? ' (hidden)' : '') }), make('td', { textContent: p.session || '' }),
      ...YEARS.map(y => make('td', { textContent: text(y, p.answers[y]) })),
      make('td', {}, ...p.answers['1850']?.drawing ? [make('img', { src: p.answers['1850'].drawing, alt: `Drawing by ${p.penName}`, loading: 'lazy' })] : [])))));
})()));
$('#archCsv').addEventListener('click', () => {
  const cell = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [['when', 'pen name', 'session', 'hidden', ...YEARS, 'has drawing', 'id'], ...archive.map(p => [p.createdAt ? new Date(p.createdAt).toISOString() : '', p.penName, p.session, p.hidden ? 'yes' : '', ...YEARS.map(y => text(y, p.answers[y])), p.answers['1850']?.drawing ? 'yes' : '', p.id])];
  save(stampName() + '.csv', '\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n'), 'text/csv');   // \ufeff: Excel reads the BM letters right
});
$('#archJson').addEventListener('click', () => save(stampName() + '.json', JSON.stringify(archive, null, 1), 'application/json'));

// ---------- test run ----------
$('#tryNew').addEventListener('click', () => {
  // The phone page keeps its visitor in this browser. Forget them, and ask for a new sign-in.
  ['gh.state', 'gh.participant', 'gh.answers', 'gh.pending'].forEach(k => localStorage.removeItem(k));
  localStorage.setItem('gh.session', JSON.stringify(TEST)); localStorage.setItem('gh.fresh', 'true');
  $('#tryBox').hidden = false;
  $('#phone').src = `./?sesi=${TEST}&t=${Date.now()}`;
  if (!$('#tryWall').src) $('#tryWall').src = `dag.html?sesi=${TEST}&tahan`;
});

// side nav: mark the section in view
const marks = [...document.querySelectorAll('.nav a')];
addEventListener('scroll', () => {
  let on = marks[0];
  for (const a of marks) { const t = document.querySelector(a.hash); if (t && t.getBoundingClientRect().top < 140) on = a; }
  if (innerHeight + scrollY >= document.body.scrollHeight - 4) on = marks.at(-1);
  marks.forEach(a => a.classList.toggle('on', a === on));
}, { passive: true });
