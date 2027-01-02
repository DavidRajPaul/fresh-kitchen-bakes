// The first visit: a short bakery loader while the kitchen is built, then each treat puts itself together
// and one swipe moves one treat, until all three have been seen. After that the page scrolls as usual.
{
 const root=document.documentElement,veil=document.querySelector('#warming'),born=performance.now()
 const calm=matchMedia('(prefers-reduced-motion: reduce)')
 let leaving=false
 const ready=()=>{window.heroReady=true;schedule()}
 function lift(){
  if(leaving)return;leaving=true
  // seen for a moment at least, and only lifted once the kitchen has drawn
  setTimeout(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{veil.classList.add('done');setTimeout(()=>{veil.remove();ready()},450)})),Math.max(0,800-(performance.now()-born)))
 }
 const watch=new MutationObserver(()=>{if(root.classList.contains('kitchen')||!root.classList.contains('kitchen-wait')){watch.disconnect();lift()}})
 watch.observe(root,{attributes:true,attributeFilter:['class']})
 if(root.classList.contains('kitchen')||!root.classList.contains('kitchen-wait'))lift()
 setTimeout(lift,7000) // never held for long, whatever happens
 for(const type of ['touchmove','wheel'])veil.addEventListener(type,e=>e.preventDefault(),{passive:false})

 // one swipe, one treat
 const guiding=()=>window.heroReady&&!calm.matches&&!formBox.open&&built.some(v=>v<DONE)&&scrollY<length-2
 let last=0,from=null,wheel=0
 const ours=e=>!e.target.closest?.('header,dialog,#warming')// the menu and the form keep their own scrolling
 function step(way){
  const now=performance.now(),at=Math.max(0,Math.min(2,Math.round(scrollY/length*3-.02)))
  if(now-last<600||way>0&&built[at]<DONE)return // let this one finish first
  last=now;const to=at+way
  if(to>2)document.querySelector('#bakes').scrollIntoView({behavior:'smooth'})
  else if(to>=0)scrollTo({top:length*(to+.02)/3,behavior:'smooth'})
 }
 addEventListener('touchstart',e=>{from=e.touches.length===1&&ours(e)?e.touches[0].clientY:null},{passive:true})
 addEventListener('touchmove',e=>{if(from!==null&&e.touches.length===1&&guiding())e.preventDefault()},{passive:false})
 addEventListener('touchend',e=>{if(from===null||!guiding())return;const moved=from-e.changedTouches[0].clientY;from=null;if(Math.abs(moved)>30)step(Math.sign(moved))},{passive:true})
 addEventListener('wheel',e=>{if(e.ctrlKey||!ours(e)||!guiding())return;e.preventDefault();const now=performance.now();if(now-wheel>180&&Math.abs(e.deltaY)>4)step(Math.sign(e.deltaY));wheel=now},{passive:false})
}
