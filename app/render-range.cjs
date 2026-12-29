// Generate motion-free versions of the four category sculptures.
const {chromium}=require('playwright-core');
const {categories}=require('../dist/assets/catalog-data');
const sharp=require('sharp');
const fs=require('node:fs');
process.chdir(__dirname);
(async()=>{
  const browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader'],executablePath:process.env.CHROMIUM_PATH||undefined});
  try{
    const page=await browser.newPage();
    await page.route('**/*',route=>route.request().url().endsWith('/studio.js')
      ?route.fulfill({path:'../dist/assets/studio.js',contentType:'text/javascript'})
      :route.fulfill({contentType:'text/html',body:'<canvas style="width:1100px"></canvas>'}));
    await page.goto('http://localhost:4198/');
    await page.evaluate(async()=>{
      const {createRenderer}=await import('/studio.js');
      const canvas=document.querySelector('canvas');
      const paint=createRenderer(canvas);
      window.render=index=>{
        paint({from:index,position:index,mix:0,arrival:1});
        return canvas.toDataURL().split(',')[1];
      };
    });
    const dir='../dist/assets/range/';
    fs.mkdirSync(dir,{recursive:true});
    for(const [index,c] of categories.entries()){
      const data=await page.evaluate(i=>window.render(i),index);
      const out=await sharp(Buffer.from(data,'base64')).resize(900).webp({quality:91}).toFile(dir+c.id+'.webp');
      console.log(c.id,out.size);
    }
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
