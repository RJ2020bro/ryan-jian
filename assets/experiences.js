(function () {
  'use strict';

  const world = window.PortfolioWorld;
  const site = window.RJS;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  const stages = [
    { title: 'Emotif', photo: 'emotif-world.jpg', link: 'index.html#emotif-walkthrough',
      caption: 'Move a filter across simulated EEG, then see the measured results on held-out participants.' },
    { title: 'RoboSub', photo: 'robosub-vehicle.jpg', link: 'projects.html#robosub-comparison',
      caption: 'Compare two real RoboSub builds and inspect the competition vehicle in 3D.' },
    { title: 'The Breathing Ground', photo: 'space-spacecraft-illustration.jpg', link: 'project.html?id=breathing',
      caption: 'See how our NASA Space Apps project separates seasonal ground movement from longer-term subsidence.' }
  ];

  function mountRoboSub(host) {
    const project = window.RJ.portfolio.find(entry => entry.id === 'robosub');
    const photos = project.pair.files.map(site.findPhoto).filter(photo => photo && photo.project === 'robosub');
    if (photos.length !== 2) return;

    const builds = [
      { title: 'Earlier RoboSub build', detail: 'The early vehicle used an aluminum box hull.' },
      { title: 'Competition vehicle', detail: 'The later build shows a cylindrical pressure hull, stereo camera, and thrusters.' }
    ];

    host.setAttribute('aria-labelledby', 'robosub-heading');
    host.innerHTML = `
      <div class="${host.closest('#pd-body') ? '' : 'wrap'}">
        <header class="experience-heading">
          <div><h2 id="robosub-heading">RoboSub: Earlier and competition builds</h2><p>Two stages of the Troy High School autonomous underwater vehicle. I worked on the computer vision and helped build the vehicle.</p></div>
          <a class="btn line" href="project.html?id=robosub">RoboSub case study →</a>
        </header>
        <div class="build-pair">
          ${photos.map((photo, index) => `
          <figure>
            <button type="button" data-compare="${index}" aria-label="${site.esc('Open photo: ' + builds[index].title)}">
              <img src="${site.esc(site.thumbOf(photo.src))}" alt="${site.esc(photo.alt)}" loading="lazy" decoding="async">
            </button>
            <figcaption><strong>${builds[index].title}</strong><p>${builds[index].detail}</p></figcaption>
          </figure>`).join('')}
        </div>
        <section class="assembly" aria-labelledby="assembly-title">
          <div class="assembly-view">
            <canvas tabindex="0" aria-label="Schematic of the RoboSub vehicle with rotating hull, frame, camera and thrusters" aria-describedby="assembly-instructions"></canvas>
            <p data-assembly-fallback hidden>The 3D view requires canvas. The photographs above show the earlier and competition vehicles.</p>
          </div>
          <div class="assembly-controls" hidden>
            <h3 id="assembly-title">Holographic assembly</h3>
            <p id="assembly-instructions">Drag or use the arrow keys to rotate. Use the slider to spread the components apart.</p>
            <div class="assembly-parts" role="group" aria-label="Assembly components">
              <button class="chip" type="button" data-part="all" aria-pressed="true">All parts</button>
              <button class="chip" type="button" data-part="hull" aria-pressed="false">Pressure hull</button>
              <button class="chip" type="button" data-part="frame" aria-pressed="false">Frame</button>
              <button class="chip" type="button" data-part="camera" aria-pressed="false">Stereo camera</button>
              <button class="chip" type="button" data-part="thrusters" aria-pressed="false">Thrusters</button>
            </div>
            <p data-part-description aria-live="polite"></p>
            <label for="assembly-spread">Exploded view</label>
            <input id="assembly-spread" type="range" min="0" max="100" value="0">
            <div class="assembly-rotation" role="group" aria-label="Rotation controls">
              <button class="btn line" type="button" data-turn="-1" data-pitch="0" aria-label="Rotate left">←</button>
              <button class="btn line" type="button" data-turn="1" data-pitch="0" aria-label="Rotate right">→</button>
              <button class="btn line" type="button" data-turn="0" data-pitch="-1" aria-label="Tilt up">↑</button>
              <button class="btn line" type="button" data-turn="0" data-pitch="1" aria-label="Tilt down">↓</button>
              <button class="btn line" type="button" data-reset-camera>Reset view</button>
            </div>
            <p class="assembly-note">Schematic based on the competition vehicle. Dimensions and component placement are approximate.</p>
          </div>
        </section>
      </div>`;
    if (host.closest('#pd-body')) host.querySelector('.experience-heading a').remove();
    host.querySelectorAll('[data-compare]').forEach(button => {
      button.addEventListener('click', () => site.openList(photos, Number(button.dataset.compare)));
    });

    const canvas = host.querySelector('canvas');
    const model = world && world.assembly(canvas);
    if (!model) {
      canvas.hidden = true;
      host.querySelector('[data-assembly-fallback]').hidden = false;
      return;
    }

    const componentNotes = {
      all: 'The competition vehicle brought the pressure hull, stereo camera, frame, and thrusters together.',
      hull: 'The cylindrical pressure hull housed the vehicle’s electronics.',
      frame: 'The frame carries the hull and gives the other components mounting points.',
      camera: 'I programmed the computer vision around ZED 2i stereo cameras.',
      thrusters: 'The thrusters let the vehicle maneuver underwater.'
    };

    const controls = host.querySelector('.assembly-controls');
    const partDescription = controls.querySelector('[data-part-description]');
    const parts = controls.querySelectorAll('[data-part]');
    const spread = controls.querySelector('input[type="range"]');
    controls.hidden = false;
    partDescription.textContent = componentNotes.all;

    parts.forEach(button => button.addEventListener('click', () => {
      parts.forEach(part => part.setAttribute('aria-pressed', String(part === button)));
      model.select(button.dataset.part);
      partDescription.textContent = componentNotes[button.dataset.part];
    }));
    spread.addEventListener('input', () => model.spread(Number(spread.value) / 100));
    controls.querySelectorAll('[data-turn]').forEach(button => {
      button.addEventListener('click', () => model.turn(Number(button.dataset.turn) * .24, Number(button.dataset.pitch) * .17));
    });
    controls.querySelector('[data-reset-camera]').addEventListener('click', () => {
      model.reset();
      spread.value = 0;
      model.spread(0);
      parts[0].click();
    });
  }

  function mountFlythrough(trigger) {
    if (!world || typeof HTMLDialogElement === 'undefined' || typeof HTMLDialogElement.prototype.showModal !== 'function') return;
    const dialog = document.createElement('dialog');
    dialog.className = 'project-flythrough';
    dialog.setAttribute('aria-labelledby', 'flythrough-heading');
    dialog.innerHTML = `
      <header>
        <h2 id="flythrough-heading">Project flythrough</h2>
        <form method="dialog"><button class="btn line" type="submit">Close</button></form>
      </header>
      <canvas aria-hidden="true"></canvas>
      <div class="flythrough-details">
        <div class="flythrough-copy" aria-live="polite">
          <p class="mono" data-flythrough-count></p><h3></h3><p data-flythrough-caption></p><a>Open project →</a>
        </div>
        <div class="flythrough-controls" role="group" aria-label="Flythrough stops">
          <button type="button" class="btn line" data-flythrough-prev>← Previous</button>
          <button type="button" class="btn line" data-flythrough-next>Next →</button>
        </div>
      </div>`;
    document.body.append(dialog);
    trigger.hidden = false;
    const detail = dialog.querySelector('.flythrough-copy');
    const prev = dialog.querySelector('[data-flythrough-prev]');
    const next = dialog.querySelector('[data-flythrough-next]');
    let view, current = 0, transition;

    function paint(index) {
      const stage = stages[index];
      detail.querySelector('[data-flythrough-count]').textContent = `${index+1} / ${stages.length}`;
      detail.querySelector('h3').textContent = stage.title;
      detail.querySelector('[data-flythrough-caption]').textContent = stage.caption;
      detail.querySelector('a').href = stage.link;
      prev.disabled = index === 0;
      next.disabled = index === stages.length - 1;
    }

    function go(index) {
      if (index < 0 || index >= stages.length) return;
      current = index;
      if (view) view.go(index);
      if (!motion.matches && typeof document.startViewTransition === 'function') {
        if (transition) transition.skipTransition();
        transition = document.startViewTransition(() => paint(current));
        transition.ready.catch(() => { /* rapid navigation may skip the animation */ });
      } else paint(index);
    }

    trigger.addEventListener('click', () => {
      dialog.showModal();
      if (!view) view = world.flythrough(dialog.querySelector('canvas'), stages.map(stage => ({
        ...stage, photo: site.thumbOf('assets/photos/' + stage.photo)
      })));
      if (view) { view.resize(); view.go(current, true); }
      paint(current);
    });
    prev.addEventListener('click', () => go(current - 1));
    next.addEventListener('click', () => go(current + 1));
    dialog.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      go(current + (event.key === 'ArrowLeft' ? -1 : 1));
    });
    // Fragment links within the same page must leave the dialog before navigation.
    detail.querySelector('a').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => { if (transition) transition.skipTransition(); trigger.focus({preventScroll:true}); });
  }

  function liquidReveal(hero) {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches || motion.matches) return;
    const field = document.createElement('div');
    field.className = 'liquid-reveal';
    field.setAttribute('aria-hidden', 'true');
    hero.prepend(field);

    let x = 0, y = 0, tailX = 0, tailY = 0, goalX = 0, goalY = 0, frame = 0, active = false;
    function tick() {
      frame = 0;
      if (!active || motion.matches) return;
      x += (goalX - x) * .27;
      y += (goalY - y) * .27;
      tailX += (x - tailX) * .17;
      tailY += (y - tailY) * .17;
      field.style.setProperty('--head-x', x + 'px');
      field.style.setProperty('--head-y', y + 'px');
      field.style.setProperty('--tail-x', tailX + 'px');
      field.style.setProperty('--tail-y', tailY + 'px');
      field.style.setProperty('--reveal-width', Math.min(230, 155 + Math.hypot(x-tailX,y-tailY)*.7) + 'px');
      if (Math.hypot(goalX - tailX, goalY - tailY) > .7) frame = requestAnimationFrame(tick);
    }

    hero.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || motion.matches) return;
      const rect = hero.getBoundingClientRect();
      goalX = event.clientX - rect.left;
      goalY = event.clientY - rect.top;
      if (!active) {
        x = tailX = goalX;
        y = tailY = goalY;
        active = true;
      }
      if (!frame) frame = requestAnimationFrame(tick);
      field.classList.add('is-visible');
    });
    hero.addEventListener('pointerleave', () => {
      active = false;
      field.classList.remove('is-visible');
    });
  }

  let host = document.querySelector('[data-robosub-experience]');
  if (!host && document.body.dataset.page === 'project' && new URLSearchParams(location.search).get('id') === 'robosub') {
    host = document.createElement('section');
    host.className = 'robosub-experience';
    host.id = 'robosub-comparison';
    document.querySelector('.pd-photos').before(host);
  }
  if (host && site) mountRoboSub(host);

  const flythrough = document.querySelector('[data-open-flythrough]');
  if (flythrough && site) mountFlythrough(flythrough);

  const hero = document.querySelector('.hero-home, .studio-hero');
  if (hero) liquidReveal(hero);
})();
