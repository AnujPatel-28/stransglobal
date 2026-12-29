// Capture the neutral pose so the same art is available without animation.
const {chromium}=require('playwright-core');
const sharp=require('sharp');
const esbuild=require('esbuild');
process.chdir(__dirname);
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined});
  try{
    const page=await browser.newPage();
    const bundle=esbuild.buildSync({absWorkingDir:__dirname,entryPoints:['../dist/assets/globe.js'],bundle:true,write:false,format:'iife',globalName:'world'});
    await page.setContent('<canvas></canvas>');
    await page.addScriptTag({content:bundle.outputFiles[0].text});
    const data=await page.evaluate(()=>{
      const canvas=document.querySelector('canvas');
      world.createGlobe(canvas,()=>{})(.5,1500);
      return canvas.toDataURL().split(',')[1];
    });
    await sharp(Buffer.from(data,'base64')).resize(1200).webp({quality:91}).toFile('../dist/assets/globe.webp');
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
