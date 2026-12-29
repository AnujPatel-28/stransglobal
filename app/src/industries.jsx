import {useRef,useEffect,useState} from 'react';
import {sectors} from './sectors.js';
import {icon} from './shared.jsx';
import {Directory} from './products.jsx';

const sorted=[...sectors].sort((a,b)=>a.title.localeCompare(b.title,'en'));
const count=n=>n+(n===1?' product':' products');
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)');

function useScroll(){
  useEffect(()=>{
    const media=reduce();
    let scroll;
    const setup=()=>{
      scroll?.destroy();
      scroll=null;
      if(!media.matches && window.Lenis)scroll=new window.Lenis({
        lerp:.12,autoRaf:true,syncTouch:false,
        prevent:el=>el.tagName==='DIALOG',
        virtualScroll:()=>!document.querySelector('dialog[open]')
      });
    };
    setup();
    const jump=e=>{
      const a=e.target.closest('a[href^="#"]');
      if(!scroll || !a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)return;
      const dest=document.getElementById(a.hash.slice(1));
      if(!dest)return;
      e.preventDefault();
      if(location.hash!==a.hash)history.pushState(null,'',a.hash);
      dest.tabIndex=-1;
      dest.focus({preventScroll:true});
      scroll.scrollTo(dest,{duration:1});
    };
    document.addEventListener('click',jump);
    media.addEventListener('change',setup);
    const reveal=new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting){
        entry.target.classList.add('in-view');
        reveal.unobserve(entry.target);
      }
    });
    document.querySelectorAll('.sector-index a,.sector-next,.sectors-page .material,.sectors-page .refine').forEach(el=>reveal.observe(el));
    return ()=>{
      reveal.disconnect();
      media.removeEventListener('change',setup);
      document.removeEventListener('click',jump);
      scroll?.destroy();
    };
  },[]);
}

// Keep the renderer outside React's update loop. Render only while the pose
// is settling, with a still in place for slow networks and reduced motion.
function Sculpture({sector}){
  const host=useRef(null),engine=useRef(null);
  useEffect(()=>{
    const box=host.current, hero=box.closest('.sector-hero'), canvas=box.querySelector('canvas');
    const motion=reduce();
    let live=true, visible=false, scene,frame, target=sector, load;
    let x=0,y=0,yaw=-.65,pitch=.22,angle=-.19,previous;
    function queue(){
      if(!frame && scene && visible && !document.hidden && !motion.matches) frame=requestAnimationFrame(update);
    }
    function update(now){
      frame=0;
      if(!visible || !scene || motion.matches)return;
      const t=Math.min(1,Math.max(0,-hero.getBoundingClientRect().top/hero.offsetHeight));
      const u=1-Math.exp(-Math.min(50,now-(previous||now-16))*.0065);
      previous=now;
      const dy=x*.55+t*1.42-yaw, dp=y*.44-.34*t-pitch, dr=t*.48-angle;
      yaw+=dy*u;pitch+=dp*u;angle+=dr*u;
      box.style.setProperty('--lift',t*12+'%');
      try{
        scene.draw(target,Math.min(1080,Math.round(box.clientWidth*Math.min(devicePixelRatio,2))),yaw,pitch,angle);
        box.classList.add('animated');
      }catch{fallback();return;}
      if(Math.abs(dy)+Math.abs(dp)+Math.abs(dr)>.001)queue();
    }
    function fallback(){
      box.classList.remove('animated');
      scene?.dispose();scene=null;
      box.style.removeProperty('--lift');
    }
    async function init(){
      if(motion.matches){fallback();return;}
      if(!visible||scene || !window.WebGL2RenderingContext)return;
      try{
        if(!canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'}))return;
        load??=import('/assets/industry-studio.js');
        const {studio}=await load;
        if(live&&!motion.matches&&!scene){scene=studio(canvas);queue();}
      }catch{fallback();}
    }
    function point(e){
      const b=box.getBoundingClientRect();
      x=Math.max(-1,Math.min(1,(e.clientX-b.left)/b.width-.5));
      y=Math.max(-1,Math.min(1,(e.clientY-b.top)/b.height-.5));
      queue();
    }
    function reset(){x=y=0;queue()}
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(visible){init();queue();}
    });
    observer.observe(hero);
    const events=new AbortController();
    function on(el,event,fn){el.addEventListener(event,fn,{signal:events.signal,passive:true});}
    on(canvas,'webglcontextlost',fallback);
    on(hero,'pointermove',point);
    on(hero,'pointerleave',reset);
    on(window,'scroll',queue);
    on(window,'resize',queue);
    on(document,'visibilitychange',queue);
    on(motion,'change',init);
    engine.current=next=>{
      if(next===target)return;
      box.classList.remove('animated');
      target=next;angle=-.16;yaw=-.82;pitch=.12;queue();
    };
    return ()=>{live=false;events.abort();observer.disconnect();cancelAnimationFrame(frame);fallback()};
  },[]);
  useEffect(()=>engine.current?.(sector),[sector]);
  return <div className="industry-object" ref={host}>
    <img src={sector.image} width="900" height="900" alt={sector.art+' illustration'} fetchpriority="high" draggable={false}/>
    <canvas aria-hidden="true"/>
  </div>;
}

