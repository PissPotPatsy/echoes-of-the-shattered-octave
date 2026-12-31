// ============================================================
//  tells230 — Phase 230, C: the warning before every blow.
//
//  The design (army/DESIGN230.md, C; roadmap C5): one small language for blows, the same for every foe, always a picture, a sound and
//  a caption. No fight is rewritten: each says already what it is doing (its `show`), and a table here says what that act is.
//
//    light       he draws back, and that is all: the drawn-back arm is the picture
//    heavy       a held breath of light along the edge of what he strikes with (or the fist). A brighter place runs up it from the grip, and
//                reaches the end as the blow falls: it can be read as a clock
//    unguarded   no guard stops it: the ground is marked where it will fall, dust lifted off it and the dark under that, and a line of light
//                that closes in as the time goes
//    grab        open hands, and a pale ring at each, closing
//    shot        a line of light with dust in it, that wanders while he aims and stops moving before he looses
//    song        rings, on the ground and at the mouth
//
//  Every heavy, unguarded or grabbing blow gives at least LEAST (0.9 s) from the first picture of it to the blow. Ten did not, and were
//  mended in their own files (the list is in story/Game Layer/, the Phase 230 record).
//
//  SOUND is by what a foe is made of, from the recordings already in the game (js/sound207-clips.js, js/foley209-clips.js, all CC0), drawn
//  out, turned about and filtered here. It begins with the warning and is over a moment before the blow: the hush is a warning too. The Quiet
//  Faith make none, and the caption says so. Inside a silence (a Hushwarden's ring, the Deacon's bell) nothing is heard, and the caption says
//  what is seen instead.
//  CAPTION: what is heard or seen, never what to do, with the side it is on. Only with Sound captions on (js/access.js).
//  OFF SCREEN: the sound from its side, and a soft mark at that edge of the view.
//  Reduce motion: nothing moves; each mark only grows clearer. No flashes: nothing blinks in either.
//
//  Presentation only: it draws nothing from Math.random (seeds are the foe's own place in a count), changes no rule and writes nothing on
//  anybody. Each page makes its own warnings from what it knows a foe is doing, so a co-op guest has what the host has.
//  Drawn as a pass of the 3D view (js/r3d21.js), among the things it is about; on the classic view, over the picture.
//
//  TELLS230.tell(e) -> null | { kind, u, left, act, key, first, mark, snd, cap, silent }     u: 0 to 1, the blow at 1; left: seconds until it
//  · answers(def, act) · ACTS · PLAIN · made(e) · edge(e) · zone(e, tell) · KINDS · LEAST · TX · stats()
// ============================================================
'use strict';

