/* =====================================================================
   Ryan Jian: figures, diagrams and interactive illustrations.
   Every figure renders into <div data-fig="name">. No libraries.
   Numbers shown come from assets/data.js text. Schematics are labeled.
   ===================================================================== */
(function () {
  'use strict';
  var D = document;
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  var uid = 0;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function cssVar(el, name) { return getComputedStyle(el).getPropertyValue(name).trim(); }
  function defs(id) {
    return '<defs><marker id="ah' + id + '" class="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z"/></marker>' +
      '<marker id="ap' + id + '" class="ahp" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z"/></marker></defs>';
  }

  /* ---------- Box-and-arrow diagram helper ---------- */
  function box(n) {
    var h = n.h || 62, L = n.t.length, lh = 18, y0 = n.y + h / 2 - (L - 1) * lh / 2 + 5;
    var s = '<rect class="' + (n.a ? 'ac' : 'bx') + '" x="' + n.x + '" y="' + n.y + '" width="' + n.w + '" height="' + h + '" rx="3"/>';
    n.t.forEach(function (t, i) { s += '<text x="' + (n.x + n.w / 2) + '" y="' + (y0 + i * lh) + '" text-anchor="middle"' + (i ? ' class="t2"' : ' font-weight="600"') + '>' + esc(t) + '</text>'; });
    return s;
  }
  function edge(a, b, lab, pink, id) {
    var ah = a.h || 62, bh = b.h || 62, ox0 = Math.max(a.x, b.x), ox1 = Math.min(a.x + a.w, b.x + b.w), x1, y1, x2, y2, lx, ly, anc = 'middle';
    if (ox1 > ox0) { x1 = x2 = (ox0 + ox1) / 2; if (b.y > a.y) { y1 = a.y + ah; y2 = b.y; } else { y1 = a.y; y2 = b.y + bh; } lx = x1 + 8; ly = (y1 + y2) / 2 + 4; anc = 'start'; }
    else { var oy0 = Math.max(a.y, b.y), oy1 = Math.min(a.y + ah, b.y + bh); y1 = y2 = (oy0 + oy1) / 2; if (b.x > a.x) { x1 = a.x + a.w; x2 = b.x - 2; } else { x1 = a.x; x2 = b.x + b.w + 2; } lx = (x1 + x2) / 2; ly = y1 - 8; }
    var s = '<line class="' + (pink ? 'la' : 'ln') + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" marker-end="url(#' + (pink ? 'ap' : 'ah') + id + ')"/>';
    if (lab) s += '<text class="el" x="' + lx + '" y="' + ly + '" text-anchor="' + anc + '">' + esc(lab) + '</text>';
    return s;
  }
  function diagram(H, N, E, pre, post, label) {
    var id = ++uid;
    return '<svg viewBox="0 0 760 ' + H + '" role="img" aria-label="' + esc(label) + '">' + defs(id) + (pre || '') +
      E.map(function (e) { return edge(N[e[0]], N[e[1]], e[2], e[3], id); }).join('') +
      Object.keys(N).map(function (k) { return box(N[k]); }).join('') + (post || '') + '</svg>';
  }
  function frame(title, inner, cap, opts) {
    opts = opts || {};
    return '<figure class="fig"><div class="fig-head"><span class="fig-title">' + esc(title) + '</span>' + (opts.illus ? '<span class="illus">' + esc(opts.illus) + '</span>' : '') + (opts.ctl || '') + '</div>' +
      '<div class="fig-box' + (opts.min ? ' min' : '') + (opts.mid ? ' mid' : '') + (opts.rel ? ' fig-rel' : '') + '"' + ((opts.min || opts.mid) ? ' tabindex="0" role="region" aria-label="' + esc(title) + ', scrolls sideways on small screens"' : '') + '>' + inner + '</div>' +
      (cap ? '<figcaption class="fig-cap">' + cap + '</figcaption>' : '') + '</figure>';
  }
  function seg(name, opts, cur) {
    return '<div class="seg" role="group" aria-label="' + esc(name) + '">' + opts.map(function (o) { return '<button type="button" data-v="' + o[0] + '" aria-pressed="' + (o[0] === cur) + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>';
  }
  function bindSeg(root, fn) {
    var g = root.querySelector('.seg'); if (!g) return;
    g.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; g.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); fn(b.getAttribute('data-v')); });
  }

  var F = {};

  /* =================== EEG instrument (canvas) =================== */
  F.eeg = function (el, opts) {
    var hero = opts && opts.hero;
    el.innerHTML = '<figure class="scope' + (hero ? '' : ' band') + '" aria-labelledby="eegcap' + (++uid) + '">' +
      '<div class="scope-head"><span>CH AF3 · raw</span><span class="scope-state" aria-live="polite">signal clean</span></div>' +
      '<canvas role="img" aria-label="Simulated EEG. The upper trace is raw and picks up blink artifacts where you point. The lower trace is after artifact removal."></canvas>' +
      '<div class="scope-head scope-foot"><span class="pink" data-lab>CH AF3 · artifact removal on</span><span class="scope-ctl"><button type="button" class="switch" aria-pressed="true" data-rm><span class="knob" aria-hidden="true"></span>Removal</button><button type="button" class="ghost-btn" data-blink>Add blink</button><button type="button" class="ghost-btn" data-pause aria-pressed="false">Pause</button></span></div>' +
      '<figcaption id="eegcap' + uid + '">Point at the top trace (or tap it) to add a blink. Turn removal off to see what a decoder sees without the cleaning step. Simulated signal, not recorded data; it illustrates the idea behind <a href="research.html#e-emotif">Project Emotif</a>.</figcaption></figure>';
    var fig = el.firstChild, cv = fig.querySelector('canvas'), ctx = cv.getContext && cv.getContext('2d');
    if (!ctx) return;
    var stateEl = fig.querySelector('.scope-state'), rmBtn = fig.querySelector('[data-rm]'), lab = fig.querySelector('[data-lab]'), pauseBtn = fig.querySelector('[data-pause]');
    var W = 0, H = 0, SPAN = 6, now = 9, last = 0, running = false, visible = true, paused = false, raf = 0, removal = true, mix = .06, blinks = [], lastBlink = 0, C = {};
    function colors() { C.ink = cssVar(fig, '--band-ink') || '#f4efe9'; C.pink = cssVar(fig, '--pink') || '#ff4f8b'; C.rule = cssVar(fig, '--band-rule') || '#2d2930'; C.mute = cssVar(fig, '--band-ink-2') || '#b8afa9'; }
    function hash(n) { var x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }
    function noise(t) { var i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return hash(i) * (1 - u) + hash(i + 1) * u - .5; }
    function brain(t) { return .42 * Math.sin(2 * Math.PI * 9.6 * t) * (.6 + .4 * Math.sin(2 * Math.PI * .23 * t)) + .28 * Math.sin(2 * Math.PI * 4.1 * t + 1.3) + .18 * Math.sin(2 * Math.PI * 17.3 * t + .4) + .55 * noise(t * 22) + .35 * noise(t * 3.1 + 40); }
    function art(t) { var a = 0; for (var i = 0; i < blinks.length; i++) { var d = (t - blinks[i].t) / .085; if (d > -4 && d < 4) a += blinks[i].a * Math.exp(-d * d / 2); } var j = Math.sin(2 * Math.PI * .07 * t); if (j > .93) a += (j - .93) * 9 * (noise(t * 160) * 2); return a; }
    function tAt(x) { return now - SPAN * (1 - x / W); }
    function resize() { var dpr = Math.min(window.devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); draw(); }
    function trace(y0, amp, m, color, lw) { ctx.beginPath(); for (var x = 0; x <= W; x += 1.25) { var t = tAt(x), y = y0 - (brain(t) + m * art(t)) * amp; if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
    function draw() {
      if (!W) return;
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = C.rule; ctx.lineWidth = 1;
      var t0 = tAt(0), first = Math.ceil(t0 * 2) / 2;
      for (var t = first; t < now; t += .5) { var x = Math.round((t - t0) / SPAN * W) + .5; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(0, H / 2 + .5); ctx.lineTo(W, H / 2 + .5); ctx.stroke();
      ctx.fillStyle = C.pink; ctx.globalAlpha = .07; ctx.fillRect(W * (1 - 2 / SPAN), 0, W * 2 / SPAN, H); ctx.globalAlpha = 1;
      ctx.fillStyle = C.mute; ctx.font = '500 10px ui-monospace, monospace'; ctx.fillText('2 s WINDOW', W * (1 - 2 / SPAN) + 8, 14);
      var amp = H * .075;
      trace(H * .27, amp, 1, C.ink, 1.2);
      trace(H * .75, amp, mix, C.pink, 1.6);
      var edgeT = tAt(W * .5), hot = blinks.some(function (b) { return b.t > edgeT - 2.5; });
      var txt = hot ? (removal ? 'blink artifact, removed below' : 'blink artifact, passed to decoder') : 'signal clean';
      if (stateEl.textContent !== txt) { stateEl.textContent = txt; stateEl.classList.toggle('hot', hot); }
    }
    function frameFn(ts) { if (!running) return; var dt = last ? Math.min((ts - last) / 1000, .05) : 0; last = ts; now += dt; mix += ((removal ? .06 : 1) - mix) * Math.min(1, dt * 6); blinks = blinks.filter(function (b) { return b.t > now - SPAN - 1; }); draw(); raf = requestAnimationFrame(frameFn); }
    function start() { if (running || paused || RM.matches || !visible || D.hidden) return; running = true; last = 0; raf = requestAnimationFrame(frameFn); }
    function stop() { running = false; cancelAnimationFrame(raf); }
    function addBlink(t) { if (blinks.some(function (b) { return Math.abs(b.t - t) < .4; })) return; blinks.push({ t: t, a: 2.2 + Math.random() * .8 }); if (blinks.length > 30) blinks.shift(); if (!running) draw(); }
    function poke(e) { var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (y > r.height * .6) return; var st = performance.now(); if (st - lastBlink < 240) return; lastBlink = st; addBlink(tAt(x)); }
    cv.addEventListener('pointermove', poke); cv.addEventListener('pointerdown', poke);
    fig.querySelector('[data-blink]').addEventListener('click', function () { addBlink(tAt(W * (running ? .9 : .6))); });
    rmBtn.addEventListener('click', function () { removal = !removal; rmBtn.setAttribute('aria-pressed', removal ? 'true' : 'false'); lab.textContent = removal ? 'CH AF3 · artifact removal on' : 'CH AF3 · removal off (same as raw)'; if (!running) { mix = removal ? .06 : 1; draw(); } });
    pauseBtn.addEventListener('click', function () { paused = !paused; pauseBtn.setAttribute('aria-pressed', paused ? 'true' : 'false'); pauseBtn.textContent = paused ? 'Play' : 'Pause'; paused ? stop() : start(); });
    if (RM.matches) { pauseBtn.hidden = true; for (var k = 0; k < 2; k++) blinks.push({ t: now - 1.5 - k * 2.2, a: 2.5 }); }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; visible ? start() : stop(); }).observe(cv);
    D.addEventListener('visibilitychange', function () { D.hidden ? stop() : start(); });
    D.addEventListener('rj:theme', function () { colors(); draw(); });
    window.addEventListener('resize', resize);
    colors(); resize(); start();
  };

  /* =================== Emotif =================== */
  F['emotif-pipeline'] = function (el) {
    el.innerHTML = frame('Signal path, every 2-second window', diagram(250, {
      e: { x: 4, y: 30, w: 128, t: ['5-channel EEG', 'AF3 AF4 T7 T8 Pz'] },
      w: { x: 156, y: 30, w: 104, t: ['2 s window'] },
      m: { x: 284, y: 30, w: 152, t: ['Measure blink', 'and jaw, per electrode'], a: 1 },
      r: { x: 460, y: 30, w: 128, t: ['Regress out', 'face activity'], a: 1 },
      d: { x: 612, y: 30, w: 144, t: ['Decode', 'residual brain signal'] },
      v: { x: 460, y: 168, w: 296, t: ['Closed-loop 3D world', 'browser, or UE5 over OSC; sham control'] },
      p: { x: 4, y: 168, w: 128, t: ['Participant', 'wearing headset'] }
    }, [['e', 'w'], ['w', 'm'], ['m', 'r', 0, 1], ['r', 'd'], ['d', 'v'], ['v', 'p', 'light, weather, growth'], ['p', 'e']], '', '', 'Emotif pipeline: EEG, 2 second window, measure blink and jaw per electrode, regress out face activity, decode, closed-loop 3D world, back to the participant.'),
      '<b>Pink</b> marks the cleaning step every window passes through before decoding.', { min: true });
  };
  F['emotif-faceshare'] = function (el) {
    var modes = { std: [29, 36, 'Standard decoder'], clean: [6, 9, 'After face regression'] };
    el.innerHTML = frame('How much of the output is the face?', '<svg viewBox="0 0 520 170" role="img" aria-label="Face share of decoder output: 29 to 36 percent for the standard decoder, 6 to 9 percent after face regression, on 28 held-out participants."><g class="fs-axis"></g><rect class="fills" x="20" y="58" width="480" height="30" rx="2"/><rect class="fillp fs-bar" x="0" y="58" width="0" height="30" rx="2"/><text class="fs-read" x="20" y="38" style="font-family:var(--serif);font-size:26px"></text><text class="t2 fs-sub" x="20" y="128"></text><text class="tm" x="20" y="152">Range reported across tasks · 28 held-out GAMEEMO participants</text></svg>',
      'Within games, valence and arousal stayed above chance after cleaning (0.655 and 0.642 over 30 seconds), but not on games the model had not seen.', { ctl: seg('Decoder', [['std', 'Standard'], ['clean', 'Brain-only']], 'clean'), mid: true });
    var svg = el.querySelector('svg'), bar = svg.querySelector('.fs-bar'), read = svg.querySelector('.fs-read'), sub = svg.querySelector('.fs-sub'), ax = '';
    var X = function (p) { return 20 + p / 50 * 480; };
    for (var p = 0; p <= 50; p += 10) ax += '<line class="grid" x1="' + X(p) + '" x2="' + X(p) + '" y1="52" y2="94"/><text class="tm" x="' + X(p) + '" y="110" text-anchor="middle">' + p + '%</text>';
    svg.querySelector('.fs-axis').innerHTML = ax;
    function set(m) { var v = modes[m]; bar.setAttribute('x', X(v[0])); bar.setAttribute('width', X(v[1]) - X(v[0])); read.textContent = v[0] + '–' + v[1] + '% face'; sub.textContent = v[2]; }
    bar.style.transition = RM.matches ? 'none' : 'x .6s cubic-bezier(.2,.7,.2,1), width .6s cubic-bezier(.2,.7,.2,1)';
    set('std'); setTimeout(function () { set('clean'); }, 400);
    bindSeg(el, set);
  };
  F['emotif-stress'] = function (el) {
    var s = '';
    for (var i = 0; i < 17; i++) { var x = 30 + (i % 17) * 27, on = i < 13; s += '<circle cx="' + x + '" cy="50" r="9" class="' + (on ? 'fillp' : 'fillb') + '" stroke="' + (on ? 'none' : 'var(--ink-3)') + '" stroke-width="1.5"/>'; }
    el.innerHTML = frame('Within-person stress', '<svg viewBox="0 0 500 120" role="img" aria-label="13 of 17 people had higher brain-only stress output for a horror video than relaxing music.">' + s + '<text x="22" y="96" style="font-family:var(--serif);font-size:20px">13 of 17 people</text><text class="t2" x="190" y="96">higher for a horror video than relaxing music</text><text class="tm" x="22" y="114">Wilcoxon p = 0.002 · dots show the count, not individual order</text></svg>', 'Unlike the standard decoder, the brain-only output did not simply track elapsed time.', { mid: true });
  };
  F['emotif-leak'] = function (el) {
    var X = function (p) { return 210 + p / 100 * 290; }, ax = '';
    for (var p = 0; p <= 100; p += 25) ax += '<line class="grid" x1="' + X(p) + '" x2="' + X(p) + '" y1="20" y2="150"/><text class="tm" x="' + X(p) + '" y="168" text-anchor="middle">' + p + '%</text>';
    el.innerHTML = frame('Auditing the depression claims', '<svg viewBox="0 0 520 180" role="img" aria-label="Published claims: over 90 percent. Same person in training and test: 82 to 92 percent. Tested only on new people, brain only: at chance.">' + ax +
      '<text x="0" y="44" class="t2">Published claims</text><line class="la" x1="' + X(90) + '" x2="' + X(100) + '" y1="40" y2="40" marker-end="url(#apL)"/><circle cx="' + X(90) + '" cy="40" r="4" class="fillp"/><text x="' + (X(90) - 8) + '" y="44" text-anchor="end" class="tp" style="font-size:12px">over 90%</text>' +
      '<text x="0" y="88" class="t2">Same person in train and test</text><rect class="fillp" x="' + X(82) + '" y="76" width="' + (X(92) - X(82)) + '" height="18" rx="2"/><text x="' + (X(82) - 8) + '" y="89" text-anchor="end" style="font-size:12px">82–92%</text>' +
      '<text x="0" y="132" class="t2">New people, brain only</text><text x="' + X(0) + '" y="132" style="font-family:var(--serif);font-size:17px">at chance</text>' +
      '<defs><marker id="apL" class="ahp" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs></svg>',
      'Depression, anxiety, and sleepiness were at chance from the brain alone on new people. Letting one person\'s windows into both training and test inflated the same data to 82–92%.', { mid: true });
  };

  /* =================== City of Hope =================== */
  F['coh-funnel'] = function (el) {
    var max = 202312, w = function (n) { return n / max * 470; };
    el.innerHTML = frame('From grid to cells', '<svg viewBox="0 0 520 190" role="img" aria-label="202,312 cells reconstructed, filtered to about 172,750 after pathology registration and LuCA annotation. Median 70 UMIs per cell.">' +
      '<text class="tm" x="20" y="22">StarDist nuclei + bin2cell</text><rect class="fills" x="20" y="30" width="' + w(202312) + '" height="34" rx="2"/><text x="30" y="53" style="font-family:var(--serif);font-size:18px">202,312 cells</text>' +
      '<text class="tm" x="20" y="96">Pathology registration + LuCA annotation</text><rect class="fillp" x="20" y="104" width="' + w(172750) + '" height="34" rx="2"/><text x="30" y="127" style="font-family:var(--serif);font-size:18px;fill:var(--on-pink)">about 172,750 cells</text>' +
      '<text class="t2" x="20" y="166">Median 70 UMIs per cell: enough for broad typing, too sparse for per-cell exhaustion markers.</text></svg>',
      'Visium HD measures expression on 2-micrometer squares, smaller than a cell, so cells have to be rebuilt first.', { mid: true });
  };
  F['coh-distance'] = function (el) {
    var X = function (u) { return 40 + u / 45 * 440; }, ax = '';
    for (var u = 0; u <= 45; u += 5) ax += '<line class="grid" x1="' + X(u) + '" x2="' + X(u) + '" y1="132" y2="140"/><text class="tm" x="' + X(u) + '" y="156" text-anchor="middle">' + u + '</text>';
    el.innerHTML = frame('CD8 T cell to nearest tumor cell', '<svg viewBox="0 0 520 190" role="img" aria-label="Median distance from CD8 T cells to the nearest tumor cell: 14 micrometers in G2 tumor, 37 in G3. Dashed line marks 25 micrometers.">' +
      '<line class="ln" x1="' + X(0) + '" x2="' + X(45) + '" y1="132" y2="132"/>' + ax + '<text class="tm" x="' + X(45) + '" y="174" text-anchor="end">micrometers</text>' +
      '<line class="ds" x1="' + X(25) + '" x2="' + X(25) + '" y1="20" y2="132"/><text class="tm" x="' + (X(25) + 6) + '" y="28">25 µm</text>' +
      '<g class="tumor"><circle cx="' + X(0) + '" cy="88" r="14" class="fills" stroke="var(--ink-2)"/><circle cx="' + (X(0) - 10) + '" cy="64" r="10" class="fills" stroke="var(--ink-2)"/><circle cx="' + (X(0) - 12) + '" cy="108" r="9" class="fills" stroke="var(--ink-2)"/><text class="tm" x="' + (X(0) - 22) + '" y="40">tumor</text></g>' +
      '<g class="cd8" style="transition:transform .6s cubic-bezier(.2,.7,.2,1)"><circle cx="0" cy="88" r="9" class="fillp"/><text class="tp" x="0" y="72" text-anchor="middle" style="font-size:12px">CD8</text></g>' +
      '<line class="la cdl" x1="' + (X(0) + 14) + '" x2="0" y1="88" y2="88" stroke-dasharray="3 3"/>' +
      '<text class="cd-read" x="' + X(45) + '" y="56" text-anchor="end" style="font-family:var(--serif);font-size:24px"></text></svg>',
      'Medians from one tissue section; the cells are drawn schematically, the distances to scale. From the tumor\'s side both grades looked alike: most tumor cells had no CD8 cell within 25 micrometers.',
      { ctl: seg('Tumor grade', [['G2', 'G2'], ['G3', 'G3']], 'G2'), illus: 'Schematic cells', mid: true });
    var svg = el.querySelector('svg'), g = svg.querySelector('.cd8'), ln = svg.querySelector('.cdl'), rd = svg.querySelector('.cd-read');
    if (RM.matches) g.style.transition = 'none';
    function set(v) { var d = v === 'G2' ? 14 : 37; g.style.transform = 'translateX(' + X(d) + 'px)'; ln.setAttribute('x2', X(d) - 9); rd.textContent = v + ': median ' + d + ' µm'; }
    set('G2'); bindSeg(el, set);
  };

  /* =================== Kresling origami fold =================== */
  function kreslingSvg(t, n, units, Wd, Ht, withCore) {
    var R = 1, h0 = 1.1, phi0 = 20 * Math.PI / 180, L2 = h0 * h0 + 2 * (1 - Math.cos(phi0));
    var h = h0 * (1 - .93 * t), phi = Math.acos(Math.max(-1, 1 - (L2 - h * h) / 2));
    var S = Math.min(Wd * .32, Ht / (units * h0 * .95 + .9)), cx = Wd / 2, base = Ht - S * .45, el = .42, rot = -.35;
    function P(i, k) { var a = 2 * Math.PI * i / n + k * phi + rot; return { x: Math.cos(a), y: Math.sin(a), z: k * h }; }
    function pr(p) { return [cx + S * p.x, base - S * p.z - S * el * p.y]; }
    var faces = [];
    for (var k = 0; k < units; k++) for (var i = 0; i < n; i++) {
      var b0 = P(i, k), b1 = P(i + 1, k), t0 = P(i, k + 1), t1 = P(i + 1, k + 1);
      faces.push({ pts: [b0, b1, t0], d: (b0.y + b1.y + t0.y) / 3 }, { pts: [b1, t1, t0], d: (b1.y + t1.y + t0.y) / 3 });
    }
    faces.sort(function (a, b) { return b.d - a.d; });
    var s = '';
    if (withCore) {
      var topZ = units * h, rc = .45, cy0 = base, cy1 = base - S * topZ;
      s += '<g opacity=".9"><rect x="' + (cx - S * rc) + '" y="' + cy1 + '" width="' + (2 * S * rc) + '" height="' + Math.max(1, cy0 - cy1) + '" class="fillp" opacity=".28"/><ellipse cx="' + cx + '" cy="' + cy0 + '" rx="' + S * rc + '" ry="' + S * rc * el + '" class="fillp" opacity=".35"/><ellipse cx="' + cx + '" cy="' + cy1 + '" rx="' + S * rc + '" ry="' + S * rc * el + '" class="fillp" opacity=".5"/></g>';
    }
    faces.forEach(function (f) {
      var front = f.d < 0, q = f.pts.map(pr);
      s += '<path d="M' + q.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') + 'Z" style="fill:var(--surface-2);fill-opacity:' + (front ? .78 : .25) + ';stroke:var(' + (front ? '--ink' : '--ink-3') + ');stroke-width:' + (front ? 1.1 : .7) + ';stroke-linejoin:round"' + (front ? '' : ' stroke-dasharray="3 3"') + '/>';
    });
    return s;
  }
  F.kresling = function (el, opts) {
    var compact = opts && opts.compact;
    el.innerHTML = frame('Kresling units, fold them', '<svg viewBox="0 0 520 300" role="img" aria-label="Interactive drawing of a stack of two Kresling origami units with a core, folding as the slider moves."><g class="kr"></g><text class="tm kr-lab" x="16" y="22"></text><text class="t2" x="16" y="286">Soybean oil core (pink) inside the frame</text></svg>' +
      '<div class="range" style="margin-top:8px"><label for="kr' + (++uid) + '">Fold <output>20%</output></label><input id="kr' + uid + '" type="range" min="0" max="100" value="20" aria-valuetext="20 percent folded"></div>',
      'Idealized geometry: each unit twists as it collapses because its crease lengths stay fixed. The real frame with its soybean oil core reached 0.841 N of radial force, a 1,600% rise in rigidity.', { illus: 'Illustration' });
    var g = el.querySelector('.kr'), inp = el.querySelector('input'), out = el.querySelector('output'), lb = el.querySelector('.kr-lab');
    function set(v) { var t = v / 100; g.innerHTML = kreslingSvg(t, 6, 2, 520, 262, true); out.textContent = v + '%'; inp.setAttribute('aria-valuetext', v + ' percent folded'); inp.style.setProperty('--fill', v + '%'); lb.textContent = v < 8 ? 'Deployed' : v > 92 ? 'Folded flat' : 'Folding'; }
    inp.addEventListener('input', function () { set(+inp.value); });
    set(20);
    if (!RM.matches && !compact && 'IntersectionObserver' in window) {
      var done = false; new IntersectionObserver(function (es, o) { if (es[0].isIntersecting && !done) { done = true; o.disconnect(); var v = 20, dir = 1, steps = 0; var iv = setInterval(function () { v += dir * 2; if (v >= 70) dir = -1; if (v <= 20 && dir < 0) { clearInterval(iv); } set(v); inp.value = v; if (++steps > 60) clearInterval(iv); }, 24); } }).observe(el);
    }
  };
  F['swarm-workflow'] = function (el) {
    el.innerHTML = frame('Design, simulate, validate', diagram(210, {
      k: { x: 4, y: 24, w: 170, t: ['Kresling frame', 'soybean oil core'], a: 1 },
      s: { x: 206, y: 24, w: 200, t: ['SOFA digital twin', 'matrix vectorization'], a: 1 },
      v: { x: 438, y: 24, w: 318, t: ['Validated against', 'Stanford EchoNet-Dynamic'] },
      r: { x: 206, y: 130, w: 550, t: ['0.841 N radial force', 'rigidity up 1,600%; OCSEF 2026 Honorable Mention'] }
    }, [['k', 's'], ['s', 'v'], ['s', 'r']], '', '', 'Workflow: Kresling frame with soybean oil core, SOFA finite element digital twin, validated against EchoNet-Dynamic, result 0.841 N radial force.'), '<b>Pink</b>: the parts I designed and built.', { min: true });
  };

  /* =================== Space settlement =================== */
  F['nss-systems'] = function (el) {
    var L = ['Docking', 'Launch', 'Spacecraft storage', 'Magnetic rail launch', '6-DOF dual-arm stabilizer'], Rr = ['Healthcare', 'Society'];
    var N = { hub: { x: 300, y: 95, w: 180, h: 70, t: ['Settlement', '10,000 residents'] } }, pre = '';
    L.forEach(function (t, i) { N['l' + i] = { x: 4, y: 10 + i * 50, w: 232, h: 40, a: 1, t: [t] }; pre += '<line class="ln" x1="236" y1="' + (30 + i * 50) + '" x2="256" y2="' + (30 + i * 50) + '"/>'; });
    Rr.forEach(function (t, i) { N['r' + i] = { x: 544, y: 85 + i * 50, w: 212, h: 40, a: 1, t: [t] }; pre += '<line class="ln" x1="524" y1="' + (105 + i * 50) + '" x2="544" y2="' + (105 + i * 50) + '"/>'; });
    pre += '<line class="ln" x1="256" y1="30" x2="256" y2="230"/><line class="ln" x1="256" y1="130" x2="296" y2="130"/><line class="ln" x1="524" y1="105" x2="524" y2="155"/><line class="ln" x1="524" y1="130" x2="484" y2="130"/>';
    el.innerHTML = frame('Systems I designed', diagram(260, N, [], pre, '<text class="tm" x="544" y="66">Human systems</text><text class="tm" x="4" y="256">Transport systems</text>', 'Settlement systems I designed: docking, launch, spacecraft storage, magnetic rail launch, dual-arm stabilizer, healthcare, and society.'), '<b>Pink</b> boxes are mine; co-authors wrote the rest of the 50-page paper.', { min: true });
  };

  /* =================== Flexiv =================== */
  F['flexiv-rig'] = function (el) {
    el.innerHTML = frame('Characterization method', diagram(230, {
      m: { x: 4, y: 20, w: 170, t: ['Custom mount', '3D-printed'], a: 1 },
      s: { x: 206, y: 20, w: 160, t: ['Tactile sensor', 'under repeated load'] },
      l: { x: 398, y: 20, w: 170, t: ['SDK logging', 'live sensor data'], a: 1 },
      r: { x: 600, y: 20, w: 156, t: ['Formal', 'characterization report'], a: 1 },
      t: { x: 206, y: 130, w: 550, t: ['Measured for', 'repeatability · drift · hysteresis · uniformity'] }
    }, [['m', 's'], ['s', 'l'], ['l', 'r'], ['s', 't']], '', '', 'Method: custom 3D-printed mount, sensor under repeated load, SDK logging, characterization report; measured repeatability, drift, hysteresis, uniformity.'), 'Methods only. The sensors and their results are confidential.', { min: true });
  };

  /* =================== Breathing Ground =================== */
  F.breathing = function (el) {
    var cols = 16, rows = 9, cells = '', stations = '';
    var rnd = (function () { var s = 11; return function () { s = s * 16807 % 2147483647; return s / 2147483647; }; })();
    var C = [];
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var x = 20 + c * 18 + r * 4, y = 30 + r * 18, dx = (c - 9) / 6, dy = (r - 4.5) / 3.2, bowl = Math.exp(-(dx * dx + dy * dy)), inside = Math.abs(dx) < 1.45 && Math.abs(dy) < 1.4;
      if (!inside) continue;
      C.push({ x: x, y: y, trend: bowl, amp: .4 + .6 * rnd(), ph: rnd() * .6 });
    }
    C.forEach(function (q, i) { cells += '<rect data-i="' + i + '" x="' + q.x + '" y="' + q.y + '" width="16" height="16" rx="1"/>'; });
    var st = [[70, 60], [110, 150], [150, 80], [190, 120], [230, 50], [250, 170], [290, 90], [320, 140], [130, 115], [210, 175], [270, 60], [90, 100], [175, 45]];
    st.forEach(function (p) { stations += '<path d="M' + p[0] + ' ' + (p[1] - 6) + 'l6 10h-12z" class="strk" style="fill:var(--bg);stroke-width:1.4"/>'; });
    el.innerHTML = frame('Seasonal versus long-term motion', '<svg viewBox="0 0 720 260" role="img" aria-label="Schematic of the valley: grid cells colored by ground motion, with 13 GPS station markers, and a time series that separates a seasonal cycle from a long-term sinking trend.">' +
      '<text class="tm" x="20" y="20">Valley floor, schematic</text><g class="bg-cells">' + cells + '</g>' + stations +
      '<text class="tm" x="20" y="232">13 GPS stations (triangles), positions schematic</text>' +
      '<g transform="translate(420 30)"><text class="tm" x="0" y="-10">One location over the first year</text><line class="grid" x1="0" x2="280" y1="80" y2="80"/><line class="ln" x1="0" x2="0" y1="0" y2="170"/><line class="ln" x1="0" x2="280" y1="170" y2="170"/>' +
      '<path class="bg-line la" d=""/><path class="bg-ghost ds" d=""/><circle class="bg-dot fillp" r="5"/><text class="tm" x="0" y="190">Months</text><text class="tm" x="-4" y="84" text-anchor="end">0</text><text class="t2 bg-name" x="280" y="-10" text-anchor="end"></text></g></svg>' +
      '<div class="range" style="margin-top:8px"><label for="bgm' + (++uid) + '">Month <output>1</output></label><input id="bgm' + uid + '" type="range" min="0" max="11" value="0"></div>',
      'A schematic of what the app separates, not NISAR data. The real map was built from 26 NISAR passes and agreed with 13 GPS stations within about 1.8 cm.',
      { ctl: seg('Signal', [['both', 'Combined'], ['season', 'Seasonal'], ['trend', 'Long-term']], 'both'), illus: 'Schematic', min: true });
    var svg = el.querySelector('svg'), rects = svg.querySelectorAll('.bg-cells rect'), line = svg.querySelector('.bg-line'), ghost = svg.querySelector('.bg-ghost'), dot = svg.querySelector('.bg-dot'), nm = svg.querySelector('.bg-name');
    var inp = el.querySelector('input'), out = el.querySelector('output'), mode = 'both', month = 0;
    function val(q, m, md) { var s = q.amp * Math.sin(2 * Math.PI * (m / 12 + q.ph)), t = -q.trend * m / 11 * 1.6; return md === 'season' ? s : md === 'trend' ? t : s * .55 + t; }
    function series(md) { var q = { amp: 1, ph: 0, trend: 1 }, d = ''; for (var m = 0; m <= 11; m += .25) { var v = val(q, m, md); d += (m ? 'L' : 'M') + (m / 11 * 280).toFixed(1) + ' ' + (80 - v * 45).toFixed(1); } return d; }
    function paint() {
      rects.forEach(function (r, i) {
        var v = val(C[i], month, mode), a = Math.min(1, Math.abs(v) / 1.2);
        r.style.fill = v < 0 ? 'var(--pink)' : 'var(--ink-2)'; r.style.fillOpacity = (.1 + a * .85).toFixed(2);
      });
      line.setAttribute('d', series(mode)); ghost.setAttribute('d', mode === 'both' ? '' : series('both'));
      var q = { amp: 1, ph: 0, trend: 1 }, v = val(q, month, mode); dot.setAttribute('cx', month / 11 * 280); dot.setAttribute('cy', 80 - v * 45);
      nm.textContent = mode === 'season' ? 'seasonal rise and fall' : mode === 'trend' ? 'long-term sinking' : 'what the radar sees: both';
      out.textContent = month + 1; inp.style.setProperty('--fill', (month / 11 * 100) + '%');
    }
    inp.addEventListener('input', function () { month = +inp.value; paint(); });
    bindSeg(el, function (v) { mode = v; paint(); });
    paint();
  };

  /* =================== Renata, AIMI, leukemia =================== */
  F.renata = function (el) {
    el.innerHTML = frame('The idea', diagram(220, {
      b: { x: 4, y: 24, w: 190, t: ['Secondary bile acids', 'post-cholecystectomy'] },
      p: { x: 238, y: 24, w: 250, t: ['Engineered probiotic', 'expresses a sulfonation operon'] },
      d: { x: 532, y: 24, w: 224, t: ['Detoxified', 'bile acids'] },
      h: { x: 238, y: 134, w: 250, t: ['Human Practices', 'outreach: my part'], a: 1 }
    }, [['b', 'p'], ['p', 'd'], ['h', 'p', '', 1]], '', '', 'Team Renata concept: an engineered probiotic expressing a sulfonation operon detoxifies secondary bile acids. My part was Human Practices.'), 'Teammates did the wet lab. <b>Pink</b> is my part.', { min: true });
  };
  F.aimi = function (el) {
    el.innerHTML = frame('Pipeline', diagram(210, {
      x: { x: 4, y: 24, w: 130, t: ['Chest X-ray'] },
      c: { x: 158, y: 24, w: 160, t: ['ResNet-18', 'classify'] },
      f: { x: 342, y: 24, w: 190, t: ['Faster R-CNN', 'find the region'] },
      s: { x: 556, y: 24, w: 200, t: ['MedSAM', 'outline it'] },
      a: { x: 158, y: 128, w: 598, t: ['Bias audit', 'by age, sex, and imaging view'] }
    }, [['x', 'c'], ['c', 'f'], ['f', 's'], ['f', 'a']], '', '', 'Pneumonia pipeline: chest X-ray, ResNet-18 classification, Faster R-CNN detection, MedSAM segmentation, bias audit by age, sex and view.'), 'Built with an 8-person team in a two-week virtual program.', { min: true });
  };
  F.leukemia = function (el) {
    el.innerHTML = frame('Pipeline', diagram(110, {
      i: { x: 4, y: 24, w: 200, t: ['Blood smear image'] },
      r: { x: 280, y: 24, w: 200, t: ['ResNet classifier'], a: 1 },
      j: { x: 556, y: 24, w: 200, t: ['NVIDIA Jetson', 'on-device'] }
    }, [['i', 'r'], ['r', 'j']], '', '', 'Blood smear image to ResNet classifier to NVIDIA Jetson.'), 'Earned my NVIDIA Jetson AI Specialist certification, August 2024.', { min: true });
  };

  /* =================== NeuroTendrils =================== */
  F['nt-arch'] = function (el) {
    el.innerHTML = frame('Suite architecture', diagram(270, {
      h: { x: 16, y: 44, w: 104, t: ['EEG', 'headset'] },
      f: { x: 144, y: 44, w: 120, t: ['NeuroFlow', 'cleaning'] },
      s: { x: 288, y: 44, w: 136, t: ['NeuroStudio', 'trains SCCNet'] },
      g: { x: 448, y: 18, w: 170, h: 116, a: 1, t: ['Safety gate', 'confidence threshold', 'prediction agreement', 'cooldown', 'emergency stop'] },
      a: { x: 642, y: 44, w: 104, t: ['Robot', 'arm'] },
      hub: { x: 144, y: 196, w: 280, t: ['NeuroTendrils Hub', 'shared data registry'] },
      l: { x: 448, y: 196, w: 298, t: ['NeuroLearn', 'education app, classroom kits'] }
    }, [['h', 'f'], ['f', 's'], ['s', 'g'], ['g', 'a', 0, 1]], '<rect class="ds" x="4" y="6" width="752" height="140" rx="4"/><text class="tm" x="12" y="172">Desktop app: Rust/Tauri · React/TypeScript · Python sidecar · data stays on the machine</text>', '', 'NeuroTendrils Suite: EEG headset to NeuroFlow to NeuroStudio to a safety gate with four checks to a robot arm; Hub and NeuroLearn alongside.'),
      'The <b>safety gate</b> must pass all four checks before a decoded command reaches the arm.', { min: true });
  };
  F['safety-gate'] = function (el) {
    var id = ++uid;
    el.innerHTML = frame('Safety gate simulator', '<div class="gate">' +
      '<div class="gate-ctl">' +
      '<div class="range"><label for="gc' + id + '">Decoder confidence <output data-o="c">72%</output></label><input id="gc' + id + '" data-k="c" type="range" min="0" max="100" value="72"></div>' +
      '<div class="range"><label for="ga' + id + '">Recent predictions that agree <output data-o="a">4 of 5</output></label><input id="ga' + id + '" data-k="a" type="range" min="0" max="5" value="4"></div>' +
      '<div class="gate-btns"><button type="button" class="btn" data-send>Send "grip" command</button><button type="button" class="btn stop" data-stop aria-pressed="false">Emergency stop</button></div>' +
      '</div><div><ul class="gate-checks" aria-live="polite">' +
      '<li><span>Confidence above threshold (example: 70%)</span><span class="st" data-c="c"></span></li>' +
      '<li><span>Predictions agree (example: 4 of 5)</span><span class="st" data-c="a"></span></li>' +
      '<li><span>Cooldown since last command (example: 3 s)</span><span class="st" data-c="t"></span></li>' +
      '<li><span>Emergency stop released</span><span class="st" data-c="e"></span></li></ul>' +
      '<p class="gate-out" data-out></p>' +
      '<svg viewBox="0 0 260 90" aria-hidden="true" style="width:100%;max-width:300px;margin-top:8px"><line class="ln" x1="20" y1="80" x2="240" y2="80"/><rect x="40" y="64" width="30" height="16" class="fills" stroke="var(--ink-2)"/><g class="arm" style="transform-origin:55px 64px;transition:transform .4s"><line x1="55" y1="64" x2="135" y2="30" class="strk" stroke-width="5" stroke-linecap="round"/><g class="claw" style="transition:transform .3s"><line x1="135" y1="30" x2="160" y2="22" class="strk" stroke-width="3" stroke-linecap="round"/><line x1="135" y1="30" x2="160" y2="42" class="strk" stroke-width="3" stroke-linecap="round"/></g></g><circle cx="170" cy="32" r="7" class="fillp arm-obj"/></svg>' +
      '</div></div>',
      'An illustration of how the Suite gates a decoded command: all four checks must pass. Threshold, agreement window, and cooldown values here are examples for the demo, not the Suite\'s settings.', { illus: 'Illustration' });
    var S = { c: 72, a: 4, stop: false, until: 0 }, out = el.querySelector('[data-out]'), send = el.querySelector('[data-send]'), stopB = el.querySelector('[data-stop]'), arm = el.querySelector('.arm'), timer = 0;
    function cd() { return Math.max(0, (S.until - Date.now()) / 1000); }
    function checks() { return { c: S.c >= 70, a: S.a >= 4, t: cd() === 0, e: !S.stop }; }
    function paint(msg) {
      var k = checks();
      Object.keys(k).forEach(function (x) { var s = el.querySelector('[data-c="' + x + '"]'); s.textContent = k[x] ? 'pass' : (x === 't' ? 'wait ' + cd().toFixed(1) + ' s' : 'block'); s.className = 'st ' + (k[x] ? 'ok' : 'no'); });
      var all = k.c && k.a && k.t && k.e;
      if (msg) { out.textContent = msg; out.className = 'gate-out ' + (msg.indexOf('sent') > -1 ? 'pass' : 'block'); }
      else { out.textContent = all ? 'Gate open: a command would pass.' : 'Gate closed: commands are held.'; out.className = 'gate-out ' + (all ? 'pass' : 'block'); }
    }
    el.querySelectorAll('input[type=range]').forEach(function (inp) {
      inp.style.setProperty('--fill', (inp.value / inp.max * 100) + '%');
      inp.addEventListener('input', function () { var k = inp.getAttribute('data-k'); S[k] = +inp.value; inp.style.setProperty('--fill', (inp.value / inp.max * 100) + '%'); el.querySelector('[data-o="' + k + '"]').textContent = k === 'c' ? inp.value + '%' : inp.value + ' of 5'; paint(); });
    });
    send.addEventListener('click', function () {
      var k = checks();
      if (k.c && k.a && k.t && k.e) {
        S.until = Date.now() + 3000; arm.style.transform = 'rotate(-8deg)'; setTimeout(function () { arm.style.transform = ''; }, 500);
        paint('Command sent to the arm.'); clearInterval(timer); timer = setInterval(function () { paint(cd() > 0 ? 'Command sent. Cooling down.' : null); if (cd() === 0) clearInterval(timer); }, 100);
      } else paint('Blocked: ' + Object.keys(k).filter(function (x) { return !k[x]; }).map(function (x) { return { c: 'low confidence', a: 'predictions disagree', t: 'still cooling down', e: 'emergency stop is on' }[x]; }).join(', ') + '.');
    });
    stopB.addEventListener('click', function () { S.stop = !S.stop; stopB.setAttribute('aria-pressed', S.stop ? 'true' : 'false'); stopB.textContent = S.stop ? 'Release stop' : 'Emergency stop'; paint(); });
    paint();
  };

  /* =================== BioShip voyage map =================== */
  F['bioship-map'] = function (el) {
    var seed = 7, rnd = function () { return (seed = seed * 16807 % 2147483647) / 2147483647; }, pts = [], g = '';
    for (var c = 0; c < 10; c++) {
      var cx = 48 + c * 74;
      g += '<rect x="' + (cx - 32) + '" y="24" width="64" height="168" rx="6" class="' + (c % 2 ? 'fills' : 'fillb') + '" stroke="var(--rule)"/><text class="tm" x="' + cx + '" y="214" text-anchor="middle">Sea ' + (c + 1) + '</text>';
      var col = [56, 108, 160].map(function (y) { return [cx + (rnd() - .5) * 20, y + (rnd() - .5) * 14, c + 1]; });
      (c % 2 ? col.reverse() : col).forEach(function (p) { pts.push(p); });
    }
    var path = '<polyline class="la" stroke-dasharray="6 5" points="' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '"/>';
    var isl = pts.map(function (p, i) { return '<g class="island" tabindex="0" role="img" aria-label="Island ' + (i + 1) + ', Sea ' + p[2] + '" data-i="' + i + '"><circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="9"/></g>'; }).join('');
    var ship = '<g class="ship" style="transition:transform .5s cubic-bezier(.2,.7,.2,1)"><path d="M-12 -18h24l-5 7h-14z" class="fillp"/><line x1="0" y1="-18" x2="0" y2="-32" class="strk" stroke-width="1.4"/><path d="M0 -32l9 7h-9z" class="fills" stroke="var(--ink-2)"/></g>';
    el.innerHTML = frame('The voyage: 30 islands in 10 seas', '<svg viewBox="0 0 760 230" aria-label="BioShip voyage map. Hover or focus an island to see its number and sea.">' + g + path + isl + ship + '</svg><div class="figtip" aria-hidden="true"></div>',
      'Hover, tap, or tab through the islands. Each island in the game is a set of questions; the full game has 1,225 of them.', { min: true, rel: true });
    var box = el.querySelector('.fig-box'), tip = el.querySelector('.figtip'), shipG = el.querySelector('.ship'), svg = el.querySelector('svg');
    if (RM.matches) shipG.style.transition = 'none';
    function sail(i) { var p = pts[i]; shipG.style.transform = 'translate(' + p[0] + 'px,' + p[1] + 'px)'; }
    function show(g) {
      var i = +g.getAttribute('data-i'), p = pts[i], r = svg.getBoundingClientRect(), br = box.getBoundingClientRect(), k = r.width / 760;
      tip.textContent = 'Island ' + (i + 1) + ', Sea ' + p[2];
      tip.style.left = (r.left - br.left + box.scrollLeft + p[0] * k) + 'px'; tip.style.top = (r.top - br.top + p[1] * k) + 'px';
      tip.classList.add('show'); el.querySelectorAll('.island.on').forEach(function (x) { x.classList.remove('on'); }); g.classList.add('on'); sail(i);
    }
    function hide() { tip.classList.remove('show'); }
    el.querySelectorAll('.island').forEach(function (g) {
      g.addEventListener('mouseenter', function () { show(g); }); g.addEventListener('focus', function () { show(g); });
      g.addEventListener('click', function () { show(g); }); g.addEventListener('mouseleave', hide); g.addEventListener('blur', hide);
    });
    sail(0);
  };

  /* =================== Small build diagrams =================== */
  F.robosub = function (el) {
    el.innerHTML = frame('Where my code sits', diagram(110, {
      c: { x: 4, y: 24, w: 200, t: ['ZED 2i cameras', 'stereo images'] },
      v: { x: 280, y: 24, w: 200, a: 1, t: ['Computer vision', 'my software'] },
      s: { x: 556, y: 24, w: 200, t: ['Autonomous', 'submarine'] }
    }, [['c', 'v'], ['v', 's', 0, 1]], '', '', 'RoboSub: ZED 2i stereo cameras feed my computer vision software, which drives the autonomous submarine.'), '<b>Pink</b> is my part.', { min: true });
  };
  F.drone = function (el) {
    el.innerHTML = frame('Where my code sits', diagram(110, {
      c: { x: 4, y: 24, w: 200, a: 1, t: ['Flight logic', 'my code'] },
      d: { x: 280, y: 24, w: 200, t: ['Drone', 'flies autonomously'] },
      r: { x: 556, y: 24, w: 200, t: ['REC Foundation', 'competition'] }
    }, [['c', 'd', 0, 1], ['d', 'r']], '', '', 'Aerial Drone: my autonomous flight logic runs the drone in competition.'), '<b>Pink</b> is my part.', { min: true });
  };
  F['tweb-flow'] = function (el) {
    el.innerHTML = frame('How a commission moves', diagram(110, {
      c: { x: 4, y: 24, w: 200, t: ['Client', 'commissions a site'] },
      t: { x: 280, y: 24, w: 200, a: 1, t: ['Student team', 'designs and builds'] },
      d: { x: 556, y: 24, w: 200, t: ['Delivered site', '23 new clients, fall 2026'] }
    }, [['c', 't'], ['t', 'd']], '', '', 'TWEB: a client commissions a site, a student team builds it, the site is delivered.'), 'The studio I run as president.', { min: true });
  };

  /* =================== Cover art for tiles =================== */
  function waveD(w, h, y0, amp, seed, spiky) {
    var d = '', s = seed;
    for (var x = 0; x <= w; x += 3) { s = (s * 9301 + 49297) % 233280; var n = s / 233280 - .5; var y = y0 + Math.sin(x / 9) * amp * .5 + Math.sin(x / 3.3) * amp * .25 + n * amp * .6; if (spiky && x > w * .45 && x < w * .52) y -= amp * 3 * Math.sin((x - w * .45) / (w * .07) * Math.PI); d += (x ? 'L' : 'M') + x + ' ' + y.toFixed(1); }
    return d;
  }
  var ART = {
    emotif: function () { return '<path d="' + waveD(400, 250, 95, 16, 3, true) + '" class="ln" stroke-width="1.4"/><path d="' + waveD(400, 250, 170, 16, 3, false) + '" class="la"/><rect x="250" y="40" width="110" height="170" class="fillp" opacity=".08"/>'; },
    neurotendrils: function () { return '<path d="' + waveD(400, 250, 125, 22, 8, false) + '" class="ln"/><g>' + [150, 175, 200, 225].map(function (x, i) { return '<rect x="' + x + '" y="60" width="10" height="130" rx="2" class="' + (i === 3 ? 'fillp' : 'fills') + '" stroke="var(--ink-2)"/>'; }).join('') + '</g><path d="M260 125h100" class="la" stroke-width="2.4"/><circle cx="360" cy="125" r="8" class="fillp"/>'; },
    bioship: function () { var s = '', p = []; for (var i = 0; i < 10; i++) { p.push([30 + i * 38, 125 + Math.sin(i * 1.3) * 60]); } s += '<polyline class="la" stroke-dasharray="5 5" points="' + p.map(function (q) { return q.join(','); }).join(' ') + '"/>'; p.forEach(function (q, i) { s += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + (i === 0 ? 9 : 7) + '" class="' + (i === 0 ? 'fillp' : 'fillb') + '" stroke="var(--ink-2)"/>'; }); return s; },
    breathing: function () { var s = ''; for (var i = 7; i > 0; i--) s += '<ellipse cx="200" cy="125" rx="' + (i * 26) + '" ry="' + (i * 14) + '" fill="none" stroke="' + (i < 3 ? 'var(--pink)' : 'var(--rule-strong)') + '" stroke-width="1.2"/>'; return s + '<circle cx="200" cy="125" r="6" class="fillp"/>'; },
    swarm: function () { return '<g transform="translate(100 0)">' + kreslingSvg(.35, 6, 3, 200, 240, true) + '</g>'; },
    nss: function () { return '<ellipse cx="200" cy="125" rx="140" ry="44" fill="none" stroke="var(--ink-2)" stroke-width="10" opacity=".5"/><ellipse cx="200" cy="125" rx="140" ry="44" fill="none" stroke="var(--ink)" stroke-width="1.2"/><line x1="200" y1="125" x2="200" y2="40" class="ln"/><rect x="186" y="30" width="28" height="14" class="fillp"/><path d="M60 125L20 125" class="la"/><path d="M340 125h40" class="la"/>'; },
    robosub: function () { return '<path d="M110 140q0 -30 40 -30h120q40 0 40 30q0 30 -40 30h-120q-40 0 -40 -30z" class="fills" stroke="var(--ink-2)"/><rect x="180" y="92" width="40" height="18" class="fills" stroke="var(--ink-2)"/><path d="M310 140l70 -40v80z" class="fillp" opacity=".25"/><circle cx="310" cy="140" r="6" class="fillp"/>'; },
    drone: function () { return '<path d="M60 200C120 60 280 220 340 60" class="la" stroke-dasharray="6 6"/><g transform="translate(200 128)"><line x1="-40" y1="-40" x2="40" y2="40" class="strk" stroke-width="3"/><line x1="40" y1="-40" x2="-40" y2="40" class="strk" stroke-width="3"/>' + [[-40, -40], [40, -40], [40, 40], [-40, 40]].map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="16" class="fillb" stroke="var(--ink-2)"/>'; }).join('') + '<rect x="-12" y="-12" width="24" height="24" class="fillp"/></g>'; },
    leukemia: function () { var s = '', r = 5; for (var i = 0; i < 26; i++) { r = (r * 9301 + 49297) % 233280; var x = 40 + (r % 320), y = 40 + ((r / 320 | 0) % 170); s += '<circle cx="' + x + '" cy="' + y + '" r="' + (12 + i % 3 * 3) + '" class="' + (i === 7 ? 'fillp' : 'fills') + '" stroke="var(--ink-3)" opacity="' + (i === 7 ? 1 : .8) + '"/>'; } return s; },
    tweb: function () { return [0, 1, 2].map(function (i) { var x = 70 + i * 40, y = 40 + i * 30; return '<rect x="' + x + '" y="' + y + '" width="200" height="130" rx="4" class="fillb" stroke="var(' + (i === 2 ? '--pink' : '--ink-3') + ')"/><line x1="' + x + '" x2="' + (x + 200) + '" y1="' + (y + 18) + '" y2="' + (y + 18) + '" stroke="var(--rule-strong)"/><circle cx="' + (x + 10) + '" cy="' + (y + 9) + '" r="3" class="' + (i === 2 ? 'fillp' : 'fills') + '"/>'; }).join('') + '<rect x="170" y="125" width="120" height="8" class="fills"/><rect x="170" y="140" width="80" height="8" class="fills"/>'; }
  };
  function art(id) { var f = ART[id]; return f ? '<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">' + f() + '</svg>' : ''; }


  /* Launch-card previews: schematic drawings, not screenshots. 560 x 320. */
  var PREVIEW = {
    emotif: function () {
      var s = '<text class="tm" x="24" y="34">SIMULATED EEG · 2 S WINDOW</text>';
      s += '<g transform="translate(24 44) scale(.62 .5)"><path d="' + waveD(400, 250, 110, 22, 5, true) + '" class="ln"/></g>';
      s += '<g transform="translate(24 120) scale(.62 .5)"><path d="' + waveD(400, 250, 110, 22, 5, false) + '" class="la"/></g>';
      s += '<text class="tm" x="24" y="122">RAW</text><text class="tm tp" x="24" y="196">CLEANED</text>';
      s += '<rect x="24" y="236" width="104" height="26" rx="13" class="fills"/><text class="tm" x="40" y="253">NO HEADSET</text>';
      s += '<path d="M296 150h40" class="la" marker-end="url(#pv-ar)"/>';
      s += '<rect x="350" y="56" width="186" height="190" rx="4" class="fills" stroke="var(--rule-strong)"/>';
      s += '<circle cx="490" cy="104" r="16" class="fillp"/>';
      s += '<path d="M350 196q46 -46 92 -6t94 -16v72h-186z" class="fillb" stroke="var(--ink-3)"/>';
      s += '<path d="M362 130q20 -10 40 0t40 0" class="ln"/><path d="M382 150q20 -10 40 0t40 0" class="ln"/>';
      s += '<text class="tm" x="350" y="272">3D WORLD FOLLOWS</text><text class="tm" x="350" y="288">THE DECODED STATE</text>';
      return s;
    },
    bioship: function () {
      var s = '', p = [], i;
      for (i = 0; i < 5; i++) s += '<path d="M0 ' + (70 + i * 52) + 'q35 -10 70 0t70 0t70 0t70 0t70 0t70 0t70 0t70 0" class="ln" opacity=".35"/>';
      for (i = 0; i < 10; i++) p.push([46 + i * 52, 160 + Math.sin(i * 1.25) * 78]);
      s += '<polyline class="la" stroke-dasharray="6 6" points="' + p.map(function (q) { return q.join(','); }).join(' ') + '"/>';
      p.forEach(function (q, k) { s += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + (k === 3 ? 13 : 9) + '" class="' + (k < 3 ? 'fillp' : 'fills') + '" stroke="var(--ink-2)"/>'; });
      s += '<path d="M' + (p[3][0] - 10) + ' ' + (p[3][1] - 26) + 'h20l-4 8h-12z" class="fillp"/><line x1="' + p[3][0] + '" y1="' + (p[3][1] - 26) + '" x2="' + p[3][0] + '" y2="' + (p[3][1] - 44) + '" class="strk"/>';
      s += '<text class="tm" x="24" y="34">10 SEAS · 30 ISLANDS</text><text class="tm tp" x="24" y="300">1,225 QUESTIONS</text>';
      return s;
    },
    leukemia: function () {
      var s = '<text class="tm" x="24" y="34">BLOOD SMEAR</text>', r = 11, i;
      s += '<rect x="24" y="48" width="230" height="230" rx="4" class="fillb" stroke="var(--rule-strong)"/>';
      for (i = 0; i < 22; i++) { r = (r * 9301 + 49297) % 233280; var x = 50 + (r % 180), y = 74 + ((r / 180 | 0) % 180); s += '<circle cx="' + x + '" cy="' + y + '" r="' + (12 + i % 3 * 3) + '" class="' + (i === 5 ? 'fillp' : 'fills') + '" stroke="var(--ink-3)"/>'; }
      s += '<path d="M268 163h40" class="la" marker-end="url(#pv-ar)"/>';
      s += '<rect x="322" y="96" width="134" height="134" rx="4" class="fills" stroke="var(--ink-2)"/>';
      s += '<rect x="356" y="130" width="66" height="66" rx="2" class="fillb" stroke="var(--pink)"/>';
      for (i = 0; i < 6; i++) { s += '<line x1="' + (338 + i * 20) + '" y1="88" x2="' + (338 + i * 20) + '" y2="96" class="strk"/><line x1="' + (338 + i * 20) + '" y1="230" x2="' + (338 + i * 20) + '" y2="238" class="strk"/>'; }
      s += '<text class="tm" x="322" y="262">RESNET ON JETSON NANO</text>';
      s += '<path d="M470 163h26" class="la" marker-end="url(#pv-ar)"/><rect x="500" y="146" width="40" height="34" rx="3" class="fillp"/>';
      return s;
    }
  };
  var pvN = 0;
  function preview(id) {
    var f = PREVIEW[id], n = ++pvN;
    return f ? ('<svg viewBox="0 0 560 320" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false"><defs><marker id="pv-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--pink)"/></marker></defs>' + f() + '</svg>').replace(/pv-ar/g, 'pv-ar-' + n) : '';
  }

  function mountAll(scope) {
    Array.prototype.slice.call((scope || D).querySelectorAll('[data-fig]:not([data-done])')).forEach(function (el) {
      var name = el.getAttribute('data-fig'), fn = F[name];
      el.setAttribute('data-done', '1');
      if (fn) { try { fn(el, { hero: el.hasAttribute('data-hero') }); } catch (err) { if (window.console) console.error('figure ' + name, err); } }
    });
  }
  window.RJFig = { mountAll: mountAll, art: art, preview: preview };
})();
