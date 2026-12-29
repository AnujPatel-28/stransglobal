const {chromium}=require('playwright-core');
const {buildSync}=require('esbuild');
const sharp=require('sharp');
const fs=require('node:fs');
process.chdir(__dirname);
const bundle=buildSync({stdin:{contents:"export {studio} from './src/sculptures.js'; export {sectors} from './src/sectors.js'",resolveDir:__dirname},bundle:true,write:false,format:'iife',globalName:'art'}).outputFiles[0].text;
(async()=>{
  const browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader'],executablePath:process.env.CHROMIUM_PATH||undefined});
  try{
    const page=await browser.newPage();
    page.on('console',m=>{if(m.type()==='error')console.log(m.text())});
    await page.setContent('<canvas></canvas>');
    await page.addScriptTag({content:bundle});
    const slugs=await page.evaluate(()=>{
      window.canvas=document.querySelector('canvas');
      window.view=art.studio(canvas);
      return art.sectors.map(s=>s.slug);
    });
    const dir='../dist/assets/industries/';
    fs.mkdirSync(dir,{recursive:true});
    for(const slug of slugs){
      if(process.argv.length>2&&!process.argv.slice(2).includes(slug))continue;
      const data=await page.evaluate(slug=>{
        view.draw(art.sectors.find(s=>s.slug===slug),1100);
        return canvas.toDataURL().split(',')[1];
      },slug);
      await sharp(Buffer.from(data,'base64')).resize(900).webp({quality:91}).toFile(dir+slug+'.webp');
      console.log(slug);
    }
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
