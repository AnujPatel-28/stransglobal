import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// Trace one half of the top petal in primary.svg, measured from its inner tip.
// A raised midrib, cambered faces and rounded edges give it real depth.
function petal(){
  const profile=new T.CurvePath();
  const pt=(x,y)=>new T.Vector2(x/30,(39.8-y)/30);
  profile.add(new T.CubicBezierCurve(pt(0,39.8),pt(4.5,34.7),pt(9.2,28),pt(9.2,21)));
  profile.add(new T.CubicBezierCurve(pt(9.2,21),pt(9.2,12),pt(3,6),pt(0,0)));
  const geo=new T.PlaneGeometry(1,1,80,72);
  const pos=geo.attributes.position;
  for(let row=0;row<=72;row++){
    const t=row/72, p=profile.getPoint(t);
    const s=Math.sin(Math.PI*t);
    for(let col=0;col<=80;col++){
      const a=col/80*Math.PI*2;
      const x=Math.cos(a),z=Math.sin(a);
      const cross=z>0 ? .13*z+.07*(1-Math.abs(x)) : .095*z;
      pos.setXYZ(row*81+col,p.x*x,p.y,.085*s+cross*Math.pow(s,.62));
    }
  }
  geo.computeVertexNormals();
  return geo;
}

export function makeMark(canvas,lights){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.26;
  const scene=new T.Scene();
  const camera=new T.OrthographicCamera(-2.17,2.17,2.17,-2.17,.1,20);
  camera.position.z=7;
  const pmrem=new T.PMREMGenerator(renderer),room=pmrem.fromEquirectangular(lights);
  scene.environment=room.texture;
  pmrem.dispose();lights.dispose();
  const light=(color,intensity,x,y,z)=>{
    const l=new T.DirectionalLight(color,intensity);
    l.position.set(x,y,z);scene.add(l);
  };
  light(0xffebd2,2.4,3,4,4);
  light(0xffceca,2,-3,2,1);
  const root=new T.Group();
  scene.add(root);
  const copper=new T.MeshStandardMaterial({color:0xcd673a,metalness:.83,roughness:.26,side:T.DoubleSide});
  const plum=new T.MeshStandardMaterial({color:0x531932,metalness:.56,roughness:.24,side:T.DoubleSide});
  const shape=petal();
  const petals=Array.from({length:8},(_,i)=>{
    const arm=new T.Group(),mesh=new T.Mesh(shape,i%2?copper:plum);
    arm.rotation.z=-i*Math.PI/4;
    arm.add(mesh);root.add(arm);
    return mesh;
  });
  const gem=new T.Mesh(new RoundedBoxGeometry(.329,.329,.215,3,.04),copper);
  gem.rotation.z=Math.PI/4;
  root.add(gem);
  return {
    draw(width,phase,x,y,open,precise,wave){
      if(canvas.width!==width||canvas.height!==width)renderer.setSize(width,width,false);
      root.rotation.set(-.15+.11*precise+.26*y+phase*.62,-.21+.18*precise+.33*x+phase*.8,.035*(1-precise)+phase*.58);
      root.scale.setScalar(1-Math.abs(phase)*.19);
      gem.rotation.y=phase*1.9;
      petals.forEach((mesh,i)=>{
        const ripple=Math.sin(Math.PI*Math.max(0,Math.min(1,(wave-i*.08)*2.32)));
        mesh.position.y=.34+.105*open+.15*ripple+Math.abs(phase)*(.29+.06*(i%3));
        mesh.position.z=.24*ripple+phase*(i%2?.45:-.42);
        mesh.rotation.x=.16*open+.37*ripple+phase*.41;
        mesh.rotation.y=.12+open*.31+ripple*.7+phase*(i%2?1.1:-1.1);
      });
      renderer.render(scene,camera);
    },
    dispose(){shape.dispose();gem.geometry.dispose();copper.dispose();plum.dispose();room.dispose();renderer.dispose()}
  };
}
