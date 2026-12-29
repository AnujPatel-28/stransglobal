import {useRef,useState} from 'react';
import {products,categories,productHref} from '../../dist/assets/catalog-data.js';
import {sectors} from './sectors.js';
import {icon,eyebrow,catUrl,download,link} from './shared.jsx';
import {edition} from './editorial.jsx';
const chapters = [
  {
    title: 'Minerals',
    description: 'Glass and ceramic producers buy quartz as powder or lumps. For a closer match, specify the grain size, silica content and iron limit in your enquiry.',
    examples: ['Quartz Powder','Quartz Lumps','Kaolin Ceramic Grade'],
  },
  {
    title: 'Inorganic chemicals',
    description: 'Compare dense and light soda ash for glassmaking and detergents, or choose between ground and precipitated calcium carbonate for paints and plastics.',
    examples: ['Soda Ash Dense','Calcium Carbonate GCC','Calcium Carbonate PCC'],
  },
  {
    title: 'Organic chemicals',
    description: 'Source citric acid in monohydrate or anhydrous form, glycerine in drums and gums in bags. Include the intended application when asking for a grade.',
    examples: ['Citric Acid Monohydrate','Glycerine','Xanthan Gum'],
  },
  {
    title: 'Specialty chemicals',
    description: 'For oilfield and process water enquiries, start with the job the chemical needs to do. Compare scavengers and corrosion inhibitors, then request technical data for the formulation.',
    examples: ['Triazine based H2S Scavenger','Oxygen Scavenger','Corrosion Inhibitor'],
  }
];
function example(name){
  const p=products.find(p=>p.name===name);
  return <a key={name} href={productHref(p)}>{p.name}{icon('out')}</a>;
}
const highlights=[
  ['Glass','Compare quartz powder and lumps by grain size and iron content.'],
  ['Paint','Compare the particle size and brightness of calcium carbonate, kaolin and talc.'],
  ['Agriculture','Match magnesium sulphate or urea phosphate to your fertiliser blend’s nutrient requirements.'],
  ['Pharma','Check the required grade and documentation for glycerine, sodium citrate and maltodextrin.'],
  ['Food','Compare citric acid grades, gums and starches by form and pack size.'],
  ['Detergent','Compare light and dense soda ash for your powder or liquid formulation.'],
  ['Water Treatment','Find aluminium sulphate and ferric chloride for your water treatment process.'],
  ['Ceramic','Compare kaolin, quartz and feldspar for your ceramic body or glaze.']
].map(([name,note])=>({...sectors.find(s=>s.name===name),note}));

function Applications(){
  const [index,setIndex]=useState(0);
  const pointer=useRef(null);
  const moved=useRef(false);
  const active=highlights[index];
  function step(n){
    setIndex(i=>(i+n+highlights.length)%highlights.length);
  }
  function navigate(e){
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();
    const next=(index+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)+highlights.length)%highlights.length;
    setIndex(next);
    const nav=e.target.closest('.sector-list');
    if(nav)nav.children[next].focus();
  }
  function press(e){
    if(!e.isPrimary||e.button!==0)return;
    moved.current=false;
    pointer.current={x:e.clientX,y:e.clientY,id:e.pointerId};
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function swipe(e){
    const start=pointer.current;
    if(!start||start.id!==e.pointerId)return;
    pointer.current=null;
    const dx=e.clientX-start.x;
    if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(e.clientY-start.y)){
      moved.current=true;
      step(dx>0?-1:1);
    }
  }
  return <section id="applications" className="applications" aria-labelledby="applications-title">
    <div className="wrap">
      <div className="exhibition-head">
        <h2 id="applications-title">Industries we <em>supply.</em></h2>
        {link('/industries/','All '+sectors.length+' industries','text-link')}
      </div>
      <div className="exhibition" role="group" aria-label="Featured industries" onKeyDown={navigate}>
        <div className="lineup">
          <a className="industry-scene" href={active.href} draggable={false}
            onPointerDown={press} onPointerUp={swipe} onPointerCancel={()=>{pointer.current=null}}
            onClick={e=>{if(moved.current&&e.detail)e.preventDefault();moved.current=false}}>
            {highlights.map((s,i)=><img key={s.slug} className={index===i?'current':''}
              src={'/assets/processes/'+s.slug+'.webp'} loading="lazy" draggable={false} alt=""/>)}
            <div className="scene-copy" aria-live="polite" aria-atomic="true">
              <div key={active.slug}>
                <small>{active.items.length} products</small>
                <h3>{active.title} {icon('out')}</h3>
                <p>{active.note}</p>
              </div>
            </div>
          </a>
          <div className="scene-controls">
            <button type="button" className="turn back-turn" aria-label="Previous industry" onClick={()=>step(-1)}>{icon('arrow')}</button>
            <button type="button" className="turn forward-turn" aria-label="Next industry" onClick={()=>step(1)}>{icon('arrow')}</button>
          </div>
        </div>
        <nav className="sector-list" aria-label="Industry product lists">
          {highlights.map((s,i)=><a key={s.slug} href={s.href} data-slug={s.slug}
            className={i===index?'featured':''} onFocus={()=>setIndex(i)}
            onPointerEnter={e=>{if(e.pointerType==='mouse')setIndex(i)}}>
            <span>{s.title}</span><small>{s.items.length} products</small>{icon('out')}
          </a>)}
        </nav>
      </div>
    </div>
  </section>;
}

