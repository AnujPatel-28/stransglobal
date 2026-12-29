import {useEffect,useRef,useState} from 'react';
import {products,categories,industries,productHref,catalogCsv} from '../../dist/assets/catalog-data.js';
import {icon,eyebrow,num,cat,catUrl,sectorUrl,imageUrl,download,link,heading,question,matches,saveDownload} from './shared.jsx';
import {stories} from './editorial.jsx';
function Photograph({p,large=false}){
  const image=<img src={imageUrl(p)} width="305" height="305" alt={large?'AI-generated illustration for '+p.name:''}
    loading={large?'eager':'lazy'} fetchpriority={large?'high':undefined} draggable={false}/>;
  if(!large)return <div className="object">{image}</div>;
  return <figure className="model-view">
    <button className="object" type="button" aria-label="Magnify sample image" aria-pressed="false">
      {image}
      <span className="magnify" aria-hidden="true">{icon('search')}</span>
    </button>
    <figcaption>
      <span>AI-generated example</span>
      <button type="button" className="text-link" data-enquiry="photo">Request a sample photo {icon('out')}</button>
    </figcaption>
  </figure>;
}

function Row({p,hidden,expanded}){
  return <a className="row material" href={productHref(p)} hidden={hidden}>
    <Photograph p={p}/>
    <strong>{p.name}</strong><span className="group-name">{cat(p).name}</span>
    {expanded&&<span className="summary">{p.description}</span>}
    <span className="hs">{p.hs||'Not listed'}</span><span className="packing">{p.packing||'On request'}</span>{icon('out')}
  </a>;
}

export function Product({product:p}){
  const c=cat(p);
  const guide=stories.find(story=>story.materials.includes(p.name));
  const fields = [['Also known as',p.alias],['Grade',p.grade],['CAS number',p.cas],[p.dg?'Indian ITC-HS code':'HS code',p.hs],['Packing',p.packing],['DG screening',p.dg]];
  const related = products.filter(q=>q!==p && ((q.family && q.family===p.family)||cat(q)===c))
    .sort((a,b)=>score(b)-score(a)).slice(0,3);
  function score(q){return (p.family&&q.family===p.family?10:0)+q.industries.filter(i=>p.industries.includes(i)).length}
  const docs=<button data-enquiry="documents" className="text-link">Request data sheets {icon('out')}</button>;
  const specs=fields.filter(([,v])=>v).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>);
  const applications=p.applications?.length?<ul>{p.applications.map(a=><li key={a}>{a}</li>)}</ul>:null;
  return <article className="wrap product-record">
    <nav className="trail" aria-label="Breadcrumb"><a href="/products/">Products</a>{icon('chevron')}<a href={catUrl(c)}>{c.name}</a></nav>
    <div className="product-lead">
      <div className="product-intro"><h1>{p.name}</h1><p>{p.description}</p>
        {specs.length?<dl>{specs}</dl>:''}
        <div className="actions">{question()}{docs}</div>
        {p.dg?<p className="note">DG screening is preliminary. Confirm the current safety data sheet and transport classification before shipping.</p>:null}
      </div>
      <Photograph p={p} large/>
    </div>
    <div className="use-notes">
      <section><h2>Industries{applications?' & uses':''}</h2>
        <div className="industry-links">{p.industries.map(s=>link(sectorUrl(s),s,'text-link'))}</div>{applications}
      </section>
      <section><h2>Ordering information</h2>
        <p>{p.packing?'Include the pack size and total quantity you need.':'Specify your preferred packaging and total quantity.'} Add the delivery destination and any grade requirements to your enquiry.</p>
        {guide?link('/insights/'+guide.slug+'/',guide.title,'text-link'):link('/quality/','Quality & documentation','text-link')}
      </section>
    </div>
    <section className="related-studies">{heading('Related products',link('/products/','View catalog','text-link'))}
    <div className="gallery">{related.map(q=><Row key={q.name} p={q}/>)}</div></section>
  </article>;
}

const empty={q:'',industry:'',category:'',coded:false};

