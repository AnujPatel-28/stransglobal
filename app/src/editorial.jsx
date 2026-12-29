import {useEffect,useRef,useState} from 'react';
import {products,categories,industries,productHref,catalogCsv} from '../../dist/assets/catalog-data.js';
import {icon,eyebrow,num,cat,catUrl,sectorUrl,imageUrl,download,link,heading,question,matches,saveDownload} from './shared.jsx';
import {EnquiryForm} from './layout.jsx';
export const stories = [
  {
    slug:'gcc-vs-pcc', cover:'journal-calcite',
    subject:'Calcium carbonate', line:'Ground or precipitated?',
    alt:'Calcite crystals from Ighoud, Morocco', credit:'Géry Parent',
    source:'https://commons.wikimedia.org/wiki/File%3ACalcite_%28Maroc%29.JPG',
    topic:'Grade comparison',
    title:'Ground or precipitated calcium carbonate?',
    intro:'Two grades share the same Indian ITC-HS code. The difference that matters to a paint or plastics buyer is in the specification.',
    materials:['Calcium Carbonate GCC','Calcium Carbonate PCC'],
    notes:[
      ['One code, two forms','Search for 28365000 in the catalog and you’ll see two results. GCC is ground calcium carbonate. PCC is precipitated calcium carbonate. Both appear under paint and plastic, so an industry filter alone won’t settle the choice.'],
      ['Compare like with like','Ask for particle size distribution, brightness and any surface treatment. If you already buy a grade, share its specification and flag which values must match. Use the same test method and units for each comparison.'],
      ['Allow for packing','GCC lists 25 kg and jumbo bags. PCC lists 25 kg bags. Include the total weight and the pack size your receiving team can handle.']]
  },
  {
    slug:'dense-vs-light-soda-ash', cover:'journal-soda',
    subject:'Soda ash', line:'Dense or light?',
    alt:'A sample of sodium carbonate on a spoon', credit:'Chemicalinterest',
    source:'https://commons.wikimedia.org/wiki/File%3ASodium_carbonate.JPG',
    topic:'Material selection',
    title:'Dense or light soda ash?',
    intro:'The words dense and light describe different bulk densities. That distinction affects how much space a given weight occupies.',
    materials:['Soda Ash Dense','Soda Ash Light'],
    notes:[
      ['Start with the application','The catalog lists dense soda ash for glass and detergents and light soda ash for detergents and chemical processing. If you make detergents, both forms appear in the shortlist. Check your existing purchase specification for the required form.'],
      ['Read the full code','In this catalog, the Indian ITC-HS code for dense soda ash is 28362010. The light form is listed under 28362020. Include the name as well as the code on the enquiry.'],
      ['Keep the comparison consistent','Both listings include 50 kg and jumbo bags. Request the same quantity and delivery destination for each quotation. Add your bulk density range and granule size if those affect your equipment.']]
  },
  {
    slug:'sourcing-quartz', cover:'journal-quartz',
    subject:'Quartz', line:'What to specify when ordering',
    alt:'A natural quartz crystal cluster', credit:'Géry Parent',
    source:'https://commons.wikimedia.org/wiki/File%3AQuartz_1%28USA%29.jpg',
    topic:'Buying guide',
    title:'A better brief for quartz suppliers',
    intro:'Glass and ceramic buyers often ask for quartz without naming a form. A few details can narrow the enquiry to powder or lumps.',
    materials:['Quartz Powder','Quartz Lumps'],
    notes:[
      ['Name the physical form','Quartz powder is milled. Quartz lumps are coarse pieces. For powder, give the mesh size or particle distribution. For lumps, give the minimum and maximum dimensions in millimetres.'],
      ['Set the composition limits','Ask for the silica content and iron limit required by your specification. Include how those values should be reported. A grade name alone may leave room for different interpretations.'],
      ['Describe the delivery','Both products list jumbo packing. Include your required bag weight, total quantity, destination and delivery window. If you need a batch analysis, ask about its availability before ordering.']]
  }
];

  const find = name => {
    const product=products.find(p=>p.name===name);
    if(!product) throw new Error('Missing product in guide: '+name);
    return product;
  };
