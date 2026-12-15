// The 5 stations. Prompts follow the canvas screens 5a to 5d (9 Dec copy).
// Prompts follow the writers' notes (10 Dec). Stories and window bars from Dayang (10 Dec). shortcut: QR codes are guessable.
// Map positions are % of assets/map.png, snapped to OSM street nodes (design/map/make_map.py).
export const STATIONS = [
  {
    year: '1850', place: 'Bukit Nanas', code: 'kubu', kind: 'draw', pos: [58.3, 20.6], maxWords: 2, writer: 'Tharwa Wajihah',
    keepsake: { BM: 'NANAS', EN: 'PINEAPPLE' },
    BM: { story: 'Di bukit inilah orang Mandailing pernah berkubu. Duri nanas jadi pagar, tanah jadi benteng.', status: 'LUKIS', prompt: 'Andai kau membina kubu di sini, lakar satu benda atau simbol yang mesti ada di dalamnya.', label: 'Namakan simbolmu (1–2 patah perkataan)' },
    EN: { story: 'On this hill, the Mandailing once built a fortress: pineapple thorns as fences, earth as walls.', status: 'DRAW', prompt: 'If you built a fort here, sketch one object or symbol that must be inside it.', label: 'Name your symbol (1–2 words)' }
  },
  {
    year: '1900', place: 'Jalan Hang Lekiu', code: 'jalan', kind: 'sign', pos: [68.9, 28.1], maxWords: 3, prefixes: ['JALAN', 'LORONG'], writer: 'Petak Daud',
    keepsake: { BM: 'PAPAN TANDA', EN: 'STREET SIGN' },
    BM: { story: 'Dari Kline Street ke Jalan Hang Lekiu, kota ini gemar bersalin nama. Namun jejak langkah lama masih bersarang di kaki lima.', status: 'TULIS', prompt: 'Jalan ini pernah memakai nama lain. Namakan semula, ikut ingatanmu sendiri.', label: 'Tidak lebih 3 patah perkataan' },
    EN: { story: 'From Kline Street to Jalan Hang Lekiu, this city loves changing names, yet old footsteps still linger along the five-foot ways.', status: 'WRITE', prompt: 'This street once went by another name. Rename it from your own memory.', label: '3 words max' }
  },
  {
    year: '1994', place: 'Puduraya', code: 'kota', kind: 'pick', pos: [91.4, 36.0], maxChars: 60, writer: 'Eff Hakim',
    keepsake: { BM: 'GITAR', EN: 'GUITAR' },
    options: [['perlahan', 'Perlahan (Rindu)', 'Slow (Longing)'], ['laju', 'Laju (Nekad)', 'Fast (Determined)'], ['sumbang', 'Sumbang (Keliru)', 'Off-key (Confused)']],
    BM: { story: 'Baru turun bas di Puduraya dengan gitar di bahu dan poket yang ringan. Di kota ini, setiap petikan tali adalah doa mencari rezeki.', status: 'PILIH + TULIS', prompt: 'Pilih rentak gitarmu:', label: 'Tulis satu baris lirik (atau pesan) untuk dirimu yang baru turun bas di Puduraya:', ph: 'Cth: "Jangan pulang sebelum namamu dipanggil"' },
    EN: { story: 'Fresh off the bus at Puduraya, guitar slung over a shoulder and pockets light. In this city, every strum is a prayer to get by.', status: 'PICK + WRITE', prompt: 'Pick your guitar rhythm:', label: 'Write one lyric line (or message) to yourself, just off the bus at Puduraya:', ph: 'e.g. "Don’t go home before they call your name"' }
  },
  {
    year: '2010', place: 'Perhentian Bas', code: 'aiskrim', kind: 'pick', pos: [48.2, 58.2], maxChars: 60, writer: 'Mia Sabrina Mahadir',
    keepsake: { BM: 'AISKRIM', EN: 'ICE CREAM' },
    options: [['neapolitan', 'neapolitan', 'neapolitan', 'linear-gradient(90deg,#F2A1B3 0 33%,#F6EBD2 33% 66%,#6B4A2E 66%)'], ['keladi', 'keladi', 'yam', '#9B7BB8'], ['kacangmerah', 'kacang merah', 'red bean', '#8A2E3B'], ['jagung', 'jagung', 'sweet corn', '#F4D35E'], ['durian', 'durian', 'durian', '#D8C778']],
    BM: { story: 'Pada tahun 2000 Bukit Bintang Girls School tak jadi dirobohkan. Tiada mall, tiada Pavi. Sekolah dibuka seperti biasa. Rivalry BBGS dan CBN seperti biasa. Panas petang, aiskrim mulai cair di tangan sementara bas sekolah belum tiba. Di antara dua loceng, kita perlahan-lahan belajar menjadi dewasa.', status: 'PILIH + TULIS', prompt: 'Pilih perisa aiskrim.', label: 'Sambung ayat ini: Aku masih menunggu…' },
    EN: { story: 'In 2000, Bukit Bintang Girls School was never torn down. No mall, no Pavi. School opened as usual. The BBGS and CBN rivalry carried on as usual. Afternoon heat, ice cream melting in hand while the school bus stays out of sight. Between two bells, we slowly learn to grow up.', status: 'PICK + WRITE', prompt: 'Pick your ice-cream flavour.', label: 'Finish the line: I’m still waiting for…' }
  },
  {
    year: '2026', place: 'Kuala Lumpur', code: 'bunyi', kind: 'listen', pos: [29.8, 76.8], maxWords: 3, writer: 'Khairul Kamarul',
    keepsake: { BM: 'EARPHONE', EN: 'EARPHONES' },
    BM: { story: 'Malam hari bekerja di tengah kota. Lampu masih menyala, tapi jiwa terasa jauh. Pasang fon telinga, dan dengar apa yang terasing di sekelilingmu.', status: 'DENGAR', prompt: 'Di celah bunyi malam ini, apakah satu bunyi yang membuatmu terasa asing (atau jauh dari rumah)?', label: 'Satu bunyi' },
    EN: { story: 'A weekday night in the heart of the city. Lights still blazing, yet the mind drifts elsewhere. Put on your earphones and listen to what feels out of place.', status: 'LISTEN', prompt: 'Among tonight’s sounds, which one makes you feel out of place (or far from home)?', label: 'One sound' }
  }
];
export const MTN_POS = [77.6, 34.1];
export const LABELS = [['JLN HANG LEKIU', 63.8, 35.3, 'end'], ['JLN RAJA CHULAN', 65.8, 50.6, 'middle'], ['JLN GEREJA', 51.3, 7.9, 'middle'], ['JLN TUN PERAK', 53.0, 65.9, 'middle'], ['TUN H.S. LEE', 43.3, 41.4, 'middle'], ['LEBOH AMPANG', 36.0, 28.4, 'middle']];
// Walking route MTN > stations in STATIONS order, traced along OSM streets by design/map/make_map.py.
export const ROUTE = [[77.6, 34.1], [69.3, 26.1], [67.8, 27.0], [56.4, 15.2], [55.4, 16.5], [58.3, 20.6], [55.4, 16.5], [56.4, 15.2], [70.6, 29.8], [79.8, 37.8], [81.9, 39.0], [91.4, 36.0], [79.7, 39.8], [66.3, 48.6], [55.1, 62.6], [49.0, 57.3], [42.0, 65.3], [41.0, 64.6], [39.3, 66.8], [38.7, 66.3], [31.9, 75.6], [29.8, 76.8]];
export const byYear = y => STATIONS.find(s => s.year === y);
export const byCode = c => STATIONS.find(s => s.code === c);
