import {createRenderer} from './studio.js';
import {study} from './studies.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const stage = document.querySelector('.model-view');
const gallery = document.querySelector('#rows, .gallery');

// A still is always present. Only reveal a canvas after its first successful frame.
function surface(onLoss) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  try {
    const paint = createRenderer(canvas);
    if (!paint) return null;
    canvas.addEventListener('webglcontextlost', onLoss, {once:true});
    return {canvas,paint};
  } catch {
    return null;
  }
}

function turntable(figure) {
  const box = figure.querySelector('.object');
  const controls = figure.querySelector('.rotate-tools');
  const label = figure.querySelector('.model-label');
  const spin = controls.querySelector('[data-spin]');
  const events = new AbortController();
  const listen = (target,name,fn) => target.addEventListener(name,fn,{signal:events.signal});
  const model = study(box.dataset.study);
  let pitch=0, yaw=0, drag, playing=!reduced.matches, visible=false, frame, previous;
  const visibility = new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    update();
  });
  const resize = new ResizeObserver(update);
  function stop() {
    events.abort();
    visibility.disconnect();
    resize.disconnect();
    cancelAnimationFrame(frame);
    controls.hidden=true;
    label.textContent='Material illustration';
    box.classList.remove('live');
    for (const attr of ['tabindex','role','aria-label']) box.removeAttribute(attr);
    box.querySelector('canvas')?.remove();
  }
  const view=surface(stop);
  if (!view) return;
  box.append(view.canvas);

  function draw(now) {
    if (!visible || document.hidden || document.querySelector('dialog[open]')) return;
    if (playing && previous) yaw+=Math.min(65,now-previous)*.00036;
    previous=now;
    try {view.paint(model,pitch,yaw);}
    catch {stop();return;}
    if (!box.classList.contains('live')) {
      box.classList.add('live');
      box.tabIndex=0;
      box.setAttribute('role','group');
      box.setAttribute('aria-label','Material illustration. Rotate with arrow keys or drag.');
      label.textContent='3D illustration · Drag to rotate';
      controls.hidden=false;
    }
    if (playing) frame=requestAnimationFrame(draw);
  }
  function update() {
    cancelAnimationFrame(frame);
    previous=0;
    frame=requestAnimationFrame(draw);
  }
  function play(value) {
    playing=value;
    spin.title=playing?'Pause rotation':'Play rotation';
    spin.setAttribute('aria-label',spin.title);
    spin.querySelector('path').setAttribute('d',playing?'M8 5v14M16 5v14':'M7 4l12 8-12 8Z');
    update();
  }
  listen(spin,'click',()=>play(!playing));
  listen(controls.querySelector('[data-reset]'),'click',()=>{
    pitch=yaw=0;
    play(false);
  });
  listen(box,'pointerdown',e=>{
    if (e.button!==0 || !e.isPrimary) return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,pitch,yaw};
    box.setPointerCapture(e.pointerId);
  });
  listen(box,'pointermove',e=>{
    if (e.pointerId!==drag?.id) return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if (Math.hypot(dx,dy)<4) return;
    if (playing) play(false);
    const speed=5/box.clientWidth;
    yaw=drag.yaw+dx*speed;
    pitch=drag.pitch+dy*speed;
    update();
  });
  listen(box,'lostpointercapture',()=>{drag=null;});
  listen(box,'keydown',e=>{
    const delta={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];
    if (!delta) return;
    e.preventDefault();
    pitch+=delta[0]*.22;
    yaw+=delta[1]*.22;
    play(false);
  });
  listen(document,'visibilitychange',update);
  for (const dialog of document.querySelectorAll('dialog')) listen(dialog,'close',update);
  listen(reduced,'change',()=>play(false));
  visibility.observe(box);
  resize.observe(box);
  play(playing);
}

// One shared WebGL context for the entire catalog. A short turn ends at the still pose.
function preview(list) {
  let view, active, frame, failed=false;
  const visibility=new IntersectionObserver(entries=>{
    for (const e of entries) if (!e.isIntersecting && e.target===active) clear();
  });
  function clear(){
    cancelAnimationFrame(frame);
    if (!active) return;
    visibility.unobserve(active);
    active.classList.remove('live');
    view.canvas.remove();
    active=null;
  }
  function show(card,intro=false) {
    if (failed || reduced.matches || !card || card.closest('.directory:not(.grid)')) return;
    const box=card.querySelector('.object');
    if (!box || box===active || !box.clientWidth) return;
    clear();
    view??=surface(()=>{failed=true;clear();});
    if (!view) {failed=true;return;}
    active=box;
    box.append(view.canvas);
    visibility.observe(box);
    const model=study(box.dataset.study);
    let start;
    function draw(now) {
      if (document.hidden || document.querySelector('dialog[open]')) return clear();
      start??=now;
      const t=Math.min(1,(now-start)/(intro?3000:3700));
      if(t===1) return clear();
      const turn=t*t*(3-2*t);
      try {view.paint(model,.16*Math.sin(turn*2*Math.PI),turn*2*Math.PI);}
      catch {failed=true;clear();return;}
      box.classList.add('live');
      frame=requestAnimationFrame(draw);
    }
    frame=requestAnimationFrame(draw);
  }
  for (const card of list.querySelectorAll('.material')) {
    card.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse') show(card);});
    card.addEventListener('focus',()=>show(card));
    card.addEventListener('blur',clear);
  }
  list.addEventListener('pointerleave',clear);
  reduced.addEventListener('change',clear);
  document.addEventListener('visibilitychange',clear);
  const directory=list.closest('.directory');
  if (directory) {
    directory.addEventListener('click',e=>{if(e.target.closest('.views,#clear')) clear();});
    document.getElementById('query').addEventListener('input',clear);
    directory.addEventListener('change',clear);
    const first=list.querySelector('.material:not([hidden])');
    if (first) {
      const intro=new IntersectionObserver(([e])=>{
        if(!e.isIntersecting)return;
        intro.disconnect();
        if (!active) show(first,true);
      },{threshold:.35});
      intro.observe(first);
    }
  }
}

if (stage) turntable(stage);
if (gallery) preview(gallery);

// Match only the selected artwork across documents. The site's regular page
// transition remains in place for other links and unsupported browsers.
function connectArtwork(transition, url) {
  if (!transition || !url || reduced.matches) return;
  const {origin,pathname}=new URL(url);
  if (origin!==location.origin || !/^\/(products|industries)\//.test(pathname)) return;
  const card=Array.from(document.querySelectorAll('.material')).find(a=>a.pathname===pathname);
  const artwork=(card || stage)?.querySelector('.object');
  if (!artwork) return;
  const rect=artwork.getBoundingClientRect();
  if (!rect.width || rect.bottom<0 || rect.top>innerHeight) return;
  artwork.style.viewTransitionName='specimen';
  transition.finished.finally(()=>artwork.style.removeProperty('view-transition-name'));
}
window.addEventListener('pageswap',event=>connectArtwork(event.viewTransition,event.activation?.entry?.url));
window.addEventListener('pagereveal',event=>connectArtwork(event.viewTransition,window.navigation?.activation?.from?.url));