const featured=categories.slice(0,3);

function Hero(){
  const [{slide,direction},setView]=useState({slide:0,direction:1});
  const category=featured[slide];
  const drag=useRef(null);
  function step(direction){
    setView(({slide})=>({slide:(slide+direction+featured.length)%featured.length,direction}));
  }
  function begin(e){
    if(!e.isPrimary || e.button!==0)return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current={id:e.pointerId,x:e.clientX,y:e.clientY};
  }
  function finish(e){
    if(e.pointerId!==drag.current?.id)return;
    const dx=e.clientX-drag.current.x,dy=e.clientY-drag.current.y;
    drag.current=null;
    if(Math.abs(dx)>44 && Math.abs(dx)>Math.abs(dy)*1.25)step(dx<0?1:-1);
  }
  function navigate(e){
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      step(e.key==='ArrowLeft'?-1:1);
    }
  }
  return <section className="hero" aria-label="Material collections" data-slide={slide} data-direction={direction}>
    <div className="wrap stage">
      <div className="intro">
        <h1>The right grade<br />for your <em>process.</em></h1>
        <p>We source industrial chemicals, minerals and specialty ingredients to your specifications, from sample to bulk supply.</p>
        <div className="actions">{link('/products/','Explore products')}{download}</div>
      </div>
      <div className="showcase" onPointerDown={begin} onPointerUp={finish}
        onLostPointerCapture={()=>{drag.current=null}}>
        <div className="specimen">
          {featured.map((c,i)=><img key={c.id} src={'/assets/'+c.image+'.webp'} alt="" draggable={false}
            className={'study'+(slide===i?' visible':'')} fetchpriority={i?'low':'high'}/>)}
          <canvas id="satellites" aria-hidden="true"/>
        </div>
      </div>
      <div className="hero-base">
        <a className="scroll" href="#collections"><i>{icon('down')}</i>Explore the range</a>
        <div className="controller" role="group" aria-label="Featured materials" onKeyDown={navigate}>
          <button onClick={()=>step(-1)} aria-label="Previous material">{icon('arrow')}</button>
          <a className="caption" href={catUrl(category)} aria-live="polite" aria-atomic="true">
            <strong key={category.id}>{category.name} {icon('out')}</strong>
          </a>
          <button onClick={()=>step(1)} aria-label="Next material">{icon('arrow')}</button>
        </div>
      </div>
    </div>
  </section>;
}
const documents=[
  ['TDS','Technical data sheet','Use the TDS to compare particle size, purity or concentration. Ask which values the supplier guarantees for your grade.'],
  ['SDS','Safety data sheet','Request the current SDS for the exact material and grade. Include the destination and the language your team needs.'],
  ['COA','Certificate of analysis','A COA reports test results for a specific batch. Ask about availability and include the batch reference if you have it.']
];

function QualityGuide(){
  const [active,setActive]=useState(0);
  return <section className="quality-guide" id="quality" aria-labelledby="quality-title">
    <div className="wrap quality-layout">
      <h2 id="quality-title">Quality <em>&amp;</em><br/>documentation<em>.</em></h2>
      <figure className="inspection" aria-hidden="true" data-sheet={active}>
        <img src={'/assets/guide-'+documents[active][0].toLowerCase()+'.webp'} width="1000" height="1000" loading="lazy" alt="" draggable="false"/>
        <canvas/>
      </figure>
      <div className="paperwork">
        {documents.map(([code,name,detail],i)=>
          <details key={code} name="document-guide" open={i===active} onToggle={e=>{
            if(e.currentTarget.open)setActive(i);
          }}>
            <summary>{name}{icon('chevron')}</summary>
            <p>{detail}</p>
          </details>
        )}
        <div className="quality-actions">
          <button className="button light" data-enquiry="documents" data-document={documents[active][0]}>
            Request {documents[active][0]} {icon('out')}
          </button>
          {link('/quality/','Quality guide','text-link')}
        </div>
      </div>
    </div>
  </section>;
}

