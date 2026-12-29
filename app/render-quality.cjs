// Generate the three stills with the same lighting and camera as the homepage.
const {chromium}=require('playwright-core');
const sharp=require('sharp');
const path=require('node:path');
process.chdir(path.join(__dirname,'../dist'));
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage();
    await page.route('http://localhost:4198/**',route=>{
      const url=new URL(route.request().url());
      return route.fulfill({path:'.'+(url.pathname==='/'?'/index.html':url.pathname)});
    });
    await page.goto('http://localhost:4198/');
    await page.evaluate(async()=>{
      const {reviewStudio}=await import('/assets/industry-studio.js');
      const logo=new Image();
      logo.src='/assets/primary.svg';
      await Promise.all([logo.decode(),document.fonts.ready]);
      const canvas=document.createElement('canvas');
      const studio=reviewStudio(canvas,logo);
      window.still=i=>{
        studio.draw(1380,i,0,0,0,0);
        return canvas.toDataURL().split(',')[1];
      };
    });
    for(const [index,name] of ['tds','sds','coa'].entries()){
      const data=await page.evaluate(i=>window.still(i),index);
      const out=await sharp(Buffer.from(data,'base64')).resize(1000).webp({quality:92}).toFile('assets/guide-'+name+'.webp');
      console.log(name,out.size);
    }
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
