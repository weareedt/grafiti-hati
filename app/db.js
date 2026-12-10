// Data layer. Uses Firebase when firebase-config.js has a real config, otherwise saves on this phone only (dev mode).
import { firebaseConfig, firebaseDatabaseId } from './firebase-config.js';

const V = '12.6.0';
const CDN = `https://www.gstatic.com/firebasejs/${V}`;
let ready = null;

function connect() {
  if (!firebaseConfig || !firebaseConfig.apiKey) return Promise.resolve(null);
  return ready ??= (async () => {
    const [{ initializeApp }, { getAuth, signInAnonymously }, fs] = await Promise.all([
      import(`${CDN}/firebase-app.js`), import(`${CDN}/firebase-auth.js`), import(`${CDN}/firebase-firestore.js`)
    ]);
    const app = initializeApp(firebaseConfig);
    const auth = getAuth(app);
    const cred = auth.currentUser ? { user: auth.currentUser } : await signInAnonymously(auth);
    // Own named database inside the shared project, so the photobooth's data and rules stay untouched.
    return { uid: cred.user.uid, db: fs.getFirestore(app, firebaseDatabaseId), fs };
  })();
}

export const mode = () => (firebaseConfig && firebaseConfig.apiKey ? 'firebase' : 'local');

// participants/{uid}: { penName, char, lang, hidden, createdAt, updatedAt }
export async function saveParticipant({ penName, char, lang }) {
  const c = await connect();
  if (!c) {
    localStorage.setItem('gh.participant', JSON.stringify({ penName, char, lang, savedAt: Date.now() }));
    return { mode: 'local' };
  }
  const { db, fs, uid } = c;
  const ref = fs.doc(db, 'participants', uid);
  const snap = await fs.getDoc(ref);
  const data = { penName, char, lang, updatedAt: fs.serverTimestamp() };
  if (!snap.exists()) Object.assign(data, { hidden: false, createdAt: fs.serverTimestamp() });
  await fs.setDoc(ref, data, { merge: true });
  return { mode: 'firebase', uid };
}

// participants/{uid}/answers/{year}: { year, kind, text, choice, drawing, lang, createdAt }
export async function saveAnswer(year, answer) {
  const c = await connect();
  if (!c) {
    const all = JSON.parse(localStorage.getItem('gh.answers') || '{}');
    all[year] = { ...answer, savedAt: Date.now() };
    localStorage.setItem('gh.answers', JSON.stringify(all));
    return { mode: 'local' };
  }
  const { db, fs, uid } = c;
  await fs.setDoc(fs.doc(db, 'participants', uid, 'answers', year), { ...answer, year, createdAt: fs.serverTimestamp() });
  return { mode: 'firebase' };
}
