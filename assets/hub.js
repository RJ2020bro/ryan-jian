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
  const pause = document.querySelector('[data-hub-pause]');
  const boot = stage.querySelector('.hub-boot');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = 2 * Math.PI;
  const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
  let width = 0, height = 0, frame = 0, last = 0, drag = null, paused = false, visible = true;
  let yaw = -.34, pitch = .18, vy = 0, vp = 0, hoverY = 0, hoverP = 0, clock = 0;
  let entry = 1, selected = 'emotif';

  function buildSignals() {
    const threads = [];
    for (let lane = 0; lane < 14; lane++) {
      const line = [];
      for (let i = 0; i <= 160; i++) {
        const x = -2.9 + i * 5.8/160;
        const pulse = Math.exp(-3.2 * (x + .48) ** 2);
        const wave = .24 * Math.sin(x*8+lane*.21) + .33 * pulse * Math.sin(x*18);
        line.push([x, wave + (lane-6.5)*.065, (lane-6.5)*.205]);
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
      cloud.push({ point: [x,y,z], group: (x+y+z*.5) > .28 ? 0 : (x*x+z*.1 < .77 ? 1 : 2) });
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
    emotif: { name: 'Emotif', text: 'Simulated EEG traces and the filter window.', color: '#fe72b1', lines: buildSignals() },
    coh: { name: 'City of Hope', text: 'A schematic tissue point cloud. The dots are illustrative.', color: '#ad9bff', cloud: buildTissue() },
    swarm: { name: 'Robotic swarm', text: 'A geometric study of the Kresling fold. This model is a schematic.', color: '#ff9b83', faces: buildOrigami() }
  };

  function schedule() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
  }

  function line(points) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
  }

  function draw(now) {
    frame = 0;
    if (!width || !height) return;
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
        line(thread.map(([x,y,z]) => project(x,y+.085*Math.sin(x*7+clock*.11+lane*.3),z)));
        ctx.stroke();
      });
      const sheet = [project(-.61,-.8,-1.45),project(.52,-.8,-1.45),project(.52,-.8,1.45),project(-.61,-.8,1.45)];
      line(sheet);ctx.closePath();ctx.strokeStyle = '#ffd0e6';ctx.stroke();
    }
    if (model.cloud) {
      const colors = ['#ff8cbe','#b2a3ff','#8ee9f1'];
      model.cloud.map(item => ({c:item.group,p:project(...item.point)})).sort((l,r)=>r.p[2]-l.p[2]).forEach(({c,p})=>{
        ctx.fillStyle = colors[c];
        ctx.beginPath();ctx.arc(p[0],p[1],Math.max(1,p[3]*.026),0,tau);ctx.fill();
      });
    }
    if (model.faces) {
      model.faces.map((face,i)=>({i,p:face.map(p=>project(...p))}))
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

  function select(choice) {
    if (!projects[choice.dataset.hubChoice]) return;
    boot.hidden = true;
    selected = choice.dataset.hubChoice;
    choices.forEach(item=>item.setAttribute('aria-current', String(item===choice)));
    title.textContent = projects[selected].name;
    caption.textContent = projects[selected].text;
    link.href = choice.hash;
    canvas.style.setProperty('--project-glow', projects[selected].color);
    entry = 0;
    vy = vp = 0; yaw = -.34; pitch = .18;
    schedule();
  }

  choices.forEach(choice => choice.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    select(choice);
  }));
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
  let showIntro = !reduce.matches;
  try { showIntro = showIntro && !sessionStorage.getItem('rj-hub-intro'); } catch (error) { /* no storage */ }
  function startIntro() {
    if (!showIntro || reduce.matches) return;
    showIntro = false;
    boot.hidden = false;
    requestAnimationFrame(() => boot.classList.add('is-booting'));
    window.setTimeout(() => boot.classList.add('is-leaving'), 400);
    window.setTimeout(() => {
      boot.hidden = true;
      try { sessionStorage.setItem('rj-hub-intro', '1'); } catch (error) { /* no storage */ }
    }, 630);
  }
  if (typeof IntersectionObserver === 'function') {
    new IntersectionObserver(entries=>{
      visible=entries[0].isIntersecting;
      if (visible) { startIntro(); schedule(); }
    }).observe(canvas);
  } else startIntro();
  canvas.hidden=false;
  stage.querySelector('.hub-model-fallback').hidden=true;
  pause.hidden=reduce.matches;
  if (typeof ResizeObserver==='function') new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize',resize);
  resize();
})();
