const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const stage=document.querySelector('.model-view');
const photo=stage?.querySelector('button');
if(photo){
  function zoom(on){
    photo.setAttribute('aria-pressed',String(on));
    photo.setAttribute('aria-label',on?'Show full sample image':'Magnify sample image');
  }
  function position(event){
    const b=photo.getBoundingClientRect();
    photo.style.setProperty('--x',(event.clientX-b.left)*100/b.width+'%');
    photo.style.setProperty('--y',(event.clientY-b.top)*100/b.height+'%');
  }
  photo.addEventListener('click',e=>{
    if(e.detail)position(e);
    else {photo.style.removeProperty('--x');photo.style.removeProperty('--y')}
    zoom(photo.getAttribute('aria-pressed')!=='true');
  });
  photo.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'&&photo.getAttribute('aria-pressed')==='true')position(e);
  });
  photo.addEventListener('keydown',e=>{if(e.key==='Escape')zoom(false)});
}
// Let the frame respond to the cursor without altering the image itself.
let over=null;
function release(){
  over?.style.removeProperty('--yaw');
  over?.style.removeProperty('--pitch');
  over=null;
}
document.addEventListener('pointermove',event=>{
  if(reduced.matches || event.pointerType!=='mouse')return;
  const frame=event.target.closest('.grid .object,.gallery .object');
  if(frame!==over)release();
  if(!frame)return;
  over=frame;
  const b=frame.getBoundingClientRect();
  frame.style.setProperty('--yaw',((event.clientX-b.left)/b.width-.5)*8+'deg');
  frame.style.setProperty('--pitch',(.5-(event.clientY-b.top)/b.height)*8+'deg');
},{passive:true});
reduced.addEventListener('change',release);
document.documentElement.addEventListener('pointerleave',release);

// Animate only the selected sample when navigating between pages.
function connectArtwork(transition, url) {
  if (!transition || !url || reduced.matches) return;
  const {origin,pathname}=new URL(url);
  if (origin!==location.origin || !/^\/(products|industries)\//.test(pathname)) return;
  const card=Array.from(document.querySelectorAll('.material')).find(a=>a.pathname===pathname);
  const artwork=(card || stage)?.querySelector('.object');
  if (!artwork) return;
  const rect=artwork.getBoundingClientRect();
  if (!rect.width || rect.bottom<0 || rect.top>innerHeight) return;
  artwork.style.viewTransitionName='specimen';
  transition.finished.finally(()=>artwork.style.removeProperty('view-transition-name'));
}
window.addEventListener('pageswap',event=>connectArtwork(event.viewTransition,event.activation?.entry?.url));
window.addEventListener('pagereveal',event=>connectArtwork(event.viewTransition,window.navigation?.activation?.from?.url));
