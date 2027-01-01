// Prototype only: ties the website to the kitchen behind it.
{
 const root=document.documentElement,canvas=document.createElement('canvas');canvas.id='kitchen';canvas.setAttribute('aria-hidden','true');document.body.prepend(canvas)
 const calm=matchMedia('(prefers-reduced-motion: reduce)')
 let kitchen=null
 function follow(){
  if(!kitchen||formBox.open)return
  // the kitchen only moves while one treat hands over to the next; after the sweets it just sinks a little
  const length=Math.max(1,document.querySelector('#journey').offsetHeight-document.querySelector('#home').clientHeight),hero=scrollY<=length,rest=Math.max(1,root.scrollHeight-innerHeight-length)
  root.classList.toggle('hero-view',hero)
  kitchen.light(calm.matches?0:Math.min(1,Math.max(0,scrollY/(length+rest))))
  if(hero)return kitchen.hero(calm.matches?0:Math.max(0,scrollY/length)*3)
  kitchen.below(calm.matches?0:Math.min(1,(scrollY-length)/rest))
 }
 addEventListener('scroll',follow,{passive:true});addEventListener('resize',follow)
 let opened;window.kitchenReady=new Promise(r=>opened=r)
 startKitchen(canvas).then(k=>{kitchen=k;opened(k);root.classList.add('kitchen');follow()}).catch(e=>{console.error('kitchen '+(e&&e.stack||e.type||e));canvas.remove()})
 const real=window.ask,close=formBox.close.bind(formBox)
 window.ask=item=>{
  if(formBox.open||!kitchen)return real(item)
  // only the camera moves: she is already at her counter
  root.classList.add('cooking');kitchen.rest(false);kitchen.cook(true);kitchen.fly('counter',calm.matches?1:2000)
  window.kitchenArrive=calm.matches?0:1700
  setTimeout(()=>{real(item);kitchen.baker.call('welcome',window.kitchenArrive)},calm.matches?0:300)
 }
 formBox.close=()=>{close()}
 formBox.addEventListener('close',()=>{root.classList.remove('cooking');kitchen?.cook(false);kitchen?.baker.rest();kitchen?.rest(false);follow();kitchen?.back(calm.matches?1:1500)})
}
