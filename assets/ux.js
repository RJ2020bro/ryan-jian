/* =====================================================================
   Ryan Jian: interaction layer. Image wipes, tilt, magnetic buttons,
   cursor ring, back-to-top progress ring, keyboard shortcuts sheet.
   Fine-pointer effects only run with a mouse and without reduced motion.
   ===================================================================== */
(function () {
  'use strict';
  var D = document, root = D.documentElement;
  var $ = function (s, r) { return (r || D).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  var FINE = window.matchMedia('(hover: hover) and (pointer: fine)');
  /* Pages with data-calm on <body> (the maker portfolio) skip every pointer effect and the photo wipe. */
  var CALM = D.body.hasAttribute('data-calm');
  function fancy() { return !CALM && FINE.matches && !RM.matches; }

  /* ---------- Scroll-triggered clip-path wipe for photos ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('seen'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .12 }) : null;
  function watch(scope) { $$('.ph:not([data-w])', scope).forEach(function (el) { el.setAttribute('data-w', '1'); if (io && !CALM) io.observe(el); else el.classList.add('seen'); }); }
  watch(D);
  if ('MutationObserver' in window) new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) if (ms[i].addedNodes.length) { watch(D); break; } }).observe(D.body, { childList: true, subtree: true });

  /* ---------- Tilt on photos (desktop only) ---------- */
  var TILT = '.ph-open, .film-frame, .hh-portrait, .hab-portrait, .pd-hero.photo';
  D.addEventListener('pointermove', function (e) {
    if (!fancy() || e.pointerType !== 'mouse') return;
    var el = e.target.closest && e.target.closest(TILT); if (!el || (el.closest('.film') && el.closest('.film').classList.contains('dragging'))) return;
    var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    el.classList.add('tilt'); el.style.setProperty('--ry', (x * 6).toFixed(2) + 'deg'); el.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg');
  });
  D.addEventListener('pointerout', function (e) {
    var el = e.target.closest && e.target.closest(TILT); if (!el || el.contains(e.relatedTarget)) return;
    el.style.setProperty('--ry', '0deg'); el.style.setProperty('--rx', '0deg');
  });

  /* ---------- Magnetic buttons ---------- */
  var MAG = '.btn, .linkrow a, .sound-toggle, .launch-big .go, .to-top, .sec-head .more';
  D.addEventListener('pointermove', function (e) {
    if (!fancy() || e.pointerType !== 'mouse') return;
    var el = e.target.closest && e.target.closest(MAG); if (!el) return;
    var r = el.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    el.style.transform = 'translate(' + Math.max(-7, Math.min(7, dx * .18)).toFixed(1) + 'px,' + Math.max(-5, Math.min(5, dy * .25)).toFixed(1) + 'px)';
  });
  D.addEventListener('pointerout', function (e) {
    var el = e.target.closest && e.target.closest(MAG); if (!el || el.contains(e.relatedTarget)) return; el.style.transform = '';
  });

  /* ---------- Cursor ring ---------- */
  if (fancy()) {
    var ring = D.createElement('div'); ring.className = 'cursor'; ring.setAttribute('aria-hidden', 'true'); D.body.appendChild(ring);
    var cx = -100, cy = -100, rx = -100, ry = -100, live = false;
    D.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') { ring.classList.remove('on'); return; }
      cx = e.clientX; cy = e.clientY; ring.classList.add('on');
      var t = e.target.closest && e.target.closest('a, button, [role="slider"], summary, label, select, input, .pola, .film, .hh-trace, .bc-bars');
      ring.classList.toggle('big', !!t);
      if (!live) { live = true; requestAnimationFrame(follow); }
    });
    D.addEventListener('pointerdown', function () { ring.classList.add('down'); });
    D.addEventListener('pointerup', function () { ring.classList.remove('down'); });
    D.documentElement.addEventListener('mouseleave', function () { ring.classList.remove('on'); });
    function follow() {
      rx += (cx - rx) * .24; ry += (cy - ry) * .24;
      ring.style.transform = 'translate(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px)';
      if (Math.abs(cx - rx) + Math.abs(cy - ry) > .3) requestAnimationFrame(follow); else live = false;
    }
    RM.addEventListener && RM.addEventListener('change', function () { if (RM.matches) ring.remove(); });
  }

  /* ---------- Back to top with a progress ring ---------- */
  var top = $('.to-top');
  if (top) {
    top.insertAdjacentHTML('afterbegin', '<svg class="ring" viewBox="0 0 52 52" aria-hidden="true"><circle class="track" cx="26" cy="26" r="24"/><circle class="bar" cx="26" cy="26" r="24"/></svg>');
    var bar = $('.ring .bar', top), C = 2 * Math.PI * 24, tk = 0;
    bar.style.strokeDasharray = C.toFixed(1);
    var upd = function () { tk = 0; var h = root.scrollHeight - window.innerHeight, p = h > 0 ? Math.min(1, window.scrollY / h) : 0; bar.style.strokeDashoffset = (C * (1 - p)).toFixed(1); };
    window.addEventListener('scroll', function () { if (!tk) tk = requestAnimationFrame(upd); }, { passive: true });
    upd();
  }

  /* ---------- Keyboard shortcuts sheet ("?") ---------- */
  var GO = { h: 'index.html', r: 'research.html', p: 'projects.html', e: 'archive.html', a: 'awards.html', m: 'music.html', l: 'fun.html', g: 'gallery.html' };
  var sheet = null, pendingG = 0;
  function openSheet() {
    if (!sheet) {
      sheet = D.createElement('dialog'); sheet.className = 'keysheet'; sheet.setAttribute('aria-labelledby', 'ks-h');
      sheet.innerHTML = '<h2 id="ks-h">Keyboard shortcuts</h2><dl>' +
        '<dt><kbd>/</kbd> <kbd>Ctrl</kbd><kbd>K</kbd></dt><dd>Search everything</dd>' +
        '<dt><kbd>T</kbd></dt><dd>Switch light and dark theme</dd>' +
        '<dt><kbd>G</kbd> then <kbd>H</kbd></dt><dd>Go home</dd>' +
        '<dt><kbd>G</kbd> then <kbd>R</kbd> <kbd>P</kbd> <kbd>E</kbd></dt><dd>Research, projects, everything</dd>' +
        '<dt><kbd>G</kbd> then <kbd>A</kbd> <kbd>M</kbd> <kbd>G</kbd> <kbd>L</kbd></dt><dd>Awards, music, gallery, life</dd>' +
        '<dt><kbd>&larr;</kbd> <kbd>&rarr;</kbd></dt><dd>Previous and next photo in the viewer</dd>' +
        '<dt><kbd>Esc</kbd></dt><dd>Close any dialog</dd>' +
        '<dt><kbd>?</kbd></dt><dd>Show this sheet</dd></dl>' +
        '<button type="button" class="btn line">Close</button>';
      D.body.appendChild(sheet);
      $('button', sheet).addEventListener('click', function () { sheet.close(); });
      sheet.addEventListener('click', function (e) { if (e.target === sheet) sheet.close(); });
    }
    if (!sheet.open && typeof sheet.showModal === 'function') { sheet.showModal(); $('button', sheet).focus(); }
  }
  D.addEventListener('keydown', function (e) {
    var t = e.target, tag = (t.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || t.isContentEditable || e.metaKey || e.ctrlKey || e.altKey) return;
    if (D.querySelector('dialog[open]:not(.keysheet)')) return;
    if (t.closest && t.closest('#keys')) return;
    var k = (e.key || '').toLowerCase();
    if (e.key === '?') { e.preventDefault(); openSheet(); return; }
    if (pendingG && GO[k]) { e.preventDefault(); pendingG = 0; location.href = GO[k]; return; }
    if (k === 'g') { pendingG = 1; setTimeout(function () { pendingG = 0; }, 1200); return; }
    if (k === 't') { var b = $('[data-theme-toggle]'); if (b) b.click(); }
  });
})();
