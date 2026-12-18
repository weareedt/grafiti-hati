// Data layer. Uses Firebase when firebase-config.js has a real config, otherwise saves on this phone only (dev mode).
import { firebaseConfig, firebaseDatabaseId } from './firebase-config.js';

const V = '12.6.0';
const CDN = `https://www.gstatic.com/firebasejs/${V}`;
const read = (k, d) => JSON.parse(localStorage.getItem(k) || 'null') ?? d;
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
let ready = null;
// Open /?ujian to try the app without touching the live database (lasts until the tab closes).
if (new URLSearchParams(location.search).has('ujian')) sessionStorage.setItem('gh.ujian', '1');

function open(name) {
  return Promise.all([import(`${CDN}/firebase-app.js`), import(`${CDN}/firebase-firestore.js`)]).then(([{ initializeApp }, fs]) => {
    const app = initializeApp(firebaseConfig, name);
    // Own named database inside the shared project, so the photobooth's data and rules stay untouched.
    return { app, db: fs.getFirestore(app, firebaseDatabaseId), fs };
  });
}
let opened = null;
const reader = () => { opened ??= open('reader'); opened.catch(() => { opened = null; }); return opened; };   // the wall and the board, which only read
function connect() {
  if (mode() === 'local') return Promise.resolve(null);
  ready ??= (async () => {
    const [{ app, db, fs }, { getAuth, signInAnonymously, signOut }] = await Promise.all([open(), import(`${CDN}/firebase-auth.js`)]);
    const auth = getAuth(app);
    if (read('gh.fresh')) { await auth.authStateReady(); await signOut(auth); localStorage.removeItem('gh.fresh'); }
    const cred = await signInAnonymously(auth);   // returns the same user on a later visit
    return { uid: cred.user.uid, app, db, fs };
  })();
  ready.catch(() => { ready = null; });   // a failed load (no signal) can be tried again
  return ready;
}

export const mode = () => (firebaseConfig && firebaseConfig.apiKey && !sessionStorage.getItem('gh.ujian') ? 'firebase' : 'local');

// Called once at load with the ?sesi= value. A new session or a new day on a used phone starts a new entry, so the earlier one is kept.
// &baru (for testing) starts a new person even in the same session.
export function startSession(raw, fresh = false) {
  // One go per phone per day: on a new day (KL time) the phone starts as a new person, and yesterday's entry is kept.
  const day = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kuala_Lumpur' });
  if (read('gh.day', day) !== day && !read('gh.pending')) {
    ['gh.state', 'gh.participant', 'gh.answers', 'gh.ticketSent'].forEach(k => localStorage.removeItem(k));
    write('gh.fresh', true);
  }
  if (!read('gh.pending')) write('gh.day', day);
  const sesi = (raw || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 20);
  const was = read('gh.session', '');
  if (sesi === was && !fresh) return;   // no ?sesi= is the live session '', so a test phone moves back to it, and ?baru works there too
  if ((was || fresh) && !read('gh.pending')) {
    ['gh.state', 'gh.participant', 'gh.answers'].forEach(k => localStorage.removeItem(k));
    write('gh.fresh', true);
  }
  if (!read('gh.pending')) write('gh.session', sesi);
}

// Every save goes into gh.pending first and leaves it only when the server has it. Keys: "me" and the station years.
const queue = (key, value) => write('gh.pending', { ...read('gh.pending', {}), [key]: value });
function sent(key, value) {
  const p = read('gh.pending', {});
  if (JSON.stringify(p[key]) === JSON.stringify(value)) delete p[key];   // keep it if a newer answer came in meanwhile
  if (Object.keys(p).length) write('gh.pending', p); else localStorage.removeItem('gh.pending');
}

async function send(key, value) {
  const { db, fs, uid } = await connect();
  if (key === 'me') {
    const ref = fs.doc(db, 'participants', uid);
    const snap = await fs.getDoc(ref);
    const data = { ...value, updatedAt: fs.serverTimestamp() };
    if (!snap.exists()) Object.assign(data, { hidden: false, createdAt: fs.serverTimestamp() });
    await fs.setDoc(ref, data, { merge: true });
  } else {
    await fs.setDoc(fs.doc(db, 'participants', uid, 'answers', key), { ...value, year: key, createdAt: fs.serverTimestamp() });
  }
  sent(key, value);
}

