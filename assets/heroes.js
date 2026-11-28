/* =====================================================================
   Ryan Jian: one hero per page. Vanilla JS, reads window.RJ through
   window.RJS (site.js). Every animation respects reduced motion, pauses
   off screen, and has a visible pause control where it runs on its own.
   ===================================================================== */
(function () {
  'use strict';
  var RJ = window.RJ, S = window.RJS;
  if (!RJ || !S) return;
  var D = document, PAGE = D.body.getAttribute('data-page') || '';
  var $ = function (s, r) { return (r || D).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  var FINE = window.matchMedia('(hover: hover) and (pointer: fine)');
  var esc = S.esc, plain = S.plain;
  var PH = 'assets/photos/';
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function slot(file) { for (var i = 0; i < RJ.photoSlots.length; i++) if (RJ.photoSlots[i].file === file) return RJ.photoSlots[i]; return null; }
  function hash(n) { var x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }
  function vnoise(t) { var i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return hash(i) * (1 - u) + hash(i + 1) * u - .5; }

  /* A canvas loop that runs only while visible, not paused, and motion is allowed. */
  function loop(el, frame) {
    var raf = 0, on = false, vis = true, paused = false, last = 0;
    function tick(ts) { if (!on) return; var dt = last ? Math.min((ts - last) / 1000, .05) : 0; last = ts; frame(dt, ts); raf = requestAnimationFrame(tick); }
    function sync() { var want = vis && !paused && !RM.matches && !D.hidden; if (want && !on) { on = true; last = 0; raf = requestAnimationFrame(tick); } else if (!want && on) { on = false; cancelAnimationFrame(raf); } }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; sync(); }).observe(el);
    D.addEventListener('visibilitychange', sync);
    sync();
    return { pause: function (p) { paused = p; sync(); }, running: function () { return on; } };
  }
  /* Wire a hero's "Pause motion" button to any number of loops. */
  function motionButton(hero, targets) {
    var b = $('[data-motion]', hero); if (!b) return;
    if (RM.matches) { b.hidden = true; return; }
    b.addEventListener('click', function () {
      var p = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', p ? 'true' : 'false');
      $('span', b).textContent = p ? 'Play motion' : 'Pause motion';
      b.querySelector('svg').innerHTML = p ? '<path d="M3 2l7 4-7 4z" fill="currentColor"/>' : '<path d="M3 2h2v8H3zM7 2h2v8H7z" fill="currentColor"/>';
      targets.forEach(function (t) { t(p); });
    });
  }
  function canvasSize(cv) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { W: W, H: H, ctx: ctx };
  }

  var H = {};

  /* ---------------- Home: word swap + EEG trace that cleans inside a filter band ---------------- */
  H.home = function () {
    var hero = $('.hero-home'); if (!hero) return;
    var swap = $('.swap', hero), words = swap ? $$('span', swap) : [], wi = 0, swapT = 0;
    function step() {
      var cur = words[wi]; cur.classList.remove('on'); cur.classList.add('out');
      wi = (wi + 1) % words.length; var nx = words[wi]; nx.classList.remove('out'); nx.classList.add('on');
      setTimeout(function () { cur.classList.remove('out'); }, 750);
    }
    function swapRun(run) { clearInterval(swapT); if (run && words.length) swapT = setInterval(step, 2600); }
    if (RM.matches && swap) { swap.innerHTML = '<span class="on">medical devices, medical robots, and brain-computer interfaces</span>'; }
    else swapRun(true);

    var box = $('#hh-trace'), cv = box && $('canvas', box); if (!cv || !cv.getContext) return;
    var g = canvasSize(cv), now = 4, fx = g.W * .62, target = fx, lastMove = -9, SPAN = 5;
    var INK = 'rgba(242,234,228,.5)', PINK = '#e8457c';
    function brain(t) { return .55 * Math.sin(2 * Math.PI * 10.2 * t) * (.65 + .35 * Math.sin(2 * Math.PI * .31 * t)) + .25 * Math.sin(2 * Math.PI * 4.3 * t + 1.1); }
    function junk(t) {
      var line = .32 * Math.sin(2 * Math.PI * 60 * t), jitter = 1.1 * vnoise(t * 90) + .5 * vnoise(t * 23 + 7);
      var ph = t / 1.7, k = Math.round(ph), d = (ph - k) * 1.7 / .09, blink = 2.6 * Math.exp(-d * d / 2) * (hash(k) > .25 ? 1 : 0);
      var emg = (Math.sin(2 * Math.PI * .23 * t) > .55 ? 1 : 0) * .9 * vnoise(t * 140 + 3);
      return line + jitter + blink + emg;
    }
    function draw() {
      var W = g.W, Hh = g.H, c = g.ctx, mid = Hh * .55, amp = Hh * .16, bw = clamp(W * .17, 130, 260);
      c.clearRect(0, 0, W, Hh);
      c.fillStyle = 'rgba(232,69,124,.09)'; c.fillRect(fx - bw / 2, 0, bw, Hh);
      c.strokeStyle = 'rgba(232,69,124,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(fx - bw / 2 + .5, 0); c.lineTo(fx - bw / 2 + .5, Hh); c.moveTo(fx + bw / 2 - .5, 0); c.lineTo(fx + bw / 2 - .5, Hh); c.stroke();
      c.fillStyle = 'rgba(242,234,228,.75)'; c.font = '500 12px ' + getComputedStyle(D.body).getPropertyValue('--display');
      c.fillText('Filter', fx - bw / 2 + 8, 16);
      var ys = [];
      for (var x = 0; x <= W; x += 1.5) {
        var t = now - SPAN * (1 - x / W), w = 1 - smooth(bw * .32, bw * .5, Math.abs(x - fx));
        ys.push(mid - (brain(t) + (1 - w) * junk(t)) * amp);
      }
      function path() { c.beginPath(); for (var i = 0; i < ys.length; i++) { var X = i * 1.5; if (i) c.lineTo(X, ys[i]); else c.moveTo(X, ys[i]); } }
      c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 1.3; path(); c.stroke();
      c.save(); c.beginPath(); c.rect(fx - bw / 2, 0, bw, Hh); c.clip(); c.strokeStyle = PINK; c.lineWidth = 2.2; path(); c.stroke(); c.restore();
    }
    var L = loop(box, function (dt, ts) {
      now += dt;
      if (ts / 1000 - lastMove > 3) target = g.W * (.5 + .38 * Math.sin(now * .35));
      fx += (target - fx) * Math.min(1, dt * 7);
      draw();
    });
    function point(e) { var r = cv.getBoundingClientRect(); target = clamp(e.clientX - r.left, 0, r.width); lastMove = performance.now() / 1000; if (!L.running()) { fx = target; draw(); } }
    hero.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || e.pointerType === 'pen') point(e); });
    box.addEventListener('pointerdown', point);
    box.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') point(e); });
    window.addEventListener('resize', function () { g = canvasSize(cv); draw(); });
    motionButton(hero, [function (p) { L.pause(p); swapRun(!p); }]);
    draw();
  };

  /* ---------------- Research: an abstract cell field that clusters as you scroll ---------------- */
  H.research = function () {
    var hero = $('.hero-research'); if (!hero) return;
    var idx = $('#hr-index');
    if (idx) idx.innerHTML = RJ.research.map(function (s, i) {
      return '<li><a href="#e-' + s.id + '" data-k="' + i + '"><span>' + (i < 9 ? '0' : '') + (i + 1) + '</span>' + esc(s.short) + '<small>' + esc(s.field) + '</small></a></li>';
    }).join('');
    var cv = $('canvas.cells', hero); if (!cv || !cv.getContext) return;
    var g, dots = [], K = 7, centers = [], hot = -1, mx = -1e4, my = -1e4, T = 0;
    function setup() {
      g = canvasSize(cv);
      var W = g.W, Hh = g.H, n = Math.min(520, Math.round(W * Hh / 2200)), wide = W > 960;
      centers = [];
      for (var k = 0; k < K; k++) centers.push({ x: (wide ? .5 : .12) * W + hash(k * 3.1 + 1) * (wide ? .46 : .76) * W, y: .12 * Hh + hash(k * 7.7 + 2) * .76 * Hh, r: 26 + hash(k * 5.3) * 46 });
      dots = [];
      for (var i = 0; i < n; i++) {
        var k2 = i % K, a = hash(i * 1.37) * Math.PI * 2, rr = Math.sqrt(hash(i * 2.11)) * centers[k2].r;
        dots.push({ sx: hash(i * .71 + 4) * W, sy: hash(i * .93 + 9) * Hh, k: k2, ox: Math.cos(a) * rr, oy: Math.sin(a) * rr * .8, ph: hash(i) * 6.28, s: 1.1 + hash(i * 3.3) * 1.8, px: 0, py: 0 });
      }
    }
    function progress() { var r = hero.getBoundingClientRect(); return clamp(.22 + (-r.top) / (r.height * .55), 0, 1); }
    function draw() {
      var c = g.ctx, W = g.W, Hh = g.H, p = RM.matches ? .75 : progress(), e = p * p * (3 - 2 * p);
      c.clearRect(0, 0, W, Hh);
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i], C = centers[d.k];
        var tx = d.sx + (C.x + d.ox - d.sx) * e + Math.sin(T * .6 + d.ph) * 3, ty = d.sy + (C.y + d.oy - d.sy) * e + Math.cos(T * .5 + d.ph) * 3;
        var dx = tx - mx, dy = ty - my, dd = dx * dx + dy * dy;
        if (dd < 9000) { var f = (1 - dd / 9000) * 26 / Math.sqrt(dd + 1); tx += dx * f * .12; ty += dy * f * .12; }
        d.px += (tx - d.px) * (d.px ? .18 : 1); d.py += (ty - d.py) * (d.py ? .18 : 1);
        var on = d.k === hot, pinkK = d.k === 2;
        c.fillStyle = on ? '#e8457c' : pinkK ? 'rgba(232,69,124,' + (.35 + .45 * e) + ')' : d.k % 3 === 0 ? 'rgba(207,196,199,.5)' : 'rgba(150,110,140,.55)';
        c.beginPath(); c.arc(d.px, d.py, on ? d.s + .8 : d.s, 0, 6.283); c.fill();
      }
    }
    setup();
    var L = loop(hero, function (dt) { T += dt; draw(); });
    window.addEventListener('scroll', function () { if (!L.running()) draw(); }, { passive: true });
    hero.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    hero.addEventListener('pointerleave', function () { mx = my = -1e4; });
    if (idx) {
      idx.addEventListener('pointerover', function (e) { var a = e.target.closest('a'); hot = a ? +a.getAttribute('data-k') % K : -1; if (!L.running()) draw(); });
      idx.addEventListener('pointerleave', function () { hot = -1; if (!L.running()) draw(); });
      idx.addEventListener('focusin', function (e) { var a = e.target.closest('a'); hot = a ? +a.getAttribute('data-k') % K : -1; if (!L.running()) draw(); });
    }
    window.addEventListener('resize', function () { setup(); draw(); });
    motionButton(hero, [L.pause]);
    draw();
  };

  /* ---------------- Projects: a draggable film strip of real covers ---------------- */
  var COVERS = [['robosub', 'robosub-2025-auv.jpg'], ['neurotendrils', 'neurotendrils-arm.jpg'], ['nss', 'nss-ad-astra-logo.jpg', 1], ['bioship', 'bioship-gameplay.jpg'], ['drone', 'drone-nationals-2025.jpg'], ['emotif', 'emotif-world.jpg']];
  function dragScroll(el) {
    var down = false, moved = false, x0 = 0, s0 = 0, vx = 0, lx = 0, lt = 0, raf = 0;
    el.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false; x0 = lx = e.clientX; s0 = el.scrollLeft; lt = performance.now(); vx = 0; cancelAnimationFrame(raf);
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return; var dx = e.clientX - x0;
      if (!moved && Math.abs(dx) > 5) { moved = true; el.classList.add('dragging'); }
      if (moved) { el.scrollLeft = s0 - dx; var t = performance.now(); vx = (e.clientX - lx) / Math.max(1, t - lt) * 16; lx = e.clientX; lt = t; }
    });
    window.addEventListener('pointerup', function () {
      if (!down) return; down = false;
      setTimeout(function () { el.classList.remove('dragging'); }, 0);
      if (moved && !RM.matches) (function glide() { if (Math.abs(vx) < .4) return; el.scrollLeft -= vx; vx *= .93; raf = requestAnimationFrame(glide); })();
    });
    el.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    el.addEventListener('dragstart', function (e) { e.preventDefault(); });
    el.addEventListener('keydown', function (e) {
      if (e.target !== el) return; var w = (el.querySelector('li') || {}).offsetWidth || 300;
      if (e.key === 'ArrowRight') { e.preventDefault(); el.scrollBy({ left: w, behavior: RM.matches ? 'auto' : 'smooth' }); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); el.scrollBy({ left: -w, behavior: RM.matches ? 'auto' : 'smooth' }); }
    });
  }
  H.projects = function () {
    var tr = $('#film-track'); if (!tr) return;
    tr.innerHTML = COVERS.map(function (c, i) {
      var p = S.projById(c[0]), sl = slot(c[1]) || {}; if (!p) return '';
      return '<li><a class="film-frame" href="project.html?id=' + p.id + '"><img src="' + PH + c[1] + '" alt="' + esc(sl.alt || p.title) + '"' + (c[2] ? ' class="contain"' : '') + ' width="600" height="800" decoding="async"' + (i > 2 ? ' loading="lazy"' : '') + ' draggable="false"><span class="film-cap"><b>' + esc(p.title) + '</b><span>' + esc(p.kicker.split(' · ')[0]) + '</span></span></a></li>';
    }).join('');
    dragScroll($('#film'));
    previews();
  };
  /* Hover preview: the project's video (muted) or photo fades over the schematic. */
  var PREVIEW = { robosub: 'robosub-2025-auv.jpg', neurotendrils: 'neurotendrils-arm.jpg', nss: 'nss-ad-astra-logo.jpg', bioship: 'bioship-gameplay.jpg', drone: 'drone-nationals-2025.jpg', emotif: 'emotif-world.jpg' };
  function previews() {
    $$('a.ptile, .builds > a').forEach(function (a) {
      var m = /id=([\w-]+)/.exec(a.getAttribute('href') || ''); if (!m) return;
      var id = m[1], art = $('.art, .build-art', a); if (!art || $('.art-ph', art)) return;
      var vid = (RJ.videos || []).filter(function (v) { return v.project === id; })[0];
      if (vid) {
        art.insertAdjacentHTML('beforeend', '<video class="art-ph" muted loop playsinline preload="none" poster="' + esc(vid.poster) + '" width="' + vid.w + '" height="' + vid.h + '" aria-hidden="true"><source src="' + esc(vid.src) + '" type="video/mp4"></video>');
        var v = $('video', art);
        if (FINE.matches && !RM.matches) { a.addEventListener('mouseenter', function () { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }); a.addEventListener('mouseleave', function () { v.pause(); }); }
        return;
      }
      var file = PREVIEW[id]; if (!file) { var p = S.projById(id); if (p && p.heroPhoto) file = p.hero; }
      if (!file) { var s = RJ.photoSlots.filter(function (x) { return x.project === id; })[0]; if (s) file = s.file; }
      if (!file) return;
      art.insertAdjacentHTML('beforeend', '<img class="art-ph' + (file === 'nss-ad-astra-logo.jpg' ? ' contain' : '') + '" src="' + S.thumbOf(PH + file) + '" alt="" loading="lazy" decoding="async" width="600" height="800">');
    });
  }
  H.home2 = previews;

  /* ---------------- Try it: the live links, big ---------------- */
  H.launch = function () {
    var ul = $('#launch-big'); if (!ul) return;
    var ARR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    ul.innerHTML = RJ.launch.map(function (L) {
      var url = L.live || L.source;
      return '<li><a href="' + esc(url) + '" rel="noopener"><b>' + esc(L.title) + '</b><code>' + esc(url.replace(/^https:\/\//, '').replace(/\/$/, '')) + '</code><span class="go">' + ARR + '</span></a></li>';
    }).join('');
  };

  /* ---------------- Everything: activity barcode with a year scrubber ---------------- */
  H.archive = function () {
    var box = $('#barcode'), sel = $('#ax-year'); if (!box || !sel) return;
    var K0 = 2024 * 12 + 5, K1 = 2027 * 12 + 7, n = K1 - K0 + 1, act = [], pink = [];
    for (var i = 0; i < n; i++) { act[i] = 0; pink[i] = 0; }
    RJ.entries.forEach(function (e) {
      if (!e.start) return;
      var a = S.key(e.start), z = e.end ? S.key(e.end, 1) : (e.start.length === 4 ? S.key(e.start, 1) : a);
      var hot = e.category.indexOf('award') > -1 || e.category.indexOf('research') > -1;
      for (var k = Math.max(a, K0); k <= Math.min(z, K1); k++) { act[k - K0]++; if (hot) pink[k - K0] = 1; }
    });
    var max = Math.max.apply(null, act) || 1;
    var years = [2024, 2025, 2026, 2027];
    function span(y) { var a = Math.max(y * 12, K0) - K0, z = Math.min(y * 12 + 11, K1) - K0; return [a, z]; }
    box.innerHTML = '<div class="bc-bars" aria-hidden="true">' + act.map(function (v, i) { return '<i' + (pink[i] ? ' class="p"' : '') + ' style="height:' + Math.max(3, Math.round(v / max * 100)) + '%"></i>'; }).join('') + '<span class="bc-handle"></span></div>' +
      '<div class="bc-years" role="group" aria-label="Filter by year" style="grid-template-columns:' + years.map(function (y) { var s = span(y); return (s[1] - s[0] + 1) + 'fr'; }).join(' ') + '">' +
      years.map(function (y) { return '<button type="button" data-y="' + y + '" aria-pressed="false">' + y + '</button>'; }).join('') + '</div>' +
      '<p class="bc-note">Each bar is a month; its height is how many things were going on. Pink months include research or an award. Select or drag across a year to filter.</p>';
    var bars = $$('.bc-bars i', box), handle = $('.bc-handle', box), btns = $$('.bc-years button', box);
    function paint() {
      var y = +sel.value || 0;
      btns.forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-y') === y ? 'true' : 'false'); });
      bars.forEach(function (b, i) { var k = K0 + i; b.classList.toggle('in', !!y && Math.floor(k / 12) === y); });
      if (y && years.indexOf(y) > -1) { var s = span(y); handle.style.opacity = 1; handle.style.left = (s[0] / n * 100) + '%'; handle.style.width = ((s[1] - s[0] + 1) / n * 100) + '%'; }
      else handle.style.opacity = 0;
    }
    function choose(y) { var v = y ? String(y) : ''; if (sel.value === v) return; if (v && !$('option[value="' + v + '"]', sel)) return; sel.value = v; sel.dispatchEvent(new Event('change', { bubbles: true })); paint(); }
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { var y = +b.getAttribute('data-y'); choose(+sel.value === y ? '' : y); });
      b.addEventListener('keydown', function (e) { var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -9; if (j >= 0 && j < btns.length) { e.preventDefault(); btns[j].focus(); } });
    });
    var bb = $('.bc-bars', box), drag = false;
    function yAt(x) { var r = bb.getBoundingClientRect(), k = K0 + Math.floor(clamp((x - r.left) / r.width, 0, .999) * n); return Math.floor(k / 12); }
    bb.addEventListener('pointerdown', function (e) { drag = true; bb.setPointerCapture(e.pointerId); choose(yAt(e.clientX)); });
    bb.addEventListener('pointermove', function (e) { if (drag) choose(yAt(e.clientX)); });
    bb.addEventListener('pointerup', function () { drag = false; });
    bb.style.cursor = 'ew-resize'; bb.style.touchAction = 'pan-y';
    sel.addEventListener('change', paint);
    window.addEventListener('popstate', function () { setTimeout(paint, 0); });
    $('#ax-clear') && $('#ax-clear').addEventListener('click', function () { setTimeout(paint, 0); });
    paint();
  };

  /* ---------------- Awards: trophy shelf with a scrubbable year ruler ---------------- */
  H.awards = function () {
    var box = $('#shelf'); if (!box) return;
    var aw = RJ.entries.filter(function (e) { return e.category.indexOf('award') > -1; });
    var by = {}; aw.forEach(function (e) { var y = e.start ? e.start.slice(0, 4) : 'Undated'; (by[y] = by[y] || []).push(e); });
    var stops = Object.keys(by).filter(function (y) { return y !== 'Undated'; }).sort(function (a, b) { return b - a; });
    if (by.Undated) stops.push('Undated');
    var RANK = function (p) { p = (p || '').toLowerCase(); if (/^(1st|first|grand|gold|winner)/.test(p)) return 0; if (/^(2nd|second|silver)/.test(p)) return 1; if (/^(3rd|third|bronze)/.test(p)) return 2; if (/^hm|honorable/.test(p)) return 4; return 3; };
    var HGT = [190, 152, 124, 104, 88];
    var cur = 0, n = stops.length;
    box.innerHTML = '<div class="ruler" role="slider" tabindex="0" aria-label="Award year" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="' + (n - 1) + '"></div><div class="shelf"><div class="shelf-head"><span class="shelf-year" aria-live="polite"></span><span class="shelf-count"></span></div><ul class="shelf-items"></ul></div>';
    var ruler = $('.ruler', box), yEl = $('.shelf-year', box), cEl = $('.shelf-count', box), list = $('.shelf-items', box);
    function pos(i) { return n < 2 ? 50 : 6 + i / (n - 1) * 88; }
    var minor = ''; for (var m = 0; m <= 48; m++) minor += '<span class="ruler-minor" style="top:' + (6 + m / 48 * 88) + '%;width:' + (m % 4 ? 5 : 9) + 'px"></span>';
    ruler.innerHTML = minor + stops.map(function (y, i) { return '<span class="ruler-tick" data-i="' + i + '" style="top:' + pos(i) + '%">' + y + '</span>'; }).join('') + '<span class="ruler-knob"></span>';
    function render(i, anim) {
      cur = clamp(i, 0, n - 1); var y = stops[cur], rows = by[y].slice().sort(function (a, b) { return RANK(a.place) - RANK(b.place); });
      ruler.setAttribute('aria-valuenow', cur); ruler.setAttribute('aria-valuetext', y + ', ' + rows.length + (rows.length === 1 ? ' award' : ' awards'));
      $$('.ruler-tick', ruler).forEach(function (t) { t.classList.toggle('on', +t.getAttribute('data-i') === cur); });
      $('.ruler-knob', ruler).style.top = pos(cur) + '%';
      yEl.textContent = y; cEl.textContent = rows.length + (rows.length === 1 ? ' award' : ' awards');
      var sc = rows.length > 6 ? .62 : 1; list.classList.toggle('many', rows.length > 6);
      list.innerHTML = rows.map(function (e, k) {
        var place = e.place || 'Award', word = !/^\d/.test(place) && place.length > 3;
        var t = plain(e.title).replace(/^(First Place|1st Place|2nd Place|Grand Prize|Silver Medal|Semifinalist),?\s*/, '');
        return '<li style="--i:' + (anim ? k : 0) + '"><a href="#e-' + e.id + '"><span class="trophy' + (word ? ' word' : '') + (e.level ? ' l-' + esc(e.level) : '') + '" style="--h:' + Math.round(HGT[RANK(place)] * sc) + 'px">' + esc(place) + '</span><span class="trophy-t">' + esc(t) + '</span></a></li>';
      }).join('');
    }
    function fromY(cy) { var r = ruler.getBoundingClientRect(), f = clamp((cy - r.top) / r.height, 0, 1); var best = 0, d = 9; for (var i = 0; i < n; i++) { var dd = Math.abs(pos(i) / 100 - f); if (dd < d) { d = dd; best = i; } } return best; }
    var drag = false;
    ruler.addEventListener('pointerdown', function (e) { drag = true; ruler.setPointerCapture(e.pointerId); var i = fromY(e.clientY); if (i !== cur) render(i, true); });
    ruler.addEventListener('pointermove', function (e) { if (!drag) return; var i = fromY(e.clientY); if (i !== cur) render(i, true); });
    ruler.addEventListener('pointerup', function () { drag = false; });
    ruler.addEventListener('keydown', function (e) {
      var i = cur;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') i++; else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') i--; else if (e.key === 'Home') i = 0; else if (e.key === 'End') i = n - 1; else return;
      e.preventDefault(); if (clamp(i, 0, n - 1) !== cur) render(i, true);
    });
    var start = 0; for (var k = 0; k < n; k++) if (stops[k] <= '2026') { start = k; break; }
    render(start, true);
  };

  /* ---------------- Leadership: scale in context, counting up once ---------------- */
  H.leadership = function () {
    var ul = $('#hl-lines'); if (!ul) return;
    var rows = RJ.leadership.filter(function (L) { return L.scale.length && /\d/.test(L.scale[0][0]); }).slice(0, 5);
    ul.innerHTML = rows.map(function (L) {
      var e = S.byId(L.entry), s = L.scale[0];
      return '<li><span class="hl-num" data-v="' + esc(s[0]) + '">' + esc(s[0]) + '</span><span class="hl-lab">' + esc(s[1]) + '</span><a class="hl-org" href="#e-' + e.id + '">' + esc(plain(e.title)) + '</a></li>';
    }).join('');
    if (RM.matches) return;
    var nums = $$('.hl-num', ul).map(function (el) {
      var v = el.getAttribute('data-v'), m = /^(\D*)([\d,]+)(.*)$/.exec(v); if (!m) return null;
      var to = +m[2].replace(/,/g, ''), comma = m[2].indexOf(',') > -1;
      el.style.minWidth = el.offsetWidth + 'px';
      return { el: el, pre: m[1], to: to, post: m[3], comma: comma, plainYear: to > 1900 && to < 2100 && !comma };
    }).filter(Boolean);
    function fmt(o, v) { var s = String(Math.round(v)); if (o.comma) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); return o.pre + s + o.post; }
    nums.forEach(function (o) { if (!o.plainYear) o.el.textContent = fmt(o, 0); });
    var done = false;
    function run() {
      if (done) return; done = true; var t0 = performance.now();
      (function tick(t) { var p = clamp((t - t0) / 1600, 0, 1), e = 1 - Math.pow(1 - p, 3); nums.forEach(function (o, i) { if (!o.plainYear) { var q = clamp(e * 1.15 - i * .05, 0, 1); o.el.textContent = fmt(o, o.to * q); } }); if (p < 1) requestAnimationFrame(tick); else nums.forEach(function (o) { o.el.textContent = o.el.getAttribute('data-v'); }); })(t0);
    }
    if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); run(); } }, { threshold: .3 }); io.observe(ul); } else run();
  };

  /* ---------------- Music: playable keys, soft synthesized notes ---------------- */
  H.music = function () {
    var keys = $('#keys'), tog = $('.sound-toggle'); if (!keys) return;
    var AC = window.AudioContext || window.webkitAudioContext, ctx = null, master = null, soundOn = false, last = {};
    if (!AC && tog) { tog.hidden = true; }
    function ensure() {
      if (!AC) return null;
      if (!ctx) {
        ctx = new AC(); master = ctx.createGain(); master.gain.value = .2;
        var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
        var dl = ctx.createDelay(); dl.delayTime.value = .21; var fb = ctx.createGain(); fb.gain.value = .25; var wet = ctx.createGain(); wet.gain.value = .22;
        master.connect(lp); lp.connect(ctx.destination); lp.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
    function setSound(on) {
      soundOn = on && !!AC; if (soundOn) ensure();
      if (tog) { tog.setAttribute('aria-pressed', soundOn ? 'true' : 'false'); $('span', tog).textContent = soundOn ? 'Sound on' : 'Sound off'; var w = $('.w', tog); if (w) w.setAttribute('d', soundOn ? 'M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11' : 'M17 9l4 6M21 9l-4 6'); }
    }
    function tone(midi) {
      if (!soundOn) return; var c = ensure(); if (!c) return;
      var f = 440 * Math.pow(2, (midi - 69) / 12), t = c.currentTime, g = c.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.8, t + .008); g.gain.exponentialRampToValueAtTime(.22, t + .35); g.gain.exponentialRampToValueAtTime(.0001, t + 1.9);
      var o1 = c.createOscillator(), o2 = c.createOscillator(), g2 = c.createGain();
      o1.type = 'triangle'; o1.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 2; g2.gain.value = .22;
      o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(master);
      o1.start(t); o2.start(t); o1.stop(t + 2); o2.stop(t + 2);
    }
    var NAMES = ['C', 'C sharp', 'D', 'D sharp', 'E', 'F', 'F sharp', 'G', 'G sharp', 'A', 'A sharp', 'B'];
    var BLACK = { 1: 1, 3: 1, 6: 1, 8: 1, 10: 1 }, btns = [], focusI = 0, span = 0;
    function build() {
      var want = window.innerWidth < 640 ? 12 : 24; if (want === span) return; span = want;
      var nw = 0; for (var m = 60; m <= 60 + span; m++) if (!BLACK[m % 12]) nw++;
      keys.style.setProperty('--nw', nw);
      var html = '', wi = 0;
      for (var m2 = 60; m2 <= 60 + span; m2++) {
        var pc = m2 % 12, oct = Math.floor(m2 / 12) - 1, b = !!BLACK[pc], lab = NAMES[pc] + ' ' + oct;
        html += '<button type="button" class="key ' + (b ? 'b' : 'w') + '" data-m="' + m2 + '" aria-label="' + lab + '" tabindex="-1"' + (b ? ' style="left:' + (wi / nw * 100) + '%"' : '') + '>' + (!b && pc === 0 ? '<span class="kl" aria-hidden="true">C' + oct + '</span>' : '') + '</button>';
        if (!b) wi++;
      }
      keys.innerHTML = html;
      btns = $$('.key', keys).sort(function (a, b) { return a.getAttribute('data-m') - b.getAttribute('data-m'); });
      focusI = Math.min(focusI, btns.length - 1); btns[focusI].tabIndex = 0;
    }
    function hit(b, force) {
      if (!b) return; var m = +b.getAttribute('data-m'), t = performance.now();
      if (!force && last[m] && t - last[m] < 140) return; last[m] = t;
      b.classList.add('on'); setTimeout(function () { b.classList.remove('on'); }, 220);
      tone(m);
    }
    var pressing = false;
    keys.addEventListener('pointerdown', function (e) {
      var b = e.target.closest('.key'); if (!b) return; e.preventDefault();
      if (!soundOn) setSound(true);
      pressing = true; hit(b, true);
      if (e.pointerType !== 'mouse') keys.setPointerCapture(e.pointerId);
    });
    keys.addEventListener('pointermove', function (e) {
      var el = D.elementFromPoint(e.clientX, e.clientY), b = el && el.closest && el.closest('.key');
      if (!b || !keys.contains(b)) return;
      if (pressing || e.pointerType === 'mouse') hit(b);
    });
    window.addEventListener('pointerup', function () { pressing = false; });
    keys.addEventListener('click', function (e) { if (e.detail === 0) { var b = e.target.closest('.key'); if (b) { if (!soundOn) setSound(true); hit(b, true); } } });
    var MAP = 'awsedftgyhujk';
    keys.addEventListener('keydown', function (e) {
      var i = btns.indexOf(D.activeElement), j = -1;
      if (e.key === 'ArrowRight') j = i + 1; else if (e.key === 'ArrowLeft') j = i - 1; else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = btns.length - 1;
      if (j > -1) { e.preventDefault(); j = clamp(j, 0, btns.length - 1); btns[i].tabIndex = -1; btns[j].tabIndex = 0; btns[j].focus(); focusI = j; return; }
      var k = MAP.indexOf((e.key || '').toLowerCase());
      if (k > -1 && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); if (!soundOn) setSound(true); hit(btns[k], true); }
    });
    if (tog) tog.addEventListener('click', function () { setSound(!soundOn); });
    window.addEventListener('resize', build);
    build();
  };

  /* ---------------- Gallery: a mosaic that drifts; hover or the button pauses it ---------------- */
  H.gallery = function () {
    var hero = $('.hero-gallery'), tr = $('#mosaic'); if (!tr) return;
    var pool = RJ.photoSlots.filter(function (s) { return s.group && !/^portrait/.test(s.file); });
    var pick = []; for (var i = 0; i < pool.length && pick.length < 26; i += Math.max(1, Math.floor(pool.length / 26))) pick.push(pool[i]);
    var one = pick.map(function (s) { return '<span><img src="' + S.thumbOf(PH + s.file) + '" alt="" decoding="async" width="600" height="450"></span>'; }).join('');
    tr.innerHTML = one + one;
    motionButton(hero, [function (p) { hero.classList.toggle('paused', p); }]);
  };

  /* ---------------- Life: a polaroid pile you can drag and toss ---------------- */
  H.fun = function () {
    var field = $('#pola-field'); if (field) polaroids(field);
    var map = $('#travel-map'); if (map) travel(map);
  };
  function polaroids(field) {
    var want = ['swim', 'cooking', 'art', 'friends', 'everyday', 'music', 'travel', 'njrotc', 'sports', 'friends', 'everyday', 'cooking'];
    var used = {}, list = [];
    want.forEach(function (cat) {
      for (var i = 0; i < RJ.life.length; i++) { var t = RJ.life[i]; if (t.type === 'photo' && (t.cat === cat || (cat === 'swim' && t.cat === 'sports')) && !used[t.file]) { var ph = S.findPhoto(t.file); if (ph) { used[t.file] = 1; list.push(ph); return; } } }
    });
    list = list.slice(0, 10);
    field.innerHTML = list.map(function (ph, i) {
      return '<button type="button" class="pola" data-i="' + i + '" aria-label="' + esc('Photo: ' + ph.caption + ' Drag to move, Enter to open.') + '"><img src="' + S.thumbOf(ph.src) + '" alt="" width="600" height="600" decoding="async"' + (i > 5 ? ' loading="lazy"' : '') + ' draggable="false"><span>' + esc(ph.caption) + '</span></button>';
    }).join('');
    var els = $$('.pola', field), st = [], z = 10, W = 0, Hh = 0, raf = 0;
    function layout() {
      var r = field.getBoundingClientRect(); W = r.width; Hh = r.height;
      var small = W < 760, pw = small ? clamp(W * .36, 120, 170) : clamp(W * .13, 160, 220);
      field.style.setProperty('--pw', pw + 'px');
      var x0 = small ? 0 : W * .5, cols = small ? 3 : 4;
      els.forEach(function (el, i) {
        var ph = el.offsetHeight || pw * 1.25, c = i % cols, row = Math.floor(i / cols), rows = Math.ceil(els.length / cols);
        var cw = (W - x0 - pw) / Math.max(1, cols - 1), rh = (Hh - ph - 40) / Math.max(1, rows - 1);
        var s = st[i] || (st[i] = { vx: 0, vy: 0, r: (hash(i * 9.1) - .5) * 16 });
        if (s.x == null || s.fit) { s.x = Math.max(x0 - 10, x0 + c * cw + (hash(i * 4.2) - .5) * cw * .5); s.y = 20 + row * rh + (hash(i * 2.7) - .5) * rh * .4; s.fit = true; }
        s.x = clamp(s.x, 0, W - pw); s.y = clamp(s.y, 0, Hh - ph); s.w = pw; s.h = ph;
        put(el, s);
      });
    }
    function put(el, s) { el.style.transform = 'translate(' + s.x.toFixed(1) + 'px,' + s.y.toFixed(1) + 'px) rotate(' + s.r.toFixed(2) + 'deg)'; }
    function physics() {
      var moving = false;
      st.forEach(function (s, i) {
        if (s.drag || (Math.abs(s.vx) < .05 && Math.abs(s.vy) < .05)) return; moving = true;
        s.x += s.vx; s.y += s.vy; s.vx *= .94; s.vy *= .94; s.r = clamp(s.r + s.vx * .12, -16, 16);
        if (s.x < 0) { s.x = 0; s.vx = -s.vx * .55; } if (s.x > W - s.w) { s.x = W - s.w; s.vx = -s.vx * .55; }
        if (s.y < 0) { s.y = 0; s.vy = -s.vy * .55; } if (s.y > Hh - s.h) { s.y = Hh - s.h; s.vy = -s.vy * .55; }
        put(els[i], s);
      });
      raf = moving ? requestAnimationFrame(physics) : 0;
    }
    function kick() { if (!raf && !RM.matches) raf = requestAnimationFrame(physics); }
    els.forEach(function (el, i) {
      var s, ox, oy, sx, sy, t0, hist = [];
      el.addEventListener('pointerdown', function (e) {
        if (e.button) return; s = st[i]; s.drag = true; s.fit = false; s.vx = s.vy = 0;
        el.setPointerCapture(e.pointerId); el.style.zIndex = ++z; el.classList.add('lifted');
        var r = field.getBoundingClientRect(); ox = e.clientX - r.left - s.x; oy = e.clientY - r.top - s.y; sx = e.clientX; sy = e.clientY; t0 = performance.now(); hist = [[sx, sy, t0]];
      });
      el.addEventListener('pointermove', function (e) {
        if (!s || !s.drag) return; var r = field.getBoundingClientRect();
        s.x = clamp(e.clientX - r.left - ox, -s.w * .3, W - s.w * .7); s.y = clamp(e.clientY - r.top - oy, -s.h * .3, Hh - s.h * .7);
        hist.push([e.clientX, e.clientY, performance.now()]); if (hist.length > 5) hist.shift(); put(el, s);
      });
      function end(e, cancel) {
        if (!s || !s.drag) return; s.drag = false; el.classList.remove('lifted');
        var moved = Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy), dt = performance.now() - t0;
        if (!cancel && moved < 6 && dt < 400) { S.openList(list, i); return; }
        var a = hist[0], b = hist[hist.length - 1], ms = Math.max(16, b[2] - a[2]);
        s.vx = clamp((b[0] - a[0]) / ms * 16, -40, 40); s.vy = clamp((b[1] - a[1]) / ms * 16, -40, 40);
        if (RM.matches) { s.vx = s.vy = 0; s.x = clamp(s.x, 0, W - s.w); s.y = clamp(s.y, 0, Hh - s.h); put(el, s); }
        kick();
      }
      el.addEventListener('pointerup', function (e) { end(e); });
      el.addEventListener('pointercancel', function (e) { end(e, true); });
      el.addEventListener('click', function (e) { if (e.detail === 0) S.openList(list, i); });
      el.addEventListener('keydown', function (e) {
        var d = e.shiftKey ? 72 : 24, s2 = st[i], k = e.key;
        var mv = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[k]; if (!mv) return;
        e.preventDefault(); s2.fit = false; s2.x = clamp(s2.x + mv[0], 0, W - s2.w); s2.y = clamp(s2.y + mv[1], 0, Hh - s2.h); el.style.zIndex = ++z; put(el, s2);
      });
      el.addEventListener('dragstart', function (e) { e.preventDefault(); });
    });
    layout();
    $$('img', field).forEach(function (im) { if (!im.complete) im.addEventListener('load', function () { st.forEach(function (s) { s.h = 0; }); layout(); }, { once: true }); });
    window.addEventListener('resize', layout);
  }

  /* ---------------- Travel: a hand-drawn map with album pins ---------------- */
  var CHINA = [[134.7,48.4],[133.1,45.0],[131.2,44.9],[131.0,42.9],[130.6,42.4],[129.0,42.4],[126.9,41.8],[124.3,40.0],[121.6,38.9],[121.2,40.0],[122.2,40.8],[121.0,40.8],[119.6,39.9],[117.7,39.0],[118.9,37.6],[120.5,37.7],[122.6,37.4],[120.4,36.1],[119.4,34.7],[120.8,33.3],[121.9,31.0],[121.9,29.9],[120.7,28.0],[119.6,26.0],[118.1,24.5],[116.7,23.3],[114.2,22.3],[112.0,21.8],[110.4,21.2],[110.2,20.3],[109.6,21.6],[108.0,21.5],[106.7,22.8],[105.3,23.3],[103.0,22.5],[101.8,21.2],[100.1,21.6],[98.7,24.1],[97.5,23.9],[98.6,27.6],[97.3,28.2],[95.3,29.0],[92.0,27.8],[88.9,27.3],[86.0,27.9],[84.0,28.6],[81.1,30.2],[78.7,32.5],[78.0,35.5],[75.5,36.8],[74.6,37.2],[73.5,39.5],[74.0,40.1],[76.2,40.6],[78.0,41.2],[80.2,42.1],[80.8,43.2],[80.4,44.9],[82.5,45.3],[83.0,47.2],[85.5,47.1],[87.3,49.2],[88.4,48.4],[90.8,46.0],[90.9,45.3],[93.5,44.9],[95.4,44.3],[96.4,42.7],[100.9,42.6],[105.0,41.6],[107.5,42.4],[111.8,43.7],[111.5,45.0],[113.6,44.8],[116.7,46.4],[115.6,47.9],[117.4,49.6],[119.3,50.3],[120.2,52.0],[122.4,53.5],[125.5,53.0],[127.5,50.2],[130.6,48.9],[132.5,47.7],[134.7,48.4]];
  var HAINAN = [[108.6,19.1],[109.2,20.0],[110.7,20.1],[111.0,19.6],[110.0,18.4],[109.0,18.3],[108.6,19.1]];
  var TAIWAN = [[121.5,25.3],[122.0,25.0],[121.6,23.5],[120.9,22.0],[120.2,22.6],[120.1,23.6],[120.7,24.6],[121.5,25.3]];
  var WEST = [[-124.7,48.4],[-123.2,48.9],[-117.0,49.0],[-117.0,46.0],[-116.9,44.0],[-117.0,42.0],[-120.0,42.0],[-120.0,39.0],[-114.6,35.0],[-114.6,32.7],[-117.1,32.5],[-118.4,33.8],[-119.5,34.4],[-120.6,34.6],[-121.9,36.3],[-121.9,36.6],[-122.5,37.5],[-123.0,38.0],[-123.8,39.4],[-124.4,40.4],[-124.2,41.8],[-124.5,42.8],[-124.1,44.6],[-123.9,46.2],[-124.1,47.0],[-124.7,48.4]];
  var VW = 860, VH = 380;
  function proj(p) { var lon = p[0], lat = p[1], x; if (lon < 0) x = 690 + (lon + 124.7) * 8.55; else x = 30 + (lon - 73) * 8.55; return [x, 30 + (53 - lat) * 8.57]; }
  function poly(pts) { return 'M' + pts.map(function (p) { var q = proj(p); return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L') + 'Z'; }
  function travel(box) {
    var albums = {}; RJ.life.forEach(function (t) { if (t.type === 'album') albums[t.id] = t; });
    var bay = ['travel-golden-gate.jpg', 'travel-sf-palace.jpg', 'travel-sf-columns.jpg', 'travel-rodin.jpg', 'travel-bear.jpg', 'travel-bear-2.jpg', 'travel-apple-park.jpg', 'travel-apple-park-rainbow.jpg'];
    var bayTitle = (RJ.life.filter(function (t) { return t.type === 'text' && /Bay Area/.test(t.title); })[0] || { title: 'Bay Area' }).title;
    var pins = [];
    if (albums.china) pins.push({ ll: [116.4, 39.9], title: albums.china.title, files: albums.china.files });
    if (albums.taiwan) pins.push({ ll: [121.0, 23.8], title: albums.taiwan.title, files: albums.taiwan.files });
    pins.push({ ll: [-122.4, 37.8], title: bayTitle, files: bay });
    pins.forEach(function (p) { p.list = p.files.map(S.findPhoto).filter(Boolean); });
    var home = proj([-117.9, 33.9]), bj = proj([116.4, 39.9]), tw = proj([121.0, 23.8]), sf = proj([-122.4, 37.8]);
    var sea = ''; for (var y = 70; y < VH - 20; y += 26) sea += '<path class="sea" d="M' + (585 + (y % 52 ? 10 : 0)) + ' ' + y + 'q12 -6 24 0t24 0t24 0"/>';
    box.innerHTML = '<svg viewBox="0 0 ' + VW + ' ' + VH + '" role="img" aria-label="Hand-drawn map of China, Taiwan, and the US West Coast with pins for the travel albums. The Pacific is shortened to fit.">' +
      '<defs><filter id="rough"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="3.2"/></filter></defs>' + sea +
      '<path class="land" d="' + poly(CHINA) + '"/><path class="land" d="' + poly(HAINAN) + '"/><path class="land" d="' + poly(TAIWAN) + '"/><path class="land" d="' + poly(WEST) + '"/>' +
      '<path class="route" d="M' + home[0] + ' ' + home[1] + 'Q' + ((home[0] + bj[0]) / 2) + ' ' + (bj[1] - 130) + ' ' + bj[0] + ' ' + bj[1] + '"/>' +
      '<path class="route" d="M' + home[0] + ' ' + home[1] + 'Q' + ((home[0] + tw[0]) / 2) + ' ' + (tw[1] + 70) + ' ' + tw[0] + ' ' + tw[1] + '"/>' +
      '<path class="route" d="M' + home[0] + ' ' + home[1] + 'Q' + (home[0] - 30) + ' ' + (sf[1] + 10) + ' ' + sf[0] + ' ' + sf[1] + '"/>' +
      '<circle class="home" cx="' + home[0] + '" cy="' + home[1] + '" r="4.5"/>' +
      '<text class="tlab" x="612" y="56">Pacific Ocean</text></svg>' +
      '<span class="map-home" style="left:' + (home[0] / VW * 100) + '%;top:' + (home[1] / VH * 100) + '%">' + esc(RJ.profile.city.split(',')[0]) + '</span>' +
      pins.map(function (p, i) { var q = proj(p.ll); return '<button type="button" class="map-pin" data-i="' + i + '" style="left:' + (q[0] / VW * 100) + '%;top:' + (q[1] / VH * 100) + '%"><span class="pin-lab">' + esc(p.title) + '<small>' + p.list.length + ' photos</small></span><span class="pin-dot" aria-hidden="true"></span></button>'; }).join('');
    $$('.map-pin', box).forEach(function (b) { b.addEventListener('click', function () { var p = pins[+b.getAttribute('data-i')]; if (p.list.length) S.openList(p.list, 0); }); });
  }

  /* ---------------- 404: revive the flatline ---------------- */
  H['404'] = function () {
    var box = $('#nf-scope'), cv = box && $('canvas', box), btn = $('#nf-revive'), read = $('#nf-read'); if (!cv || !cv.getContext) return;
    var g = canvasSize(cv), life = 0, goal = 0, T = 0;
    function draw() {
      var c = g.ctx, W = g.W, Hh = g.H, mid = Hh / 2; c.clearRect(0, 0, W, Hh);
      c.strokeStyle = life > .05 ? '#e8457c' : 'rgba(242,234,228,.7)'; c.lineWidth = 2; c.beginPath();
      for (var x = 0; x <= W; x += 2) {
        var t = T - (1 - x / W) * 3, beat = t % 1.1, spike = beat < .06 ? Math.sin(beat / .06 * Math.PI) * 2.4 : beat < .1 ? -Math.sin((beat - .06) / .04 * Math.PI) * .8 : 0;
        var y = mid - life * Hh * .22 * (spike + .35 * Math.sin(2 * Math.PI * 9 * t) * vnoise(t * 3)) - .6 * vnoise(t * 40);
        if (x) c.lineTo(x, y); else c.moveTo(x, y);
      }
      c.stroke();
    }
    var L = loop(box, function (dt) { T += dt; life += (goal - life) * Math.min(1, dt * 2.5); draw(); });
    function revive() { goal = goal ? 0 : 1; if (RM.matches) { life = goal; draw(); } btn.textContent = goal ? 'Let it rest' : 'Revive the signal'; read.textContent = goal ? 'Signal back' : 'Flatline'; }
    btn.addEventListener('click', revive); box.addEventListener('click', revive);
    window.addEventListener('resize', function () { g = canvasSize(cv); draw(); });
    draw(); void L;
  };

  try {
    if (H[PAGE]) H[PAGE]();
    if (PAGE === 'home') H.home2();
  } catch (err) { if (window.console) console.error(err); }
})();
