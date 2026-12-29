import {makeMark} from './values-studio.js';
import {makeReview} from './quality-studio.js';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const {PI,sin,cos,pow,abs}=Math, full=PI*2;

// A virtual photography studio with long strip lights and a warm reflector.
function softboxes(){
  const w=512,h=256, pixels=new Float32Array(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x/w,v=y/h,i=4*(y*w+x);
    const panel=(a,b,c,d)=>Math.exp(-pow((u-a)/c,8)-pow((v-b)/d,8));
    const key=panel(.12,.64,.04,.24)*4+panel(.38,.84,.21,.09)*2+panel(.62,.6,.016,.28)*6+panel(.77,.73,.077,.13)*3;
    const fill=panel(.89,.34,.085,.13)*1.2+panel(.28,.45,.01,.23)*3;
    const bounce=panel(.56,.16,.26,.07)*.55;
    pixels.set([.09+key+fill+bounce,.065+key*.96+fill*.43+bounce*.58,.11+key*1.06+fill*.28+bounce*.82,1],i);
  }
  const tex=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.FloatType);
  tex.mapping=T.EquirectangularReflectionMapping;
  tex.needsUpdate=true;
  return tex;
}

// Reflection and tinted refraction bands on optically polished surfaces.
function optical(color){
  return new T.ShaderMaterial({
    uniforms:{tint:{value:new T.Color(color)}},
    vertexShader:`
      varying vec3 N,V; varying vec3 P;
      void main(){
        vec4 view=modelViewMatrix*vec4(position,1.);
        N=normalMatrix*normal; V=-view.xyz; P=position;
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`
      varying vec3 N,V,P; uniform vec3 tint;
      float band(float x,float w){return exp(-x*x/w);}
      vec3 studio(vec3 r){
        float p=r.x+.29*r.y;
        return vec3(.82,.94,1.)*(band(p-.46,.006)*1.6+band(p+.71,.001)*3.+
          band(p+.6,.0003)+.84*band(r.y-.83,.026)+.5*band(r.y+.86,.008))+
          vec3(1.,.49,.24)*(band(r.y+.24*r.x+.45,.003)*2.+band(p-.75,.001)*2.);
      }
      void main(){
        vec3 n=normalize(N),v=normalize(V),r=reflect(-v,n);
        float f=pow(1.-abs(dot(n,v)),2.);
        vec3 d=refract(-v,n,.68);
        vec3 body=tint*(.05+.55*pow(.5+.5*sin(8.*d.x+7.*d.z+3.*P.y),3.));
        vec3 light=studio(r)*(.17+.76*f)+tint*studio(normalize(d+P*.54))*.44;
        vec3 c=body+light+f*(.4+tint*.8)+vec3(.024,.006,.022);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
}

function sculpture(slug,color){
  const group=new T.Group();
  const finish=(col,roughness=.3,metalness=.22)=>new T.MeshStandardMaterial({color:col,roughness,metalness,side:T.DoubleSide});
  const enamel=finish(color,.22,.34), chrome=finish('#c1c7d2',.19,.92), warm=finish('#c47746',.24,.77);
  const china=finish('#fff3db',.24,.06), glass=optical(color), dark=finish('#242330',.39,.38);
  const add=(g,m,pos=[0,0,0],rot=[0,0,0],scale=[1,1,1])=>{
    const mesh=new T.Mesh(g,m);
    mesh.position.set(...pos);mesh.rotation.set(...rot);mesh.scale.set(...scale);group.add(mesh);
    return mesh;
  };
  const ball=(r,m,p)=>add(new T.SphereGeometry(r,40,28),m,p);
  const box=(x,y,z,r,m,p,a)=>add(new RoundedBoxGeometry(x,y,z,3,r),m,p,a);
  const ring=(r,b,m,p,a)=>add(new T.TorusGeometry(r,b,24,88),m,p,a);
  const lathe=(points,m,p)=>add(new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),96),m,p);
  const tube=(fn,r,m,loop=false,n=108,k=18)=>{
    const path=new T.Curve();
    path.getPoint=u=>new T.Vector3(...fn(u));
    return add(new T.TubeGeometry(path,n,r,k,loop),m);
  };
  const repeat=(n,fn)=>{for(let i=0;i<n;i++)fn(i,full*i/n,i/(n-1));};
  const tilt=(x,y,z)=>group.rotation.set(x,y,z);
  const field=(n,k,fn,m)=>{
    const g=new T.PlaneGeometry(1,1,n,k),p=g.attributes.position;
    for(let i=0;i<p.count;i++)p.setXYZ(i,...fn(i%(n+1)/n,Math.floor(i/(n+1))/k));
    g.computeVertexNormals();return add(g,m);
  };
  switch(slug){
    case 'glass':
      // A single folded loop with moulded ribs that follow the bend.
      field(480,84,(u,v)=>{
        const a=u*full,b=v*full;
        const rib=.014*cos(72*a+3*b);
        const radius=.36+.062*sin(3*a+.4)+rib;
        const r=.84+.12*cos(3*a)+radius*cos(b);
        return [r*cos(a),r*sin(a),.42*sin(3*a)+radius*sin(b)];
      },glass);
      tilt(.53,-.43,.17);break;
    case 'ceramic':
      lathe([[0,-1],[.5,-1],[.53,-.94],[.57,-.8],[.87,-.42],[.98,-.11],[.97,.06],[.84,.3],[.42,.58],[.33,.78],[.34,1],[.38,1.05],[.37,1.09],[.29,1.09],[.24,.7],[0,.32]],china);
      repeat(17,(i,a,t)=>ring(.54+.435*sin(t*PI*.73),.015,enamel,[0,-.85+1.1*t,0],[PI/2,0,0]));
      tilt(.25,-.2,-.35);break;
    case 'agriculture':
      repeat(7,(i,a,t)=>{
        const leaf=field(36,14,(u,v)=>{
          const x=(v-.5)*sin(PI*u);
          return [x*.94,2*u,.46*sin(u*PI)-.43*abs(x)+.2*u*u];
        },finish(i%2?'#57874f':color,.42,.17));
        leaf.rotation.order='YXZ';leaf.rotation.set(.32+1.18*t,i*2.4,0);
      });
      tilt(.57,.25,-.36);break;
    case 'chemical':
      lathe([[0,-1],[.88,-1],[.94,-.91],[.94,-.82],[.26,.44],[.26,1.24],[.32,1.29],[.3,1.35],[.2,1.35],[.2,.4],[0,.38]],glass);
      repeat(13,(i,a,t)=>ball(.048+.07*t,i%3?enamel:china,[.31*cos(a)+.35,.5+1.45*t,.38*sin(a)]));
      tilt(.18,.16,.38);break;
    case 'coating':
    case 'paper':
      repeat(slug==='paper'?18:6,(i,a,t)=>{
        const paper=slug==='paper';
        const sheet=field(44,30,(u,v)=>[(u-.5)*2,(v-.5)*1.58,.27*sin(u*4.8+v*2+t*2)+t*(paper?.56:1.26)],paper?china:[warm,enamel,china][i%3]);
        sheet.rotation.z=t*(paper?1.47:.36);
      });tilt(.78,.48,-.28);break;
    case 'construction':
      repeat(4,(i,a,t)=>{
        const shape=new T.Shape();shape.moveTo(-1,-.86);shape.lineTo(-1,.13);shape.absarc(0,.13,1,PI,0,true);
        shape.lineTo(1,-.86);shape.lineTo(.57,-.86);shape.absarc(0,.13,.57,0,PI,false);shape.lineTo(-.57,-.86);
        add(new T.ExtrudeGeometry(shape,{depth:.22,bevelSize:.026,bevelThickness:.026,bevelSegments:3,curveSegments:36}),i%2?china:enamel,[0,0,t*1.38]);
      });tilt(.38,-.61,-.13);break;
    case 'detergent':
      repeat(27,(i,a,t)=>{
        const r=Math.sqrt(t),b=2.4*i;
        ball(.42-.31*t,glass,[r*cos(b),r*sin(b),.43*sin(i*5)]);
      });break;
    case 'drilling':
      add(new T.CylinderGeometry(.23,.23,2.5,48),chrome);
      field(230,10,(u,v)=>[(.2+.5*v)*cos(19*u),u*2.23-1.12,(.2+.5*v)*sin(19*u)],warm);
      add(new T.ConeGeometry(.49,.56,12),chrome,[0,-1.4,0],[PI,0,0]);tilt(.16,.16,-.51);break;
    case 'feed':
      repeat(31,(i,a,t)=>add(new T.CapsuleGeometry(.13,.28,6,16),i%3?enamel:china,[cos(i*2.4)*Math.sqrt(t),sin(i*2.4)*Math.sqrt(t),.44*cos(i*1.9)],[a,i*2.4,t*11]));break;
    case 'food':
      repeat(10,(i,a)=>{
        const s=new T.Shape();s.moveTo(.09,0);
        for(let j=0;j<=16;j++)s.lineTo(cos(-.268+j*.0335),sin(-.268+j*.0335));
        s.lineTo(.09,0);s.closePath();
        add(new T.ExtrudeGeometry(s,{depth:.31,bevelSize:.026,bevelThickness:.026,bevelSegments:3}),finish(i%2?'#ff8e19':'#ffba2b',.27,.1),[.04*cos(a),.04*sin(a),.08*sin(3*a)],[0,0,a]);
      });ring(1.13,.071,china,[0,0,.15]);ring(1.23,.055,enamel,[0,0,.15]);tilt(.56,-.44,.47);break;
    case 'foundry':
      ring(.91,.17,warm);ring(.26,.12,chrome);repeat(9,(i,a)=>box(.15,.62,.22,.05,warm,[-.57*sin(a),.57*cos(a),0],[0,.4,a]));tilt(.37,-.65,.2);break;
    case 'industrial':
      repeat(15,(i,a,t)=>box(1.35,1.35,.084,.04,i%4?chrome:enamel,[0,0,1.8*t],[0,0,t*1.5]));tilt(.6,-.58,.32);break;
    case 'oil-gas':
      repeat(5,(i,a,t)=>{
        const r=.38+.21*i;
        tube(u=>[r*cos(u*PI),r*sin(u*PI),0],.093,i%2?chrome:warm);
        for(const k of [-1,1]){
          add(new T.CylinderGeometry(.094,.094,1,32),i%2?chrome:warm,[r*k,-.5,0]);
          ring(.094,.022,chrome,[r*k,-.99,0],[PI/2,0,0]);
        }
      });tilt(.4,.54,.5);break;
    case 'paint':
      repeat(6,(i,a,t)=>field(100,18,(u,v)=>{
        const b=u*full*1.12,r=.68+.32*v+.06*i;
        return [r*cos(b),r*sin(b),1.8*u+.085*i+.26*sin(2*b+v)];
      },finish(['#f78060','#ffd595','#d33451','#ff8540','#dd5096','#e77436'][i],.17,.23)));
      tilt(.78,.23,-.35);break;
    case 'personal-care':
      lathe([[0,-1.2],[.51,-1.2],[.55,-1.13],[.55,.2],[.49,.31],[.29,.38],[.29,.52],[0,.52]],glass);
      add(new T.CylinderGeometry(.35,.35,.37,56),warm,[0,.66,0]);
      add(new T.CapsuleGeometry(.17,.4,10,32),china,[0,1,0]);ball(.16,glass,[.71,-.42,0]);ball(.1,glass,[.8,.12,.18]);tilt(.24,-.25,-.4);break;
    case 'pharma':
      repeat(2,(i,a)=>{
        const side=i?1:-1;
        lathe([[0,-.61],[.17,-.58],[.32,-.5],[.43,-.37],[.48,-.2],[.48,.51],[.44,.51],[.44,-.14],[0,-.29]],i?enamel:china,[0,.89*side,0]).rotation.z=i?PI:0;
      });
      repeat(29,(i,a,t)=>ball(.072,i%3?warm:china,[.3*cos(2.4*i),t-.5,.3*sin(2.4*i)]));tilt(.21,.14,-.72);break;
    case 'plastic':
      add(new T.TorusKnotGeometry(.78,.18,270,20,3,5),enamel);tilt(.25,.37,.16);break;
    case 'rubber':
      repeat(7,(i,a,t)=>ring(.78,.112,i===5?enamel:dark,[0,0,t*1.54],[.49*sin(a),.27*cos(a),0]));tilt(.6,.61,-.31);break;
    case 'textile':
      repeat(15,(i,a,t)=>{
        for(let j=0;j<2;j++)tube(u=>{
          const x=2*(u-.5),y=(t-.5)*2;
          const z=.058*cos(14*PI*u+PI*i+j*PI)+.23*sin((x+y)*2);
          return j?[x,y,z]:[y,x,z];
        },.067,j?enamel:china,false,112,10);
      });tilt(.52,.23,-.64);break;
    case 'tiles':
      repeat(9,i=>box(.68,.68,.17,.046,i%2?enamel:china,[(i%3)*.74,Math.floor(i/3)*.74,.18*sin(i*4)]));tilt(.55,.46,-.47);break;
    case 'toothpaste':
      repeat(3,(i,a)=>tube(t=>[1.9*t-.94,.37*sin(t*7)+.105*cos(t*7+a),.105*sin(t*7+a)],.14,[china,enamel,finish('#247a99')][i]));tilt(.15,.35,.94);break;
    case 'water-treatment':
      repeat(6,(i,a,t)=>ring(.2+t,.047,glass,[0,-.21-.25*t,0],[PI/2,0,0]));
      lathe([[0,.08],[.19,.11],[.32,.23],[.36,.41],[.31,.56],[.18,.75],[0,1.17]],glass);
      ball(.086,glass,[.12,1.32,0]);tilt(.44,0,-.19);break;
    default: throw Error('Missing sculpture '+slug);
  }
  const bounds=new T.Box3().setFromObject(group,true);
  const center=bounds.getCenter(new T.Vector3());
  group.position.sub(center);
  const pivot=new T.Group();
  pivot.add(group);pivot.updateMatrixWorld(true);
  let size=0;
  group.traverse(o=>{
    if(!o.geometry)return;
    const p=o.geometry.attributes.position, v=new T.Vector3();
    for(let i=0;i<p.count;i++)size=Math.max(size,v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).length());
  });
  pivot.scale.setScalar(1.82/size);
  return pivot;
}

