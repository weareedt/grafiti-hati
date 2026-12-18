// Run: node tests/checks.test.mjs
import assert from 'node:assert/strict';
import { rude, contact, tidy, okDrawing, cleanPerson, OPT, COL } from '../app/checks.js';
for (const s of ['babi', 'BABI', 'b a b i', 'b.a.b.i', 'b4b1', 'baaabi', 'bábi', 'si babi gemuk', 'kucingbabi', 'FUUUCK', 'f u c k you', 'sh1t', 'puki', 'pukimak', 'kote', 'n1gger']) assert(rude(s), 'should refuse ' + s);
for (const s of ['Jalan Rindu', 'kuih pukis', 'media sosial', 'shiitake', 'Babita', 'kotej lama', 'Dickens', 'Kalau sesat, telefon Mak', 'Jangan pulang sebelum namamu dipanggil', 'bas13', 'Azan dari jauh', 'kacang merah', 'Aku masih menunggu dia di sini', 'a b c', 'hujan berhenti', 'kopi o kosong 2', 'Don’t go home before they call your name', 'nasi lemak', 'kasih sayang', 'Peanuts', 'document', 'analog', 'grape', 'cocktail']) assert(!rude(s), 'should allow ' + s);
// added 18 Dec: real BM words that held a bad word inside, and spellings that slipped past
for (const s of ['dia terbabit', 'dibabitkan', 'pembabitan', 'babit', 'bunyi yang memekik', 'memekakkan telinga', 'pokok sialang', 'sebab ini']) assert(!rude(s), 'should allow ' + s);
for (const s of ['babitbabi', 'fu*k', 'b*bi', 'sh*t', 'fvck', 'fcuk', 'phuck', 'bodo', 'kau bangang', 'lahanat', 'keparat', 'barua', 'bahalul', 'haram jadah', 'memek']) assert(rude(s), 'should refuse ' + s);
for (const s of ['tahun 1985 1994', 'Bas 190 ke 1994', '1850 1900 1994 2010 2026']) assert(!contact(s), 'not contact ' + s);
for (const s of ['0123456789', '012 345 6789', '12345678', '0 1 2 3 4 5 6 7']) assert(contact(s), 'contact ' + s);
for (const s of ['www.x.com', 'http://a', 'ikut @saya', 'a@b.my', 'call 012-345 6789', 'beli.com']) assert(contact(s), 'contact ' + s);
for (const s of ['Jalan 1994', 'bas no. 13', 'surat.lama', 'esok 7.30 malam']) assert(!contact(s), 'not contact ' + s);
assert.equal(tidy(' a‮​  b\n'), 'a b');
const png = (w, h, tail = 'AAAA') => { const b = Buffer.alloc(33); b.set([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82]); b.writeUInt32BE(w, 16); b.writeUInt32BE(h, 20); return 'data:image/png;base64,' + b.toString('base64') + tail; };
assert(okDrawing(png(300, 220)));
for (const bad of [png(30000, 30000), 'data:image/svg+xml;base64,AAAA', 'https://x.y/a.png', 'data:image/png;base64,<script>', png(300, 220, 'A'.repeat(150000)), null, {}, '']) assert(!okDrawing(bad));
const p = cleanPerson({ id: 'x', penName: 'kopi', char: { hair: 'javascript:1', hairStyle: { a: 1 }, evil: 'x'.repeat(9999) }, answers: { '1900': 'undefined Rindu', '1850': 'babi', '2026': 5, '2010': 'hujan', '1994': 'x'.repeat(500) }, extra: { '2010': { choice: { a: 1 } } } });
assert.deepEqual(p.answers, { '2010': 'hujan' });
assert.equal(p.char.hairStyle, OPT.hairStyle[0][0]); assert.equal(p.char.hair, COL.hair[0]); assert(!('evil' in p.char));
assert.equal(p.extra['2010'].choice, undefined);
assert.equal(cleanPerson({ penName: 'pukimak' }), null); assert.equal(cleanPerson({ penName: '<b>x' }), null); assert(cleanPerson({ penName: 'ok' }));
console.log('checks: all passed');
