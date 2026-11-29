/* portfolio-extra.js: the "more research" list and full-size figure viewing on the portfolio page. */
(function () {
  'use strict';
  var D = document, RJ = window.RJ, S = window.RJS;
  var list = D.getElementById('more-research');
  if (list && RJ && S) {
    var skip = { emotif: 1, coh: 1, swarm: 1 };
    list.innerHTML = RJ.research.filter(function (r) { return !skip[r.id]; }).map(function (r) {
      var e = S.byId(r.id);
      return '<li><a href="research.html#e-' + r.id + '"><strong>' + S.esc(S.plain(e ? e.title : r.short)) + '</strong><span>' + S.esc(r.field) + '</span></a></li>';
    }).join('');
  }
  var dlg;
  D.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-v3-zoom]'); if (!a) return;
    e.preventDefault();
    if (!dlg) {
      dlg = D.createElement('dialog'); dlg.className = 'v3-zoom';
      dlg.innerHTML = '<button type="button" class="v3-zoom-x" aria-label="Close">×</button><img alt=""><p></p>';
      D.body.appendChild(dlg);
      dlg.addEventListener('click', function (ev) { if (ev.target === dlg || ev.target.classList.contains('v3-zoom-x')) dlg.close(); });
    }
    var img = a.querySelector('img'), cap = a.parentNode.querySelector('figcaption');
    dlg.querySelector('img').src = a.getAttribute('href'); dlg.querySelector('img').alt = img ? img.alt : '';
    dlg.querySelector('p').textContent = cap ? cap.textContent : '';
    dlg.showModal();
  });
})();