const principles=[
  ['Listen first','A glassmaker and a foundry can use the same mineral differently. We ask how you’ll use it before we suggest a grade.'],
  ['Be specific','Two grades can share an HS code. We compare the form, particle size and purity your process needs.'],
  ['Keep buyers informed','We confirm packing, paperwork and delivery details with you before the order moves ahead.']
];
function Values(){
  const [choice,setChoice]=useState(0);
  return <section id="values" className="ethos" aria-labelledby="values-title" data-choice={choice}>
    <div className="wrap ethos-layout">
      <h2 id="values-title">Our values<span>.</span></h2>
      <figure className="brand-flower" aria-hidden="true">
        <img src="/assets/values.webp" alt="" width="1200" height="1200" draggable="false" loading="lazy"/>
        <canvas/>
      </figure>
      <div className="ethos-copy">
        {principles.map(([title,copy],i)=><div className="principle" key={title}>
          <h3><button type="button" aria-pressed={choice===i} onClick={()=>setChoice(i)}>{title}</button></h3>
          <p>{copy}</p>
        </div>)}
        {link('/about/','About Strans Global','text-link')}
      </div>
    </div>
  </section>;
}
export function Home(){
  return <><Hero/>
<section id="collections" aria-label="Product categories">
  <div className="atlas wrap">
    <div className="sculpture">
      <div className="visual">
        {categories.map((c,i)=><img key={c.id} src={'/assets/range/'+c.id+'.webp'} loading="lazy" className={'still'+(i?'':' active')} alt="" /> )}
        <canvas aria-hidden="true" id="model"></canvas>
      </div>
      <a className="skip-range" href="#applications">Skip to industries {icon('down')}</a>
    </div>
    <div className="chapters">
      {categories.map((c,i)=><article key={c.id} id={'range-'+c.id} className="chapter" tabIndex="-1">
        <div>
          <h2>{chapters[i].title}</h2>
          <p>{chapters[i].description}</p>
          <div className="examples">{chapters[i].examples.map(example)}</div>
          {link(catUrl(c),'Browse '+products.filter(p=>p.category===c.id).length+' products','button light')}
        </div>
      </article>)}
    </div>
  </div>
</section>
{edition.company}
<Applications/>
<QualityGuide/>
<Values/>
<section className="photo-split feature" id="shipment" aria-labelledby="shipment-title">
  <div className="split-media shipment-frame" aria-hidden="true">
    <div className="shipment-view">
      <div className="shipment-world">
        <img className="shipment-photo" src="/assets/freight.webp" loading="lazy" alt="" width="2022" height="778" draggable="false"/>
        <canvas/>
      </div>
    </div>
  </div>
  <div className="split-copy shipment-copy">
    <h2 id="shipment-title">From source<br />to <em>shipment.</em></h2>
    <p>Tell us the material, quantity and destination. We’ll help you compare grades and packing options for your order.</p>
    <div className="shipment-actions">
      <button className="button primary" data-enquiry="">Request a quote {icon('out')}</button>
      {link('/about/','About us','text-link')}
    </div>
  </div>
</section>
{edition.insights}
<section className="guide" id="questions" aria-labelledby="questions-title">
  <div className="wrap guide-body">
  <div className="guide-title">
    <h2 id="questions-title">Sourcing<br/><em>questions.</em></h2>
    {link('/products/','Search all '+products.length+' products','text-link')}
    <canvas className="folio" width="680" height="528" aria-hidden="true"/>
  </div>
  <div className="answers">
    <details open><summary>How do I compare chemical grades?{icon('chevron')}</summary>
      <p>Compare the technical data sheets against your purchase specification. {example('Soda Ash Light')} and {example('Soda Ash Dense')}, for example, differ in bulk density. For minerals, check particle size and purity.</p></details>
    <details><summary>Can I search by Indian ITC-HS code?{icon('chevron')}</summary>
      <p>Enter all eight digits in the <a href="/products/">product catalog</a>. The code 28365000, for example, brings up both <a href="/products/calcium-carbonate/">GCC and PCC calcium carbonate</a>. Check the grade before requesting a quote.</p></details>
    <details><summary>What bulk packaging is available?{icon('chevron')}</summary>
      <p>Packing varies by material. {example('Sodium Bicarbonate')} lists 25 kg and 50 kg packs. {example('Talc Powder')} lists 25 kg and jumbo bags, while {example('Glycerine')} lists 250 kg drums. Specify the pack size and total quantity you need.</p></details>
    <details><summary>How do I request a quote or a safety data sheet?{icon('chevron')}</summary>
      <p>Choose a product in the <a href="/enquiry/">enquiry form</a> and select a price quotation, a safety data sheet (SDS) or both. For pricing, include your quantity, packing and destination. Copy or download the request to send to your representative.</p></details>
  </div>
  </div>
</section>
  </>;
}
