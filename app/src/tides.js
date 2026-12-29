// A perspective grid carries the harbour reflections and the folded copper
// surface at the end of the page. The original ship photograph stays intact.
const vertex=`#version 300 es
precision highp float;
in vec2 grid;
uniform vec4 pose;
out vec3 position;
out vec2 uv;
void main(){
  uv=grid;
  float phase=pose.x;
  vec2 pointer=pose.yz;
  float u=2.*grid.x-1., v=grid.y;
#ifdef PORT
  // Project a low, wind-rippled sea below the horizon of freight.webp.
  float d=1./(.035+.91*v);
  vec2 p=vec2(1.29*u*d,d);
  float a=sin(23.*p.y+3.*p.x+phase);
  float b=sin(37.*p.y-4.*p.x+phase*1.3);
  float h=.0023*a+.0015*b+.002*sin(11.*p.x+19.*p.y+phase*.65);
  vec2 delta=vec2(u,.72-2./d)-pointer;
  float r=length(delta*vec2(1.,1.22));
  h+=.007*pose.w*sin(72.*r-4.*phase)*exp(-5.*r);
  position=vec3(p.x,h,-d);
  gl_Position=vec4(u*d,.72*d-2.+h*2.,0.,d);
#else
  // The web of copper threads turns in depth as the signature enters.
  float d=1.15+v*.78;
  float x=u*2.;
  float twist=phase+.36*pointer.x;
  float h=.39*sin(2.3*x-2.6*v+twist)+.19*cos(3.25*x+2.*v+twist*.65);
  h+=.28*pointer.y*cos(x-1.5*pointer.x)+.08*sin(8.5*v+2.*x);
  position=vec3(x,-1.08+v*1.62+h,-d);
  gl_Position=vec4(position.xy,d-1.85,d);
#endif
}`;
const fragment=`#version 300 es
precision highp float;
in vec3 position;
in vec2 uv;
uniform vec4 pose;
out vec4 color;
void main(){
  vec3 n=normalize(cross(dFdx(position),dFdy(position)));
#ifdef PORT
  vec3 eye=normalize(vec3(0.,1.,0.)-position);
  vec3 sun=normalize(vec3(.95+.08*pose.y,.34, -1.));
  float shimmer=pow(max(dot(reflect(-sun,n),eye),0.),35.);
  float dist=length((vec2(uv.x*2.-1.,.72-2./(-position.z))-pose.yz)*vec2(1.,1.2));
  float wake=.5+.5*sin(105.*dist-4.*pose.x+2.*n.z);
  float ripple=pose.w*exp(-8.*dist)*wake*smoothstep(.008,.085,abs(n.z));
  float foam=.09*smoothstep(.095,.21,abs(n.z));
  float alpha=(.66*shimmer+.39*ripple+foam)*smoothstep(.03,.34,uv.y);
  color=vec4(1.,.72,.38,alpha);
#else
  vec3 view=normalize(-position);
  vec3 refl=reflect(-view,n);
  float spec=pow(abs(dot(refl,normalize(vec3(-.7,.59,-.34)))),5.);
  float sheen=pow(abs(dot(n,normalize(vec3(.7,.5,-.6)))),2.);
  float band=uv.y*69.;
  float thread=1.-smoothstep(.025,.055+fwidth(band)*.65,abs(fract(band)-.5));
  float rim=smoothstep(.88,1.,uv.y);
  vec3 metal=mix(vec3(.19,.072,.137),vec3(.69,.28,.145),.21*sheen+.51*spec+.25*rim);
  metal+=vec3(.83,.42,.23)*thread*(.16+.37*spec+.18*rim);
  float alpha=smoothstep(.06,.4,uv.y)*(.74+.19*rim);
  color=vec4(metal,alpha);
#endif
}`;

