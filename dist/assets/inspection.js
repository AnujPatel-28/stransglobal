// The document guide keeps its native disclosure controls and a printed still
// while the shared Three.js studio loads, or when motion is turned off.
export function inspection(section,motion){
  const figure=section.querySelector('.inspection');
  const canvas=figure.querySelector('canvas');
  const logo=new Image();
  const clamp=v=>Math.min(1,Math.max(0,v));
  const ease=v=>{const t=clamp(v);return t*t*(3-2*t)};
  let studio,pending=false,visible=false,failed=false;
  let frame,previous=0,active=0,from=0,changedAt=-1000;
  let x=0,y=0,tx=0,ty=0;

  function queue(){
    if(visible&&!document.hidden&&!frame)frame=requestAnimationFrame(paint);
  }
  function release(){
    figure.classList.remove('live');
    studio?.dispose();
    studio=null;
  }
  async function prepare(){
    if(!visible||pending||failed||studio||motion.matches||!window.WebGL2RenderingContext)return;
    pending=true;
    try{
      logo.src='/assets/primary.svg';
      const [{reviewStudio}]=await Promise.all([import(document.body.dataset.studio),logo.decode(),document.fonts.ready]);
      if(!motion.matches&&visible&&canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})){
        studio=reviewStudio(canvas,logo);
        queue();
      }
    }catch{
      failed=true;
      release();
    }finally{pending=false}
  }
  function paint(now){
    frame=0;
    if(!visible)return;
    const box=section.getBoundingClientRect();
    const size=figure.getBoundingClientRect();
    const entry=motion.matches?1:ease((innerHeight-box.top)/(.97*innerHeight));
    const trail=motion.matches?0:ease(-box.top/(box.height*.84));
    section.style.setProperty('--entry',entry);
    section.style.setProperty('--fold',Math.sin(Math.PI*entry));
    section.style.setProperty('--trail',trail);
    if(!studio||motion.matches||!size.width)return;
    const amount=1-Math.exp(-Math.min(65,now-previous)/95);
    previous=now;
    x+=(tx-x)*amount;y+=(ty-y)*amount;
    const progress=ease((now-changedAt)/540);
    const width=Math.min(1320,Math.round(size.width*Math.min(devicePixelRatio,2)));
    try{
      studio.draw(width,active,entry-1+trail,x,y,Math.sin(Math.PI*progress),from,progress);
      figure.classList.add('live');
    }catch{
      failed=true;
      release();
      return;
    }
    if(progress<1||Math.abs(tx-x)+Math.abs(ty-y)>.001)queue();
  }
  new MutationObserver(()=>{
    from=active;active=Number(figure.dataset.sheet);
    changedAt=performance.now();
    queue();
  }).observe(figure,{attributes:true,attributeFilter:['data-sheet']});
  function point(e){
    if(!studio||motion.matches||!e.isPrimary)return;
    const rect=figure.getBoundingClientRect();
    tx=2*clamp((e.clientX-rect.left)/rect.width)-1;
    ty=2*clamp((e.clientY-rect.top)/rect.height)-1;
    queue();
  }
  function reset(){tx=ty=0;queue()}
  figure.addEventListener('pointermove',point,{passive:true});
  figure.addEventListener('pointerdown',point,{passive:true});
  figure.addEventListener('pointerleave',reset);
  figure.addEventListener('pointercancel',reset);
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();release()});
  canvas.addEventListener('webglcontextrestored',()=>{failed=false;prepare()});
  motion.addEventListener('change',()=>{
    if(motion.matches)release();
    else prepare();
    reset();
  });
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible){prepare();queue()}
  },{rootMargin:'150px 0px'}).observe(section);
  new ResizeObserver(queue).observe(figure);
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue);
  document.addEventListener('visibilitychange',queue);
}
