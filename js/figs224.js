// ============================================================
//  figs224 — Phase 224: the Quiet Faith (a Tongueless, the Deacon of the Unrung Bell) with moves for their own fight
//  (js/quiet224.js), as sheets for js/moves221.js. Painting pixels: x right, y down. The two paintings are the game's own.
//
//  The books have nobody of this faith in them (story/World Bibles, the Series Bible's one paragraph, is all there is), so every
//  pose and timing here is [PROPOSED]. What is borrowed from the books is named beside it.
//
//  Neither moves like any robed man before him. The Tongueless is all legs and back: he runs bent double with the sickle
//  behind him, stops dead, and cuts at the shin. The Deacon hardly bends at all until he stoops for his bell, and nothing he
//  does is quick. No bell here ever swings: the Tongueless's hangs plumb from his fist or lies against his girdle.
// ============================================================
'use strict';

if (typeof MOVES221 !== 'undefined' && MOVES221 && MOVES221.robe) (() => {
  const { make, ghosts } = MOVES221;
  const robe = (J, o) => MOVES221.robe(J, o).map((P) => (P[0] === 'torso' || P[0] === 'skirt' ? [P[0], P[1], P[2], Object.assign({}, P[3], { back: 'cloth' })] : P));
  const legs = (a, k, b, j, f, g) => ({ legL: { a, k, f: f || 0 }, legR: { a: b, k: j == null ? k : j, f: g || 0 } });
  // a pose with both hands counted from his shoulders as they are in that pose (he leans a long way, and his hands go with him):
  // q the body, r and l [to his left, forward, up] from each shoulder, d the way the thing in his right hand points
  const shoulder = (F, q, side) => { const B = F.B, s = Math.sin(q.lean || 0), c = Math.cos(q.lean || 0), t = q.twC || 0, x = side * B.shW; return [(q.sway || 0) + x * Math.cos(t), (q.fwd || 0) + s * B.torso + x * Math.sin(t), F.B.hipZ + c * B.torso - 3]; };
  const put = (F, q, r, d, l, pL, pR) => { const a = shoulder(F, q, -1), b = shoulder(F, q, 1); return Object.assign({}, q, { wpn: F.HOLD([a[0] + r[0], a[1] + r[1], a[2] + r[2]], d, 0, pR), armL: F.LEFT([b[0] + l[0], b[1] + l[1], b[2] + l[2]], pL) }); };

  // hands of their own (the painted ones are both shut about something): drawn here in the painting's skin, each on a page of its
  // own, and shown by a pose's `sign` (js/paintfolk76.js rig.hands). One letter is half a painting pixel; `.` is nothing
  const HANDS = {
    flat: [20, 5, ['.............kkkk.....', '...........kkammdk....', '.kkkkkkkkkkmaamddkkk..', 'khhhhahhhhahaaaammmdkk', 'kdddddddddkaaaaammmmdk', '.khhhhahhhaaaaaammmmdk', '.kddddddddkaaaaammmmdk', '..khhahhhaaaaaammmmddk', '..kdddddddkaaammmmmddk', '...khhahhaaammmmmmddkk', '....kkkkkkkkkkkkkkkk..']],
    walkA: [8, 1, ['....kkkkkkkk....', '...khaaaammdk...', '..khaaaammmddk..', '..khaaammmmddk..', '..kdahdmmdmddk..', '..kkahdkkahdkk..', '...kahdk.kahdk..', '...kahdk..kahdk.', '..kahdk...kahdk.', '..kahdk....kahdk', '..kamdk....kamdk', '...kkk......kkk.']],
    walkB: [8, 1, ['....kkkkkkkk....', '...khaaaammdk...', '..khaaaammmddk..', '..khaaammmmddk..', '..kdahdmmdmddk..', '..kkahdkahddkk..', '....kahdkahdk...', '....kahdkahdk...', '.....kahdahdk...', '.....kahkahdk...', '.....kamkamdk...', '......kkkkkk....']],
    open: [8, 3, ['....kkkkkkkkk.........', '..kkaaammmmmakk.kkk...', '.kaammmddmmmmaakhak...', '.kaamddmmddmmaahhak...', '.khaammmmmmmaahhak....', '..khhahhahhahhaak.....', '..khhdhhdhhdhhak......', '..kaadhhdahdkakk......', '...kkkaakkak..........', '......kk..............']],
  };
  function drawHand(m, part, art, at, skin, mirror) {
    const [ax, ay, rows] = HANDS[art], p = m.parts.findIndex((P) => P.name.replace(/\d+$/, '') === 'over-' + part); if (p < 0) return; const off = m.parts[p].off;
    for (let y = 0; y < m.H; y++) for (let x = 0; x < m.W0; x++) { const i = y * m.W + x + off; if (m.owner[i] === p) { m.owner[i] = -1; m.al[i] = 0; } }
    const Z = 1.35, X0 = Math.round(at[0] * m.K), Y0 = Math.round(at[1] * m.K), wide = rows[0].length;   // as large as his painted fist
    for (let j = 0; j < rows.length * Z; j++) for (let n = 0; n < wide * Z; n++) { const c = skin[(rows[Math.floor(j / Z)] || '')[Math.floor(n / Z)]]; if (!c) continue; const x = X0 + (mirror ? -1 : 1) * Math.round(n - ax * Z), y = Y0 + Math.round(j - ay * Z); if (x < 0 || y < 0 || x >= m.W0 || y >= m.H) continue; const i = y * m.W + x + off; m.owner[i] = p; m.al[i] = 1; m.data[i] = (255 << 24 | (c & 255) << 16 | (c >> 8 & 255) << 8 | c >> 16) >>> 0; m.thick[i] = c === skin.k ? 2 : 4.4; }
    m.parts[p].cap = 6;
  }

  // where his left hand and its sleeve lay against his hip: the cloth itself, carried up along its pleats from lower down
  function hip(m, cx) {
    const K = m.K, W = m.W, id = (n) => m.parts.findIndex((P) => P.name === n), sk = id('skirt'), th = id('thighL'), sh = id('shinL'), wide = (y) => 16.5 + 5.5 * (y - 80) / 70, d0 = m.data.slice(), o0 = m.owner.slice(), cloth = (o) => o === sk || o === th || o === sh;
    for (let Y = 72 * K; Y < 119 * K; Y++) for (let X = 45 * K; X < m.W0; X++) {
      const i = Y * W + X; if (m.owner[i] >= 0 && !cloth(m.owner[i])) continue; const y = Y / K, u = (X / K - cx) / wide(y); if (u > 1) { m.owner[i] = -1; m.al[i] = 0; continue; }
      const t = ((119 - y) / 18) % 2, q = 119 + 18 * (t > 1 ? 2 - t : t); let j = -1; for (let n = 0; n < 9 && j < 0; n++) { const z = Math.floor(q * K) * W + Math.floor((cx + u * (1 - n * 0.03) * wide(q)) * K); if (cloth(o0[z])) j = z; } if (j < 0) continue;
      const w = Y * W + Math.max(0, Math.round(2 * cx * K - X)); m.data[i] = d0[j]; m.al[i] = 1; m.owner[i] = y < 106 ? sk : th; m.thick[i] = Math.max(2, cloth(o0[w]) ? m.thick[w] : 2 + 12 * K * Math.sqrt(Math.max(0, 1 - u * u)));
    }
    for (let y = 90 * K; y < 146 * K; y++) { const t = Math.min(1, (y / K - 90) / 56), k = 0.66 + 0.34 * t * t * (3 - 2 * t); for (let i = y * W; i < (y + 1) * W; i++) if (m.owner[i] >= 0 && /^(ghost-)?(thigh|shin)/.test(m.parts[m.owner[i]].name)) m.thick[i] = Math.max(1, m.thick[i] * k); }   // (and it widens to the hem, not all at once at the hip)
    m.parts.forEach((P, p) => { if (/^ghost-(thigh|shin|pelvis)/.test(P.name)) for (let y = 70 * K; y < 120 * K; y++) for (let x = 40 * K; x < m.W0; x++) { const i = y * W + x; if (m.owner[i + P.off] === p && cloth(m.owner[i])) m.data[i + P.off] = m.data[i]; } });
  }
  // a dark fold at the very edge of the cloth is carried right round his flank, and shows there as a patch: taken from the rows near it
  function flank(m, y0, y1) {
    const K = m.K, W = m.W, d0 = m.data.slice(), lum = (c) => (c & 255) + (c >> 8 & 255) + (c >> 16 & 255);
    m.parts.forEach((P, p) => { if (!/^(skirt|thigh|shin)/.test(P.name)) return; const E = []; for (let y = y0 * K; y < y1 * K; y++) { let a = -1, b = -1; for (let x = 0; x < m.W0; x++) if (m.owner[y * W + x] === p) { if (a < 0) a = x; b = x; } E[y] = [a, b]; }
      for (let y = y0 * K; y < y1 * K; y++) for (const s of [0, 1]) for (let n = 0; n < 11 * K; n++) { const at = (Y) => (E[Y] && E[Y][0] >= 0 && E[Y][1] - E[Y][0] > n ? Y * W + (s ? E[Y][1] - n : E[Y][0] + n) : -1), i = at(y); if (i < 0 || m.owner[i] !== p) continue;
        const L = []; for (let q = -9; q <= 9; q += 1) { const j = at(y + q); if (j >= 0 && m.owner[j] === p) L.push(j); } if (L.length < 5) continue; L.sort((g, h) => lum(d0[g]) - lum(d0[h])); const mid = L[L.length >> 1]; if (lum(d0[i]) < lum(d0[mid]) * 0.62) m.data[i] = d0[mid]; } });
  }
  // the hem of a robe cut with the legs hangs open: as wide front to back at its edge as a hand above it (rounded shut, as a limb
  // is, its pale outside showed from behind and below when a foot lifted)
  function openHem(m, y0, y1) {
    m.parts.forEach((P, p) => { if (!/^shin/.test(P.name)) return; for (let x = 0; x < m.W0; x++) { let t = 0; for (let y = (y0 - 6) * m.K; y < y1 * m.K; y++) { const i = y * m.W + x; if (m.owner[i] !== p) continue; if (y < y0 * m.K) t = Math.max(t, m.thick[i]); else if (t && (m.data[i] & 255) > 60) m.thick[i] = Math.max(m.thick[i], t); } } });
  }

  // ---------------------------------------------------------------- a Tongueless of the Quiet Faith: the sickle, and a bell he keeps still
  {
    const J = { root: [34, 66], neck: [34, 30], shR: [17, 36], shL: [51, 36], elbowR: [10, 60], elbowL: [59, 60], handR: [8, 83], handL: [60, 87], hipR: [27, 72], hipL: [41, 72], kneeR: [24, 106], kneeL: [47, 106], ankleR: [19, 151], ankleL: [52, 151] };
    make({ key: 'tongueless', sprite: 'tongueless', w: 69, cx: 34, J, hipZ: 88, hair: 6, sits: true, die: 3.0, faces: true, step: 0.8, stride: 0.24, grip: [8, 83, 8, 112],
      // the robe is cut up its front in the painting, so each half of the skirt goes with its own leg: it strides and folds with him
      // when he runs bent double or squats, where one stiff skirt would stand in the ground like a post
      parts: robe(J, { cx: 34, head: [[34, 8, 34, 22, 12], [25, 25, 43, 25, 8]], headPri: 0.6, headMax: 31, hem: 137, hemMax: 92, bodyR: 16, skirtR: 22, sleeve: 7, foreR: [[9, 60, 8, 80, 7.5], [8, 82, 8, 86, 5]], foreL: [[60, 60, 60, 80, 7.5], [60, 82, 60, 86, 5]] }).filter((P) => !/^shin/.test(P[0])).map((P) => (P[0] === 'skirt' || P[0] === 'torso' ? [P[0], P[1], P[2], Object.assign({}, P[3], { ymin: P[0] === 'skirt' ? 61 : 28 })] : P))
        .concat([['R', 23, 21, 19], ['L', 45, 48, 52]].flatMap(([k, a, b, c]) => [['thigh' + k, 'thigh' + k, [[a, 90, b, 108, 13]], { ymin: 86, ymax: 110, cap: 13, back: 'cloth', pri: 0.8 }], ['shin' + k, 'shin' + k, [[b, 112, c, 130, 14], [c, 140, c, 156, 8]], { ymin: 106, cap: 13, back: 'cloth', pri: 0.8 }]])),
      ghosts: [['thighR', 25, 76, 22, 100, 11.5], ['thighL', 43, 76, 47, 100, 11.5], ['shinR', 23, 107, 21, 118, 12.5], ['shinL', 45, 107, 48, 118, 12.5], ['pelvis', 34, 80, 34, 90, 14.5], ['torso', 27, 61, 41, 61, 7], ['torso', 17, 41, 14, 50, 7], ['torso', 51, 41, 53, 50, 7]],
      over: [['weapon', [[8, 87, 7, 91, 2.6], [6, 92, 4.4, 99, 3], [4.2, 99, 4.4, 106, 3], [4.6, 106, 7, 113, 2.6], [7, 113, 9.8, 119.5, 1.8]]], ['press', [[60, 87, 60, 91, 3], [60, 92, 60, 95, 4.6], [60, 96, 60, 102, 6.8]]], ['fistL', [[60.5, 82, 60.5, 87, 4.9]]], ['flatL', [[60, 84, 60, 84, 1]]], ['walkAL', [[60, 84, 60, 84, 1]]], ['walkBL', [[60, 84, 60, 84, 1]]], ['openL', [[60, 84, 60, 84, 1]]]],
      lathe: ['over-press1', 85, 103],
      // the inside of the hem is dark: from behind a lifted leg shows it
      touch(m) { openHem(m, 122, 143);
        for (const h of ['flat', 'walkA', 'walkB', 'open']) drawHand(m, h + 'L', h, [60, 87], { h: 0xaa8e6b, a: 0xa48060, m: 0x916c4f, d: 0x6c4632, k: 0x2a190f });
        // under his sleeves the painting is in shadow; with the arms away that would be a black band round his hips, so it is the robe's own cloth from beside it
        const sk = m.parts.findIndex((P) => P.name === 'skirt'), d0 = m.data.slice(), red = (i) => d0[i] & 255; for (let y = 64 * m.K; y < 94 * m.K; y++) for (let x = 0; x < m.W0; x++) { const px = x / m.K, i = y * m.W + x; if (m.owner[i] !== sk || (px > 25 && px < 43) || red(i) >= 100) continue; for (let n = 1; n < 24; n++) { const j = i + (px < 34 ? n : -n); if (m.owner[j] === sk && red(j) >= 112) { m.data[i] = d0[j]; break; } } }
        m.parts.forEach((P, p) => { if (/^ghost-/.test(P.name)) for (let y = 60 * m.K; y < 100 * m.K; y++) for (let x = 0; x < m.W0; x++) { const i = y * m.W + x; if (m.owner[i + P.off] === p && m.owner[i] === sk) m.data[i + P.off] = m.data[i]; } });
        const b = m.parts.findIndex((P) => P.name === 'over-press1'), bo = m.parts[b].off; for (let y = 0; y < m.H; y++) for (let x = 0; x < m.W0; x++) if (m.owner[y * m.W + x + bo] === b && (x < 55 * m.K || y >= 103 * m.K)) { m.owner[y * m.W + x + bo] = -1; m.al[y * m.W + x + bo] = 0; }
        for (let p = 0; p < m.parts.length; p++) if (/^shin/.test(m.parts[p].name)) for (let x = 0; x < m.W0; x++) for (let y = 141 * m.K, n = 0; y > 128 * m.K && n < 2; y--) { const i = y * m.W + x; if (m.owner[i] !== p) continue; const c = m.data[i]; if (y > 137.5 * m.K && (c & 255) < 95) continue; m.data[i] = (255 << 24 | ((c >> 16 & 255) * 0.3 | 0) << 16 | ((c >> 8 & 255) * 0.3 | 0) << 8 | ((c & 255) * 0.3 | 0)) >>> 0; n++; } },
      rig: { hands: [['fistL', 'L', 0], ['flatL', 'L', 1, 1], ['walkAL', 'L', 2, 1], ['walkBL', 'L', 3, 1], ['openL', 'L', 4, 1]], belt: { at: [54, 70], from: [60, 86], depth: 9, turn: 0, tines: [0, 0, -1] } },
      guard(F) { Object.assign(F.STILL, { press: 1 }); const q = { twC: 0.06, lean: 0.06, headPitch: 0.1, press: 1, pdz: -1, ...legs(0.12, 0.16, -0.1) }; return put(F, q, [-8, 8, -44], [0.05, 0.16, -1], [8, 8, -44]); },
      walk: (F) => ({ ...put(F, { press: 1, pdz: -1 }, [-8, 4, -45], [0.05, 0.12, -1], [8, 6, -45]) }),
      moves(F) {
        const { S, G } = F, P = (q, r, d, l, pL, pR) => put(F, q, r, d, l, pL, pR), HELD = { press: 1, pdz: -1 }, LEFT_OUT = [0.8, -0.3, -0.5];
        // bent double, under the mist ("lilac mist to her knees", Book One, l.4175): the sickle trails, the bell is held to his belly
        const step = [[0.95, 0.75], [0.6, 1], [0.2, 0.95], [-0.2, 0.75], [-0.4, 0.6], [-0.1, 1.2], [0.45, 1.7], [0.95, 1.35]], run = []; for (let i = 0; i <= 8; i++) { const w = Math.cos(i / 8 * 2 * Math.PI), leg = (j) => ({ a: step[j % 8][0], k: step[j % 8][1], f: j % 8 === 4 ? -0.4 : 0 });
          run.push([i / 8, S(P({ lean: 0.98, headPitch: -0.7, twC: 0.1 * w, sway: 0.8 * w, ...HELD, legL: leg(i), legR: leg(i + 4) }, [-8, -30, -20], [-0.12, -0.86, -0.42], [-12, 18, -30], LEFT_OUT))]); }
        // looked at, he stops: "Standing quite still ... Not talking. Not moving" (Book Three, Part One, l.787: other men, the manner only)
        const POST = P({ lean: 0, headPitch: 0.14, ...HELD, ...legs(0.03, 0.04, -0.03) }, [-7, 3, -46], [0, 0.03, -1], [8, 4, -46]);
        // one hand, the bell let go to hang at his girdle and the sickle low
        const sg = (l, o) => S(P(Object.assign({ lean: 0.04, headPitch: 0.06, ...legs(0.1, 0.1, -0.1) }, o), [-8, 4, -45], [0.04, 0.1, -1], l, LEFT_OUT));
        const LOW = { lean: 0.72, fwd: 2, headPitch: -0.5, ...legs(1.42, 2.05, 1.15, 1.95, 0, -0.3) };
        const DRAWN = P(Object.assign({}, LOW, { twC: 0.42, turn: 0.2 }), [-22, -12, -36], [-0.72, -0.5, -0.36], [-4, 26, -28], LEFT_OUT);
        const MID = P(Object.assign({}, LOW, { twC: -0.05, lean: 0.95, headPitch: -0.65, fwd: 6 }), [2, 26, -40], [-0.1, 0.95, -0.25], [12, -4, -30], LEFT_OUT);
        const PAST = P(Object.assign({}, LOW, { twC: -0.45, turn: -0.3, lean: 0.9, headPitch: -0.62, fwd: 6 }), [30, 16, -40], [0.92, 0.25, -0.2], [12, -14, -26], LEFT_OUT);
        const SHY = P({ lean: -0.1, twC: 0.5, headYaw: -0.2, headPitch: 0.05, ...legs(0.25, 0.25, -0.3) }, [-6, 6, 12], [-0.3, -0.2, 0.93], [-14, 22, -8], LEFT_OUT);
        const NICK = P({ lean: 0.2, fwd: 6, twC: -0.3, headPitch: 0.15, ...legs(0.45, 0.45, -0.35, 0.15) }, [30, 27, -18], [0.93, 0.34, -0.18], [7, -6, -40], LEFT_OUT);
        const KNEES = { sink: 44, ...legs(0.5, 1.2, 0.35, 1.2) };
        return {
          run: { n: 8, loop: true, lin: true, keys: run },
          back: { n: 8, loop: true, keys: [0, 1].map((k) => [k, Object.assign({ base: 'walk', bph: 1 - k, quiet: 1 }, P({ ...HELD, headPitch: 0.1 }, [-8, 12, -42], [0.1, 0.5, -0.86], [6, 10, -42]))]) },
          stand: F.pose(4, [[0, S(Object.assign({}, POST, { lean: 0.05 }))], [1, S(POST)]]),
          // the game's own three signs (js/wilds.js l.183 to 185): QUIET, the flat hand drawn down over the mouth like closing a door;
          // GO, two fingers walking away off the edge; GIVE, a fist at the breastbone that opens outward, palm up
          sign: { n: 24, lin: true, keys: [[0, G({})], [0.07, sg([4, 8, -34])], [0.071, sg([3, 10, -30], { sign: 1 })], [0.16, sg([-10, 24, 26], { sign: 1 })], [0.22, sg([-10, 24, 25], { sign: 1 })], [0.36, sg([-10, 24, 4], { sign: 1 })], [0.4, sg([-10, 24, 1], { sign: 1 })],
            [0.401, sg([-12, 26, 0], { sign: 2 })], [0.46, sg([-6, 28, 4], { sign: 3 })], [0.52, sg([0, 29, 0], { sign: 2 })], [0.58, sg([6, 29, 4], { sign: 3 })], [0.64, sg([12, 28, 0], { sign: 2 })], [0.7, sg([18, 26, 4], { sign: 3 })], [0.701, sg([12, 25, 0])],
            [0.78, sg([-14, 22, -10])], [0.86, sg([-14, 22, -10])], [0.861, sg([-12, 24, -10], { sign: 4 })], [0.94, sg([0, 32, -14], { sign: 4, headPitch: 0.16 })], [1, sg([1, 33, -14], { sign: 4, headPitch: 0.16 })]] },
          crouch: F.pose(10, [[0, G({ press: 0 })], [0.45, S(Object.assign({}, DRAWN, { twC: 0.25, turn: 0.1 }))], [0.8, S(DRAWN)], [1, S(Object.assign({}, DRAWN, { twC: 0.48, turn: 0.26 }))]]),
          reap: F.pose(12, [[0, S(DRAWN)], [0.36, S(MID)], [0.58, S(PAST)], [0.75, S(PAST)], [1, S(Object.assign({}, LOW, P(Object.assign({}, LOW, { lean: 0.4 }), [-6, 12, -36], [0, 0.4, -0.9], [2, 20, -34], LEFT_OUT)))]], { cut: [0, 0.58] }),
          cut: F.pose(12, [[0, G({ press: 0 })], [0.4, S(SHY)], [0.56, S(SHY)], [0.7, S(NICK)], [0.8, S(NICK)], [1, G({ press: 0 })]], { cut: [0.56, 0.7] }),
          death: F.pose(14, [[0, G({})], [0.25, S(P({ ...KNEES, lean: 0.1, headPitch: 0.3 }, [-8, 14, -38], [0.1, 0.4, -0.9], [4, 14, -36]))], [0.48, S(P({ ...KNEES, sink: 58, lean: 0.95, headPitch: 0.25 }, [-12, 14, -45], [-0.8, 0.6, 0], [2, 16, -40]))], [0.62, S(P({ ...KNEES, sink: 58, lean: 0.96, headPitch: 0.3 }, [-12, 14, -45], [-0.8, 0.6, 0], [2, 16, -40]))], [0.9, S(P({ ...KNEES, sink: 65, lean: 1.42, headPitch: 0.15 }, [-14, 12, -23], [-0.8, 0.6, 0], [10, 14, -23]))], [1, S(P({ ...KNEES, sink: 65, lean: 1.46, headPitch: 0.2 }, [-14, 12, -21], [-0.8, 0.6, 0], [10, 14, -21]))]]),
        };
      },
      LT: { title: 'A Tongueless of the Quiet Faith', lead: 'You search him. The sickle lies where he laid it.', label: 'A fallen Tongueless (search)' } });
  }

  // ---------------------------------------------------------------- the Deacon of the Unrung Bell: slow, gentle, and never anything else
  {
    const J = { root: [33, 86], neck: [33, 38], shR: [16, 43], shL: [50, 43], elbowR: [7, 61], elbowL: [57, 69], handR: [11, 23], handL: [54, 100], hipR: [26, 92], hipL: [41, 92], kneeR: [23, 124], kneeL: [44, 124], ankleR: [21, 159], ankleL: [46, 159] };
    const BIG = 2.1, AXIS = 8;   // the bell held out over you is nearer you than he is, and has to go over a head [PROPOSED]
    const F0 = make({ key: 'deacon', sprite: 'deacon', w: 62, h: 170, cx: 33, J, hipZ: 78, hair: 5, sits: true, die: 4.4, faces: true,
      // while his bell lies on the ground he has none in his hand, whatever he is doing (the moves whose names end in Off)
      state: (e) => { try { return !e.dead && QUIET224 && QUIET224.fallen().length ? 'Off' : ''; } catch (err) { return ''; } }, step: 0.62, stride: 0.16, stoop: 0.05, grip: [11.5, 23, 11.5, 2],
      // his rags part as he steps: each half of the skirt goes with its own leg below the hip, so from the side he is not one stiff post
      parts: MOVES221.robe(J, { cx: 33, head: [[33, 20, 33, 30, 12], [25, 36, 42, 36, 7]], headPri: 0.6, headMax: 41, hem: 153, hemMax: 112, bodyR: 17, skirtR: 24, sleeve: 7, foreR: [[10, 42, 11, 24, 5.5], [11, 20, 11, 26, 5]], foreL: [[57, 68, 56, 92, 7.5], [54, 96, 54, 104, 6]] }).filter((P) => !/^shin/.test(P[0])).map((P) => (P[0] === 'torso' ? [P[0], P[1], P[2], Object.assign({}, P[3], { back: 'from', from: [28, 104, 36, 122], ymin: 40 })] : P[0] === 'armFR' ? [P[0], P[1], P[2], Object.assign({}, P[3], { ymax: 44 })] : P))
        .concat([['R', 24, 23, 21], ['L', 43, 45, 47]].flatMap(([k, a, b, c]) => [['thigh' + k, 'thigh' + k, [[a, 108, b, 126, 12]], { ymin: 104, ymax: 128, cap: 13, back: 'cloth', pri: 0.8 }], ['shin' + k, 'shin' + k, [[b, 130, c, 146, 13], [c, 158, c, 166, 8]], { ymin: 124, cap: 13, back: 'cloth', pri: 0.8 }]])),
      ghosts: [['thighR', 26, 94, 23, 118, 11], ['thighL', 41, 94, 45, 118, 11], ['shinR', 23.5, 125, 22, 138, 11], ['shinL', 43.5, 125, 46, 138, 11], ['pelvis', 33, 98, 33, 110, 14]].concat([['armFR', 7, 61, 9, 40, 7], ['armUR', 15, 44, 8, 60, 6.5], ['torso', 21, 46, 18, 58, 6], ['torso', 46, 46, 49, 60, 6], ['armUL', 50, 46, 57, 69, 6.5], ['armFL', 57, 69, 56, 90, 6.5]]),
      over: [['weapon', [[11.5, 2, 11.5, 13, 7.6], [11.5, 14, 11.5, 18, 2.2], [11.7, 28, 11.7, 30, 2.4]]], ['flame', [[11.5, 2, 11.5, 13, 7.6]]], ['fistR', [[11.5, 20, 11.5, 25, 5.2]]], ['clawL', [[53.5, 96, 53, 104, 5]]], ['openR', [[11.5, 23, 11.5, 23, 1]]], ['openL', [[54, 100, 54, 100, 1]]]],
      rig: { hands: [['fistR', 'R', 0], ['clawL', 'L', 0], ['openR', 'R', 1, 1, 0.16], ['openL', 'L', 1, 1, 0.14]] }, lathe: ['over-weapon0', 0, 15.5],
      touch(m) { hip(m, 33); openHem(m, 138, 158); flank(m, 84, 150);
        const K = m.K, W = m.W, w = m.parts.findIndex((P) => P.name === 'over-weapon0'), b = m.parts.findIndex((P) => P.name === 'over-flame1'), wo = m.parts[w].off, bo = m.parts[b].off, TOP = 2, END = 15 * K;
        const span = []; for (let y = 0; y < END; y++) { let A = -1, Z = -1; for (let x = 0; x < m.W0; x++) if (m.owner[y * W + x + wo] === w) { if (A < 0) A = x; Z = x; } span.push([(A + Z) / 2, (Z - A) / 2 + 0.5]); }
        for (let i = 0; i < m.owner.length; i++) if (m.owner[i] === b) { m.owner[i] = -1; m.al[i] = 0; }
        // the larger one: the same bronze, BIG times over, hung between his hands (its middle AXIS to the left of the right one)
        for (let Y = 0; Y < (13 * K - TOP) * BIG; Y++) { const y = TOP + Y / BIG, S0 = span[Math.min(END - 1, Math.floor(y))], half = S0[1] * BIG, mid = (11.5 + AXIS) * K; for (let x = Math.max(0, Math.ceil(mid - half)); x <= Math.min(m.W0 - 1, mid + half); x++) { const u = (x - mid) / half, j = Math.floor(y) * W + Math.max(0, Math.min(m.W0 - 1, Math.round(S0[0] + u * (S0[1] - 1)))) + wo, i = Y * W + x + bo; m.owner[i] = b; m.al[i] = 1; m.data[i] = m.data[j]; m.thick[i] = half * Math.sqrt(Math.max(0.02, 1 - u * u)); } }
        // the corner of the sleeve that has slid down his raised arm goes with the forearm, or it stands up by his shoulder when that is lowered
        const fu = m.parts.findIndex((P) => P.name === 'armUR'), ff = m.parts.findIndex((P) => P.name === 'armFR'); for (let y = 0; y < m.H; y++) for (let x = 0; x < 13 * K; x++) if (m.owner[y * W + x] === fu && y / K < 36 + (16 - x / K) * 1.5) m.owner[y * W + x] = ff;
        m.parts[w].cap = 9 * K; m.parts[b].cap = 9 * K * BIG;
        // the mouth of each: the dark inside, and round it the lip
        for (const [p, off, y0, k] of [[w, wo, 1, 1], [b, bo, 0, BIG]]) { const mid = p === w ? span[TOP][0] : (11.5 + AXIS) * K, half = span[TOP][1] * k, R = half * 0.86;
          for (let y = 0; y <= y0 + (p === w ? 0 : 1); y++) for (let x = 0; x < m.W0; x++) { const i = y * W + x + off, u = Math.abs(x - mid) / R; if (m.owner[i] !== p) continue; if (y < y0 || u > 1) { m.owner[i] = -1; m.al[i] = 0; } else { m.data[i] = (255 << 24 | (8 + 12 * u * u | 0) << 16 | (11 + 18 * u * u | 0) << 8 | (15 + 28 * u * u | 0)) >>> 0; m.thick[i] = R * Math.sqrt(Math.max(0.02, 1 - u * u)); } } }
        for (const [h, at, mirror] of [['openR', J.handR, true], ['openL', J.handL, false]]) drawHand(m, h, 'open', at, { h: 0xb48f7c, a: 0xa38575, m: 0x8e7460, d: 0x6a5543, k: 0x2c251e }, mirror);
      },
      guard(F) { const q = { lean: 0.09, headPitch: 0.02, ...legs(0.13, 0.12, -0.12, 0.08) }; return put(F, q, [-5, 7, -55], [0.02, 0.05, -1], [5, 5, -54], null, [-0.5, -0.75, -0.4]); },
      walk: (F) => put(F, {}, [-5, 6, -55], [0.02, 0.05, -1], [5, 4, -54], null, [-0.5, -0.75, -0.4]),
      moves(F) {
        const { S, G } = F, P = (q, r, d, l, pL, pR) => put(F, q, r, d, l, pL, pR), ST = legs(0.13, 0.12, -0.12, 0.08), OUT = [0.85, -0.2, -0.45], OUTR = [-0.85, -0.2, -0.45];
        const HIGH = P({ headPitch: -0.12, lean: -0.02, ...ST }, [0, 12, 34], [0, 0.05, 1], [5, 6, -50], null, OUTR), BOTH = P({ headPitch: -0.16, lean: -0.03, ...ST }, [15, 14, 40], [0, 0.04, 1], [-14, 14, 38], [0.95, 0, 0.1], [-0.95, 0, 0.1]);
        const TAKE = P({ headPitch: 0.3, lean: 0.05, ...ST }, [8, 24, -26], [0.05, 0.8, 0.3], [-16, 24, -28], OUT, OUTR);
        const OFFER = P({ big: 1, lean: 0.12, fwd: 3, headPitch: 0.1, ...legs(0.25, 0.2, -0.2, 0.12) }, [9, 33, 45], [0, 0.72, -0.7], [-9, 33, 45], OUT, OUTR);
        const REACH = Object.assign({}, OFFER, P({ big: 1, lean: 0.17, fwd: 4, headPitch: 0.16, ...legs(0.3, 0.26, -0.24, 0.12) }, [9, 38, 40], [0, 0.64, -0.77], [-9, 38, 40], OUT, OUTR));
        const ON = P({ big: 1, lean: 0.24, fwd: 5, headPitch: 0.28, ...legs(0.32, 0.3, -0.26, 0.12) }, [9, 42, 6], [0, 0.2, -0.98], [-9, 42, 6], OUT, OUTR);
        const OPEN = (o) => P(Object.assign({ gone: 1, sign: 1, headPitch: 0.16, lean: 0.04, ...ST }, o), [5, 31, -27], [0, 0.6, 0.8], [-5, 31, -27], [0.55, -0.55, -0.6], [-0.55, -0.55, -0.6]);
        const DOWN = { sink: 36, lean: 0.95, headPitch: 0.05, ...legs(0.4, 0.7, 0.25, 0.7) };
        const SAT = (o) => P(Object.assign({ sink: 44, lean: 0.06, headPitch: 0.35, ...legs(0.5, 0.9, 0.4, 0.8) }, o), [12, 26, -40], [0, 0.35, 0.94], [-14, 26, -40], OUT, OUTR);
        const SET = (o) => P(Object.assign({ sink: 50, lean: 0.42, sway: -4, headPitch: 0.35, headYaw: -0.2, ...legs(0.5, 0.9, 0.4, 0.8) }, o), [-9, 8, -50], [0, 0.05, -1], [6, 26, -40], OUT, OUTR);
        const LAP = P({ gone: 1, sign: 1, sink: 44, lean: 0.14, headPitch: 0.6, ...legs(0.5, 0.9, 0.4, 0.8) }, [10, 26, -40], [0, 0.35, 0.94], [-10, 26, -40], OUT, OUTR);
        const rain = (yaw, sway) => F.pose(4, [[0, G({})], [0.4, G({ headPitch: 0.2, headYaw: yaw, sway, lean: 0.05 })], [1, G({})]]);
        const M = {
          walkUp: { n: 8, loop: true, keys: [0, 1].map((k) => [k, Object.assign({ base: 'walk', bph: k, quiet: 1 }, HIGH, { legL: undefined, legR: undefined, headPitch: -0.08 })]) },
          up: F.pose(4, [[0, S(HIGH)], [0.5, S(Object.assign({}, HIGH, { lean: -0.035, headPitch: -0.15 }))], [1, S(HIGH)]], { loop: true, period: 3.4 }),
          lift: F.pose(12, [[0, G({})], [0.35, S(TAKE)], [0.75, S(BOTH)], [1, S(HIGH)]]),
          lower: F.pose(10, [[0, S(HIGH)], [0.5, S(P({ headPitch: 0.15, lean: 0.03, ...ST }, [-2, 22, -16], [-0.1, 0.9, 0.2], [5, 6, -50], null, OUTR))], [1, G({})]]),
          offer: F.pose(14, [[0, S(HIGH)], [0.3, S(BOTH)], [0.75, S(OFFER)], [1, S(REACH)]]),
          cover: F.pose(8, [[0, S(REACH)], [0.8, S(ON)], [1, S(ON)]]),
          bare: F.pose(6, [[0, S(OPEN())], [0.5, S(OPEN({ headPitch: 0.2, headYaw: 0.06, lean: 0.055 }))], [1, S(OPEN())]], { loop: true, period: 3.6 }),
          walkBare: { n: 8, loop: true, keys: [0, 1].map((k) => [k, Object.assign({ base: 'walk', bph: k, quiet: 1 }, OPEN(), { legL: undefined, legR: undefined, headPitch: 0.1 })]) },
          stoop: F.pose(14, [[0, S(OPEN())], [0.4, S(P(Object.assign({ gone: 1, sign: 1 }, DOWN), [4, 16, -52], [0.3, 0.8, -0.2], [2, 14, -34], OUT, OUTR))], [0.6, S(P(Object.assign({ gone: 1, sign: 1 }, DOWN), [4, 16, -53], [0.3, 0.8, -0.2], [2, 14, -34], OUT, OUTR))], [0.66, S(P(DOWN, [4, 16, -50], [0.2, 0.7, -0.6], [2, 14, -34], OUT, OUTR))], [1, G({})]]),
          flinchBack: rain(0, 0), flinchL: rain(0.1, -1), flinchR: rain(-0.1, 1),
          stagger: { n: 8, loop: true, period: 2.2, keys: [[0, G({ headPitch: 0.32, sway: -1.5 })], [0.5, G({ headPitch: 0.36, sway: 1.5 })], [1, G({ headPitch: 0.32, sway: -1.5 })]] },
          // he sits, the bell in his lap; then he sets it down beside him, and has nothing in his hands (it is you who pick it up, js/wilds.js)
          death: F.pose(20, [[0, G({})], [0.22, S(P({ sink: 16, lean: 0.12, headPitch: 0.25, ...legs(0.4, 0.6, 0.25, 0.6) }, [4, 20, -40], [0, 0.8, 0.2], [-8, 22, -42], OUT, OUTR))], [0.45, S(SAT())], [0.6, S(SAT({ headPitch: 0.45 }))], [0.76, S(SET())], [0.82, S(SET())], [0.83, S(SET({ gone: 1, sign: 1 }))], [1, S(LAP)]]),
        };
        for (const [k, m] of [['walk', M.walkBare], ['ready', M.bare], ['alert', M.bare]]) M[k + 'Off'] = m;
        for (const k of ['flinchBack', 'flinchL', 'flinchR', 'stagger']) M[k + 'Off'] = Object.assign({}, M[k], { keys: M[k].keys.map(([u, q]) => [u, Object.assign({}, OPEN(), { sway: q.sway || 0, headPitch: q.headPitch, headYaw: q.headYaw || 0 })]) });
        return M;
      },
      LT: { title: 'The Deacon of the Unrung Bell', lead: 'He is sitting quite upright. You search him.', label: 'The Deacon of the Unrung Bell (search)' } });
    // the larger bell shows only where a pose asks for it (`big`): it stands on the bone that `low` leaves out
    for (const k in F0.MOVES) for (const [, q] of F0.MOVES[k].keys) q.low = q.big ? 0 : 1;
  }
})();
