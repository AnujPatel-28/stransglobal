import * as T from 'three';

const W=2.33,H=3.16,R=.68,TAU=Math.PI*2;
const ink='#402137',copper='#a64b2d';

function texture(width,height,paint){
  const c=document.createElement('canvas');
  c.width=width;c.height=height;
  paint(c.getContext('2d'),width,height);
  const map=new T.CanvasTexture(c);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  return map;
}

// Illustrative stationery. Use abstract linework, never batch data or a seal.
function stationery(index,logo){
  return texture(960,1302,(c,w,h)=>{
    const paper=c.createLinearGradient(0,0,w,h);
    paper.addColorStop(0,'#fffdf6');paper.addColorStop(.58,'#f8eee1');paper.addColorStop(1,'#e8cfb5');
    c.fillStyle=paper;c.fillRect(0,0,w,h);
    let seed=932;
    c.fillStyle='#5120150b';
    for(let i=0;i<52000;i++){
      seed=seed*16807%2147483647;
      c.fillRect(seed%w,Math.floor(seed/w)%h,2,2);
    }
    c.drawImage(logo,76,73,320,57.5);
    c.fillStyle=copper;c.textAlign='right';
    c.font='500 31px Inter, sans-serif';
    c.fillText(['TDS','SDS','COA'][index],884,118);
    c.textAlign='left';c.fillRect(76,179,808,2);
    c.font='460 88px "Playfair Display", Georgia, serif';
    c.letterSpacing='-3px';c.fillStyle=ink;
    const title=[['Technical','data sheet'],['Safety','data sheet'],['Certificate','of analysis']][index];
    title.forEach((line,i)=>c.fillText(line,72,298+94*i));
    c.letterSpacing='0px';
    c.fillStyle='#723c357a';
    for(let i=0;i<3;i++)c.fillRect(76,466+24*i,[387,462,292][i],6);
    c.save();
    c.beginPath();c.rect(76,554,808,424);c.clip();
    if(index===0){
      for(let i=0;i<39;i++){
        c.beginPath();
        for(let x=0;x<=810;x+=4){
          const u=x/810;
          const y=836+i*3.6-256*Math.exp(-(((u-.74+.008*i)/.175)**2))-78*Math.exp(-(((u-.19-.003*i)/.18)**2));
          c.lineTo(76+x,y);
        }
        c.strokeStyle=i<19?copper:ink;c.lineWidth=2.7;c.stroke();
      }
    }else if(index===1){
      for(let i=-1;i<7;i++)for(let j=-1;j<12;j++){
        const x=76+94*j+47*(i%2),y=565+i*82;
        c.strokeStyle='#a4513999';c.lineWidth=2.6;
        c.beginPath();c.moveTo(x,y);c.lineTo(x+94,y);c.lineTo(x+47,y+82);c.closePath();c.stroke();
        c.fillStyle=(i+j)%3===0?ink:copper;
        c.beginPath();c.arc(x,y,9+7*Math.sin(i*4+j*1.4),0,TAU);c.fill();
      }
    }else{
      for(let i=0;i<45;i++){
        const height=68+268*Math.sin(.6+i*.134)**4;
        c.fillStyle=(i%4===0)?ink:copper;
        c.fillRect(76+18*i,971-height,9,height);
      }
    }
    c.restore();
    c.fillStyle=ink;
    for(let i=0;i<5;i++){
      c.fillStyle=i===0?'#502b36a0':'#502b3640';c.fillRect(76,1016+i*46,808,2);
      if(i===4)break;
      c.fillStyle='#502b3677';c.fillRect(76,1036+i*46,[210,270,168,229][i],7);
      c.fillRect(540,1036+i*46,92,7);c.fillRect(764,1036+i*46,120,7);
    }
  });
}

function shadowMap(shape){
  return texture(512,512,c=>{
    c.fillStyle='#1e0919';
    c.filter='blur(17px)';
    if(shape==='paper')c.fillRect(48,48,416,416);
    else{
      c.strokeStyle='#190915';
      c.beginPath();c.arc(160,160,108,0,TAU);c.lineWidth=32;c.stroke();
      c.translate(160,160);c.rotate(Math.PI/4);c.fillRect(110,-18,241,36);
    }
  });
}

