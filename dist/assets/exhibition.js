// The process photos stay in normal document flow. Only the crop moves.
export function exhibition(section,motion){
  section.classList.add('interactive');
  let visible=false,frame=0;
  function update(){
    frame=0;
    const {top,height}=section.getBoundingClientRect();
    const progress=Math.min(1,Math.max(0,(innerHeight-top)/(innerHeight+height)));
    section.style.setProperty('--pan',motion.matches?0:progress-.5);
    section.style.setProperty('--line-open',motion.matches?1:Math.min(1,progress*3));
  }
  function queue(){
    if(visible&&!frame)frame=requestAnimationFrame(update);
  }
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    queue();
  },{rootMargin:'120px'}).observe(section);
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue);
  motion.addEventListener('change',queue);
}