function Hero({sector}){
  const [index,set]=useState(0);
  const selected=sector||sectors[index];
  const step=n=>set(prev=>(prev+n+sectors.length)%sectors.length);
  return <section className={'sector-hero '+(sector?'sector-detail':'sector-overview')} style={{'--tint':'#'+selected.tint}}>
    <div className="wrap sector-stage">
      <div className="sector-copy">
        {sector&&<a className="back" href="/industries/">{icon('arrow')}All industries</a>}
        <h1>{sector?sector.title:'Industries'}</h1>
        <p>{sector?sector.description:'Find chemicals and minerals by what you make, from glass and ceramics to paints and textiles.'}</p>
        <a className="sector-jump" href={sector?'#materials':'#all-industries'}>
          {icon('down')}{sector?'View '+count(sector.items.length):'Browse all '+sectors.length+' industries'}
        </a>
      </div>
      <div className="sector-exhibit">
        <Sculpture sector={selected}/>
        {!sector&&<div className="sector-pager">
          <button onClick={()=>step(-1)} aria-label="Previous industry">{icon('arrow')}</button>
          <a href={selected.href} aria-live="polite"><span>{selected.title}</span>{icon('out')}</a>
          <button onClick={()=>step(1)} aria-label="Next industry">{icon('arrow')}</button>
        </div>}
      </div>
    </div>
  </section>;
}

function Index(){
  const [term,setTerm]=useState('');
  const q=term.trim().toLowerCase();
  const visible=sorted.filter(s=>[s.name,s.title,...s.items.map(p=>p.name)].some(t=>t.toLowerCase().includes(q)));
  return <section id="all-industries" className="wrap sector-directory">
    <div className="sector-tools">
      <h2>All industries <sup aria-live="polite">{visible.length}</sup></h2>
      <label>{icon('search')}<input type="search" placeholder="Search industries or products" aria-label="Search industries or products" value={term} onChange={e=>setTerm(e.target.value)}/></label>
    </div>
    <div className="sector-index">
      {sorted.map(s=><a key={s.slug} hidden={!visible.includes(s)} href={s.href}>
        <img loading="lazy" width="110" height="110" src={s.image} alt=""/>
        <span>{s.title}</span><small>{count(s.items.length)}</small>{icon('out')}
      </a>)}
    </div>
    {!visible.length&&<p>No matching industries. <button className="text-link" onClick={()=>setTerm('')}>Clear search</button></p>}
  </section>;
}

export function Industries({sector}){
  useScroll();
  const next=sorted[(sorted.indexOf(sector)+1)%sorted.length];
  return <div className="sectors-page">
    <Hero sector={sector}/>
    {sector?<><Directory sector={sector} items={sector.items}/>
      <a className="sector-next" href={next.href}><div className="wrap">
        <img src={next.image} width="210" height="210" loading="lazy" alt=""/>
        <div>Next industry<h2>{next.title}</h2></div>{icon('arrow')}
      </div></a>
    </>:<Index/>}
  </div>;
}
