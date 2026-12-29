import {mountTides} from './tides.js';
import {useEffect} from 'react';
import {products,categories,families,productHref} from '../../dist/assets/catalog-data.js';
import {Header,Footer} from './layout.jsx';
import {Product,Directory} from './products.jsx';
import {Home} from './home.jsx';
import {Quality,About,Contact,Careers,Enquiry,Journal,Article,stories} from './editorial.jsx';
import {Industries} from './industries.jsx';
import {sectors} from './sectors.js';
import {catUrl} from './shared.jsx';

export const routes=new Map();
function add(path,title,description,Page,props={}){
  if(routes.has(path))throw Error('Duplicate route '+path);
  routes.set(path,{path,title,description,Page,props});
}
add('/','Industrial Chemicals & Minerals Supplier','Browse industrial chemicals and minerals by grade, application or HS code. Compare bulk packing options and prepare a quote or data sheet request.',Home);
add('/about/','About us','Strans Global sources chemicals, minerals and specialty ingredients for manufacturers and distributors.',About);
add('/quality/','Quality & documentation','Compare material specifications and prepare requests for technical data sheets, safety data sheets and batch documentation.',Quality);
add('/careers/','Careers','Explore the work behind chemical sourcing, product documentation and logistics.',Careers);
add('/contact/','Contact us','Prepare a sales, supplier or careers enquiry for Strans Global.',Contact);
add('/enquiry/','Product enquiry','Prepare a quotation or product documentation request for Strans Global.',Enquiry);
add('/insights/','Material insights','Practical guides for comparing industrial chemicals, minerals, grades and bulk packing.',Journal);
for(const story of stories)add('/insights/'+story.slug+'/',story.title,story.intro,Article,{story});
add('/products/','Product catalog','Search by product, alternative name, industry or HS code.',Directory);
for(const category of categories){
  const title=category.name+(category.id==='minerals'?'':' chemicals');
  add(catUrl(category),title,category.intro,Directory,{category,items:products.filter(p=>p.category===category.id)});
}
for(const family of families)add('/products/'+family.slug+'/',family.name,'Compare available forms and select a grade to view packing and application details.',Directory,{family,items:products.filter(p=>p.family===family.name)});
for(const product of products)add(productHref(product),product.name,product.description,Product,{product});
add('/industries/','Industries we supply','Explore chemicals and minerals for '+sectors.length+' industries, from glass and ceramics to textiles and water treatment.',Industries);
for(const sector of sectors)add(sector.href,sector.title+' | Chemicals and raw materials',sector.description,Industries,{sector});

export function App({route}){
  const {path,Page,props,title,description}=route;
  useEffect(()=>{
    import(document.body.dataset.enquiryScript);
    if(path==='/')import(document.body.dataset.gallery);
    if(path==='/'||path==='/about/')import('/assets/values.js');
    if(path.startsWith('/products/')||props.sector)import(document.body.dataset.exhibit);
    return mountTides();
  },[path]);
  return <>
    <Header route={path}/>
    <main id="main"><Page title={title} description={description} {...props}/></main>
    <Footer route={path} product={props.product}/>
  </>;
}
