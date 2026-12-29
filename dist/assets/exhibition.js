// Positions are fractions of the same stage for the WebGL models,
// clickable targets, contact shadows and the motion-free image fallback.
const clamp=n=>Math.min(1,Math.max(0,n));
const smooth=n=>clamp(n)**2*(3-2*clamp(n));
export function exhibition(section,motion){
  const track=section.querySelector('.lineup');
  const canvas=track.querySelector('canvas');
  const status=section.querySelector('.exhibition-status');
  const items=Array.from(track.querySelectorAll('.exhibit'),el=>({
    el,link:el.querySelector('a'),button:el.querySelector('button'),...el.dataset
  }));
  const count=items.length;
  const wrap=n=>((n%count)+count)%count;
  const offset=(n,p)=>wrap(n-p+count/2)-count/2;
  let desired=0,position=0,selected=-1,drag,blockClick=false;
  let x=0,y=0,tx=0,ty=0,frame=0,previous=0;
  let scene,loading=false,failed=false,inView=false;

  function queue(){
    if(!frame&&!document.hidden)frame=requestAnimationFrame(paint);
  }
  function fallback(){
    track.classList.remove('rendering');
    scene?.dispose();
    scene=null;
  }
  async function init(){
    if(failed||scene||loading||motion.matches||!window.WebGL2RenderingContext)return;
    loading=true;
    try{
      const {studio}=await import(document.body.dataset.studio);
      if(!motion.matches&&canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})){
        scene=studio(canvas);
        queue();
      }else if(!motion.matches)failed=true;
    }catch{failed=true;fallback()}
    finally{loading=false}
  }
  function select(index){
    const n=wrap(index);
    if(selected===n)return;
    const focus=items[selected]?.link===document.activeElement;
    selected=n;
    const item=items[n];
    section.style.setProperty('--tone','#'+item.tint);
    items.forEach(({el,link,button},i)=>{
      el.classList.toggle('featured',i===n);
      link.tabIndex=i===n?0:-1;
      button.hidden=i===n;
    });
    if(focus)item.link.focus({preventScroll:true});
    status.textContent=item.link.querySelector('span').textContent.trim()+'. '+item.link.querySelector('small').textContent;
  }
  function move(index){
    desired=index;
    select(index);
    queue();
  }
  function paint(now){
    frame=0;
    const box=track.getBoundingClientRect();
    const top=section.getBoundingClientRect().top;
    const w=box.width,h=box.height;
    if(!w||!h)return;
    const still=motion.matches;
    const dt=Math.min(60,now-previous||16);
    previous=now;
    const follow=1-Math.exp(-dt/105);
    const travel=desired-position;
    position=still||drag ? desired : position+travel*follow;
    if(Math.abs(desired-position)<.001)position=desired;
    x+=(tx-x)*follow;y+=(ty-y)*follow;
    const small=w<=760;
    const enter=still?1:smooth((innerHeight-top)/(.9*innerHeight));
    const leave=still?0:smooth(-top/(h*.98));
    const turn=leave-(1-enter);
    // Start the divider at the globe and open out toward the gallery.
    section.style.setProperty('--line-open',still?1:smooth((innerHeight-top)/(.45*innerHeight)));
    section.style.setProperty('--enter',enter);
    const poses=[];
    items.forEach(({el,slug,tint},i)=>{
      const d=offset(i,position),a=Math.abs(d);
      const size=(small?1-.47*Math.min(1,a):.98-.36*Math.min(1,a)-.2*clamp(a-1))*(1-.24*Math.abs(turn));
      const across=small ? .528*a : .239*Math.min(1,a)+.169*Math.max(0,a-1);
      const px=.5+Math.sign(d)*across*(1-.35*(1-enter));
      const py=.5-(small ? .078 : .062)*Math.min(2,a)+turn*(.035+.025*a);
      const hidden=Math.abs(px-.5)>.51+size*h/w*.5;
      el.hidden=hidden;
      if(hidden)return;
      const strength=1-clamp(a);
      const yaw=d*-.28+turn*(1.24+.18*a)+x*.53*strength;
      const pitch=turn*.36+y*.34*strength;
      const roll=.075*d+turn*.35+x*.07;
      poses.push({slug,tint,size,x:px,y:py,yaw,pitch,roll});
      el.style.setProperty('--x',px*100+'%');
      el.style.setProperty('--y',py*100+'%');
      el.style.setProperty('--size',size);
      const caption=i===selected?smooth(1-a*3.5):smooth((a-.52)*2.4);
      el.style.setProperty('--caption',caption);
      el.style.zIndex=String(10-Math.round(a*3));
    });
    if(scene&&!still&&inView){
      try{
        const ratio=Math.min(1.55,devicePixelRatio,2300/w);
        scene.lineup(poses,Math.round(w*ratio),Math.round(h*ratio));
        track.classList.add('rendering');
      }catch{failed=true;fallback()}
    }
    if(!still&&inView&&(desired!==position||Math.abs(x-tx)+Math.abs(y-ty)>.001))queue();
  }
  const observer=new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;
    if(inView){init();queue()}
  },{rootMargin:'160px 0px'});
  observer.observe(section);
  new ResizeObserver(queue).observe(track);
  window.addEventListener('scroll',()=>{if(inView)queue()},{passive:true});
  document.addEventListener('visibilitychange',queue);
  motion.addEventListener('change',()=>{
    if(motion.matches)fallback();
    else if(inView)init();
    queue();
  });
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();fallback()});
  canvas.addEventListener('webglcontextrestored',()=>{failed=false;if(inView)init()});
  section.querySelector('.back-turn').addEventListener('click',()=>move(desired-1));
  section.querySelector('.forward-turn').addEventListener('click',()=>move(desired+1));
  items.forEach(({button},i)=>button.addEventListener('click',()=>move(desired+offset(i,desired))));
  section.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.altKey||e.metaKey||e.ctrlKey)return;
    e.preventDefault();
    move(desired+(e.key==='ArrowRight'?1:-1));
  });

  // Capture only after horizontal intent, keeping taps, keyboard clicks
  // and normal vertical touch scrolling on the page intact.
  track.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    blockClick=false;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:desired,step:track.clientWidth*(track.clientWidth<=760 ? .52 : .23)};
  });
  track.addEventListener('dragstart',e=>e.preventDefault());
  track.addEventListener('pointermove',e=>{
    if(!e.isPrimary)return;
    if(drag&&drag.id===e.pointerId){
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!drag.active){
        if(Math.abs(dx)<8)return;
        if(Math.abs(dy)>Math.abs(dx)){drag=null;return}
        track.setPointerCapture(e.pointerId);
        drag.active=true;
        blockClick=true;
      }
      desired=drag.start-dx/drag.step;
      if(motion.matches)desired=Math.round(desired);
      select(Math.round(desired));
    }else if(e.pointerType==='mouse'&&!motion.matches){
      const b=track.getBoundingClientRect();
      tx=clamp((e.clientX-b.left)/b.width)*2-1;
      ty=clamp((e.clientY-b.top)/b.height)*2-1;
    }
    queue();
  });
  function settle(e){
    if(!drag||drag.id!==e.pointerId)return;
    // Touch starts with implicit capture on the child link. Its loss bubbles
    // when capture moves to the track and does not end the swipe.
    if(e.type==='lostpointercapture'&&e.target!==track)return;
    const delta=desired-drag.start;
    if(drag.active)move(drag.start+Math.sign(delta)*Math.floor(Math.abs(delta)+.74));
    drag=null;
  }
  for(const event of ['pointercancel','pointerup','lostpointercapture'])track.addEventListener(event,settle);
  track.addEventListener('pointerleave',e=>{
    if(!drag?.active)settle(e);
    tx=ty=0;queue();
  });
  track.addEventListener('click',e=>{
    if(blockClick&&e.detail){e.preventDefault();e.stopPropagation()}
    blockClick=false;
  },true);
  section.classList.add('interactive');
  move(0);
}