const photo=(src,alt='')=><img src={'/assets/'+src+'.webp'} alt={alt} loading="lazy"/>;
const notes=list=><div className="principles">{list.map(([title,copy],i)=><div key={title}><span>{num(i+1)}</span><div><h3>{title}</h3><p>{copy}</p></div></div>)}</div>;
const cover=(label,title,intro,image,cta=null)=><section className="story-cover">
  <img src={'/assets/'+image+'.webp'} alt="" fetchpriority="high"/>
  <div className="wrap">{eyebrow(label)}<h1>{title}</h1><p>{intro}</p>{cta}</div>
</section>;
  const metrics=<div className="metrics">{[[products.length,'Products'],[categories.length,'Material groups'],[industries.length,'Industries']].map(([n,t])=><div key={t}><strong>{num(n)}</strong><span>{t}</span></div>)}</div>;
  const valueItems=[
    ['Listen first','A glassmaker and a foundry can buy the same mineral for different reasons. We start with the intended use.'],
    ['Be specific','We distinguish product forms and grades, even when they share a trade name or HS code.'],
    ['Keep buyers informed','We ask about packing, paperwork and destination early, so the person receiving the goods has a say in the order.']
  ];
  const values=<section className="values" aria-labelledby="values-title">
    <div className="values-arch" aria-hidden="true"></div>
    <div className="values-track">
      <div className="wrap values-pin">
        <div className="values-intro">
          {eyebrow('Our values')}
          <h2 id="values-title">What matters<br />to us<span>.</span></h2>
          {link('/about/','About Strans Global','text-link')}
          <div className="values-rail" aria-hidden="true">{valueItems.map((_,i)=><span key={i} className={i?'':'active'}>{num(i+1)}</span>)}</div>
        </div>
        <div className="values-stage">
          {valueItems.map(([title,copy],i)=><article key={title} className={'values-beat'+(i?'':' active')}>
            <span>{num(i+1)}</span><h3>{title}</h3><p>{copy}</p>
          </article>)}
          <div className="values-line" aria-hidden="true"><i></i></div>
        </div>
      </div>
    </div>
  </section>;
  const quality=<section className="quality-strip"><div className="wrap tandem">
    <figure>{photo('labwork','A scientist examining a powder sample')}</figure>
    <div>{eyebrow('Quality & documentation')}<h2>What’s in a grade?</h2>
      <p>Two materials can share a name and still differ in particle size, purity or form. See which documents to request before comparing quotes.</p>
      {link('/quality/','Explore quality','button light')}
    </div></div></section>;
  const cards=<div className="editorials">{stories.map(s=><a key={s.slug} href={'/insights/'+s.slug+'/'}>
    <figure>{photo(s.cover,s.alt)}</figure>{eyebrow(s.topic)}<h3>{s.title}{icon('out')}</h3></a>)}</div>;
  const insights=<section id="insights" aria-labelledby="insights-title">
    <div className="wrap">
      <div className="shelf-head">
        <h2 id="insights-title">Material <em>insights.</em></h2>
        {link('/insights/','All insights','text-link')}
      </div>
      <div className="shelf">
        {stories.map(s=><a key={s.slug} className="volume" href={'/insights/'+s.slug+'/'}>
          <div className="binding">
            <div className="boards">
              <div className="cover-art">{photo(s.cover)}</div>
              <span className="stamp" aria-hidden="true"/>
              <div className="cover-title"><h3>{s.subject}</h3><span>{s.line} {icon('out')}</span></div>
            </div>
          </div>
        </a>)}
      </div>
    </div>
  </section>;
  const company=<section className="company-summary" id="company" aria-labelledby="company-title">
    <div className="wrap company-layout">
      <div className="company-copy">
        <h2 id="company-title">From sample<br />to <em>shipment.</em></h2>
        <p>Strans Global helps manufacturers and distributors source industrial chemicals and minerals. We work with you to match the grade to your process, then plan packing and delivery.</p>
        {link('/about/','About Strans Global','text-link')}
      </div>
      <figure className="world" aria-hidden="true">
        <img src="/assets/globe.webp" width="1200" height="1200" loading="lazy" alt="" />
        <canvas id="globe" />
      </figure>
      <div className="company-figures">
        {[[products.length,'Products','/products/'],[categories.length,'Material groups','#collections'],[industries.length,'Industries','/industries/']].map(([n,t,url])=>
          <a key={t} href={url}><strong>{n}</strong><span>{t}</span></a>)}
      </div>
    </div>
  </section>;
