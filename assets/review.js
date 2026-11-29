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
    { title: 'Bioresorbable robotic swarm · Medical robotics', href: '#review-swarm', photo: 'assets/photos/thumbs/ocsef-certificates.jpg' }
  ];
  canvas.hidden = false;
  const scene = world.flythrough(canvas, studies);
  if (!scene) { canvas.hidden = true; return; }

  section.querySelector('.review-orbit-fallback').hidden = true;
  controls.forEach(control => { control.hidden = false; });
  if (!reducedMotion.matches) pause.hidden = false;

  let index = 0;
  let paused = false;
  let drag = null;

  function go(i, immediate = paused || reducedMotion.matches) {
    index = Math.min(studies.length - 1, Math.max(0, i));
    scene.go(index, immediate);
    const study = studies[index];
    caption.textContent = study.title;
    open.href = study.href;
    controls.forEach((control, j) => control.setAttribute('aria-pressed', String(index === j)));
  }

  function stop(event) {
    if (!drag || drag.pointer !== event.pointerId) return;
    const distance = (drag.start - event.clientX) / Math.max(1, canvas.clientWidth);
    const momentum = paused || reducedMotion.matches || event.timeStamp - drag.time > 110 ? 0 : drag.velocity;
    if (event.type === 'pointerup' && Math.abs(distance + momentum) >= .13) go(index + Math.sign(distance + momentum));
    else go(index);
    drag = null;
  }

  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { pointer: event.pointerId, start: event.clientX, last: event.clientX, time: event.timeStamp, velocity: 0 };
    canvas.setPointerCapture(event.pointerId);
    if (event.pointerType === 'mouse') canvas.focus({preventScroll:true});
  });

  canvas.addEventListener('pointermove', event => {
    if (!drag || drag.pointer !== event.pointerId) return;
    if (!paused && !reducedMotion.matches) {
      const offset = (drag.start - event.clientX) / Math.max(1, canvas.clientWidth);
      const target = Math.min(studies.length - .8, Math.max(-.2, index + offset * 1.7));
      scene.go(target, true);
      drag.velocity = Math.min(.13, Math.max(-.13, (drag.last - event.clientX) / Math.max(1, event.timeStamp - drag.time) * .085));
    }
    drag.last = event.clientX;
    drag.time = event.timeStamp;
  });

  canvas.addEventListener('pointerup', stop);
  canvas.addEventListener('pointercancel', stop);
  canvas.addEventListener('lostpointercapture', event => { if (drag) stop(event); });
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

  go(0, true);
})();
