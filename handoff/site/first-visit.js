// The first visit: a short bakery loader while the kitchen is built. Then each treat puts itself together
// by itself when you arrive at it. Scrolling is never touched.
{
 const root=document.documentElement,veil=document.querySelector('#warming'),born=performance.now()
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
}
