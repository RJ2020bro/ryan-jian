(function () {
  'use strict';

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const tau = Math.PI * 2;

  function scene(canvas, draw) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    let width = 0, height = 0, frame = 0;

    function render() {
      frame = 0;
      if (!width || !height) return;
      if (draw(ctx, width, height)) queue();
    }

    function queue() {
      if (!frame) frame = requestAnimationFrame(render);
    }

    function size() {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      const density = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      ctx.setTransform(density, 0, 0, density, 0, 0);
      queue();
    }

    if (typeof ResizeObserver === 'function') new ResizeObserver(size).observe(canvas);
    else window.addEventListener('resize', size);
    size();
    return { queue, size };
  }

  function line(ctx, a, b) {
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
  }

  function backdrop(ctx, width, height) {
    const glow = ctx.createRadialGradient(width * .5, height * .42, 7, width * .5, height * .54, width * .65);
    glow.addColorStop(0, '#18434d');
    glow.addColorStop(.55, '#102336');
    glow.addColorStop(1, '#09131f');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
  }

  function block(center, size, part, offset) {
    const points = [];
    for (const z of [-1, 1]) {
      for (const [x, y] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
        points.push([center[0] + x * size[0]/2, center[1] + y * size[1]/2, center[2] + z * size[2]/2]);
      }
    }
    return { points, faces: [[0,1,2,3],[4,5,6,7],[0,1,5,4],[3,2,6,7],[0,3,7,4],[1,2,6,5]], part, offset };
  }

  function cylinder(center, length, radius, axis, part, offset) {
    const points = [], faces = [], sides = 14;
    for (const end of [-1, 1]) {
      for (let i = 0; i < sides; i++) {
        const angle = i * tau / sides, a = radius * Math.cos(angle), b = radius * Math.sin(angle);
        const x = end * length / 2;
        const v = axis === 'x' ? [x, a, b] : axis === 'y' ? [a, x, b] : [a, b, x];
        points.push(v.map((value, d) => value + center[d]));
      }
    }
    for (let i = 0; i < sides; i++) {
      const n = (i + 1) % sides;
      faces.push([i, n, n + sides, i + sides]);
    }
    faces.push(points.slice(0, sides).map((_, i) => i));
    faces.push(points.slice(sides).map((_, i) => sides + i));
    return { points, faces, part, offset };
  }

  function vehicle() {
    const meshes = [
      cylinder([0,.22,0], 2.1, .48, 'x', 'hull', [0,1.05,0]),
      cylinder([-1.08,.22,0], .105, .51, 'x', 'hull', [-.24,1.05,0]),
      cylinder([1.08,.22,0], .105, .51, 'x', 'hull', [.24,1.05,0]),
      block([1.26,-.23,0], [.27,.22,.72], 'camera', [1.02,.1,0]),
      cylinder([1.42,-.23,-.22], .08, .13, 'x', 'camera', [1.02,.1,0]),
      cylinder([1.42,-.23,.22], .08, .13, 'x', 'camera', [1.02,.1,0])
    ];
    for (const z of [-.73,.73]) {
      meshes.push(block([0,-.47,z], [2.9,.11,.12], 'frame', [0,-.34,Math.sign(z)*.16]));
      for (const x of [-.96,.96]) {
        const off = [Math.sign(x)*.57,.34,Math.sign(z)*.63];
        meshes.push(cylinder([x,-.14,z*1.14], .32, .29, 'x', 'thrusters', off));
        meshes.push(block([x,-.14,z*1.14], [.06,.45,.075], 'thrusters', off));
      }
    }
    for (const x of [-1.4,1.4]) {
      meshes.push(block([x,-.47,0], [.12,.11,1.56], 'frame', [0,-.34,0]));
    }
    return meshes;
  }

  function assembly(canvas) {
    const meshes = vehicle();
    const colors = { hull: '100,219,234', frame: '151,191,234', camera: '242,201,136', thrusters: '175,236,206' };
    let yaw = -.72, pitch = .34, dx = 0, dy = 0, hoverX = 0, hoverY = 0;
    let spread = 0, goal = 0, selected = 'all', drag = null;

    const view = scene(canvas, (ctx, w, h) => {
      const fullMotion = !reducedMotion.matches;
      if (fullMotion && !drag) {
        yaw += dx; pitch = clamp(pitch + dy, -1.05, 1.05);
        dx *= .86; dy *= .86;
        if (Math.abs(dx) < .001) dx = 0;
        if (Math.abs(dy) < .001) dy = 0;
      }
      spread = fullMotion && Math.abs(spread - goal) > .006 ? spread + (goal - spread) * .19 : goal;
      const a = yaw + (fullMotion ? hoverX : 0), b = pitch + (fullMotion ? hoverY : 0);
      const cosA = Math.cos(a), sinA = Math.sin(a), cosB = Math.cos(b), sinB = Math.sin(b);
      const zoom = Math.min(w * 1.38, h * 1.45);
      function project(x,y,z) {
        const rx = x*cosA + z*sinA, rz = z*cosA - x*sinA;
        const ry = y*cosB - rz*sinB, depth = y*sinB + rz*cosB;
        const scale = zoom / (5.3 + depth);
        return [w*.5 + rx*scale, h*.48 - ry*scale, depth];
      }

      backdrop(ctx, w, h);
      ctx.save();
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#80d8e12b';
      for (let i = -5; i <= 5; i++) {
        const v = i * .55;
        line(ctx, project(v,-.96,-2.75), project(v,-.96,2.75));
        line(ctx, project(-2.75,-.96,v), project(2.75,-.96,v));
      }
      const surfaces = [];
      for (const mesh of meshes) {
        const projected = mesh.points.map(point => project(...point.map((v, i) => v + mesh.offset[i]*spread)));
        for (const face of mesh.faces) {
          const corners = face.map(i => projected[i]);
          const depth = corners.reduce((sum, p) => sum + p[2], 0) / corners.length;
          surfaces.push({ corners, depth, part: mesh.part });
        }
      }

      surfaces.sort((a, b) => b.depth - a.depth);
      for (const { corners, part } of surfaces) {
        const active = selected === 'all' || selected === part, color = colors[part];
        ctx.beginPath();
        corners.forEach(([x,y], i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
        ctx.closePath();
        ctx.fillStyle = `rgba(${color}, ${active ? .085 : .014})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(${color}, ${active ? .70 : .09})`;
        ctx.shadowColor = `rgba(${color}, .40)`;
        ctx.shadowBlur = active ? 5 : 0;
        ctx.stroke();
      }
      ctx.restore();
      return spread !== goal || (fullMotion && !drag && !!(dx || dy));
    });
    if (!view) return null;

    function turn(x, y) {
      dx = dy = 0;
      yaw += x;
      pitch = clamp(pitch + y, -1.05, 1.05);
      view.queue();
    }

    canvas.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      canvas.setPointerCapture(event.pointerId);
      canvas.focus({preventScroll:true});
      hoverX = hoverY = dx = dy = 0;
      drag = { x: event.clientX, y: event.clientY, time: event.timeStamp };
    });
    canvas.addEventListener('pointermove', event => {
      if (!drag) {
        if (event.pointerType !== 'mouse' || reducedMotion.matches) return;
        const rect = canvas.getBoundingClientRect();
        hoverX = ((event.clientX - rect.left) / rect.width - .5) * .25;
        hoverY = ((event.clientY - rect.top) / rect.height - .5) * .17;
      } else {
        const x = (event.clientX - drag.x) * .008;
        const y = (event.clientY - drag.y) * .008;
        const dt = Math.max(12, event.timeStamp - drag.time) / 16;
        dx = clamp(x / dt, -.12, .12);
        dy = clamp(y / dt, -.08, .08);
        yaw += x;
        pitch = clamp(pitch + y, -1.05, 1.05);
        drag = { x: event.clientX, y: event.clientY, time: event.timeStamp };
      }
      view.queue();
    });
    function stop(event) {
      if (drag && (event.type !== 'pointerup' || event.timeStamp - drag.time > 90)) dx = dy = 0;
      drag = null;
      view.queue();
    }
    canvas.addEventListener('pointerup', stop);
    canvas.addEventListener('pointercancel', stop);
    canvas.addEventListener('lostpointercapture', event => { if (drag) stop(event); });
    canvas.addEventListener('pointerleave', () => { hoverX = hoverY = 0; view.queue(); });
    canvas.addEventListener('keydown', event => {
      const turns = { ArrowLeft: [-.22,0], ArrowRight: [.22,0], ArrowUp: [0,-.17], ArrowDown: [0,.17] };
      if (!turns[event.key]) return;
      event.preventDefault();
      turn(...turns[event.key]);
    });

    return {
      turn,
      spread(value) { goal = value; view.queue(); },
      select(part) { selected = part; view.queue(); },
      reset() { yaw = -.72; pitch = .34; dx = dy = hoverX = hoverY = 0; view.queue(); }
    };
  }

  function flythrough(canvas, stops) {
    let position = 0, target = 0, velocity = 0, last = 0, tiltX = 0, tiltY = 0;
    let motionOn = true;
    let view;
    const images = stops.map(stop => {
      const image = new Image();
      image.decoding = 'async';
      image.onload = () => { if (view) view.queue(); };
      image.src = stop.photo;
      return image;
    });

    view = scene(canvas, (ctx, w, h) => {
      const centerX = w*.5 + tiltX, centerY = h*.48 + tiltY;
      const now = performance.now(), dt = Math.min(42, now - (last || now - 16));
      last = now;
      const distance = target - position;
      const moving = motionOn && !reducedMotion.matches && (Math.abs(distance) > .006 || Math.abs(velocity) > .004);
      if (moving) {
        const step = Math.max(.5, Math.min(2, dt / 16));
        velocity = (velocity + distance * .14 * step) * Math.pow(.71, step);
        position += velocity * step;
      } else {
        position = target;
        velocity = 0;
      }

      backdrop(ctx, w, h);
      ctx.strokeStyle = '#a4e8ff38';
      const cx = w*.5, cy = h*.44;
      for (let i = -5; i <= 5; i++) line(ctx, [centerX,centerY], [cx + i*w*.20,h]);
      for (let i = 0; i < 13; i++) {
        const z = ((i * .16 - position*.4) % 2 + 2) % 2 + .15;
        const scale = .76 / z;
        const rw = w*.33*scale, rh = h*.29*scale;
        ctx.strokeRect(centerX-rw/2, centerY-rh/2, rw, rh);
      }

      const frames = images.map((image, i) => ({ image, depth: i - position })).sort((a,b) => Math.abs(b.depth) - Math.abs(a.depth));
      for (const { image, depth } of frames) {
        if (Math.abs(depth) > 2.25) continue;
        const scale = 1 / (1 + Math.abs(depth)*.48);
        const pw = Math.min(w*.65,h*1.55) * scale, ph = pw*.62;
        const x = centerX + Math.sign(depth)*Math.pow(Math.abs(depth), .75)*w*.35;
        const y = cy + Math.abs(depth)*12;
        ctx.save();
        ctx.translate(x,y);
        ctx.rotate(Math.sign(depth)*Math.min(.11, Math.abs(depth)*.055));
        ctx.globalAlpha = 1 - Math.min(.7, Math.abs(depth)*.31);
        ctx.fillStyle = '#0b1824';
        ctx.fillRect(-pw/2,-ph/2,pw,ph);
        if (image.complete && image.naturalWidth) {
          const fit = image.naturalHeight > image.naturalWidth ? Math.min : Math.max;
          const ratio = fit(pw/image.naturalWidth, ph/image.naturalHeight);
          const iw = image.naturalWidth*ratio, ih = image.naturalHeight*ratio;
          ctx.beginPath(); ctx.rect(-pw/2,-ph/2,pw,ph); ctx.clip();
          ctx.drawImage(image, -iw/2,-ih/2,iw,ih);
        }
        ctx.strokeStyle = '#b3f1eb';
        ctx.lineWidth = 2;
        ctx.strokeRect(-pw/2,-ph/2,pw,ph);
        ctx.restore();
      }
      return moving;
    });
    if (!view) return null;

    canvas.addEventListener('pointermove', event => {
      if (!motionOn || event.pointerType !== 'mouse' || reducedMotion.matches) return;
      const box = canvas.getBoundingClientRect();
      tiltX = ((event.clientX-box.left)/box.width-.5)*38;
      tiltY = ((event.clientY-box.top)/box.height-.5)*22;
      view.queue();
    });
    canvas.addEventListener('pointerleave', () => { tiltX = tiltY = 0; view.queue(); });

    return {
      go(index, immediate) {
        target = index;
        if (immediate) { position = index; velocity = 0; }
        last = 0;
        view.queue();
      },
      resize: view.size,
      setMotion(enabled) {
        motionOn = enabled;
        tiltX = tiltY = 0;
        view.queue();
      }
    };
  }

  function liquidReveal(hero) {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches || reducedMotion.matches) return;
    const field = document.createElement('div');
    field.className = 'liquid-reveal';
    field.setAttribute('aria-hidden', 'true');
    hero.prepend(field);

    let x = 0, y = 0, tailX = 0, tailY = 0, goalX = 0, goalY = 0, frame = 0, active = false;
    function tick() {
      frame = 0;
      if (!active || reducedMotion.matches) return;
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
      if (event.pointerType !== 'mouse' || reducedMotion.matches) return;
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

  // Shared horizontal gestures keep the embedded preview and fullscreen tour in sync.
  function scrub(canvas, length, view, selected, go, isPaused) {
    let drag = null;
    canvas.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || !view()) return;
      drag = { pointer: event.pointerId, start: event.clientX, last: event.clientX, time: event.timeStamp, velocity: 0 };
      canvas.setPointerCapture(event.pointerId);
      if (event.pointerType === 'mouse') canvas.focus({preventScroll:true});
    });
    canvas.addEventListener('pointermove', event => {
      if (!drag || drag.pointer !== event.pointerId) return;
      if (!isPaused() && !reducedMotion.matches) {
        const fraction = (drag.start - event.clientX) / Math.max(1, canvas.clientWidth);
        view().go(clamp(selected() + fraction * 1.7, -.15, length - .85), true);
        drag.velocity = clamp((drag.last - event.clientX) / Math.max(1, event.timeStamp - drag.time) * .085, -.13, .13);
      }
      drag.last = event.clientX;
      drag.time = event.timeStamp;
    });
    function finish(event) {
      if (!drag || drag.pointer !== event.pointerId) return;
      const distance = (drag.start - event.clientX) / Math.max(1, canvas.clientWidth);
      const momentum = isPaused() || reducedMotion.matches || event.timeStamp - drag.time > 110 ? 0 : drag.velocity;
      const offset = distance + momentum;
      drag = null;
      const step = event.type === 'pointerup' && Math.abs(offset) >= .13 ? Math.sign(offset) : 0;
      go(clamp(selected() + step, 0, length - 1));
    }
    canvas.addEventListener('pointerup', finish);
    canvas.addEventListener('pointercancel', finish);
    canvas.addEventListener('lostpointercapture', finish);
  }

  window.PortfolioWorld = { assembly, flythrough, liquidReveal, scrub };
})();
