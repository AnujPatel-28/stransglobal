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
      scroll?.destroy();
    };
  },[]);
}

// Keep the current photo visible until the next one is decoded.
function ProcessPhoto({sector}){
  const [visible,show]=useState(sector);
  const fallback=visible.slug!==sector.slug;
  return <div className="process-photo" aria-hidden="true">
    {fallback&&<img key={visible.slug} src={visible.image} alt="" className="previous"/>}
    <img key={sector.slug} src={sector.image} alt="" fetchpriority="high" draggable={false}
      className={fallback?'waiting':'shown'} onLoad={()=>show(sector)}/>
  </div>;
}

function Hero({sector}){
  const [index,set]=useState(0);
  const selected=sector||sectors[index];
  const gesture=useRef(null);
  const step=n=>set(prev=>(prev+n+sectors.length)%sectors.length);
  function press(e){
    if(!sector&&e.isPrimary&&e.pointerType==='touch'&&!e.target.closest('a,button')){
      gesture.current={x:e.clientX,y:e.clientY,id:e.pointerId};
    }
  }
  function release(e){
    const start=gesture.current;
    gesture.current=null;
    if(!start||start.id!==e.pointerId)return;
    const dx=e.clientX-start.x;
    if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(e.clientY-start.y))step(dx>0?-1:1);
  }
  return <section className={'photo-split sector-hero '+(sector?'sector-detail':'sector-overview')}
    data-scene={selected.slug} onPointerDown={press} onPointerUp={release} onPointerCancel={()=>{gesture.current=null}}>
    <div className="split-media"><ProcessPhoto sector={selected}/></div>
    <div className="split-copy sector-copy">
      {sector&&<a className="back" href="/industries/">{icon('arrow')}All industries</a>}
      <h1>{sector?sector.title:'Industries'}</h1>
      <p>{sector?sector.description:'Find chemicals and minerals by what you make, from glass and ceramics to paints and textiles.'}</p>
      <a className="sector-jump" href={sector?'#materials':'#all-industries'}>
        {icon('down')}{sector?'View '+count(sector.items.length):'Browse all '+sectors.length+' industries'}
      </a>
    </div>
    {!sector&&<div className="sector-pager" role="group" aria-label="Industry photographs"
      onKeyDown={e=>{
        if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
          e.preventDefault();
          step(e.key==='ArrowRight'?1:-1);
        }
      }}>
      <button onClick={()=>step(-1)} aria-label="Previous industry">{icon('arrow')}</button>
      <a href={selected.href} aria-live="polite"><span>{selected.title}</span>{icon('out')}</a>
      <button onClick={()=>step(1)} aria-label="Next industry">{icon('arrow')}</button>
    </div>}
  </section>;
}

function Index(){
  const [term,setTerm]=useState('');
  const q=term.trim().toLowerCase();
  const visible=sorted.filter(s=>[s.name,s.title,...s.items.map(p=>p.name)].some(t=>t.toLowerCase().includes(q)));
  return <section id="all-industries" tabIndex={-1} className="wrap sector-directory">
    <div className="sector-tools">
      <h2>All industries <sup aria-live="polite">{visible.length}</sup></h2>
      <label>{icon('search')}<input type="search" placeholder="Search industries or products" aria-label="Search industries or products" value={term} onChange={e=>setTerm(e.target.value)}/></label>
    </div>
    <div className="sector-index">
      {sorted.map(s=><a key={s.slug} hidden={!visible.includes(s)} href={s.href}>
        <div className="sector-preview"><img loading="lazy" width="320" height="220" src={s.thumb} alt=""/></div>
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
        <img src={next.thumb} width="320" height="220" loading="lazy" alt=""/>
        <div>Next industry<h2>{next.title}</h2></div>{icon('arrow')}
      </div></a>
    </>:<Index/>}
  </div>;
}
