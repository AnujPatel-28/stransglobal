// Scroll controls the assembly. The three principles select open,
// aligned and ripple poses without changing the page's scroll position.
export function values(section,motion){
  const figure=section.querySelector('figure'),canvas=figure.querySelector('canvas');
  let visible=false,loading=false,scene,frame,last=0,choice=0,start=-5000;
  let open=1,x=0,y=0,tx=0,ty=0;
  const clamp=t=>Math.max(0,Math.min(1,t));
  const ease=t=>t*t*(3-2*t);
  function queue(){
    if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(draw);
  }
  function release(){
    figure.classList.remove('live');
    scene?.dispose();
    scene=null;
  }
  async function init(){
    if(loading||scene||motion.matches||!visible||!window.WebGL2RenderingContext)return;
    loading=true;
    try{
      const {valuesStudio}=await import(document.body.dataset.studio);
      if(visible&&!motion.matches&&canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})){
        scene=valuesStudio(canvas);
        queue();
      }
    }catch{release()}
    finally{loading=false}
  }
  function draw(now){
    frame=0;
    if(!visible)return;
    const box=section.getBoundingClientRect(),art=figure.getBoundingClientRect();
    const enter=motion.matches?1:ease(clamp((innerHeight-box.top)/Math.min(innerHeight*.91,box.height*.95)));
    const exit=motion.matches?0:ease(clamp(-art.bottom/art.height+1));
    section.style.setProperty('--arch',Math.sin(Math.PI*enter));
    section.style.setProperty('--arrive',enter);
    if(!scene||motion.matches||!art.width)return;
    const k=1-Math.exp(-Math.min(64,now-last)/108);
    last=now;
    const goal=choice===0?1:0;
    open+=(goal-open)*k;
    x+=(tx-x)*k;y+=(ty-y)*k;
    const wave=clamp((now-start)/1250);
    try{
      scene.draw(Math.min(1260,Math.round(art.width*Math.min(2,devicePixelRatio))),enter+exit-1,x,y,open,1-open,wave);
      figure.classList.add('live');
    }catch{release();return}
    if(wave<1||Math.abs(tx-x)+Math.abs(ty-y)+Math.abs(goal-open)>.001)queue();
  }
  function select(i){
    choice=i;
    start=choice===2?performance.now():-5000;
    queue();
  }
  const buttons=section.querySelectorAll('.principle button');
  buttons.forEach((button,i)=>{
    button.addEventListener('click',()=>select(i));
    button.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')select(i)});
    button.addEventListener('pointerleave',()=>{
      const chosen=Number(section.dataset.choice);
      if(chosen!==choice)select(chosen);
    });
  });
  function point(e){
    if(!scene||!e.isPrimary)return;
    const box=figure.getBoundingClientRect();
    tx=clamp((e.clientX-box.left)/box.width)*2-1;
    ty=1-clamp((e.clientY-box.top)/box.height)*2;
    queue();
  }
  function reset(){tx=ty=0;queue()}
  figure.addEventListener('pointermove',point,{passive:true});
  figure.addEventListener('pointerdown',point,{passive:true});
  figure.addEventListener('pointerleave',reset);
  figure.addEventListener('pointercancel',reset);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible){init();queue()}
  },{rootMargin:'130px 0px'}).observe(section);
  new ResizeObserver(queue).observe(figure);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();release()});
  canvas.addEventListener('webglcontextrestored',init);
  motion.addEventListener('change',()=>{
    if(motion.matches)release();
    else init();
    reset();
  });
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue);
  document.addEventListener('visibilitychange',queue);
}
