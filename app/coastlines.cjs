// Convert Natural Earth land polygons from world-atlas 2.0.2 to longitude
// intervals at each latitude. Only the compact scan lines ship to browsers.
const fs=require('node:fs');
const path=require('node:path');
const atlas=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const {scale,translate}=atlas.transform;
const rows=Array.from({length:180},()=>[]);
const arcs=atlas.arcs.map(deltas=>{
  let x=0,y=0;
  return deltas.map(([dx,dy])=>[(x+=dx)*scale[0]+translate[0],(y+=dy)*scale[1]+translate[1]]);
});
for(const polygon of atlas.objects.land.geometries[0].arcs){
  for(const ring of polygon){
    for(const id of ring){
      const points=arcs[id<0?~id:id];
      for(let j=1;j<points.length;j++){
        const [x,y]=points[j-1],[u,v]=points[j];
        for(let k=Math.ceil(Math.min(y,v)+89.5);k<Math.max(y,v)+89.5;k++){
          rows[k].push(Math.round((x+(u-x)*(k-89.5-y)/(v-y))*10));
        }
      }
    }
  }
}
for(const row of rows){
  if(row.length%2)throw Error('Unpaired coastline crossing');
  row.sort((a,b)=>a-b);
}
fs.writeFileSync(path.join(__dirname,'../dist/assets/coastlines.json'),JSON.stringify(rows)+'\n');