export function studio(canvas){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.28;
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-2,2,2,-2,.01,50);
  camera.position.z=6;
  const lights=softboxes(),pmrem=new T.PMREMGenerator(renderer);
  const room=pmrem.fromEquirectangular(lights);
  scene.environment=room.texture;
  pmrem.dispose();lights.dispose();
  const key=new T.DirectionalLight(0xffebcf,2.1);
  key.position.set(4,6,2);
  const rim=new T.DirectionalLight(0xddeeff,2.2);
  rim.position.set(-4,1,-3);
  scene.add(key,rim);
  // The homepage uses a single camera for the whole carousel. Keep each
  // sculpture at its own pivot so the still and live positions coincide.
  const pieces=new Map();
  function release(node){
    scene.remove(node);
    node.traverse(mesh=>{mesh.geometry?.dispose();mesh.material?.dispose();});
  }
  let object, current;
  function clear(){
    if(!object)return;
    release(object);
    object=null;
  }
  return {
    draw(sector,width,yaw=0,pitch=0,roll=0){
      if(current!==sector.slug){
        clear();
        object=sculpture(sector.slug,'#'+sector.tint);
        current=sector.slug;
        scene.add(object);
      }
      if(width!==canvas.width||width!==canvas.height)renderer.setSize(width,width,false);
      object.rotation.set(pitch,yaw,roll);
      renderer.render(scene,camera);
    },
    lineup(poses,width,height){
      if(width!==canvas.width||height!==canvas.height){
        renderer.setSize(width,height,false);
        camera.right=2*width/height;
        camera.left=-camera.right;
        camera.updateProjectionMatrix();
      }
      for(const entry of pieces.values())entry.model.visible=false;
      for(const p of poses){
        if(!pieces.has(p.slug)){
          const model=sculpture(p.slug,'#'+p.tint);
          pieces.set(p.slug,{model,base:model.scale.x});
          scene.add(model);
        }
        const {model,base}=pieces.get(p.slug);
        model.visible=true;
        model.position.set((p.x-.5)*2*camera.right,(.5-p.y)*4,p.size-1);
        model.scale.setScalar(base*p.size);
        model.rotation.set(p.pitch,p.yaw,p.roll);
      }
      renderer.render(scene,camera);
    },
    dispose(){
      clear();
      for(const {model} of pieces.values())release(model);
      pieces.clear();
      room.dispose();
      renderer.dispose();
    }
  };
}

export function reviewStudio(canvas,logo){
  return makeReview(canvas,logo,softboxes());
}

export function valuesStudio(canvas){
  return makeMark(canvas,softboxes());
}
