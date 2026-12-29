// Procedural display models. Each vertex has a position, a surface normal and a tone.
const { sin, cos, PI } = Math;
const sub = (a,b) => a.map((v,i)=>v-b[i]);
const cross = ([x,y,z],[u,v,w]) => [y*w-z*v,z*u-x*w,x*v-y*u];
const unit = a => a.map(v=>v/(Math.hypot(...a)||1));
function turn([x,y,z], [a,b,c]){
  [y,z]=[y*cos(a)-z*sin(a),z*cos(a)+y*sin(a)];
  [x,z]=[x*cos(b)+z*sin(b),z*cos(b)-x*sin(b)];
  return [x*cos(c)-y*sin(c), x*sin(c)+y*cos(c),z];
}
function model(type) {
  const vertices=[];
  const vertex=(p,n,t)=>vertices.push(...p,...n,t);
  function triangle(a,b,c,t) {
    const normal=unit(cross(sub(b,a),sub(c,a)));
    for(const p of [a,b,c]) vertex(p,normal,t);
  }

  // Closed rings form a bevel around each cut edge.
  function prism(origin,r,h,rotation,tone=0,cube=false) {
    const sides=cube?4:6;
    const edge=cube?.96:.975;
    const profile=cube?[[edge,-1],[1,-edge],[1,edge],[edge,1]]:
      [[.01,-1],[.87,-.79],[1,-.66],[1,.50],[edge,.54],[.01,1]];
    const rings=profile.map(([w,y])=>Array.from({length:sides},(_,i)=>{
      const a=2*PI*(i+.5)/sides;
      const radius=r*w*(cube?Math.SQRT2:1);
      const point=turn([radius*cos(a),h*y,radius*sin(a)],rotation);
      return point.map((v,j)=>v+origin[j]);
    }));
    for(let j=1;j<rings.length;j++){
      const top=rings[j], bottom=rings[j-1];
      for(let i=0;i<sides;i++){
        const next=(i+1)%sides;
        triangle(bottom[i],top[i],top[next],tone);
        triangle(bottom[i],top[next],bottom[next],tone);
      }
    }
    for(const points of [rings[0],rings.at(-1).slice().reverse()]){
      for(let i=2;i<sides;i++) triangle(points[0],points[i-1],points[i],tone);
    }
  }
  function bead(center,r,tone=0) {
    const steps=type.build ? (r>.32?56:r>.11?24:12) : r>.14?32:16;
    const sphere=(i,j)=>{
      const a=i*PI*2/steps, b=j*PI/(steps/2);
      const n=[sin(b)*cos(a),cos(b),sin(b)*sin(a)];
      vertex(n.map((v,k)=>v*r+center[k]),n,tone);
    };
    for(let i=0;i<steps;i++)for(let j=0;j<steps/2;j++){
      sphere(i,j);sphere(i+1,j);sphere(i+1,j+1);
      sphere(i,j);sphere(i+1,j+1);sphere(i,j+1);
    }
  }
  if(type.build){
    type.build({prism,bead,vertex});
    const data = new Float32Array(vertices);
    // Centre the piece and fit its bounding sphere through a complete turn.
    const low=[Infinity,Infinity,Infinity],high=low.map(()=>-Infinity);
    for(let i=0;i<data.length;i+=7)for(let j=0;j<3;j++){
      low[j]=Math.min(low[j],data[i+j]);high[j]=Math.max(high[j],data[i+j]);
    }
    let radius=0;
    for(let i=0;i<data.length;i+=7){
      for(let j=0;j<3;j++)data[i+j]-=(low[j]+high[j])/2;
      radius=Math.max(radius,Math.hypot(data[i],data[i+1],data[i+2]));
    }
    for(let i=0;i<data.length;i+=7)for(let j=0;j<3;j++)data[i+j]*=.915/radius;
    return data;
  }
  if(type===0){
    prism([0,.06,0],.272,.83,[.1,.2,-.04]);
    prism([-.265,-.1,.025],.17,.58,[.06,.74,.42],.23);
    prism([.26,-.14,-.03],.15,.54,[-.23,.41,-.52],.5);
    prism([-.07,-.26,.26],.14,.44,[.32,.11,.11],.6);
    prism([.15,-.32,.21],.1,.34,[.15,.62,-.68],.15);
    prism([-.13,-.17,-.25],.165,.5,[-.49,.33,.45],.32);
    for(let i=0;i<12;i++){
      const a=i*PI/6;
      prism([.24*cos(a),-.45+.05*sin(a*3),.21*sin(a)],.09,.21+.045*sin(7*a),[.58*sin(a),a,-.75*cos(a)],(i%4)/4);
    }
  }else if(type===1){
    for(const [p,r,rot,t] of [
      [[0,.12,0],.395,[.05,.32,.04],0],
      [[.27,-.29,.16],.24,[.2,-.18,.24],.2],
      [[-.23,-.35,.06],.25,[.16,.2,-.3],.5],
      [[-.32,.14,.35],.18,[.2,-.45,.25],.7],
      [[.07,-.05,.4],.13,[.55,.42,-.21],.2],
      [[-.14,.5,-.04],.17,[.34,.35,-.1],.4],
      [[.36,.33,-.12],.14,[.25,-.23,.2],.65]
    ]) prism(p,r,r,rot,t,true);
  }else if(type===2){
    // A closed, twisting liquid loop with a varying cross section.
    const point=(a,b)=>{
      const R=.49+.09*cos(3*a),r=.185+.067*cos(2*a+.7)+.021*sin(5*a);
      return [(R+r*cos(b))*cos(a), (R+r*cos(b))*sin(a),.23*sin(3*a)+r*sin(b)];
    };
    function surface(i,j){
      const a=i*PI/60,b=j*PI/14,p=point(a,b);
      vertex(p,unit(cross(sub(point(a+.001,b),p),sub(point(a,b+.001),p))),0);
    }
    for(let i=0;i<120;i++)for(let j=0;j<28;j++){
      surface(i,j);surface(i+1,j);surface(i+1,j+1);
      surface(i,j);surface(i+1,j+1);surface(i,j+1);
    }
    bead([.03,.03,.02],.148,.3);
    bead([.56,.41,.32],.085,.55);
    bead([-.46,-.55,-.22],.11,.35);
  }else if(type===3){
    // A sculptural ball-and-stick lattice, not a structural formula.
    function join(a,b) {
      const d=sub(b,a), u=unit(cross(d,[0,1,0])), v=unit(cross(d,u));
      function rod(p,i){
        const t=i*PI/8;
        const n=u.map((x,k)=>x*cos(t)+v[k]*sin(t));
        vertex(p.map((x,k)=>x+n[k]*.035),n,.82);
      }
      for(let i=0;i<16;i++){
        rod(a,i);rod(a,i+1);rod(b,i);
        rod(a,i+1);rod(b,i+1);rod(b,i);
      }
    }
    const nodes=Array.from({length:6},(_,i)=>[.49*cos(i*PI/3),.49*sin(i*PI/3),i%2?.14:-.14]);
    nodes.forEach((p,i)=>{
      join(p,nodes[(i+1)%6]);
      bead(p,.174,i%2?.08:.56);
      const end=p.map((v,j)=>v*(j===2?2.75:1.42));
      join(p,end);bead(end,.094,.86);
    });
  }else if(type===4) prism([0,0,0],.47,.95,[0,.28,0]);
  else if(type===5) prism([0,0,0],.56,.56,[.23,.13,.18],.33,true);
  else bead([0,0,0],.78,.25);
  return new Float32Array(vertices);
}

