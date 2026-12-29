import {useEffect,useRef,useState} from 'react';
import {products,categories,industries,productHref,catalogCsv} from '../../dist/assets/catalog-data.js';
import {icon,eyebrow,num,cat,catUrl,sectorUrl,imageUrl,download,link,heading,question,matches,saveDownload} from './shared.jsx';

export function EnquiryForm({name='',guide=false}) {
  return <form id="enquiry-form" className="enquiry-form" data-sales-email="">
        <label>Product<input name="product" id="enquiry-product" defaultValue={name} list="product-options" required /></label>
        <datalist id="product-options">{products.map(p=><option key={p.name} value={p.name}/>)}</datalist>
        <div className="form-pair" id="order-details">
          <label>Quantity <span>(optional)</span><input name="quantity" placeholder="e.g. 1,000 kg" /></label>
          <label>Destination <span>(optional)</span><input name="destination" /></label>
        </div>
        <div className="form-pair">
          <label>Packaging <span>(optional)</span><input name="packaging" placeholder="Pack type and size" /></label>
          <label>Reply email <span>(optional)</span><input type="email" autoComplete="email" name="replyEmail" /></label>
        </div>
        <label>Grade or specifications <span>(optional)</span><textarea name="notes" rows="2"></textarea></label>
        <fieldset>
          <legend>Include in your request</legend>
          <label><input type="checkbox" name="pricing" defaultChecked />Price quotation</label>
          <label><input type="checkbox" name="documents" value="TDS" />Technical data sheet (TDS)</label>
          <label><input type="checkbox" name="documents" value="SDS" />Safety data sheet (SDS)</label>
          {guide&&<label><input type="checkbox" name="documents" value="COA" />Certificate of analysis (COA)</label>}
        </fieldset>
        <button type="submit" className="button primary" id="enquiry-email" value="email" hidden>Open email draft</button>
        <div className="form-actions">
          <button className="button primary" type="submit" value="copy">Copy request</button>
          <button className="button outline" type="submit" value="download">Download request</button>
        </div>
        <p id="enquiry-status" role="status" hidden></p>
        <textarea id="enquiry-output" aria-label="Prepared enquiry" rows="5" readOnly hidden></textarea>
      </form>;
}
export function Footer({route,product}){
  return <>
  <footer id="footer" className="site-end">
    <div className="tide" aria-hidden="true"><canvas/></div>
    <div className="wrap">
      <div className="closing">
        <div className="footer-enquiry">
          {route==='/enquiry/'?<h2>Product<br/><em>catalog.</em></h2>:<>
            <h2>What are you<br/><em>sourcing?</em></h2>
            <form id="fast" action="/enquiry/">
              <label htmlFor="fast-name">Product or grade</label>
              <input id="fast-name" name="product" list="product-options" placeholder="Product or grade" defaultValue={product?.name} />
              <button className="button light" type="submit">Request a quote {icon('out')}</button>
            </form>
          </>}
          {download}
        </div>
        <nav className="foot-links" aria-label="Footer">
          <div><h3>Materials</h3>{categories.map(c=><a key={c.id} href={catUrl(c)}>{c.name}</a>)}</div>
          <div><h3>Company</h3><a href="/about/">About us</a><a href="/industries/">Industries</a><a href="/quality/">Quality</a><a href="/careers/">Careers</a></div>
          <div><h3>Resources</h3><a href="/products/">All products</a><a href="/insights/">Insights</a><a href="/enquiry/">Product enquiry</a><a href="/contact/">Contact us</a></div>
        </nav>
      </div>
      <a className="signature" href="/"><img src="/assets/reverse.svg" alt="Strans Global" width="557" height="100"/></a>
      <div className="copyright"><span>© <span id="year"></span> Strans Global</span><a href="#top">Back to top {icon('down')}</a></div>
    </div>
  </footer>
  {route!=='/enquiry/' && <dialog id="enquiry-dialog" aria-labelledby="enquiry-title">
    <div className="dialog-content">
      <form method="dialog" className="dialog-close"><button type="submit" aria-label="Close enquiry">×</button></form>
      <h2 id="enquiry-title">Prepare a quote request</h2>
      <p className="enquiry-help">Copy or download your request to send to sales. Nothing is sent automatically.</p>
      <EnquiryForm name={product?.name} guide={route==='/'}/>
    </div>
  </dialog>}
  </>;
}

