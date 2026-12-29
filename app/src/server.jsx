import {renderToString} from 'react-dom/server';
import {App,routes} from './app.jsx';
import {sectors} from './sectors.js';
import {imageUrl} from './shared.jsx';
import {products,productHref,catalogCsv} from '../../dist/assets/catalog-data.js';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function metadata(route){
  const {path:url,title,description,props:{product,sector}}=route;
  const context='https://schema.org';
  if(url==='/')return {
    '@context':context,'@graph':[
      {'@type':'Organization','@id':'/#company',name:'Strans Global',url:'/',logo:'/assets/primary.svg',description},
      {'@type':'WebSite',name:'Strans Global',url:'/',publisher:{'@id':'/#company'},inLanguage:'en'}
    ]};
  if(url.startsWith('/industries/')){
    const items=sector?sector.items.map(p=>[p.name,productHref(p)]):sectors.map(s=>[s.title,s.href]);
    return {'@context':context,'@type':'CollectionPage',name:title,description,url,mainEntity:{
      '@type':'ItemList',numberOfItems:items.length,itemListElement:items.map(([name,url],i)=>({'@type':'ListItem',position:i+1,name,url}))
    }};
  }
  if(product)return {'@context':context,'@type':'WebPage',name:title,description,url,about:{'@type':'Thing',name:product.name}};
}

function page(route,asset){
  const {path:url,title,description,props:{product,sector}}=route;
  const home=url==='/', industries=url.startsWith('/industries/');
  const sheets=['styles','products','edition'];
  if(home)sheets.push('home');
  if(industries||url.startsWith('/products/'))sheets.push('materials');
  if(industries)sheets.push('industries');
  const image=industries?(sector||sectors[0]).image:product?imageUrl(product):home?'/assets/quartz.webp':null;
  const data=metadata(route);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>@view-transition{navigation:auto}</style>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#faf7f3">
<title>${esc(title)} | Strans Global</title>
<meta property="og:type" content="website">
<meta property="og:site_name" content="Strans Global">
<meta property="og:title" content="${esc(title)} | Strans Global">
<meta property="og:description" content="${esc(description)}">
<link rel="icon" href="/assets/favicon.ico">
<link rel="preload" href="/assets/Playfair.ttf" as="font" type="font/ttf" crossorigin>
${image?'<link rel="preload" as="image" href="'+image+'">':''}
${sheets.map(file=>'<link rel="stylesheet" href="'+asset(file+'.css')+'">').join('\n')}
${data?'<script type="application/ld+json">'+JSON.stringify(data).replaceAll('<','\\u003c')+'</script>':''}
${home||industries?'<script defer src="/assets/lenis.min.js"></script>':''}
<script type="module" src="${asset('app.js')}"></script>
</head>
<body id="top" data-exhibit="${asset('exhibit.js')}" data-enquiry-script="${asset('enquiry.js')}" class="${home?'home':'inner'}"${home?' data-gallery="'+asset('gallery.js')+'" data-studio="'+asset('industry-studio.js')+'"':''}>
<div id="root">${renderToString(<App route={route}/>)}</div>
</body></html>
`;
}
export function publish(dist){
  // Version by file content so the HTML, React bundle and gallery agree after an update.
  const urls=new Map();
  function asset(file){
    if(!urls.has(file)){
      const bytes=fs.readFileSync(path.join(dist,'assets',file));
      const version=createHash('sha256').update(bytes).digest('hex').slice(0,12);
      urls.set(file,'/assets/'+file+'?v='+version);
    }
    return urls.get(file);
  }
  const files=Array.from(routes,([url,route])=>[path.join(dist,url),page(route,asset)]);
  for(const [dir,html] of files){
    fs.mkdirSync(dir,{recursive:true});
    fs.writeFileSync(path.join(dir,'index.html'),html);
  }
  fs.writeFileSync(path.join(dist,'catalog.csv'),catalogCsv(products));
  console.log('Pre-rendered '+files.length+' React routes, including '+sectors.length+' industries and '+products.length+' products.');
}
