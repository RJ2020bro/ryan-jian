/* motion.js: nav state, cursor, heading reveals, highlight marquee,
   spotlight cards and the Nearness lab. Kept light on purpose. */
(function () {
  'use strict';
  var D = document, W = window, root = D.documentElement;
  var RM = W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = W.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var isHome = D.body && D.body.getAttribute('data-page') === 'home';
  function $(s, c) { return (c || D).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || D).querySelectorAll(s)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  /* ---------- Section highlighting in the main nav ---------- */
  var GROUP = { home: 'home', research: 'portfolio', projects: 'portfolio', project: 'portfolio', portfolio: 'portfolio', fun: 'fun', music: 'fun', gallery: 'fun', leadership: 'fun', about: 'about', awards: 'about', academics: 'about', archive: 'about' };
  var pg = D.body.getAttribute('data-page'), grp = GROUP[pg];
  if (grp) $$('.nav a[data-p]').forEach(function (a) { if (a.getAttribute('data-p') === grp) a.setAttribute('aria-current', 'page'); });

  /* ---------- Scroll progress (only where the page has none) ---------- */
  if (!$('.reading-line')) {
    var bar = D.createElement('div'); bar.className = 'rj-progress'; bar.setAttribute('aria-hidden', 'true'); D.body.appendChild(bar);
    var pTick = false;
    var progress = function () { pTick = false; var h = root.scrollHeight - W.innerHeight; bar.style.transform = 'scaleX(' + (h > 0 ? clamp(W.scrollY / h, 0, 1) : 0).toFixed(4) + ')'; };
    W.addEventListener('scroll', function () { if (!pTick) { pTick = true; requestAnimationFrame(progress); } }, { passive: true }); progress();
  }

  /* ---------- Custom cursor ---------- */
  if (FINE && !RM) {
    root.classList.add('rj-has-cursor');
    var ring = D.createElement('div'); ring.className = 'rj-cursor'; ring.setAttribute('aria-hidden', 'true'); ring.innerHTML = '<span></span>';
    var dot = D.createElement('div'); dot.className = 'rj-cursor-dot'; dot.setAttribute('aria-hidden', 'true');
    D.body.appendChild(ring); D.body.appendChild(dot);
    var lab = $('span', ring), mx = -100, my = -100, rx = -100, ry = -100;
    D.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX; my = e.clientY; ring.classList.add('on'); dot.classList.add('on');
      dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
      var t = e.target.closest ? e.target.closest('[data-cursor], a, button, summary, label, [role="button"]') : null;
      var text = '';
      if (t) {
        text = t.getAttribute('data-cursor') || '';
        if (!text && t.tagName === 'A') {
          var href = t.getAttribute('href') || '';
          if (/^https?:/.test(href) && t.host !== location.host) text = 'Visit';
          else if (/github\.com/.test(href)) text = 'Code';
          else if (href.charAt(0) === '#') text = '';
          else if (t.closest('.evidence-card, .demo-card, .evidence-image-link')) text = 'Open';
        }
        if (!text && t.tagName === 'SUMMARY') text = 'Expand';
      }
      var inCanvas = !!(e.target.closest && e.target.closest('canvas'));
      ring.classList.toggle('hide', inCanvas); dot.classList.toggle('hide', inCanvas);
      ring.classList.toggle('hover', !!t && !text);
      ring.classList.toggle('label', !!text);
      lab.textContent = text;
    }, { passive: true });
    D.addEventListener('pointerdown', function () { ring.classList.add('down'); });
    D.addEventListener('pointerup', function () { ring.classList.remove('down'); });
    root.addEventListener('mouseleave', function () { ring.classList.remove('on'); dot.classList.remove('on'); });
    var cRaf = 0;
    function follow() {
      rx = lerp(rx, mx, .22); ry = lerp(ry, my, .22);
      ring.style.transform = 'translate(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px)';
      cRaf = (Math.abs(rx - mx) + Math.abs(ry - my) > .3) ? requestAnimationFrame(follow) : 0;
    }
    D.addEventListener('pointermove', function () { if (!cRaf) cRaf = requestAnimationFrame(follow); }, { passive: true });
  }

  /* ---------- Word reveal on headings ---------- */
  function splitWords(el) {
    if (el.dataset.rjSplit) return; el.dataset.rjSplit = '1';
    var i = 0;
    (function walk(node) {
      $$('*', node).length; /* noop to keep linter quiet */
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var parts = n.textContent.split(/(\s+)/), frag = D.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(D.createTextNode(p)); return; }
            var w = D.createElement('span'); w.className = 'rj-w';
            var inner = D.createElement('span'); inner.textContent = p; inner.style.setProperty('--i', i++);
            w.appendChild(inner); frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && !/^(A|BUTTON|SVG|IMG)$/i.test(n.tagName)) walk(n);
      });
    })(el);
    el.classList.add('rj-reveal');
  }
  if (!RM && 'IntersectionObserver' in W) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('rj-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    $$('main h2').forEach(function (h) {
      if (h.closest('.rj-manifesto, .keys-bar, dialog, .palette')) return;
      if (h.querySelector('a, button, input')) return;
      if (h.getBoundingClientRect().top < W.innerHeight * .9) return; /* already visible on load */
      splitWords(h); io.observe(h);
    });
  }

  /* ---------- Spotlight cards ---------- */
  if (FINE) {
    $$('.evidence-card, .walkthrough-card, .demo-card, .milestone, .lab-panel, .rj-near-stage').forEach(function (c) { c.classList.add('rj-spot'); });
    D.addEventListener('pointermove', function (e) {
      var c = e.target.closest && e.target.closest('.rj-spot'); if (!c) return;
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  /* ---------- Velocity marquee ---------- */
  var heroSec = isHome && $('.hero-home');
  if (heroSec) {
    var star = '<svg class="rj-star" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z"/></svg>';
    var items = ['Medical devices', '<em>Brain-computer interfaces</em>', 'NSS First Prize', 'RoboSub semifinalist ×2', '<em>Concerto winner</em>', 'City of Hope research', '<em>23 clients · TWEB</em>'];
    var row = items.map(function (t) { return '<span class="rj-marquee-item">' + t + star + '</span>'; }).join('');
    var mq = D.createElement('section'); mq.className = 'rj-marquee'; mq.setAttribute('aria-label', 'Highlights');
    mq.innerHTML = '<div class="rj-marquee-track"><div class="rj-marquee-row">' + row + '</div><div class="rj-marquee-row" aria-hidden="true">' + row + '</div></div>';
    heroSec.after(mq);
    var track = $('.rj-marquee-track', mq), firstRow = $('.rj-marquee-row', mq), x = 0, dir = -1, vel = 0, lastY = W.scrollY, lastT = performance.now();
    $$('.rj-marquee-row', mq).forEach(function (r) { r.style.display = 'flex'; });
    W.addEventListener('scroll', function () {
      var y = W.scrollY, dy = y - lastY; lastY = y;
      if (Math.abs(dy) > 0) { dir = dy > 0 ? -1 : 1; vel = clamp(vel + Math.abs(dy) * 0.9, 0, 60); }
    }, { passive: true });
    var mqOn = false, mqRaf = 0;
    if ('IntersectionObserver' in W) new IntersectionObserver(function (es) { mqOn = es[0].isIntersecting && !RM; if (mqOn && !mqRaf) { lastT = performance.now(); mqRaf = requestAnimationFrame(loop); } }).observe(mq);
    function loop(now) {
      if (!mqOn || D.hidden) { mqRaf = 0; return; }
      var dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
      var w = firstRow.offsetWidth || 1, speed = RM ? 0 : (55 + vel * 9);
      vel *= 0.92;
      x += dir * speed * dt;
      if (x <= -w) x += w; if (x > 0) x -= w;
      track.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
      mqRaf = requestAnimationFrame(loop);
    }
  }

  /* ---------- Nearness lab ---------- */
  var anchor = $('#coh-lab-anchor');
  if (anchor) {
    var sec = D.createElement('section'); sec.className = 'review-section rj-near'; sec.id = 'nearness'; sec.setAttribute('aria-labelledby', 'nearness-title');
    sec.innerHTML =
      '<div class="wrap rj-near-grid">' +
        '<div class="rj-near-copy">' +
          '<p class="review-kicker">Interactive figure · City of Hope</p>' +
          '<h2 id="nearness-title">Distance, measured from both sides</h2>' +
          '<p>In a lung tumor, I measured how far each killer T cell sat from its nearest tumor cell, then flipped the question. Switch perspective on the simulated tissue to compare the two measurements.</p>' +
          '<div class="rj-near-stats"><div><strong data-n="med">–</strong><small data-n="medlab">Median distance, T cell to nearest tumor cell</small></div><div><strong data-n="cov">–</strong><small>Tumor cells with a T cell within 25 µm</small></div></div>' +
          '<div class="rj-near-legend"><span><i style="background:var(--electric,#9be7f3)"></i>Killer T cell</span><span><i style="background:var(--coral,#ffaf98)"></i>Tumor cell</span><span>Click the tissue to add T cells. Hover a cell to trace its nearest neighbor and back.</span></div>' +
          '<p class="rj-near-note">Simulated tissue for illustration. In my real section, median T cell distance was 14 µm in grade 2 regions and 37 µm in grade 3, and most tumor cells had no T cell within 25 µm.</p>' +
        '</div>' +
        '<div class="rj-near-stage">' +
          '<div class="rj-near-hud" role="group" aria-label="Perspective"><button type="button" data-mode="t" aria-pressed="true">From T cells</button><button type="button" data-mode="u" aria-pressed="false">From tumor cells</button><button type="button" data-reset>New tissue</button></div>' +
          '<canvas role="img" aria-label="Simulated tumor tissue with T cells and nearest-neighbor lines"></canvas>' +
          '<div class="rj-near-hint" data-n="hint">100 µm ━━━</div>' +
        '</div>' +
      '</div>';
    anchor.after(sec);
    nearness(sec);
  }

  function nearness(sec) {
    var stage = $('.rj-near-stage', sec), cv = $('canvas', stage), ctx = cv.getContext('2d'); if (!ctx) return;
    var DPR = Math.min(2, W.devicePixelRatio || 1), Wd = 0, Ht = 0, UM = 1; /* px per micrometer */
    var tumor = [], tcells = [], mode = 't', anim = 1, hover = null, seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    function gauss() { return Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * Math.PI * rnd()); }
    function css(v, f) { var s = getComputedStyle(D.body).getPropertyValue(v).trim(); return s || f; }
    function size() {
      var r = stage.getBoundingClientRect(); Wd = r.width; Ht = r.height;
      cv.width = Math.round(Wd * DPR); cv.height = Math.round(Ht * DPR); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      UM = Wd / 360; /* stage spans 360 µm */
    }
    function generate() {
      seed = (Date.now() % 100000) + 11; tumor = []; tcells = [];
      var nests = [{ x: .3, y: .58, r: .2 }, { x: .7, y: .38, r: .17 }, { x: .64, y: .8, r: .12 }];
      nests.forEach(function (n, i) {
        var count = [90, 70, 40][i];
        for (var k = 0; k < count; k++) {
          var a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * n.r;
          tumor.push({ x: n.x + Math.cos(a) * rr * .9, y: n.y + Math.sin(a) * rr * 1.15, kind: 'u' });
        }
      });
      /* T cells crowd one border, a few stray inside */
      for (var j = 0; j < 30; j++) {
        var a2 = Math.PI * (.75 + rnd() * .55), n0 = nests[0], rr2 = n0.r * (1.02 + rnd() * .18);
        tcells.push({ x: n0.x + Math.cos(a2) * rr2 * .9 + gauss() * .012, y: n0.y + Math.sin(a2) * rr2 * 1.15 + gauss() * .012, kind: 't' });
      }
      for (var q = 0; q < 6; q++) tcells.push({ x: .08 + rnd() * .84, y: .1 + rnd() * .82, kind: 't' });
      animate();
    }
    function P(c) { return { x: c.x * Wd, y: c.y * Ht }; }
    function nearest(c, pool) {
      var best = null, bd = 1e9, p = P(c);
      for (var i = 0; i < pool.length; i++) { var q = P(pool[i]), d = Math.hypot(p.x - q.x, p.y - q.y); if (d < bd) { bd = d; best = pool[i]; } }
      return { c: best, d: bd / UM };
    }
    function median(a) { if (!a.length) return 0; a = a.slice().sort(function (x, y) { return x - y; }); var m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; }
    function stats() {
      var dT = tcells.map(function (t) { return nearest(t, tumor).d; });
      var dU = tumor.map(function (u) { return nearest(u, tcells).d; });
      var cov = dU.filter(function (d) { return d <= 25; }).length / (dU.length || 1);
      $('[data-n="med"]', sec).textContent = (mode === 't' ? median(dT) : median(dU)).toFixed(0) + ' µm';
      $('[data-n="medlab"]', sec).textContent = mode === 't' ? 'Median distance, T cell to nearest tumor cell' : 'Median distance, tumor cell to nearest T cell';
      $('[data-n="cov"]', sec).textContent = Math.round(cov * 100) + '%';
    }
    function draw() {
      var c = ctx, ink = css('--ink', '#f3f4fa'), tC = css('--electric', '#9be7f3'), uC = css('--coral', '#ffaf98');
      c.clearRect(0, 0, Wd, Ht);
      var from = mode === 't' ? tcells : tumor, to = mode === 't' ? tumor : tcells;
      /* 25 µm halos in tumor view */
      if (mode === 'u') { c.fillStyle = 'rgba(155,231,243,.06)'; tcells.forEach(function (t) { var p = P(t); c.beginPath(); c.arc(p.x, p.y, 25 * UM, 0, Math.PI * 2); c.fill(); }); }
      from.forEach(function (f) {
        var n = nearest(f, to); if (!n.c) return;
        var a = P(f), b = P(n.c), far = mode === 'u' && n.d > 25;
        c.strokeStyle = far ? 'rgba(255,175,152,.35)' : (mode === 't' ? 'rgba(155,231,243,.75)' : 'rgba(255,175,152,.8)');
        c.lineWidth = far ? .8 : 1.2; c.setLineDash(far ? [3, 4] : []);
        c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(lerp(a.x, b.x, anim), lerp(a.y, b.y, anim)); c.stroke();
      });
      c.setLineDash([]);
      tumor.forEach(function (u) { var p = P(u); c.fillStyle = uC; c.globalAlpha = .85; c.beginPath(); c.arc(p.x, p.y, 3.6, 0, Math.PI * 2); c.fill(); });
      tcells.forEach(function (t) { var p = P(t); c.globalAlpha = 1; c.fillStyle = tC; c.beginPath(); c.arc(p.x, p.y, 4.4, 0, Math.PI * 2); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1; c.stroke(); });
      c.globalAlpha = 1;
      /* hover trace: A -> nearest B -> B's nearest A' */
      if (hover) {
        var other = hover.kind === 't' ? tumor : tcells, same = hover.kind === 't' ? tcells : tumor;
        var n1 = nearest(hover, other), n2 = n1.c ? nearest(n1.c, same) : null, a1 = P(hover);
        c.lineWidth = 2.4; c.strokeStyle = ink; c.beginPath(); c.arc(a1.x, a1.y, 9, 0, Math.PI * 2); c.stroke();
        if (n1.c) { var b1 = P(n1.c); c.beginPath(); c.moveTo(a1.x, a1.y); c.lineTo(b1.x, b1.y); c.stroke(); }
        if (n2 && n2.c) { var b2 = P(n1.c), c2 = P(n2.c); c.setLineDash([5, 5]); c.strokeStyle = css('--signal', '#ffa3ca'); c.beginPath(); c.moveTo(b2.x, b2.y); c.lineTo(c2.x, c2.y); c.stroke(); c.setLineDash([]); }
        var msg = (hover.kind === 't' ? 'This T cell' : 'This tumor cell') + ' → nearest ' + (hover.kind === 't' ? 'tumor cell' : 'T cell') + ': ' + n1.d.toFixed(0) + ' µm. ' + (n2 && n2.c === hover ? 'It points back.' : 'It does not point back.');
        c.font = '600 13px ' + css('--display', 'system-ui'); var tw = c.measureText(msg).width;
        c.fillStyle = 'rgba(10,10,14,.82)'; c.fillRect(10, Ht - 40, tw + 20, 28); c.fillStyle = '#fff'; c.fillText(msg, 20, Ht - 21);
      }
      /* scale bar */
      c.strokeStyle = ink; c.lineWidth = 2; c.beginPath(); c.moveTo(Wd - 16 - 100 * UM, Ht - 30); c.lineTo(Wd - 16, Ht - 30); c.stroke();
    }
    function animate() {
      stats(); if (RM) { anim = 1; draw(); return; }
      anim = 0; var t0 = performance.now();
      (function step(n) { anim = clamp((n - t0) / 700, 0, 1); anim = 1 - Math.pow(1 - anim, 3); draw(); if (anim < 1) requestAnimationFrame(step); })(t0);
    }
    $('[data-n="hint"]', sec).textContent = '100 µm';
    $$('[data-mode]', sec).forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); mode = b.getAttribute('data-mode'); $$('[data-mode]', sec).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); animate(); });
    });
    $('[data-reset]', sec).addEventListener('click', function (e) { e.stopPropagation(); generate(); });
    cv.addEventListener('pointermove', function (e) {
      var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, best = null, bd = 14;
      tcells.concat(tumor).forEach(function (c) { var p = P(c), d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = c; } });
      if (best !== hover) { hover = best; draw(); }
    });
    cv.addEventListener('pointerleave', function () { hover = null; draw(); });
    cv.addEventListener('click', function (e) {
      if (tcells.length > 140) return;
      var r = cv.getBoundingClientRect(); tcells.push({ x: (e.clientX - r.left) / Wd, y: (e.clientY - r.top) / Ht, kind: 't' }); animate();
    });
    var started = false;
    function start() { if (started) return; started = true; size(); generate(); }
    if ('IntersectionObserver' in W) { var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { start(); o.disconnect(); } }, { rootMargin: '200px' }); o.observe(sec); } else start();
    W.addEventListener('resize', function () { if (started) { size(); draw(); } });
  }

})();