const TELLS230 = (() => {
  const LEAST = 0.9, KINDS = ['light', 'heavy', 'unguarded', 'grab', 'shot', 'song'];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), hyp = Math.hypot, PI2 = Math.PI * 2;
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('tells230: ' + k, e); } catch (_) { /* no console */ } } };
  const still = () => typeof GFX !== 'undefined' && !!GFX.reduceMotion;
  const M = (fn) => { try { return fn() || null; } catch (e) { return null; } };   // a module that may not be there
  const MOD = { office: () => M(() => OFFICE221), machine: () => M(() => MACHINES222), church: () => M(() => CHURCH223), faith: () => M(() => QUIET224) };
  const guestPage = () => { try { return !!(typeof SYNC19 === 'object' && SYNC19 && SYNC19.isGuest && SYNC19.isGuest()); } catch (e) { return false; } };

  // ---------------------------------------------------------------- the words [all PROPOSED but where a line is named]
  // h: what is heard. s: what is seen, for when nothing can be heard. A side is put after it
  const TX = {
    side: { left: ', to the left', right: ', to the right', behind: ', behind you' },
    seen: { light: 'An arm goes back', heavy: 'A long stroke is drawn back', unguarded: 'The dust lifts off the ground', grab: 'Open hands', shot: 'Someone takes aim', song: 'A mouth opens' },
    none: 'No sound at all',
    open: 'Its guard is down',
    plain: {
      hound: 'One voice climbs above the rest', p17n_hound: 'One voice climbs above the rest', p92_bleachhound: 'A dry hiss', mites: 'The swarm draws in', weaverling: 'Claws lift off the floor',
      broodmother: 'Many small mouths draw breath', hushmoth: 'Wings fold', miredrone: 'Mud sucks and shifts', fretcrawler: 'A string is drawn tight', briarsprite: 'Dry twigs bend',
      p22_woolwight: 'Wet wool drags, and horns lift', p22_lambkin: 'A small hoof stamps', p22_oldfleece: 'Old wool drags, and horns lift', legionnaire: 'Plate shifts, and a long blade goes up', proctor: 'Oilcloth creaks',
      seize: 'A small sound of oiled joints',                       // (Book One, l.1851: "with that small sound of oiled joints")
      press: 'Brass, and a little glass, humming', ln_hollow: 'A cold breath is drawn in',
      cloth: 'Cloth creaks', iron: 'Iron shifts', steam: 'Steam gathers', glass: 'Glass begins to ring', voice: 'A breath is drawn in', stone: 'Stone grinds', wood: 'Wood creaks', wool: 'Wool drags', chain: 'A chain is drawn up', rope: 'A rope is drawn tight', wings: 'Wings fold', mud: 'Mud sucks and shifts', hush: 'The sound drains away', none: 'No sound at all',
    },
    act: {
      'marine.whirl': 'A rope hums, round and round', 'marine.chop': 'Oilcloth creaks. A cudgel goes up',
      'bosun.rap1': 'A tap. A second. A third', 'bosun.fourUp': 'Oilcloth creaks. The cudgel goes all the way up',
      'outrider.aim': 'A crossbow creaks', 'outrider.shoveUp': 'A boot is set',
      'hushwarden.lift': 'Felt drags over iron. A bell goes up', 'captain.turnAside': 'Steel slides on steel', 'captain.open': 'Steel is drawn back, slowly',
      'pressman.windStamp': 'A heavy press is lifted', 'golem.wind': 'Steam gathers', 'golem.open': 'Grapples grind open',
      'aegis.brace': 'A piston takes the weight', 'aegis.louvres': 'Bronze plates lift, one after another',
      'flambeau.letOut': 'Chain runs out, and fire goes round on it', 'flambeau.wrap': 'Chain winds round a fist', 'flambeau.lift': 'Chain rattles upward',
      'lamplighter.lift': 'The fire climbs, and roars', 'lamplighter.back': 'Fire drags along the ground', 'lamplighter.set': 'A stave is set',
      'sant.raise': 'Fire roars upward', 'sant.lower': 'Fire hisses, low down', 'sant.open': 'The fire climbs, and hums',
      'tongueless.crouch': 'No sound at all', 'tongueless.cut': 'No sound at all. A hand goes back', 'deacon.lift': 'Every sound stops. A bell is up', 'deacon.offer': 'No sound at all. A bell is held out over you',
      'dirge.line': 'A line of a funeral song', 'dirge.naming': 'A name is sung, low',
      'drowned.scream': 'Many voices draw one breath', 'drowned.thrown': 'Wet sleeves go up',
      'warden.lift': 'Stone grinds upward', 'warden.ring': 'A fork hums in the floor',
      'wearer.take': 'Many mouths draw one breath', 'wearer.whistle': 'A Song is whistled back',
      'unended.gone': 'The floor sighs under you', 'unended.name': 'A name is sung', 'unended.lower': 'A song goes down through the floor', 'unended.cover': 'A shroud drags over the lamps',
      'weaver.draw': 'A thread is drawn out, humming', 'weaver.grope': 'Fingers feel through the air',
      'quiet.settle': 'The sound drains away', 'nineteen.lean': 'A capstan creaks, and the chains draw tight', 'nineteen.reach': 'Many hands let go of the bar',
      'stray.beat': 'Plate shifts. A shaft comes down level', 'stray.about': 'Iron scrapes round', 'slagghast.count': 'Slag cracks. One, two, three',
      'hound.crouch': 'The voices stop. One climbs', 'swarm.knot': 'The swarm draws in to a knot', 'moths.mouth': 'Wings leave the light',
    },
    // and what is seen of them, where that is more than their kind says
    actSeen: { 'marine.whirl': 'A hook goes round and round', 'golem.wind': 'Steam rises', 'golem.open': 'Grapples open', 'aegis.louvres': 'Bronze plates lift, one after another', 'hushwarden.lift': 'A bell goes up', 'nineteen.lean': 'The chains draw tight', 'quiet.settle': 'It hangs over you', 'lamplighter.lift': 'The fire climbs', 'sant.open': 'The fire climbs', 'warden.lift': 'A stone fork goes up' },
  };

  // ---------------------------------------------------------------- what each act is
  // T(kind, hit, o): this act is a warning, and the blow falls `hit` seconds after it began. o.pre: seconds the warning had run already when
  // this act began (a wind-up of two pictures is one warning; o.of: the act it began with). o.every: and again each so many seconds.
  // o.mark: 'own' when the fight marks the ground itself; o.zone(e, o): the ground it falls on. o.lock: a shot's line stands still this long.
  // o.sung: the fight sounds this act itself as it begins (a line sung, a capstan's creak), and nothing is laid over it.
  // 0: no blow comes of this act (it is walking, resting, or has struck already).
  const T = (kind, hit, o) => Object.assign({ kind, hit }, o || {});
  const heading = (e) => (Number.isFinite(e.m222f) ? e.m222f : Number.isFinite(e.facing) ? e.facing : Number.isFinite(e.gaze) ? e.gaze : 0);
  let built = null;
  function build() {
    const A = {}, O = MOD.office(), Q = MOD.machine(), C = MOD.church(), F = MOD.faith();
    if (O) {
      const B = O.B, ch = B.CHOP.dur * B.CHOP.at, four = O.DUR.fourUp + 0.14, bell = B.BELL.lift + B.BELL.fall * B.BELL.at, sh = B.BOW.shoveUp + B.BOW.shove * 0.3, an = B.CAP.turn + B.CAP.answer * B.CAP.at, op = B.CAP.open + B.CAP.press * 0.5, st = B.MAL.wind + B.MAL.stamp * B.MAL.at;
      A.marine = { drop: 0, whirl: T('shot', B.HOOK.whirl, { lock: B.HOOK.lock }), throwHook: 0, haul: 0, drawIn: 0, lost: 0, chop: T('heavy', ch), chopBack: 0 };
      A.bosun = { rap1: T('light', B.BEAT / 2), rap2: T('light', B.BEAT / 2, { mute: 1 }), rap3: T('light', B.BEAT / 2, { mute: 1 }), fourUp: T('heavy', four), fourHit: T('heavy', four, { pre: O.DUR.fourUp, of: 'fourUp' }), recount: 0 };
      A.outrider = { aim: T('shot', B.BOW.aim, { lock: B.BOW.lock }), shoot: 0, load: 0, shoveUp: T('light', sh), shove: T('light', sh, { pre: B.BOW.shoveUp, of: 'shoveUp' }) };
      A.hushwarden = { lift: T('heavy', bell), fall: T('heavy', bell, { pre: B.BELL.lift, of: 'lift' }), rise: 0, spill: 0 };
      A.captain = { turnAside: T('light', an), answer: T('light', an, { pre: B.CAP.turn, of: 'turnAside' }), open: T('heavy', op), press: T('heavy', op, { pre: B.CAP.open, of: 'open' }), spent: 0, signal: 0 };
      A.pressman = { windStamp: T('heavy', st), stamp: T('heavy', st, { pre: B.MAL.wind, of: 'windStamp' }), write: 0, pick: 0 };
    }
    if (Q) {
      const G1 = Q.B.GOLEM, E1 = Q.B.AEGIS, sw = G1.wind + G1.swing * G1.at, gr = G1.open + G1.grab * G1.grabAt, br = E1.brace || 0, arm = br + E1.stepIn + E1.arm * E1.at, cd = E1.louvres + E1.chord * E1.chordAt;
      A.golem = { wind: T('heavy', sw), swing: T('heavy', sw, { pre: G1.wind, of: 'wind' }), back: 0, open: T('grab', gr), grab: T('grab', gr, { pre: G1.open, of: 'open' }), hold: 0, hurl: 0, buckle: 0 };
      A.aegis = { rise: 0, brace: T('heavy', arm), stepIn: T('heavy', arm, { pre: br, of: 'brace' }), arm: T('heavy', arm, { pre: br + E1.stepIn, of: 'brace' }), settle: 0, louvres: T('song', cd, { far: E1.hear }), chord: T('song', cd, { pre: E1.louvres, of: 'louvres', far: E1.hear }), shut: 0, buckle: 0, toRisers: 0 };
    }
    if (C) {
      const f = C.B.FLAM, l = C.B.LAMP, s = C.B.SANT, sh = f.wrap + f.short * f.shortAt, dn = f.lift + f.down * f.downAt, fl = l.lift + l.flare * l.flareAt, sw = l.back + l.sweep * l.sweepAt, pu = l.set + l.push * l.pushAt, br = s.raise + s.bring * s.bringAt, pa = s.lower + s.pass * s.passAt, bl = s.open + s.bless * s.blessAt;
      A.flambeau = { letOut: T('heavy', f.letOut + f.turn / 2), ring: T('heavy', f.letOut + f.turn / 2, { pre: f.letOut, of: 'letOut' }), gather: 0, wrap: T('heavy', sh), short: T('heavy', sh, { pre: f.wrap, of: 'wrap' }), lift: T('heavy', dn), down: T('heavy', dn, { pre: f.lift, of: 'lift' }) };
      // (the ring of fire he draws is burning on the ground already: the mark is all that lies inside it)
      const ring = () => { let x = 0, y = 0, n = 0; for (const q of C.seen()) if (q.k !== 1 && q.k !== 2 && (!q.map || q.map === G.mapId)) { x += q.x; y += q.y; n++; } return n > 5 ? { shape: 'disc', x: x / n, y: y / n, r: l.R - 0.1 } : null; };
      A.lamplighter = { plant: 0, draw: 0, lift: T('unguarded', fl, { zone: ring }), flare: T('unguarded', fl, { pre: l.lift, of: 'lift', zone: ring }), spent: 0, back: T('heavy', sw), sweep: T('heavy', sw, { pre: l.back, of: 'back' }), set: T('light', pu), push: T('light', pu, { pre: l.set, of: 'set' }) };
      const low = (e, o) => ({ shape: 'fan', x: e.x, y: e.y, r: s.P[0] + s.P[1] * C.fire(e), a: o && o.a != null ? o.a : heading(e), arc: s.arc });
      const halo = (e) => ({ shape: 'ring', x: e.x, y: e.y, r: C.shade(e) + s.past, r0: s.inner });
      A.sant = { raise: T('heavy', br), bring: T('heavy', br, { pre: s.raise, of: 'raise' }), lower: T('unguarded', pa, { zone: low }), pass: T('unguarded', pa, { pre: s.lower, of: 'lower', zone: low }), open: T('unguarded', bl, { zone: halo }), bless: T('unguarded', bl, { pre: s.open, of: 'open', zone: halo }), bow: 0 };
    }
    if (F) {
      const t = F.B.TL, d = F.B.DE, rp = t.crouch + t.reap * t.at, of = d.offer + d.cover;
      A.tongueless = { stand: 0, sign: 0, crouch: T('unguarded', rp, { mark: 'own' }), reap: T('unguarded', rp, { pre: t.crouch, of: 'crouch', mark: 'own' }), cut: T('light', t.cutAt), limp: 0 };   // (his own shadow is the mark: js/quiet224.js)
      A.deacon = { lift: T('song', d.lift, { far: d.reach }), up: 0, lower: 0, offer: T('grab', of, { hold: 'head' }), cover: T('grab', of, { pre: d.offer, of: 'offer', hold: 'head' }), bare: 0, stoop: 0 };
    }
    const own = (k, m, fn) => { const X = M(m); if (X) A[k] = fn(X.B, X.DUR); };
    own('dirge', () => DIRGE225, (B) => ({ line: T('song', B.line, { far: B.near, every: B.line, sung: 1 }), gap: 0, broke: 0, naming: T('song', B.say * (B.sayings - 1), { far: B.names, sung: 1 }), answered: 0 }));
    own('drowned', () => DROWNED225, (B) => ({ loop: 0, stop: 0, scream: T('song', B.scream, { far: 4, sung: 1 }), thrown: T('light', B.at), cast: 0, wrist: 0, out: 0 }));
    own('warden', () => WARDEN225, (B) => ({ still: 0, step: 0, lift: T('heavy', B.lift + B.drive), drive: T('heavy', B.lift + B.drive, { pre: B.lift, of: 'lift' }), ring: T('song', B.hum, { far: B.far }), chip: 0 }));
    own('wearer', () => WEARER226, (B) => ({ circle: 0, listen: 0, take: T('heavy', B.tell + B.go * 0.25), learn: 0, whistle: T('song', B.whistle, { far: B.back }), burst: 0, call: 0 }));
    own('weaver', () => WEAVER226, (B) => ({ draw: T('grab', B.draw + B.knots, { sung: 1 }), tie: T('grab', B.draw + B.knots, { pre: B.draw, of: 'draw' }), read: 0, shake: 0, grope: T('grab', B.holds, { sung: 1 }) }));
    own('unended', () => UNENDED226, (B) => { const up = B.bow + B.sink + B.below + B.up, cov = B.dip + B.dark; return { gone: T('unguarded', B.draw, { mark: 'own' }), left: 0, name: T('heavy', B.lead + B.shut, { every: B.say, mark: 'own' }), lower: T('heavy', up, { mark: 'own' }), rise: T('heavy', up, { pre: up - B.up, of: 'lower', mark: 'own' }), cover: T('unguarded', cov, { mark: 'own' }), wait: 0, away: 0 }; });
    own('quiet', () => QUIET226, (B) => ({ settle: T('grab', B.settle, { hold: 'body' }), lean: 0, pinned: 0, turn: 0, swell: 0, shrunk: 0 }));
    own('nineteen', () => NINETEEN226, (B) => ({ tramp: 0, lean: T('unguarded', B.lean + B.snap, { mark: 'own', sung: 1 }), heave: T('unguarded', B.lean + B.snap, { pre: B.lean, of: 'lean', mark: 'own' }), slack: 0, reach: T('grab', B.at) }));   // (the chains are the mark)
    own('stray', () => STRAY226, (B) => ({ stand: 0, beat: T('heavy', B.tell), about: T('heavy', B.tell), mark: 0, break: 0, gap: 0, wrong: 0, relieved: 0, again: T('heavy', B.tell, { cap: 'about' }) }));   // (wrong: the harm is done as the words are said, js/rift100.js)
    // (Phase 232) the hound runs: it is as far off as it is, so its warning goes on into the run; the swarm draws to a knot before it comes
    own('hound', () => HOUND232, (B) => { const h = B.tell + 0.5; return { paceL: 0, paceR: 0, hold: 0, stalk: 0, crouch: T('heavy', h), run: T('heavy', h, { pre: B.tell, of: 'crouch' }), leap: 0, land: 0, round: 0, turned: 0, worry: 0, cringe: 0 }; });
    own('swarm', () => SWARM232, (B) => ({ feed: 0, knot: T('light', B.knot), come: 0, on: 0, open: 0 }));
    own('moths', () => MOTHS232, (B) => ({ flit: 0, eat: 0, mouth: T('light', B.mouth), fold: 0, sit: 0, up: 0 }));
    own('slagghast', () => SLAG228, () => ({ offer: 0, keep: 0, count: T('heavy', 3, { mark: 'own' }), blow: 0, shift: 0, sit: 0, cold: 0 }));
    return A;
  }
  const ACTS = () => built || (built = build());
  const family = (d) => (d && !d.p17n ? d.office || d.machine || d.church || d.faith || d.own || null : null);   // (the Longest Night's have their own old rules)
  // Foes that deal no blow of their own, and by what word
  const NOBLOW = { horn: 'a device: it calls, and strikes nobody (js/data.js, dmg 0)', wearer_coda: 'a figure of the story, and no foe (js/coda.js)', p96c_remnant: 'cold, and no fight (js/cliffs96.js)', p17n_moth: 'it comes for the lamps, not for you (js/longnight17.js)' };

  // the plain blow (js/game.js, js/strike200.js), and the two of the Longest Night that wind up by themselves
  const PLAIN = {
    kind(e) { try { if (STRIKE200.grabs(e)) return 'grab'; } catch (err) { /* no such module */ } const c = M(() => ARMS12.classify(e)) || 'light'; return c === 'light' ? 'light' : 'heavy'; },
    wind: (e) => { try { return STRIKE200.windOf(e); } catch (err) { return 0.47; } },
  };
  // (the Hollow of that night takes hold of your voice, and the hound bites: js/longnight17.js)
  function night(d) { const F = M(() => LONGNIGHT17.B.FOE) || {}, k = d && d.p17n; return k === 'hollow' ? T('grab', (F.hollow || {}).wind || 0.9) : k === 'hound' ? T('light', (F.hound || {}).wind || 0.5) : null; }
  // what this kind of foe answers for an act: a warning, 0 (no blow), or undefined (nobody has said)
  function answers(def, act) {
    const ln = night(def); if (ln) return act === 'blow' ? ln : undefined; const f = family(def), L = f && ACTS()[f]; if (L) return Object.prototype.hasOwnProperty.call(L, act) ? L[act] : undefined;
    return act === 'blow' ? T(PLAIN.kind({ def, type: def.type || def.sprite, sprite: def.sprite, kind: 'enemy' }), PLAIN.wind({ def, type: def.type || def.sprite, sprite: def.sprite, kind: 'enemy' })) : undefined;
  }

  // ---------------------------------------------------------------- what he is doing now
  // each fight keeps its act on the foe, and on a guest's page what the host sent of it: { k, T0 }
  const FIELD = { office: ['o221', '_o221f'], machine: ['m222', '_m222g'], church: ['m223', '_m223g'], faith: ['m224', '_m224g'] };
  const OWN = { dirge: ['m225', '_m225g'], drowned: ['m225', '_m225g'], warden: ['m225', '_m225g'], slagghast: ['m228', '_m228g'], hound: ['m232', '_m232g'], swarm: ['m232', '_m232g'], moths: ['m232', '_m232g'] };
  const fieldOf = (d) => { for (const k in FIELD) if (d[k]) return FIELD[k]; return d.own ? OWN[d.own] || ['m226', '_m226g'] : null; };
  function doing(e) {
    const d = e.def; let S = null, F = null;
    for (const k in FIELD) if (d[k]) { S = MOD[k](); F = FIELD[k]; break; }
    if (!F && d.own) { S = M(() => FIGHTS225); F = OWN[d.own] || ['m226', '_m226g']; if (S && !S.of(e)) return null; }
    if (!F || !S) return null;
    const w = S.show(e); if (!w || !w.mv && !w.stand) return null;                  // (staggered, dead, or doing nothing of its own)
    const g = guestPage(), o = g ? e[F[1]] : e[F[0]]; if (!o || !o.k) return null;
    let t = g ? ANIM.T - (o.T0 || 0) : o.t || 0;
    if (g && o.u != null && d.own === 'warden') t = (WARDEN225.DUR[o.k] || 1) * o.u;   // (the fork is as far up as it is sent)
    if (d.own === 'slagghast' && o.k === 'count') t = 3 * clamp(w.u, 0, 1);            // (his count is the Beat's own clock)
    return { k: o.k, t, o: g ? null : o };
  }
  const seenAt = new WeakMap();                                    // on a guest's page: when a plain wind-up was first seen
  function tell(e) {
    try { return ask(e); } catch (err) { warnOnce('asked of ' + (e && e.type), err); return null; }
  }
  function ask(e) {
    if (!e || e.kind !== 'enemy' || e.dead || e.hidden || !e.def || e.passive && !e._ln || !(typeof G !== 'undefined')) return null;
    const d = e.def, f = family(d), L = f && ACTS()[f];
    if (L) {
      const D = doing(e); if (!D) return null; const q = L[D.k]; if (!q) return null;
      let t = D.t + (q.pre || 0), n = 0; if (q.every && t > q.hit) { n = Math.floor((t - q.hit) / q.every) + 1; t = t - q.hit - (n - 1) * q.every + (q.hit - q.every); }
      if (t > q.hit + 1e-6 || (D.o && D.o.hit && !q.every)) return null;
      const first = q.of || D.k;
      return { kind: q.kind, u: clamp(t / q.hit, 0, 1), left: Math.max(0, q.hit - t), hit: q.hit, act: D.k, first, key: f + '.' + first, id: f + '.' + first + n, n, q, o: D.o, locked: q.lock ? q.hit - t <= q.lock : false, mark: q.mark || null, mute: !!q.mute, silent: !!d.faith };
    }
    if (e._ln) {                                                   // (js/longnight17.js: its own wind-up)
      const l = e._ln; if (l.st !== 'wind' || !(l.wind > 0) || e.stun > 0) return null; const q = night(d); if (!q) return null; const W = q.hit, hol = q.kind === 'grab';
      return { kind: hol ? 'grab' : 'light', u: clamp(1 - l.wind / W, 0, 1), left: l.wind, hit: W, act: 'blow', first: 'blow', key: hol ? 'ln_hollow' : e.type || d.sprite, id: 'blow', n: 0, q: null, o: null, locked: false, mark: null, mute: false, silent: false };
    }
    if (e.state !== 'chase' || e.stun > 0 || !(d.reach > 0) || NOBLOW[e.type]) return null;
    const W = PLAIN.wind(e); let t = -1;
    if (e.s200 === 'wind') t = W - (e.s200n || 0) / STRIKE200.U;
    else if (guestPage() && e._p19wind) { let a = seenAt.get(e); if (a == null) seenAt.set(e, a = ANIM.T); t = ANIM.T - a; } else { if (seenAt.has(e)) seenAt.delete(e); return null; }
    if (t < 0) t = 0; if (t > W + 0.1) return null;
    const kind = PLAIN.kind(e), key = kind === 'grab' ? (e.sprite === 'proctor' ? 'press' : 'seize') : e.type || d.sprite;
    return { kind, u: clamp(t / W, 0, 1), left: Math.max(0, W - t), hit: W, act: 'blow', first: 'blow', key, id: 'blow', n: 0, q: null, o: null, locked: false, mark: null, mute: false, silent: false };
  }

  // ---------------------------------------------------------------- what he is made of
  const MADE = {
    legionnaire: 'iron', p100_stray: 'iron', golem: 'steam', aegis: 'steam', warden: 'stone', slagghast: 'stone', proctor: 'cloth', marine: 'cloth', bosun: 'cloth', outrider: 'rope', captain: 'iron', pressman: 'iron', hushwarden: 'cloth',
    p95_flambeau: 'chain', p92_lamplighter: 'glass', p95_sant: 'glass', p94_nineteen: 'chain', hound: 'voice', p17n_hound: 'voice', p92_bleachhound: 'voice', mites: 'wings', hushmoth: 'wings', wearer: 'voice', dirge: 'voice', requiem: 'voice', drowned: 'voice', ln17_hollow: 'voice',
    weaver: 'rope', weaverling: 'claw', broodmother: 'claw', quiet: 'hush', tongueless: 'none', deacon: 'none', miredrone: 'mud', fretcrawler: 'claw', briarsprite: 'wood', p22_woolwight: 'wool', p22_lambkin: 'wool', p22_oldfleece: 'wool', horn: 'iron', p96c_remnant: 'hush',
  };
  const ACTMADE = { 'marine.whirl': 'rope', 'aegis.louvres': 'iron', 'golem.open': 'iron', 'stray.beat': 'iron', 'press': 'glass', 'unended.gone': 'mud', 'unended.cover': 'wool', 'drowned.thrown': 'mud', 'nineteen.reach': 'cloth', 'weaver.grope': 'cloth' };
  function made(e, t) {
    const d = (e && e.def) || {}; if (d.faith) return 'none'; if (t && ACTMADE[t.key]) return ACTMADE[t.key];
    const m = MADE[d.sprite] || MADE[e.sprite]; if (m) return m;
    return d.quiet || d.hushkin ? 'hush' : d.cacophony ? 'voice' : d.armored ? 'iron' : 'cloth';
  }
  // the words for it. heard: false when nothing can be heard where you stand
  function words(e, t, heard) {
    const fam = t.key.indexOf('.') > 0, a = fam ? t.q && t.q.cap ? t.key.replace(/\.\w+$/, '.' + t.q.cap) : t.key : null;
    if (t.silent || heard) return fam ? TX.act[a] || TX.plain[made(e, t)] : TX.plain[t.key] || TX.plain[made(e, t)];
    return (fam && TX.actSeen[a]) || TX.seen[t.kind];
  }

  // ---------------------------------------------------------------- where on him it is
  const fine = (v) => Number.isFinite(v);
  const groundZ = (x, y) => { try { return G.map.lvls || G.map.smooth ? G.map.groundAt(x, y) : 0; } catch (e) { return 0; } };
  // along what he holds, in painting pixels from the fist: [from, to]. Whoever is not here: as long as his sheet has it
  const EDGE = { legionnaire: [6, 62], stray: [6, 62], proctor: [2, 34], captain: [4, 64], marine: [2, 50], hushwarden: [4, 56], flambeau: [2, 46], warden: [-40, 58], slagghast: [2, 24], pressman: [4, 54] };
  // and those that strike with the arm itself: 1 the right, -1 the left, 2 both
  const ARMS = { golem: 1, aegis: -1, nineteen: 1, dirge: 1, wearer: 2, drowned: 2, ln17_hollow: 2, requiem: 2, weaver: 2, quiet: 2 };
  // beasts still painted: the edge as shares of their drawn-back picture [x0, y0, x1, y1], one or two of them (y down)
  const BEAST = {
    broodmother: [[0.19, 0.13, 0.03, 0.42], [0.81, 0.13, 0.97, 0.42]], p22_woolwight: [[0.4, 0.27, 0.18, 0.1], [0.56, 0.27, 0.72, 0.1]], p22_oldfleece: [[0.38, 0.27, 0.2, 0.09], [0.54, 0.27, 0.68, 0.09]],
    p85_flintback: [[0.82, 0.3, 0.98, 0.1]], hound: [[0.76, 0.86, 0.96, 0.8]], weaverling: [[0.2, 0.14, 0.03, 0.4], [0.8, 0.14, 0.97, 0.4]],
  };
  const ENG = () => M(() => MOVES203.engine);
  // -> { a: [[x, y, z] from, to], ... (map cells and game heights), hands: [[x, y, z], ...], mouth: [x, y, z], s: cells to a painting pixel, dim: 0..1 behind his own body } or null
  function edge(e) {
    const c = Engine.cam, E = ENG(), scale = e.scale || 1, ZK = typeof R3D === 'object' && R3D ? R3D.ZK : 0.61875, rx = -Math.sin(c.dir), ry = Math.cos(c.dir), z0 = groundZ(e.x, e.y) - ((e.yOff || 0) - (e.animLift || 0));
    const out = { lines: [], hands: [], mouth: null, scale };
    const F = E && E.figOf(e), m = e._m203;
    if (F && F.edge) return F.edge(e, m, z0, ZK);                  // (Phase 232) a figure that is no man says for itself
    if (F && m && F.MOVES[m.mv]) {
      const mv = F.MOVES[m.mv], t = mv.n <= 1 ? 0 : m.i / (mv.loop ? mv.n : mv.n - 1), q = E.poseAt(mv, t, F), sh = (M(() => MOVES221.FIGS[F.key]) || {}).sheet || {}, H = sh.h || 160, k = scale / H;
      const yaw = E.octantOf(e, c) * Math.PI / 4 + (q.turn || 0) + (mv.coil && !mv.spin ? mv.coil * E.ease(t) : 0), cy = Math.cos(yaw), sy = Math.sin(yaw), sink = (q.sink || 0) * 0;
      const at = (p) => { const lat = (p[0] * cy - p[1] * sy) * k * ZK; return [e.x + rx * lat, e.y + ry * lat, z0 + (p[2] - sink) * k, (p[0] * sy + p[1] * cy)]; };
      const w = q.wpn, g = sh.grip, L = g ? hyp(g[2] - g[0], g[3] - g[1]) : 40, ed = EDGE[F.key] || [L * 0.12, L * 1.06], along = (s) => { const v = s + (w.slide || 0); return [w.M[0] + w.d[0] * v, w.M[1] + w.d[1] * v, w.M[2] + w.d[2] * v]; };   // (slide: how far down it he holds it)
      const J = sh.J, arm = (sho, h) => { const s = [(sho[0] - sh.cx) * 0.95, 0, H - sho[1] - 8], on = (u) => at([0, 1, 2].map((i) => s[i] + (h[i] - s[i]) * u)); return [on(0.52), on(1.08)]; };
      if (w && ARMS[F.key] === -1 && J && q.armL) { const [A, B] = arm(J.shL, q.armL.to); out.lines.push([A, B]); out.hands.push(at(w.M)); out.head = B; } else if (w) { const [A, B] = ARMS[F.key] && J ? arm(J.shR, w.M) : [at(along(ed[0])), at(along(ed[1]))]; out.lines.push([A, B]); out.hands.push(at(w.M)); out.head = B; }
      if (q.armL && q.armL.to) { const h = at(q.armL.to); out.hands.push(h); if (ARMS[F.key] > 1 && J) out.lines.push(arm(J.shL, q.armL.to)); }
      out.mouth = J ? at([(J.neck[0] - sh.cx), 4, H - J.neck[1] + 8]) : [e.x, e.y, z0 + 0.82 * scale, 1]; out.px = k; return out;
    }
    const sp = e.animSprite && Engine.sprites[e.animSprite] || Engine.sprites[e.sprite] || {}, hs = sp.hs || 1, wH = scale * hs * (e.animSY || 1), wW = wH * (sp.w || 1) / (sp.h || 1) * ZK, cx = sp.cx == null ? 0.5 : sp.cx, base = z0 - (sp.dy || 0) * scale * hs, flip = !!e.animFlip;
    const pt = (u, v) => { const lat = ((flip ? 1 - u : u) - (flip ? 1 - cx : cx)) * wW; return [e.x + rx * lat, e.y + ry * lat, base + (1 - v) * wH, 1]; };
    const L = BEAST[e.sprite]; if (L) { for (const [a, b, c1, d] of L) { out.lines.push([pt(a, b), pt(c1, d)]); out.hands.push(pt(c1, d)); } } else { out.lines.push([pt(0.35, 0.4), pt(0.65, 0.32)]); out.hands.push(pt(0.35, 0.45), pt(0.65, 0.45)); }
    out.head = out.lines[0][1]; out.mouth = pt(0.5, 0.25); out.px = scale / 160; return out;
  }
  const zone = (e, t) => (t && t.q && t.q.zone ? t.q.zone(e, t.o) : null);
  // the line of a shot: from the bow to as far as it flies, at the height of a knee where you stand, so that you see it come
  const aims = new WeakMap();
  function lineOf(e, t) {
    const P = edge(e), o = t.o, q = aims.get(e) || {}; let a = o && fine(o.a) ? o.a : null;
    if (a == null) { if (t.locked && q.id === t.id && fine(q.a)) a = q.a; else a = fine(e.facing) ? e.facing : heading(e); }
    aims.set(e, { id: t.id, a });
    const from = P.head || [e.x, e.y, groundZ(e.x, e.y) + 0.6], sway = t.locked || still() ? 0 : (0.05 * Math.sin(t.hit * t.u * 7.3) + 0.03 * Math.sin(t.hit * t.u * 12.1)) * (1 - 0.6 * t.u), A = a + sway, ux = Math.cos(A), uy = Math.sin(A);
    let L = 0.6; const far = t.key === 'marine.whirl' ? 8 : 9; while (L < far && !G.map.isBlocked((e.x + ux * (L + 0.2)) | 0, (e.y + uy * (L + 0.2)) | 0)) L += 0.2;
    const z = groundZ(e.x + ux * L, e.y + uy * L); return { a: [e.x + ux * 0.35, e.y + uy * 0.35, t.key === 'marine.whirl' ? groundZ(e.x, e.y) + 0.62 : from[2]], b: [e.x + ux * L, e.y + uy * L, z + 0.2], ang: A, L, locked: t.locked };
  }

  // ---------------------------------------------------------------- the colours, by what gives the light
  const COL = { iron: [1.0, 0.95, 0.84], steam: [1.0, 0.9, 0.76], stone: [0.92, 0.88, 0.78], glass: [1.0, 0.82, 0.5], chain: [1.0, 0.84, 0.56], voice: [0.86, 0.84, 1.0], claw: [0.96, 0.84, 0.94], cloth: [1.0, 0.93, 0.8], wool: [1.0, 0.95, 0.85], hush: [0.72, 0.8, 0.92], none: [0.72, 0.74, 0.78], rope: [0.98, 0.9, 0.74], wood: [0.94, 0.95, 0.74], mud: [0.88, 0.92, 0.86], wings: [0.92, 0.9, 0.84] };
  const SONGCOL = { aegis: [0.98, 0.78, 0.5], warden: [0.98, 0.82, 0.54], deacon: [0.62, 0.64, 0.7] };
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  // a small steady number of a foe's own, so that no two breathe together (never Math.random)
  let count = 0; const seeds = new WeakMap(), seedOf = (e) => { let s = seeds.get(e); if (s == null) seeds.set(e, s = (++count * 0.618034) % 1); return s; };
  const h1 = (n) => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };

  // ---------------------------------------------------------------- what is to be drawn: small marks (I) and marks on the ground (Z)
  // I: { k: 0 streak, 1 ring, 2 mote, 3 glint, a, b, w, u, p, q, c: rgb, i: strength, d: how much it darkens round it }
  const NEAR = 14;
  function gather() {
    const I = [], Z = []; if (typeof G === 'undefined' || !G.map || !G.ents || G.state === 'title' || G.dead) return { I, Z };
    const c = Engine.cam;
    for (const e of G.ents) {
      if (e.kind !== 'enemy' || e.dead || e.hidden) continue; const d = hyp(e.x - c.x, e.y - c.y); if (d > NEAR) continue;
      const t = tell(e); if (t) { try { paint(e, t, d, I, Z); } catch (err) { warnOnce('mark ' + t.key, err); } } if (isOpen(e)) opened(e, I, Z);
    }
    return { I, Z };
  }
  // (on a guest's page a foe carries only what the host sent of its act: the question is put to a likeness of it that has the act itself)
  function isOpen(e) {
    try {
      if (typeof BLOW230 !== 'object' || !BLOW230.open) return false; if (!guestPage()) return !!BLOW230.open(e);
      const D = doing(e); if (!D) return false; const F = fieldOf(e.def); if (!F) return false; const q = Object.create(e); q[F[0]] = { k: D.k, t: D.t, dur: Infinity }; return !!BLOW230.open(q);
    } catch (err) { return false; }
  }
  // (an open foe, js/blow230.js: a still pale ring lying at its feet, for as long as it lasts)
  function opened(e, I, Z) { Z.push({ shape: 'open', x: e.x, y: e.y, r: 0.42 + 0.22 * (e.scale || 1), u: 1, seed: seedOf(e), c: [0.95, 0.92, 0.82] }); }
  function paint(e, t, dist, I, Z) {
    if (t.kind === 'light') return;                                // (the arm alone)
    const rm = still(), sd = seedOf(e), mat = made(e, t), col = COL[mat] || COL.cloth, u = t.u, inn = smooth(0, 0.35, u), far = clamp(0.55 + dist * 0.32, 1, 2.3);
    if (t.kind === 'heavy') {
      const P = edge(e), hold = 0.4 + 0.6 * smooth(0.05, 0.6, u), run = rm ? 1 : u, w = clamp(P.px * 6.5, 0.02, 0.06) * far, k = P.scale;
      for (const [a, b] of P.lines) {
        const dim = a[3] < -10 && b[3] < -10 ? 0.55 : 1;           // (behind him: seen past him, and less)
        I.push({ k: 0, a, b, w, u: run, p: 0, q: sd, c: col, i: hold * dim, d: 0.5 });
        const x = a[0] + (b[0] - a[0]) * run, y = a[1] + (b[1] - a[1]) * run, z = a[2] + (b[2] - a[2]) * run;
        I.push({ k: 3, a: [x, y, z], w: (0.05 + 0.05 * smooth(0.5, 1, u)) * (0.7 + 0.3 * k) * far, u, p: 0, q: sd, c: col, i: 1.1 * hold * dim, d: 0 });
        // dust drawn in to it, as to a held breath
        if (!rm) for (let i = 0; i < 9; i++) { const f = (u * 1.7 + h1(i + sd * 50)) % 1, s = h1(i * 3.1 + sd * 90), r = (0.24 * (1 - f)) * k, th = PI2 * h1(i * 7.7 + sd * 20), bx = a[0] + (b[0] - a[0]) * s, by = a[1] + (b[1] - a[1]) * s, bz = a[2] + (b[2] - a[2]) * s, rx = -Math.sin(Engine.cam.dir), ry = Math.cos(Engine.cam.dir); I.push({ k: 2, a: [bx + rx * Math.cos(th) * r * 0.62, by + ry * Math.cos(th) * r * 0.62, bz + Math.sin(th) * r], w: 0.003 + 0.003 * h1(i * 5.3), u, p: 0, q: 0, c: col, i: 0.9 * hold * Math.sin(Math.PI * f) * dim, d: 0 }); }
      }
    } else if (t.kind === 'grab') {
      const P = edge(e), hold = t.q && t.q.hold, L = hold === 'head' && P.head ? [P.head] : hold === 'body' ? [[e.x, e.y, groundZ(e.x, e.y) + 0.34 * P.scale, 1]] : P.hands, big = hold === 'body' ? 2.3 : hold === 'head' ? 1.15 : 1;
      for (const h of L) {
        const r = (0.092 - (rm ? 0.03 : 0.05 * smooth(0, 1, u))) * big * (0.7 + 0.4 * P.scale) * Math.sqrt(far);
        I.push({ k: 1, a: h, w: r * 1.3, u, p: 0.075, q: sd, c: [0.98, 0.96, 0.9].map((v, i) => (v + col[i]) / 2), i: 0.95 * inn * (0.7 + 0.3 * u), d: 0.55 });
        I.push({ k: 1, a: h, w: r * 0.82, u, p: 0.05, q: sd + 0.37, c: col, i: 0.4 * inn, d: 0 });
      }
    } else if (t.kind === 'shot') {
      const L = lineOf(e, t), on = t.locked ? 1 : 0.4 + 0.25 * u;
      I.push({ k: 0, a: L.a, b: L.b, w: t.locked ? 0.02 : 0.03, u, p: 1, q: sd, c: [1.0, 0.93, 0.78], i: on * inn, d: t.locked ? 0.6 : 0.35 });
      Z.push({ shape: 'lane', x: e.x, y: e.y, a: L.ang, r: L.L, w: 0.07, u, seed: sd, c: col, thin: 1, i: inn * (t.locked ? 1 : 0.6) });
      if (!rm || t.locked) for (let i = 0; i < 14; i++) { const s = (h1(i + sd * 31) + (rm || t.locked ? 0 : u * 0.12)) % 1, j = (h1(i * 2.3 + sd) - 0.5) * 0.09, z = (h1(i * 4.9 + sd) - 0.5) * 0.09; I.push({ k: 2, a: [L.a[0] + (L.b[0] - L.a[0]) * s - Math.sin(L.ang) * j, L.a[1] + (L.b[1] - L.a[1]) * s + Math.cos(L.ang) * j, L.a[2] + (L.b[2] - L.a[2]) * s + z], w: 0.0055, u, p: 0, q: 0, c: [1, 0.94, 0.8], i: 0.8 * on * inn, d: 0 }); }
      I.push({ k: 3, a: L.a, w: 0.07, u, p: 0, q: sd, c: [1, 0.94, 0.8], i: on * inn, d: 0 });
    } else if (t.kind === 'song') {
      const P = edge(e), far = Math.min((t.q && t.q.far) || 3, 6), cs = SONGCOL[(e.def || {}).sprite] || col;
      Z.push({ shape: 'song', x: e.x, y: e.y, r: far, u, t: rm ? 0 : t.hit * u, seed: sd, c: cs, i: inn });
      if (P.mouth) for (let i = 0; i < 3; i++) { const v = rm ? (i + 0.6) / 3 : (t.hit * u * 0.75 + i / 3) % 1; I.push({ k: 1, a: P.mouth, w: (0.06 + 0.2 * v) * (0.7 + 0.35 * P.scale), u, p: 0.05, q: sd + i * 0.3, c: cs, i: (rm ? 0.55 * u : 0.75 * Math.sin(Math.PI * clamp(v * 1.05, 0, 1))) * inn, d: 0.25 }); }
    } else if (t.kind === 'unguarded') {
      const z = t.mark === 'own' ? null : zone(e, t); if (z) Z.push(Object.assign(z, { u, seed: sd, c: mat === 'glass' ? [1.0, 0.72, 0.36] : [1.0, 0.86, 0.62], i: inn }));
      if (t.mark !== 'own' && e.def.church) { const P = edge(e); if (P.head) I.push({ k: 3, a: P.head, w: 0.09 + 0.06 * u, u, p: 0, q: sd, c: col, i: 0.8 * inn, d: 0 }); }
    }
  }

  // ---------------------------------------------------------------- the 3D view: a pass among the things it is about
  const VS = `
layout(location=0) in vec4 iA; layout(location=1) in vec4 iB; layout(location=2) in vec4 iP; layout(location=3) in vec4 iC;
out vec2 vQ; flat out vec4 vP; flat out vec4 vC; flat out vec3 vK;
void main() {
  int v = gl_VertexID; vec2 c = vec2(float(v == 1 || v == 2 || v == 4), float(v == 2 || v == 4 || v == 5));
  vec3 P; float w = iB.w; vK = vec3(iA.w, 1.0, 0.0);
  if (iA.w < 0.5) {
    vec3 d = iB.xyz - iA.xyz; float L = max(length(d), 1e-3); vec3 t = d / L, toE = normalize(uEye.xyz - (iA.xyz + iB.xyz) * 0.5), s = cross(t, toE); float sl = length(s); s = sl > 0.05 ? s / sl : uRight.xyz;
    float x = c.x * (L + 2.0 * w) - w; P = iA.xyz + t * x + s * (c.y * 2.0 - 1.0) * w; vQ = vec2(x / L, c.y * 2.0 - 1.0); vK.y = L / w;
  } else { vec2 q = c * 2.0 - 1.0; P = iA.xyz + uRight.xyz * q.x * w + uUp.xyz * q.y * w; vQ = q; }
  vec3 te = uEye.xyz - P; float D = length(te); P += te / max(D, 1e-3) * min(0.4, D * 0.4);
  vK.z = D; vP = iP; vC = iC; gl_Position = uViewProj * vec4(P, 1.0);
}`;
  const NOISE = `
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { return vn(p) * 0.55 + vn(p * 2.13 + 7.1) * 0.29 + vn(p * 4.7 + 3.3) * 0.16; }
`;
  // light: added; dark: laid round it, so that it is seen by day too
  const FS = NOISE + `
in vec2 vQ; flat in vec4 vP; flat in vec4 vC; flat in vec3 vK;
layout(location=0) out vec4 oColor; layout(location=1) out vec4 oAux;
uniform float uDay;
void main() {
  float I = 0.0, dark = 0.0, u = vP.x, seed = vP.w * 17.0; vec3 col = vC.rgb;
  if (vK.x < 0.5) {
    float x = vQ.x, y = vQ.y, shot = vP.y, n = fbm(vec2(x * vK.y * 0.55 + seed, y * 1.6 + seed));
    float ends = shot > 0.5 ? smoothstep(-0.01, 0.03, x) * smoothstep(1.0, 0.7, x) : smoothstep(-0.04, 0.16, x) * smoothstep(1.03, 0.9, x);
    float bow = shot > 0.5 ? 0.0 : (x - 0.5) * (x - 0.5) * 0.5 - 0.06, yy = y + bow, thin = mix(1.0, 0.62, n);
    float core = exp(-yy * yy * 90.0 / (thin * thin)), halo = exp(-yy * yy * 6.0);
    // the brush runs dry: broken where the noise is low, and fuller where the light has been already
    float brush = smoothstep(0.24, 0.58, n + (shot > 0.5 ? 0.18 : 0.26 * step(x, u) + 0.05)), lit = shot > 0.5 ? 1.0 : 0.3 + 0.7 * smoothstep(u + 0.03, u - 0.22, x);
    I = ends * (core * brush * 0.95 * lit + halo * 0.085 * lit); dark = ends * halo * (0.35 + 0.65 * lit);
  } else if (vK.x < 1.5) {
    float a = atan(vQ.y, vQ.x), r = length(vQ) + (vn(vec2(cos(a), sin(a)) * 1.7 + seed) - 0.5) * 0.16, b = (r - 0.77) / (vP.y * (0.45 + 0.9 * vn(vec2(cos(a), sin(a)) * 2.9 + seed * 1.7))), n = fbm(vec2(a * 1.6 + seed, r * 3.0 + seed)), n2 = fbm(vec2(cos(a) * 2.2 + seed, sin(a) * 2.2));
    float br = smoothstep(0.4, 0.62, n * 0.45 + n2 * 0.62); I = exp(-b * b) * (0.03 + 0.85 * br) + exp(-b * b * 0.12) * 0.05 * smoothstep(1.0, 0.8, r); dark = exp(-b * b * 0.3) * smoothstep(1.0, 0.86, r) * 0.9;
  } else if (vK.x < 2.5) { float d = 1.0 - dot(vQ, vQ); if (d <= 0.0) discard; I = d * d * 0.62; }
  else {
    float r = length(vQ), g = exp(-r * r * 60.0) * 0.95 + exp(-r * r * 7.0) * 0.09, sx = exp(-abs(vQ.x) * 5.0) * exp(-vQ.y * vQ.y * 1400.0), sy = exp(-abs(vQ.y) * 7.0) * exp(-vQ.x * vQ.x * 1400.0); I = (g + (sx + sy * 0.6) * 0.45) * smoothstep(1.0, 0.7, r);
  }
  float a = clamp(vC.a * dark * vP.z * mix(0.25, 1.0, uDay), 0.0, 0.8); I *= vC.a;
  if (I + a < 0.004) discard;
  oColor = vec4(col * I * mix(0.85, 1.05, uDay) + vec3(0.02, 0.016, 0.014) * a, clamp(a + I * 0.55, 0.0, 1.0)); oAux = vec4(0.0);
}`;
  const GVS = `
layout(location=0) in vec3 aP; out vec2 vL; out vec3 vPos; uniform vec4 uAt;
void main() { vec2 d = aP.xy - uAt.xy; float c = cos(uAt.z), s = sin(uAt.z); vL = vec2(d.x * c + d.y * s, -d.x * s + d.y * c); vec3 P = aP; vec3 te = uEye.xyz - P; P += te / max(length(te), 1e-3) * 0.02; vPos = P; gl_Position = uViewProj * vec4(P, 1.0); }`;
  // the ground: what lies on it is lit as it is, and the light in it is its own
  const GFS = NOISE + `
in vec2 vL; in vec3 vPos; uniform vec4 uS; uniform vec4 uT; uniform vec4 uCol; uniform float uDay;   // uS: shape, r, r0 or arc or width, seed; uT: u, clock, strength, still
layout(location=0) out vec4 oColor; layout(location=1) out vec4 oAux;
float sd(vec2 p) {                                                  // how far inside its edge: below nothing is within
  int k = int(uS.x + 0.5); float r = length(p);
  if (k == 0) return r - uS.y;
  if (k == 1) return max(r - uS.y, uS.z - r);
  if (k == 2) { float a = abs(atan(p.y, p.x)); return max(r - uS.y, a > uS.z ? r * sin(min(a - uS.z, 1.5708)) : -1.0 * r * sin(min(uS.z - a, 1.5708))); }
  return max(abs(p.y) - uS.z, max(-p.x + 0.4, p.x - uS.y));
}
void main() {
  int k = int(uS.x + 0.5); float r = length(vL), n = fbm(vPos.xy * 3.1 + uS.w * 9.0), n2 = fbm(vPos.xy * 11.0 + uS.w * 5.0), g = h21(floor(vPos.xy * 60.0)), u = uT.x; float wash = 0.0, dust = 0.0, seam = 0.0;
  if (k == 4 || k == 5) {                                           // rings that go out (a Song), and one that lies still (open)
    float R = uS.y, a = atan(vL.y, vL.x), br = smoothstep(0.25, 0.6, fbm(vec2(cos(a), sin(a)) * 2.6 + uS.w * 7.0 + r * 0.8));
    if (k == 5) { float b = (r - R * 0.86 + (n - 0.5) * 0.07) / 0.045; dust = exp(-b * b) * (0.3 + 0.7 * br); wash = exp(-b * b * 0.16) * 0.35; seam = dust * 0.16; }
    else for (int i = 0; i < 4; i++) { float v = uT.w > 0.5 ? (float(i) + 0.7) / 4.0 : fract(uT.y * 0.42 + float(i) / 4.0), w = 0.035 + 0.05 * v, b = (r - (0.3 + (R - 0.3) * v) + (n - 0.5) * 0.12) / w, f = uT.w > 0.5 ? 0.35 + 0.65 * u : smoothstep(0.0, 0.18, v) * smoothstep(1.0, 0.55, v), e = exp(-b * b); seam += e * f * (0.12 + 0.88 * br) * 0.34; wash += exp(-b * b * 0.12) * f * 0.3; dust += exp(-b * b * 0.5) * f * br * 0.34 * smoothstep(0.35, 0.7, n2); }
  } else {
    float d = sd(vL) + (n - 0.5) * (k == 3 ? 0.03 : 0.16), in0 = smoothstep(0.02, -0.05, d);
    float wide = k == 3 ? 0.03 : 0.13;
    wash = in0 * (k == 3 ? 0.45 : 0.36 + 0.22 * u + 0.16 * (n2 - 0.5));   // scuffed dark, and darker as it comes
    float e = exp(-(d + 0.02) * (d + 0.02) / (wide * wide));
    dust = e * smoothstep(0.3, 0.72, n2 * 0.75 + n * 0.4 + 0.1) + in0 * smoothstep(0.66, 0.82, n2 + 0.12 * u) * 0.5 * (k == 3 ? 0.0 : 1.0);
    dust *= 0.75 + 0.5 * g;
    if (k == 3) { float y = vL.y / uS.z + (n - 0.5) * 0.9, fade = smoothstep(0.35, 0.9, vL.x) * smoothstep(uS.y, uS.y * 0.8, vL.x); wash = exp(-y * y * 0.9) * 0.42 * fade; dust = exp(-y * y * 3.2) * smoothstep(0.36, 0.66, n2 * 0.7 + n * 0.45) * 0.5 * fade * (0.7 + 0.6 * g); }
    // the clock: a broken line of light that goes in from the edge to the middle, and is there as it falls
    float deep = k == 1 ? (uS.y - uS.z) * 0.5 : k == 3 ? uS.z : uS.y * 0.92, at = uT.w > 0.5 ? 0.06 : u * deep, b = (d + at) / (k == 3 ? 0.02 : 0.034); 
    seam = exp(-b * b) * (0.3 + 0.7 * smoothstep(0.3, 0.62, n2 + 0.12)) * (0.55 + 0.6 * u) * step(d, 0.12);
    seam += in0 * (0.05 + 0.13 * u) * n; if (k == 3) seam = 0.0;
  }
  float S = uT.z, aW = clamp(wash * S, 0.0, 0.75) , aD = clamp(dust * S * 0.85, 0.0, 0.9);
  R3DSurf s; s.pos = vPos; s.nrm = vec3(0.0, 0.0, 1.0); s.side = 1.0; s.mat = 5.0; s.emissive = 0.0; s.fi = 1.0; s.ladd = vec3(0.0); s.kind = 0;
  s.albedo = vec3(0.80, 0.745, 0.64); vec3 lit = r3dShade(s);
  float A = 1.0 - (1.0 - aW) * (1.0 - aD); vec3 c = vec3(0.018, 0.014, 0.012) * aW * (1.0 - aD) + lit * aD;
  if (A + seam * S < 0.004) discard;
  oColor = vec4(c + uCol.rgb * seam * S * mix(0.8, 1.05, uDay), clamp(A + seam * S * 0.45, 0.0, 1.0)); oAux = vec4(0.0);
}`;
  const SHAPE = { disc: 0, ring: 1, fan: 2, lane: 3, song: 4, open: 5 };
  const FL = 16, MAXI = 256, NG = 22, GP = { prog: null, vao: null, vbo: null, buf: new Float32Array(MAXI * FL), gprog: null, gvao: null, gvbo: null, gbuf: new Float32Array(NG * NG * 6 * 3) };
  const st = { frames: 0, marks: 0, grounds: 0, sounds: 0, captions: 0, edges: 0, hushed: 0, failed: '' };
  function init(gl) {
    GP.prog = R3D.program(VS, FS, {}); GP.gprog = R3D.program(GVS, GFS, {});
    GP.vao = gl.createVertexArray(); gl.bindVertexArray(GP.vao); GP.vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, GP.vbo); gl.bufferData(gl.ARRAY_BUFFER, GP.buf.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, FL * 4, i * 16); gl.vertexAttribDivisor(i, 1); }
    GP.gvao = gl.createVertexArray(); gl.bindVertexArray(GP.gvao); GP.gvbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, GP.gvbo); gl.bufferData(gl.ARRAY_BUFFER, GP.gbuf.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0); gl.bindVertexArray(null);
  }
  // a cloth of small squares laid over the ground there, so that it lies on a slope or a step as the dust would
  function cloth(z) {
    const b = GP.gbuf; let n = 0; const m = 0.25, thin = z.shape === 'lane', X0 = thin ? 0 : -z.r - m, X1 = z.r + m, Y0 = thin ? -z.w - m : -z.r - m, Y1 = -Y0, c = Math.cos(z.a || 0), s = Math.sin(z.a || 0), nx = NG, ny = thin ? 2 : NG;
    const P = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const lx = X0 + (X1 - X0) * i / nx, ly = Y0 + (Y1 - Y0) * j / ny, x = z.x + lx * c - ly * s, y = z.y + lx * s + ly * c; P.push([x, y, R3D.groundGL(x, y) + 0.012]); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; for (const k of [a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1]) { const p = P[k]; b[n++] = p[0]; b[n++] = p[1]; b[n++] = p[2]; } }
    return n / 3;
  }
  let frame = null;                                                 // what this frame draws, gathered once
  const pass = {
    name: 'tells230', order: 42,
    init(gl) { try { init(gl); } catch (e) { st.failed = String(e && e.message); warnOnce('shaders', e); } },
    enabled(F) { frame = F && F.map ? gather() : null; return !!frame && (frame.I.length > 0 || frame.Z.length > 0) && !!GP.prog; },
    draw(gl, F) {
      const day = clamp(((F.outdoor ? 1 : 0.35) * (F.env && fine(F.env.light) ? F.env.light : 1)), 0, 1), rm = still() ? 1 : 0;
      R3D.bindScene(gl, F); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.NONE]);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (frame.Z.length && GP.gprog.p) {
        const p = R3D.use(GP.gprog); gl.bindVertexArray(GP.gvao); gl.bindBuffer(gl.ARRAY_BUFFER, GP.gvbo); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -4); if (p.u.uDay) gl.uniform1f(p.u.uDay, day);
        for (const z of frame.Z.slice(0, 8)) {
          const n = cloth(z); gl.bufferSubData(gl.ARRAY_BUFFER, 0, GP.gbuf.subarray(0, n * 3));
          gl.uniform4f(p.u.uAt, z.x, z.y, z.a || 0, 0); gl.uniform4f(p.u.uS, SHAPE[z.shape], z.r, z.shape === 'ring' ? z.r0 : z.shape === 'fan' ? z.arc : z.w || 0, z.seed); gl.uniform4f(p.u.uT, z.u, z.t || 0, z.i == null ? 1 : z.i, rm); gl.uniform4f(p.u.uCol, z.c[0], z.c[1], z.c[2], 1);
          gl.drawArrays(gl.TRIANGLES, 0, n); st.grounds++;
        }
        gl.disable(gl.POLYGON_OFFSET_FILL);
      }
      const L = frame.I, N = Math.min(L.length, MAXI); if (N && GP.prog.p) {
        const b = GP.buf, K = R3D.ZK; for (let i = 0; i < N; i++) { const q = L[i], o = i * FL, B = q.b || q.a; b[o] = q.a[0]; b[o + 1] = q.a[1]; b[o + 2] = q.a[2] * K; b[o + 3] = q.k; b[o + 4] = B[0]; b[o + 5] = B[1]; b[o + 6] = B[2] * K; b[o + 7] = q.w; b[o + 8] = q.u; b[o + 9] = q.p; b[o + 10] = q.d; b[o + 11] = q.q; b[o + 12] = q.c[0]; b[o + 13] = q.c[1]; b[o + 14] = q.c[2]; b[o + 15] = q.i; }
        const p = R3D.use(GP.prog); if (p.u.uDay) gl.uniform1f(p.u.uDay, day); gl.bindVertexArray(GP.vao); gl.bindBuffer(gl.ARRAY_BUFFER, GP.vbo); gl.bufferSubData(gl.ARRAY_BUFFER, 0, b.subarray(0, N * FL)); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, N); st.marks += N;
      }
      gl.bindVertexArray(null); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.disable(gl.BLEND); gl.depthMask(true); st.frames++;
    },
    dispose(gl) { try { for (const k of ['vbo', 'gvbo']) if (GP[k]) gl.deleteBuffer(GP[k]); for (const k of ['vao', 'gvao']) if (GP[k]) gl.deleteVertexArray(GP[k]); } catch (e) { /* fine */ } GP.vbo = GP.vao = GP.gvbo = GP.gvao = GP.prog = GP.gprog = null; },
  };

  // ---------------------------------------------------------------- the classic view: the same marks, over the picture
  const three = () => { try { return !!(R3D && R3D.active()); } catch (e) { return false; } };
  const K = () => M(() => OFFICE221.kit);
  const rgba = (c, a) => 'rgba(' + c.map((v) => Math.round(clamp(v, 0, 1) * 255)).join(',') + ',' + clamp(a, 0, 1).toFixed(3) + ')';
  function flat(ctx) {
    const { I, Z } = gather(), kit = K(); if (!kit || (!I.length && !Z.length)) return; const V = (p) => kit.toView(p[0], p[1], p[2]);
    const seen = (p) => { try { return !(p.x >= 0 && p.x < VW && p.y >= 0 && p.y < VIEW_H && Engine.depthAt(p.x, p.y) < p.depth - 0.7); } catch (e) { return true; } }, px = (w, d) => w * 242 / Math.max(0.4, d);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, VW, VIEW_H); ctx.clip(); ctx.lineCap = 'round';
    for (const z of Z) {
      const s = z.i == null ? 1 : z.i, c = rgba(z.c, 1), ring = (r, cols) => { if (r > 0.05) kit.groundRing(ctx, z.x, z.y, r, s, cols); };
      if (z.shape === 'lane' || z.shape === 'fan') {
        const P = z.shape === 'lane' ? [[0.4, 0], [z.r, 0]] : Array.from({ length: 13 }, (_, i) => [z.r, (i / 6 - 1) * z.arc]); if (z.shape === 'fan') { P.unshift([0.1, 0]); P.push([0.1, 0]); }
        ctx.beginPath(); let on = false; for (const [r, a] of P) { const x = z.x + Math.cos((z.a || 0) + a) * r, y = z.y + Math.sin((z.a || 0) + a) * r, v = V([x, y, groundZ(x, y) + 0.01]); if (!v) { on = false; continue; } if (on) ctx.lineTo(v.x, v.y); else ctx.moveTo(v.x, v.y); on = true; }
        if (z.shape === 'fan') { ctx.fillStyle = 'rgba(8,6,5,' + (0.3 * s).toFixed(2) + ')'; ctx.fill(); } ctx.strokeStyle = 'rgba(10,8,6,.5)'; ctx.lineWidth = 2.6; ctx.stroke(); ctx.strokeStyle = c; ctx.globalAlpha = s; ctx.lineWidth = 0.9; ctx.stroke(); ctx.globalAlpha = 1;
      } else if (z.shape === 'song') { for (let i = 0; i < 3; i++) { const v = still() ? (i + 0.7) / 3 : (z.t * 0.42 + i / 3) % 1; ring(0.3 + (z.r - 0.3) * v, [['#0a0806', 2.4, 0.3 * (1 - v)], [c, 1, 0.8 * (1 - v)]]); } } else { ring(z.r, [['#0a0806', 3, 0.5], [c, 1, 0.75]]); if (z.r0) ring(z.r0, [['#0a0806', 3, 0.5], [c, 1, 0.75]]); if (z.shape === 'disc' && !still()) ring(z.r * (1 - z.u), [[c, 0.8, 0.6]]); }
    }
    ctx.globalCompositeOperation = 'lighter';
    for (const q of I) {
      const a = V(q.a); if (!a || !seen(a)) continue; const w = px(q.w, a.depth), A = clamp(q.i, 0, 1);
      if (q.k === 0) { const b = V(q.b); if (!b) continue; const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y); g.addColorStop(0, rgba(q.c, 0)); g.addColorStop(clamp(q.u, 0.05, 0.95), rgba(q.c, A)); g.addColorStop(1, rgba(q.c, A * 0.3)); ctx.strokeStyle = g; for (const [k, al] of [[1, 0.25], [0.3, 1]]) { ctx.globalAlpha = al; ctx.lineWidth = Math.max(0.5, w * k); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); } ctx.globalAlpha = 1; continue; }
      if (q.k === 1) { ctx.strokeStyle = rgba(q.c, A); ctx.lineWidth = Math.max(0.6, w * q.p * 1.4); ctx.beginPath(); ctx.arc(a.x, a.y, w * 0.77, 0, PI2); ctx.stroke(); continue; }
      const r = Math.max(0.6, w), g = ctx.createRadialGradient(a.x, a.y, 0, a.x, a.y, r); g.addColorStop(0, rgba(q.c, A)); g.addColorStop(0.35, rgba(q.c, A * 0.35)); g.addColorStop(1, rgba(q.c, 0)); ctx.fillStyle = g; ctx.fillRect(a.x - r, a.y - r, r * 2, r * 2);
    }
    ctx.restore();
  }

  // ---------------------------------------------------------------- off screen: a soft mark at that edge
  // which way a foe lies from where you look: 'ahead', 'left', 'right' or 'behind'
  function side(e) { const c = Engine.cam, a = normAng(Math.atan2(e.y - c.y, e.x - c.x) - c.dir), b = Math.abs(a); return { a, at: b < 0.5 ? 'ahead' : b > 2.3 ? 'behind' : a < 0 ? 'left' : 'right' }; }
  const sees = (e) => { try { return los(e.x, e.y, Engine.cam.x, Engine.cam.y); } catch (err) { return true; } };
  const view = () => { let v = null; try { v = PHONE131.full() ? PHONE131.vis() : null; } catch (e) { v = null; } return { x0: Math.max(0, v ? v.x0 : 0), x1: Math.min(VW, v ? v.x1 : VW), y0: Math.max(0, v ? v.y0 : 0), y1: Math.min(VIEW_H, v ? v.y1 : VIEW_H) }; };
  // [{ at, k: strength, dark }]: at most one for each edge, the strongest
  function edges() {
    const E = {}; if (typeof G === 'undefined' || !G.ents || !G.map || G.dead || G.state !== 'play') return []; const c = Engine.cam;
    for (const e of G.ents) {
      if (e.kind !== 'enemy' || e.dead || e.hidden) continue; const d = hyp(e.x - c.x, e.y - c.y); if (d > 9) continue; const t = tell(e); if (!t || (t.kind === 'light' && d > 3.5)) continue;
      const s = side(e); if (Math.abs(s.a) < 0.6 || !sees(e)) continue; const at = s.at === 'ahead' ? (s.a < 0 ? 'left' : 'right') : s.at, k = (t.kind === 'light' ? 0.55 : 1) * smooth(0, 0.3, t.u) * (0.7 + 0.3 * t.u) * clamp(1.25 - d / 12, 0.4, 1);
      if (!E[at] || E[at].k < k) E[at] = { at, k, dark: !!t.silent, c: COL[made(e, t)] || COL.cloth, u: t.u, seed: seedOf(e) };
    }
    return Object.values(E);
  }
  function drawEdges(ctx) {
    const L = edges(); if (!L.length) return; const v = view(), hc = (() => { try { return document.documentElement.classList.contains('ac-hc'); } catch (e) { return false; } })(); st.edges++;
    ctx.save(); ctx.beginPath(); ctx.rect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0); ctx.clip();
    for (const q of L) {
      const h = v.y1 - v.y0, w = v.x1 - v.x0, low = q.at === 'behind', x = low ? (v.x0 + v.x1) / 2 : q.at === 'left' ? v.x0 : v.x1, y = low ? v.y1 : v.y0 + h * 0.52, sx = low ? w * 0.32 : 26, sy = low ? 18 : h * 0.4;
      ctx.save(); ctx.translate(x, y); ctx.scale(sx, sy);
      // the dark first, so that it is seen against a bright field; then, for all but the silent, the light in it
      let g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); const dk = q.dark ? 0.85 : 0.42; g.addColorStop(0, 'rgba(6,5,8,' + (dk * q.k).toFixed(3) + ')'); g.addColorStop(0.55, 'rgba(6,5,8,' + (dk * 0.6 * q.k).toFixed(3) + ')'); g.addColorStop(1, 'rgba(6,5,8,0)'); ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2);
      ctx.scale(0.72, 0.86); g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); const al = (q.dark ? 0.24 : hc ? 1 : 0.9) * q.k; g.addColorStop(0, rgba(q.c, al)); g.addColorStop(0.28, rgba(q.c, al * 0.6)); g.addColorStop(0.6, rgba(q.c, al * 0.18)); g.addColorStop(1, rgba(q.c, 0)); ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2); ctx.restore();
      // a few strokes of a dry brush across it, so that it is paint and not a lamp
      ctx.lineCap = 'round'; for (let i = 0; i < 7; i++) { const r = h1(i + q.seed * 70) - 0.5, o = 1.2 + 6 * h1(i * 3.7 + q.seed * 40), l = (0.12 + 0.2 * h1(i * 1.9 + q.seed * 11)) * (1 - Math.abs(r)); ctx.strokeStyle = rgba(q.dark ? [0.7, 0.72, 0.78] : q.c, (q.dark ? 0.26 : 0.42) * q.k * (1 - Math.abs(r) * 1.4)); ctx.lineWidth = 0.35 + 0.8 * h1(i * 5.1 + q.seed * 9); ctx.beginPath(); if (low) { ctx.moveTo(x + r * sx * 1.5 - l * sx, y - o * 0.8); ctx.quadraticCurveTo(x + r * sx * 1.5, y - o * 0.8 - 1.2, x + r * sx * 1.5 + l * sx, y - o * 0.8); } else { const d = q.at === 'left' ? 1 : -1; ctx.moveTo(x + d * o, y + r * sy * 1.5 - l * sy); ctx.quadraticCurveTo(x + d * (o + 1.2), y + r * sy * 1.5, x + d * o, y + r * sy * 1.5 + l * sy); } ctx.stroke(); }
    }
    ctx.restore();
  }

  // ---------------------------------------------------------------- the sound of it
  // Each voice is a few takes drawn out over the warning: g the take's group, r its speed (from, to), lp what is let through (from, to; Hz),
  // hp, k how loud beside the same take at its own work, rev turned about (it swells, and stops), n so many small ones, at: which share of it it begins at
  const VOICE = {
    cloth: [{ g: 'step.grass', r: [0.5, 0.62], lp: [900, 2600], k: 3, rev: 1 }, { g: 'creak.wood', r: [0.6, 0.72], lp: [700, 1300], k: 0.8, at: 0.25 }],
    wool: [{ g: 'step.grass', r: [0.36, 0.46], lp: [500, 1500], k: 2.6, rev: 1, n: 2 }, { g: 'foley.timber_groan', r: [0.5, 0.56], lp: [300, 600], k: 0.8 }],
    iron: [{ g: 'foley.whet', r: [0.66, 0.92], lp: [2200, 7000], hp: 500, k: 0.6, rev: 1 }, { g: 'hit.blunt_metal', r: [0.5, 0.56], lp: [900, 2400], k: 0.4, rev: 1 }],
    chain: [{ g: 'foley.chain_creak', r: [0.85, 1.15], lp: [2400, 6500], k: 1.5 }, { g: 'foley.chain_snap', r: [0.7, 0.8], lp: [1500, 4200], k: 0.6, rev: 1 }],
    steam: [{ g: 'foley.quench', r: [0.75, 1.05], lp: [1400, 7500], hp: 300, k: 0.7, rev: 1 }, { g: 'foley.bellows', r: [0.6, 0.7], lp: [900, 1800], k: 1.0 }],
    glass: [{ g: 'foley.bellows', r: [0.8, 1.15], lp: [900, 4200], k: 1.2 }, { g: 'shatter.glass', r: [0.6, 0.74], lp: [5200, 9000], hp: 1500, k: 0.3, rev: 1 }],
    voice: [{ g: 'foley.gull', r: [0.38, 0.62], lp: [900, 2000], hp: 220, k: 4 }, { g: 'creak.wood', r: [0.75, 1.1], lp: [1200, 2200], k: 0.6, at: 0.3 }],
    stone: [{ g: 'foley.timber_groan', r: [0.42, 0.5], lp: [420, 900], k: 1.5 }, { g: 'step.stone', r: [0.34, 0.42], lp: [900, 2200], k: 1.7, n: 3 }],
    wood: [{ g: 'foley.timber_tick', r: [1.0, 1.3], lp: [2400, 5200], k: 1.2, n: 3 }, { g: 'creak.wood', r: [1.0, 1.2], lp: [2600, 5200], k: 0.7 }],
    rope: [{ g: 'foley.line', r: [0.6, 0.85], lp: [1800, 5200], k: 1.0, rev: 1 }, { g: 'creak.wood', r: [0.9, 1.25], lp: [1500, 3200], k: 0.8 }],
    wings: [{ g: 'swing.light', r: [1.5, 1.8], lp: [3500, 6000], hp: 900, k: 0.6, n: 6 }],
    claw: [{ g: 'foley.timber_tick', r: [1.5, 1.9], lp: [3800, 6500], hp: 700, k: 1.1, n: 5 }, { g: 'foley.gull', r: [0.5, 0.7], lp: [900, 1700], hp: 250, k: 2.2, at: 0.35 }],
    mud: [{ g: 'foley.brew', r: [0.6, 0.72], lp: [600, 1400], k: 1.1 }, { g: 'foley.splash', r: [0.5, 0.6], lp: [700, 1800], k: 0.7, rev: 1 }],
    hush: [{ g: 'foley.bellows', r: [0.5, 0.36], lp: [1500, 160], k: 1.4 }],
  };
  // and under a blow no guard stops, a low roll in the ground
  const ROLL = { g: 'thunder.clap', r: [0.34, 0.4], lp: [150, 320], k: 2.4 };
  const ROPEHUM = [{ g: 'swing.light', r: [0.7, 0.95], lp: [1400, 3200], k: 0.8, n: 4 }, { g: 'creak.wood', r: [0.9, 1.1], lp: [1500, 2600], k: 0.5 }];
  function recipe(mat, t) {
    if (mat === 'none') return []; const R = t.key === 'marine.whirl' ? ROPEHUM : VOICE[mat] || VOICE.cloth;
    return t.kind === 'light' ? R.slice(0, 1) : t.kind === 'unguarded' ? R.concat(ROLL) : R;
  }
  const takesOf = (g) => { const [a, b] = g.split('.'); try { return a === 'foley' ? FOLEY209_CLIPS[b] || [] : (SOUND207_CLIPS[a] || {})[b] || []; } catch (e) { return []; } };
  const levelOf = (g) => { const [a, b] = g.split('.'); try { return a === 'foley' ? FOLEY209.GAIN[b] || 0.3 : SOUND207.GAIN[a + '|' + b] || 0.3; } catch (e) { return 0.3; } };
  const bufs = new Map(), back = new Map(), asked = new Set(); let live = 0, dec = null; const LIVE = 9;
  function want(path) {
    if (bufs.has(path) || asked.has(path) || typeof fetch !== 'function') return; asked.add(path);
    (async () => {
      try {
        if (!dec) { try { dec = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 24000); } catch (e) { dec = Audio_.ctx; } }
        const r = await fetch(path); if (!r.ok) throw new Error(r.status); const ab = await r.arrayBuffer(); bufs.set(path, await new Promise((res, rej) => { const p = dec.decodeAudioData(ab, res, rej); if (p && p.catch) p.catch(rej); }));
      } catch (e) { setTimeout(() => asked.delete(path), 15000); }
    })();
  }
  // a take turned about, its tail cut at the last sound, so that it swells up to the blow and is not there
  function turned(path) {
    let b = back.get(path); if (b) return b; const s = bufs.get(path), d = s.getChannelData(0); let n = d.length; while (n > 64 && Math.abs(d[n - 1]) < 0.002) n--;
    b = new AudioBuffer({ length: n, numberOfChannels: 1, sampleRate: s.sampleRate }); const o = b.getChannelData(0); for (let i = 0; i < n; i++) o[i] = d[n - 1 - i]; back.set(path, b); return b;
  }
  // which takes a foe's warnings use: fetched when he is first after you, a few at a time
  function warm(mat, whirl) { for (const l of (whirl ? ROPEHUM : VOICE[mat] || []).concat(ROLL)) { const L = takesOf(l.g); for (let i = 0; i < Math.min(2, L.length); i++) want(L[i]); } }
  // nothing is heard here: a Hushwarden's ring, the Deacon's bell, a quiet of your own making. A Quiet's own air is its own sound, and swallows the rest
  function deaf(e) {
    const c = Engine.cam; try { if (OFFICE221.hushed(c.x, c.y)) return true; } catch (err) { /* none */ } try { if (QUIET224.belled() || QUIET224.hushed(c.x, c.y)) return true; } catch (err) { /* none */ }
    try { if (!e.def.quiet && QUIET226.silent && QUIET226.silent(c.x, c.y)) return true; } catch (err) { /* none */ } return false;
  }
  let turn = 0;                                                     // which take comes next: counted, never thrown
  // played over `left` seconds, from where he stands. Answers how many layers sounded
  function sound(e, t, mat) {
    const R = recipe(mat, t); if (!R.length || typeof Audio_ === 'undefined' || !Audio_.ctx || !Audio_.sfxBus || Audio_.muted) return 0; const ctx = Audio_.ctx, now = ctx.currentTime, left = clamp(t.left - 0.05, 0.12, 2.6); let n = 0;
    let gain = 1, pan = 0, cut = 18000; const c = Engine.cam, pos = !(typeof SPATIAL !== 'undefined' && SPATIAL.settings && SPATIAL.settings.positional === false);
    if (pos && typeof SPATIAL !== 'undefined' && SPATIAL.mix) { let walls = 0; try { walls = SPATIAL.wallsBetween(G.map, c.x, c.y, e.x, e.y); } catch (err) { walls = 0; } const m = SPATIAL.mix({ x: c.x, y: c.y, dir: c.dir }, e, walls); gain = m.gain; pan = m.pan; cut = m.cutoff; if (side(e).at === 'behind') cut = Math.min(cut, 5200); }
    for (const l of R) {
      const L = takesOf(l.g).slice(0, 2).filter((p) => bufs.has(p)); if (!L.length || live >= LIVE) continue; const p = L[turn++ % L.length], b = l.rev ? turned(p) : bufs.get(p), many = l.n || 1, k = levelOf(l.g) * l.k * gain * (t.kind === 'light' ? 0.6 : 1);
      for (let i = 0; i < many; i++) {
        const u0 = many > 1 ? i / many : l.at || 0, at = now + u0 * left, len = many > 1 ? left / many * 0.95 : left * (1 - u0), r0 = l.r[0] + (l.r[1] - l.r[0]) * (many > 1 ? u0 : 0), dur = b.duration / ((l.r[0] + l.r[1]) / 2), src = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
        // turned about it must END with the warning; the rest are held, and let go, just before it
        const wait = l.rev && dur < len ? len - dur : 0, over = l.rev && dur > len ? (dur - len) * r0 : 0, end = at + (l.rev ? len : Math.min(len, dur));
        src.buffer = b; src.playbackRate.setValueAtTime(r0, at); src.playbackRate.linearRampToValueAtTime(many > 1 ? r0 * 1.04 : l.r[1], Math.max(at + 0.02, end)); if (!l.rev && !l.n && dur < len * 0.8) { src.loop = true; src.loopStart = b.duration * 0.3; src.loopEnd = b.duration * 0.8; }
        const e1 = src.loop ? at + len : end; f.type = 'lowpass'; f.frequency.setValueAtTime(Math.min(cut, l.lp[0]), at); f.frequency.exponentialRampToValueAtTime(Math.min(cut, l.lp[1]), Math.max(at + 0.02, e1));
        const rise = many > 1 ? 0.55 + 0.45 * (u0 + 1 / many) : 1; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, k * rise * (many > 1 || t.kind === 'light' ? 1 : 0.4)), at + Math.min(0.08, len * 0.25)); if (many === 1) g.gain.linearRampToValueAtTime(Math.max(0.0002, k), Math.max(at + 0.1, e1 - 0.07)); g.gain.setTargetAtTime(0.0001, e1 - 0.05, 0.014);
        src.connect(f); let tail = f; if (l.hp) { const h = ctx.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = l.hp; tail.connect(h); tail = h; } if (ctx.createStereoPanner) { const q = ctx.createStereoPanner(); q.pan.value = pan; tail.connect(q); tail = q; } tail.connect(g); g.connect(Audio_.sfxBus);
        live++; src.onended = () => { live = Math.max(0, live - 1); try { g.disconnect(); } catch (err) { /* gone */ } }; src.start(at + wait, Math.min(over, Math.max(0, b.duration - 0.05))); src.stop(e1 + 0.08); playing.push([e, t.id, src, g, e1]);
      }
      n++;
    }
    if (n) st.sounds++; return n;
  }
  // a wind-up that is broken off stops being heard
  const playing = [];
  function cutOff(e, id) { if (!playing.length) return; const now = Audio_.ctx ? Audio_.ctx.currentTime : 0; for (let i = playing.length - 1; i >= 0; i--) { const [q, k, src, g, end] = playing[i]; if (end + 0.1 < now) { playing.splice(i, 1); continue; } if (q === e && (id == null || k === id)) { playing.splice(i, 1); try { g.gain.cancelScheduledValues(now); g.gain.setTargetAtTime(0.0001, now, 0.02); src.stop(now + 0.12); } catch (err) { /* over */ } } } }

  // ---------------------------------------------------------------- once a frame, on each page: which warnings have just begun
  const was = new Map();                                            // foe -> { id, said }
  const said = [];                                                  // the last captions, for the tests and nobody else
  function begins(e, t, d) {
    const quiet = t.silent, no = quiet || deaf(e), mat = made(e, t); if (no) st.hushed++;
    let n = 0; if (!no && !t.mute && !(t.q && t.q.sung)) n = sound(e, t, mat); if (t.mute) return;
    if (d > 9 && t.kind === 'light') return; const s = side(e).at, w = words(e, t, !no); if (!w) return; const text = '[' + w + (TX.side[s] || '') + ']';
    said.push({ text, key: t.key, mat, layers: n, at: s }); if (said.length > 40) said.shift(); if (typeof ACCESS === 'object' && ACCESS.captionWords && ACCESS.captionWords(text, t.kind === 'light' ? 2600 : 3200)) st.captions++;
  }
  function tick() {
    if (typeof G === 'undefined' || !G.ents || !G.map) return; if (G.state !== 'play' || G.dead) { if (was.size && (G.state === 'title' || G.dead)) { for (const e of was.keys()) cutOff(e); was.clear(); } return; }
    const c = Engine.cam; let lights = 0; const now = new Set();
    for (const e of G.ents) {
      if (e.kind !== 'enemy' || e.dead || e.hidden || !e.def) continue; const d = hyp(e.x - c.x, e.y - c.y); if (d > NEAR) continue;
      if (e.state === 'chase' && !warmed.has(e.sprite) && Audio_.ctx) { warmed.add(e.sprite); warm(made(e), e.sprite === 'marine'); }
      const t = tell(e); if (!t) continue; now.add(e); const q = was.get(e); if (q && q.id === t.id) continue; if (q) cutOff(e, q.id);
      was.set(e, { id: t.id }); if (t.u > 0.75) continue;           // (first seen too late to be a warning: a door opened on it)
      if (t.kind === 'light' && ++lights > 2) continue; begins(e, t, d);
    }
    for (const e of G.ents) if (e.kind === 'enemy') { const o = !e.dead && !e.hidden && isOpen(e); if (!o) lies.delete(e); else if (!lies.has(e)) { lies.add(e); if (hyp(e.x - c.x, e.y - c.y) < 7 && typeof ACCESS === 'object' && ACCESS.captionWords) ACCESS.captionWords('[' + TX.open + (TX.side[side(e).at] || '') + ']'); } }
    for (const e of Array.from(was.keys())) if (!now.has(e)) { const q = was.get(e); if (e.dead || e.stun > 0 || e.state !== 'chase') cutOff(e, q.id); was.delete(e); }
  }
  const warmed = new Set(), lies = new Set();                       // (lies: the foes that stand open now)

  // ---------------------------------------------------------------- wired
  function wire() {
    if (typeof R3D !== 'undefined' && R3D.addPass) { try { R3D.addPass(pass); } catch (e) { warnOnce('pass', e); } }
    if (typeof animFrame === 'function') { const _af = animFrame; animFrame = function () { const r = _af.apply(this, arguments); try { tick(); } catch (e) { warnOnce('tick', e); } return r; }; }   // (js/anim.js: everyone has moved and been posed, and is about to be drawn)
    if (typeof drawHUD === 'function') {
      const _dh = drawHUD; drawHUD = function () {
        try { if (typeof Engine !== 'undefined' && Engine.ctx && G.map && G.state !== 'title') { if (!three() && !G.dead) flat(Engine.ctx); drawEdges(Engine.ctx); } } catch (e) { warnOnce('drawn over the view', e); } return _dh.apply(this, arguments);
      };
    }
    for (const k of ['loadMap', 'restoreGame']) { const _f = k === 'loadMap' ? loadMap : restoreGame, w = function () { for (const e of was.keys()) cutOff(e); was.clear(); lies.clear(); return _f.apply(this, arguments); }; if (k === 'loadMap') loadMap = w; else restoreGame = w; }
  }
  const api = {
    LEAST, KINDS, TX, PLAIN, NOBLOW, MADE, VOICE, tell, answers, family, made, words, edge, zone, lineOf, side, edges, gather, recipe, tick, deaf, said, was,
    get ACTS() { return ACTS(); }, stats: () => Object.assign({ decoded: bufs.size, live }, st), warm, ready: (g) => takesOf(g).some((p) => bufs.has(p)), pass,
  };
  try { if (typeof window !== 'undefined' && typeof enemyUpdate === 'function') wire(); } catch (e) { warnOnce('wiring', e); }
  return api;
})();
if (typeof window !== 'undefined') window.TELLS230 = TELLS230;
if (typeof module !== 'undefined' && module.exports) module.exports = TELLS230;
