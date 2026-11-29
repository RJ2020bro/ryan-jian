(function () {
  'use strict';

  const host = document.querySelector('#studio-viewer');
  const site = window.RJS;
  const data = window.RJ;
  const thumbs = window.RJ_THUMBS || {};
  if (!host || !site || !data) return;

  const available = site.photos().filter(photo => photo.type !== 'video' && thumbs[photo.file]);
  const projects = new Map(data.projects.map(project => [project.id, project]));
  const isBuild = photo => projects.has(photo.project) || photo.groups.some(group => ['builds', 'research', 'workbench'].includes(group));
  const buildPhotos = available.filter(isBuild);
  const firstFrames = ['robosub-2025-auv.jpg', 'neurotendrils-arm.jpg', 'emotif-world.jpg', 'drone-course-obstacle-arches.jpg', 'space-spacecraft-illustration.jpg', 'tech-aws-event-space.jpg'];
  const promoted = firstFrames.map(file => buildPhotos.find(photo => photo.file === file)).filter(Boolean);
  const roll = [...promoted, ...buildPhotos.filter(photo => !promoted.includes(photo))];
  const collections = new Map([['builds', roll], ['all', [...roll, ...available.filter(photo => !isBuild(photo))]]]);
  projects.forEach(project => {
    const photos = roll.filter(photo => photo.project === project.id);
    if (photos.length) collections.set(project.id, photos);
  });

  host.innerHTML = `
    <div class="studio-controls">
      <label>Collection <select id="studio-collection"></select></label>
      <p id="studio-count" role="status"></p>
      <div class="studio-steppers" role="group" aria-label="Scroll the photo roll">
        <button class="btn line" id="studio-prev" type="button" aria-label="Previous photograph">←</button>
        <button class="btn line" id="studio-next" type="button" aria-label="Next photograph">→</button>
      </div>
    </div>
    <div class="studio-window" tabindex="0" role="region" aria-label="Photograph carousel. Use the arrow keys to scroll.">
      <ol class="studio-track"></ol>
    </div>
    <progress class="studio-progress" aria-label="Position in photo roll" max="1" value="0"></progress>`;
  const picker = host.querySelector('select');
  const count = host.querySelector('#studio-count');
  const rail = host.querySelector('.studio-window');
  const track = host.querySelector('.studio-track');
  const meter = host.querySelector('progress');
  const prev = host.querySelector('#studio-prev');
  const next = host.querySelector('#studio-next');
  let items = [];

  collections.forEach((photos, key) => {
    const name = key === 'builds' ? 'Projects & research' : key === 'all' ? 'All portfolio photos' : projects.get(key).title;
    picker.add(new Option(`${name} (${photos.length})`, key));
  });

  function makeFrame(photo, index) {
    const frame = document.createElement('li');
    const figure = document.createElement('figure');
    const image = document.createElement('img');
    image.src = site.thumbOf(photo.src);
    image.alt = photo.alt;
    image.loading = 'lazy';
    image.decoding = 'async';
    image.draggable = false;
    [image.width, image.height] = thumbs[photo.file];

    const open = document.createElement('button');
    open.type = 'button';
    open.dataset.index = index;
    open.setAttribute('aria-label', `Open photograph: ${photo.alt}`);
    open.append(image);

    const caption = document.createElement('figcaption');
    caption.textContent = photo.caption;
    const project = projects.get(photo.project);
    if (project) {
      const linked = document.createElement('a');
      linked.href = `project.html?id=${project.id}`;
      linked.textContent = `${project.title} →`;
      caption.append(linked);
    }
    figure.append(open, caption);
    frame.append(figure);
    return frame;
  }

  function sync() {
    const max = rail.scrollWidth - rail.clientWidth;
    meter.value = max > 0 ? rail.scrollLeft / max : 0;
    prev.disabled = rail.scrollLeft < 2;
    next.disabled = max - rail.scrollLeft < 2;
  }

  function render() {
    items = collections.get(picker.value);
    track.replaceChildren(...items.map(makeFrame));
    count.textContent = `${items.length} ${items.length === 1 ? 'photograph' : 'photographs'}`;
    rail.scrollLeft = 0;
    sync();
  }

  function scrollFrame(direction) {
    const stride = track.children.length > 1
      ? track.children[1].offsetLeft - track.children[0].offsetLeft
      : rail.clientWidth;
    rail.scrollBy({ left: direction * stride, behavior: site.reduced() ? 'instant' : 'smooth' });
  }

  picker.addEventListener('change', render);
  prev.addEventListener('click', () => scrollFrame(-1));
  next.addEventListener('click', () => scrollFrame(1));
  rail.addEventListener('scroll', sync, { passive: true });
  window.addEventListener('resize', sync);
  if (typeof ResizeObserver === 'function') new ResizeObserver(sync).observe(rail);
  rail.addEventListener('keydown', event => {
    if (event.target !== rail) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      scrollFrame(event.key === 'ArrowLeft' ? -1 : 1);
    }
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      rail.scrollLeft = event.key === 'Home' ? 0 : rail.scrollWidth;
    }
  });
  track.addEventListener('click', event => {
    const button = event.target.closest('[data-index]');
    if (button) site.openList(items, Number(button.dataset.index));
  });

  // Let touch scroll natively. A mouse drag gets a short inertial tail.
  let drag, momentum;
  rail.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    cancelAnimationFrame(momentum);
    rail.classList.remove('is-dragging');
    drag = { id: event.pointerId, start: event.clientX, left: rail.scrollLeft, x: event.clientX, time: event.timeStamp, velocity: 0 };
  });
  window.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const distance = event.clientX - drag.start;
    if (Math.abs(distance) > 6 && !rail.classList.contains('is-dragging')) {
      rail.classList.add('is-dragging');
      rail.setPointerCapture(event.pointerId);
    }
    if (!rail.classList.contains('is-dragging')) return;
    rail.scrollLeft = drag.left - distance;
    drag.velocity = (drag.x - event.clientX) / Math.max(8, event.timeStamp - drag.time);
    drag.x = event.clientX;
    drag.time = event.timeStamp;
  });
  function finishDrag(event) {
    if (!drag || drag.id !== event.pointerId) return;
    const wasDragging = rail.classList.contains('is-dragging');
    let velocity = event.timeStamp - drag.time < 90 ? Math.max(-42, Math.min(42, drag.velocity * 16)) : 0;
    drag = null;
    if (!wasDragging) return;
    function coast() {
      const previous = rail.scrollLeft;
      rail.scrollLeft += velocity;
      velocity *= .85;
      if (Math.abs(velocity) > 1 && previous !== rail.scrollLeft) momentum = requestAnimationFrame(coast);
      else rail.classList.remove('is-dragging');
    }
    if (site.reduced() || event.type === 'pointercancel') rail.classList.remove('is-dragging');
    else momentum = requestAnimationFrame(coast);
  }
  window.addEventListener('pointerup', finishDrag);
  window.addEventListener('pointercancel', finishDrag);

  const orbitButton = document.querySelector('#open-orbit');
  if (typeof HTMLDialogElement !== 'undefined' && typeof HTMLDialogElement.prototype.showModal === 'function') {
    wireOrbit(orbitButton, () => {
      const left = rail.getBoundingClientRect().left;
      const visible = Array.from(track.children).findIndex(frame => frame.getBoundingClientRect().right > left + 25);
      return { photos: items, index: Math.max(0, visible) };
    });
    orbitButton.hidden = false;
  }

  render();

  function wireOrbit(button, selection) {
    const dialog = document.createElement('dialog');
    dialog.className = 'photo-orbit';
    dialog.setAttribute('aria-labelledby', 'orbit-heading');
    dialog.innerHTML = `
      <div class="orbit-head">
        <h2 id="orbit-heading">Photo <em>orbit</em></h2>
        <form method="dialog"><button class="btn line" aria-label="Close 3D photo viewer">Close <span aria-hidden="true">×</span></button></form>
      </div>
      <div class="orbit-stage" tabindex="0" role="region" aria-label="3D photographs. Drag or use the arrow keys to rotate."></div>
      <div class="orbit-caption" aria-live="polite"></div>
      <div class="orbit-controls">
        <button type="button" class="btn line" data-step="-1" aria-label="Previous image">←</button>
        <input type="range" min="1" step="1" aria-label="Jump to an image">
        <button type="button" class="btn line" data-step="1" aria-label="Next image">→</button>
      </div>
      <div class="orbit-foot"><span>Drag, use the arrow keys, or scrub the slider.</span><a>Full resolution →</a></div>`;
    document.body.append(dialog);
    const stage = dialog.querySelector('.orbit-stage');
    const caption = dialog.querySelector('.orbit-caption');
    const slider = dialog.querySelector('input');
    const original = dialog.querySelector('.orbit-foot a');
    const arrows = dialog.querySelectorAll('[data-step]');
    // Recycle five planes, so changing position never loads the whole archive.
    const planes = [-2, -1, 0, 1, 2].map(offset => {
      const image = new Image();
      image.className = 'orbit-plane';
      image.decoding = 'async';
      image.draggable = false;
      if (offset !== 0) image.setAttribute('aria-hidden', 'true');
      stage.append(image);
      return { offset, image };
    });
    let photos = [], index = 0, gesture = null;

    function paint() {
      planes.forEach(({ offset, image }) => {
        const i = index + offset;
        const frame = photos[i];
        image.hidden = !frame;
        if (!frame) return;
        image.src = site.thumbOf(frame.src);
        image.alt = offset === 0 ? frame.alt : '';
        image.style.setProperty('--plane', offset);
        image.style.setProperty('--depth', Math.abs(offset));
      });
      const active = photos[index];
      caption.textContent = `${index + 1} / ${photos.length} · ${active.caption}`;
      slider.value = index + 1;
      original.href = active.src;
      arrows[0].disabled = index === 0;
      arrows[1].disabled = index === photos.length - 1;
    }

    function go(i) {
      index = Math.max(0, Math.min(photos.length - 1, i));
      paint();
    }

    button.addEventListener('click', () => {
      const active = selection();
      photos = active.photos;
      slider.max = photos.length;
      go(active.index);
      dialog.showModal();
    });
    arrows.forEach(arrow => arrow.addEventListener('click', () => go(index + Number(arrow.dataset.step))));
    slider.addEventListener('input', () => go(Number(slider.value) - 1));
    stage.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      go(index + (event.key === 'ArrowLeft' ? -1 : 1));
    });
    stage.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      gesture = { x: event.clientX, time: event.timeStamp, index };
      stage.setPointerCapture(event.pointerId);
    });
    stage.addEventListener('pointermove', event => {
      if (!gesture) return;
      const stride = Math.max(68, stage.clientWidth * .18);
      const position = (gesture.x - event.clientX) / stride;
      const step = Math.round(position);
      if (index !== Math.max(0, Math.min(photos.length - 1, gesture.index + step))) go(gesture.index + step);
      if (!site.reduced()) stage.style.setProperty('--drag-angle', `${(position - step) * 14}deg`);
    });
    stage.addEventListener('pointerup', event => {
      if (gesture && !site.reduced() && event.timeStamp - gesture.time < 330) {
        const distance = gesture.x - event.clientX;
        if (Math.abs(distance) > 110) go(index + Math.sign(distance));
      }
      gesture = null;
      stage.style.removeProperty('--drag-angle');
    });
    stage.addEventListener('pointercancel', () => {
      gesture = null;
      stage.style.removeProperty('--drag-angle');
    });
    dialog.addEventListener('close', () => button.focus());
  }
})();