export const edition={company,quality,values,insights,metrics};

export function About(){
  return <>
<section className="wrap block about">
{eyebrow('About Strans Global')}<h1>From source <br />to shipment<span>.</span></h1>
<p>Strans Global helps manufacturers and distributors source industrial chemicals, minerals and specialty ingredients. We start with your application, then work through the grade, packing and delivery details.</p>
{edition.metrics}</section><img className="panorama" src="/assets/freight.webp" alt="Container ship at a port at sunset" />
<section className="wrap block">
{heading('How to source with us',link('/products/','Browse products','text-link'))}
<div className="steps"><div>{eyebrow('01')}<h3>Identify the material</h3><p>Look up a product by name or HS code, or start with the industry you supply.</p></div>
<div>{eyebrow('02')}<h3>Specify the grade</h3><p>Tell us the physical form, grade and specifications you need. You can request technical and safety data sheets separately.</p></div>
<div>{eyebrow('03')}<h3>Plan delivery</h3><p>Include the quantity, packaging and destination in your enquiry so the sales team can assess supply and freight options.</p></div></div></section>
{edition.quality}{edition.values}
<section className="wrap split block"><img src="/assets/warehouse.webp" alt="Illustration of drums and warehouse storage" loading="lazy" /><div>
{eyebrow('Buyer questions')}<h2>Before you order</h2>
<details><summary>Can I request a data sheet?</summary><p>Open a product page and select “Request data sheets”. Choose a technical data sheet, safety data sheet or both, then copy or download the draft.</p></details>
<details><summary>What if my packing size is different?</summary><p>Include the preferred bag, drum or bulk size in your quote request. Packing options depend on the product and destination.</p></details>
<details><summary>How do I send my enquiry?</summary><p>Copy or download your draft and share it with your Strans Global representative. This website does not send it automatically.</p></details>
</div></section>
  </>;
}

export function Quality(){
  return <>
      {cover('Quality & documentation','Know your grade.','A product name is a starting point. Match the specification, documents and packaging to your order.','lab',<button className="button light" data-enquiry="documents">Request data sheets {icon('out')}</button>)}
      <section className="wrap block tandem"><div>{eyebrow('Document guide')}<h2>Which document do you need?</h2></div>
      {notes([
        ['Technical data sheet','Use the TDS to compare properties such as appearance, particle size or concentration. Ask which values are typical and which form part of the agreed specification.'],
        ['Safety data sheet','Request the current SDS for the exact material and grade. Include the destination and any language requirements in the enquiry.'],
        ['Certificate of analysis','A COA records results for a particular batch. If you require one, include that request in the notes and ask about availability.']
      ])}</section>
      <section className="wrap block split proof">{photo('warehouse','Illustration of packed drums in storage')}<div>
      {eyebrow('Packing & records')}<h2>Before dispatch</h2>
      <p>State the pack type, net weight, markings and destination. For certification requests, name the standard, the product grade and whether you need the document for the product, supplier or production site.</p>
      {link('/enquiry/','Prepare an enquiry')}</div></section>
  </>;
}

export function Journal(){
  return <>
      <section className="wrap block journal">{eyebrow('Strans Global journal')}<h1>Material insights<span>.</span></h1>
      <p>Buying guides and grade comparisons for chemical and mineral buyers.</p>{cards}
      <p className="photo-note">Reference photos by {stories.map((s,i)=><span key={s.slug}>{i===2?' and ':i?', ':''}<a href={s.source}>{s.credit} ({s.subject})</a></span>)}. Calcite photo cropped under <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>.</p>
      </section>
  </>;
}