export async function flush() {
  if (mode() === 'local') return;
  for (const [key, value] of Object.entries(read('gh.pending', {}))) await send(key, value).catch(er => console.warn('Will retry', key, er));
}

// participants/{uid}: { penName, char, lang, session, hidden, createdAt, updatedAt, waveAt }
export async function saveParticipant({ penName, char, lang }) {
  const me = { penName, char, lang, session: read('gh.session', '') };
  if (mode() === 'local') { write('gh.participant', { ...me, savedAt: Date.now() }); return { mode: 'local' }; }
  queue('me', me);
  await send('me', me);
  return { mode: 'firebase' };
}

// participants/{uid}/answers/{year}: { year, kind, text, choice, drawing, lang, createdAt }
export async function saveAnswer(year, answer) {
  if (mode() === 'local') { write('gh.answers', { ...read('gh.answers', {}), [year]: { ...answer, savedAt: Date.now() } }); return { mode: 'local' }; }
  queue(year, answer);
  await send(year, answer);
  return { mode: 'firebase' };
}

// The finished ticket picture, one file per person: tiket/{KL date}/{pen name}-{uid}.png (see storage.rules).
// A redraw (language switch, revisit) replaces the same file. Staff see them in the Firebase console, Storage.
export async function saveTicket(blob, penName) {
  const c = await connect(); if (!c) return;
  const { getStorage, ref, uploadBytes } = await import(`${CDN}/firebase-storage.js`);
  const day = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kuala_Lumpur' });
  await uploadBytes(ref(getStorage(c.app), `tiket/${day}/${penName}-${c.uid}.png`), blob, { contentType: 'image/png', customMetadata: { session: read('gh.session', '') } });
}

// "Find me": DAG makes this character wave whenever waveAt changes.
export async function findMe() {
  const c = await connect();
  if (!c) return;
  await c.fs.updateDoc(c.fs.doc(c.db, 'participants', c.uid), { waveAt: c.fs.serverTimestamp(), updatedAt: c.fs.serverTimestamp() });
}

// Live list of one session's people (or the newest `max`) with their answers. No sign-in needed, reads are public. Resolves to a stop function.
// all: the control board also sees hidden people.
export async function watchRoom(session, max, onChange, onError, all = false) {
  const { db, fs } = await reader();
  const col = fs.collection(db, 'participants'), people = new Map();
  const q = session ? fs.query(col, fs.where('session', '==', session)) : fs.query(col, fs.orderBy('createdAt', 'desc'), fs.limit(max));
  const emit = () => onChange([...people.values()].map(p => ({ id: p.id, ...p.data, answers: p.answers, extra: p.extra })));
  let over = false;
  const end = () => { over = true; stop(); people.forEach(p => p.stop()); people.clear(); };
  const fail = er => { if (!over) { end(); onError(er); } };
  const stop = fs.onSnapshot(q, snap => {
    const keep = snap.docs.map(d => ({ id: d.id, data: d.data() })).filter(d => all || !d.data.hidden)
      .sort((a, b) => (b.data.createdAt?.toMillis() ?? Infinity) - (a.data.createdAt?.toMillis() ?? Infinity)).slice(0, max);
    for (const [id, p] of people) if (!keep.some(k => k.id === id)) { p.stop(); people.delete(id); }
    for (const { id, data } of keep) {
      if (people.has(id)) { people.get(id).data = data; continue; }
      const p = { id, data, answers: {}, extra: {} };
      p.stop = fs.onSnapshot(fs.collection(db, 'participants', id, 'answers'), s => { p.answers = Object.fromEntries(s.docs.map(d => [d.id, d.id === '1900' ? `${d.data().choice} ${d.data().text}` : d.data().text])); p.extra = Object.fromEntries(s.docs.map(d => [d.id, { choice: d.data().choice, drawing: d.data().drawing }])); emit(); }, fail);
      people.set(id, p);
    }
    emit();
  }, fail);
  return end;
}

// The newest `max` participant records, without answers: the Days list on control.html.
export async function watchPeople(max, onChange, onError) {
  const { db, fs } = await reader();
  const q = fs.query(fs.collection(db, 'participants'), fs.orderBy('createdAt', 'desc'), fs.limit(max));
  return fs.onSnapshot(q, s => onChange(s.docs.map(d => ({ id: d.id, ...d.data() }))), onError);
}

