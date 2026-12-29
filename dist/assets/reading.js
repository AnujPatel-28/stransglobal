// A projected stack of curved leaves. Each leaf pivots around the same spine.
function sketch(canvas, yaw, pitch, page){
  const g=canvas.getContext('2d');
  if(!g)return;
  const w=canvas.width,h=canvas.height;
  g.clearRect(0,0,w,h);
  g.lineJoin='round';
  function point(x,y,z){
    const u=x*Math.cos(yaw)+z*Math.sin(yaw);
    const d=z*Math.cos(yaw)-x*Math.sin(yaw);
    const scale=216/(1-(d*Math.cos(pitch)+y*Math.sin(pitch))*.135);
    return [w*.50+u*scale,h*.62+(d*Math.sin(pitch)-y*Math.cos(pitch))*scale];
  }
  const thin=canvas.clientWidth<210;
  function leaf(side,t,turn=0){
    function edge(u,v){
      const a=t*.24+turn*(Math.PI-.47);
      const bend=Math.sin(Math.PI*u)*(.052+.13*t);
      const r=u*1.17;
      return point(side*(r*Math.cos(a)-bend*Math.sin(a)),r*Math.sin(a)+bend*Math.cos(a)+t*.055,v*.69);
    }
    g.beginPath();
    g.moveTo(...edge(0,-1));
    for(let i=1;i<=22;i++)g.lineTo(...edge(i/22,-1));
    for(let i=22;i>=0;i--)g.lineTo(...edge(i/22,1));
    g.closePath();
    const shade=g.createLinearGradient(...edge(0,0),...edge(1,0));
    shade.addColorStop(0,'#dbb497');
    shade.addColorStop(.26,'#fffcf6');
    shade.addColorStop(1,'#f6e5d2');
    g.fillStyle=t===0?'#75312a':shade;
    g.strokeStyle=t===0?'#843923':'#b36b4b';
    g.lineWidth=t===0?4.4:(thin?2.7:1.5);
    g.fill();g.stroke();
  }
  for(const side of [-1,1]){
    for(let i=0;i<=13;i++)leaf(side,i/13);
  }
  // Leave a small fan of sheets aloft, even at rest.
  const spread=Array.from({length:6},(_,i)=>smoothTurn((i+page*2)%6/6));
  function smoothTurn(t){return t*t*(3-2*t)}
  for(const angle of spread.sort((a,b)=>Math.abs(b-.5)-Math.abs(a-.5))){
    leaf(1,1,angle);
  }
}

export function reading(motion){
  const journal=document.getElementById('insights');
  const shelf=document.querySelector('.shelf');
  const books=[...shelf.querySelectorAll('.volume')];
  const guide=document.querySelector('#questions');
  const canvas=guide.querySelector('canvas');
  const details=[...guide.querySelectorAll('details')];
  const visible=new Set();
  const clamp=t=>Math.max(0,Math.min(t,1));
  const smooth=t=>clamp(t)**2*(3-2*clamp(t));
  let frame=0,previous=0,selected=0,page=0,dx=0,dy=0,x=0,y=0,active=null;
  function queue(){
    if(!frame&&!document.hidden&&visible.size)frame=requestAnimationFrame(paint);
  }
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.isIntersecting)visible.add(entry.target);
      else visible.delete(entry.target);
    }
    queue();
  },{rootMargin:'160px'});
  const resize=new ResizeObserver(queue);
  for(const el of [journal,guide]){
    observer.observe(el);
    resize.observe(el);
    el.addEventListener('pointermove',e=>{
      if(motion.matches||e.pointerType!=='mouse')return;
      active=el===guide?guide:e.target.closest('.volume');
      if(!active)return reset();
      const box=active.getBoundingClientRect();
      dx=2*clamp((e.clientX-box.left)/box.width)-1;
      dy=2*clamp((e.clientY-box.top)/box.height)-1;
      queue();
    },{passive:true});
    el.addEventListener('pointerleave',reset);
  }
  function reset(){dx=dy=0;queue()}
  function paint(now){
    frame=0;
    const still=motion.matches;
    const speed=still?1:1-Math.exp(-Math.min(now-previous,64)/125);
    previous=now;
    x+=(dx-x)*speed;y+=(dy-y)*speed;page+=(selected-page)*speed;
    const start=journal.getBoundingClientRect().top,range=shelf.getBoundingClientRect(),q=guide.getBoundingClientRect();
    if(visible.has(journal)||still){
      const arrival=still?1:smooth((innerHeight-start)/(innerHeight*.64));
      journal.style.setProperty('--arrival',arrival);
      journal.style.setProperty('--curve',Math.sin(arrival*Math.PI));
      const small=innerWidth<=760;
      const positions=small?books.map(book=>book.getBoundingClientRect()):[];
      const exit=still?0:smooth(-range.top/range.height);
      books.forEach((book,i)=>{
        const turn=still?0:1-smooth((innerHeight-range.top-(small?0:i*22))/Math.min(range.height*.91,innerHeight*.62));
        const position=small?(positions[i].left+positions[i].width/2)/innerWidth-.5:0;
        book.style.setProperty('--turn',turn);
        book.style.setProperty('--recede',exit);
        book.style.setProperty('--dx',still?0:small?-Math.max(-1,Math.min(position,1)):active===book?x:0);
        book.style.setProperty('--dy',!still&&active===book?y:0);
      });
    }
    if(visible.has(guide)||still){
      guide.style.setProperty('--read',still?1:smooth((innerHeight-q.top)/(innerHeight*.55)));
      const progress=still ? .5 : smooth((innerHeight-q.top)/(innerHeight+q.height));
      const hover=active===guide&&!still;
      sketch(canvas,-.6+.6*progress+(hover?x*.22:0),.5+(hover?y*.12:0),still?0:page*.56+progress*1.1);
    }
    if(!still&&Math.abs(dx-x)+Math.abs(dy-y)+Math.abs(page-selected)>.001)queue();
  }
  details.forEach((item,index)=>item.addEventListener('toggle',()=>{
    selected=item.open?index:Math.max(0,details.findLastIndex(d=>d.open));
    queue();
  }));
  shelf.addEventListener('scroll',queue,{passive:true});
  for(const event of ['scroll','resize','pageshow'])window.addEventListener(event,queue,{passive:true});
  document.addEventListener("visibilitychange",queue);
  motion.addEventListener('change',reset);
}
