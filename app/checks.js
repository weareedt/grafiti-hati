// Checks on everything people type, pick or draw. The phone uses them before saving; the DAG wall uses them again,
// because someone can write to the database without using the page.
export const OPT = {
  hairStyle: [['short', 'pendek', 'short'], ['fringe', 'fringe', 'fringe'], ['long', 'panjang', 'long'], ['bun', 'sanggul', 'bun'], ['ponytail', 'ekor kuda', 'ponytail'], ['curly', 'kerinting', 'curly'], ['buzz', 'buzz cut', 'buzz cut'], ['hijab', 'tudung shawl', 'shawl'], ['hijab2', 'tudung bawal', 'bawal'], ['cap', 'topi', 'cap'], ['songkok', 'songkok', 'songkok'], ['bucket', 'topi baldi', 'bucket hat']],
  topType: [['tee', 'kemeja-T', 'tee'], ['long', 'lengan panjang', 'long sleeve'], ['kemeja', 'kemeja', 'shirt'], ['jacket', 'jaket', 'jacket'], ['hoodie', 'hoodie', 'hoodie'], ['kurung', 'baju kurung', 'baju kurung'], ['baju', 'baju melayu', 'baju melayu']],
  bottomType: [['pants', 'seluar', 'pants'], ['shorts', 'seluar pendek', 'shorts'], ['skirt', 'skirt', 'skirt'], ['kain', 'kain', 'kain']],
  shoes: [['sneakers', 'kasut sukan', 'sneakers'], ['sandals', 'selipar', 'sandals'], ['dark', 'kasut hitam', 'dark shoes']],
  acc: [['none', 'tiada', 'none'], ['glasses', 'cermin mata', 'glasses'], ['earphones', 'earphone', 'earphones'], ['tote', 'beg tote', 'tote bag'], ['sling', 'beg silang', 'sling bag']]
};
export const COL = {
  hair: ['#2a1a14', '#5a3220', '#8a5a2a', '#bdbdbd', '#3a2a6e', '#b4532a'],
  hijab: ['#8a6e5a', '#d9a5a0', '#9aa88a', '#16161D', '#efe6d6', '#2e3a5c'],
  hat: ['#1D4FB8', '#FFE14A', '#16161D', '#c9b48a', '#D93A2F', '#2c8a4b'],
  skin: ['#f3cfa8', '#e0a878', '#c98a5a', '#a86c45', '#8a5a3a', '#5e3a24'],
  top: ['#FBFAF6', '#FF2E6E', '#FFE14A', '#16161D', '#2c8a4b', '#1D4FB8', '#f3a6c0', '#8a1c2b'],
  bottom: ['#3b5bb5', '#16161D', '#c9b48a', '#8a1c2b', '#5a4a3a', '#f3a6c0']
};