const company=[['/about/','About us'],['/careers/','Careers'],['/contact/','Contact us']];
export function Header({route}){
  const [menu,setMenu]=useState(false);
  const [drop,setDrop]=useState('');
  const [query,setQuery]=useState('');
  const search=useRef(null);
  const active=url=>route.startsWith(url)?'page':undefined;
  function close(){setMenu(false);setDrop('');}
  useEffect(()=>{
    const click=e=>{
      if(!e.target.closest('.drop')) setDrop('');
      if(!e.target.closest('#nav a,#nav .drop,#menu')) setMenu(false);
      if(e.target.tagName==='DIALOG'){
        const r=e.target.getBoundingClientRect();
        if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) e.target.close();
      }
    };
    const key=e=>{
      if(e.key!=='Escape'||document.querySelector('dialog[open]'))return;
      if(drop){document.getElementById('show-'+drop).focus();setDrop('');}
      else if(menu){document.getElementById('menu').focus();close();}
    };
    document.addEventListener('click',click);
    document.addEventListener('keydown',key);
    return ()=>{document.removeEventListener('click',click);document.removeEventListener('keydown',key)};
  },[drop,menu]);
  const menuId=id=>id==='products'?'product-menu':'company-menu';
  const dropdown=(id,title,current,children)=><div className="drop">
    <button id={'show-'+id} aria-current={current} aria-controls={menuId(id)} aria-expanded={drop===id}
      onClick={()=>setDrop(id===drop?'':id)}>{title} {icon('chevron')}</button>
    <div id={menuId(id)} hidden={drop!==id}>{children}</div>
  </div>;
  const q=query.trim();
  const results=products.filter(p=>q?matches(p,q):['Quartz Powder','Soda Ash Dense','Citric Acid Monohydrate','Calcium Carbonate GCC'].includes(p.name));
  return <>
  <a className="skip" href="#main">Skip to content</a>
<header><div className="wrap mast">
<a href="/" className="logo"><img src="/assets/primary.svg" alt="Strans Global home" /></a>
<nav id="nav" aria-label="Main">
    {dropdown('products','Products',active('/products/'),<>
      <a href="/products/">All products {icon('out')}</a>
      {categories.map(c=><a key={c.id} href={catUrl(c)}>{c.name} <small>{num(products.filter(p=>p.category===c.id).length)}</small></a>)}
    </>)}
    {['Industries','Quality','Insights'].map(label=>{
      const href='/'+label.toLowerCase()+'/';
      return <a key={href} href={href} aria-current={active(href)}>{label}</a>;
    })}
    {dropdown('company','Company',company.some(([u])=>active(u))?'page':undefined,
      company.map(([u,t])=><a key={u} href={u}>{t} {icon('out')}</a>))}
    {question()}
    </nav>
    <div className="tools">
      <button id="show-search" aria-label="Search products" onClick={()=>{close();setQuery('');search.current.showModal()}}>{icon('search')}</button>
      {question()}
      <button id="menu" aria-label="Menu" aria-controls="nav" aria-expanded={menu} onClick={()=>{setMenu(!menu);setDrop('')}}>{icon('menu')}{icon('close')}</button>
    </div>
  </div></header>
  <dialog id="search-dialog" aria-label="Search products" ref={search}>
    <form action="/products/" className="search-bar">{icon('search')}
      <input type="search" id="quick" name="q" value={query} onChange={e=>setQuery(e.target.value)} aria-label="Search catalog" placeholder="Search products, industries or HS codes" autoComplete="off"/>
      <button type="button" aria-label="Close search" onClick={()=>search.current.close()}>{icon('close')}</button>
    </form>
    <div id="suggestions">
      <small>{q?(results.length?'Matching products':'No matches. Try another name or code.'):'Featured products'}</small>
      {results.slice(0,6).map(p=><a key={p.name} href={productHref(p)}>{p.name}<small>{p.hs||p.category}</small></a>)}
      <a href={'/products/'+(q&&results.length?'?q='+encodeURIComponent(q):'')}>{q&&results.length?'See all results ('+results.length+') →':'View all products →'}</a>
    </div>
  </dialog></>;
}
