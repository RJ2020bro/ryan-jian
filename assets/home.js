/* home.js: the stat chart on the home page, drawn as a JoJo-style hexagon. */
(function () {
  'use strict';
  var D = document, host = D.getElementById('stand'), list = D.getElementById('stand-params');
  if (!host || !list) return;
  var STATS = [
    { k: 'Research', g: 'A', line: 'Emotif EEG study, City of Hope spatial biology, OCSEF honorable mention', url: 'portfolio.html#research' },
    { k: 'Engineering', g: 'A', line: 'RoboSub semifinalist twice, NSS First Prize, BioShip, NeuroTendrils', url: 'portfolio.html#projects' },
    { k: 'Music', g: 'A', line: '12 years of piano, Robert Turner Concerto winner, Rachmaninoff 2 with orchestra', url: 'fun.html#music' },
    { k: 'Leadership', g: 'A', line: 'NeuroTendrils ($20k raised), TWEB (23 clients), iExplore Music VP', url: 'fun.html#service' },
    { k: 'Athletics', g: 'B', line: 'Troy swim and dive, Scholar Athlete Award, NJROTC', url: 'fun.html#photos' },
    { k: 'Art', g: 'B', line: 'Graphite drawing, cooking, travel photography', url: 'fun.html#photos' }
  ];
  var LV = { S: 1, A: .84, B: .66, C: .48, D: .3, E: .14 };
  var NS = 'http://www.w3.org/2000/svg', cx = 200, cy = 200, R = 128;
  function pt(i, r) { var a = -Math.PI / 2 + i * Math.PI / 3; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }
  function n(tag, at, parent) { var e = D.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); (parent || svg).appendChild(e); return e; }
  var svg = D.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '-70 -10 540 420'); svg.setAttribute('aria-hidden', 'true');
  n('circle', { cx: cx, cy: cy, r: R + 34, class: 'st-ring' });
  ['E', 'D', 'C', 'B', 'A', 'S'].forEach(function (g) {
    n('polygon', { points: STATS.map(function (_, i) { return pt(i, R * LV[g]).join(','); }).join(' '), class: 'st-grid' + (g === 'S' ? ' st-outer' : '') });
  });
  STATS.forEach(function (_, i) { var p = pt(i, R); n('line', { x1: cx, y1: cy, x2: p[0], y2: p[1], class: 'st-spoke' }); });
  var shape = n('polygon', { points: STATS.map(function (s, i) { return pt(i, R * LV[s.g]).join(','); }).join(' '), class: 'st-shape' });
  var marks = STATS.map(function (s, i) {
    var g = n('g', { class: 'st-axis', 'data-i': i });
    var p = pt(i, R + 34);
    n('circle', { cx: p[0], cy: p[1], r: 19, class: 'st-badge' }, g);
    var t = n('text', { x: p[0], y: p[1] + 1, class: 'st-grade' }, g); t.textContent = s.g;
    var c = Math.cos(-Math.PI / 2 + i * Math.PI / 3), lx = p[0], ly = p[1] + 4, anc = 'middle';
    if (c > .3) { lx += 28; anc = 'start'; } else if (c < -.3) { lx -= 28; anc = 'end'; } else { ly += (i === 0 ? -32 : 36); }
    var lab = n('text', { x: lx, y: ly, class: 'st-label', 'text-anchor': anc }, g); lab.textContent = s.k.toUpperCase();
    return g;
  });
  host.appendChild(svg);
  list.innerHTML = STATS.map(function (s, i) {
    return '<li data-i="' + i + '"><a href="' + s.url + '"><span class="v3-grade">' + s.g + '</span><span class="v3-pk">' + s.k + '</span><span class="v3-pl">' + s.line + '</span></a></li>';
  }).join('');
  function on(i) {
    marks.forEach(function (m, j) { m.classList.toggle('on', j === i); });
    Array.prototype.forEach.call(list.children, function (li, j) { li.classList.toggle('on', j === i); });
  }
  list.addEventListener('pointerover', function (e) { var li = e.target.closest('li'); if (li) on(+li.getAttribute('data-i')); });
  list.addEventListener('focusin', function (e) { var li = e.target.closest('li'); if (li) on(+li.getAttribute('data-i')); });
  list.addEventListener('pointerleave', function () { on(-1); });
  marks.forEach(function (m, i) {
    m.addEventListener('pointerenter', function () { on(i); });
    m.addEventListener('click', function () { location.href = STATS[i].url; });
  });
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    shape.classList.add('st-pre');
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { shape.classList.remove('st-pre'); io.disconnect(); } }, { threshold: .4 });
    io.observe(host);
  }
})();
