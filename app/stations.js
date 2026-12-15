// The 5 stations, in walking order (15 Dec, by location, not by year).
// Prompts follow the writers' notes (10 Dec). Stories and window bars from Dayang (10 Dec). Bios: BM is the curators' text from FigJam, EN is a translation.
// Map positions are % of assets/map.png, snapped to OSM street nodes (design/map/make_map.py).
export const STATIONS = [
  {
    year: '1900', place: 'Jalan Hang Lekiu', kind: 'sign', pos: [68.9, 28.1], maxWords: 3, prefixes: ['JALAN', 'LORONG'], writer: 'Petak Daud', avatar: 'assets/avatars/petak-daud.webp',
    bio: {
      BM: 'Petak Daud, seorang peminat seni yang lahir dan membesar di Kuala Lumpur. Sesekali menulis, melukis, dan menjerit. Terlibat dengan kumpulan muzik/seni; P-RM, Merafak, Awas Penyeluk Saku, dan Orkes Jahanam. Menguruskan Studio Baru—separuh ruang latihan muzik, separuh ruang distro. Turut menerbitkan beberapa tulisan sendiri melalui kolektif seni, Fagiyu.',
      EN: 'Petak Daud is an art lover, born and raised in Kuala Lumpur, who sometimes writes, draws and screams. Part of the music and art groups P-RM, Merafak, Awas Penyeluk Saku and Orkes Jahanam. Runs Studio Baru, half music rehearsal room, half distro, and has self-published writing through the art collective Fagiyu.'
    },
    keepsake: { BM: 'PAPAN TANDA', EN: 'STREET SIGN' },
    BM: { story: 'Dari Kline Street ke Jalan Hang Lekiu, kota ini gemar bersalin nama. Namun jejak langkah lama masih bersarang di kaki lima.', status: 'TULIS', prompt: 'Jalan ini pernah memakai nama lain. Namakan semula, ikut ingatanmu sendiri.', label: 'Tidak lebih 3 patah perkataan' },
    EN: { story: 'From Kline Street to Jalan Hang Lekiu, this city loves changing names, yet old footsteps still linger along the five-foot ways.', status: 'WRITE', prompt: 'This street once went by another name. Rename it from your own memory.', label: '3 words max' }
  },
  {
    year: '1850', place: 'Bukit Nanas', kind: 'draw', pos: [58.3, 20.6], maxWords: 2, writer: 'Tharwa Wajihah', avatar: 'assets/avatars/tharwa-wajihah.webp',
    bio: {
      BM: 'Tharwa Wajihah (lahir 1992) penggiat seni persembahan multidisiplin dengan Ijazah Sarjana Muda dalam Pengajian Skrin (2015) dan latar belakang dalam tarian tradisional Melayu. Beliau menceburi bidang teater pada 2018, dalam produksi seperti IQ.Rock, Head in the Clouds, Saturn Return, Shakespeare Demystified Series, Keretapi Sarong, Ouroboros. Portfolionya merangkumi lakonan, koreografi, dan karya berasaskan pergerakan serta rekaan set bagi pementasan Much Ado About Nothing terbitan KLSP serta mengarahkan teater Susan pada 2026.',
      EN: 'Tharwa Wajihah (born 1992) is a multidisciplinary performing artist with a degree in Screen Studies (2015) and a background in traditional Malay dance. In theatre since 2018, with productions including IQ.Rock, Head in the Clouds, Saturn Return, Shakespeare Demystified Series, Keretapi Sarong and Ouroboros. Work spans acting, choreography and movement, set design for KLSP’s Much Ado About Nothing, and directing the play Susan in 2026.'
    },
    keepsake: { BM: 'NANAS', EN: 'PINEAPPLE' },
    BM: { story: 'Di bukit inilah orang Mandailing pernah berkubu. Duri nanas jadi pagar, tanah jadi benteng.', status: 'LUKIS', prompt: 'Andai kau membina kubu di sini, lakar satu benda atau simbol yang mesti ada di dalamnya.', label: 'Namakan simbolmu (1–2 patah perkataan)' },
    EN: { story: 'On this hill, the Mandailing once built a fortress: pineapple thorns as fences, earth as walls.', status: 'DRAW', prompt: 'If you built a fort here, sketch one object or symbol that must be inside it.', label: 'Name your symbol (1–2 words)' }
  },
  {
    year: '2026', place: 'Kuala Lumpur', kind: 'listen', pos: [29.8, 76.8], maxWords: 3, writer: 'Khairul Kamarul', avatar: 'assets/avatars/khairul-kamarul.webp',
    bio: {
      BM: 'Dilahirkan di Kuala Terengganu pada 1987 dan menggunakan Khairul Kamarul sebagai nama pena. Meminati puisi dan prosa, fotografi, filem, dan muzik. Menguruskan muckypulp studio, sebuah studio seni berskala kecil yang menghasilkan lukisan senibina, penulisan kreatif, fotograf, dan bunyian. ½ dari Orkes Jahanam bersama Petak Daud.',
      EN: 'Born in Kuala Terengganu in 1987, writing under the pen name Khairul Kamarul. Drawn to poetry and prose, photography, film and music. Runs muckypulp studio, a small art studio making architectural drawings, creative writing, photographs and sound. One half of Orkes Jahanam, with Petak Daud.'
    },
    keepsake: { BM: 'EARPHONE', EN: 'EARPHONES' },
    BM: { story: 'Malam hari bekerja di tengah kota. Lampu masih menyala, tapi jiwa terasa jauh. Pasang fon telinga, dan dengar apa yang terasing di sekelilingmu.', status: 'DENGAR', prompt: 'Di celah bunyi malam ini, apakah satu bunyi yang membuatmu terasa asing (atau jauh dari rumah)?', label: 'Satu bunyi' },
    EN: { story: 'A weekday night in the heart of the city. Lights still blazing, yet the mind drifts elsewhere. Put on your earphones and listen to what feels out of place.', status: 'LISTEN', prompt: 'Among tonight’s sounds, which one makes you feel out of place (or far from home)?', label: 'One sound' }
  },
  {
    year: '2010', place: 'Perhentian Bas', kind: 'pick', pos: [48.2, 58.2], maxChars: 60, writer: 'Mia Sabrina Mahadir', avatar: 'assets/avatars/mia-sabrina-mahadir.webp',
    bio: {
      BM: 'Mia Sabrina Mahadir ialah seorang artis multidisiplin. Beliau berlakon, mengarah, menulis, mendidik, membuat asbak resin dan lilin soya, membaca kad Tarot, menyelamatkan kucing, serta membantu merapikan kediaman. Pada tahun 2010, beliau sedang menduduki peperiksaan SPM. Lagu yang paling kerap dimainkan dalam senarai lagu beliau ialah The Only Exception oleh Paramore.',
      EN: 'Mia Sabrina Mahadir is a multidisciplinary artist who acts, directs, writes, teaches, makes resin ashtrays and soy candles, reads Tarot, rescues cats and helps tidy homes. In 2010, Mia was sitting the SPM exams. Most played song on the playlist: The Only Exception by Paramore.'
    },
    keepsake: { BM: 'AISKRIM', EN: 'ICE CREAM' },
    options: [['neapolitan', 'neapolitan', 'neapolitan', 'linear-gradient(90deg,#F2A1B3 0 33%,#F6EBD2 33% 66%,#6B4A2E 66%)'], ['keladi', 'keladi', 'yam', '#9B7BB8'], ['kacangmerah', 'kacang merah', 'red bean', '#8A2E3B'], ['jagung', 'jagung', 'sweet corn', '#F4D35E'], ['durian', 'durian', 'durian', '#D8C778']],
    BM: { story: 'Pada tahun 2000 Bukit Bintang Girls School tak jadi dirobohkan. Tiada mall, tiada Pavi. Sekolah dibuka seperti biasa. Rivalry BBGS dan CBN seperti biasa. Panas petang, aiskrim mulai cair di tangan sementara bas sekolah belum tiba. Di antara dua loceng, kita perlahan-lahan belajar menjadi dewasa.', status: 'PILIH + TULIS', prompt: 'Pilih perisa aiskrim.', label: 'Sambung ayat ini: Aku masih menunggu…' },
    EN: { story: 'In 2000, Bukit Bintang Girls School was never torn down. No mall, no Pavi. School opened as usual. The BBGS and CBN rivalry carried on as usual. Afternoon heat, ice cream melting in hand while the school bus stays out of sight. Between two bells, we slowly learn to grow up.', status: 'PICK + WRITE', prompt: 'Pick your ice-cream flavour.', label: 'Finish the line: I’m still waiting for…' }
  },
  {
    year: '1994', place: 'Puduraya', kind: 'pick', pos: [91.4, 36.0], maxChars: 60, writer: 'Eff Hakim', avatar: 'assets/avatars/eff-hakim.webp',
    bio: {
      BM: 'Dilahirkan di Sabah dan berpindah ke Kuala Lumpur pada usia 15 tahun, Eff Hakim sosok kreatif seni persembahan. Beliau penyanyi, penulis lagu, pelakon, jurutera bunyi, serta frontwoman kugiran Malaysia, Hawa. Beliau selesa di bawah lampu tumpu memegang gitar, berperan di pentas teater, mahupun bekerja di sebalik tabir memastikan kualiti audio terbaik. Beliau gemar terlibat dalam setiap proses kreatif kerana baginya memilih satu bentuk seni sahaja bukan pilihan.',
      EN: 'Born in Sabah and in Kuala Lumpur since the age of 15, Eff Hakim is a singer, songwriter, actor, sound engineer and frontwoman of the Malaysian band Hawa. At home under the spotlight with a guitar, on a theatre stage, or behind the scenes getting the sound right. Choosing just one art form was never an option.'
    },
    keepsake: { BM: 'GITAR', EN: 'GUITAR' },
    options: [['perlahan', 'Perlahan (Rindu)', 'Slow (Longing)'], ['laju', 'Laju (Nekad)', 'Fast (Determined)'], ['sumbang', 'Sumbang (Keliru)', 'Off-key (Confused)']],
    BM: { story: 'Baru turun bas di Puduraya dengan gitar di bahu dan poket yang ringan. Di kota ini, setiap petikan tali adalah doa mencari rezeki.', status: 'PILIH + TULIS', prompt: 'Pilih rentak gitarmu:', label: 'Tulis satu baris lirik (atau pesan) untuk dirimu yang baru turun bas di Puduraya:', ph: 'Cth: "Jangan pulang sebelum namamu dipanggil"' },
    EN: { story: 'Fresh off the bus at Puduraya, guitar slung over a shoulder and pockets light. In this city, every strum is a prayer to get by.', status: 'PICK + WRITE', prompt: 'Pick your guitar rhythm:', label: 'Write one lyric line (or message) to yourself, just off the bus at Puduraya:', ph: 'e.g. "Don’t go home before they call your name"' }
  }
];
export const MTN_POS = [77.6, 34.1];
export const LABELS = [['JLN HANG LEKIU', 63.8, 35.3, 'end'], ['JLN RAJA CHULAN', 65.8, 50.6, 'middle'], ['JLN GEREJA', 51.3, 7.9, 'middle'], ['JLN TUN PERAK', 53.0, 65.9, 'middle'], ['TUN H.S. LEE', 43.3, 41.4, 'middle'], ['LEBOH AMPANG', 36.0, 28.4, 'middle']];
// Walking route MTN > stations in STATIONS order > back to MTN for DAG, traced along OSM streets by design/map/make_map.py.
export const ROUTE = [[77.6, 34.1], [70.0, 26.7], [68.9, 28.1], [56.4, 15.2], [55.4, 16.5], [58.3, 20.6], [50.1, 31.0], [50.9, 31.9], [37.2, 49.0], [23.5, 69.7], [23.8, 71.2], [29.8, 76.8], [31.9, 75.6], [38.7, 66.3], [39.3, 66.8], [41.0, 64.6], [42.0, 65.3], [48.2, 58.2], [49.0, 57.3], [55.1, 62.6], [66.3, 48.6], [79.7, 39.8], [91.4, 36.0], [84.7, 38.0], [80.4, 37.1], [77.6, 34.1]];
export const byYear = y => STATIONS.find(s => s.year === y);

// Poem-line helpers shared by the DAG bubbles and the ticket. People sometimes retype the printed opening, so it is dropped.
export const endDot = s => (/[.!?…]["”']?$/.test(s) ? s : s + '.');
export const waitingFor = s => endDot(s.replace(/^((aku )?masih menunggu|i.?a?m still waiting for)[\s….]*/i, '') || s);
