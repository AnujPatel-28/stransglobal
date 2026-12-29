const esbuild=require('esbuild');
const path=require('node:path');
const dist=path.resolve(__dirname,'../dist');
const opts={
  absWorkingDir:__dirname, bundle:true, jsx:'automatic', external:['/assets/*'],
  define:{'process.env.NODE_ENV':'"production"'}
};
const server=path.resolve(__dirname,'node_modules/.cache/render.cjs');
esbuild.buildSync({...opts,entryPoints:['src/server.jsx'],platform:'node',outfile:server,packages:'external'});
esbuild.buildSync({...opts,entryPoints:{app:'src/client.jsx',gallery:'../dist/assets/home.js','industry-studio':'src/sculptures.js'},
  platform:'browser',target:'es2020',format:'esm',minify:true,outdir:path.join(dist,'assets')});
require(server).publish(dist);