export function Article({story:s}){
  const next=stories[(stories.indexOf(s)+1)%stories.length];
  return <>
<article className="reading">
        <div className="wrap block"><a href="/insights/" className="back">{icon('arrow')} All insights</a>
        <div className="lead">{eyebrow(s.topic)}<h1>{s.title}</h1><p>{s.intro}</p></div>
        <figure className="story-image">
          <img src={'/assets/'+s.cover+'.webp'} alt={s.alt} className="article-photo" />
          <figcaption>{s.alt} · <a href={s.source}>{s.credit}</a> · {s.cover==='journal-calcite'?
            <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>:'Public domain'} · Reference photo, cropped for display</figcaption>
        </figure>
        <div className="tandem">
        <aside>{eyebrow('Compare products')}{s.materials.map(name=>link(productHref(find(name)),name,'compare'))}
        {link('/enquiry/','Prepare an enquiry','text-link')}</aside>
        <div>{s.notes.map(([t,p])=><section key={t}><h2>{t}</h2><p>{p}</p></section>)}</div></div>
        <div className="next">{eyebrow('Read next')}{link('/insights/'+next.slug+'/',next.title,'next-link')}</div></div></article>
  </>;
}

export function Careers(){
  return <>
      {cover('Careers','Behind every order.','Explore the work that connects a buyer’s specification to a shipment.','labwork')}
      <section className="wrap block tandem"><div>{eyebrow('Areas of work')}<h2>Where you could contribute</h2></div>
      {notes([
        ['Sourcing','Compare supplier offers, check product specifications and align quantities with the buyer’s request.'],
        ['Product documentation','Keep technical records clear and help match the right documents to each grade.'],
        ['Logistics','Coordinate packing instructions, delivery schedules and shipment records.']
      ])}</section>
      <section className="wrap block openings">{eyebrow('Opportunities')}<h2>Interested in joining us?</h2><p>No vacancies are listed here at present. Prepare a short introduction with your area of interest and relevant experience.</p>
      {link('/contact/?topic=careers#message','Prepare an introduction')}</section>
  </>;
}

export function Contact(){
  return <>
      <section className="wrap block tandem correspondence"><div>{eyebrow('Contact Strans Global')}<h1>Get in touch<span>.</span></h1>
      <p>Looking for a price or product documentation? Start with a material name and include the destination.</p>
      <div className="contact-links">{link('/enquiry/','Product & pricing enquiries','compare')}<button data-enquiry="documents" className="compare">Technical & safety data sheets {icon('out')}</button>{link('/careers/','Careers','compare')}</div>
      </div>
      <form id="message" className="letter enquiry-form">
        <h2>Write a message</h2>
        <p>Prepare a draft to share with your Strans Global representative. Nothing is sent automatically.</p>
        <label>Topic<select name="topic"><option value="general">General enquiry</option><option value="export">Export enquiry</option><option value="supply">Supplier introduction</option><option value="careers">Career interest</option></select></label>
        <label>Name<input name="sender" required autoComplete="name" /></label>
        <label>Reply email<input name="reply" type="email" required autoComplete="email" /></label>
        <label>Message<textarea name="body" required rows="4"></textarea></label>
        <div className="form-actions"><button className="button primary" value="copy">Copy draft</button><button className="button outline" value="download">Download draft</button></div>
        <output role="status"></output><textarea aria-label="Prepared message" rows="6" readOnly hidden></textarea>
      </form></section>
  </>;
}

export function Enquiry(){
  return <>
      <section className="wrap block tandem correspondence"><div>{eyebrow('Product enquiry')}<h1>What do you need<span>?</span></h1>
      <p>Tell us the product, grade and quantity. You can request documents separately by selecting a data sheet and deselecting the price quotation.</p>
      {link('/products/','Browse products','text-link')}</div>
      <div className="letter"><h2 id="enquiry-title">Prepare a quote request</h2>
      <p className="enquiry-help">Copy or download your request to share with your representative. Nothing is sent automatically.</p><EnquiryForm/></div></section>
  </>;
}
