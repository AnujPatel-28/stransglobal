'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {products,categories,industries,families,productHref,catalogCsv,slugify} = require('../dist/assets/catalog-data');
const dist = path.join(__dirname,'../dist');
const files = fs.readdirSync(dist,{recursive:true}).filter(file=>file.endsWith('.html'));
const names = new Set(products.map(p=>p.name.toLowerCase()));
assert.equal(names.size, products.length);
const screened = products.filter(p=>p.dg);
assert.equal(screened.length,38);
assert.deepEqual(screened.filter(p=>p.dg==='Conditional').map(p=>p.name), ['Aluminium Sulphate','Ferrous Sulphate','Zinc Oxide']);
for (const p of screened) {
  assert.match(p.hs,/^\d{8}$/);
  assert(p.packing && p.industries.length);
}
assert.equal(fs.readFileSync(path.join(dist,'catalog.csv'),'utf8'),catalogCsv(products));
assert.equal(files.length,12+categories.length+industries.length+products.length+families.length);
const catalog=fs.readFileSync(path.join(dist,'products/index.html'),'utf8');
const {samples}=require('../app/src/photos.js');
assert.deepEqual(Object.keys(samples).sort(),products.map(p=>p.name).sort());
const renders=new Set();
for(const p of products) {
  const image='/assets/samples/'+samples[p.name]+'.webp';
  const bytes=fs.readFileSync(path.join(dist,image));
  assert.equal(bytes.toString('ascii',8,12),'WEBP',image);
  renders.add(bytes.toString('base64'));
  assert(catalog.includes('src="'+image+'"'),image);
  const file=path.join(dist, productHref(p),'index.html');
  const detail=fs.readFileSync(file,'utf8');
  assert(detail.includes('data-enquiry="photo"') && detail.includes('AI-generated example'));
  assert(detail.includes(p.name.replaceAll('&','&amp;')),p.name);
  assert(detail.split('class="model-view">')[1].split('</figure>')[0].includes('src="'+image+'"'),p.name);
}
assert.equal(renders.size,new Set(Object.values(samples)).size,'Each sample should have a distinct file');
assert(!catalog.includes('/assets/materials/'));
assert(catalog.includes('AI-generated examples'));
const sectors=fs.readFileSync(path.join(dist,'industries/index.html'),'utf8');
const scenes=new Set();
for(const industry of industries) {
  const slug=slugify(industry);
  const url='/industries/'+slug+'/';
  const image='/assets/processes/'+slug+'.webp';
  const thumb='/assets/processes/thumb/'+slug+'.webp';
  assert(fs.statSync(path.join(dist,thumb)).size>0);
  const detail=fs.readFileSync(path.join(dist,url,'index.html'),'utf8');
  assert(sectors.includes('href="'+url+'"')&&sectors.includes('src="'+thumb+'"'),url);
  assert(detail.includes('src="'+image+'"'),url);
  assert(!detail.includes('/assets/industries/')&&!detail.includes('industry-object'),url);
  assert(detail.includes('src="/assets/processes/thumb/'),url);
  const schema=JSON.parse(detail.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const expected=products.filter(p=>p.industries.includes(industry)).map(productHref);
  assert.deepEqual(schema.mainEntity.itemListElement.map(item=>item.url),expected,url);
  assert.deepEqual(Array.from(detail.matchAll(/class="row material" href="([^"]+)"/g),m=>m[1]),expected,url);
  scenes.add(fs.readFileSync(path.join(dist,image),'base64'));
}
assert.equal(scenes.size,industries.length,'Every industry needs distinct artwork');
console.log('Verified '+industries.length+' unique industry photos, product mappings and structured lists.');
for (const file of files) {
  const html = fs.readFileSync(path.join(dist,file),'utf8');
  assert(html.includes('id="root"') && /src="\/assets\/app\.js\?v=[a-f0-9]{12}"/.test(html),file);
  assert(!html.includes('&lt;p className'),file);
  assert.equal(html.match(/<h1[ >]/g)?.length, 1, file);
  assert.equal((html.match(/id="enquiry-form"/g)||[]).length,1,file);
  assert(!/<a [^>]*>Home<\/a>/.test(html),file);
  assert(!/undefined|JadeScan|\[Office address\]/i.test(html),file);
  for(const [,href] of html.matchAll(/(?:href|src|action)="([^"]+)"/g)){
    if(href.startsWith('#')) assert(html.includes('id="'+href.slice(1)+'"'),file+' → '+href);
    if(!href.startsWith('/')) continue;
    const {pathname,hash}=new URL(href,'https://local.test');
    const target=path.join(dist,pathname,pathname.endsWith('/')?'index.html':'');
    if(hash) assert(fs.readFileSync(target,'utf8').includes('id="'+hash.slice(1)+'"'),file+' → '+href);
    assert(fs.existsSync(target),file+' → '+href);
  }
}
console.log('Verified '+files.length+' routes, product records, internal links and catalog export.');

const home = fs.readFileSync(path.join(dist,'index.html'),'utf8');
assert(!/<nav id="nav"[^>]*>[\s\S]*?>Home<\/a>/.test(home));
assert.match(home,/data-gallery="\/assets\/gallery\.js\?v=[a-f0-9]{12}"/);
assert.match(home,/href="\/assets\/home\.css\?v=[a-f0-9]{12}"/);
assert(!/pause-model|class="indexes"|MATERIAL 01/i.test(home));
assert.match(home,/data-studio="\/assets\/industry-studio\.js\?v=[a-f0-9]{12}"/);
const processImages=Array.from(home.matchAll(/src="(\/assets\/processes\/([a-z-]+)\.webp)"/g));
assert.equal(processImages.length,8);
assert.equal(new Set(processImages.map(m=>m[1])).size,8);
for(const [,file,slug] of processImages){
  assert(home.includes('href="/industries/'+slug+'/"'));
  assert.equal(fs.readFileSync(path.join(dist,file)).toString('ascii',8,12),'WEBP');
}
assert(!home.includes('/assets/industries/'));
assert.equal(home.match(/class="chapter"/g)?.length,categories.length);
for (const {id} of categories) {
  const artwork='/assets/range/'+id+'.webp';
  assert(home.includes('id="range-'+id+'"') && home.includes('src="'+artwork+'"'));
  assert(fs.statSync(path.join(dist,artwork)).size>0);
}
assert.equal(home.match(/<details name="document-guide"/g)?.length,3);
assert.equal(home.match(/<details(?=[ >])(?! name="document-guide")/g)?.length,4);
assert.match(home,/data-enquiry-script="\/assets\/enquiry\.js\?v=[a-f0-9]{12}"/);
for(const type of ['tds','sds','coa']){
  assert(fs.statSync(path.join(dist,'assets','guide-'+type+'.webp')).size>0);
}
const data = JSON.parse(home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
assert(data['@graph'].some(entry=>entry['@type']==='Organization' && entry.name==='Strans Global'));
assert(home.includes('href="/products/triazine-based-h2s-scavenger/"'));
console.log('Verified homepage content, navigation and structured data.');
