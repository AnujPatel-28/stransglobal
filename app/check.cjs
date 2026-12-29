const {chromium}=require('playwright-core');
process.chdir(require('node:path').join(__dirname,'..'));
const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--enable-unsafe-swiftshader']})
try {
const page=await browser.newPage()
page.setDefaultTimeout(8000)
await page.route("http://127.0.0.1:4173/**",route=>{
 const path=new URL(route.request().url()).pathname;
 return route.fulfill({path:'dist'+path+(path.endsWith('/')?'index.html':'')});
});
page.on('console',m=>{if(!m.text().includes('GPU stall'))console.log(m.text().slice(0,400))});const errors=[];
page.on('pageerror',e=>errors.push(page.url()+' '+e.message))
page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
async function open(path='/',width=1440,height=900){
await page.setViewportSize({width,height});await page.goto('http://127.0.0.1:4173'+path);await page.evaluate(()=>document.fonts.ready);await page.waitForFunction(()=>document.querySelector('#year')?.textContent)
}
const get=s=>page.locator(s);
const check=async()=>assert(await page.evaluate(()=>innerWidth>=document.documentElement.scrollWidth),page.url());
page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,200))});
await open('/industries/',1440,920);
await page.waitForFunction(()=>document.querySelector('.process-photo .shown')?.naturalWidth>0);
await get('button[aria-label="Next industry"]').click();
assert.equal(await get('.sector-pager a').innerText(),'Agriculture');
await get('.sector-pager button').last().press('ArrowLeft');
await get('.process-photo img.shown[src="/assets/processes/glass.webp"]').waitFor();
await get('.sector-jump').click();
await page.waitForFunction(()=>scrollY>450);
await page.waitForFunction(()=>Math.abs(document.getElementById('all-industries').getBoundingClientRect().top)<2);
// Preview the photograph without covering the title or changing the row height.
const row=get('.sector-index a').first();
const rowHeight=(await row.boundingBox()).height;
const previewOpen=()=>page.waitForFunction(()=>{
 const preview=document.querySelector('.sector-index a .sector-preview');
 const title=preview.parentElement.querySelector('span');
 return title.getBoundingClientRect().left>=preview.getBoundingClientRect().right;
});
await row.hover();
await previewOpen();
assert.equal((await row.boundingBox()).height,rowHeight);
await page.mouse.move(4,4);
await get('.sector-tools input').focus();
await page.waitForFunction(()=>document.querySelector('.sector-index a span').getBoundingClientRect().left<document.querySelector('.sector-preview').getBoundingClientRect().right);
await page.keyboard.press('Tab');
assert(await row.evaluate(el=>el===document.activeElement));
await previewOpen();
await get('.sector-tools input').fill('quartz');
assert.equal(await get('.sector-index a:visible').count(),2);
await get('.sector-tools input').fill('missingitem');
assert.equal(await get('.sector-index a:visible').count(),0);
await get('#all-industries button').click();
assert.equal(await get('.sector-index a:visible').count(),23);
await get('.sector-index a[href="/industries/glass/"]').click();
await page.waitForURL('**/industries/glass/');
await page.waitForFunction(()=>document.querySelector('.process-photo .shown')?.naturalWidth>0);
await get('.sector-jump').click();await page.waitForFunction(()=>scrollY>430)
await get('#query').fill('quartz');assert.equal(await get('#rows a:visible').count(),2);
await get('#rows a:visible').first().click();await page.waitForURL('**/products/quartz-lumps/');
const sample=get('.model-view .object');
await sample.click();
assert.equal(await sample.getAttribute('aria-pressed'),'true');
await page.keyboard.press('Escape');
assert.equal(await sample.getAttribute('aria-pressed'),'false');
await get('[data-enquiry=photo]').click();
assert.equal(await get('#enquiry-product').inputValue(),'Quartz Lumps');
assert.match(await get('#enquiry-form [name=notes]').inputValue(),/photo/);
await page.keyboard.press('Escape');
await get('.product-intro .primary').click();
assert.equal(await get('#enquiry-form [name=notes]').inputValue(),'');
assert.equal(await get('#enquiry-product').inputValue(),'Quartz Lumps');
await page.keyboard.press('Escape');
await page.emulateMedia({reducedMotion:'reduce'});
await open('/industries/',360,740);
await get('#menu').click();
await get('#show-products').click();
assert(await get('#product-menu').isVisible());
await page.keyboard.press('Escape');
assert(!(await get('#product-menu').isVisible()));
await page.keyboard.press('Escape');
await get('#show-search').click();
await get('#quick').fill('28365000');
assert.equal(await get('#suggestions a').count(),3);
await page.keyboard.press('Escape');
const urls=await get('.sector-index a').evaluateAll(as=>as.map(a=>a.pathname));
for(const url of urls){
 await open(url,320,720);await check();
 assert.equal(await get('.sector-hero canvas,.industry-object').count(),0);
 await page.waitForFunction(()=>document.querySelector('.process-photo img')?.naturalWidth>0);
 assert.equal(await get('.process-photo img').getAttribute('src'),'/assets/processes/'+url.split('/')[2]+'.webp');
 await page.setViewportSize({width:825,height:780}); await check();
}
console.log('Verified all 23 industry routes, search, transitions, navigation, reduced motion and mobile widths.');
for(const url of ['/quality/','/insights/','/insights/gcc-vs-pcc/','/about/','/careers/','/contact/?topic=careers','/enquiry/?product=Quartz&request=documents','/']){
 await open(url,1280,820);await check();await page.waitForTimeout(200);
 if(url.startsWith('/contact/'))assert.equal(await get('#message select').inputValue(),'careers');
 if(url.startsWith('/enquiry/')){assert.equal(await get('#enquiry-product').inputValue(),'Quartz');assert.equal(await get('[name=documents]:checked').count(),2)}
}
assert.equal(await get('.hero h1').innerText(),'The right grade\nfor your process.');
assert.equal(await get('.hero .caption').getAttribute('href'),'/products/minerals/');
await get('[aria-label="Next material"]').click();
assert.equal(await get('.hero .caption').getAttribute('href'),'/products/inorganic/');
await get('[aria-label="Next material"]').press('ArrowRight');
assert.equal(await get('.hero .caption').getAttribute('href'),'/products/organic/');
await get('[aria-label="Previous material"]').click();
assert.equal(await get('.hero .caption').getAttribute('href'),'/products/inorganic/');
await get('.scroll').click();
await get('.home.paused').waitFor();
for(const id of ['minerals','inorganic','organic','specialty']){
 await get('#range-'+id).evaluate(el=>el.scrollIntoView({behavior:'instant'}));
 await get('.still.active[src="/assets/range/'+id+'.webp"]').waitFor();
 assert.equal(await get('.still.active').evaluate(el=>getComputedStyle(el).opacity),'1');
}
await get('#company').evaluate(el=>el.scrollIntoView({behavior:'instant'}));
await get('.world img').waitFor();
assert.equal(await get('#globe').isVisible(),false);
assert.deepEqual(await get('.company-figures a').evaluateAll(links=>links.map(el=>el.getAttribute('href'))),['/products/','#collections','/industries/']);
await page.emulateMedia({reducedMotion:'no-preference'});
await get('.world.painted canvas').waitFor();
assert.equal(await get('.world img').isVisible(),false);
await get('.company-figures a[href="#collections"]').click();
await page.waitForFunction(()=>Math.abs(document.querySelector('#collections').getBoundingClientRect().top)<3);
await get('.visual.rendered').waitFor();
await get('.skip-range').click();
await page.waitForFunction(()=>location.hash==='#applications' && Math.abs(document.querySelector('#applications').getBoundingClientRect().top)<3);
const photo=get('.industry-scene img.current');
await page.waitForFunction(()=>document.querySelector('.industry-scene img.current')?.naturalWidth>0);
assert.equal(await get('.industry-scene').getAttribute('href'),'/industries/glass/');
await get('.forward-turn').click();
assert.equal(await get('.industry-scene').getAttribute('href'),'/industries/paint/');
await get('.forward-turn').press('ArrowLeft');
assert.equal(await get('.industry-scene').getAttribute('href'),'/industries/glass/');
await get('.sector-list [data-slug="ceramic"]').hover();
assert.equal(await get('.industry-scene').getAttribute('href'),'/industries/ceramic/');
await get('.sector-list [data-slug="glass"]').focus();
await page.emulateMedia({reducedMotion:'reduce'});
assert.equal(await get('.lineup canvas').count(),0);
await page.setViewportSize({width:320,height:680});
await get('#applications').evaluate(el=>el.scrollIntoView({behavior:'instant'}));
const links=new Set();
for(let i=0;i<8;i++){
  await get('.back-turn').click();
  const href=await get('.industry-scene').getAttribute('href');
  assert.equal(href,await get('.sector-list .featured').getAttribute('href'));
  assert.equal(await photo.getAttribute('src'),'/assets/processes/'+href.split('/')[2]+'.webp');
  links.add(href);
}
assert.equal(links.size,8);
await check();
const touch=await page.context().newCDPSession(page);
const bounds=await get('.lineup').boundingBox();
for(const x of [218,198,150,90]){
  await touch.send('Input.dispatchTouchEvent',{type:x===218?'touchStart':'touchMove',touchPoints:[{x,y:bounds.y+bounds.height*.5}]});
}
await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
await get('.featured[data-slug="paint"]').waitFor();
await touch.detach();
await get('#quality').evaluate(el=>el.scrollIntoView({behavior:'instant'}));
await check();
for(const [i,code] of ['TDS','SDS','COA'].entries()){
  if(i)await get('.paperwork summary').nth(i).press('Enter');
  const request=get('.quality-actions [data-document="'+code+'"]');
  await request.waitFor();
  assert.equal(await get('.paperwork details[open]').count(),1);
  assert.equal(await get('.inspection img').getAttribute('src'),'/assets/guide-'+code.toLowerCase()+'.webp');
  await request.click();
  assert.equal(await get('#enquiry-dialog [name="documents"]:checked').count(),1);
  assert.equal(await get('#enquiry-dialog [name="documents"]:checked').inputValue(),code);
  assert.equal(await get('#enquiry-dialog [name="pricing"]').isChecked(),false);
  await page.keyboard.press('Escape');
}
await get('#shipment').evaluate(el=>el.scrollIntoView({behavior:'instant'}));
assert.equal(await get('.shipment-world canvas').isVisible(),false);
assert.equal(await get('.tide canvas').isVisible(),false);
await get('#shipment .button').click();
await get('#enquiry-dialog[open]').waitFor();
assert.equal(await get('#enquiry-product').inputValue(),'');
assert(await get('#enquiry-dialog [name="pricing"]').isChecked());
await page.keyboard.press('Escape');
await get('#insights').evaluate(el=>el.scrollIntoView({behavior:'instant'}));
assert.deepEqual(await get('.volume').evaluateAll(links=>links.map(a=>a.pathname)),[
  '/insights/gcc-vs-pcc/', '/insights/dense-vs-light-soda-ash/', '/insights/sourcing-quartz/'
]);
await get('.volume').last().focus();
await page.waitForFunction(()=>document.querySelector('.shelf').scrollLeft>0);
await page.waitForFunction(()=>Array.from(document.querySelectorAll('.volume img')).every(photo=>photo.naturalWidth>0));
await check();
await get('#questions').evaluate(el=>el.scrollIntoView({behavior:'instant'}));
await get('#questions summary').nth(1).press('Enter');
assert.equal(await get('#questions details[open]').count(),2);
await get('#footer').evaluate(el=>el.scrollIntoView({behavior:'instant'}));
await get('#fast-name').fill('Soda Ash Light');
await get('#fast button').click();
assert.equal(await get('#enquiry-product').inputValue(),'Soda Ash Light');
await page.keyboard.press('Escape');
await get('.copyright a').click();
await page.waitForFunction(()=>scrollY<2);
console.log('Verified shipment, expanded buyer questions, footer quote and back to top.');
await check();
await page.setViewportSize({width:1366,height:768});
await get('#quality').evaluate(el=>el.scrollIntoView({behavior:'instant'}));
await page.emulateMedia({reducedMotion:'no-preference'});
await get('.inspection.live canvas').waitFor({timeout:18000});
await get('.quality-actions a').click();
await page.waitForURL('**/quality/');
console.log('Verified editorial routes, forms, homepage hero, both galleries and document requests.');

console.log('Errors',errors);assert.equal(errors.length,0)
}finally{await browser.close()}
})()
