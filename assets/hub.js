(function () {
  'use strict';
  const stage = document.querySelector('[data-hub-stage]');
  const canvas = stage?.querySelector('canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const choices = [...stage.querySelectorAll('[data-hub-choice]')];
  const caption = stage.querySelector('[data-hub-caption]');
  const title = stage.querySelector('[data-hub-title]');
  const link = stage.querySelector('[data-hub-link]');
  const pause = stage.querySelector('[data-hub-pause]');
  const modeGroup = stage.querySelector('.hub-modes');
  const modes = [...modeGroup.querySelectorAll('[data-hub-mode]')];
  const controls = stage.querySelector('.hub-controls');
  const parameter = stage.querySelector('[data-hub-parameter]');
  const parameterLabel = stage.querySelector('[data-hub-parameter-label]');
  const parameterValue = stage.querySelector('[data-hub-value]');
  const legend = stage.querySelector('[data-hub-legend]');
  const evidence = stage.querySelector('[data-hub-evidence]');
  const sourceImage = evidence.querySelector('img');
  const zoomLink = evidence.querySelector('[data-hub-zoom]');
  const sourceLink = evidence.querySelector('[data-hub-original]');
  const attribution = evidence.querySelector('[data-hub-attribution]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = 2 * Math.PI;
  const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
  let width = 0, height = 0, frame = 0, last = 0, drag = null, paused = false, visible = true;
  let yaw = -.34, pitch = .18, vy = 0, vp = 0, hoverY = 0, hoverP = 0, clock = 0;
  let entry = 1, selected = 'emotif', mode = 'model';
  const referenceCell = [-.56, .13, .18];

  function buildSignals() {
    const threads = [];
    for (let lane = 0; lane < 14; lane++) {
      const line = [];
      for (let i = 0; i <= 160; i++) {
        const x = -2.9 + i * 5.8/160;
        const pulse = Math.exp(-3.2 * (x + .48) ** 2);
        const wave = .24 * Math.sin(x*8+lane*.21) + .33 * pulse * Math.sin(x*18);
        const artifact = .62 * Math.exp(-5*(x+.42)**2) * Math.sin(x*45+lane*.16);
        line.push([x, wave + (lane-6.5)*.065, (lane-6.5)*.205, artifact]);
      }
      threads.push(line);
    }
    return threads;
  }

  function buildTissue() {
    const cloud = [];
    for (let i = 0; i < 490; i++) {
      const x = Math.sin(i*91.423) * 2, z = Math.cos(i*62.43) * 1.5;
      if (x*x/4 + z*z/2.2 > 1.28) continue;
      const y = .22 * Math.cos(x*2.2) * Math.sin(z*2) + .21*Math.sin(i*34.7);
      const group = x + y + z*.5 > .02 ? 0 : (i % 8 === 0 ? 1 : 2);
      cloud.push({ point: [x,y,z], group, distance: Math.hypot(x-referenceCell[0], z-referenceCell[2]) });
    }
    return cloud;
  }

  function buildOrigami() {
    const faces = [];
    for (let j = 0; j < 6; j++) {
      const level = j * tau/6;
      const angle = (j+1) * tau/6;
      const ring = (a, y, r) => [Math.cos(a)*r, y, Math.sin(a)*r];
      const baseA = ring(level,-1.25,1.06), baseB = ring(angle,-1.25,1.06);
      const midA = ring(level+.50,0,1.32), midB = ring(angle+.50,0,1.32);
      const topA = ring(level+.97,1.25,1.06), topB = ring(angle+.97,1.25,1.06);
      faces.push([baseA,baseB,midA],[baseB,midB,midA],[midA,midB,topA],[midB,topB,topA]);
    }
    return faces;
  }

  const projects = {
    emotif: {
      name: 'Emotif', color: '#fe72b1', lines: buildSignals(),
      parameter: 'Artifact strength', initialValue: 35,
      modelCaption: 'Drag or use the arrow keys to rotate. The EEG traces are simulated.',
      evidenceCaption: 'This figure reports balanced accuracy in a MUSE arousal analysis.',
      evidenceCredit: 'MUSE arousal figure from the Emotif repository',
      image: 'assets/evidence/eeg-artifact-audit.webp',
      imageAlt: 'Bar chart of balanced accuracy for the MUSE arousal artifact audit',
      source: 'https://github.com/RJ2020bro/emotif/blob/6fd00bf3f340ad12e44e6e94452247aa2152615e/results/audit/fig_audit.png'
    },
    coh: {
      name: 'City of Hope', color: '#ad9bff', cloud: buildTissue(),
      parameter: 'Neighborhood radius', initialValue: 48,
      modelCaption: 'Change the search radius around one CD8 T cell. Cell positions and distances are illustrative.',
      evidenceCaption: 'This map shows where CD8 T cells sit relative to tumor cells in the analyzed section.',
      evidenceCredit: 'Photograph of the spatial map from the study',
      image: 'assets/photos/coh-immune-context.jpg',
      imageAlt: 'Spatial map of immune cells in a lung tumor tissue section',
      source: 'research-dossier.html#e-coh'
    },
    swarm: {
      name: 'Robotic swarm', color: '#ff9b83', faces: buildOrigami(),
      parameter: 'Fold compression', initialValue: 0,
      modelCaption: 'Compress the Kresling fold to see its shape change. This view illustrates the geometry.',
      evidenceCaption: 'The project earned an honorable mention in Biomedical Engineering at OCSEF.',
      evidenceCredit: 'Ryan with his OCSEF certificate and medal',
      image: 'assets/photos/ocsef-ryan.jpg',
      imageAlt: 'Ryan holding his OCSEF certificate and medal',
      source: 'research-dossier.html#e-swarm'
    }
  };

  function schedule() {
    if (!frame && mode === 'model' && visible && !document.hidden) frame = requestAnimationFrame(draw);
  }

  function line(points) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
  }

  function draw(now) {
    frame = 0;
    if (mode !== 'model' || !width || !height) return;
    const moving = !paused && !reduce.matches;
    const dt = last ? Math.min(2, (now - last)/16.67) : 1; last = now;
    if (moving) {
      clock += dt;
      if (!drag) {
        yaw += vy * dt;
        pitch = clamp(pitch + vp*dt, -1.35, 1.35);
        vy *= .87 ** dt; vp *= .87 ** dt;
      }
      entry = Math.min(1, entry + dt * .042);
    } else entry = 1;
    const a = yaw + (moving ? hoverY + Math.sin(clock*.013)*.06 : 0);
    const b = pitch + (moving ? hoverP : 0);
    const sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b);
    const zoom = Math.min(width*1.05,height*1.4)*(.86+.14*entry);
    const model = projects[selected];
    const setting = Number(parameter.value) / 100;
    function project(x, y, z) {
      const px = x*ca+z*sa, pz = z*ca-x*sa;
      const py = y*cb-pz*sb, depth = y*sb+pz*cb;
      const size = zoom / (5.6+depth);
      return [width*.5+px*size,height*.48-py*size,depth,size];
    }

    const glow = ctx.createRadialGradient(width*.5,height*.43,3,width*.5,height*.47,width*.57);
    glow.addColorStop(0, '#281633'); glow.addColorStop(.56, '#140d20'); glow.addColorStop(1,'#08070d');
    ctx.fillStyle = glow; ctx.fillRect(0,0,width,height);
    ctx.lineWidth = .7;
    ctx.strokeStyle = '#e4b3e42c';
    for (let i = -6; i <= 6; i++) {
      line([project(i*.52,-1.31,-3.1),project(i*.52,-1.31,3.1)]);ctx.stroke();
      line([project(-3.1,-1.31,i*.52),project(3.1,-1.31,i*.52)]);ctx.stroke();
    }
    ctx.globalAlpha = entry;
    if (model.lines) {
      model.lines.forEach((thread, lane) => {
        const gradient = ctx.createLinearGradient(0,0,width,0);
        gradient.addColorStop(0, '#54219517');
        gradient.addColorStop(.35, lane % 2 ? '#cd68ffb0' : '#ff8ecbe0');
        gradient.addColorStop(.64, '#ffb0d7cc');
        gradient.addColorStop(1,'#54219520');
        ctx.strokeStyle = gradient;
        ctx.lineWidth = lane === 7 ? 1.8 : 1;
        line(thread.map(([x,y,z,artifact]) =>
          project(x, y + .085*Math.sin(x*7+clock*.11+lane*.3) + setting*artifact, z)));
        ctx.stroke();
      });
      const sheet = [project(-.61,-.8,-1.45),project(.52,-.8,-1.45),project(.52,-.8,1.45),project(-.61,-.8,1.45)];
      line(sheet);ctx.closePath();ctx.strokeStyle = '#ffd0e6';ctx.stroke();
    }
    if (model.cloud) {
      const colors = ['#ff8cbe', '#8ee9f1', '#ada2d1'];
      const radius = .24 + setting*2.0;
      const focus = project(...referenceCell);
      const ring = [];
      for (let i = 0; i <= 48; i++) {
        const angle = i*tau/48;
        ring.push(project(referenceCell[0]+radius*Math.cos(angle), referenceCell[1]-.13, referenceCell[2]+radius*Math.sin(angle)));
      }
      line(ring); ctx.fillStyle = '#8ee9f114'; ctx.fill();
      ctx.strokeStyle = '#8ee9f1b5'; ctx.lineWidth = 1; ctx.stroke();
      const dots = model.cloud.map(cell => ({ ...cell, view: project(...cell.point) }));
      const nearby = dots.filter(cell => cell.group === 0 && cell.distance < radius)
        .sort((a,b) => a.distance-b.distance).slice(0, 7);
      nearby.forEach(({view}) => { line([focus, view]); ctx.strokeStyle = '#ff8cbe95'; ctx.stroke(); });
      dots.sort((a,b) => b.view[2]-a.view[2]).forEach(({group,distance,view}) => {
        ctx.globalAlpha = entry * (distance < radius ? 1 : .4);
        ctx.fillStyle = colors[group];
        ctx.beginPath(); ctx.arc(view[0],view[1],Math.max(1,view[3]*.025),0,tau); ctx.fill();
      });
      ctx.globalAlpha = entry;
      ctx.fillStyle = '#d1fcff'; ctx.beginPath(); ctx.arc(focus[0],focus[1],4.3,0,tau); ctx.fill();
    }
    if (model.faces) {
      model.faces.map((face,i)=>({i,p:face.map(([x,y,z]) => {
        const twist = y*.30*setting;
        return project(x*Math.cos(twist)-z*Math.sin(twist), y*(1-.64*setting), z*Math.cos(twist)+x*Math.sin(twist));
      })}))
        .sort((l,r)=>r.p.reduce((s,p)=>s+p[2],0)-l.p.reduce((s,p)=>s+p[2],0))
        .forEach(({i,p})=>{
          const fill = ctx.createLinearGradient(p[0][0],p[0][1],p[2][0],p[2][1]);
          fill.addColorStop(0, i % 2 ? '#f34c9e41' : '#b66cff44');
          fill.addColorStop(1,'#eaa5cf10');
          line(p);ctx.closePath();ctx.fillStyle=fill;ctx.fill();
          ctx.lineWidth=1;ctx.strokeStyle=i%2 ? '#ff98c7da':'#ffc4afa0';ctx.stroke();
        });
    }
    ctx.globalAlpha = 1;
    if (moving) schedule();
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    width = r.width; height = r.height;
    const scale = Math.min(devicePixelRatio || 1, 1.65);
    canvas.width = Math.round(width*scale);
    canvas.height = Math.round(height*scale);
    ctx.setTransform(scale,0,0,scale,0,0);
    schedule();
  }

  function updateParameter() {
    parameterValue.textContent = parameter.value + '%';
    schedule();
  }

  function resetView() {
    yaw = -.34; pitch = .18; vy = vp = hoverY = hoverP = clock = 0;
    parameter.value = projects[selected].initialValue;
    updateParameter();
  }

  function updateMode() {
    const model = projects[selected];
    const showModel = mode === 'model';
    canvas.hidden = !showModel;
    controls.hidden = !showModel;
    legend.hidden = !showModel || selected !== 'coh';
    evidence.hidden = showModel;
    modes.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.hubMode === mode)));
    caption.textContent = showModel ? model.modelCaption : model.evidenceCaption;
    if (showModel) {
      resize();
    } else {
      sourceImage.src = model.image;
      sourceImage.alt = model.imageAlt;
      attribution.textContent = model.evidenceCredit;
      zoomLink.href = model.image;
      sourceLink.href = model.source;
    }
  }

  function select(choice) {
    if (!projects[choice.dataset.hubChoice]) return;
    selected = choice.dataset.hubChoice;
    choices.forEach(item => {
      if (item === choice) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
    });
    title.textContent = projects[selected].name;
    parameterLabel.textContent = projects[selected].parameter;
    link.href = choice.hash;
    canvas.style.setProperty('--project-glow', projects[selected].color);
    entry = 0;
    resetView();
    updateMode();
  }

  choices.forEach(choice => choice.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    select(choice);
  }));
  modes.forEach(button => button.addEventListener('click', () => {
    mode = button.dataset.hubMode;
    updateMode();
  }));
  parameter.addEventListener('input', updateParameter);
  stage.querySelector('[data-hub-reset]').addEventListener('click', resetView);
  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { id:event.pointerId, x:event.clientX, y:event.clientY, t:event.timeStamp };
    canvas.setPointerCapture(event.pointerId);
    if (event.pointerType==='mouse') canvas.focus({preventScroll:true});
    hoverY = hoverP = vy = vp = 0;
  });
  canvas.addEventListener('pointermove', event => {
    if (drag && drag.id === event.pointerId) {
      const dx=(event.clientX-drag.x)*.009, dy=(event.clientY-drag.y)*.008;
      const span=Math.max(12,event.timeStamp-drag.t)/16;
      yaw+=dx; pitch=clamp(pitch+dy,-1.35,1.35);
      vy=clamp(dx/span,-.13,.13);vp=clamp(dy/span,-.1,.1);
      drag={ id:event.pointerId,x:event.clientX,y:event.clientY,t:event.timeStamp };
    } else if (!paused && !reduce.matches && event.pointerType==='mouse') {
      const r = canvas.getBoundingClientRect();
      hoverY=((event.clientX-r.left)/r.width-.5)*.25;
      hoverP=((event.clientY-r.top)/r.height-.5)*.23;
    }
    schedule();
  });
  function finish(event) {
    if (!drag || drag.id!==event.pointerId) return;
    if (event.type!=='pointerup' || event.timeStamp-drag.t>105) vy=vp=0;
    drag=null; schedule();
  }
  canvas.addEventListener('pointerup',finish);
  canvas.addEventListener('pointercancel',finish);
  canvas.addEventListener('lostpointercapture',finish);
  canvas.addEventListener('pointerleave',()=>{hoverY=hoverP=0;schedule()});
  canvas.addEventListener('keydown',event=>{
    const change={ArrowLeft:[-.18,0],ArrowRight:[.18,0],ArrowUp:[0,-.17],ArrowDown:[0,.17]}[event.key];
    if (!change) return;
    event.preventDefault(); yaw+=change[0]; pitch=clamp(pitch+change[1],-1.35,1.35);schedule();
  });
  pause.addEventListener('click',()=>{
    paused=!paused; pause.setAttribute('aria-pressed',String(paused));
    pause.textContent=paused?'Resume motion':'Pause motion';
    vy=vp=hoverY=hoverP=0;schedule();
  });
  reduce.addEventListener('change',()=>{pause.hidden=reduce.matches;schedule()});
  document.addEventListener('visibilitychange',schedule);
  if (typeof IntersectionObserver === 'function') {
    new IntersectionObserver(entries=>{
      visible=entries[0].isIntersecting;
      if (visible) schedule();
    }).observe(canvas);
  }
  modeGroup.hidden = false;
  stage.querySelector('.hub-model-fallback').hidden=true;
  pause.hidden=reduce.matches;
  select(choices[0]);
  if (typeof ResizeObserver==='function') new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize',resize);
})();