// What staff chose on control.html for the DAG laptop: { session, slot }. No slot = the loop plays.
export async function watchWall(onChange, onError) {
  const { db, fs } = await reader();
  return fs.onSnapshot(fs.doc(db, 'wall', 'main'), s => onChange(s.data() || {}), onError);
}

// How a DAG screen runs, for control.html (see firestore.rules: screens).
export async function beat(id, data) {
  const c = await connect(); if (!c) return;
  return c.fs.setDoc(c.fs.doc(c.db, 'screens', id), { ...data, at: c.fs.serverTimestamp() });
}

// remote.html: open to anyone, no key. firestore.rules let it change only the mode and send "reload every screen".
export async function remote(data) {
  const c = await connect(); if (!c) throw new Error('Not connected to the database');
  return c.fs.setDoc(c.fs.doc(c.db, 'wall', 'main'), { ...data, updatedAt: c.fs.serverTimestamp() }, { merge: true });
}

// group.html (guides, no key): start the group's clock now (on) or clear it. firestore.rules allow only this.
export async function groupStart(on) {
  const c = await connect(); if (!c) throw new Error('Not connected to the database');
  const b = c.fs.writeBatch(c.db), now = c.fs.serverTimestamp();
  b.set(c.fs.doc(c.db, 'wall', 'main'), { from: on ? now : null, updatedAt: now }, { merge: true });
  b.set(c.fs.doc(c.fs.collection(c.db, 'groups')), { at: now, on, by: 'guide' });
  return b.commit();
}

// Staff actions for control.html, opened with ?key=. A separate anonymous sign-in, so it never replaces the visitor's own on the same browser.
// The key makes a desk document for this browser once; from then on firestore.rules treat it as staff, with or without the key.
export async function staff(key) {
  const [{ app, db, fs }, A] = await Promise.all([open('staff'), import(`${CDN}/firebase-auth.js`)]);
  const auth = A.getAuth(app), person = id => fs.doc(db, 'participants', id);
  await auth.authStateReady();
  if (!auth.currentUser || !auth.currentUser.isAnonymous) { if (auth.currentUser) await A.signOut(auth); await A.signInAnonymously(auth); }
  const desk = fs.doc(db, 'desks', auth.currentUser.uid);
  if (!(await fs.getDoc(desk)).exists()) {
    if (!key) throw Object.assign(new Error('Open the staff link'), { code: 'no-key' });
    await fs.setDoc(desk, { key, at: fs.serverTimestamp() });
  }
  return {
    set: (id, data) => fs.updateDoc(person(id), data),
    find: id => fs.updateDoc(person(id), { waveAt: fs.serverTimestamp() }),
    wall: data => {   // from: 'now' = server time, not this device's clock; a group start or undo is also kept in groups
      const b = fs.writeBatch(db);
      b.set(fs.doc(db, 'wall', 'main'), { ...data, ...data.from === 'now' && { from: fs.serverTimestamp() }, updatedAt: fs.serverTimestamp() }, { merge: true });
      if ('from' in data) b.set(fs.doc(fs.collection(db, 'groups')), { at: fs.serverTimestamp(), on: data.from === 'now', by: 'staff' });
      return b.commit();
    },
    screens: (onChange, onError) => fs.onSnapshot(fs.collection(db, 'screens'), s => onChange(s.docs.map(d => ({ id: d.id, ...d.data(), at: d.data().at?.toMillis() ?? Date.now() }))), onError),
    forget: id => fs.deleteDoc(fs.doc(db, 'screens', id)),
    // Everyone ever saved, with every answer, read once (one read per person and per answer).
    async archive(session) {
      const col = fs.collection(db, 'participants'), q = session ? fs.query(col, fs.where('session', '==', session)) : col;
      return Promise.all((await fs.getDocs(q)).docs.map(async d => ({ id: d.id, ...d.data(), createdAt: d.data().createdAt?.toMillis?.() ?? null,
        answers: Object.fromEntries((await fs.getDocs(fs.collection(db, 'participants', d.id, 'answers'))).docs.map(a => [a.id, { ...a.data(), createdAt: a.data().createdAt?.toMillis?.() ?? null }])) })));
    },
    async remove(id) {
      const b = fs.writeBatch(db);
      (await fs.getDocs(fs.collection(db, 'participants', id, 'answers'))).forEach(d => b.delete(d.ref));
      b.delete(person(id)); await b.commit();
    }
  };
}