// Read the printed texture at a magnified location for every point on the lens.
// The optical centre follows the brass rim in the document's local coordinates.
function lensMaterial(){
  return new T.ShaderMaterial({
    uniforms:{sheet:{value:null},lastSheet:{value:null},progress:{value:1},centre:{value:new T.Vector2()},radius:{value:new T.Vector2(R/W,R/H)},glint:{value:0}},
    vertexShader:`
      varying vec2 local;
      void main(){
        local=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 local;
      uniform sampler2D sheet,lastSheet;
      uniform float progress;
      uniform vec2 centre,radius;
      uniform float glint;
      void main(){
        float r=length(local);
        vec2 coord=centre+local*radius*(.58+.17*pow(r,5.));
        vec3 print=mix(texture2D(lastSheet,coord).rgb,texture2D(sheet,coord).rgb,progress);
        float edge=smoothstep(.79,1.,r);
        vec3 col=print*vec3(.98,1.,1.05)*(1.-.42*edge);
        float strip=local.y-.52*local.x+.12*glint;
        float reflection=.24*exp(-pow(abs(strip-.73),2.)*56.)+.10*exp(-pow(abs(strip+.82),2.)*320.);
        col+=vec3(1.,.97,.89)*(reflection+.38*exp(-pow(abs(r-.946),2.)*2750.));
        col+=vec3(.25,.17,.12)*pow(r,8.);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  });
}

export function makeReview(canvas,logo,lighting){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  const scene=new T.Scene();
  const camera=new T.OrthographicCamera(-2.24,2.24,2.24,-2.24,.1,24);
  camera.position.z=8;
  const env=new T.PMREMGenerator(renderer),room=env.fromEquirectangular(lighting);
  scene.environment=room.texture;
  env.dispose();lighting.dispose();
  const key=new T.DirectionalLight(0xffedcf,2.2);key.position.set(-2,5,4);scene.add(key);
  const rim=new T.DirectionalLight(0xffd8ef,1.9);rim.position.set(4,-3,2);scene.add(rim);
  const group=parent=>{const g=new T.Group();parent.add(g);return g};
  const put=(parent,geo,mat,z=0)=>{
    const m=new T.Mesh(geo,mat);parent.add(m);m.position.z=z;return m;
  };
  const flat=opts=>new T.MeshBasicMaterial(opts);
  const brass=new T.MeshStandardMaterial({color:0xe89b55,roughness:.23,metalness:.94});
  const bright=new T.MeshStandardMaterial({color:0xffd390,roughness:.14,metalness:.9});
  const lacquer=new T.MeshStandardMaterial({color:0x461429,roughness:.2,metalness:.45});
  const stack=group(scene);
  const sheets=[0,1,2].map(i=>stationery(i,logo));
  const shade=shadowMap('paper');
  const cards=[0,1,2].map(i=>{
    const g=group(stack);
    put(g,new T.PlaneGeometry(W*1.23,H*1.23),flat({map:shade,transparent:true,opacity:.48,depthWrite:false}),-.045).position.y=-.053;
    put(g,new T.BoxGeometry(W,H,.025),flat({color:[0xab7350,0xb79078,0xceae86][i]}));
    const face=put(g,new T.PlaneGeometry(W,H),flat({map:sheets[i]}),.014);
    if(i!==2)face.material.color.set(i===0?0xba9381:0xe5c2a5);
    return {g,face};
  });
  const cover=cards[2].g;
  const previous=put(cover,new T.PlaneGeometry(W,H),flat({map:sheets[0],transparent:true,depthWrite:false}),.016);
  previous.renderOrder=-1;
  const loupe=group(cover);
  const shadow=put(loupe,new T.PlaneGeometry(3.22,3.22),flat({map:shadowMap('lens'),transparent:true,opacity:.48,depthWrite:false}),.023);
  shadow.position.set(.65,-.72,.023);
  const lens=lensMaterial();
  put(loupe,new T.CircleGeometry(R,128),lens,.29);
  function band(inner,outer,z,material){
    const profile=[[inner,-.056],[inner+.006,-.068],[outer-.013,-.068],[outer,-.048],[outer,.043],[outer-.012,.068],[inner+.008,.068],[inner,.046],[inner,-.056]];
    const mesh=put(loupe,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),128),material,z);
    mesh.rotation.x=Math.PI/2;
  }
  band(R-.006,R+.066,.265,brass);
  for(const r of [R+.005,R+.05])put(loupe,new T.TorusGeometry(r,.008,12,128),bright,.333);
  const handle=group(loupe);handle.position.z=.26;handle.rotation.z=Math.PI/4;
  const grip=(profile,material)=>put(handle,new T.LatheGeometry(profile.reverse().map(([y,r])=>new T.Vector2(r,-y)),64),material);
  grip([[.72,.078],[.75,.088],[.81,.088],[.83,.058],[.97,.062],[1,.115],[1.09,.119],[1.12,.09]],brass);
  grip([[1.09,.103],[1.13,.108],[1.21,.097],[1.55,.105],[1.97,.134],[2.03,.13],[2.06,.116]],lacquer);
  grip([[2.03,.13],[2.06,.136],[2.115,.12],[2.14,.08],[2.15,0]],brass);
  for(const [y,r] of [[.78,.087],[1.015,.116],[1.075,.12],[1.15,.106],[2,.132]]){
    const ring=put(handle,new T.TorusGeometry(r,.008,10,64),bright);
    ring.position.y=-y;ring.rotation.x=Math.PI/2;
  }
  return {
    draw(width,index,scroll,x,y,change,from=index,progress=1){
      const pose=from+(index-from)*progress;
      if(canvas.width!==width||canvas.height!==width)renderer.setSize(width,width,false);
      stack.rotation.set(-.23+scroll*.36+y*.08,-.18+scroll*.45+x*.1,.16-scroll*.37);
      stack.position.set(-.20,.07-.12*scroll,0);
      stack.scale.setScalar(1-.085*Math.abs(scroll)-.04*Math.max(0,x,y));
      const open=1-Math.abs(scroll)*.87;
      cards[0].g.rotation.z=-.32*open;
      cards[0].g.position.set(.15*open,-.06,-.28);
      cards[1].g.rotation.z=.26*open;
      cards[1].g.position.set(-.15*open,.015,-.15);
      cards[2].g.rotation.z=.038*pose+.095*change;
      cards[2].g.position.set(-.14*change,.03*change,.06*change);
      const paper=sheets[index];
      cards[2].face.material.map=paper;
      cards[0].face.material.map=sheets[(index+2)%3];
      cards[1].face.material.map=sheets[(index+1)%3];
      previous.material.map=sheets[from];
      previous.visible=progress<1;
      previous.material.opacity=1-progress;
      const u=Math.min(.54,.28+.39*x+.08*scroll-.046*pose);
      const v=Math.max(-.83,-.29-.56*y+.32*scroll-.065*pose);
      loupe.position.set(u,v,.01+.13*change);
      lens.uniforms.centre.value.set(.5+u/W,.5+v/H);
      lens.uniforms.sheet.value=paper;
      lens.uniforms.progress.value=progress;
      lens.uniforms.lastSheet.value=sheets[from];
      lens.uniforms.glint.value=x-scroll;
      renderer.render(scene,camera);
    },
    dispose(){
      scene.traverse(mesh=>{mesh.geometry?.dispose();mesh.material?.map?.dispose();mesh.material?.dispose()});
      sheets.forEach(map=>map.dispose());
      // CanvasTexture flips its source. Clear upload flags before the next
      // renderer creates its empty 3D textures on this same WebGL context.
      const gl=renderer.getContext();
      if(!gl.isContextLost()){
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
      }
      room.dispose();
      renderer.dispose();
    }
  };
}