/* In-page section navigation: highlight the section in view. */
(function () {
  'use strict';
  var nav = document.querySelector('.v3-subnav'); if (!nav) return;
  var links = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
  var secs = links.map(function (a) { return document.getElementById(a.hash.slice(1)); });
  var cur = -1, queued = false;
  function update() {
    queued = false;
    var y = window.innerHeight * .35, k = -1;
    secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= y) k = i; });
    if (k === cur) return; cur = k;
    links.forEach(function (a, i) { if (i === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    if (k > -1) nav.querySelector('.wrap').scrollTo({ left: links[k].offsetLeft - 20 });
  }
  window.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('load', update); update();
})();

/* Expandable long lists, such as the full record. */
(function () {
  'use strict';
  var D = document;
  function open(id) { var el = D.getElementById(id); if (!el) return; el.classList.add('open'); var b = D.querySelector('[data-expand="' + id + '"]'); if (b) b.parentNode.hidden = true; }
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-expand]'); if (b) open(b.getAttribute('data-expand')); });
  var clip = D.getElementById('ax-clip'); if (!clip) return;
  var u = new URLSearchParams(location.search);
  if (u.toString() || /^#e-/.test(location.hash)) open('ax-clip');
  D.addEventListener('input', function (e) { if (e.target.closest && e.target.closest('#record')) open('ax-clip'); });
  D.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#ax-chips, #ax-view')) open('ax-clip'); });
})();