// ---------- words ----------
// Refused anywhere inside a word. ALLOW holds harmless words that contain one of them.
const PART = ['babi', 'bodoh', 'sial', 'pukimak', 'kimak', 'lancau', 'lanciao', 'celaka', 'pantat', 'butoh', 'pundek', 'pantek', 'bangsat', 'haramjadah', 'jubur', 'kontol', 'memek', 'ngentot', 'cibai', 'cheebye', 'fuck', 'shit', 'bitch', 'cunt', 'nigger', 'nigga', 'faggot', 'asshole', 'whore', 'porn', 'pussy', 'penis', 'vagina', 'hitler', 'fvck', 'fcuk', 'phuck', 'bangang', 'lahanat', 'keparat', 'bahalul'];
// Refused only as a whole word, because they are short or sit inside ordinary words.
const WHOLE = ['puki', 'kote', 'konek', 'burit', 'sundal', 'lucah', 'bontot', 'tetek', 'keling', 'pariah', 'pondan', 'dick', 'cock', 'slut', 'rape', 'nazi', 'anal', 'cum', 'tits', 'wtf', 'fk', 'fck', 'fuk', 'kkk', 'bodo', 'barua'];
// Refused when the words run together across spaces (haram jadah).
const JOINED = ['haramjadah'];
const ALLOW = /sosial\w*|spesial\w*|babita|shiitake|shitake|mishit|\b(?:ter|di|pem|mem|ke)?babit(?:kan|an|nya)?\b|\bmemek(?:ik|ak)(?:kan|nya)?\b|\bsialang\b/g;
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', '$': 's', '!': 'i' };
export function rude(text) {
  const plain = String(text).normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(ALLOW, ' ');
  // read once as typed, and once with numbers as letters (b4bi)
  return [plain, plain.replace(/[013457@$!]/g, c => LEET[c])].some(s => {
    const words = s.split(/[^a-z]+/).filter(Boolean);
    // letters typed apart (b a b i) are read together
    words.push(...((' ' + s + ' ').match(/[^a-z][a-z](?:[^a-z]+[a-z](?![a-z]))+/g) || []).map(r => r.replace(/[^a-z]/g, '')));
    if (words.some(w => [w, w.replace(/(.)\1+/g, '$1')].some(v => PART.some(b => v.includes(b)) || WHOLE.includes(v)))) return true;
    if (JOINED.some(b => s.replace(/[^a-z]/g, '').includes(b))) return true;
    // a star for a letter (b*bi, fu*k): any bad word of that shape
    return (s.match(/[a-z*]*[a-z][a-z*]*/g) || []).filter(w => w.includes('*')).some(w => {
      const shape = new RegExp('^' + w.replace(/\*/g, '[a-z]') + '$');
      return PART.some(b => shape.test(b)) || WHOLE.some(b => shape.test(b));
    });
  });
}
// Links, emails, handles and phone numbers do not belong on a public wall.
export const contact = text => /https?:|www\.|\S@\S|(^|\s)@\w|\.(com|net|org|my|io|me|co|link|xyz)\b/i.test(text) || (text.replace(/\b(?:18|19|20)\d\d\b/g, '').match(/\d/g) || []).length > 6;   // years like 1994 are not phone digits
// Invisible and stacked characters can break the layout.
export const tidy = text => String(text).normalize('NFC').replace(/[\p{C}]/gu, '').replace(/(\p{M})\p{M}+/gu, '$1').replace(/\s+/g, ' ').trim();
export const okName = n => typeof n === 'string' && /^[\p{L}\p{N}_. ]{2,20}$/u.test(n) && !rude(n);
export const okText = s => typeof s === 'string' && !!s && s.length <= 80 && !rude(s) && !contact(s);

// ---------- drawings ----------
// Only a 300 x 220 PNG, the size our own canvas makes. What it shows cannot be judged here: staff approve it on control.html.
export function okDrawing(url) {
  if (typeof url !== 'string' || url.length > 150000 || !/^data:image\/png;base64,[A-Za-z0-9+/]+=*$/.test(url)) return false;
  const b = [...atob(url.slice(22, 54))].map(c => c.charCodeAt(0)), n = i => b[i] * 2 ** 24 + (b[i + 1] << 16) + (b[i + 2] << 8) + b[i + 3];
  return b[1] === 80 && b[2] === 78 && b[3] === 71 && n(16) === 300 && n(20) === 220;
}
// An approval belongs to one person and one drawing. A changed drawing needs a new look.
export const drawingKey = (id, url) => id + ':' + [...url].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);

// ---------- one person, as read from the database ----------
export function cleanChar(c) {
  const o = c && typeof c === 'object' ? c : {}, one = (k, list) => (list.includes(o[k]) ? o[k] : list[0]);
  return {
    ...Object.fromEntries(['hairStyle', 'topType', 'bottomType', 'shoes', 'acc'].map(k => [k, one(k, OPT[k].map(v => v[0]))])),
    ...Object.fromEntries(Object.keys(COL).map(k => [k, one(k, COL[k])]))
  };
}
// Returns null when the pen name is refused. Refused answers are left out, so the ticket skips that line.
export function cleanPerson(p) {
  if (!okName(p.penName)) return null;
  const answers = {}, extra = {}, raw = p.answers || {}, more = p.extra || {};
  for (const year of ['1900', '1850', '2026', '2010', '1994']) {
    let text = typeof raw[year] === 'string' ? tidy(raw[year]) : '';
    if (year === '1900' && text && !/^(JALAN|LORONG) ./i.test(text)) text = '';
    if (okText(text)) answers[year] = text;
    extra[year] = { choice: typeof more[year]?.choice === 'string' ? more[year].choice : undefined, drawing: okDrawing(more[year]?.drawing) ? more[year].drawing : undefined };
  }
  return { ...p, char: cleanChar(p.char), answers, extra };
}