export function surface(canvas,port){
  const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:false,antialias:!port,powerPreference:'low-power'});
  if(!gl)return;
  const program=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,port?source.replace('300 es','300 es\n#define PORT'):source);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
    const log=gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw Error(log);
  }
  gl.useProgram(program);
  const cols=port?198:128,rows=port?154:64;
  const vertices=[],indices=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const a=j*(cols+1)+i,b=a+cols+1;
    vertices.push(i/cols,j/rows);
    if(i<cols&&j<rows)indices.push(a,b,a+1,b,b+1,a+1);
  }
  const points=gl.createBuffer(),faces=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,points);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  const loc=gl.getAttribLocation(program,'grid');
  gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  gl.enableVertexAttribArray(loc);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,faces);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
  const pose=gl.getUniformLocation(program,'pose');
  gl.enable(gl.DEPTH_TEST);
  return {
    draw(w,h,t,x,y,hover){
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform4f(pose,t,x,y,hover);
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
    },
    dispose(){gl.deleteBuffer(points);gl.deleteBuffer(faces);gl.deleteProgram(program)}
  };
}

const clamp=t=>Math.min(1,Math.max(0,t));
const ease=t=>clamp(t)**2*(3-2*clamp(t));

function attach(section,port){
  const canvas=section.querySelector(port?'.shipment-world canvas':'.tide canvas');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const abort=new AbortController();
  const on=(el,type,fn)=>el.addEventListener(type,fn,{passive:true,signal:abort.signal});
  let view,visible=false,failed=false,raf,last=0,hover=0,target=0,px=0,py=0,x=0,y=0;
  function queue(){
    if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(draw);
  }
  function draw(now){
    raf=0;
    if(!visible)return;
    const box=section.getBoundingClientRect(),width=canvas.clientWidth,height=canvas.clientHeight;
    const amount=1-Math.exp(-Math.min(now-last,65)/130);
    last=now;
    x+=(px-x)*amount;y+=(py-y)*amount;hover+=(target-hover)*amount;
    const progress=clamp((innerHeight-box.top)/(innerHeight+box.height));
    const enter=ease((innerHeight-box.top)/Math.min(innerHeight*.82,box.height*.93));
    const exit=port?ease(-box.top/box.height):0;
    const styl=section.style;
    if(reduce.matches){
      for(const prop of ['--open','--sail','--tilt','--drift','--tide-in','--arch'])styl.removeProperty(prop);
      return;
    }
    if(port){
      styl.setProperty('--open',enter);
      styl.setProperty('--sail',progress-.5);
      styl.setProperty('--drift',x);
      styl.setProperty('--tilt',y);
    }else{
      styl.setProperty('--tide-in',enter);
      styl.setProperty('--arch',Math.sin(enter*Math.PI));
    }
    if(!failed&&width&&height){
      try{
        view??=surface(canvas,port);
        if(!view)failed=true;
        else{
          const r=Math.min(devicePixelRatio,1.5,2080/width);
          view.draw(Math.round(width*r),Math.round(height*r),
            port?progress*10+exit+hover*.7:enter*1.5-.8,x,y,hover);
          canvas.classList.add('ready');
        }
      }catch{failed=true;canvas.classList.remove('ready')}
    }
    if(Math.abs(px-x)+Math.abs(py-y)+Math.abs(target-hover)>.001)queue();
  }
  function move(e){
    if(!e.isPrimary||reduce.matches)return;
    const b=canvas.getBoundingClientRect();
    px=2*clamp((e.clientX-b.left)/b.width)-1;
    py=1-2*clamp((e.clientY-b.top)/b.height);
    target=1;queue();
  }
  function calm(){px=py=target=0;queue()}
  on(section,'pointermove',move);
  on(section,'pointerdown',move);
  on(section,'pointerleave',calm);
  on(section,'pointercancel',calm);
  on(reduce,'change',calm);
  on(window,'scroll',queue);
  on(window,'resize',queue);
  on(document,'visibilitychange',queue);
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();view=null;failed=true;canvas.classList.remove('ready');
  },{signal:abort.signal});
  on(canvas,'webglcontextrestored',()=>{failed=false;queue()});
  const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;queue()},{rootMargin:'120px'});
  observer.observe(section);
  const resize=new ResizeObserver(queue);
  resize.observe(section);
  return ()=>{abort.abort();observer.disconnect();resize.disconnect();cancelAnimationFrame(raf);view?.dispose()};
}

export function mountTides(){
  const shipment=document.getElementById('shipment');
  const end=attach(document.getElementById('footer'),false);
  const port=shipment&&attach(shipment,true);
  return ()=>{end();port?.()};
}
