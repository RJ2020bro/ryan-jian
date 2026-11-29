'use strict';
(function () {
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || !link.hash) return;
    const target = document.getElementById(link.hash.slice(1));
    if (target && target.matches('.lab-panel')) target.open = true;
  });

  if (typeof IntersectionObserver === 'function') {
    const links = [...document.querySelectorAll('.review-nav a[href^="#"]')];
    const sections = new Map(links.map(link => [document.getElementById(link.hash.slice(1)), link]));
    const observer = new IntersectionObserver(entries => {
      const visible = entries.find(entry => entry.isIntersecting);
      if (!visible) return;
      links.forEach(link => {
        if (link === sections.get(visible.target)) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-18% 0px -62% 0px' });
    sections.forEach((link, section) => { if (section) observer.observe(section); });
  }

  const recordings = [...document.querySelectorAll('.demo-recording')];
  recordings.forEach(details => {
    const video = details.querySelector('video');
    details.addEventListener('toggle', () => { if (!details.open) video.pause(); });
    video.addEventListener('play', () => recordings.forEach(other => {
      if (other !== details) other.querySelector('video').pause();
    }));
  });

})();
