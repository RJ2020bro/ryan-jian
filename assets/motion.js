/* motion.js: cursor, smooth scroll, page transitions, kinetic hero, reveals,
   velocity marquee, spotlight cards, the Nearness lab and the manifesto. */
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

  /* ---------- Scroll progress ---------- */
  var bar = D.createElement('div'); bar.className = 'rj-progress'; bar.setAttribute('aria-hidden', 'true'); D.body.appendChild(bar);
  function progress() { var h = root.scrollHeight - W.innerHeight; bar.style.transform = 'scaleX(' + (h > 0 ? clamp(W.scrollY / h, 0, 1) : 0).toFixed(4) + ')'; }
  W.addEventListener('scroll', progress, { passive: true }); progress();

  /* ---------- First-visit loader (home only, once per session) ---------- */
  var seen = false; try { seen = sessionStorage.getItem('rj-loaded') === '1'; } catch (e) {}
  if (isHome && !seen && !RM) {
    try { sessionStorage.setItem('rj-loaded', '1'); } catch (e) {}
    var ld = D.createElement('div'); ld.className = 'rj-loader'; ld.setAttribute('aria-hidden', 'true');
    ld.innerHTML = '<div class="rj-loader-count">0</div><div class="rj-loader-bar"></div><div class="rj-loader-line"><span>Ryan Jian</span><span>Medical devices · Neural engineering · Piano</span></div>';
    D.body.appendChild(ld);
    var cnt = $('.rj-loader-count', ld), lb = $('.rj-loader-bar', ld), t0 = performance.now(), DUR = 1300;
    (function tick(now) {
      var p = clamp((now - t0) / DUR, 0, 1), e = 1 - Math.pow(1 - p, 3);
      cnt.textContent = Math.round(e * 100); lb.style.transform = 'scaleX(' + e.toFixed(3) + ')';
      if (p < 1) requestAnimationFrame(tick); else { setTimeout(function () { ld.classList.add('done'); setTimeout(function () { ld.remove(); }, 950); }, 180); }
    })(t0);
  }

  /* ---------- Page transitions ---------- */
  var curtain = D.createElement('div'); curtain.className = 'rj-curtain'; curtain.setAttribute('aria-hidden', 'true');
  curtain.innerHTML = '<div class="rj-curtain-mark">R<i>J</i></div><div class="rj-curtain-sub"></div>';
  D.body.appendChild(curtain);
  var arrived = false; try { arrived = sessionStorage.getItem('rj-transit') === '1'; sessionStorage.removeItem('rj-transit'); } catch (e) {}
  if (arrived && !RM) { curtain.classList.add('out'); setTimeout(function () { curtain.classList.remove('out'); }, 900); }
  W.addEventListener('pageshow', function (e) { if (e.persisted) curtain.classList.remove('in', 'out'); });
  D.addEventListener('click', function (e) {
    if (RM || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    if (a.target && a.target !== '_self') return; if (a.hasAttribute('download')) return;
    var url; try { url = new URL(a.href, location.href); } catch (er) { return; }
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) return; /* same page or hash link */
    if (!/(\.html?$|\/$)/.test(url.pathname)) return;
    e.preventDefault();
    var label = (a.textContent || '').replace(/[→↓←↑]/g, '').trim().slice(0, 40);
    $('.rj-curtain-sub', curtain).textContent = label || 'Loading';
    curtain.classList.remove('out'); curtain.classList.add('in');
    try { sessionStorage.setItem('rj-transit', '1'); } catch (er) {}
    setTimeout(function () { location.href = url.href; }, 520);
  });

  /* ---------- Smooth scroll (Lenis, loaded on demand) ---------- */
  if (!RM && FINE) {
    var s = D.createElement('script');
    s.src = 'https://unpkg.com/lenis@1.1.20/dist/lenis.min.js'; s.async = true;
    s.onload = function () {
      if (!W.Lenis) return;
      try {
        var lenis = new W.Lenis({ lerp: 0.1, wheelMultiplier: 1, anchors: true,
          prevent: function (node) { return !!(node.closest && node.closest('.studio-window, .palette, dialog, [data-lenis-prevent], .keysheet, .lb, .rj-near-stage, canvas')); } });
        W.rjLenis = lenis;
        (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
      } catch (er) {}
    };
    D.head.appendChild(s);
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
    (function follow() {
      rx = lerp(rx, mx, .18); ry = lerp(ry, my, .18);
      ring.style.transform = 'translate(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px)';
      requestAnimationFrame(follow);
    })();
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

  if (!isHome) return;

  /* ---------- Kinetic hero name ---------- */
  var name = $('.hero-home .hh-name');
  if (name && !RM) {
    name.setAttribute('aria-label', name.textContent.replace(/\s+/g, ' ').trim());
    var chars = [];
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = D.createDocumentFragment();
          n.textContent.split('').forEach(function (ch) {
            if (/\s/.test(ch)) { frag.appendChild(D.createTextNode(ch)); return; }
            var s = D.createElement('span'); s.className = 'rj-ch'; s.textContent = ch; s.setAttribute('aria-hidden', 'true');
            frag.appendChild(s); chars.push(s);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n);
      });
    })(name);
    name.classList.add('rj-kinetic');
    var hero = $('.hero-home');
    if (FINE) {
      hero.addEventListener('pointermove', function (e) {
        chars.forEach(function (c) {
          var r = c.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
          var d = Math.hypot(e.clientX - cx, (e.clientY - cy) * .6), k = clamp(1 - d / 260, 0, 1), k2 = k * k;
          c.style.transform = 'translateY(' + (-k2 * 0.09).toFixed(3) + 'em) scaleY(' + (1 + k2 * .16).toFixed(3) + ') skewX(' + ((e.clientX - cx) / 260 * -8 * k).toFixed(2) + 'deg)';
          c.classList.toggle('hot', k > .72);
        });
      }, { passive: true });
      hero.addEventListener('pointerleave', function () { chars.forEach(function (c) { c.style.transform = ''; c.classList.remove('hot'); }); });
    }
    /* scroll: name drifts and stretches as the hero leaves */
    W.addEventListener('scroll', function () {
      var y = W.scrollY, h = hero.offsetHeight || 1, p = clamp(y / h, 0, 1);
      name.style.transform = 'translate3d(' + (-p * 6).toFixed(2) + 'vw,' + (p * 18).toFixed(2) + 'vh,0)';
      name.style.letterSpacing = (-0.075 + p * 0.06).toFixed(3) + 'em';
    }, { passive: true });
  }

  /* ---------- Velocity marquee ---------- */
  var heroSec = $('.hero-home');
  if (heroSec) {
    var star = '<svg class="rj-star" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z"/></svg>';
    var items = ['Medical devices', '<em>Brain-computer interfaces</em>', 'NSS First Prize', '<em>iGEM Silver</em>', 'RoboSub semifinalist ×2', '<em>Concerto winner</em>', 'City of Hope research', '<em>23 clients · TWEB</em>'];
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
    (function loop(now) {
      var dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
      var w = firstRow.offsetWidth || 1, speed = RM ? 0 : (55 + vel * 9);
      vel *= 0.92;
      x += dir * speed * dt;
      if (x <= -w) x += w; if (x > 0) x -= w;
      track.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
      requestAnimationFrame(loop);
    })(lastT);
  }

  /* ---------- Nearness lab ---------- */
  var anchor = $('#research-evidence');
  if (anchor) {
    var sec = D.createElement('section'); sec.className = 'review-section rj-near'; sec.id = 'nearness'; sec.setAttribute('aria-labelledby', 'nearness-title');
    sec.innerHTML =
      '<div class="wrap rj-near-grid">' +
        '<div class="rj-near-copy">' +
          '<p class="review-kicker">Interactive · From my City of Hope research</p>' +
          '<h2 id="nearness-title">Distance is symmetric. <span class="rj-dim">Nearness is not.</span></h2>' +
          '<p>In a lung tumor, I measured how far each killer T cell sat from its nearest tumor cell, then flipped the question. Switch perspectives on the simulated tissue and watch the same cells tell two different stories.</p>' +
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

  /* ---------- Manifesto ---------- */
  var foot = $('footer.foot') || $('footer');
  if (foot) {
    var m = D.createElement('section'); m.className = 'rj-manifesto'; m.setAttribute('aria-labelledby', 'manifesto-title');
    m.innerHTML = '<div class="wrap"><p class="rj-manifesto-kicker" id="manifesto-title">What I build toward</p>' +
      '<h2 class="rj-manifesto-lines"><span>Act decisively.</span><span>Doubt honestly.</span><span>Leave no trace.</span></h2>' +
      '<div class="rj-manifesto-foot"><p>A model never lies. It answers the easiest true question in the data, which is almost never the one you asked.</p><p>A medical device has to know when it doesn’t. If the decoder wavers, the robot waits.</p><p>The best implant is the one the body eventually forgets.</p></div></div>';
    (D.querySelector('main') || foot.parentNode).appendChild(m);
    var words = [];
    $$('.rj-manifesto-lines span', m).forEach(function (line) {
      var parts = line.textContent.split(' '); line.textContent = '';
      parts.forEach(function (p, i) { var w = D.createElement('span'); w.className = 'rj-mw'; w.textContent = p + (i < parts.length - 1 ? ' ' : ''); line.appendChild(w); words.push(w); });
    });
    function light() {
      var r = m.getBoundingClientRect(), vh = W.innerHeight, p = clamp((vh * .85 - r.top) / (r.height * .7), 0, 1);
      var n = Math.round(p * words.length); words.forEach(function (w, i) { w.classList.toggle('lit', i < n); });
    }
    W.addEventListener('scroll', light, { passive: true }); light();
  }
})();
