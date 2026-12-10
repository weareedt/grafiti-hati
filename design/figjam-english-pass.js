// English pass for FigJam section "7 Dec - Plan & Brainstorm (Dayang)" (node 93:5)
// Run via Figma MCP use_figma once the tool limit resets.
// Notes/planning -> English. Participant-facing prompts stay BM (with EN line under them).
await Promise.all([
  {family:'Inter',style:'Regular'},{family:'Inter',style:'Bold'},{family:'Inter',style:'Italic'},
  {family:'Silkscreen',style:'Regular'},{family:'Space Mono',style:'Regular'},{family:'Space Mono',style:'Bold'}
].map(f=>figma.loadFontAsync(f)));
const sec = await figma.getNodeByIdAsync('93:5');
if (!sec || sec.type !== 'SECTION') return {error:'section missing'};
sec.name = '7 Dec - Plan & Brainstorm (Dayang)';

const map = {
 '7 Dis 2026 · draf oleh Dayang untuk Fariz & Ridhwan · show 19 & 20 Dis @ Muzium Telekomunikasi Negara':
  '7 Dec 2026 · draft by Dayang for Fariz & Ridhwan · shows 19 & 20 Dec @ Muzium Telekomunikasi Negara',
 'Peserta "tangkap" 5 ilham macam Pokémon. Setiap ilham minta satu aksi kecil yang BERBEZA — namakan, lukis, nyanyi, tunggu, dengar. Lima serpihan itu jadi satu puisi peribadi, dan semua puisi bercantum jadi satu puisi kolektif dalam bilik immersive. Peserta tak sedar mereka dah jadi penulis — sampai mereka nampak baris sendiri di dinding.':
  'Participants "catch" 5 inspirations, Pokémon-style. Each one asks for a DIFFERENT small act — name, draw, sing, wait, listen. Their 5 fragments become a personal poem, and all the poems merge into one collective poem in the immersive room. They don\'t realise they\'ve become writers — until they see their own lines on the wall.',
 'EN: Participants catch 5 inspirations. Each asks for a different small act. Their 5 fragments become a personal poem; all poems merge into one collective poem in the immersive room.':
  'Participant-facing text stays in BM with a small EN line; these notes are in English.',
 'PERJALANAN PESERTA / FLOW': 'PARTICIPANT FLOW',
 '01  MULA':'01  START', '02  JUMPA ILHAM':'02  MEET THE INSPIRATION', '03  IMBAS QR':'03  SCAN QR',
 '04  CONTENG':'04  TAG IT', '05  KUMPUL':'05  COLLECT', '06  BILIK IMMERSIVE':'06  IMMERSIVE ROOM',
 'Pemandu terangkan peta laluan. Satu QR "kad penulis" buka sesi tanpa log masuk + peserta pilih nama pena.':
  'Guide walks the group through the route map. One "writer card" QR starts an anonymous session; participants pick a pen name.',
 'Performer beraksi di lokasi. Avatar pixel performer itu muncul (beranimasi) di skrin phone.':
  'Performer performs on location. Their animated pixel avatar appears on the phone.',
 'QR stesen buka prompt — BM besar, EN kecil.': 'Station QR opens the prompt — large BM, small EN.',
 '60 saat untuk tulis / lukis dengan jari, laju macam tag grafiti. Tekan "TAG!" untuk hantar.':
  '60 seconds to write / finger-draw, fast like a graffiti tag. Hit "TAG!" to submit.',
 'Ilham yang ditangkap masuk koleksi — 5 slot macam Pokédex. Boleh buat ikut apa-apa urutan.':
  'Caught inspirations fill a 5-slot, Pokédex-style collection. Any order works.',
 'Semua serpihan mengalir ke dinding & lantai. Puisi peribadi keluar dengan nama pena; puisi kolektif terbina live. Peserta simpan puisi sendiri sebagai gambar.':
  'All fragments flow onto the walls and floor. Each personal poem appears with its pen name; the collective poem builds live. Participants save their own poem as an image.',
 'Untuk nota Fariz ↓ Setiap stesen = satu AKSI berbeza → satu baris puisi. Puisi disusun ikut TAHUN (1850 → 2026), bukan ikut urutan laluan — jadi masa "bertindih & bertindan" macam dalam brief.':
  'Re: Fariz\'s note ↓ Each station = one different ACTION → one line of the poem. Lines are ordered by YEAR (1850 → 2026), not walking order — so time layers and overlaps, as in the brief. Prompts below are participant-facing, so they stay in BM.',
 'Tip: setiap input ≤ 60 saat & ≤ 1 baris → rasa main, bukan "kerja menulis". Contoh input awal (dari pasukan) boleh tunjuk di skrin supaya orang tak takut halaman kosong.':
  'Tip: every input ≤ 60 sec and ≤ 1 line → it feels like play, not "writing homework". Seed a few example inputs from the team so nobody faces a blank page.',
 'Bukit Nanas · kubu orang Mandailing':'Bukit Nanas · Mandailing fort',
 'rakaman malam weekday · rasa terasing':'weekday night recordings · displacement',
 'tunggu bas sekolah · aiskrim · SPM':'waiting for the school bus · ice cream · SPM',
 'Puduraya · anak kampung, busking':'Puduraya · kampung kid, busking',
 'STRUKTUR PUISI (draf)':'POEM STRUCTURE (draft)',
 '1900 → tajuk · 1850 → 2026 ikut baris':'1900 → title · 1850 → 2026 line by line',
 'Puisi kolektif = semua baris dari semua peserta, berlapis ikut masa, dengan perkataan tertentu di-highlight merah/magenta (rujuk imej medan teks biru di design board 2 Dis).':
  'Collective poem = every line from every participant, layered by time, with some words highlighted red/magenta (see the blue text-field image on the 2 Dec design board).',
 'BILIK IMMERSIVE — DAG':'IMMERSIVE ROOM — DAG',
 'Ikut template mapping: 3 dinding + lantai (nisbah dianggar dari template)':'From the mapping template: 3 walls + floor (proportions estimated)',
 'KIRI':'LEFT','TENGAH':'CENTRE','KANAN':'RIGHT','LANTAI':'FLOOR',
 'MASA LALU\n1850 · 1900 · 1994\nlakaran jatuh macam hujan pixel':'THE PAST\n1850 · 1900 · 1994\nsketches fall like pixel rain',
 'PUISI KOLEKTIF\nteks Klein blue, baris baru di-highlight bila masuk':'COLLECTIVE POEM\nKlein-blue text, new lines highlight as they arrive',
 'MASA KINI\n2010 · 2026\navatar performer beranimasi':'THE PRESENT\n2010 · 2026\nanimated performer avatars',
 'PETA LALUAN\nlakaran peserta "ditag" pada lokasi asal di peta — macam grafiti atas jalan':'ROUTE MAP\nparticipant sketches "tagged" onto their location — graffiti on the street',
 'Ukuran & resolusi tepat dari fail AE (GALERIFILAMEN_IMMERSIVE TEMPLATE.aep). Ada log HAP / NotchLC → bilik ini biasanya main video. Perlu sahkan: boleh main feed LIVE dari browser?':
  'Exact sizes/resolution are in the AE file (GALERIFILAMEN_IMMERSIVE TEMPLATE.aep). HAP / NotchLC logs → the room normally plays video. Need to confirm: can it take a LIVE browser feed?',
 'ARAH VISUAL':'VISUAL DIRECTION',
 'Jalanan & wayfinding = dunia POSTER (warna panas, avatar pixel, tulisan tangan kuning).\nSkrin phone + bilik = dunia DESIGN BOARD (dither 1-bit, International Klein Blue, highlight merah/magenta, type pixel).\nAvatar pixel = jambatan antara dua dunia.':
  'Streets & wayfinding = the POSTER world (hot colours, pixel avatars, yellow handwriting).\nPhone screens + room = the DESIGN BOARD world (1-bit dither, International Klein Blue, red/magenta highlights, pixel type).\nPixel avatars = the bridge between the two.',
 'Kuning Grafiti':'Graffiti Yellow','Hitam':'Black','Putih':'White',
 'TIMELINE (12 hari)':'TIMELINE (12 days)',
 '7 Dis':'7 Dec','8–9 Dis':'8–9 Dec','9–11 Dis':'9–11 Dec','11–15 Dis':'11–15 Dec','15–16 Dis':'15–16 Dec','17 Dis':'17 Dec','18 Dis':'18 Dec','19–20 Dis':'19–20 Dec',
 'Brainstorm + plan ini → review Fariz':'This brainstorm + plan → Fariz reviews',
 'Kunci prompt & struktur puisi (Fariz/Ridhwan) · dapat fail avatar · sahkan teknikal bilik DAG':'Lock prompts & poem structure (Fariz/Ridhwan) · get avatar files · confirm DAG room tech',
 'Reka skrin phone + layout bilik immersive':'Design phone screens + immersive room layout',
 'Bina web app phone, backend live, paparan bilik, animasi avatar':'Build phone web app, live backend, room display, avatar animation',
 'Teks BM/EN akhir · cetak papan QR':'Final BM/EN copy · print QR signs',
 'Uji di lokasi — signal, projektor, masa berjalan':'On-site test — signal, projectors, walking times',
 'Raptai penuh dengan performer & pemandu':'Full rehearsal with performers & guide',
 'SHOW → eksport semua puisi (arkib / zine)':'SHOW → export all poems (archive / zine)',
 'SOALAN UNTUK FARIZ':'QUESTIONS FOR FARIZ',
 'RUJUKAN TAMBAHAN (moodboard)':'EXTRA REFERENCES (moodboard)',
 'PUISI KOLEKTIF':'COLLECTIVE POETRY','TULISAN IKUT LOKASI':'LOCATION-BASED WRITING','MEMORI KL':'KL MEMORY'
};
const qs = {
 '1.':'1. DAG room: can we run a LIVE feed from a laptop/browser to the projectors, or must it be pre-rendered video (HAP/NotchLC)?',
 '2.':'2. How many sessions a day, people per session, minutes per station?',
 '3.':'3. Wi-Fi / signal along the outdoor route and inside the museum?',
 '4.':'4. Do we have the original pixel avatar files (PNG per character, separate layers)?',
 '5.':'5. Who checks submissions before they go on the wall (moderation)?',
 '6.':'6. Do participants take their poem home? (image on phone / printed)',
 '7.':'7. Is the route a fixed order? Does the guide need an avatar too?',
 '8.':'8. Pen names: own name, or anonymous?'
};
const changed = [];
for (const n of sec.findAll(()=>true)) {
  if (n.type === 'TEXT' && map[n.characters] !== undefined) {
    const links = n.characters.startsWith('→ ') ? null : null;
    n.characters = map[n.characters]; changed.push(n.id);
  } else if (n.type === 'TEXT' && n.characters.startsWith('→ ')) {
    // reference labels: translate the Malay descriptions, keep hyperlink
    const r = {
      'serpihan pengunjung jadi satu puisi di dinding':'visitor fragments become one poem on the wall',
      'puisi kolektif yang terus membesar':'an ever-growing collective poem',
      'hantar dari phone → skrin awam':'submit from phone → public screen',
      'puisi berkumpulan real-time':'real-time group poetry',
      'mesej ditanda pada tempat (tenaga grafiti)':'messages tagged onto places (graffiti energy)',
      'QR di tempat → prompt puisi':'QR on site → poetry prompt',
      'Sejarah location-based writing':'History of location-based writing',
      'laman web sebagai karya':'websites as artworks',
      'zine obituari bangunan Dang Wangi / Bukit Nanas':'obituary zine for Dang Wangi / Bukit Nanas buildings',
      'peta pixel gaya SimCity':'SimCity-style pixel map'
    };
    const link = n.getRangeHyperlink(2, 3);
    let s = n.characters; for (const k in r) s = s.split(k).join(r[k]);
    if (s !== n.characters) { n.characters = s; if (link && link !== figma.mixed) { n.setRangeHyperlink(2, s.length, link); n.setRangeTextDecoration(2, s.length, 'UNDERLINE'); } changed.push(n.id); }
  } else if (n.type === 'STICKY') {
    const k = n.text.characters.slice(0, 2);
    if (qs[k]) { n.text.characters = qs[k]; changed.push(n.id); }
  }
}
// fix overlapping wide stickies: move right column over and widen section
for (const id of ["93:138","93:146","93:154","93:162"]) { const s = await figma.getNodeByIdAsync(id); if (s && s.type === 'STICKY') s.x = 2720 + 416 + 16; }
sec.resizeWithoutConstraints(2720 + 416*2 + 16 + 48, sec.height);
return { mutatedNodeIds: changed, count: changed.length };
