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
  root.classList.add('cooking');kitchen.rest(false);kitchen.cook(true);kitchen.fly('counter',calm.matches?1:1500)
  window.kitchenArrive=calm.matches?0:1250
  setTimeout(()=>{real(item);kitchen.baker.call('welcome',window.kitchenArrive)},calm.matches?0:300)
 }
 formBox.close=()=>{close()}
 formBox.addEventListener('close',()=>{root.classList.remove('cooking');kitchen?.cook(false);kitchen?.baker.rest();kitchen?.rest(false);follow();kitchen?.back(calm.matches?1:1200)})
}
// Phones: she starts large above the form, and as the form is scrolled up she shrinks into a round picture that stays on top.
{
 const small=matchMedia('(max-width:760px),(max-aspect-ratio:1/1)'),calm=matchMedia('(prefers-reduced-motion: reduce)')
 const shell=formBox.querySelector('.counter-shell'),scene=formBox.querySelector('.counter-scene'),scroller=formBox.querySelector('.counter-scroll')
 const dock=document.createElement('div'),round=document.createElement('canvas')
 dock.id='bakerDock';round.id='bakerAvatar';dock.setAttribute('aria-hidden','true');round.setAttribute('aria-hidden','true');round.width=round.height=360
 shell.append(dock,round)
 const ink=round.getContext('2d'),mix=(a,b,k)=>a+(b-a)*k,clamp=v=>Math.min(1,Math.max(0,v))
 let pad=null,view=null
 function place(){
  const on=small.matches&&formBox.open&&document.documentElement.classList.contains('kitchen')
  formBox.toggleAttribute('data-avatar',on)
  if(!on){if(pad!==null){scroller.style.paddingTop='';scroller.style.scrollPaddingTop='';pad=null}return}
  const typing=formBox.hasAttribute('data-keyboard'),band=typing?84:124,size=typing?70:104,top=scene.offsetTop,high=typing?band:scene.offsetHeight
  if(pad!==high){const was=pad;pad=high;scroller.style.paddingTop=high+'px';scroller.style.scrollPaddingTop=band+'px'
   if(was!==null)scroller.scrollTop=Math.max(0,scroller.scrollTop+high-was)
   const field=document.activeElement;if(typing&&formBox.contains(field)&&field.matches('input,textarea,select'))requestAnimationFrame(()=>(field.closest('label')||field).scrollIntoView({block:'nearest'}))}
  let p=typing?1:clamp(scroller.scrollTop/Math.max(170,high-band));if(calm.matches)p=p>.5?1:0
  const e=p*p*(3-2*p),cover=typing?band:Math.max(band,high-scroller.scrollTop)
  dock.style.top=top+'px';dock.style.height=cover+'px';dock.style.opacity=clamp(p*2.5)
  formBox.style.setProperty('--fold',p)
  if(!view){round.style.opacity=0;return}
  const box=formBox.getBoundingClientRect(),{cv,at}=view,on_=cv.getBoundingClientRect()
  // the part of the kitchen she is in, closing in on her face and notepad as the circle forms
  const span=mix(.86,.66,e),mid=mix(1.2,1.24,e),c=at(mid),side=at(mid-span/2).y-at(mid+span/2).y
  const from={x:on_.left+c.x-box.left,y:on_.top+c.y-box.top,s:side},to={x:box.width/2,y:top+band/2,s:size}
  const s=mix(from.s,to.s,e),x=mix(from.x,to.x,e),y=mix(from.y,to.y,e)
  Object.assign(round.style,{width:s+'px',height:s+'px',transform:`translate(${x-s/2}px,${y-s/2}px)`,borderRadius:mix(18,50,clamp(p*1.6))+'%',opacity:calm.matches?p:clamp(p/.06)})
  const k=cv.width/on_.width
  ink.clearRect(0,0,360,360);ink.drawImage(cv,(c.x-side/2)*k,(c.y-side/2)*k,side*k,side*k,0,0,360,360)
 }
 window.kitchenReady.then(kitchen=>kitchen.avatar((cv,at)=>{view={cv,at};if(formBox.open)place()}))
 scroller.addEventListener('scroll',place,{passive:true});addEventListener('resize',place)
 new MutationObserver(()=>requestAnimationFrame(place)).observe(formBox,{attributes:true,attributeFilter:['open','data-keyboard']})
 formBox.addEventListener('close',()=>{view=null;place()})
}
