import coasts from './coastlines.json';

// Orthographic globe. Each grain is a point in 3D, with a small lit sprite
// chosen by the surface normal. Only the visible hemisphere is painted.
const {PI,sin,cos,sqrt,max,min}=Math;
const rad=PI/180;
const clamp=x=>max(0,min(x,1));
function point(lon,lat){
  const a=lon*rad,b=lat*rad;
  return [sin(a)*cos(b),sin(b),cos(a)*cos(b)];
}
function continents(){
  const grains=[];
  coasts.forEach((row,i)=>{
    const lat=i-89.5;
    const step=1.1/cos(lat*rad);
    for(let k=0;k<row.length;k+=2){
      const offset=i%2?.5:0;
      for(let j=Math.ceil(row[k]/(10*step)-offset);(j+offset)*step<row[k+1]/10;j++){
        const seed=sin(i*41.37+j*85.118)*1473;
        const noise=seed-Math.floor(seed)-.5;
        grains.push([...point((j+offset+noise*.19)*step,lat+sin(seed)*.087),noise]);
      }
    }
  });
  return grains;
}
function palette(){
  const sheet=document.createElement('canvas');
  sheet.width=32*18;sheet.height=18;
  const brush=sheet.getContext('2d');
  for(let i=0;i<32;i++){
    const x=i*18+9;
    const hue=brush.createRadialGradient(x-3,5,0,x,9,8.5);
    const t=i/31;
    const color=(a,b)=>'rgb('+a.map((v,j)=>Math.round(v+(b[j]-v)*t)).join(',')+')';
    hue.addColorStop(0,color([164,105,116],[255,232,186]));
    hue.addColorStop(.24,color([93,51,73],[235,151,92]));
    hue.addColorStop(.56,color([58,29,53],[183,77,40]));
    hue.addColorStop(1,color([42,16,40],[116,43,24]));
    brush.fillStyle=hue;
    brush.beginPath();brush.arc(x,9,8.5,0,2*PI);brush.fill();
  }
  return sheet;
}
// Decorative arcs, with no labels or claims about service locations.
function arc(a,b,height,bend){
  const axis=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  return Array.from({length:91},(_,i)=>{
    const t=i/90;
    const p=a.map((v,k)=>v+(b[k]-v)*t+axis[k]*bend*sin(PI*t));
    const scale=(1+height*sin(PI*t))/Math.hypot(...p);
    return p.map(v=>v*scale);
  });
}
function makeLines(){
  const grid=[];
  for(let i=0;i<180;i+=20)
    grid.push(Array.from({length:181},(_,j)=>point(i,j*2-90)));
  for(let i=-80;i<=80;i+=20)
    grid.push(Array.from({length:181},(_,j)=>point(j*2,i)));
  const start=point(72,22);
  const paths=[[-4,49,.31,-.19],[25,-29,.24,.16],[109,-7,.24,-.2],[142,38,.29,.27]].map(([x,y,h,b])=>arc(start,point(x,y),h,b));
  return {grid,paths};
}

export function createGlobe(canvas,update){
  const ctx=canvas.getContext('2d');
  if(!ctx)return ()=>{};
  const grains=continents(),sheet=palette();
  const {grid,paths}=makeLines();
  let longitude=0,latitude=0,drag;
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||canvas.closest('.paused'))return;
    drag={x:e.clientX,y:e.clientY,longitude,latitude,id:e.pointerId};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    longitude=drag.longitude-(e.clientX-drag.x)*160/canvas.clientWidth;
    latitude=max(-52,min(52,drag.latitude+(e.clientY-drag.y)*110/canvas.clientWidth));
    update();
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null});
  function circle(x,y,r,fill){
    ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fillStyle=fill;ctx.fill();
  }
  return function paint(progress,width){
    const size=min(1560,Math.round(width*max(1.5,min(2,devicePixelRatio))));
    if(!size)return;
    if(canvas.width!==size)canvas.width=canvas.height=size;
    const radius=size*.394;
    ctx.setTransform(radius,0,0,radius,size/2,size/2);
    ctx.clearRect(-1.3,-1.3,2.6,2.6);
    ctx.rotate(-.14);
    const angle=(62+longitude+110*(progress-.5))*rad;
    const tilt=(20+latitude+14*(progress-.5))*rad;
    const ca=cos(angle),sa=sin(angle),ct=cos(tilt),st=sin(tilt);
    function project([x,y,z]){
      const forward=z*ca+x*sa;
      return [x*ca-z*sa,forward*st-y*ct,forward*ct+y*st];
    }
    function line(points,back=false){
      let pen=false,prev;
      ctx.beginPath();
      for(const p of points){
        const [x,y,z]=project(p);
        if((z<0)!==back){
          if(pen && back)ctx.lineTo(x,y);
          prev=[x,y];
          pen=false;
          continue;
        }
        if(!pen && back && prev){ctx.moveTo(...prev);pen=true;}
        if(!pen)ctx.moveTo(x,y);
        else ctx.lineTo(x,y);
        pen=true;
      }
      ctx.stroke();
    }
    function bead(p,r){
      const [x,y,z]=project(p);
      if(z<0&&x*x+y*y<1)return;
      circle(x,y,r*1.65,'rgba(178,79,34,.13)');
      circle(x,y,r*1.16,'#fff5da');
      circle(x,y,r,'#a64224');
      circle(x-r*.24,y-r*.32,r*.42,'#ffdc97');
    }
    ctx.lineWidth=1.15/radius;
    ctx.strokeStyle='rgba(160,68,32,.52)';
    for(const path of paths)line(path,true);
    const sphere=ctx.createRadialGradient(-.41,-.56,.07,0,0,1);
    for(const [p,c] of [[0,'#fffef9'],[.53,'#f6eee3'],[.8,'#ebddd1'],[.95,'#dac7c0'],[1,'#f6e7da']])sphere.addColorStop(p,c);
    circle(0,0,1,sphere);
    ctx.lineWidth=.7/radius;
    ctx.strokeStyle='rgba(124,71,54,.19)';
    for(const path of grid)line(path);
    for(let i=0;i<grains.length;i++){
      const g=grains[i];
      const forward=g[2]*ca+g[0]*sa;
      const z=forward*ct+g[1]*st;
      if(z<=0)continue;
      const x=g[0]*ca-g[2]*sa,y=forward*st-g[1]*ct;
      const light=clamp(.33+.32*z-.42*x-.46*y+g[3]*.32);
      const d=.018*(.35+.65*sqrt(z))*(1+g[3]*.28);
      ctx.drawImage(sheet,Math.round(light*31)*18,0,18,18,x-d/2,y-d/2,d,d);
    }
    for(const path of paths){
      ctx.lineWidth=.012;
      ctx.strokeStyle='rgba(255,241,218,.66)';
      line(path);
      ctx.lineWidth=.0048;
      ctx.strokeStyle='#a34725';
      ctx.stroke();
      bead(path[90],.016);
      bead(path[Math.round(90*clamp((progress-.13)*1.34))],.013);
    }
    bead(paths[0][0],.024);
    canvas.parentElement.classList.add('painted');
  };
}
