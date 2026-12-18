// Grafiti Hati pixel character engine. 20x25 grid, chibi, auto 1px outline.
// buildFrames(opts) -> { frames: [[{x,y,f}]], fps }
function buildFrames(o) {
  const W = 20, H = 25, OUT = '#1a1020';
  const view = o.view || 'S';
  const mirror = view === 'W' || view === 'SW' || view === 'NW';
  const V = { W: 'E', SW: 'SE', NW: 'NE' }[view] || view; // S SE E NE N
  const anim = o.anim || 'idle';
  const hs = o.hairStyle || 'short';
  const C = {
    hair: o.hair || '#2a1a14', skin: o.skin || '#e0a878', top: o.top || '#FF2E6E',
    bottom: o.bottom || '#3b5bb5', hijab: o.hijab || '#8a6e5a', hat: o.hat || '#1D4FB8'
  };
  const topType = o.topType || 'tee', botType = o.bottomType || 'pants';
  const shoes = o.shoes || 'sneakers', acc = o.acc || 'none', item = o.item || 'none';
  const dk = (hex, f) => {
    const n = parseInt(String(hex).replace('#', '').slice(0, 6), 16) || 0;
    const cl = v => Math.max(0, Math.min(255, Math.round(v)));
    return '#' + ((1 << 24) + (cl(((n >> 16) & 255) * f) << 16) + (cl(((n >> 8) & 255) * f) << 8) + cl((n & 255) * f)).toString(16).slice(1);
  };
  const hairD = dk(C.hair, 0.72), hairL = dk(C.hair, 1.35), skinD = dk(C.skin, 0.85), topD = dk(C.top, 0.78);
  const botD = dk(C.bottom, 0.75), hijD = dk(C.hijab, 0.84), hatD = dk(C.hat, 0.72);
  const shoeC = shoes === 'sneakers' ? '#f2f2f2' : shoes === 'sandals' ? '#7a4a2a' : '#2a2230';
  const shoeD = shoes === 'sneakers' ? '#b9b6c4' : shoes === 'sandals' ? C.skin : '#16161D';

  const poses = {
    idle: [{}, {}, { bob: 1 }, { bob: 1 }, {}, {}, { bob: 1 }, { bob: 1, blink: 1 }],
    walk: [{ step: 'A', bob: 1 }, { step: 'P', bob: 0 }, { step: 'B', bob: 1 }, { step: 'P', bob: 0 }],
    wave: [{ wave: 1 }, { wave: 2 }],
    ride: [{ ride: 1 }],   // seated on a motorbike (wall traffic), legs forward, hands on the bars
    none: [{}]
  }[anim] || [{}];
  const fps = { idle: 4, walk: 6, wave: 3, none: 1, ride: 1 }[anim] || 4;

  function frame(pose) {
    const g = Array.from({ length: H }, () => Array(W).fill(null));
    const bob = pose.bob || 0;
    const S = (x, y, c) => { y += 1; if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = c; }; // 1px headroom so the top outline never clips
    const U = (x, y, c) => S(x, y + bob, c);            // upper body moves with bob
    const R = (x0, y0, x1, y1, c, up) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) (up ? U : S)(x, y, c); };
    const RU = (x0, y0, x1, y1, c) => R(x0, y0, x1, y1, c, true);
    const side = V === 'E', back = V === 'N' || V === 'NE', tq = V === 'SE' || V === 'NE';
    const hL = side ? 5 : 4, hR = 15;
    const len = { short: 7, fringe: 8, long: 18, bun: 7, ponytail: 7, curly: 10, buzz: 5 }[hs] || 7;
    const covered = ['hijab', 'hijab2', 'turban', 'cap', 'songkok', 'bucket', 'helmet'].includes(hs);

    // ---- long hair / cape behind body
    if (!covered && len > 12) {
      if (side) RU(4, 12, 7, len, hairD);
      else if (!back) { RU(hL - 1, 12, hL + 1, len, C.hair); RU(hR - 1, 12, hR + 1, len, hairD); }
    }
    if (hs === 'ponytail' && (side || tq) && !back) { RU(2, 6, 4, 13, C.hair); U(4, 6, C.hat); }

    // ---- legs + bottoms (no bob)
    const shoe = (x0, x1, y) => { R(x0, y, x1, y, shoeC); S(x0, y, shoeD); };
    const legCols = () => {
      if (side) {
        if (pose.step === 'A' || pose.step === 'B') {
          const nearFront = pose.step === 'A';
          const near = nearFront ? [[11, 12], [12, 13], [13, 14]] : [[8, 9], [7, 8], [6, 7]];
          const far = nearFront ? [[8, 9], [7, 8], [6, 7]] : [[11, 12], [12, 13], [13, 14]];
          return { far, near, shoeFar: nearFront ? [5, 7] : [13, 15], shoeNear: nearFront ? [13, 15] : [5, 7] };
        }
        return { far: [[9, 10], [9, 10], [9, 10]], near: [[10, 11], [10, 11], [10, 11]], shoeFar: [9, 11], shoeNear: [10, 12] };
      }
      if (tq) {
        if (pose.ride) return { far: [[7, 11], [11, 12], [11, 12]], near: [[10, 14], [13, 14], [13, 14]], shoeFar: [11, 13], shoeNear: [13, 15] };
        if (pose.step === 'A') return { far: [[7, 9], [6, 8], [6, 8]], near: [[10, 12], [11, 13], [11, 13]], shoeFar: [6, 8], shoeNear: [11, 14] };
        if (pose.step === 'B') return { far: [[7, 9], [8, 10], [8, 10]], near: [[10, 12], [10, 12], [9, 11]], shoeFar: [8, 10], shoeNear: [9, 12] };
        return { far: [[7, 9], [7, 9], [7, 9]], near: [[10, 12], [10, 12], [10, 12]], shoeFar: [7, 9], shoeNear: [10, 13] };
      }
      const liftL = pose.step === 'A', liftR = pose.step === 'B';
      return { far: [[7, 9], [7, 9], liftL ? null : [7, 9]], near: [[10, 12], [10, 12], liftR ? null : [10, 12]], shoeFar: [7, 9], shoeNear: [10, 12], liftL, liftR };
    };
    const L = legCols();
    const legColor = (row, isFar) => {
      if (botType === 'shorts') return row === 0 ? (isFar ? botD : C.bottom) : (isFar ? skinD : C.skin);
      if (botType === 'skirt') return row <= 1 ? null : (isFar ? skinD : C.skin);
      if (botType === 'kain') return null;
      return isFar ? botD : C.bottom;
    };
    [['far', true], ['near', false]].forEach(([k, isFar]) => {
      L[k].forEach((seg, i) => { if (seg) { const c = legColor(i, isFar); if (c) R(seg[0], 19 + i, seg[1], 19 + i, c); } });
    });
    if (botType === 'skirt' || botType === 'kain') {
      const rows = botType === 'skirt' ? [19, 20] : [19, 20, 21];
      rows.forEach((y, i) => { const w = i; if (side) R(7 - (i > 1 ? 1 : 0), y, 12 + w, y, C.bottom); else R(6 - (i > 0 ? 1 : 0), y, 13 + (i > 0 ? 1 : 0), y, C.bottom); });
      if (!side) R(13, 19, 13 + (rows.length > 2 ? 1 : 0), rows[rows.length - 1], botD);
    }
    const shoeRow = (k, sk) => {
      const seg = L[sk]; const lifted = (k === 'far' && L.liftL) || (k === 'near' && L.liftR);
      shoe(seg[0], seg[1], lifted ? 21 : 22);
    };
    shoeRow('far', 'shoeFar'); shoeRow('near', 'shoeNear');

    // ---- torso + top
    const tx0 = side ? 7 : 6, tx1 = side ? 12 : 13;
    RU(tx0, 13, tx1, 18, C.top);
    if (tq) RU(tx0, 13, tx0, 18, topD); else if (!side) RU(tx1, 13, tx1, 18, topD); else RU(tx0, 13, tx0, 18, topD);
    RU(tx0, 18, tx1, 18, topD);
    if (topType === 'kurung') { RU(tx0 - 1, 18, tx1 + 1, 20, C.top); RU(tx0 - 1, 20, tx1 + 1, 20, topD); }
    if (topType === 'jacket' && !back) { const ix = side ? [12, 12] : tq ? [10, 11] : [9, 10]; RU(ix[0], 13, ix[1], 18, '#f2f2f2'); }
    if (topType === 'kemeja' && !back) {
      if (side) { U(12, 13, '#ffffff'); } else { const cx = tq ? 10 : 9; U(cx - 1, 13, '#ffffff'); U(cx + 2, 13, '#ffffff'); [14, 16, 18].forEach(y => U(cx + (tq ? 1 : 0), y, topD)); }
    }
    if (topType === 'hoodie') {
      if (back) RU(6, 10, 13, 13, topD);
      else if (side) RU(5, 10, 7, 13, topD);
      else { RU(5, 12, 14, 13, topD); RU(8, 16, 11, 17, topD); }
    }
    if (topType === 'baju') {
      if (!back && !side) { U(9, 13, dk(C.top, 1.25)); U(10, 13, dk(C.top, 1.25)); U(9, 14, topD); }
      const samp = '#b8892a', sampD = '#7d5a17';
      RU(tx0 - 1, 17, tx1 + 1, 20, samp);
      for (let x = tx0 - 1; x <= tx1 + 1; x += 2) U(x, 18 + (x % 4 === 0 ? 0 : 1), sampD);
      RU(tx0 - 1, 20, tx1 + 1, 20, sampD);
    }

    // ---- arms
    const sleeve = topType === 'tee' ? 14 : 16;
    const armPix = (x0, x1, y0, y1, isFar) => {
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const c = y === y1 ? (isFar ? skinD : C.skin) : y <= sleeve ? (isFar ? topD : C.top) : (isFar ? skinD : C.skin);
        U(x, y, c);
      }
    };
    if (pose.wave) {
      const hx = pose.wave === 1 ? 16 : 17;
      if (side) { armPix(11, 12, 8, 12, false); RU(11, 6, 12, 7, C.skin); }
      else { RU(14, 13, 15, 13, C.top); RU(hx, 10, hx + 1, 13, topType === 'tee' ? C.skin : C.top); RU(hx, 8, hx + 1, 9, C.skin); }
      if (!side) armPix(4, 5, 13, 17, tq);
    } else if (side) {
      const sw = pose.step === 'A' ? 1 : pose.step === 'B' ? -1 : 0;
      const sl = topType === 'tee' ? C.skin : topD;
      RU(9, 13, 10, 14, topD);
      RU(9 + sw, 15, 10 + sw, 16, sl);
      U(9 + sw * 2, 17, C.skin); U(10 + sw * 2, 17, C.skin);
      [[8, 13], [8, 14], [8 + sw, 15], [8 + sw, 16], [8 + sw * 2, 17]].forEach(([x, y]) => U(x, y, OUT));
    } else if (tq && pose.ride) {
      RU(14, 14, 16, 15, C.top); RU(14, 15, 16, 15, topD); RU(17, 15, 17, 16, C.skin);   // reaching for the handlebar
    } else if (tq) {
      armPix(5, 5, 13, 17, true);
      const up = pose.step === 'A' ? 1 : 0;
      armPix(14, 15, 13, 17 - up, false);
    } else {
      armPix(4, 5, 13, pose.step === 'A' ? 16 : 17, false);
      armPix(14, 15, 13, pose.step === 'B' ? 16 : 17, false);
    }

    // ---- head
    RU(hL, 2, hR, 12, C.skin);
    U(hL, 2, null); U(hR, 2, null); U(hL, 12, null); U(hR, 12, null);
    RU(hL + 1, 12, hR - 1, 12, skinD);
    if (side) { U(16, 9, C.skin); U(8, 8, skinD); U(8, 9, skinD); }

    // ---- face
    const face = () => {
      if (back) return;
      const eye = (x) => { if (pose.blink) { U(x - 1, 9, OUT); U(x, 9, OUT); } else { U(x, 8, OUT); U(x, 9, OUT); } };
      if (side) { eye(13); U(12, 10, '#f08a9a'); U(15, 11, skinD); }
      else if (tq) { eye(9); eye(13); U(8, 10, '#f08a9a'); U(14, 10, '#f08a9a'); U(11, 11, skinD); U(12, 11, skinD); }
      else { eye(7); eye(12); U(6, 10, '#f08a9a'); U(13, 10, '#f08a9a'); U(9, 11, skinD); U(10, 11, skinD); }
    };
    face();

    // ---- hair / headwear
    const crown = (c) => {
      RU(hL + 1, 1, hR - 1, 1, c); RU(hL, 2, hR, 4, c);
      if (hs !== 'buzz') RU(hL - 1, 3, hR + 1, 5, c);
    };
    if (!covered) {
      if (hs === 'buzz') { RU(hL + 1, 2, hR - 1, 3, hairD); U(hL, 4, hairD); U(hR, 4, hairD); }
      else crown(C.hair);
      if (back) {
        RU(hL - (hs === 'buzz' ? 0 : 1), 2, hR + (hs === 'buzz' ? 0 : 1), Math.max(10, Math.min(len, 12)), hs === 'buzz' ? hairD : C.hair);
        if (V === 'NE') { RU(14, 7, 15, 10, C.skin); U(14, 8, skinD); }
        if (len > 12) RU(5, 12, 14, len, C.hair);
        RU(hR, 3, hR + (hs === 'buzz' ? 0 : 1), 10, hairD);
      } else if (side) {
        if (hs !== 'buzz') { RU(4, 5, 9, Math.min(len, 12), C.hair); RU(12, 5, 16, 5, C.hair); RU(4, 5, 5, Math.min(len, 12), hairD); }
        else RU(5, 4, 8, 6, hairD);
      } else {
        if (hs === 'fringe') { RU(hL, 5, hR, 6, C.hair); [hL + 1, hL + 4, hR - 4, hR - 1].forEach(x => U(x, 6, C.skin)); }
        else if (hs !== 'buzz') {
          RU(hL, 5, hR, 5, C.hair);
          if (tq) { U(12, 5, C.skin); U(13, 5, C.skin); } else { U(9, 5, C.skin); U(10, 5, C.skin); }
        }
        if (hs !== 'buzz') {
          const sideLen = Math.min(len, 12);
          if (tq) { RU(hL - 1, 5, hL + 1, sideLen, C.hair); RU(hR, 5, hR + 1, Math.min(sideLen, 9), hairD); }
          else { RU(hL - 1, 5, hL, sideLen, C.hair); RU(hR, 5, hR + 1, sideLen, hairD); }
        }
        if (len > 12 && !tq) { RU(hL - 1, 12, hL + 1, len, C.hair); RU(hR - 1, 12, hR + 1, len, hairD); }
        if (len > 12 && tq) { RU(hL - 1, 12, hL + 2, len, C.hair); }
      }
      if (hs !== 'buzz') { U(hL + 4, 2, hairL); U(hL + 5, 2, hairL); }
      if (hs === 'bun') { if (side) RU(4, 0, 7, 2, C.hair); else { RU(8, 0, 11, 1, C.hair); U(10, 0, hairL); } }
      if (hs === 'ponytail' && back) { RU(9, 10, 10, 17, C.hair); RU(9, 10, 10, 10, C.hat); }
      if (hs === 'curly') {
        [3, 6, 9].forEach(y => { U(hL - 2, y, C.hair); U(hR + 2, y, hairD); });
        [hL + 1, hL + 5, hR - 3].forEach(x => U(x, 0, C.hair));
      }
    } else if (hs === 'hijab' || hs === 'hijab2' || hs === 'turban') {
        // modern tudung: rounded crown, fabric tucked under chin, short drape so the outfit shows
        const cHi = C.hijab, sh = hijD, hl = dk(C.hijab, 1.15);
        if (hs === 'turban') {
          if (back) { RU(hL, 1, hR, 10, cHi); U(hL, 1, null); U(hR, 1, null); RU(hR, 2, hR, 10, sh); RU(8, 3, 11, 6, sh); RU(9, 4, 10, 5, hl); }
          else if (side) { RU(5, 1, 15, 6, cHi); RU(5, 6, 9, 10, cHi); U(5, 1, null); U(15, 1, null); RU(3, 2, 5, 6, cHi); RU(3, 3, 4, 5, sh); [7, 10, 13].forEach(x => U(x, 3, sh)); RU(10, 6, 15, 6, sh); }
          else { RU(hL, 1, hR, 6, cHi); U(hL, 1, null); U(hR, 1, null); RU(hR, 2, hR, 6, sh); const kx = tq ? 11 : 9; RU(kx, 2, kx + 1, 4, sh); U(kx, 1, hl); U(kx + 1, 1, hl); [kx - 3, kx + 4].forEach(x => { U(x, 3, sh); U(x + 1, 4, sh); }); RU(hL, 6, hR, 6, sh); }
        } else if (back) {
          RU(hL - 1, 1, hR + 1, 12, cHi); RU(hL + 2, 0, hR - 2, 0, cHi); U(hL - 1, 1, null); U(hR + 1, 1, null); RU(hR + 1, 2, hR + 1, 12, sh);
          if (hs === 'hijab') { RU(5, 13, 14, 15, cHi); RU(6, 14, 13, 14, sh); RU(14, 13, 14, 15, sh); }
          else { RU(5, 13, 14, 15, cHi); RU(6, 16, 13, 16, cHi); RU(14, 13, 14, 15, sh); }
          if (V === 'NE') RU(14, 6, 15, 9, C.skin);
        } else if (side) {
          RU(5, 1, 16, 11, cHi); RU(7, 0, 13, 0, cHi); RU(4, 2, 4, 12, sh); U(5, 1, null); U(16, 1, null);
          RU(11, 4, 15, 10, C.skin); U(16, 8, C.skin); U(16, 9, C.skin); U(11, 4, cHi); U(15, 4, cHi); U(11, 10, cHi);
          RU(11, 3, 15, 3, sh); RU(10, 5, 10, 9, sh);
          face();
          if (hs === 'hijab') { RU(7, 12, 14, 14, cHi); RU(8, 13, 13, 13, sh); RU(4, 12, 6, 16, cHi); RU(4, 13, 4, 16, sh); }
          else { RU(5, 12, 15, 15, cHi); RU(6, 16, 12, 16, cHi); RU(12, 15, 13, 15, sh); }
        } else {
          const o2 = tq ? 1 : 0, wx0 = 6 + o2, wx1 = 13 + o2;
          RU(hL - 1, 1, hR + 1, 10, cHi); RU(hL, 11, hR, 12, cHi); RU(hL + 2, 0, hR - 2, 0, cHi); U(hL - 1, 1, null); U(hR + 1, 1, null);
          RU(hR + 1, 2, hR + 1, 10, sh); RU(hR, 11, hR, 12, sh);
          RU(wx0 + 1, 3, wx1 - 1, 3, C.skin); RU(wx0, 4, wx1, 10, C.skin); RU(wx0 + 1, 11, wx1 - 1, 11, C.skin);
          RU(wx0 + 1, 2, wx1 - 1, 2, sh); RU(wx0 - 1, 5, wx0 - 1, 10, sh); RU(wx1 + 1, 5, wx1 + 1, 10, sh);
          U(hL + 1, 2, hl); U(hL + 2, 1, hl);
          face();
          if (hs === 'hijab') {
            RU(5 + o2, 12, 14 + o2, 14, cHi); RU(7 + o2, 13, 12 + o2, 13, sh); RU(14 + o2, 12, 14 + o2, 14, sh);
            RU(3 + o2, 10, 4 + o2, 16, cHi); RU(3 + o2, 13, 3 + o2, 16, sh);
          } else {
            RU(4 + o2, 12, 15 + o2, 14, cHi); RU(5 + o2, 15, 14 + o2, 15, cHi); RU(7 + o2, 16, 12 + o2, 16, cHi);
            RU(15 + o2, 12, 15 + o2, 14, sh); U(14 + o2, 15, sh);
            for (let i = 0; i < 4; i++) U(12 + o2 - i, 12 + i, sh);
          }
        }
      } else {
      // short hair under hats
      if (hs !== 'helmet') { if (!back) { if (side) RU(5, 5, 8, 7, C.hair); else { RU(hL, 5, hL, 7, C.hair); RU(hR, 5, hR, 7, hairD); } }
      else RU(hL, 5, hR, 9, C.hair); }
      if (hs === 'helmet') {   // motorbike riders on the DAG wall: round shell in C.hat, face open
        RU(hL - 1, 0, hR + 1, 6, C.hat); U(hL - 1, 0, null); U(hR + 1, 0, null); RU(hR + 1, 1, hR + 1, 6, hatD);
        if (back) RU(hL - 1, 7, hR + 1, 10, C.hat);
        else { RU(hL - 1, 7, hL, 10, C.hat); RU(hR, 7, hR + 1, 10, hatD); RU(hL + 1, 6, hR - 1, 6, '#1B2036'); U(hL + 2, 1, dk(C.hat, 1.4)); }
      } else if (hs === 'cap') {
        RU(hL, 1, hR, 4, C.hat); U(hL, 1, null); U(hR, 1, null); RU(hR, 1, hR, 4, hatD);
        if (back) { RU(8, 4, 11, 4, hatD); }
        else if (side) RU(13, 5, 18, 5, hatD);
        else if (tq) RU(9, 5, 18, 5, hatD);
        else RU(hL - 1, 5, hR + 1, 5, hatD);
      } else if (hs === 'songkok') {
        const sc = '#22202c';
        RU(hL + 1, 0, hR - 1, 4, sc); RU(hL + 2, 1, hL + 2, 3, '#4a4658'); RU(hL + 1, 4, hR - 1, 4, '#16161D');
      } else if (hs === 'bucket') {
        RU(hL + 1, 1, hR - 1, 4, C.hat); RU(hL - 2, 5, hR + 2, 5, hatD);
        if (!side) { U(hL - 2, 6, hatD); U(hR + 2, 6, hatD); } else U(18, 6, hatD);
        RU(hL + 1, 4, hR - 1, 4, hatD);
      }
    }

    // ---- accessories
    if (acc === 'glasses' && !back) {
      if (side) { RU(12, 8, 14, 8, OUT); U(12, 9, OUT); U(14, 9, OUT); U(13, 9, '#cfe3ff'); RU(9, 8, 11, 8, OUT); }
      else if (tq) { RU(8, 8, 14, 8, OUT); U(8, 9, OUT); U(10, 9, OUT); U(12, 9, OUT); U(14, 9, OUT); if (!pose.blink) { U(9, 9, '#cfe3ff'); U(13, 9, '#cfe3ff'); } }
      else { RU(6, 8, 13, 8, OUT); U(6, 9, OUT); U(8, 9, OUT); U(11, 9, OUT); U(13, 9, OUT); if (!pose.blink) { U(7, 9, '#cfe3ff'); U(12, 9, '#cfe3ff'); } }
    }
    if (acc === 'earphones') {
      if (side) { U(8, 8, '#ffffff'); U(8, 9, '#ffffff'); U(8, 10, '#d8d8d8'); U(8, 11, '#d8d8d8'); }
      else if (!back) { U(hL - 1, 9, '#ffffff'); U(hR + 1, 9, '#ffffff'); U(hL - 1, 10, '#d8d8d8'); U(hR + 1, 10, '#d8d8d8'); }
      else { U(hL - 1, 9, '#ffffff'); U(hR + 1, 9, '#ffffff'); }
    }
    if (acc === 'tote') {
      const bx = side ? 5 : 15;
      RU(bx, 13, bx, 15, '#8a7a5a'); RU(bx, 15, bx + 2, 19, '#d8c9a3'); RU(bx + 2, 15, bx + 2, 19, '#b5a57f');
    }
    if (acc === 'sling') {
      if (!side && !back) { for (let i = 0; i < 6; i++) U(13 - i, 13 + i, '#3a2e26'); RU(5, 17, 7, 19, '#5a3f2a'); }
      else if (back) { for (let i = 0; i < 6; i++) U(6 + i, 13 + i, '#3a2e26'); }
      else { U(9, 13, '#3a2e26'); U(9, 14, '#3a2e26'); RU(5, 16, 7, 18, '#5a3f2a'); }
    }
    if ((item === 'pine' || item === 'all') && !back) {
      U(2, 12, '#2c8a4b'); U(1, 13, '#2c8a4b'); U(3, 13, '#2c8a4b'); U(2, 13, '#3fae5f'); U(2, 14, '#2c8a4b');
      RU(1, 15, 3, 18, '#e0b22a'); U(2, 16, '#8a5a10'); U(1, 17, '#8a5a10'); U(3, 18, '#8a5a10');
    }
    if (item === 'all' && !back && !pose.wave && !side) { RU(16, 14, 17, 15, '#f7e27a'); U(16, 16, '#c9893a'); U(17, 16, '#c9893a'); U(16, 17, '#c9893a'); }

    // ---- outline + mirror
    const px = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const X = mirror ? W - 1 - x : x;
      if (g[y][x]) { px.push({ x: X, y, f: g[y][x] }); continue; }
      const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const xx = x + dx, yy = y + dy; return xx >= 0 && xx < W && yy >= 0 && yy < H && g[yy][xx]; });
      if (edge) px.push({ x: X, y, f: OUT });
    }
    return px;
  }
  return { frames: poses.map(frame), fps };
}
if (typeof module !== 'undefined') module.exports = { buildFrames };
