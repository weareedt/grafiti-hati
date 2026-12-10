// The 5 stations. Prompts follow the canvas screens 5a to 5d (9 Dec copy).
// Prompts follow the writers' notes (10 Dec). Stories and window bars from Dayang (10 Dec). shortcut: QR codes are guessable.
// Map positions are % of assets/map.png, from OpenStreetMap junctions (see Dayang's route screenshot).
export const STATIONS = [
  {
    year: '1850', place: 'Bukit Nanas', code: 'kubu', kind: 'draw', pos: [56.8, 22.5], maxWords: 2, writer: 'Tharwa Wajihah',
    keepsake: { BM: 'NANAS', EN: 'PINEAPPLE' },
    BM: { story: 'Di bukit inilah orang Mandailing pernah berkubu. Duri nanas jadi pagar, tanah jadi benteng.', status: 'LUKIS', prompt: 'Andai kau membina kubu di sini, lakar satu benda atau simbol yang mesti ada di dalamnya.', label: 'Namakan simbolmu (1–2 patah perkataan)' },
    EN: { story: 'On this hill, the Mandailing once built a fortress: pineapple thorns as fences, earth as walls.', status: 'DRAW', prompt: 'If you built a fort here, sketch one object or symbol that must be inside it.', label: 'Name your symbol (1–2 words)' }
  },
  {
    year: '1900', place: 'Jalan Hang Lekiu', code: 'jalan', kind: 'sign', pos: [69.1, 28.0], maxWords: 3, prefixes: ['JALAN', 'LORONG'], writer: 'Petak Daud',
    keepsake: { BM: 'PAPAN TANDA', EN: 'STREET SIGN' },
    BM: { story: 'Dari Kline Street ke Jalan Hang Lekiu, kota ini gemar bersalin nama. Namun jejak langkah lama masih bersarang di kaki lima.', status: 'TULIS', prompt: 'Jalan ini pernah memakai nama lain. Namakan semula, ikut ingatanmu sendiri.', label: 'Tidak lebih 3 patah perkataan' },
    EN: { story: 'From Kline Street to Jalan Hang Lekiu, this city loves changing names, yet old footsteps still linger along the five-foot ways.', status: 'WRITE', prompt: 'This street once went by another name. Rename it from your own memory.', label: '3 words max' }
  },
  {
    year: '1994', place: 'Puduraya', code: 'kota', kind: 'pick', pos: [93.2, 36.2], maxChars: 60, writer: 'Eff Hakim',
    keepsake: { BM: 'GITAR', EN: 'GUITAR' },
    options: [['perlahan', 'Perlahan (Rindu)', 'Slow (Longing)'], ['laju', 'Laju (Nekad)', 'Fast (Determined)'], ['sumbang', 'Sumbang (Keliru)', 'Off-key (Confused)']],
    BM: { story: 'Baru turun bas di Puduraya dengan gitar di bahu dan poket yang ringan. Di kota ini, setiap petikan tali adalah doa mencari rezeki.', status: 'PILIH + TULIS', prompt: 'Pilih rentak gitarmu:', label: 'Tulis satu baris lirik (atau pesan) untuk dirimu yang baru turun bas di Puduraya:', ph: 'Cth: "Jangan pulang sebelum namamu dipanggil"' },
    EN: { story: 'Fresh off the bus at Puduraya, guitar slung over a shoulder and pockets light. In this city, every strum is a prayer to get by.', status: 'PICK + WRITE', prompt: 'Pick your guitar rhythm:', label: 'Write one lyric line (or message) to yourself, just off the bus at Puduraya:', ph: 'e.g. "Don’t go home before they call your name"' }
  },
  {
    year: '2010', place: 'Perhentian Bas', code: 'aiskrim', kind: 'pick', pos: [50.0, 60.0], maxChars: 60, writer: 'Mia Sabrina Mahadir',
    keepsake: { BM: 'AISKRIM', EN: 'ICE CREAM' },
    options: [['asamboi', 'asam boi', 'asam boi', '#C94F6D'], ['jagung', 'jagung', 'sweet corn', '#F4D35E'], ['milo', 'Milo', 'Milo', '#6B4A2E'], ['bandung', 'bandung', 'bandung', '#F2A1B3'], ['kacangmerah', 'kacang merah', 'red bean', '#8A2E3B'], ['coklat', 'coklat', 'chocolate', '#4A2C1A']],
    BM: { story: 'Panas petang, aiskrim mulai cair di tangan sementara bas sekolah belum tiba. Di antara dua loceng, kita perlahan-lahan belajar menjadi dewasa.', status: 'PILIH + TULIS', prompt: 'Pilih perisa aiskrim.', label: 'Sambung ayat ini: Aku masih menunggu…' },
    EN: { story: 'Afternoon heat, ice cream melting in hand while the school bus stays out of sight. Between two bells, we slowly learn to grow up.', status: 'PICK + WRITE', prompt: 'Pick your ice-cream flavour.', label: 'Finish the line: I’m still waiting for…' }
  },
  {
    year: '2026', place: 'Kuala Lumpur', code: 'bunyi', kind: 'listen', pos: [27.5, 74.2], maxWords: 3, writer: 'Khairul Kamarul',
    keepsake: { BM: 'EARPHONE', EN: 'EARPHONES' },
    BM: { story: 'Malam hari bekerja di tengah kota. Lampu masih menyala, tapi jiwa terasa jauh. Pasang fon telinga, dan dengar apa yang terasing di sekelilingmu.', status: 'DENGAR', prompt: 'Di celah bunyi malam ini, apakah satu bunyi yang membuatmu terasa asing (atau jauh dari rumah)?', label: 'Satu bunyi' },
    EN: { story: 'A weekday night in the heart of the city. Lights still blazing, yet the mind drifts elsewhere. Put on your earphones and listen to what feels out of place.', status: 'LISTEN', prompt: 'Among tonight’s sounds, which one makes you feel out of place (or far from home)?', label: 'One sound' }
  }
];
export const MTN_POS = [78.5, 29.2];
export const LABELS = [['JLN GEREJA', 50, 9], ['LEBOH AMPANG', 18, 37], ['JLN RAJA CHULAN', 70, 46], ['JLN TUN H.S. LEE', 6, 64]];
export const byYear = y => STATIONS.find(s => s.year === y);
export const byCode = c => STATIONS.find(s => s.code === c);
