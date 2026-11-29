(function () {
  'use strict';

  const section = document.querySelector('[data-review-orbit]');
  const world = window.PortfolioWorld;
  if (!section || !world) return;

  world.liquidReveal(document.querySelector('.review-hero'));
  const canvas = section.querySelector('canvas');
  const caption = section.querySelector('[aria-live]');
  const open = section.querySelector('[data-review-open]');
  const controls = [...section.querySelectorAll('[data-preview]')];
  const pause = section.querySelector('[data-review-motion]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const studies = [
    { title: 'Emotif · Neural engineering', href: '#review-emotif', photo: 'assets/evidence/emotif-scene.webp' },
    { title: 'City of Hope · Computational biology', href: '#review-coh', photo: 'assets/photos/thumbs/coh-immune-context.jpg' },
    { title: 'Bioresorbable robotic swarm · Medical robotics', href: '#review-swarm', photo: 'assets/photos/thumbs/ocsef-ryan.jpg' }
  ];
  canvas.hidden = false;
  const scene = world.flythrough(canvas, studies);
  if (!scene) { canvas.hidden = true; return; }

  section.querySelector('.review-orbit-fallback').hidden = true;
  controls.forEach(control => { control.hidden = false; });
  if (!reducedMotion.matches) pause.hidden = false;

  let index = 0;
  let paused = false;

  function go(i, immediate = paused || reducedMotion.matches) {
    index = Math.min(studies.length - 1, Math.max(0, i));
    scene.go(index, immediate);
    const study = studies[index];
    caption.textContent = study.title;
    open.href = study.href;
    controls.forEach((control, j) => control.setAttribute('aria-pressed', String(index === j)));
  }

  world.scrub(canvas, studies.length, () => scene, () => index, go, () => paused);
  canvas.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    go(index + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  controls.forEach(control => control.addEventListener('click', () => go(Number(control.dataset.preview))));
  pause.addEventListener('click', () => {
    paused = !paused;
    pause.textContent = paused ? 'Resume motion' : 'Pause motion';
    pause.setAttribute('aria-pressed', String(paused));
    scene.setMotion(!paused);
    go(index, true);
  });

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

  go(0, true);
})();