// Studio lights and internal reflections are evaluated in view space so highlights
// move across the faces independently as the solid turns.
const vertexSource=`
attribute vec3 position, normal;
attribute float tone;
uniform vec3 angles, offset;
uniform float size;
varying vec3 N, P, local;
varying float tint;
mat2 spin(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 rotate(vec3 p){
  p.yz=spin(angles.x)*p.yz;
  p.xz=spin(angles.y)*p.xz;
  p.xy=spin(angles.z)*p.xy;
  return p;
}
void main(){
  local=position; tint=tone;
  N=rotate(normal);
  P=rotate(position);
  vec3 v=P*size+offset;
  gl_Position=vec4(v.xy,-v.z*.45,1.-.17*v.z);
}`;
const fragmentSource=`
precision highp float;
uniform vec3 base,shine;
uniform float cut;
varying vec3 N,P,local;
varying float tint;
float panel(float x,float w){return 1.-smoothstep(w,w+.035,abs(x));}
vec3 studio(vec3 r) {
  float sky=.2+.48*max(0.,r.y);
  float side=panel(r.x-.18*r.y-.54,.073)+.8*panel(r.x+.66,.036);
  float roof=panel(r.y+.32*r.x-.58,.13)+.7*panel(r.y+.32*r.x-.79,.013);
  float edge=panel(r.y-.14*r.x+.75,.032);
  return vec3(sky+.98*side+1.32*roof)+shine*edge*1.6;
}
void main(){
  vec3 n=normalize(N), eye=normalize(vec3(0.,0.,3.)-P);
  if(dot(n,eye)<0.)n=-n;
  float fresnel=pow(1.-max(0.,dot(n,eye)),3.);
  vec3 reflection=reflect(-eye,n);
  vec3 ray=refract(-eye,n,.66);
  vec3 bent=normalize(ray+P*.6);
  vec3 inner=studio(reflect(bent,normalize(vec3(-.7,.42,.4))));
  vec3 glint=studio(reflection);
  vec3 pigment=mix(base,shine,tint*.64);
  float facet=.34+.5*abs(dot(n,normalize(vec3(-.4,.9,.7))));
  float plane=dot(local,vec3(.77,.48,.23));
  float line=sin(plane*420.+2.9*sin(local.y*112.))*.012+sin(plane*711.)*.012;
  float light=smoothstep(-.75,.72,local.y+.38*local.x);
  vec3 crystal=pigment*(.36+inner*1.36)*facet+shine*light*.36;
  crystal+=shine*(line+.11*panel(bent.x+bent.y,.03))*cut;
  crystal+=studio(bent)*(.11+.12*light)+vec3(.12,.06,.02)*smoothstep(.85,1.,inner.g);
  vec3 color=crystal+glint*(.27+fresnel*.63)+fresnel*.35;
  // Roll bright highlights into white without clipping the whole facet.
  color=max(vec3(0.),color*.85);
  vec3 excess=max(vec3(0.),color-.64);
  color=min(color,vec3(.64))+.36*(1.-exp(-excess*2.78));
  gl_FragColor=vec4(color,1.);
}`;

