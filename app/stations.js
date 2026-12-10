// The 5 stations. Prompts follow the canvas screens 5a to 5d (9 Dec copy).
// shortcut: stories for 1900, 1994, 2010 and 2026, the 1994 prompt and the QR codes are placeholders until Fariz confirms.
// Map positions are % of assets/map.png, from OpenStreetMap junctions (see Dayang's route screenshot).
export const STATIONS = [
  {
    year: '1850', code: 'kubu', kind: 'draw', pos: [56.8, 22.5],
    keepsake: { BM: 'NANAS', EN: 'PINEAPPLE' },
    BM: { story: 'Di bukit inilah orang Mandailing pernah berkubu. Duri nanas jadi pagar, tanah jadi benteng.', status: 'LUKIS', prompt: 'Andai kota ini sebuah kubu, apa yang ingin kaulindungi?', label: 'Satu perkataan' },
    EN: { story: 'The Mandailing once held a fort on this hill. Pineapple thorns for a fence, earth for walls.', status: 'DRAW', prompt: 'If this city were a fort, what would you protect inside it?', label: 'One word for it' }
  },
  {
    year: '1900', code: 'jalan', kind: 'sign', pos: [69.1, 28.0], maxWords: 4,
    keepsake: { BM: 'PAPAN TANDA', EN: 'STREET SIGN' },
    BM: { story: 'Jalan ini pernah dipanggil dengan nama lain.', status: 'TULIS', prompt: 'Jalan ini pernah memakai nama lain. Namakan semula, ikut ingatanmu sendiri.', label: 'Tidak lebih 4 patah perkataan' },
    EN: { story: 'This street once went by another name.', status: 'WRITE', prompt: 'This street once went by another name. Rename it from your own memory.', label: '4 words max' }
  },
  {
    year: '1994', code: 'kota', kind: 'text', pos: [93.2, 36.2], maxWords: 8,
    keepsake: { BM: 'GITAR', EN: 'GUITAR' },
    BM: { story: 'Tahun 1994. Kota ini sedang membesar.', status: 'TULIS', prompt: 'Tulis satu benda dari zaman itu yang masih kauingat.', label: 'Tidak lebih 8 patah perkataan' },
    EN: { story: '1994. The city was growing.', status: 'WRITE', prompt: 'Write one thing from that time you still remember.', label: '8 words max' }
  },
  {
    year: '2010', code: 'aiskrim', kind: 'pick', pos: [50.0, 60.0], maxWords: 8,
    keepsake: { BM: 'AISKRIM', EN: 'ICE CREAM' },
    flavours: [['#F4D35E', 'jagung', 'sweet corn'], ['#6B3E26', 'coklat', 'chocolate'], ['#F2A1B3', 'strawberi', 'strawberry'], ['#D9C36A', 'durian', 'durian'], ['#F3EFE3', 'kelapa', 'coconut'], ['#9AD6E6', 'soda', 'soda']],
    BM: { story: 'Tahun 2010. Aiskrim di tepi jalan, menunggu sesuatu.', status: 'PILIH + TULIS', prompt: 'Pilih perisa aiskrim, kemudian sambung ayat ini.', label: 'Aku masih menunggu…' },
    EN: { story: '2010. Ice cream by the roadside, waiting for something.', status: 'PICK + WRITE', prompt: 'Pick your ice-cream flavour, then finish the line.', label: 'I’m still waiting for…' }
  },
  {
    year: '2026', code: 'bunyi', kind: 'listen', pos: [27.5, 74.2], maxWords: 6,
    keepsake: { BM: 'EARPHONE', EN: 'EARPHONES' },
    BM: { story: 'Sekarang. Dengar bunyi kota di sekelilingmu.', status: 'DENGAR', prompt: 'Dengar baik-baik. Tuliskan satu bunyi yang terasa asing di sini.', label: 'Satu bunyi' },
    EN: { story: 'Now. Listen to the city around you.', status: 'LISTEN', prompt: 'Listen closely. Write one sound that feels out of place here.', label: 'One sound' }
  }
];
export const MTN_POS = [78.5, 29.2];
export const LABELS = [['JLN GEREJA', 50, 9], ['LEBOH AMPANG', 18, 37], ['JLN RAJA CHULAN', 70, 46], ['JLN TUN H.S. LEE', 6, 64]];
export const byYear = y => STATIONS.find(s => s.year === y);
export const byCode = c => STATIONS.find(s => s.code === c);
