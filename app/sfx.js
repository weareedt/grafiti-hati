// Short synth sounds, made live with Web Audio: no files to download on the street.
// iOS plays only after a tap and stays quiet when the phone is on silent; both are fine here.
let A, M;
function ctx() {
  if (!A) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    A = new AC(); M = A.createGain(); M.gain.value = 0.4; M.connect(A.destination);
  }
  if (A.state === 'suspended') A.resume();
  return A;
}
function tone(f, t, d, type, g) {
  const o = A.createOscillator(), e = A.createGain();
  o.type = type; o.frequency.value = f;
  e.gain.setValueAtTime(g, t); e.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(e).connect(M); o.start(t); o.stop(t + d + 0.02);
}
function noise(t, d, f, q, g, type) {
  const b = A.createBuffer(1, Math.ceil(A.sampleRate * d), A.sampleRate), c = b.getChannelData(0);
  for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1;
  const src = A.createBufferSource(), fl = A.createBiquadFilter(), e = A.createGain();
  src.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  e.gain.setValueAtTime(0.001, t); e.gain.linearRampToValueAtTime(g, t + 0.02); e.gain.exponentialRampToValueAtTime(0.001, t + d);
  src.connect(fl).connect(e).connect(M); src.start(t);
}
const SOUNDS = {
  // CONTENG!: spray-can psst
  spray: t => { noise(t, 0.32, 5000, 1.2, 0.5, 'bandpass'); noise(t + 0.02, 0.25, 9000, 0.8, 0.25, 'highpass'); },
  // cerita.txt types itself: game-dialogue blip, pitch moves a little each letter
  key: t => tone(520 + Math.random() * 60, t, 0.04, 'square', 0.07),
  // Tiket Sehala feeding out of the conductor's machine: 18 printer steps, in time with the picture
  print: t => { for (let i = 1; i <= 18; i++) { const at = t + i * 1.5 / 18; noise(at, 0.045, 1800 + (i % 3) * 300, 3, 0.22, 'bandpass'); tone(110 + (i % 2) * 20, at, 0.03, 'square', 0.05); } },
  // any button press: 12 ms tick
  tap: t => tone(1800, t, 0.012, 'square', 0.12),
  // Tiket Sehala appears: bus conductor's clipper
  punch: t => { noise(t, 0.05, 2500, 0.7, 0.7, 'lowpass'); tone(160, t, 0.06, 'triangle', 0.4); noise(t + 0.06, 0.04, 6000, 1, 0.2, 'bandpass'); },
  // something went wrong: two low notes
  err: t => { tone(196, t, 0.12, 'square', 0.14); tone(147, t + 0.14, 0.22, 'square', 0.14); },
  // ILHAM DITANGKAP!
  catch: t => { tone(988, t, 0.08, 'square', 0.18); tone(1319, t + 0.08, 0.3, 'square', 0.18); },
  // all five caught
  fanfare: t => {
    [784, 1047, 1319].forEach((f, i) => tone(f, t + i * 0.11, 0.1, 'square', 0.16));
    tone(1568, t + 0.33, 0.55, 'square', 0.16); tone(784, t + 0.33, 0.55, 'triangle', 0.2);
  },
  // DAG walls, someone pressed "Find me": one 8-bit ping that rings out a little, once per press
  find: t => tone(1568, t, 0.5, 'square', 0.13),
  // old KL bus bell, ding-ding
  bell: t => [0, 0.32].forEach(d => {
    tone(1250, t + d, 1.1, 'sine', 0.35); tone(3130, t + d, 0.5, 'sine', 0.12); tone(2010, t + d, 0.7, 'triangle', 0.08);
  })
};
export function play(name, delay = 0) {
  try { const a = ctx(); if (a) SOUNDS[name](a.currentTime + 0.01 + delay); }
  catch (er) { console.error(er); }   // a sound must never break the page
}
