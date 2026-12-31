/* sand.js: cover art for the five books.
   Each book is a metal plate; sand on it gathers into a Chladni figure (the still
   lines of a vibrating plate) and settles from haze to crisp as the book is read.
   Sand.draw(canvas, {book, progress, ink, plate, focus:[x,y], animate})
   Sand.stop(canvas)                                                              */
(function () {
  'use strict';

  // ---- The five figures -------------------------------------------------------
  // Square plates sum terms [n, m, sign, weight] of cos(nx)cos(my) + sign*cos(mx)cos(ny).
  // Round plates sum terms [n, k, weight] of J_n(k r) cos(n angle).
  var FIGURES = {
    1: { square: [[3, 5, 1, 1]], tilt: 0.42, width: 0.0070, haze: 1 },                      // ring and cross
    2: { square: [[3, 5, -1, 1]], tilt: -0.22, width: 0.0062, haze: 1 },                  // eight-rayed star
    3: { round: [[6, 17.5, 1], [0, 14.93, 0.45]], tilt: 0.12, width: 0.0052, haze: 0.72 },   // six-armed snowflake
    4: { square: [[4, 8, 1, 1], [2, 10, 1, 0.5]], tilt: 0.40, width: 0.0044, haze: 0.8 },   // ring of rings
    5: { round: [[8, 28, 1], [16, 34, 0.9], [0, 26, 0.35]], tilt: 0.2, width: 0.0034, haze: 0.42 } // rosette
  };
  var GRID = 300;          // samples across the plate when tracing its still lines
  var REACH = 1.3;         // square plates run on this far past their nominal edge
  var MAX_GRAINS = 150000;
  var ANIMATION_MS = 1400;

  function random(seed) {  // mulberry32: small, quick, repeatable
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function floats(n) { return new Float32Array(n); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  function bessel(n, x) {  // J_n(x) by its integral form
    var sum = 0;
    for (var a = Math.PI / 96; a < Math.PI; a += Math.PI / 48) sum += Math.cos(n * a - x * Math.sin(a));
    return sum / 48;
  }

  // Height of the vibration over a GRID x GRID sheet covering [-REACH/2, REACH/2].
  function vibration(fig) {
    var f = floats(GRID * GRID), i, j;
    var at = function (i) { return (i / (GRID - 1) - 0.5) * REACH; };
    if (fig.square) {
      fig.square.forEach(function (term) {
        var wave = function (n) { return floats(GRID).map(function (_, i) { return Math.cos(n * Math.PI * (at(i) + 0.5)); }); };
        var a = wave(term[0]), b = wave(term[1]);
        for (j = 0; j < GRID; j++) for (i = 0; i < GRID; i++)
          f[j * GRID + i] += term[3] * (a[i] * b[j] + term[2] * b[i] * a[j]);
      });
    } else {
      var tables = fig.round.map(function (term) {
        return floats(514).map(function (_, i) { return bessel(term[0], term[1] * i / 512); });
      });
      for (j = 0; j < GRID; j++) for (i = 0; i < GRID; i++) {
        var x = at(i) * 2, y = at(j) * 2, r = Math.sqrt(x * x + y * y);
        if (r > 1) continue;
        var angle = Math.atan2(y, x), q = r * 512, k = q | 0;
        for (var n = 0; n < tables.length; n++) {
          var radial = tables[n][k] + (tables[n][k + 1] - tables[n][k]) * (q - k);
          f[j * GRID + i] += fig.round[n][2] * radial * Math.cos(fig.round[n][0] * angle);
        }
      }
    }
    return f;
  }

  // One shared table of chance for all books: each grain's way back into the haze (hx, hy),
  // its place across the line (off) and its own lightness (tone).
  var CHANCE = 32768, chance = null;
  function rollChance() {
    var rnd = random(1905), c = chance = { hx: floats(CHANCE), hy: floats(CHANCE), off: floats(CHANCE), tone: floats(CHANCE) };
    for (var g = 0; g < CHANCE; g++) {
      var turn = rnd() * 6.2832, far = rnd();
      far = 0.012 + 0.085 * far * far;
      c.hx[g] = Math.cos(turn) * far; c.hy[g] = Math.sin(turn) * far;
      c.off[g] = rnd() + rnd() + rnd() - 1.5; c.tone[g] = rnd();
    }
  }

  // ---- Settled grains, worked out once per book and kept -----------------------
  var books = {};
  function openBook(book) {
    var fig = FIGURES[book], f = vibration(fig), cells = [], steep = 0, i, j, p;
    for (j = 1; j < GRID - 2; j++) for (i = 1; i < GRID - 2; i++) {
      p = j * GRID + i;                                            // keep squares a still line crosses
      var s = (f[p] > 0) + (f[p + 1] > 0) + (f[p + GRID] > 0) + (f[p + GRID + 1] > 0);
      if (s === 0 || s === 4) continue;
      if (fig.round && Math.hypot(i - GRID / 2, j - GRID / 2) > GRID / 2 / REACH - 2) continue;
      cells.push(p);
      steep += slope(p);
    }
    function slope(p) { return Math.hypot(f[p + 1] - f[p], f[p + GRID] - f[p]); }
    steep /= cells.length;
    cells.slice().forEach(function (p) {                           // more sand where lines swell
      for (var extra = clamp(steep / (slope(p) + 1e-6), 0, 3) - 1.3; extra > 0; extra--) cells.push(p);
    });
    if (!chance) rollChance();
    return {
      fig: fig, f: f, cells: cells, steep: steep, rnd: random(book * 7919), made: 0, count: 0,
      x: floats(MAX_GRAINS), y: floats(MAX_GRAINS), nx: floats(MAX_GRAINS), ny: floats(MAX_GRAINS) // on the line, and across it
    };
  }
  function grainsFor(book, perCell) {
    var b = books[book] || (books[book] = openBook(book));
    var rnd = b.rnd, F = b.f, cells = b.cells, unit = REACH / (GRID - 1), width = b.fig.width;
    b.count = Math.min(MAX_GRAINS, Math.round(cells.length * perCell));
    for (var g = b.made; g < b.count; g++) {
      var p = cells[(rnd() * cells.length) | 0], u = rnd(), v = rnd();
      var f00 = F[p], f10 = F[p + 1], f01 = F[p + GRID], f11 = F[p + GRID + 1];
      var gx = (f10 - f00) * (1 - v) + (f11 - f01) * v, gy = (f01 - f00) * (1 - u) + (f11 - f10) * u;
      var here = (f00 * (1 - u) + f10 * u) * (1 - v) + (f01 * (1 - u) + f11 * u) * v;
      var len = Math.sqrt(gx * gx + gy * gy) + 1e-6, step = clamp(here / len, -1, 1);
      gx /= len; gy /= len;
      b.x[g] = (p % GRID + u - step * gx) * unit - REACH / 2;
      b.y[g] = ((p / GRID | 0) + v - step * gy) * unit - REACH / 2;
      // Sand rests wherever the plate barely moves, so lines swell where the slope is
      // gentle: at crossings and bends. That is what makes the heaps.
      var swell = clamp(b.steep / len, 0.6, 2.6) * width * chance.off[g & (CHANCE - 1)];
      b.nx[g] = swell * gx; b.ny[g] = swell * gy;
    }
    b.made = Math.max(b.made, b.count);
    return b;
  }

  // ---- Colour -------------------------------------------------------------------
  function rgb(hex) {
    var n = parseInt(String(hex).slice(1), 16);
    return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  function mix(a, b, t) { return a.map(function (v, i) { return v + (b[i] - v) * t; }); }
  function luma(c) { return 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; }

  // 256 steps from a grain in shade, through the ink colour, to one catching the light.
  function sandRamp(ink, plate, pale) {
    var ramp = floats(768), black = [0, 0, 0];
    var lo = pale ? mix(ink, black, 0.45) : mix(mix(plate, black, 0.45), ink, 0.34);
    var hi = mix(ink, [255, 255, 255], pale ? 0.62 : 0.75);
    for (var i = 0; i < 256; i++) ramp.set(i < 153 ? mix(lo, ink, i / 153) : mix(ink, hi, (i - 153) / 102), i * 3);
    return ramp;
  }

  // The bare plate: turned metal, with a soft two-way sheen and fine lathe rings.
  function paintPlate(W, H, cx, cy, size, plate, pale) {
    var out = new Uint8ClampedArray(W * H * 4), rnd = random(4242), i;
    var reach = Math.ceil(Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy))) + 2;
    var rings = floats(reach), slow = 0;
    for (i = 0; i < reach; i++) { slow += (rnd() - 0.5 - slow) * 0.25; rings[i] = slow * 0.05 + (rnd() - 0.5) * 0.028; }
    var grit = floats(4096);
    for (i = 0; i < 4096; i++) grit[i] = (rnd() - 0.5) * 0.014;
    var glow = pale ? 0.09 : 0.16, fall = 1 / (size * size * 0.55), o = 0;
    for (var y = 0; y < H; y++) {
      var dy = y - cy, edge = (y / H - 0.5) * -0.05, seed = (y * 1571) & 4095;
      for (var x = 0; x < W; x++, o += 4) {
        var dx = x - cx, rr = dx * dx + dy * dy + 1;
        var near = 1 / (1 + rr * fall);
        var sheen = (0.5 * (dx * dx - dy * dy) - 1.7 * dx * dy) / (rr + size * 4);
        var m = 1 + edge - glow * 0.3 + near * (glow + 0.11 * sheen) + rings[Math.sqrt(rr) | 0] * (0.35 + near) +
          grit[(seed + x * 7) & 4095];
        out[o] = plate[0] * m; out[o + 1] = plate[1] * m; out[o + 2] = plate[2] * m; out[o + 3] = 255;
      }
    }
    return out;
  }

  // ---- One picture ----------------------------------------------------------------
  function prepare(canvas, opt) {
    var w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return null;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = Math.round(w * dpr), H = Math.round(h * dpr);
    var book = FIGURES[opt.book] ? opt.book : 1, focus = opt.focus || [0.76, 0.5];
    var ink = rgb(opt.ink || '#e9dfc0'), plate = rgb(opt.plate || '#1f4a3d'), pale = luma(plate) > luma(ink);
    var size = Math.max(1.35 * Math.min(h, 1.1 * w), Math.min(0.62 * w, 7 * h)) * dpr * (FIGURES[book].round ? 1.12 : 1);
    var key = [W, H, focus, opt.plate, opt.ink, size].join();
    var s = canvas._sand;
    if (!s || s.key !== key || canvas.width !== W || canvas.height !== H) {
      s = canvas._sand = {
        key: key, W: W, H: H, dpr: dpr, size: size, cx: focus[0] * W, cy: focus[1] * H,
        pale: pale, ink: ink, ramp: sandRamp(ink, plate, pale), ctx: canvas.getContext('2d'),
        base: paintPlate(W, H, focus[0] * W, focus[1] * H, size, plate, pale)
      };
      canvas.width = W; canvas.height = H;
      s.image = s.ctx.createImageData(W, H);
    }
    s.book = book;
    s.progress = clamp(+opt.progress || 0, 0, 1);
    // Where the words lie on this plate: the sand is brushed aside from them.
    var box = canvas.getBoundingClientRect(), quiet = s.quiet = [];
    if (canvas.parentElement) canvas.parentElement.querySelectorAll('h1,h2,p').forEach(function (el) {
      var r = document.createRange(); r.selectNodeContents(el);
      [].forEach.call(r.getClientRects(), function (q) {
        quiet.push([(q.left - box.left) * dpr, (q.top - box.top) * dpr, (q.right - box.left) * dpr, (q.bottom - box.top) * dpr]);
      });
    });
    return s;
  }

  // A grain's pixels: x, y, cover, lightness. The first four make a small one, all eight a coarse one.
  var ROUND = [0, 0, 0.95, 1.1, 1, 0, 0.95, 1, 0, 1, 0.95, 0.92, 1, 1, 0.95, 0.72,
    2, 0, 0.7, 0.8, 2, 1, 0.8, 0.62, 0, 2, 0.7, 0.7, 1, 2, 0.8, 0.58];

  // loose: 0 = as settled as this progress allows, 1 = just thrown on the plate.
  // share: how much of the sand to draw; slow machines get less while it is moving.
  function render(s, loose, share) {
    var W = s.W, H = s.H, dpr = s.dpr, size = s.size, t = s.progress;
    var fig = FIGURES[s.book], g, i, x, y;
    // Lines stay at least a pixel or so wide on small plates; grains keep pace with their area.
    var plump = Math.max(1, 1.15 * dpr / (fig.width * size));
    var sand = grainsFor(s.book, fig.width * plump * size * size / GRID / Math.pow(dpr, 0.9) * 2.9), count = Math.round(sand.count * share);
    var last = CHANCE - 1, out = s.image.data, ink = s.ink, ramp = s.ramp;

    // Where every grain lies now.
    var haze = 0.62 * fig.haze * Math.pow(1 - t, 1.25) + 2.2 * loose, spread = plump * (0.85 + 1.5 * (1 - t) + 2 * loose);
    var cos = Math.cos(fig.tilt) * size, sin = Math.sin(fig.tilt) * size;
    var fadeFrom = W * (W / dpr < 600 ? 0.45 : 0.40), fadeOver = W * 0.24;
    if (!s.px || s.px.length < count) { s.px = floats(sand.count); s.py = floats(sand.count); }
    var px = s.px, py = s.py;
    var C = Math.max(2, Math.round(2.5 * dpr)), GW = Math.ceil(W / C) + 3, GH = Math.ceil(H / C) + 3;
    var heap = floats(GW * GH), each = 1.1 * dpr * dpr / (C * C) / share;
    for (g = 0; g < count; g++) {
      var c = g & last, stray = g % 41 === 0 ? 0.55 : 0;       // a few never settle
      var d = haze > stray ? haze : stray;
      var u = sand.x[g] + sand.nx[g] * spread + chance.hx[c] * d, v = sand.y[g] + sand.ny[g] * spread + chance.hy[c] * d;
      x = s.cx + u * cos - v * sin; y = s.cy + u * sin + v * cos;
      // The figure thins out to the left, where the title sits.
      var keep = (x - fadeFrom) / fadeOver;
      keep = keep > 0 ? keep * keep : 0;
      for (var z = 0; z < s.quiet.length && keep; z++) {
        var q4 = s.quiet[z], ox = Math.max(q4[0] - x, x - q4[2], 0), oy = Math.max(q4[1] - y, y - q4[3], 0);
        keep = Math.min(keep, 0.04 + (ox * ox + oy * oy) / (484 * dpr * dpr));
      }
      if (x < -2 || y < -2 || x > W + 1 || y > H + 1 || keep < (g * 0.61803) % 1 - 0.0006) { px[g] = -9; continue; }
      px[g] = x; py[g] = y;
      heap[((y / C + 1) | 0) * GW + ((x / C + 1) | 0)] += each;
    }

    // Two soft copies of the sand's depth: a tight one for relief, a wide one for bounce light.
    var tight = blur(blur(heap, GW, 1), GW, 1), wide = blur(blur(tight, GW, 2), GW, 1);

    // The plate, with the sand's shadow (falling down and right) and its bounce light.
    out.set(s.base);
    var shadeK = s.pale ? 0.34 : 0.62, glowK = s.pale ? 0 : 0.07 + 0.05 * t;
    function dark(i) { var v = tight[i] * shadeK; return v > 0.5 ? 0.5 : v; }
    for (var cy = 0; cy * C < H; cy++) for (var cx = 0; cx * C < W; cx++) {
      i = (cy + 1) * GW + cx + 1;
      if (wide[i] < 0.004) continue;                               // bare metal, leave it
      var a0 = dark(i - GW - 1), a1 = dark(i - GW), b0 = dark(i - 1), b1 = dark(i), n = wide[i] * glowK;
      var nr = ink[0] * n, ng = ink[1] * n, nb = ink[2] * n;
      var y1 = Math.min(H, (cy + 1) * C), x0 = cx * C, x1 = Math.min(W, x0 + C);
      for (y = cy * C; y < y1; y++) {
        var ty = (y - cy * C + 0.5) / C, l = a0 + (b0 - a0) * ty, r = a1 + (b1 - a1) * ty;
        var slip = (r - l) / C, m = 1 - l - slip * 0.5, k = (y * W + x0) * 4;
        for (x = x0; x < x1; x++, k += 4, m -= slip) {
          out[k] = out[k] * m + nr; out[k + 1] = out[k + 1] * m + ng; out[k + 2] = out[k + 2] * m + nb;
        }
      }
    }

    // Lay the grains, later ones over earlier, each lit by the slope of the heap it lies on.
    var bright = 0.40 + 0.13 * t;
    for (g = 0; g < count; g++) {
      x = px[g]; if (x === -9) continue; y = py[g];
      i = ((y / C + 1) | 0) * GW + ((x / C + 1) | 0);
      var slope = tight[i + 1] + tight[i + GW] - tight[i - 1] - tight[i - GW];
      var q = chance.tone[g & last];
      var lit = bright + (q - 0.5) * 0.42 + clamp(slope * 0.55, -0.3, 0.34) + Math.min(tight[i], 1.2) * 0.16 * t;
      if (q > 0.985) lit += 0.4;                                   // a facet catching the light
      lit = clamp(lit, 0.04, 1);
      var ix = x + 4 | 0, iy = y + 4 | 0, fx = x + 4 - ix, fy = y + 4 - iy; ix -= 4; iy -= 4;
      if (dpr <= 1.4 && g % 17) {                                  // a fine grain, softly placed
        lay(ix, iy, (1 - fx) * (1 - fy), lit); lay(ix + 1, iy, fx * (1 - fy), lit);
        lay(ix, iy + 1, (1 - fx) * fy, lit * 0.86); lay(ix + 1, iy + 1, fx * fy, lit * 0.8);
      } else for (i = g % 17 || dpr <= 1.4 ? 12 : 28; i >= 0; i -= 4) // a round one, bright to dark
        lay(ix + ROUND[i], iy + ROUND[i + 1], ROUND[i + 2], lit * ROUND[i + 3]);
    }
    s.ctx.putImageData(s.image, 0, 0);
    function lay(x, y, a, b) {                                     // one pixel of one grain
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      var k = (y * W + x) * 4, c = (b >= 1 ? 255 : b * 255 | 0) * 3;
      out[k] += (ramp[c] - out[k]) * a; out[k + 1] += (ramp[c + 1] - out[k + 1]) * a; out[k + 2] += (ramp[c + 2] - out[k + 2]) * a;
    }
  }

  function blur(src, w, gap) {   // 1-2-1 both ways, reading neighbours `gap` cells off
    var n = src.length, mid = floats(n), out = floats(n), i, down = w * gap;
    for (i = gap; i < n - gap; i++) mid[i] = (src[i - gap] + 2 * src[i] + src[i + gap]) * 0.25;
    for (i = down; i < n - down; i++) out[i] = (mid[i - down] + 2 * mid[i] + mid[i + down]) * 0.25;
    return out;
  }

  // ---- The public face -------------------------------------------------------------
  function stop(canvas) {
    var s = canvas && canvas._sand;
    if (s && s.frame) { cancelAnimationFrame(s.frame); s.frame = 0; }
  }
  function draw(canvas, opt) {
    stop(canvas);
    opt = opt || {};
    var s = prepare(canvas, opt), began = 0, last = 0, slow = false;
    if (!s) return;
    if (!opt.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) { render(s, 0, 1); return; }
    render(s, 1, 0.5);
    s.frame = requestAnimationFrame(function tick(now) {
      if (!began) began = now;
      var t = Math.min(1, (now - began) / ANIMATION_MS), start = performance.now();
      if (t === 1 || now - last > 30) {                            // about 30 frames a second
        last = now;
        render(s, Math.pow(1 - t, 3), slow ? 0.4 + 0.6 * Math.pow(t, 6) : 1);
        slow = slow || performance.now() - start > 22;
      }
      s.frame = t < 1 ? requestAnimationFrame(tick) : 0;
    });
  }

  window.Sand = { draw: draw, stop: stop };
})();
