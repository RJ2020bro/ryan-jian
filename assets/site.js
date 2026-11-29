/* =====================================================================
   Ryan Jian: shared site runtime and page renderers. Vanilla JS.
   Reads everything from window.RJ (assets/data.js).
   ===================================================================== */
(function () {
  'use strict';
  var RJ = window.RJ;
  if (!RJ) return;
  var D = document, root = D.documentElement;
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  var $ = function (s, r) { return (r || D).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
  var PAGE = D.body.getAttribute('data-page') || '';
  var TODAY = '2026-11';
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  /* ---------------- Utilities ---------------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var TOKEN = /\{([po]):([a-z0-9-]+)(?:\|([^}]+))?\}/g;
  function tokenLabel(kind, id, label) {
    if (label) return label;
    var src = kind === 'p' ? RJ.people[id] : RJ.orgs[id];
    return src ? src.name : id;
  }
  /* rich(): escape text, turn {p:id} / {o:id} tokens into hover-card buttons. Allows <b> tags from data. */
  function rich(s) {
    if (s == null) return '';
    var out = esc(s).replace(/&lt;(\/?)b&gt;/g, '<$1b>');
    return out.replace(TOKEN, function (m, k, id, label) {
      return '<button type="button" class="hc" data-hc="' + k + ':' + id + '">' + esc(tokenLabel(k, id, label && label.replace(/&amp;/g, '&'))) + '</button>';
    });
  }
  function localizedSearch(s) {
    return window.RJLanguage ? window.RJLanguage.translate(s) : s;
  }
  function plain(s) { return String(s == null ? '' : s).replace(TOKEN, function (m, k, id, label) { return tokenLabel(k, id, label); }).replace(/<\/?b>/g, ''); }
  function byId(id) { for (var i = 0; i < RJ.entries.length; i++) if (RJ.entries[i].id === id) return RJ.entries[i]; return null; }
  function projById(id) { for (var i = 0; i < RJ.projects.length; i++) if (RJ.projects[i].id === id) return RJ.projects[i]; return null; }
  function resById(id) { for (var i = 0; i < RJ.research.length; i++) if (RJ.research[i].id === id) return RJ.research[i]; return null; }
  function fmt1(d) { if (!d) return ''; if (d === 'present') return 'present'; var p = d.split('-'); return p[1] ? MONTHS[+p[1] - 1] + ' ' + p[0] : p[0]; }
  function when(e) {
    if (e.when) return e.when;
    if (!e.start) return e.end === 'present' ? 'Ongoing' : 'Undated';
    if (!e.end) return fmt1(e.start);
    var a = e.start.split('-'), b = e.end === 'present' ? null : e.end.split('-');
    if (b && a[0] === b[0] && a[1] && b[1]) return MONTHS[+a[1] - 1] + '–' + MONTHS[+b[1] - 1] + ' ' + a[0];
    return fmt1(e.start) + ' – ' + fmt1(e.end);
  }
  function key(d, endOfPeriod) { if (!d) return null; if (d === 'present') d = TODAY; var p = d.split('-'); return +p[0] * 12 + (p[1] ? +p[1] - 1 : (endOfPeriod ? 11 : 0)); }
  function years(e) {
    if (!e.start) return [];
    var a = +e.start.slice(0, 4), b = e.end ? (e.end === 'present' ? +TODAY.slice(0, 4) : +e.end.slice(0, 4)) : a, out = [];
    for (var y = a; y <= b; y++) out.push(y);
    return out;
  }
  function catLabel(c) { return (RJ.categories[c] || { label: c }).label; }
  var PAGE_FILE = { research: 'research.html', projects: 'portfolio.html', awards: 'about.html', leadership: 'fun.html', music: 'fun.html', academics: 'about.html', about: 'about.html' };
  function href(e) {
    if (resById(e.id)) return 'research.html#e-' + e.id;
    if (e.page === 'projects' && e.project) return 'project.html?id=' + e.project;
    if (e.page && PAGE_FILE[e.page]) return PAGE_FILE[e.page] + '#e-' + e.id;
    return 'about.html#e-' + e.id;
  }
  function levelBadge(l) { return l ? '<span class="badge l-' + esc(l) + '" title="Level stated in source">' + esc(l) + '</span>' : ''; }
  function statusPill(s) { return s ? '<span class="pill' + (s === 'ongoing' || s === 'upcoming' ? ' on' : '') + '">' + esc(s) + '</span>' : ''; }
  function tagsHtml(t) { return t && t.length ? '<ul class="tags">' + t.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : ''; }
  function linkHtml(l) { return l.url ? '<a href="' + esc(l.url) + '" rel="noopener">' + esc(l.label) + '</a>' : '<span class="soon" title="Link coming soon">' + esc(l.label) + ', link soon</span>'; }
  /* One-line description that expands to the full text when activated (used where space is tight). */
  function clip(text, cls) { var t = plain(text); return t ? '<details class="clip' + (cls ? ' ' + cls : '') + '"><summary><span class="clip-t">' + esc(t) + '</span><span class="clip-more" aria-hidden="true">more</span></summary></details>' : ''; }
  function sortNew(a, b) { var ka = key(a.start), kb = key(b.start); if (ka == null && kb == null) return a.title.localeCompare(b.title); if (ka == null) return 1; if (kb == null) return -1; return kb - ka || (key(b.end, 1) || 0) - (key(a.end, 1) || 0); }
  function reduced() { return RM.matches; }
  window.RJU = { esc: esc, rich: rich, plain: plain, byId: byId, when: when, href: href };

  /* ---------------- Theme ---------------- */
  function getTheme() { return root.getAttribute('data-theme') || 'dark'; }
  function setTheme(t, save) {
    root.setAttribute('data-theme', t);
    if (save) { try { localStorage.setItem('rj-theme', t); } catch (err) { /* storage blocked */ } }
    $$('[data-theme-toggle]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(t === 'light'));
      b.setAttribute('aria-label', t === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
      var label = $('[data-theme-label]', b);
      if (label) label.textContent = t === 'light' ? 'Dark' : 'Light';
    });
    D.dispatchEvent(new CustomEvent('rj:theme'));
  }
  setTheme(getTheme(), false);
  $$('[data-theme-toggle]').forEach(function (b) { b.addEventListener('click', function () { setTheme(getTheme() === 'dark' ? 'light' : 'dark', true); }); });

  /* ---------------- Nav ---------------- */
  $$('.nav a').forEach(function (a) { if (a.getAttribute('data-p') === PAGE) a.setAttribute('aria-current', 'page'); });
  var menuBtn = $('.menu-btn'), nav = $('.nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () { var o = !nav.classList.contains('open'); nav.classList.toggle('open', o); menuBtn.setAttribute('aria-expanded', o ? 'true' : 'false'); });
    nav.addEventListener('click', function (event) {
      if (!event.target.closest('a[href]')) return;
      nav.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.focus(); } });
  }

  /* ---------------- Toast and copy ---------------- */
  var toastEl = $('#toast'), toastT;
  function toast(msg) { if (!toastEl) return; toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 1900); }
  function copyText(text, msg) {
    var done = function () { toast(msg || 'Copied'); };
    var fb = function () { var ta = D.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0'; D.body.appendChild(ta); ta.select(); try { D.execCommand('copy'); } catch (err) { /* ignore */ } D.body.removeChild(ta); done(); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fb); else fb();
  }
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-copy]');
    if (b) copyText(b.getAttribute('data-copy'), b.getAttribute('data-copy-msg') || 'Email address copied');
  });

  /* ---------------- Back to top and reading progress ---------------- */
  var toTop = $('.to-top'), prog = $('.progress');
  function onScroll() {
    var y = window.scrollY, h = D.documentElement.scrollHeight - window.innerHeight;
    if (toTop) toTop.classList.toggle('show', y > 900);
    if (prog) prog.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); var t = $('#main'); if (t) t.focus({ preventScroll: true }); });

  /* ---------------- Hover cards ---------------- */
  var card = D.createElement('div'); card.className = 'hovercard'; card.setAttribute('role', 'tooltip'); card.id = 'hovercard'; D.body.appendChild(card);
  var hcT, hcFor = null;
  function relatedFor(kind, id) {
    return RJ.entries.filter(function (e) {
      if (kind === 'p') return (e.people || []).indexOf(id) > -1 || (e.role || '').indexOf('{p:' + id) > -1;
      return (e.org || '').indexOf('{o:' + id) > -1 || (e.role || '').indexOf('{o:' + id) > -1;
    }).slice(0, 5);
  }
  function showCard(btn) {
    var v = btn.getAttribute('data-hc').split(':'), k = v[0], id = v[1];
    var src = k === 'p' ? RJ.people[id] : RJ.orgs[id];
    if (!src) return;
    var rel = relatedFor(k, id);
    card.innerHTML = '<span class="k">' + (k === 'p' ? 'Person' : 'Organization') + '</span><h4>' + esc(src.name) + '</h4>' +
      (src.role ? '<p class="r">' + esc(src.role) + '</p>' : '') + (src.note ? '<p>' + esc(src.note) + '</p>' : '') +
      (rel.length ? '<ul>' + rel.map(function (e) { return '<li><a href="' + href(e) + '">' + esc(plain(e.title)) + '</a></li>'; }).join('') + '</ul>' : '');
    var r = btn.getBoundingClientRect(), cw = Math.min(320, window.innerWidth - 24);
    var x = Math.max(12, Math.min(window.scrollX + r.left, window.scrollX + window.innerWidth - cw - 12));
    card.style.left = x + 'px';
    card.style.top = (window.scrollY + r.bottom + 8) + 'px';
    card.classList.add('show');
    btn.setAttribute('aria-describedby', 'hovercard');
    btn.setAttribute('aria-expanded', 'true');
    hcFor = btn;
    var cr = card.getBoundingClientRect();
    if (cr.bottom > window.innerHeight - 8) card.style.top = (window.scrollY + r.top - cr.height - 8) + 'px';
  }
  function hideCard() { card.classList.remove('show'); if (hcFor) { hcFor.removeAttribute('aria-describedby'); hcFor.setAttribute('aria-expanded', 'false'); } hcFor = null; }
  D.addEventListener('pointerover', function (e) {
    var b = e.target.closest && e.target.closest('.hc');
    if (b && e.pointerType === 'mouse') { clearTimeout(hcT); hcT = setTimeout(function () { showCard(b); }, 140); }
    else if (e.target.closest && e.target.closest('.hovercard')) clearTimeout(hcT);
  });
  D.addEventListener('pointerout', function (e) {
    var b = e.target.closest && (e.target.closest('.hc') || e.target.closest('.hovercard'));
    if (b && e.pointerType === 'mouse') { clearTimeout(hcT); hcT = setTimeout(hideCard, 220); }
  });
  D.addEventListener('focusin', function (e) {
    if (e.target.classList && e.target.classList.contains('hc')) showCard(e.target);
    else if (!(e.target.closest && e.target.closest('.hovercard'))) hideCard();
  });
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.hc');
    if (b) { if (hcFor === b && card.classList.contains('show')) hideCard(); else showCard(b); return; }
    if (!(e.target.closest && e.target.closest('.hovercard'))) hideCard();
  });
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && hcFor) { var b = hcFor; hideCard(); b.focus(); } });

  /* ---------------- Reveal ---------------- */
  function reveal(scope) {
    var els = $$('.rv:not(.in)', scope);
    if (!('IntersectionObserver' in window) || reduced()) { els.forEach(function (el) { el.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -5% 0px', threshold: .04 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------------- Search palette ---------------- */
  var PAGES = [
    ['Portfolio', 'portfolio.html'],
    ['Selected investigations', 'index.html#research-evidence'],
    ['Home', 'index.html'], ['Portfolio: research and engineering', 'portfolio.html'], ['Research write-ups', 'research.html'], ['Engineering projects', 'portfolio.html#projects'], ['Outside the lab', 'fun.html'], ['Music', 'fun.html#music'], ['Leadership and service', 'fun.html#service'], ['Photos', 'fun.html#photos'], ['About and CV', 'about.html'], ['Awards', 'about.html#awards'], ['Academics and skills', 'about.html#academics'], ['Full activity record', 'about.html#record']
  ];
  function paletteItems() {
    var items = [];
    PAGES.forEach(function (p) { items.push({ t: p[0], s: 'Page', k: 'Page', url: p[1] }); });
    RJ.projects.forEach(function (p) { items.push({ t: p.title, s: p.kicker, d: plain(p.summary), k: 'Project', url: 'project.html?id=' + p.id, hay: p.summary + ' ' + p.tools.join(' ') }); });
    RJ.launch.forEach(function (L) { if (L.live) items.push({ t: 'Open ' + L.title + ' live', s: L.live.replace(/^https:\/\//, ''), k: 'Live', url: L.live, hay: L.line }); items.push({ t: L.title + ' source code', s: L.source.replace(/^https:\/\//, ''), k: 'Source', url: L.source, hay: L.line }); });
    RJ.entries.forEach(function (e) {
      items.push({ t: plain(e.title), s: [plain(e.role), plain(e.org), when(e)].filter(Boolean).join(' · '), d: plain(e.summary), k: catLabel(e.category[0]), url: href(e), hay: [plain(e.role), plain(e.summary), (e.tags || []).join(' '), e.category.join(' '), (e.details || []).map(plain).join(' ')].join(' ') });
    });
    Object.keys(RJ.people).forEach(function (id) { var p = RJ.people[id]; items.push({ t: p.name, s: p.role, k: 'Person', url: 'about.html?q=' + encodeURIComponent(p.name.replace(/^(Dr\.|Mrs\.|Ms\.|Mr\.)\s+/, '')) }); });
    items.push({ t: 'Copy email address', s: RJ.profile.email, k: 'Action', act: 'copy' });
    items.push({ t: 'Toggle light or dark theme', s: 'Saved on this device', k: 'Action', act: 'theme' });
    items.push({ t: 'Printable CV', s: 'Renders every entry as a resume', k: 'Action', url: 'about.html#cv-section' });
    return items;
  }
  (function palette() {
    var dlg = $('#palette'), input = $('#pal-input'), list = $('#pal-list');
    if (!dlg || !input || typeof dlg.showModal !== 'function') { $$('[data-palette]').forEach(function (b) { b.hidden = true; }); return; }
    var ITEMS = paletteItems(), shown = [], active = 0, back = null;
    function score(it, q, words) {
      if (!q) return it.k === 'Page' ? 0 : (it.k === 'Project' ? 1 : 9);
      var t = it.t.toLowerCase();
      var fields = [it.t, it.s || '', it.hay || '', it.k];
      var translations = /[\u3400-\u9fff]/.test(q) ? fields.map(localizedSearch) : [];
      var all = fields.concat(translations).join(' ').toLowerCase();
      for (var i = 0; i < words.length; i++) if (all.indexOf(words[i]) < 0) return 99;
      if (t.indexOf(q) === 0) return 1;
      if ((' ' + t).indexOf(' ' + q) > -1) return 2;
      if (t.indexOf(q) > -1) return 3;
      return words.every(function (w) { return t.indexOf(w) > -1; }) ? 4 : 6;
    }
    function hl(s, q) { s = esc(s); if (!q) return s; var i = s.toLowerCase().indexOf(esc(q).toLowerCase()); return i < 0 ? s : s.slice(0, i) + '<mark>' + s.slice(i, i + esc(q).length) + '</mark>' + s.slice(i + esc(q).length); }
    function render() {
      var q = input.value.trim().toLowerCase(), words = q.split(/\s+/).filter(Boolean);
      shown = ITEMS.map(function (it, i) { return { it: it, s: score(it, q, words), i: i }; })
        .filter(function (o) { return o.s < (q ? 99 : 9); }).sort(function (a, b) { return a.s - b.s || a.i - b.i; }).slice(0, 40).map(function (o) { return o.it; });
      active = Math.min(active, Math.max(0, shown.length - 1));
      if (!shown.length) { list.innerHTML = '<li class="empty">Nothing matches. Try a tool, a year, or a place.</li>'; input.removeAttribute('aria-activedescendant'); return; }
      list.innerHTML = shown.map(function (it, i) {
        return '<li role="option" id="po-' + i + '" aria-selected="' + (i === active) + '" data-i="' + i + '"><span class="pt">' + hl(it.t, q) + '</span><span class="ps">' + esc(it.s || '') + '</span>' + (it.d ? '<span class="pd">' + hl(it.d, q) + '</span>' : '') + '<span class="pk">' + esc(it.k) + '</span></li>';
      }).join('');
      mark();
    }
    function mark() {
      $$('li[role="option"]', list).forEach(function (li, i) { li.setAttribute('aria-selected', i === active ? 'true' : 'false'); });
      var cur = D.getElementById('po-' + active);
      if (cur) { input.setAttribute('aria-activedescendant', cur.id); cur.scrollIntoView({ block: 'nearest' }); }
    }
    function choose(i) {
      var it = shown[i]; if (!it) return;
      back = null; dlg.close();
      if (it.act === 'copy') return copyText(RJ.profile.email, 'Email address copied');
      if (it.act === 'theme') return setTheme(getTheme() === 'dark' ? 'light' : 'dark', true);
      var u = new URL(it.url, location.href);
      if (u.pathname === location.pathname && u.search === location.search && u.hash) { location.hash = u.hash; jumpTo(u.hash.slice(1)); }
      else location.href = it.url;
    }
    function open() { if (dlg.open) return; back = D.activeElement; input.value = ''; active = 0; render(); dlg.showModal(); input.focus(); }
    list.addEventListener('click', function (e) { var li = e.target.closest('li[role="option"]'); if (li) choose(+li.getAttribute('data-i')); });
    list.addEventListener('mousemove', function (e) { var li = e.target.closest('li[role="option"]'); if (li && +li.getAttribute('data-i') !== active) { active = +li.getAttribute('data-i'); mark(); } });
    dlg.addEventListener('close', function () { if (back && back.focus) back.focus(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    input.addEventListener('input', function () { active = 0; render(); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (shown.length) { active = (active + 1) % shown.length; mark(); } }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (shown.length) { active = (active - 1 + shown.length) % shown.length; mark(); } }
      else if (e.key === 'Enter') { e.preventDefault(); choose(active); }
    });
    $$('[data-palette]').forEach(function (b) { b.addEventListener('click', open); });
    D.addEventListener('keydown', function (e) {
      var t = e.target, tag = (t.tagName || '').toLowerCase();
      var typing = tag === 'input' || tag === 'textarea' || tag === 'select' || t.isContentEditable;
      if ((e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) || ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K'))) { e.preventDefault(); open(); }
    });
  })();

  function jumpTo(id) {
    var el = D.getElementById(id); if (!el) return;
    for (var panel = el.closest('details'); panel; panel = panel.parentElement.closest('details')) panel.open = true;
    var det = el.querySelector('details'); if (det) det.open = true;
    el.classList.add('in');
    el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  }
  function hashJump() { if (location.hash.length > 1) { var id = decodeURIComponent(location.hash.slice(1)); if (D.body.hasAttribute('data-unified')) {
    id = { selected: 'research-evidence', 'photo-story': 'studio-roll', 'world-title': 'review-record' }[id] || id;
  } setTimeout(function () { jumpTo(id); }, 60); } }
  window.addEventListener('hashchange', hashJump);

  /* =====================================================================
     PAGE RENDERERS
     ===================================================================== */
  function fig(name, opts) { return '<div class="fig' + (opts && opts.full ? ' full' : '') + '" data-fig="' + name + '"></div>'; }
  function blk(title, items, cls) { return '<div class="blk ' + (cls || '') + '"><h3>' + esc(title) + '</h3><ul>' + items.map(function (x) { return '<li>' + rich(x) + '</li>'; }).join('') + '</ul></div>'; }
  function mount(id, html) { var el = D.getElementById(id); if (el) el.innerHTML = html; return el; }

  var R = {};

  /* ---------- Home ---------- */
  R.home = function () {
    mount('now-list', RJ.currently.map(function (c) {
      var e = byId(c.entry);
      return '<li class="rv"><span class="lab">' + esc(c.label) + '</span><p>' + rich(c.text) + '</p><a class="go" href="' + href(e) + '" aria-label="Open ' + esc(plain(e.title)) + '">Open &rarr;</a></li>';
    }).join(''));

    var reel = [
      { id: 'emotif', key: 'Face share of the decoder cut from <b>29–36%</b> to <b>6–9%</b> on 28 people it had never seen.', fig: 'emotif-faceshare' },
      { id: 'coh', key: 'CD8 T cells sat a median <b>14 µm</b> from tumor cells in G2 tumor versus <b>37 µm</b> in G3.', fig: 'coh-distance' },
      { id: 'swarm', key: 'A soybean oil core raised rigidity <b>1,600%</b>, to <b>0.841 N</b> of radial force.', fig: 'kresling' }
    ];
    mount('reel', reel.map(function (r, i) {
      var e = byId(r.id), s = resById(r.id);
      return '<li class="rv"><span class="reel-n">0' + (i + 1) + '</span><div class="reel-copy"><p class="meta">' + esc(s.field) + ' · ' + esc(when(e)) + '</p><h3><a href="research.html#e-' + e.id + '">' + esc(plain(e.title)) + '</a></h3><p>' + rich(e.summary) + '</p><p class="reel-key">' + r.key + '</p><a class="more meta" href="research.html#e-' + e.id + '">Read the full study &rarr;</a></div><div class="reel-fig">' + fig(r.fig) + '</div></li>';
    }).join(''));

    var order = ['neurotendrils', 'bioship', 'breathing', 'nss', 'robosub', 'drone', 'emotif', 'tweb', 'leukemia', 'swarm'];
    mount('builds', order.map(function (id) {
      var p = projById(id);
      return '<a href="project.html?id=' + id + '" class="rv"><div class="build-art" aria-hidden="true">' + (window.RJFig ? window.RJFig.art(id) : '') + '</div><div class="build-body"><p class="meta">' + esc(p.kicker) + '</p><h3>' + esc(p.title) + '</h3><p>' + rich(p.summary) + '</p><span class="meta"><span>Case study</span><span class="arrow">&rarr;</span></span></div></a>';
    }).join(''));

    var aw = RJ.entries.filter(function (e) { return e.featured && e.category.indexOf('award') > -1; });
    mount('strip', aw.map(function (e) {
      return '<li class="rv"><span class="place">' + esc(e.place || '') + '</span><span class="t"><a href="' + href(e) + '">' + esc(plain(e.title).replace(/^(First Place|1st Place|2nd Place|Grand Prize|Silver Medal|Semifinalist),?\s*/, '')) + '</a></span><span class="o">' + esc(plain(e.org)) + ' · ' + esc(when(e)) + '</span>' + clip(e.summary) + '<span>' + levelBadge(e.level) + '</span></li>';
    }).join(''));

  };

  /* ---------- Research ---------- */
  R.research = function () {
    var available = window.RJ_THUMBS || {};
    var researchPhotos = photos().filter(function (ph) { return available[ph.file]; });
    var dossier = D.body.hasAttribute('data-dossier');
    var selected = ['emotif', 'coh', 'swarm'];
    var studies = dossier ? RJ.research.filter(function (s) { return selected.indexOf(s.id) > -1; }) : RJ.research;
    mount('rs-toc', '<ol>' + studies.map(function (s, i) { return '<li><a href="#e-' + s.id + '" data-spy="' + s.id + '"><span>' + (i < 9 ? '0' : '') + (i + 1) + '</span>' + esc(s.short) + (dossier ? '' : '<small>' + esc(s.field) + '</small>') + '</a></li>'; }).join('') + '<li><a href="#publications" data-spy="publications"><span>+</span>Papers and talks</a></li></ol>');
    mount('rs-body', studies.map(function (s, i) {
      var e = byId(s.id), n = (i < 9 ? '0' : '') + (i + 1);
      var WIDE = ['emotif-pipeline', 'swarm-workflow', 'nss-systems', 'flexiv-rig', 'renata', 'aimi', 'leukemia', 'breathing', 'nt-arch', 'safety-gate', 'bioship-map', 'robosub', 'drone', 'tweb-flow'];
      var halves = s.figures.filter(function (f) { return WIDE.indexOf(f) < 0; });
      var figs = s.figures.map(function (f) { var full = WIDE.indexOf(f) > -1 || (halves.length % 2 === 1 && f === halves[halves.length - 1]); return fig(f, { full: full }); }).join('');
      var images = researchPhotos.filter(function (ph) {
        return ph.entry === s.id || (e.project && ph.project === e.project);
      });
      return '<section class="rs-sec" id="e-' + s.id + '" aria-labelledby="h-' + s.id + '">' +
        '<div class="rs-top rv"><span class="rs-n" aria-hidden="true">' + n + '</span><div><p class="meta">' + esc(s.field) + '</p><h2 id="h-' + s.id + '">' + esc(plain(e.title)) + '</h2>' +
        '<div class="rs-meta"><span class="mono">' + esc(when(e)) + '</span><span class="mono">' + rich(e.org) + '</span>' + statusPill(e.status) + (e.project && projById(e.project) ? '<a class="mono" href="project.html?id=' + e.project + '">Project page &rarr;</a>' : '') + '</div><p class="rs-sum">' + rich(e.summary) + '</p></div></div>' +
        '<p class="rs-q rv"><span class="sr-only">Question: </span>' + rich(s.question) + '</p>' +
        '<div class="rs-cols rv">' + blk('Methods and my part', s.methods) + blk('Results', s.results) + '</div>' +
        '<div class="rs-status rv"><div><h4>Status</h4><p>' + rich(s.status) + (s.next ? ' ' + rich(s.next) : '') + '</p></div><div><h4>Collaborators</h4><p>' + rich(s.collaborators) + '</p></div><div><h4>Role</h4><p>' + rich(e.role) + '</p></div><div><h4>Tools</h4>' + tagsHtml(s.tools) + '</div></div>' +
        (figs ? '<div class="rs-evidence"><h3>Figures and demonstrations</h3><div class="rs-figs">' + figs + '</div></div>' : '') +
        (images.length ? '<div class="rs-photos"><h3>Photographs and images</h3>' + stripHtml(images, 'Photos and images for ' + plain(e.title)) + '</div>' : '') +
        '</section>';
    }).join(''));
    var pubs = RJ.entries.filter(function (e) { return e.category.indexOf('publication') > -1 || e.category.indexOf('conference') > -1 || ['emotif-study', 'emotif-phase2', 'ocsef-2027'].indexOf(e.id) > -1; });
    if (dossier) pubs = pubs.filter(function (e) {
      return selected.indexOf(e.project) > -1 || ['pub-coh', 'pub-jshs'].indexOf(e.id) > -1;
    });
    mount('rs-pubs', pubs.map(function (e) {
      return '<li id="e-' + e.id + '" class="rv"><span class="mono">' + esc(e.status || catLabel(e.category[0])) + '</span><div><b>' + esc(plain(e.title)) + '</b> <span class="muted">' + rich(e.org) + '</span><p class="muted" style="margin:4px 0 0">' + rich(e.summary) + '</p></div></li>';
    }).join(''));
    if (dossier) spy($$('.rs-toc a[data-spy]'), $$('.rs-sec, #publications'));
    else researchIndex(studies);
  };
  function researchIndex(studies) {
    var publications = $('#publications');
    var sections = $$('#rs-body .rs-sec').concat([publications]);
    var links = $$('#rs-toc a');
    var reader = $('#rs-body');
    var pager = D.createElement('nav');
    pager.className = 'research-pager';
    pager.setAttribute('aria-label', 'Previous or next study');
    publications.after(pager);

    function update() {
      var target = D.getElementById(location.hash.slice(1));
      var active = target && target.closest('.rs-sec');
      if (sections.indexOf(active) === -1) active = sections[0];

      sections.forEach(function (section) { section.hidden = section !== active; });
      reader.hidden = active === publications;
      links.forEach(function (link) {
        if (link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
      var current = sections.indexOf(active);
      pager.innerHTML = [current - 1, current + 1].map(function (i, direction) {
        if (!sections[i]) return '<span></span>';
        var label = studies[i] ? studies[i].short : 'Papers and talks';
        return '<a href="#' + sections[i].id + '">' + (direction ? '' : '← ') + esc(label) + (direction ? ' →' : '') + '</a>';
      }).join('');
    }
    window.addEventListener('hashchange', update);
    update();
  }
  function spy(links, secs) {
    if (!('IntersectionObserver' in window) || !links.length) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = en.target.id.replace(/^e-/, '');
        links.forEach(function (a) { var on = a.getAttribute('data-spy') === id; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      });
    }, { rootMargin: '-30% 0px -65% 0px' });
    secs.forEach(function (s) { io.observe(s); });
  }

  /* ---------- Projects ---------- */
  R.projects = function () {
    var covers = {
      neurotendrils: 'neurotendrils-arm.jpg', emotif: 'emotif-world.jpg', bioship: 'bioship-gameplay.jpg',
      breathing: 'space-spacecraft-illustration.jpg', swarm: 'ocsef-ryan.jpg', nss: 'nss-ad-astra-team.jpg',
      robosub: 'robosub-2025-auv.jpg', drone: 'drone-course-obstacle-arches.jpg', tweb: 'tweb-club-fair.jpg'
    };
    var photoByFile = new Map(photos().map(function (ph) { return [ph.file, ph]; }));
    mount('pgrid', RJ.projects.map(function (p) {
      var cover = photoByFile.get(covers[p.id]);
      var media = cover
        ? '<img src="' + esc(thumbOf(cover.src)) + '" alt="' + esc(cover.alt) + '" loading="lazy" decoding="async">'
        : '<div class="case-diagram" aria-hidden="true">' + (window.RJFig ? window.RJFig.art(p.id) : '') + '</div>';
      return '<article class="case-card"><div class="case-media">' + media + '</div><div class="case-copy">' +
        '<p class="meta">' + esc(p.kicker) + '</p><h3><a href="project.html?id=' + p.id + '">' + esc(p.title) + ' <span aria-hidden="true">↗</span></a></h3>' +
        '<p>' + rich(p.summary) + '</p>' + tagsHtml(p.tools.slice(0, 3)) + '</div></article>';
    }).join(''));
  };

  /* ---------- Project detail ---------- */
  R.project = function () {
    var id = new URLSearchParams(location.search).get('id'), p = projById(id);
    var head = $('#pd-head'), body = $('#pd-body');
    if (!p) {
      head.innerHTML = '<p class="kicker mono">Project</p><h1>Pick a <em>project</em></h1><p class="lede">That project id was not found. Here is the full list.</p>';
      body.innerHTML = '<ul class="svc">' + RJ.projects.map(function (x) { return '<li><a href="project.html?id=' + x.id + '">' + esc(x.title) + '</a><p class="muted" style="margin:4px 0 0">' + rich(x.summary) + '</p></li>'; }).join('') + '</ul>';
      return;
    }
    var e = byId(p.entry), i = RJ.projects.indexOf(p), n = RJ.projects.length;
    var prev = RJ.projects[(i - 1 + n) % n], next = RJ.projects[(i + 1) % n];
    D.title = p.title + ' | Ryan Jian';
    var md = $('meta[name="description"]'); if (md) md.setAttribute('content', plain(p.summary));
    head.innerHTML = '<div class="page-head-grid"><div><p class="kicker mono">Project ' + (i < 9 ? '0' : '') + (i + 1) + ' of ' + n + ' · ' + esc(p.kicker) + '</p><h1>' + esc(p.title) + '</h1><p class="pd-sum">' + rich(p.summary) + '</p>' +
      (p.links.length ? '<p class="pd-links">' + p.links.map(function (l) { return '<a class="btn' + (l.kind === 'live' ? '' : ' line') + '" href="' + esc(l.url) + '" rel="noopener">' + esc(l.label) + (l.kind === 'live' ? ' &nearr;' : '') + '</a>'; }).join('') + '</p>' : '') + '</div><span class="big-num" aria-hidden="true">' + (i < 9 ? '0' : '') + (i + 1) + '</span>' + (p.hero ? '<div class="pd-hero' + (p.heroPhoto ? ' photo' : '') + '" hidden></div>' : '') + '</div>';
    if (p.hero) probe(PHOTO_DIR + p.hero, function (ok) {
      var box = $('.pd-hero', head); if (!ok || !box) return;
      var slot = RJ.photoSlots.filter(function (x) { return x.file === p.hero; })[0] || {};
      box.innerHTML = '<img src="' + PHOTO_DIR + esc(p.hero) + '" alt="' + esc(slot.alt || p.title) + '" decoding="async">'; box.hidden = false;
      var bn = $('.big-num', head); if (bn) bn.hidden = true;
    });
    var related = RJ.entries.filter(function (x) { return x.project === p.id; });
    var res = p.research ? resById(p.research) : null;
    body.innerHTML = '<div class="pd-grid"><div class="pd-main">' +
      '<div class="rv"><p class="meta">The problem</p><p class="pd-problem">' + rich(p.problem) + '</p></div>' +
      p.figures.map(function (f) { return '<div class="rv">' + fig(f) + '</div>'; }).join('') +
      '<div class="pd-cols rv">' + blk('What I built', p.built) + blk('Results', p.results) + '</div>' +
      (related.length ? '<div class="rv"><p class="meta" style="margin-bottom:10px">On the record</p><ul class="pd-related">' + related.map(function (x) { return '<li><span class="mono">' + esc(when(x)) + '</span><div><a href="about.html?q=' + encodeURIComponent(plain(x.title)) + '#e-' + x.id + '">' + esc(plain(x.title)) + '</a>' + clip(x.summary) + '</div></li>'; }).join('') + '</ul></div>' : '') +
      (res ? '<p class="rv"><a class="btn line" href="research.html#e-' + res.id + '">Read the research write-up &rarr;</a></p>' : '') +
      '</div><aside class="pd-side" aria-label="Project facts">' +
      '<div class="pd-mine"><h3>My part</h3><p>' + rich(p.mine) + '</p></div>' +
      '<dl><div><dt>When</dt><dd>' + esc(when(e)) + '</dd></div><div><dt>Role</dt><dd>' + rich(e.role) + '</dd></div><div><dt>Where</dt><dd>' + rich(e.org) + '</dd></div>' +
      ((e.people || []).length ? '<div><dt>People</dt><dd>' + e.people.map(function (pid) { return rich('{p:' + pid + '}'); }).join(', ') + '</dd></div>' : '') +
      '<div><dt>Tools</dt><dd>' + tagsHtml(p.tools) + '</dd></div></dl></aside></div>' +
      '<section class="pd-photos" data-gallery-sec aria-labelledby="h-photos"><div class="sec-mini"><p class="meta" id="h-photos">Photos</p></div><div data-gallery="project:' + p.id + '" data-label="Photos of ' + esc(p.title) + '"></div></section>' +
      '<nav class="pd-nav" aria-label="More projects"><a href="project.html?id=' + prev.id + '" rel="prev"><span class="meta">&larr; Previous</span><span class="t">' + esc(prev.title) + '</span></a><a href="project.html?id=' + next.id + '" rel="next"><span class="meta">Next &rarr;</span><span class="t">' + esc(next.title) + '</span></a></nav>';
  };

  /* ---------- Maker portfolio ---------- */
  R.portfolio = function () {
    var L = RJ.portfolio || [], two = function (i) { return (i < 9 ? '0' : '') + (i + 1); };
    var all = photos();
    function findPh(file) { for (var i = 0; i < all.length; i++) if (all[i].type !== 'video' && all[i].file === file) return all[i]; return null; }
    function dates(p) { if (p.when) return p.when; var e = p.entry ? byId(p.entry) : null; return e ? when(e) : ''; }
    function list(items) { return '<ul class="pf-list">' + items.map(function (x) { return '<li>' + rich(x) + '</li>'; }).join('') + '</ul>'; }
    function linkBtn(l) {
      var ext = /^https?:/.test(l.url);
      return '<a class="btn' + (l.kind === 'live' ? '' : ' line') + '" href="' + esc(l.url) + '"' + (ext ? ' rel="noopener"' : '') + '>' + esc(l.label) + (l.kind === 'live' ? ' &nearr;' : l.kind === 'page' ? ' &rarr;' : '') + '</a>';
    }
    mount('pf-index', L.map(function (p, i) {
      return '<li><a href="#p-' + p.id + '"><span class="n mono">' + two(i) + '</span><span class="t">' + esc(p.title) + '</span><span class="k">' + esc(p.kicker) + '</span><span class="d mono">' + esc(dates(p)) + '</span></a></li>';
    }).join(''));
    mount('pf-rail', '<p class="meta">Projects</p><ol>' + L.map(function (p, i) {
      return '<li><a href="#p-' + p.id + '" data-spy="p-' + p.id + '"><span>' + two(i) + '</span>' + esc(p.short) + '</a></li>';
    }).join('') + '</ol>');
    mount('pf-body', L.map(function (p, i) {
      var steps = [], n = 0;
      function step(title, html, cls) { n++; steps.push('<section class="pf-step' + (cls ? ' ' + cls : '') + '"><h3><span class="mono" aria-hidden="true">' + n + '</span>' + title + '</h3>' + html + '</section>'); }
      if (p.problem) step('Problem', '<p>' + rich(p.problem) + '</p>');
      if (p.mine || p.built) step('What I built',
        (p.mine ? '<div class="pf-mine"><p class="pf-mine-h">My part</p><p>' + rich(p.mine) + '</p></div>' : '') +
        (p.built ? (p.builtLabel ? '<p class="pf-sub">' + esc(p.builtLabel) + '</p>' : '') + list(p.built) : ''));
      var how = '';
      (p.figs || []).forEach(function (f) { how += '<div class="pf-fig">' + fig(f) + '</div>'; });
      if (p.pair) {
        var pl = p.pair.files.map(findPh).filter(Boolean);
        if (pl.length) { var ps = registerSet(pl); how += '<div class="pf-pair"><p class="pf-sub">' + esc(p.pair.title) + '</p><div class="pf-pair-in">' + pl.map(function (ph, k) { return frame(ph, k, ps); }).join('') + '</div></div>'; }
      }
      if (p.video) how += '<div class="pf-video" data-video="' + esc(p.video) + '"></div>';
      if (how) step('How it works', how);
      if ((p.stats || []).length || (p.points || []).length || (p.didnt || []).length) step('Evidence',
        ((p.stats || []).length ? '<dl class="pf-stats' + (p.stats.length === 4 ? ' n4' : '') + '">' + p.stats.map(function (s) { return '<div><dt>' + esc(s[1]) + '</dt><dd>' + esc(s[0]) + '</dd></div>'; }).join('') + '</dl>' : '') +
        ((p.points || []).length ? list(p.points) : '') +
        ((p.didnt || []).length ? '<div class="pf-didnt"><p class="pf-sub">What did not hold up</p>' + list(p.didnt) + '</div>' : ''));
      if (p.next) step('What I would change next', '<p>' + rich(p.next) + '</p>');
      if ((p.links || []).length) step('Links', '<p class="pf-links">' + p.links.map(linkBtn).join('') + '</p>' +
        '<p class="pf-urls mono">' + p.links.filter(function (l) { return /^https?:/.test(l.url); }).map(function (l) { return esc(l.url.replace(/^https:\/\//, '').replace(/\/$/, '')); }).join('<br>') + '</p>');
      var strip = (p.photos || []).map(findPh).filter(Boolean), stripHtml = '';
      if (strip.length) { var set = registerSet(strip); stripHtml = '<div class="pf-sheet" aria-label="Photos: ' + esc(p.title) + '"><div class="pf-sheet-in n' + Math.min(strip.length, 5) + '">' + strip.map(function (ph, k) { return frame(ph, k, set); }).join('') + '</div></div>'; }
      return '<article class="pf-spread' + (p.compact ? ' compact' : '') + '" id="p-' + p.id + '" aria-labelledby="pt-' + p.id + '">' +
        '<header class="pf-side"><p class="pf-no mono">No. ' + two(i) + '</p><p class="pf-kick">' + esc(p.kicker) + '</p><h2 id="pt-' + p.id + '">' + esc(p.title) + '</h2><p class="pf-line">' + rich(p.line) + '</p>' +
        '<dl class="pf-facts"><div><dt>Role</dt><dd>' + rich(p.role) + '</dd></div><div><dt>Team</dt><dd>' + rich(p.team) + '</dd></div><div><dt>Dates</dt><dd>' + esc(dates(p)) + '</dd></div><div><dt>Status</dt><dd>' + rich(p.status) + '</dd></div>' +
        ((p.tools || []).length ? '<div class="pf-tools"><dt>Tools</dt><dd>' + tagsHtml(p.tools) + '</dd></div>' : '') + '</dl></header>' +
        '<div class="pf-main">' + steps.join('') + '</div>' + stripHtml + '</article>';
    }).join(''));
    spy($$('#pf-rail a[data-spy]'), $$('.pf-spread'));
    var pb = $('[data-print]'); if (pb) pb.addEventListener('click', function () { window.print(); });
    /* Before printing, load every thumbnail now (lazy frames below the fold would print empty). */
    window.addEventListener('beforeprint', function () {
      $$('.pf-spread .ph:not([data-probed])').forEach(function (f) { f.setAttribute('data-probed', '1'); });
      $$('.pf-spread .ph').forEach(function (f) {
        if ($('img', f)) { $('img', f).loading = 'eager'; return; }
        var src = thumbOf(f.getAttribute('data-src'));
        if (!window.RJ_THUMBS || !window.RJ_THUMBS[src.split('/').pop()]) return;
        var img = D.createElement('img'); img.alt = f.getAttribute('data-alt') || ''; img.src = src; var b = $('.ph-open', f); b.insertBefore(img, b.firstChild); f.classList.add('loaded');
      });
    });
  };

  /* ---------- Archive ---------- */
  R.archive = function () {
    var cats = Object.keys(RJ.categories);
    var yearSet = {}; RJ.entries.forEach(function (e) { years(e).forEach(function (y) { yearSet[y] = 1; }); });
    var yrs = Object.keys(yearSet).sort();
    var S = { q: '', cats: [], year: '', sort: 'new', view: 'list' };
    var qEl = $('#ax-q'), yEl = $('#ax-year'), sEl = $('#ax-sort'), list = $('#ax-out'), countEl = $('#ax-count');
    yEl.innerHTML = '<option value="">All years</option>' + yrs.map(function (y) { return '<option value="' + y + '">' + y + '</option>'; }).join('') + '<option value="undated">Undated</option>';
    $('#ax-chips').innerHTML = cats.map(function (c) {
      var n = RJ.entries.filter(function (e) { return e.category.indexOf(c) > -1; }).length;
      return '<button type="button" class="chip" data-cat="' + c + '" aria-pressed="false"><span class="dot"></span>' + esc(catLabel(c)) + ' <span class="n">' + n + '</span></button>';
    }).join('');
    function read() {
      var u = new URLSearchParams(location.search);
      S.q = u.get('q') || ''; S.cats = (u.get('cat') || '').split(',').filter(function (c) { return cats.indexOf(c) > -1; });
      S.year = u.get('year') || ''; S.sort = ['new', 'old', 'az'].indexOf(u.get('sort')) > -1 ? u.get('sort') : 'new';
      S.view = u.get('view') === 'timeline' ? 'timeline' : 'list';
    }
    function write() {
      var u = new URLSearchParams();
      if (S.q) u.set('q', S.q); if (S.cats.length) u.set('cat', S.cats.join(',')); if (S.year) u.set('year', S.year);
      if (S.sort !== 'new') u.set('sort', S.sort); if (S.view !== 'list') u.set('view', S.view);
      var s = u.toString(); history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash);
    }
    function sync() {
      qEl.value = S.q; yEl.value = S.year; sEl.value = S.sort;
      $$('#ax-chips .chip').forEach(function (b) { b.setAttribute('aria-pressed', S.cats.indexOf(b.getAttribute('data-cat')) > -1 ? 'true' : 'false'); });
      $$('#ax-view button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-view') === S.view ? 'true' : 'false'); });
    }
    function hay(e) {
      var fields = [plain(e.title), plain(e.org), plain(e.role), plain(e.summary)].concat(
        (e.details || []).map(plain), e.tags || [], (e.people || []).map(function (id) {
          return RJ.people[id] ? RJ.people[id].name : '';
        }), when(e));
      var translations = /[\u3400-\u9fff]/.test(S.q) ? fields.map(localizedSearch) : [];
      return fields.concat(translations).join(' ').toLowerCase();
    }
    function filtered() {
      var words = S.q.toLowerCase().split(/\s+/).filter(Boolean);
      var out = RJ.entries.filter(function (e) {
        if (S.cats.length && !S.cats.some(function (c) { return e.category.indexOf(c) > -1; })) return false;
        if (S.year === 'undated' && e.start) return false;
        if (S.year && S.year !== 'undated' && years(e).indexOf(+S.year) < 0) return false;
        if (words.length) { var h = hay(e); for (var i = 0; i < words.length; i++) if (h.indexOf(words[i]) < 0) return false; }
        return true;
      });
      if (S.sort === 'az') out.sort(function (a, b) { return plain(a.title).localeCompare(plain(b.title)); });
      else if (S.sort === 'old') out.sort(function (a, b) { var ka = key(a.start), kb = key(b.start); if (ka == null && kb == null) return plain(a.title).localeCompare(plain(b.title)); if (ka == null) return 1; if (kb == null) return -1; return ka - kb || (key(a.end, 1) || 0) - (key(b.end, 1) || 0); });
      else out.sort(sortNew);
      return out;
    }
    function item(e) {
      var more = (e.details || []).length || (e.numbers || []).length || (e.links || []).length;
      return '<li class="ax-item" id="e-' + e.id + '"><span class="ax-date">' + esc(when(e)) + '</span><div><div class="ax-t"><a href="' + href(e) + '">' + esc(plain(e.title)) + '</a> ' + statusPill(e.status) + ' ' + levelBadge(e.level) + '</div><div class="ax-o">' + rich(e.org) + (e.role ? ' · ' + rich(e.role) : '') + '</div><p class="ax-s">' + rich(e.summary) + '</p>' +
        (more ? '<details class="ax-more"><summary>Details</summary><ul>' + (e.details || []).map(function (d) { return '<li>' + rich(d) + '</li>'; }).join('') + (e.numbers && e.numbers.length ? '<li><b>By the numbers:</b> ' + esc(e.numbers.join('; ')) + '</li>' : '') + (e.links || []).map(function (l) { return '<li>' + linkHtml(l) + '</li>'; }).join('') + '</ul>' + tagsHtml(e.tags) + '</details>' : '') +
        '</div><span class="ax-cats" aria-label="Categories: ' + esc(e.category.map(catLabel).join(', ')) + '">' + e.category.map(function (c) { return '<i class="cdot c-' + c + '" title="' + esc(catLabel(c)) + '"></i>'; }).join('') + '</span></li>';
    }
    function gradeOf(y) { return { 2024: 'Summer before 9th, then 9th grade', 2025: '9th, summer, 10th', 2026: '10th, summer, 11th', 2027: '11th grade', 2028: 'Class of 2028' }[y] || ''; }
    function renderList(rows) {
      if (S.sort === 'az') return '<div class="ax-year"><div class="ax-year-h">A–Z</div><ul class="ax-items">' + rows.map(item).join('') + '</ul></div>';
      var groups = [], cur = null;
      rows.forEach(function (e) { var g = e.start ? e.start.slice(0, 4) : 'Undated'; if (!cur || cur.g !== g) { cur = { g: g, rows: [] }; groups.push(cur); } cur.rows.push(e); });
      return groups.map(function (g) { return '<div class="ax-year"><h2 class="ax-year-h">' + g.g + '<small>' + (g.g === 'Undated' ? 'Ongoing or date not recorded' : esc(gradeOf(+g.g))) + ' · ' + g.rows.length + '</small></h2><ul class="ax-items">' + g.rows.map(item).join('') + '</ul></div>'; }).join('');
    }
    function renderTimeline(rows) {
      var dated = rows.filter(function (e) { return e.start; }), und = rows.filter(function (e) { return !e.start; });
      var K0 = 2024 * 12 + 5, K1 = 2027 * 12 + 7, PX = 36, LW = 0, W = (K1 - K0 + 1) * PX;
      function x(k) { return (Math.max(K0, Math.min(K1 + 1, k)) - K0) * PX + LW; }
      var bands = [['Summer', 2024, 5, 7, 1], ['9th grade', 2024, 8, 16, 0], ['Summer', 2025, 5, 7, 1], ['10th grade', 2025, 8, 16, 0], ['Summer', 2026, 5, 7, 1], ['11th grade', 2026, 8, 16, 0], ['Summer', 2027, 5, 7, 1]];
      var bandHtml = bands.map(function (b) { var a = b[1] * 12 + b[2], z = b[1] * 12 + b[3] + 1; return '<div class="tl-band' + (b[4] ? ' summer' : '') + '" style="left:' + x(a) + 'px;width:' + (x(z) - x(a)) + 'px"></div>'; }).join('');
      var axis = bands.map(function (b) { var a = b[1] * 12 + b[2]; return '<span class="tl-band-l" style="left:' + x(a) + 'px">' + b[0] + '</span>'; }).join('');
      for (var k = K0; k <= K1; k++) { var m = k % 12; if (m === 0 || m === 6) axis += '<span class="tl-tick" style="left:' + (x(k) + 1) + 'px">' + MONTHS[m] + ' ' + Math.floor(k / 12) + '</span>'; }
      var rowsHtml = dated.map(function (e) {
        var vague = e.start.length === 4, a = key(e.start), z = e.end ? key(e.end, 1) : (vague ? key(e.start, 1) : a);
        var point = !vague && !e.end, cls = 'tl-bar' + (e.status === 'planned' ? ' planned' : '') + (vague && e.status !== 'planned' ? ' vague' : '') + (point ? ' point' : '') + (!vague && e.status !== 'planned' && (e.category.indexOf('award') > -1 || e.category.indexOf('research') > -1) ? ' pink' : '');
        var L = x(a), Wd = point ? 12 : Math.max(8, x(z + 1) - L), lab = plain(e.title), right = L + Wd + 4;
        var labStyle = right + lab.length * 6.8 > W ? 'right:' + (W - L + 6) + 'px' : 'left:' + (point ? L + 10 : right) + 'px';
        return '<div class="tl-row"><button type="button" class="' + cls + '" style="left:' + L + 'px;width:' + Wd + 'px" data-go="' + e.id + '" data-info="' + e.id + '" aria-label="' + esc(lab + ', ' + when(e)) + '" title="' + esc(lab + ' · ' + when(e) + '. ' + plain(e.summary)) + '"></button><a class="tl-lab" data-info="' + e.id + '" style="' + labStyle + '" href="' + href(e) + '">' + esc(lab) + '</a></div>';
      }).join('');
      var nowX = x(key(TODAY)) + PX / 2;
      return '<div class="tl-wrap" tabindex="0" role="region" aria-label="Timeline, scrolls in both directions"><div class="tl" style="width:' + W + 'px"><div class="tl-axis">' + axis + '</div><div class="tl-rows">' + bandHtml + rowsHtml + '</div><div class="tl-now" style="left:' + nowX + 'px"><span>Now</span></div></div></div>' +
        '<div class="tl-info" aria-live="polite"><p class="meta">Hover or focus a bar or label to read what it was.</p></div>' + '<ul class="tl-legend"><li><i style="background:var(--pink)"></i>Research or award, month known</li><li><i style="background:var(--ink)"></i>Other, month known</li><li><i style="background:repeating-linear-gradient(135deg,var(--ink-3) 0 4px,transparent 4px 7px);border:1px solid var(--ink-3)"></i>Only the year is known</li><li><i style="border:1.5px dashed var(--pink)"></i>Planned</li><li><i style="background:var(--pink-soft)"></i>Summer</li></ul>' +
        (und.length ? '<div class="tl-undated"><p class="meta">Undated or ongoing (' + und.length + ')</p><ul>' + und.map(function (e) { return '<li><a href="' + href(e) + '">' + esc(plain(e.title)) + '</a>' + clip(e.summary) + '</li>'; }).join('') + '</ul></div>' : '');
    }
    function render() {
      var rows = filtered();
      countEl.innerHTML = 'Showing <b>' + rows.length + '</b> of ' + RJ.entries.length + ' entries';
      if (!rows.length) { list.innerHTML = '<div class="ax-empty"><p>Nothing matches those filters.</p><button type="button" class="btn line" id="ax-clear2">Clear filters</button></div>'; $('#ax-clear2').addEventListener('click', clear); return; }
      list.innerHTML = S.view === 'timeline' ? renderTimeline(rows) : renderList(rows);
      if (S.view === 'timeline') {
        var w = $('.tl-wrap', list); if (w) w.scrollLeft = Math.max(0, w.scrollWidth - w.clientWidth - 160);
      }
    }
    function update() { write(); sync(); render(); }
    function clear() { S.q = ''; S.cats = []; S.year = ''; S.sort = 'new'; update(); qEl.focus(); }
    var qt; qEl.addEventListener('input', function () { clearTimeout(qt); qt = setTimeout(function () { S.q = qEl.value.trim(); write(); render(); }, 120); });
    yEl.addEventListener('change', function () { S.year = yEl.value; update(); });
    sEl.addEventListener('change', function () { S.sort = sEl.value; update(); });
    $('#ax-chips').addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return; var c = b.getAttribute('data-cat'), i = S.cats.indexOf(c);
      if (i > -1) S.cats.splice(i, 1); else S.cats.push(c); update();
    });
    $('#ax-view').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; S.view = b.getAttribute('data-view'); update(); });
    $('#ax-clear').addEventListener('click', clear);
    $('#ax-link').addEventListener('click', function () { copyText(location.href, 'Link to this view copied'); });
    list.addEventListener('click', function (e) {
      var b = e.target.closest('[data-go]'); if (!b) return;
      S.view = 'list'; update(); var id = 'e-' + b.getAttribute('data-go'); history.replaceState(null, '', location.pathname + location.search + '#' + id); jumpTo(id);
      var el = D.getElementById(id); if (el) { el.classList.add('flash'); setTimeout(function () { el.classList.remove('flash'); }, 1600); }
    });
    function info(ev) {
      var t = ev.target.closest && ev.target.closest('[data-info]'), box = $('.tl-info', list); if (!t || !box) return;
      var e = byId(t.getAttribute('data-info')); if (!e || box.getAttribute('data-for') === e.id) return;
      box.setAttribute('data-for', e.id);
      box.innerHTML = '<p class="meta">' + esc(when(e)) + (e.role ? ' · ' + esc(plain(e.role)) : '') + '</p><p class="tl-info-t"><a href="' + href(e) + '">' + esc(plain(e.title)) + '</a></p><p class="tl-info-s">' + esc(plain(e.summary)) + '</p>';
    }
    list.addEventListener('pointerover', info); list.addEventListener('focusin', info);
    window.addEventListener('popstate', function () { read(); sync(); render(); });
    read(); sync(); render();
  };

  R.dashboard = function () {
    var metrics = [
      [RJ.entries.length, 'record entries'], [RJ.research.length, 'research studies'],
      [RJ.projects.length, 'project case studies'], [RJ.entries.filter(function (e) { return e.category.indexOf('award') > -1; }).length, 'awards and recognitions']
    ];
    mount('record-stats', metrics.map(function (pair) {
      return '<div><dt>' + esc(pair[1]) + '</dt><dd>' + esc(pair[0]) + '</dd></div>';
    }).join(''));
    R.archive();
  };

  /* ---------- Awards ---------- */
  R.awards = function () {
    var aw = RJ.entries.filter(function (e) { return e.category.indexOf('award') > -1; });
    mount('aw-body', RJ.awardFields.map(function (f) {
      var rows = aw.filter(function (e) { return e.field === f.id; }).sort(sortNew);
      if (!rows.length) return '';
      return '<section class="aw-group" id="g-' + f.id + '" aria-labelledby="gh-' + f.id + '"><h2 id="gh-' + f.id + '" class="rv">' + esc(f.label) + '<small>' + rows.length + (rows.length === 1 ? ' entry' : ' entries') + '</small></h2><ul class="aw-list">' + rows.map(function (e, i) {
        var word = e.place && !/^\d/.test(e.place) && e.place.length > 3;
        return '<li class="aw-row rv" id="e-' + e.id + '" style="--i:' + Math.min(i, 4) + '"><span class="aw-place' + (word ? ' word' : '') + '">' + esc(e.place || '') + '</span><div><div class="aw-t">' + esc(plain(e.title)) + '</div><div class="aw-o">' + rich(e.org) + '</div><p class="aw-s">' + rich(e.summary) + (e.project ? ' <a href="project.html?id=' + e.project + '">Project</a>' : '') + '</p></div><div class="aw-r"><span class="mono">' + esc(when(e)) + '</span>' + levelBadge(e.level) + '</div></li>';
      }).join('') + '</ul></section>';
    }).join(''));
  };

  /* ---------- Leadership ---------- */
  R.leadership = function () {
    var used = {};
    mount('ld-body', RJ.leadership.map(function (L, i) {
      var e = byId(L.entry); used[e.id] = 1;
      return '<section class="ld" id="e-' + e.id + '" aria-labelledby="lh-' + e.id + '"><div class="ld-body rv">' + (L.video ? '<div class="ld-video" data-video="' + esc(L.video) + '"></div>' : '') + '<p class="meta">' + (i < 9 ? '0' : '') + (i + 1) + ' · ' + esc(when(e)) + '</p><h2 id="lh-' + e.id + '">' + esc(plain(e.title)) + '</h2><p class="role">' + rich(e.role) + '</p><p>' + rich(e.summary) + '</p>' +
        (e.details && e.details.length ? blk('Details', e.details) : '') + (e.project ? '<p><a class="btn line" href="project.html?id=' + e.project + '">Case study &rarr;</a></p>' : '') + '</div>' +
        (L.scale.length ? '<div class="ld-scale rv" aria-label="Scale">' + L.scale.map(function (s) { return '<div><b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></div>'; }).join('') + '</div>' : '<div class="ld-scale rv"><div><b>Soon</b><span>Channel links are on the way.</span></div></div>') + '</section>';
    }).join(''));
    var rest = RJ.entries.filter(function (e) { return !used[e.id] && !D.getElementById('e-' + e.id) && (e.category.indexOf('leadership') > -1 || e.category.indexOf('service') > -1); }).sort(sortNew);
    mount('ld-rest', rest.map(function (e) { return '<li id="e-' + e.id + '" class="rv"><span class="meta">' + esc(when(e)) + ' · ' + esc(e.category.filter(function (c) { return c === 'service' || c === 'leadership'; }).map(catLabel).join(', ')) + '</span><a href="' + (href(e).indexOf('fun.html') === 0 ? 'about.html?q=' + encodeURIComponent(plain(e.title)) : href(e)) + '"><b>' + esc(plain(e.title)) + '</b></a><p class="muted" style="margin:4px 0 0">' + rich(e.summary) + '</p></li>'; }).join(''));
  };

  /* ---------- Music ---------- */
  R.music = function () {
    var comp = RJ.entries.filter(function (e) { return e.category.indexOf('music') > -1 && e.category.indexOf('award') > -1; });
    var order = { '1st': 0, '2nd': 1, 'HM': 2 };
    comp.sort(function (a, b) { var ka = key(a.start), kb = key(b.start); if (ka != null || kb != null) { if (ka == null) return 1; if (kb == null) return -1; if (kb !== ka) return kb - ka; } return (a.place in order ? order[a.place] : 9) - (b.place in order ? order[b.place] : 9); });
    mount('mu-comp', comp.map(function (e) {
      return '<li id="e-' + e.id + '" class="rv"><span class="p' + (e.place.length > 3 ? ' word' : '') + '">' + esc(e.place) + '</span><span><b>' + esc(plain(e.org)) + '</b><br><span class="muted">' + esc(plain(e.title).replace(/^[^,]+,\s*/, '')) + '</span><span class="mu-s">' + rich(e.summary) + '</span></span><span class="y">' + esc(e.start ? when(e) : 'Year not listed') + '</span></li>';
    }).join(''));
    var up = byId('rach2');
    mount('mu-up', '<p class="meta">' + esc(up.status) + ' · ' + esc(when(up)) + '</p><p class="mu-piece">Rachmaninoff<br><em>Piano Concerto No. 2</em></p><p class="muted" style="margin:0">' + rich(up.summary) + '</p>');
    var perf = ['cbu', 'piano-teaching', 'iexplore-competition'].map(byId);
    mount('mu-perf', perf.map(function (e) { return '<li id="e-' + e.id + '" class="rv"><span class="meta">' + esc(when(e)) + '</span><b>' + esc(plain(e.title)) + '</b><p class="muted" style="margin:4px 0 0">' + rich(e.summary) + '</p></li>'; }).join(''));
    function pics(id) {
      var l = photos().filter(function (p) { return p.type !== 'video' && p.entry === id; });
      if (!l.length) return '';
      var set = registerSet(l);
      return '<div class="mu-pics">' + l.map(function (p, i) { return frame(p, i, set, 'mu-pic'); }).join('') + '</div>';
    }
    $$('#mu-comp > li[id], #mu-perf > li[id]').forEach(function (li) { li.insertAdjacentHTML('beforeend', pics(li.id.slice(2))); });
    mount('mu-ph', pics('piano'));
    ['#mu-comp', '#mu-perf', '#mu-ph'].forEach(function (s) { var el = $(s); if (el) loadFrames(el); });
  };

  /* ---------- Academics ---------- */
  R.academics = function () {
    var A = RJ.academics;
    mount('ac-figs', A.gpa.concat(A.tests).map(function (g) { return '<div><b>' + esc(g.value) + '</b><span>' + esc(g.label) + (g.note ? ', ' + esc(g.note) : '') + '</span></div>'; }).join(''));
    mount('ap-sheet', A.ap.map(function (a) { var s = ''; for (var i = 1; i <= 5; i++) s += '<i class="' + (i <= a.score ? 'f' : '') + '"></i>'; return '<li><span>AP ' + esc(a.exam) + '</span><span class="ap-score" aria-label="Score ' + a.score + ' of 5">' + s + '<b>' + a.score + '</b></span></li>'; }).join(''));
    mount('courses', A.current.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join(''));
    mount('ac-honors', (A.honorEntries ? A.honorEntries.map(byId).filter(Boolean).map(function (e) { return '<li><span class="meta">' + esc(when(e)) + '</span><b>' + esc(plain(e.title)) + '</b><p class="muted" style="margin:4px 0 0">' + rich(e.summary) + '</p></li>'; }) : A.honors.map(function (c) { return '<li>' + esc(c) + '</li>'; })).join(''));
    /* skills matrix: columns are every project/research id used by any skill */
    var cols = [];
    RJ.skills.forEach(function (s) { s.projects.forEach(function (p) { if (cols.indexOf(p) < 0) cols.push(p); }); });
    var colInfo = cols.map(function (id) {
      var p = projById(id), r = resById(id), e = byId(id);
      return { id: id, label: p ? p.title : (r ? r.short : plain(e.title)), url: p ? 'project.html?id=' + id : 'research.html#e-' + id };
    });
    var html = '<table class="matrix"><caption class="sr-only">Skills by project. A dot means the skill was used on that project.</caption><thead><tr><th scope="col"><span class="sr-only">Skill</span></th>' +
      colInfo.map(function (c, j) { return '<th scope="col" data-col="' + j + '"><a href="' + c.url + '">' + esc(c.label) + '</a></th>'; }).join('') + '</tr></thead><tbody>';
    var g = null;
    RJ.skills.forEach(function (s, i) {
      if (s.group !== g) { g = s.group; html += '<tr class="grp"><th colspan="' + (cols.length + 1) + '" scope="rowgroup">' + esc(g) + '</th></tr>'; }
      html += '<tr data-row="' + i + '"><th scope="row"><button type="button" aria-pressed="false">' + esc(s.name) + '</button></th>' +
        cols.map(function (c, j) { var on = s.projects.indexOf(c) > -1; return '<td data-col="' + j + '">' + (on ? '<i title="' + esc(s.name + ' in ' + colInfo[j].label) + '"></i><span class="sr-only">used</span>' : '') + '</td>'; }).join('') + '</tr>';
    });
    html += '</tbody></table>';
    var mw = mount('matrix', html), det = $('#skill-detail');
    mw.addEventListener('click', function (e) {
      var b = e.target.closest('th[scope="row"] button'); if (!b) return;
      var tr = b.closest('tr'), i = +tr.getAttribute('data-row'), s = RJ.skills[i], was = tr.classList.contains('on');
      $$('tr.on', mw).forEach(function (r) { r.classList.remove('on'); $('button', r).setAttribute('aria-pressed', 'false'); });
      if (was) { det.innerHTML = 'Select a skill to see where I used it.'; return; }
      tr.classList.add('on'); b.setAttribute('aria-pressed', 'true');
      det.innerHTML = s.projects.length ? '<b>' + esc(s.name) + '</b>: ' + s.projects.map(function (id) { var c = colInfo[cols.indexOf(id)]; return '<a href="' + c.url + '">' + esc(c.label) + '</a>'; }).join(', ') + '.' : '<b>' + esc(s.name) + '</b>: part of my toolkit, not tied to one project in these write-ups.';
    });
    mw.addEventListener('mouseover', function (e) { var td = e.target.closest('[data-col]'); $$('.col-on', mw).forEach(function (x) { x.classList.remove('col-on'); }); $$('thead th.on', mw).forEach(function (x) { x.classList.remove('on'); }); if (!td) return; var j = td.getAttribute('data-col'); $$('td[data-col="' + j + '"]', mw).forEach(function (x) { x.classList.add('col-on'); }); var th = $('thead th[data-col="' + j + '"]', mw); if (th) th.classList.add('on'); });
    mw.addEventListener('mouseleave', function () { $$('.col-on', mw).forEach(function (x) { x.classList.remove('col-on'); }); });
  };

  /* ---------- About (and the printable CV) ---------- */
  R.about = function () {
    mount('ab-interests', RJ.interests.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join(''));
    mount('ab-links', RJ.profile.links.map(function (l) { return '<li>' + linkHtml(l) + '</li>'; }).join(''));
    mount('ab-also', ['swim', 'travel-2025', 'channel'].map(byId).map(function (e) { return '<li id="e-' + e.id + '"><span class="meta">' + esc(when(e)) + '</span><b>' + esc(plain(e.title)) + '</b><p class="muted" style="margin:4px 0 0">' + rich(e.summary) + '</p></li>'; }).join(''));
    mount('cv', cvHtml());
    var pb = $('#cv-print'); if (pb) pb.addEventListener('click', function () { window.print(); });
  };
  function cvHtml() {
    var P = RJ.profile, A = RJ.academics, E = RJ.entries.slice().sort(sortNew);
    function ce(e, withDetails) {
      return '<div class="ce"><div class="ce-h"><b>' + esc(plain(e.title)) + '</b><span>' + esc(when(e)) + '</span></div>' +
        ((e.org || e.role) ? '<div class="ce-r">' + esc([plain(e.org), plain(e.role)].filter(Boolean).join(', ')) + '</div>' : '') +
        '<p>' + esc(plain(e.summary)) + '</p>' + (withDetails && e.details && e.details.length ? '<ul>' + e.details.map(function (d) { return '<li>' + esc(plain(d)) + '</li>'; }).join('') + '</ul>' : '') + '</div>';
    }
    function sec(title, test, det) { var rows = E.filter(test); return rows.length ? '<h2>' + esc(title) + '</h2>' + rows.map(function (e) { return ce(e, det); }).join('') : ''; }
    var has = function (c) { return function (e) { return e.category[0] === c; }; };
    var out = '<h1>' + esc(P.name) + '</h1><p class="cv-sub">' + esc(P.focus) + '</p><p class="cv-sub">' + esc(P.email) + ' · ' + P.links.filter(function (l) { return l.url; }).map(function (l) { return esc(l.url.replace(/^https?:\/\//, '')); }).join(' · ') + '</p>';
    out += '<h2>Education</h2><div class="ce"><div class="ce-h"><b>' + esc(A.school) + '</b><span>Class of ' + esc(A.classOf) + '</span></div><div class="ce-r">' + esc(A.program) + '</div><p>GPA ' + A.gpa.map(function (g) { return esc(g.value) + ' ' + esc(g.label.replace(' GPA', '').toLowerCase()); }).join(', ') + ' · ' + A.tests.map(function (t) { return esc(t.label) + ' ' + esc(t.value); }).join(' · ') + '</p><p>AP: ' + A.ap.map(function (a) { return esc(a.exam) + ' (' + a.score + ')'; }).join(', ') + '</p><p>Current: ' + esc(A.current.join(', ')) + '</p></div>';
    out += sec('Research', function (e) { return e.category[0] === 'research'; }, true);
    out += sec('Engineering', function (e) { return e.category[0] === 'engineering'; }, true);
    out += sec('Publications and submissions', has('publication'), false);
    out += sec('Leadership and service', function (e) { return e.category[0] === 'leadership' || e.category[0] === 'service'; }, true);
    out += sec('Awards', has('award'), false);
    out += sec('Music', has('music'), false);
    out += sec('Conferences and talks', has('conference'), false);
    out += sec('Athletics', has('athletics'), false);
    out += sec('Academics', has('academics'), false);
    out += sec('Travel', has('travel'), false);
    var groups = {}; RJ.skills.forEach(function (s) { (groups[s.group] = groups[s.group] || []).push(s.name); });
    out += '<h2>Skills</h2><div class="cv-skills">' + Object.keys(groups).map(function (g) { return '<p><b>' + esc(g) + ':</b> ' + esc(groups[g].join('; ')) + '</p>'; }).join('') + '<p><b>Languages:</b> ' + esc(P.languages.join(', ')) + '</p></div>';
    return out;
  }

  /* ================================================================
     Carousels, live-link cards, photo frames, gallery, lightbox
     ================================================================ */
  var ICON_L = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  var ICON_R = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';

  /* A snap-scrolling row with arrow buttons, arrow keys, Home/End, and native touch swipe. */
  function carousel(label, itemsHtml, cls) {
    return '<div class="car ' + (cls || '') + '" data-car><div class="car-ctl"><span class="car-pos mono" aria-hidden="true"></span><button type="button" class="icon-btn car-prev" aria-label="Previous: ' + esc(label) + '">' + ICON_L + '</button><button type="button" class="icon-btn car-next" aria-label="Next: ' + esc(label) + '">' + ICON_R + '</button></div>' +
      '<div class="car-track" tabindex="0" role="region" aria-roledescription="carousel" aria-label="' + esc(label) + '. Use the arrow keys to move.">' + itemsHtml + '</div></div>';
  }
  function wireCarousels(scope) {
    $$('[data-car]:not([data-wired])', scope).forEach(function (c) {
      c.setAttribute('data-wired', '1');
      var track = $('.car-track', c), prev = $('.car-prev', c), next = $('.car-next', c), pos = $('.car-pos', c);
      function items() { return Array.prototype.slice.call(track.children); }
      function current() {
        var l = track.scrollLeft, best = 0, d = 1e9;
        items().forEach(function (it, i) { var dd = Math.abs(it.offsetLeft - track.offsetLeft - l); if (dd < d) { d = dd; best = i; } });
        return best;
      }
      function go(i) {
        var its = items(); if (!its.length) return;
        i = Math.max(0, Math.min(its.length - 1, i));
        track.scrollTo({ left: its[i].offsetLeft - track.offsetLeft, behavior: reduced() ? 'auto' : 'smooth' });
      }
      function update() {
        var max = track.scrollWidth - track.clientWidth - 2, n = items().length;
        prev.disabled = track.scrollLeft <= 2; next.disabled = track.scrollLeft >= max;
        c.classList.toggle('static', max <= 0);
        if (pos) pos.textContent = n ? (Math.min(n, current() + 1) + ' / ' + n) : '';
      }
      prev.addEventListener('click', function () { go(current() - 1); });
      next.addEventListener('click', function () { go(current() + 1); });
      track.addEventListener('keydown', function (e) {
        if (e.target !== track) return;
        var k = e.key;
        if (k === 'ArrowRight') { e.preventDefault(); go(current() + 1); }
        else if (k === 'ArrowLeft') { e.preventDefault(); go(current() - 1); }
        else if (k === 'Home') { e.preventDefault(); go(0); }
        else if (k === 'End') { e.preventDefault(); go(items().length - 1); }
      });
      var t; track.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(update, 60); }, { passive: true });
      window.addEventListener('resize', update);
      update();
    });
  }

  /* ---------- Live links ("Try it") ---------- */
  function launchCards() {
    return RJ.launch.map(function (L, i) {
      var p = projById(L.project);
      return '<article class="lc" aria-labelledby="lc-' + L.id + '"><div class="lc-art" aria-hidden="true">' + (window.RJFig ? window.RJFig.preview(L.id) : '') + '<span class="lc-tag mono">Schematic</span></div>' +
        '<div class="lc-body"><span class="lc-n" aria-hidden="true">0' + (i + 1) + '</span><p class="meta">' + esc(L.kicker) + '</p><h3 id="lc-' + L.id + '">' + esc(L.title) + '</h3><p class="lc-line">' + esc(L.line) + '</p>' +
        '<p class="lc-btns">' + (L.live ? '<a class="btn" href="' + esc(L.live) + '" rel="noopener">Open live<span class="sr-only">: ' + esc(L.title) + '</span> &nearr;</a>' : '') +
        '<a class="btn line" href="' + esc(L.source) + '" rel="noopener">Source<span class="sr-only">: ' + esc(L.title) + ' on GitHub</span></a></p>' +
        (p ? '<a class="lc-more meta" href="project.html?id=' + p.id + '">Case study &rarr;</a>' : '') + '</div></article>';
    }).join('');
  }
  function mountLaunch(scope) {
    $$('[data-launch]', scope).forEach(function (el) { el.innerHTML = carousel('Live projects', launchCards(), 'car-launch'); });
  }

  /* ---------- Photos ---------- */
  var PHOTO_DIR = 'assets/photos/';
  var PH_STATE = {}; /* src -> 'ok' | 'missing' | 'loading' */
  var PH_WAIT = {};
  var PH_DIM = {}; /* src -> [naturalWidth, naturalHeight] */
  function probe(src, cb) {
    var mm = window.RJ_THUMBS && /^assets\/photos\/(?:thumbs\/)?([^\/]+)$/.exec(src);
    if (mm && !window.RJ_THUMBS[mm[1]]) { PH_STATE[src] = 'missing'; cb(false); return; }
    if (mm && /\/thumbs\//.test(src) && !PH_DIM[src]) PH_DIM[src] = window.RJ_THUMBS[mm[1]];
    if (PH_STATE[src] === 'ok' || PH_STATE[src] === 'missing') { cb(PH_STATE[src] === 'ok'); return; }
    (PH_WAIT[src] = PH_WAIT[src] || []).push(cb);
    if (PH_STATE[src] === 'loading') return;
    PH_STATE[src] = 'loading';
    var im = new Image();
    im.onload = function () { PH_STATE[src] = 'ok'; PH_DIM[src] = [im.naturalWidth, im.naturalHeight]; (PH_WAIT[src] || []).forEach(function (f) { f(true); }); PH_WAIT[src] = []; };
    im.onerror = function () { PH_STATE[src] = 'missing'; (PH_WAIT[src] || []).forEach(function (f) { f(false); }); PH_WAIT[src] = []; };
    im.src = src;
  }
  /* Grids, strips and polaroids use the 600px set in assets/photos/thumbs; the lightbox and heroes use the full file. */
  function thumbOf(src) { var m = /^assets\/photos\/([^\/]+\.jpg)$/i.exec(src || ''); return m ? PHOTO_DIR + 'thumbs/' + m[1] : src; }
  function videoItem(v) {
    var e = v.entry ? byId(v.entry) : null;
    return { type: 'video', audio: v.audio !== false, w: v.w, h: v.h, src: v.poster, video: v.src, file: v.src.split('/').pop(), label: 'Video: ' + v.title, alt: v.alt || v.title, caption: v.caption, groups: [].concat(v.group || []), project: v.project || '', pos: v.pos || '', duration: v.duration || '', date: e && e.start ? when(e) : '' };
  }
  function videoById(id) { for (var i = 0; i < (RJ.videos || []).length; i++) if (RJ.videos[i].id === id) return RJ.videos[i]; return null; }
  function photos() {
    var out = (RJ.videos || []).map(videoItem).concat(RJ.photoSlots.map(function (s) {
      var e = s.entry ? byId(s.entry) : null;
      return { src: PHOTO_DIR + s.file, file: s.file, label: s.label, alt: s.alt, caption: s.caption, groups: [].concat(s.group || []), project: s.project || '', entry: s.entry || '', pos: s.pos || '', date: e && e.start ? when(e) : '' };
    }));
    (RJ.gallery || []).forEach(function (g) {
      out.push({ src: g.src, file: g.src.split('/').pop(), label: 'Photo: ' + (g.caption || g.alt || ''), alt: g.alt || '', caption: g.caption || '', groups: [].concat(g.group || []), project: g.project || '', pos: g.pos || '', date: g.date ? fmt1(g.date) : '' });
    });
    return out;
  }
  var PH_ICON = '<svg viewBox="0 0 40 30" width="40" height="30" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="1" y="5" width="38" height="24" rx="2"/><path d="M13 5l3-4h8l3 4"/><circle cx="20" cy="17" r="7"/></svg>';
  var PLAY = '<span class="ph-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span>';
  function frame(ph, i, set, cls) {
    var vid = ph.type === 'video';
    return '<figure class="ph' + (vid ? ' ph-video' : '') + (cls ? ' ' + cls : '') + '" data-src="' + esc(ph.src) + '" data-alt="' + esc(ph.alt) + '"' + (ph.pos ? ' data-pos="' + esc(ph.pos) + '"' : '') + '>' +
      '<button type="button" class="ph-open" data-set="' + set + '" data-i="' + i + '" aria-label="' + (vid ? 'Play video: ' + esc(ph.caption) : 'Open ' + esc(ph.label)) + '">' +
      (vid ? PLAY + (ph.duration ? '<span class="ph-dur mono" aria-hidden="true">' + esc(ph.duration) + '</span>' : '') : '') +
      '<span class="ph-ph"><span class="ph-icon">' + PH_ICON + '</span><span class="ph-label">' + esc(ph.label) + '</span><span class="ph-file mono">' + esc(ph.file) + '</span></span></button>' +
      '<figcaption><span>' + esc(ph.caption) + '</span>' + (ph.date ? '<span class="mono">' + esc(ph.date) + '</span>' : '') + '</figcaption></figure>';
  }
  function loadFrames(scope) {
    var figs = $$('.ph:not([data-probed])', scope);
    function go(f) {
      f.setAttribute('data-probed', '1');
      var src = thumbOf(f.getAttribute('data-src'));
      probe(src, function (ok) {
        if (!ok) { f.classList.add('missing'); return; }
        var btn = $('.ph-open', f); if (!btn || $('img', btn)) return;
        var img = D.createElement('img'); img.alt = f.getAttribute('data-alt') || ''; img.loading = 'lazy'; img.decoding = 'async';
        if (PH_DIM[src]) { img.width = PH_DIM[src][0]; img.height = PH_DIM[src][1]; }
        img.src = src;
        if (f.getAttribute('data-pos')) img.style.objectPosition = f.getAttribute('data-pos');
        var dim = PH_DIM[src]; if (dim && dim[1] > dim[0] * 1.1) f.classList.add('tall');
        btn.insertBefore(img, btn.firstChild); f.classList.add('loaded');
        if (!f.classList.contains('ph-video')) btn.setAttribute('aria-label', 'Open photo: ' + img.alt);
      });
    }
    if (!('IntersectionObserver' in window)) { figs.forEach(go); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { io.unobserve(en.target); go(en.target); } }); }, { rootMargin: '400px 400px' });
    figs.forEach(function (f) { io.observe(f); });
  }
  var SETS = [];
  function registerSet(list) { SETS.push(list); return SETS.length - 1; }
  function stripHtml(list, label) {
    var set = registerSet(list);
    return carousel(label, list.map(function (ph, i) { return frame(ph, i, set); }).join(''), 'car-photos');
  }
  function filterPhotos(spec) {
    var all = photos(); if (!spec || spec === 'all') return all;
    var kv = spec.split(':');
    return all.filter(function (p) { return kv[0] === 'group' ? p.groups.indexOf(kv[1]) > -1 : kv[0] === 'project' ? p.project === kv[1] : true; });
  }
  function mountStrips(scope) {
    $$('[data-gallery]:not([data-done])', scope).forEach(function (el) {
      el.setAttribute('data-done', '1');
      var list = filterPhotos(el.getAttribute('data-gallery'));
      if (!list.length) { var sec = el.closest('[data-gallery-sec]'); if (sec) sec.hidden = true; return; }
      el.innerHTML = stripHtml(list, el.getAttribute('data-label') || 'Photos');
    });
  }
  function mountPortraits(scope) {
    $$('[data-portrait]', scope).forEach(function (el) {
      var files = (el.getAttribute('data-portrait') || 'portrait.jpg').split(/\s+/).filter(Boolean);
      (function tryNext(k) {
        if (k >= files.length) return;
        var src = PHOTO_DIR + files[k];
        probe(src, function (ok) {
          if (!ok) { tryNext(k + 1); return; }
          var slot = RJ.photoSlots.filter(function (x) { return x.file === files[k]; })[0] || {};
          el.innerHTML = '<img src="' + src + '" alt="' + esc(slot.alt || 'Portrait of Ryan Jian') + '" decoding="async"' + (slot.pos ? ' style="object-position:' + esc(slot.pos) + ';transform-origin:' + esc(slot.pos) + (slot.zoom ? ';transform:scale(' + (+slot.zoom) + ')' : '') + '"' : '') + '>'; el.hidden = false;
        });
      })(0);
    });
  }


  /* Lightbox: one dialog, opened from any frame. Arrows, Esc, swipe. */
  var LB = null;
  function lightbox() {
    if (LB) return LB;
    var dlg = D.createElement('dialog'); dlg.className = 'lb'; dlg.setAttribute('aria-label', 'Photo viewer');
    dlg.innerHTML = '<div class="lb-in"><div class="lb-stage"></div><div class="lb-bar"><p class="lb-cap"></p><span class="lb-n mono"></span>' +
      '<button type="button" class="icon-btn lb-prev" aria-label="Previous photo">' + ICON_L + '</button><button type="button" class="icon-btn lb-next" aria-label="Next photo">' + ICON_R + '</button>' +
      '<button type="button" class="icon-btn lb-x" aria-label="Close photo viewer"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div></div>';
    D.body.appendChild(dlg);
    var st = { set: 0, i: 0, back: null };
    var stage = $('.lb-stage', dlg);
    function show() {
      var list = SETS[st.set], ph = list[st.i];
      $('.lb-n', dlg).textContent = (st.i + 1) + ' / ' + list.length;
      $('.lb-cap', dlg).innerHTML = esc(ph.caption) + (ph.date ? ' <span class="mono">' + esc(ph.date) + '</span>' : '');
      $('.lb-prev', dlg).disabled = list.length < 2; $('.lb-next', dlg).disabled = list.length < 2;
      stage.innerHTML = '<div class="ph-ph big"><span class="ph-icon">' + PH_ICON + '</span><span class="ph-label">' + esc(ph.label) + '</span><span class="ph-file mono">Add ' + esc(PHOTO_DIR + ph.file) + '</span></div>';
      if (ph.type === 'video') { stage.innerHTML = videoTag(ph.video, ph.src, ph.alt, ph.audio === false, ph.w, ph.h); return; }
      probe(ph.src, function (ok) { if (ok && SETS[st.set][st.i] === ph) stage.innerHTML = '<img src="' + esc(ph.src) + '" alt="' + esc(ph.alt) + '" draggable="false">'; });
    }
    function step(d) { var n = SETS[st.set].length; st.i = (st.i + d + n) % n; show(); }
    $('.lb-prev', dlg).addEventListener('click', function () { step(-1); });
    $('.lb-next', dlg).addEventListener('click', function () { step(1); });
    $('.lb-x', dlg).addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', function (e) { if (e.target && e.target.tagName === 'VIDEO') return; if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } });
    dlg.addEventListener('close', function () { stage.innerHTML = ''; if (st.back && st.back.focus) st.back.focus(); });
    var x0 = null, y0 = null;
    stage.addEventListener('dragstart', function (e) { e.preventDefault(); });
    stage.addEventListener('pointerdown', function (e) { if (e.target.tagName === 'VIDEO') { x0 = null; return; } x0 = e.clientX; y0 = e.clientY; });
    stage.addEventListener('pointercancel', function () { x0 = null; });
    stage.addEventListener('pointerup', function (e) { if (x0 == null) return; var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1); });
    LB = { open: function (set, i) { st.set = set; st.i = i; st.back = D.activeElement; show(); if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', ''); $('.lb-x', dlg).focus(); } };
    return LB;
  }
  D.addEventListener('click', function (e) {
    var b = e.target.closest('.ph-open'); if (!b) return;
    lightbox().open(+b.getAttribute('data-set'), +b.getAttribute('data-i'));
  });

  function dims(w, h) { return w && h ? ' width="' + (+w) + '" height="' + (+h) + '"' : ''; }
  function videoTag(src, poster, label, muted, w, h) {
    return '<video controls preload="none" playsinline' + (muted ? ' muted' : '') + dims(w, h) + ' poster="' + esc(poster) + '" aria-label="' + esc(label) + '"><source src="' + esc(src) + '" type="video/mp4"><a href="' + esc(src) + '">Watch the video</a></video>';
  }
  function mountVideos(scope) {
    $$('[data-video]:not([data-done])', scope).forEach(function (el) {
      el.setAttribute('data-done', '1');
      var v = videoById(el.getAttribute('data-video')); if (!v) return;
      var it = videoItem(v);
      el.innerHTML = '<figure class="vid' + (v.w > v.h ? ' wide' : '') + '">' + videoTag(v.src, v.poster, v.alt || v.title, v.audio === false, v.w, v.h) + '<figcaption><span>' + esc(v.caption) + '</span><span class="mono">' + esc([it.date, v.duration].filter(Boolean).join(' · ')) + '</span></figcaption></figure>';
    });
  }

  /* ---------- Life outside the lab ---------- */
  var ICON_SOUND_OFF = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l4 6M21 9l-4 6"/></svg>';
  var ICON_SOUND_ON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>';
  var ICON_PLAY = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
  var ICON_PAUSE = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>';
  /* A video that plays inline: muted on hover (or tap), sound on click. */
  function inlineVideo(v, cls) {
    var it = videoItem(v), audio = v.audio !== false;
    return '<figure class="ivid ' + (cls || '') + '" data-ivid>' +
      '<video muted loop playsinline preload="none"' + dims(v.w, v.h) + ' poster="' + esc(v.poster) + '" aria-label="' + esc(v.alt || v.title) + '"><source src="' + esc(v.src) + '" type="video/mp4"></video>' +
      '<span class="ivid-btns"><button type="button" class="ivid-play" aria-label="Play: ' + esc(v.title) + '" aria-pressed="false">' + ICON_PLAY + '</button>' +
      (audio ? '<button type="button" class="ivid-sound" aria-label="Sound for ' + esc(v.title) + '" aria-pressed="false">' + ICON_SOUND_OFF + '</button>' : '') + '</span>' +
      (v.duration ? '<span class="ph-dur mono" aria-hidden="true">' + esc(v.duration) + '</span>' : '') +
      '<figcaption><span>' + esc(v.caption) + '</span>' + (it.date ? '<span class="mono">' + esc(it.date) + '</span>' : '') + '</figcaption></figure>';
  }
  function wireInlineVideos(scope) {
    var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
    $$('[data-ivid]:not([data-wired])', scope).forEach(function (fig) {
      fig.setAttribute('data-wired', '1');
      var vid = $('video', fig), pb = $('.ivid-play', fig), sb = $('.ivid-sound', fig), sticky = false;
      function sync() {
        var on = !vid.paused; fig.classList.toggle('playing', on);
        pb.setAttribute('aria-pressed', on ? 'true' : 'false'); pb.innerHTML = on ? ICON_PAUSE : ICON_PLAY;
        if (sb) { sb.setAttribute('aria-pressed', vid.muted ? 'false' : 'true'); sb.innerHTML = vid.muted ? ICON_SOUND_OFF : ICON_SOUND_ON; }
      }
      function play() { $$('[data-ivid] video').forEach(function (o) { if (o !== vid && !o.paused) o.pause(); }); var pr = vid.play(); if (pr && pr.catch) pr.catch(function () {}); }
      vid.addEventListener('play', sync); vid.addEventListener('pause', sync); vid.addEventListener('volumechange', sync);
      if (fine && !reduced()) {
        fig.addEventListener('mouseenter', function () { if (vid.paused) play(); });
        fig.addEventListener('mouseleave', function () { if (!sticky) { vid.pause(); vid.muted = true; } });
      }
      /* click or tap on the picture: first starts it muted on touch; with a mouse (already playing) turns sound on and keeps it playing */
      vid.addEventListener('click', function () {
        if (vid.paused) { play(); return; }
        if (sb && vid.muted) { vid.muted = false; sticky = true; return; }
        vid.pause(); sticky = false;
      });
      pb.addEventListener('click', function () { if (vid.paused) { play(); sticky = true; } else { vid.pause(); sticky = false; } });
      if (sb) sb.addEventListener('click', function () { vid.muted = !vid.muted; if (!vid.muted) { sticky = true; if (vid.paused) play(); } });
      sync();
    });
  }
  R.fun = function () {
    var all = photos(), cats = RJ.lifeCats || [], S = { c: '' };
    function find(fn) { for (var i = 0; i < all.length; i++) if (fn(all[i])) return all[i]; return null; }
    var chipsEl = $('#life-chips');
    if (chipsEl) chipsEl.innerHTML = '<button type="button" class="chip" data-c="">All <span class="n">' + RJ.life.length + '</span></button>' + cats.map(function (c) {
      var n = RJ.life.filter(function (t) { return t.cat === c.id; }).length;
      return n ? '<button type="button" class="chip" data-c="' + c.id + '">' + esc(c.label) + ' <span class="n">' + n + '</span></button>' : '';
    }).join('');
    function render() {
      var list = [], html = [], set = registerSet(list);
      RJ.life.forEach(function (t, k) {
        if (S.c && t.cat !== S.c) return;
        if (t.type === 'text') {
          var e = t.entry ? byId(t.entry) : null;
          html.push('<article class="cl-text' + (k % 7 === 5 ? ' blush' : '') + '"><p class="meta">' + esc(t.kicker) + '</p><h2>' + esc(t.title) + '</h2><p>' + esc(t.body) + '</p>' +
            (t.link ? '<a class="meta cl-link" href="' + esc(t.link.url) + '">' + esc(t.link.label) + ' &rarr;</a>' : (e ? '<a class="meta cl-link" href="about.html?q=' + encodeURIComponent(plain(e.title)) + '#e-' + e.id + '">On the record &rarr;</a>' : '')) + '</article>');
        } else if (t.type === 'album') {
          var al = t.files.map(function (f) { return find(function (p) { return p.type !== 'video' && p.file === f; }); }).filter(Boolean);
          if (!al.length) return;
          var aset = registerSet(al), cov = find(function (p) { return p.file === t.cover; }) || al[0];
          html.push('<figure class="ph cl-ph cl-album" data-src="' + esc(cov.src) + '" data-alt="' + esc(cov.alt) + '">' +
            '<button type="button" class="ph-open" data-set="' + aset + '" data-i="0" aria-label="Open the ' + esc(t.title) + ' photo essay, ' + al.length + ' photos">' +
            '<span class="ph-ph"><span class="ph-icon">' + PH_ICON + '</span><span class="ph-label">' + esc(t.title) + '</span></span><span class="cl-album-n mono" aria-hidden="true">' + al.length + ' photos</span></button>' +
            '<div class="cl-album-cap"><p class="meta">Photo essay · ' + al.length + ' photos</p><h2>' + esc(t.title) + '</h2><p>' + esc(t.intro) + '</p>' +
            (t.link ? '<a class="meta cl-link" href="' + esc(t.link) + '">See them all in a grid &rarr;</a>' : '') + '</div></figure>');
        } else if (t.type === 'video') {
          var v = videoById(t.id); if (v) html.push(inlineVideo(v, 'cl-ph'));
        } else {
          var ph = find(function (p) { return p.type !== 'video' && p.file === t.file; });
          if (ph) { list.push(ph); html.push(frame(ph, list.length - 1, set, 'cl-ph')); }
        }
      });
      $$('#collage video').forEach(function (v) { v.pause(); });
      mount('collage', html.join(''));
      $$('#life-chips .chip').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-c') === S.c ? 'true' : 'false'); });
      var c = $('#life-count'); if (c) c.textContent = (S.c ? html.length + ' of ' + RJ.life.length : RJ.life.length) + ' tiles';
      wireInlineVideos($('#collage')); loadFrames($('#collage'));
    }
    function read() { var c = new URLSearchParams(location.search).get('c') || ''; S.c = cats.some(function (x) { return x.id === c; }) ? c : ''; }
    if (chipsEl) chipsEl.addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return; S.c = b.getAttribute('data-c');
      history.replaceState(null, '', location.pathname + (S.c ? '?c=' + S.c : '')); render();
    });
    read(); render();
  };

  /* ---------- Try it page ---------- */
  R.launch = function () {
    mount('launch-list', RJ.launch.map(function (L, i) {
      return '<li class="rv"><span class="meta">0' + (i + 1) + '</span><div><b>' + esc(L.title) + '</b><p class="muted" style="margin:4px 0 0">' + esc(L.line) + '</p></div><div class="ll-links">' +
        (L.live ? '<a href="' + esc(L.live) + '" rel="noopener">' + esc(L.live.replace(/^https:\/\//, '').replace(/\/$/, '')) + '</a>' : '') +
        '<a href="' + esc(L.source) + '" rel="noopener">' + esc(L.source.replace(/^https:\/\//, '')) + '</a></div></li>';
    }).join(''));
  };

  /* ---------- Gallery page ---------- */
  R.gallery = function () {
    var all = photos(), groups = RJ.photoGroups, S = { g: '', view: 'grid' };
    var grid = $('#gal-grid'), count = $('#gal-count');
    $('#gal-chips').innerHTML = '<button type="button" class="chip" data-g="">All <span class="n">' + all.length + '</span></button>' + groups.map(function (g) {
      var n = all.filter(function (p) { return p.groups.indexOf(g.id) > -1; }).length;
      return n ? '<button type="button" class="chip" data-g="' + g.id + '">' + esc(g.label) + ' <span class="n">' + n + '</span></button>' : '';
    }).join('');
    function read() { var u = new URLSearchParams(location.search); S.g = u.get('g') || ''; S.view = u.get('view') === 'strip' ? 'strip' : 'grid'; if (S.g && !groups.some(function (g) { return g.id === S.g; })) S.g = ''; }
    function write() { var u = new URLSearchParams(); if (S.g) u.set('g', S.g); if (S.view !== 'grid') u.set('view', S.view); var q = u.toString(); history.replaceState(null, '', location.pathname + (q ? '?' + q : '')); }
    function render() {
      var list = S.g ? all.filter(function (p) { return p.groups.indexOf(S.g) > -1; }) : all;
      $$('#gal-chips .chip').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-g') === S.g ? 'true' : 'false'); });
      $$('#gal-view button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-view') === S.view ? 'true' : 'false'); });
      var set = registerSet(list);
      grid.className = 'gal ' + S.view;
      grid.innerHTML = S.view === 'strip' ? carousel('Photos', list.map(function (ph, i) { return frame(ph, i, set); }).join(''), 'car-photos') : list.map(function (ph, i) { return frame(ph, i, set); }).join('');
      count.textContent = list.length + (list.length === 1 ? ' frame' : ' frames');
      wireCarousels(grid); loadFrames(grid);
    }
    $('#gal-chips').addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b) return; S.g = b.getAttribute('data-g'); write(); render(); });
    $('#gal-view').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; S.view = b.getAttribute('data-view'); write(); render(); });
    window.addEventListener('popstate', function () { read(); render(); });
    read(); render();
  };

  /* Small API for heroes.js and ux.js */
  window.RJS = {
    photos: photos, thumbOf: thumbOf, toast: toast, copyText: copyText, reduced: reduced,
    projById: projById, resById: resById, byId: byId, plain: plain, esc: esc, when: when, href: href, key: key,
    openList: function (list, i) { lightbox().open(registerSet(list), i || 0); },
    findPhoto: function (file) { var all = photos(); for (var i = 0; i < all.length; i++) if (all[i].type !== 'video' && all[i].file === file) return all[i]; return null; },
    videoById: videoById, mountVideos: mountVideos, loadFrames: loadFrames
  };

  /* ---------------- Boot ---------------- */
  var counts = { research: RJ.research.length, projects: RJ.projects.length, archive: RJ.entries.length, awards: RJ.entries.filter(function (e) { return e.category.indexOf('award') > -1; }).length };
  $$('[data-count]').forEach(function (el) { var k = el.getAttribute('data-count'); if (counts[k] != null) el.textContent = counts[k]; });
  $$('[data-count-all]').forEach(function (el) { el.textContent = counts.archive; });
  $$('[data-count-awards]').forEach(function (el) { el.textContent = counts.awards; });
  (D.body.getAttribute('data-render') || PAGE).split(/\s+/).forEach(function (k) { if (R[k]) { try { R[k](); } catch (err) { if (window.console) console.error(err); } } });
  try { mountLaunch(D); mountVideos(D); mountStrips(D); wireCarousels(D); loadFrames(D); mountPortraits(D); } catch (err) { if (window.console) console.error(err); }
  if (window.RJFig) window.RJFig.mountAll(D);
  reveal(D);
  onScroll();
  hashJump();
})();
