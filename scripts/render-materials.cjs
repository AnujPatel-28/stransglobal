// Run from the project root with playwright-core, Chromium and sharp available.
const appRequire=require('node:module').createRequire(require('node:path').resolve(__dirname,'../app/package.json'));
const { chromium }=appRequire('playwright-core');
const sharp=appRequire('sharp');
const fs=require('node:fs');
const {products,productHref}=require('../dist/assets/catalog-data');
(async()=>{
  const browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader'],executablePath:process.env.CHROMIUM_PATH||undefined});
  try{
    const page=await browser.newPage();
    const origin='http://localhost:4198';
    await page.route('**/*',route=>{
      const {pathname}=new URL(route.request().url());
      if(pathname==='/')return route.fulfill({contentType:'text/html',body:'<canvas style="width:900px;height:900px"></canvas>'});
      if(!['/studio.js','/studies.js'].includes(pathname))return route.abort();
      return route.fulfill({path:'dist/assets'+pathname,contentType:'text/javascript'});
    });
    await page.goto(origin);
    await page.evaluate(async()=>{
      const {createRenderer}=await import('/studio.js');
      const {study}=await import('/studies.js');
      const canvas=document.querySelector('canvas');
      const render=createRenderer(canvas);
      if(!render)throw Error('WebGL required for still generation');
      window.snapshot=slug=>{
        render(study(slug),0,0);
        return canvas.toDataURL('image/png').split(',')[1];
      };
    });
    const dir='dist/assets/materials';
    fs.mkdirSync(dir,{recursive:true});
    for (const p of products) {
      const slug=productHref(p).split('/')[2];
      if(process.argv.length>2&&!process.argv.slice(2).includes(slug))continue;
      const png=Buffer.from(await page.evaluate(slug=>window.snapshot(slug),slug),'base64');
      await sharp(png).resize(760,760).webp({quality:89,alphaQuality:94}).toFile(dir+'/'+slug+'.webp');
    }
    console.log(fs.readdirSync(dir).length+' material renders');
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