export function Directory({title,description,items=products,category,family,sector}){
  const compact=sector && items.length<=2;
  const catalog=!category&&!family&&!sector;
  const options=[...new Set(items.flatMap(p=>p.industries))].sort();
  const [filters,setFilters]=useState(empty);
  const [grid,setGrid]=useState(true);
  const search=useRef(null);
  const {q,industry,category:group,coded}=filters;
  const unfilteredShortList=compact&&!q&&!industry&&!group&&!coded;
  const shown=items.filter(p=>matches(p,q)&&(!group||p.category===group)&&(!industry||p.industries.includes(industry))&&(!coded||p.hs));
  useEffect(()=>{
    const params=new URLSearchParams(location.search);
    const category=params.get('category'), industry=params.get('industry');
    setFilters({
      q:params.get('q')||'', coded:params.get('coded')==='1',
      industry:!sector&&options.includes(industry)?industry:'',
      category:!family&&(catalog||sector)&&categories.some(c=>c.id===category)?category:''
    });
    try{setGrid(sessionStorage.getItem('catalog-view')!=='list')}catch{}
  },[]);
  function apply(change){
    const next={...filters,...change};
    setFilters(next);
    const url=new URL(location.href);
    for(const [k,v] of Object.entries(next)){
      if(v)url.searchParams.set(k,v===true?'1':v);
      else url.searchParams.delete(k);
    }
    history.replaceState(null,'',url);
  }
  function view(layout){
    setGrid(layout==='grid');
    try{sessionStorage.setItem('catalog-view',layout)}catch{}
  }
  const finder=<label className="finder">{icon('search')}
    <input ref={search} id="query" type="search" aria-label="Search by name, grade or HS code" placeholder="Search by name, grade or HS code" value={q} onChange={e=>apply({q:e.target.value})}/>
  </label>;
  const layouts={grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',list:'M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12'};
  return <>
    {catalog&&<div className="photo-split catalog-cover"><div className="split-media"><img src="/assets/journal-calcite.webp" alt=""/></div><div className="split-copy"><h1>Product catalog</h1>{finder}</div></div>}
    <section id="materials" className={'wrap block listing directory '+(catalog?'primary-catalog':'subset')+(grid?' grid':'')+(compact?' short-selection':'')}>
      {sector?<h2>{items.length===1?'Material':'Products'} for {sector.title.toLowerCase()}</h2>:!catalog&&<>
        <a href="/products/" className="back">{icon('arrow')}All products</a>
        {heading(title,null,'h1')}<p>{description}</p>
      </>}
      <div className="refine"><div className="filters" hidden={unfilteredShortList}>
        {!catalog&&finder}
        {!category&&!family&&<select id="category" aria-label="Category" value={group} onChange={e=>apply({category:e.target.value})}>
          <option value="">All categories</option>
          {categories.filter(c=>items.some(p=>p.category===c.id)).map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
        </select>}
        {!sector&&<select id="industry" aria-label="Industry" value={industry} onChange={e=>apply({industry:e.target.value})}>
          <option value="">All industries</option>{options.map(s=><option key={s}>{s}</option>)}
        </select>}
        <label className="checkbox"><input id="coded" type="checkbox" checked={coded} onChange={e=>apply({coded:e.target.checked})}/>With HS code</label>
      </div>
      <div className="result-meta">
        <span aria-live="polite" id="count" hidden={unfilteredShortList}>{shown.length+(shown.length===1?' product':' products')}</span>
        <button id="clear" hidden={!q&&!industry&&!group&&!coded} onClick={()=>{apply(empty);search.current.focus()}}>Reset filters ×</button>
        <button className="text-link" id="export" disabled={!shown.length} onClick={()=>saveDownload(catalogCsv(shown),'text/csv;charset=utf-8','strans-global-catalog.csv')}>{icon('download')}Download CSV</button>
        <div className="views">{Object.entries(layouts).map(([id,d])=><button key={id} data-layout={id} aria-pressed={grid===(id==='grid')} aria-label={id==='grid'?'Grid view':'List view'} onClick={()=>view(id)}>
          <svg viewBox="0 0 24 24"><path d={d}/></svg></button>)}</div>
      </div></div>
      {shown.length>0&&<p className="photo-disclosure">AI-generated examples. Request a current sample photo on the product page.</p>}
      <div className="row labels"><span>Product</span><span>Category</span><span>HS code</span><span>Packing</span></div>
      <div id="rows">{items.map(p=><Row key={p.name} p={p} expanded={compact} hidden={!shown.includes(p)}/>)}</div>
      <p id="empty" hidden={!!shown.length}>No products match. Try a shorter name or clear the filters.</p>
    </section>
  </>;
}
