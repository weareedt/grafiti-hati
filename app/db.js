// Data layer. Uses Firebase when firebase-config.js has a real config, otherwise saves on this phone only (dev mode).
import { firebaseConfig, firebaseDatabaseId } from './firebase-config.js';

const V = '12.6.0';
const CDN = `https://www.gstatic.com/firebasejs/${V}`;
const read = (k, d) => JSON.parse(localStorage.getItem(k) || 'null') ?? d;
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
let ready = null;
// Open /?ujian to try the app without touching the live database (lasts until the tab closes).
if (new URLSearchParams(location.search).has('ujian')) sessionStorage.setItem('gh.ujian', '1');

function open() {
  return Promise.all([import(`${CDN}/firebase-app.js`), import(`${CDN}/firebase-firestore.js`)]).then(([{ initializeApp }, fs]) => {
    const app = initializeApp(firebaseConfig);
    // Own named database inside the shared project, so the photobooth's data and rules stay untouched.
    return { app, db: fs.getFirestore(app, firebaseDatabaseId), fs };
  });
}
function connect() {
  if (mode() === 'local') return Promise.resolve(null);
  ready ??= (async () => {
    const [{ app, db, fs }, { getAuth, signInAnonymously, signOut }] = await Promise.all([open(), import(`${CDN}/firebase-auth.js`)]);
    const auth = getAuth(app);
    if (read('gh.fresh')) { await auth.authStateReady(); await signOut(auth); localStorage.removeItem('gh.fresh'); }
    const cred = await signInAnonymously(auth);   // returns the same user on a later visit
    return { uid: cred.user.uid, db, fs };
  })();
  ready.catch(() => { ready = null; });   // a failed load (no signal) can be tried again
  return ready;
}

export const mode = () => (firebaseConfig && firebaseConfig.apiKey && !sessionStorage.getItem('gh.ujian') ? 'firebase' : 'local');

// Called once at load with the ?sesi= value. A new session on a used phone starts a new entry, so the earlier one is kept.
export function startSession(raw) {
  const sesi = (raw || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 20);
  const was = read('gh.session', '');
  if (!sesi || sesi === was) return;
  if (was && !read('gh.pending')) {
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

// "Find me": DAG makes this character wave whenever waveAt changes.
export async function findMe() {
  const c = await connect();
  if (!c) return;
  await c.fs.updateDoc(c.fs.doc(c.db, 'participants', c.uid), { waveAt: c.fs.serverTimestamp(), updatedAt: c.fs.serverTimestamp() });
}

// DAG room: live list of one session's people (newest 20) with their answers. No sign-in needed, reads are public.
export async function watchRoom(session, max, onChange) {
  const { db, fs } = await open();
  const col = fs.collection(db, 'participants'), people = new Map();
  const q = session ? fs.query(col, fs.where('session', '==', session)) : fs.query(col, fs.orderBy('createdAt', 'desc'), fs.limit(max));
  const emit = () => onChange([...people.values()].map(p => ({ id: p.id, ...p.data, answers: p.answers, extra: p.extra })));
  fs.onSnapshot(q, snap => {
    const keep = snap.docs.map(d => ({ id: d.id, data: d.data() })).filter(d => !d.data.hidden)
      .sort((a, b) => (b.data.createdAt?.toMillis() ?? Infinity) - (a.data.createdAt?.toMillis() ?? Infinity)).slice(0, max);
    for (const [id, p] of people) if (!keep.some(k => k.id === id)) { p.stop(); people.delete(id); }
    for (const { id, data } of keep) {
      if (people.has(id)) { people.get(id).data = data; continue; }
      const p = { id, data, answers: {}, extra: {} };
      p.stop = fs.onSnapshot(fs.collection(db, 'participants', id, 'answers'), s => { p.answers = Object.fromEntries(s.docs.map(d => [d.id, d.id === '1900' ? `${d.data().choice} ${d.data().text}` : d.data().text])); p.extra = Object.fromEntries(s.docs.map(d => [d.id, { choice: d.data().choice, drawing: d.data().drawing }])); emit(); });
      people.set(id, p);
    }
    emit();
  }, er => console.error('Room feed stopped', er));
}