const palettes=[
  [[.29,.10,.26],[.95,.69,.76]],
  [[.08,.26,.42],[.61,.80,.98]],
  [[.67,.215,.042],[1.,.63,.25]],
  [[.17,.045,.26],[1.,.58,.34]]
];

export function createRenderer(canvas){
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'});
  if(!gl)return null;
  const program=gl.createProgram();
  function attach(type,source){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER,vertexSource);
  attach(gl.FRAGMENT_SHADER,fragmentSource);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const u=Object.fromEntries(['angles','offset','size','base','shine','cut'].map(k=>[k,gl.getUniformLocation(program,k)]));
  const attr=['position','normal','tone'].map(k=>gl.getAttribLocation(program,k));
  const meshes=new Map();
  function draw(type,angles,offset,size,material){
    if(!meshes.has(type)){
      if (type.build) {
        for(const [key,value] of meshes) {
          gl.deleteBuffer(value.buffer);
          meshes.delete(key);
        }
      }
      const data=model(type);
      const buffer=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
      meshes.set(type,{buffer,count:data.length/7});
    }
    const {buffer,count}=meshes.get(type);
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    attr.forEach((index,i)=>{
      gl.enableVertexAttribArray(index);
      gl.vertexAttribPointer(index,i===2?1:3,gl.FLOAT,false,28,i*12);
    });
    gl.uniform3fv(u.angles,angles);
    gl.uniform3fv(u.offset,offset);
    gl.uniform1f(u.size,size);
    const colors=type.palette||palettes[material];
    gl.uniform3fv(u.base,colors[0]);
    gl.uniform3fv(u.shine,colors[1]);
    gl.uniform1f(u.cut,type.build?(type.smooth?0:1):(material<2?1:0));
    gl.drawArrays(gl.TRIANGLES,0,count);
  }
  return (kind,phase,time,x,y,hero) => {
    const width=Math.max(1,Math.min(hero?860:1152,Math.round(canvas.clientWidth*Math.min(2,devicePixelRatio))));
    if(canvas.width!==width||canvas.height!==width)canvas.width=canvas.height=width;
    gl.viewport(0,0,width,width);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    if(kind.build) {
      const [pitch,yaw,roll]=kind.angles;
      draw(kind,[pitch+phase,yaw+time,roll],[0,0,0],x||1,0);
      return;
    }
    if(hero){
      // Each piece turns on its own axis and passes in front of or behind
      // the focal plane. The motion follows input and the slide entrance.
      const fragment=kind<2?4+kind:6;
      const spread=phase*.32+Math.abs(time)*.28;
      for(let i=0;i<8;i++){
        const a=i*2.4+.28+phase*.95-time*.62;
        const r=.74+.084*sin(i*7.7)+spread;
        const p=turn([r*cos(a),r*sin(a),.42*sin(a+i*.8)],[y*.21,x*.28,0]);
        const size=.034*(1+.44*sin(i*17.4))*(1-.62*phase);
        draw(fragment,[a+y*.84+time,i+x*1.14-time,a*1.3+phase+i*.32],p,size,kind);
      }
      return;
    }
    // Adjacent sculptures share a depth buffer. Scroll position alone defines the pose.
    const {from,position,mix,arrival}=kind;
    const lift=1-arrival;
    function specimen(index,departure){
      const weight=1-Math.abs(departure);
      if(weight<=0)return;
      const travel=position-index;
      const angles=[
        .39+.48*travel-lift*.38,
        1.004+travel*2.65+departure*.7-lift*1.27,
        -.355+.45*travel+.23*departure-lift*.36
      ];
      const path=[-.46*departure,.76*departure-.18*lift,-.52*(1-weight)];
      draw(index,angles,path,.94*weight*(1-.28*lift),index);
    }
    specimen(from,mix);
    specimen(from+1,mix-1);
    const arc=position*1.18-lift*.75;
    for(let i=0;i<15;i++){
      // Exchange fragments one at a time instead of recolouring the whole orbit at once.
      const delay=((i*7)%15+1)/16;
      const delta=mix-delay;
      const material=delta<0?from:from+1;
      const a=i*2.4+2.8*(.065+.009*(i%3))+arc;
      const r=.79+.115*sin(i*7.7)+.055*sin(PI*mix)+lift*.12;
      const p=[cos(a)*r,sin(a)*r,.53*sin(a+i*.8)];
      const s=.047*(1+.46*sin(i*17.4))*Math.min(1,Math.abs(delta)*16);
      draw(material<2?4+material:6,[a+.98+arc,i+1.32+arc*2,a*1.3],p,s,material);
    }
  };
}

export function renderer(canvas,onRestore){
  let paint;
  function init(){
    try {paint=createRenderer(canvas);}
    catch(e){console.warn('Using static material artwork.',e.message);}
    canvas.parentElement.classList.toggle('rendered',Boolean(paint));
  }
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    paint=null;
    canvas.parentElement.classList.remove('rendered');
  });
  canvas.addEventListener('webglcontextrestored',()=>{init();onRestore();});
  init();
  return (...args)=>paint?.(...args);
}
