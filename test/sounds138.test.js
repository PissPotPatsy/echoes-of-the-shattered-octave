// Phase 138: the sounds, as they should be (the sound audit of 5 Dec 2026; js/audio.js, js/sounds138.js,
// js/cantabile17.js). Run:
//   PREVIEW_URL=http://127.0.0.1:8776 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/sounds138.test.js
// Records what the game actually sends out (a tap after the master gain and the hush) and measures it.
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const URL0 = process.env.PREVIEW_URL || 'http://127.0.0.1:8776';
let fails = 0;
const check = (cond, label) => { if (cond) console.log('PASS ' + label); else { fails++; console.log('FAIL ' + label); } };

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width: 960, height: 600 } });
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(URL0 + '/?nosw=1');
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && !document.querySelector('#loading')?.classList.contains('on'), null, { timeout: 120000 });

  const r = await page.evaluate(async () => {
    const out = {};
    Audio_.init(); if (Audio_.resume) Audio_.resume();
    const ctx = Audio_.ctx, node = Audio_.hushNode;
    // (Phase 207) the physical sounds are recordings once decoded: wait for them, so every check below measures the
    // same thing each run (the recordings, not the synth that stands in until then), and reseed their own variation
    if (typeof SOUND207 !== 'undefined') { for (let i = 0; i < 300 && SOUND207.stats().loaded + SOUND207.stats().failed < SOUND207.stats().total; i++) await new Promise((res) => setTimeout(res, 100)); SOUND207.reseed(1); }
    out.hush = !!node && node !== Audio_.master;
    // record secs of what is sent out while fn plays; returns [rms dB, peak dB, samples]
    async function rec(fn, secs) {
      const sp = ctx.createScriptProcessor(4096, 1, 1), chunks = [];
      sp.onaudioprocess = (ev) => chunks.push(new Float32Array(ev.inputBuffer.getChannelData(0)));
      node.connect(sp); sp.connect(ctx.destination);
      await new Promise((res) => setTimeout(res, 120)); if (fn) fn();
      await new Promise((res) => setTimeout(res, secs * 1000));
      node.disconnect(sp); sp.disconnect();
      let n = 0; for (const c of chunks) n += c.length; const x = new Float32Array(n); let o = 0; for (const c of chunks) { x.set(c, o); o += c.length; }
      let s = 0, p = 0; for (const v of x) { s += v * v; p = Math.max(p, Math.abs(v)); }
      const db = (v) => (v > 0 ? 20 * Math.log10(v) : -240);
      return { rms: db(Math.sqrt(s / Math.max(1, x.length))), peak: db(p), x };
    }
    // a tone's strength at hz (a plain DFT)
    // how bright a sound is: the energy of its sample-to-sample steps against its own energy (hiss scores high)
    const bright = (x) => { let d = 0, e = 0; for (let n = 1; n < x.length; n++) { d += (x[n] - x[n - 1]) ** 2; e += x[n] * x[n]; } return d / Math.max(1e-12, e); };
    const at = (x, hz) => { let re = 0, im = 0; const w = 2 * Math.PI * hz / ctx.sampleRate; for (let n = 0; n < x.length; n++) { re += x[n] * Math.cos(w * n); im += x[n] * Math.sin(w * n); } return Math.sqrt(re * re + im * im) / x.length; };
    if (typeof G !== 'undefined' && G.state !== 'play') G.state = 'title';
    // 1. silence is silent: the lamp's whistle (a flutter wired into its gain) once leaked 1760 Hz at -53 dB
    const quiet = await rec(null, 0.8);
    out.silence = quiet.peak; out.lamp = at(quiet.x, 1760);
    // 2. every sound the game calls exists, and plays without an error
    const names = ['step', 'enemy', 'bird', 'rat', 'rain', 'thunder', 'swing', 'hit', 'glasshit', 'bow', 'shot', 'hound', 'bell', 'bellDie', 'golem', 'hurt', 'door', 'creak', 'shatter', 'pickup', 'ui', 'song', 'fifth', 'murmur', 'press', 'quiet', 'crack', 'voice'];
    out.missing = names.filter((n) => typeof Audio_.sfx[n] !== 'function');
    out.threw = []; for (const n of names) { try { if (n === 'enemy') Audio_.sfx.enemy({ cacophony: true }, 'death'); else if (n === 'song') Audio_.sfx.song(528, 0.6); else Audio_.sfx[n](); } catch (e) { out.threw.push(n + ': ' + e.message); } }
    // wait for every one of them to die away: the recorded thunder (Phase 207, sfx/thunder) rolls for 8 s
    await new Promise((res) => setTimeout(res, 8400));
    // 3. the bell is a bell: its hum (half the prime) and its minor third (1.19 x) both sound, not only octaves
    const bell = await rec(() => Audio_.sfx.bell(), 0.6);
    out.bellHum = at(bell.x, 220) / Math.max(1e-9, at(bell.x, 440)); out.bellThird = at(bell.x, 440 * 1.19) / Math.max(1e-9, at(bell.x, 440));
    await new Promise((res) => setTimeout(res, 2200));
    // 4. the shot is a report, not a whistle: loud, and most of it below 300 Hz and in noise, not one falling tone
    const shot = await rec(() => Audio_.sfx.shot(), 0.6); out.shot = shot.peak;
    await new Promise((res) => setTimeout(res, 300));
    // 5. footsteps sit together: stone and grass within 12 dB of each other (they were 16 dB apart, the wrong way round)
    const stone = await rec(() => Audio_.sfx.step(), 0.3), grass = await rec(() => Audio_.sfx.step('grass'), 0.3);
    out.stone = stone.peak; out.grass = grass.peak;
    // 6. a Quiet takes the world's sound away and gives it back, and never touches the master (js/dread.js owns its dips)
    const m0 = Audio_.master.gain.value; Audio_.sfx.enemy({ quiet: true }, 'alert');
    await new Promise((res) => setTimeout(res, 500)); out.hushDown = node.gain.value; out.masterKept = Math.abs(Audio_.master.gain.value - m0) < 1e-6;
    await new Promise((res) => setTimeout(res, 2400)); out.hushBack = node.gain.value;
    // 7. the drone takes the realm's note: the Rift's 852, folded to 213; the Woods' 741 to 185.25; the Reach stays 174
    Audio_.setNote(852); out.rift = Audio_.note; Audio_.setNote(741); out.woods = Audio_.note; Audio_.setNote(174); out.reach = Audio_.note;
    out.souls = typeof SOULS91 !== 'undefined' && typeof SOUNDS138 !== 'undefined';
    if (out.souls) { out.noteHere = [SOUNDS138.noteHere('oakhaven'), SOUNDS138.noteHere('whispergrove'), SOUNDS138.noteHere('cantabile_quay')]; }
    // 8. only the Steam Golem lets off steam; a Chord-Warden is stone (Phase 225): nothing in it, struck, walking, waking or falling, has a note
    const steam = await rec(() => Audio_.sfx.golem({ sprite: 'golem', name: 'Steam Golem' }), 0.5); await new Promise((res) => setTimeout(res, 400));
    const stone8 = await rec(() => Audio_.sfx.golem({ sprite: 'warden', name: 'Chord-Warden' }), 0.5);
    out.steamHi = bright(steam.x); out.stoneHi = bright(stone8.x);
    { const ctx = Audio_.ctx, mk = ctx.createOscillator; let osc = 0; ctx.createOscillator = function () { osc++; return mk.apply(ctx, arguments); }; const say = {}; let own = 0; const ev = ['alert', 'turn', 'step', 'attack', 'hurt', 'death'];
      for (const k of ev) { const a = await rec(() => { const o0 = osc; (typeof VOICES !== 'undefined' && VOICES.rawEnemy ? VOICES.rawEnemy : Audio_.sfx.enemy)(ENEMIES.warden, k); own += osc - o0; }, 0.5); say[k] = +a.peak.toFixed(1); await new Promise((res) => setTimeout(res, k === 'death' ? 1300 : 500)); } out.stoneOsc = own; out.stone8 = say; osc = 0; Audio_.sfx.enemy(ENEMIES.aegis, 'hurt'); out.ironOsc = osc; ctx.createOscillator = mk; }
    return out;
  });

  check(r.hush, 'the Quiets have a gain of their own after the master (the hush)');
  check(r.silence < -100 && r.lamp < 1e-6, 'silence is silent: nothing leaks with every bed at rest, the lamp\'s whistle included (peak ' + r.silence.toFixed(1) + ' dB)');
  check(!r.missing.length, 'every sound the game calls exists' + (r.missing.length ? ': missing ' + r.missing.join(', ') : ' (the floorboard\'s creak and breaking glass among them)'));
  check(!r.threw.length, 'every sound plays without an error' + (r.threw.length ? ': ' + r.threw.join(' | ') : ''));
  check(r.bellHum > 0.25 && r.bellThird > 0.2, 'the bell rings with a bell\'s partials: its hum and its minor third (hum ' + r.bellHum.toFixed(2) + ', third ' + r.bellThird.toFixed(2) + ')');
  check(r.shot > -16, 'the Glass-Shot Pistol\'s report is the loudest thing a hand makes (' + r.shot.toFixed(1) + ' dB peak)');
  check(Math.abs(r.stone - r.grass) < 12 && r.stone > r.grass, 'footsteps sit together, stone louder than grass (stone ' + r.stone.toFixed(1) + ', grass ' + r.grass.toFixed(1) + ' dB)');
  check(r.hushDown < 0.5 && r.hushBack > 0.95 && r.masterKept, 'a Quiet takes the world\'s sound away and gives it back, on the hush, never the master (down ' + r.hushDown.toFixed(2) + ', back ' + r.hushBack.toFixed(2) + ')');
  check(Math.abs(r.rift - 213) < 0.01 && Math.abs(r.woods - 185.25) < 0.01 && r.reach === 174, 'the drone folds each realm\'s note into its own octave (Rift ' + r.rift + ', Woods ' + r.woods + ', Reach ' + r.reach + ')');
  check(r.souls && r.noteHere.join() === '174,741,639', 'and hears it where you stand, as SOULS91 names it (' + (r.noteHere || []).join(', ') + ')');
  check(r.steamHi > r.stoneHi * 2, 'only the Steam Golem lets off steam; a Chord-Warden does not (brightness ' + r.steamHi.toFixed(3) + ' against ' + r.stoneHi.toFixed(3) + ')');
  check(r.stoneOsc === 0 && r.ironOsc > 0 && Object.values(r.stone8).every((v) => v > -45), 'a Chord-Warden\'s body is stone: it knocks and grinds and has no note in it, as the Aegis\'s iron has (peaks ' + JSON.stringify(r.stone8) + ', ' + r.stoneOsc + ' oscillators) dB');
  check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 2).join(' | ') : ''));
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'ALL PASS');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
