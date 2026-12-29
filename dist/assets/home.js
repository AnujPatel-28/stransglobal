import {reading} from './reading.js';
import {values} from './values.js';
import {inspection} from './inspection.js';
import {exhibition} from './exhibition.js';
import {createGlobe} from './globe.js';
import {renderer} from './studio.js';

const get = selector => document.querySelector(selector);
const hero = get('.hero');
const gallery = get('#collections');
const company=get('#company');
const globe=get('#globe');
let drawGlobe, worldWidth=0, journey=0;
const chapters = [...document.querySelectorAll('.chapter')];
const sculpture = get('.sculpture');
const model = get('#model');
const hues = [[148,57,103],[54,103,152],[173,88,55],[134,69,138]];
const stills = [...document.querySelectorAll('.visual .still')];
const viewer = get('.showcase');
const prefersStill = matchMedia('(prefers-reduced-motion: reduce)');
const compact = matchMedia('(max-width:760px) and (orientation:portrait), (max-width:540px)');
const pointer = {x:0,y:0};
const clamp = (v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
let paused=false, lenis, pose, slide=Number(hero.dataset.slide);
let entrance=1, direction=1;
let drawHero, drawModel;
let x=0,y=0,previous=0,frame=0,dirty=true;
let heroProgress=0,showHero=false,showModel=false;

function schedule(){
  if(!document.hidden && !frame)frame=requestAnimationFrame(tick);
}
function update(){
  dirty=true;
  schedule();
}
function smooth(start,end,value){
  const t=clamp((value-start)/(end-start));
  return t*t*(3-2*t);
}

function measure(){
  const h=innerHeight;
  const top=hero.getBoundingClientRect();
  const area=gallery.getBoundingClientRect();
  const stage=sculpture.getBoundingClientRect();
  const cards=chapters.map(el=>el.getBoundingClientRect());
  const heights=chapters.map(el=>el.firstElementChild.offsetHeight);
  const section=company.getBoundingClientRect();
  const world=globe.getBoundingClientRect();
  worldWidth=world.top<h && world.bottom>0?world.width:0;
  journey=clamp((h-section.top)/(h+section.height));
  const rise=paused?1:smooth(0,1,1-section.top/h);
  company.style.setProperty('--rise',rise);
  company.style.setProperty('--arch',paused?0:Math.sin(Math.PI*rise));
  const pin=compact.matches?stage.height:0;
  const focus=(h+pin)/2;
  showHero=top.bottom>0 && top.top<h;
  showModel=stage.top<h && stage.bottom>0;
  heroProgress=paused?0:clamp(-top.top/top.height);
  const arrival=paused?1:smooth(0,.96,1-area.top/h);
  hero.style.setProperty('--leave',heroProgress);
  hero.style.setProperty('--crest',paused?0:Math.sin(Math.PI*arrival));

  // Measure from the actual text panels, including the space taken up by
  // the pinned mobile artwork. Long copy and resized windows stay in sync.
  const centers=cards.map(box=>box.top+box.height/2);
  let from=0;
  while(from<centers.length-2 && centers[from+1]<focus)from++;
  const progress=clamp((focus-centers[from])/(centers[from+1]-centers[from]));
  const nearest=from+Math.round(progress);
  const mix=paused?Math.round(progress):smooth(.18,.82,progress);
  const position=paused?nearest:from+progress;
  pose={from,mix,position,arrival};
  const color=hues[from].map((ch,i)=>Math.round(ch+(hues[from+1][i]-ch)*mix));
  gallery.style.setProperty('--haze','rgb('+color.join(',')+')');
  gallery.style.setProperty('--drift',paused?'0%':((position-1.5)*3.5-(1-arrival)*3)+'%');
  gallery.style.setProperty('--arrival',arrival);
  stills.forEach((el,i)=>el.classList.toggle('active',i===nearest));
  chapters.forEach((chapter,i)=>{
    const distance=(centers[i]-focus)/cards[i].height;
    const space=Math.max(0,(cards[i].height-heights[i])/2-16);
    const offset=clamp(-distance*2,-1,1)*Math.min(space,pin?18:h*.068);
    chapter.style.setProperty('--shift',paused?'0px':offset+'px');
  });
}
function tick(now){
  frame=0;
  const redraw=dirty;
  if(dirty){measure();dirty=false;}
  const moving=!paused&&!document.querySelector('dialog[open]');
  const dt=Math.min(50,now-previous);
  previous=now;
  // The hero eases to rest. The category scene repaints only on changes.
  if(moving){
    const response=1-Math.exp(-dt/115);
    x+=(pointer.x-x)*response;
    y+=(pointer.y-y)*response;
    entrance=Math.max(0,entrance-dt/1200);
    if(showHero){
      viewer.style.setProperty('--dx',x*11+'px');
      viewer.style.setProperty('--dy',y*9+'px');
      drawHero??=renderer(get('#satellites'),update);
      const turn=direction*entrance**3;
      drawHero(slide,heroProgress,turn,x,y,true);
    }
  }
  if(redraw && showModel && !paused){
    drawModel??=renderer(model,update);
    drawModel(pose);
  }
  if(redraw && worldWidth && !paused){
    drawGlobe??=createGlobe(globe,update);
    drawGlobe(journey,worldWidth);
  }
  const settling=entrance>0||Math.abs(pointer.x-x)+Math.abs(pointer.y-y)>.001;
  if(moving&&showHero&&settling)schedule();
}
function setMotion(stop){
  paused=stop;
  document.body.classList.toggle('paused',stop);
  get('#satellites').hidden=stop;
  lenis?.destroy();
  lenis=null;
  if(!stop && window.Lenis){
    lenis=new window.Lenis({
      autoRaf:true,lerp:.115,syncTouch:false,
      prevent:el=>el.tagName==='DIALOG',
      virtualScroll:()=>!document.querySelector('dialog[open]')
    });
  }
  update();
}
prefersStill.addEventListener('change',()=>setMotion(prefersStill.matches));
const dialogs=new MutationObserver(()=>{
  if(document.querySelector('dialog[open]')) lenis?.stop();
  else lenis?.start();
  update();
});
document.querySelectorAll('dialog').forEach(d=>dialogs.observe(d,{attributes:true,attributeFilter:['open']}));
new MutationObserver(()=>{
  slide=Number(hero.dataset.slide);
  direction=Number(hero.dataset.direction);
  entrance=1;
  schedule();
}).observe(hero,{attributes:true,attributeFilter:['data-slide']});

function center(){
  pointer.x=pointer.y=0;
  if(showHero)schedule();
}
addEventListener('pointermove',e=>{
  if(paused||!e.isPrimary)return;
  if(e.pointerType!=='mouse'&&!viewer.hasPointerCapture(e.pointerId))return;
  pointer.x=clamp(e.clientX/innerWidth*2-1,-1,1);
  pointer.y=clamp(e.clientY/innerHeight*2-1,-1,1);
  if(showHero)schedule();
},{passive:true});
viewer.addEventListener('lostpointercapture',center);
document.documentElement.addEventListener('pointerleave',center);
window.addEventListener('blur',center);
for(const event of ['scroll','resize','pageshow','load'])addEventListener(event,update,{passive:true});
document.addEventListener('visibilitychange',update);
new ResizeObserver(update).observe(gallery);
document.fonts.ready.then(update);

// Smooth internal jumps retain a shareable fragment and keyboard focus.
document.querySelectorAll('.scroll, .skip-range, .company-figures a[href="#collections"], .copyright a[href="#top"]').forEach(a=>{
  a.addEventListener('click',event=>{
    if(!lenis||event.ctrlKey||event.shiftKey||event.metaKey||event.altKey)return;
    event.preventDefault();
    const target=document.querySelector(a.hash);
    if(!target)return;
    if(location.hash!==a.hash)history.pushState(null,'',a.hash);
    target.tabIndex=-1;
    target.focus({preventScroll:true});
    const margin=parseFloat(getComputedStyle(target).scrollMarginTop)||0;
    lenis.scrollTo(target,{duration:.95,offset:-margin});
  });
});
reading(prefersStill);
exhibition(get('#applications'),prefersStill);
inspection(get('#quality'),prefersStill);
values(get('#values'),prefersStill);
setMotion(prefersStill.matches);

// The enhanced industry gallery changes the height above these deep links.
const destination=get('#shipment:target, #insights:target, #questions:target, #footer:target');
if(destination && performance.getEntriesByType('navigation')[0]?.type==='navigate'){
  const cancel=new AbortController();
  for(const type of ['wheel','pointerdown','keydown','touchstart']){
    addEventListener(type,()=>cancel.abort(),{signal:cancel.signal,passive:true});
  }
  document.fonts.ready.then(()=>requestAnimationFrame(()=>{
    if(!cancel.signal.aborted && destination.matches(':target')){
      destination.scrollIntoView({behavior:'instant'});
      lenis?.resize();
    }
    cancel.abort();
  }));
}
