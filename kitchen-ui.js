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
  if(hero)return kitchen.hero(calm.matches?0:window.heroAt?window.heroAt():Math.max(0,scrollY/length)*3)
  kitchen.below(calm.matches?0:Math.min(1,(scrollY-length)/rest))
 }
 addEventListener('scroll',follow,{passive:true});addEventListener('resize',follow)
 let opened,gaveUp;window.kitchenReady=new Promise((r,j)=>{opened=r;gaveUp=j});window.kitchenReady.catch(()=>{})
 const line=navigator.connection,saving=!!line&&(line.saveData||/2g/.test(line.effectiveType||''))
 Promise.resolve().then(()=>{if(saving)throw 'saving data';return startKitchen(canvas)}).then(k=>{kitchen=k;opened(k);root.classList.add('kitchen');follow()}).catch(e=>{if(!saving)console.error('kitchen '+(e&&e.stack||e.type||e));canvas.remove();root.classList.remove('kitchen-wait');gaveUp(e)})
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
// Phones: she starts large above the form. Scrolling turns her into a chat head that can be dragged anywhere;
// scrolling back to the top sends it home, where it grows into her again.
{
 const small=matchMedia('(max-width:760px),(max-aspect-ratio:1/1)'),calm=matchMedia('(prefers-reduced-motion: reduce)'),touch=matchMedia('(pointer:coarse)')
 const scene=formBox.querySelector('.counter-scene'),scroller=formBox.querySelector('.counter-scroll'),form=formBox.querySelector('form')
 const chat=document.createElement('div'),face=document.createElement('canvas')
 chat.id='bakerHead';chat.setAttribute('aria-hidden','true');chat.append(face);formBox.querySelector('.counter-shell').append(chat)
 const SIZE=122,EDGE=10,BUBBLE=66,mix=(a,b,k)=>a+(b-a)*k,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
 const head={el:face,on:0}
 // what she is saying, as a speech bubble that travels with her
 const bubble=document.createElement('div'),title=document.createElement('strong'),line=document.createElement('span'),greeting=scene.querySelector('.counter-greeting')
 bubble.id='bakerBubble';bubble.setAttribute('aria-hidden','true');bubble.append(title,line);formBox.querySelector('.counter-shell').append(bubble)
 let said=0
 const speak=()=>{title.textContent=greeting.querySelector('strong').textContent;line.textContent=greeting.querySelector('span').textContent;said=performance.now();bubble.classList.remove('pop');void bubble.offsetWidth;bubble.classList.add('pop')
  // the thank-you is her moment: bring her back up to full size for it
  if(formBox.dataset.bakerState==='success')setTimeout(()=>scroller.scrollTo({top:0,behavior:calm.matches?'auto':'smooth'}),700)}
 new MutationObserver(speak).observe(greeting,{childList:true,characterData:true,subtree:true})
 let since=0,pad=null,parked=null,held=null,field=null,moved=false,shown=null,leaving=0,lag=1
 function place(dt,view){
  const on=small.matches&&formBox.open&&document.documentElement.classList.contains('kitchen')
  formBox.toggleAttribute('data-avatar',on)
  if(!on){head.on=0;shown=null;since=0;bubble.style.opacity=0;chat.style.opacity=0;chat.style.pointerEvents='none';if(pad!==null){scroller.style.paddingTop='';pad=null}return}
  const keys=formBox.hasAttribute('data-keyboard'),top=scene.offsetTop,high=keys?0:scene.offsetHeight
  if(pad!==high){const was=pad;pad=high;scroller.style.paddingTop=high+'px';if(was!==null)scroller.scrollTop=Math.max(0,scroller.scrollTop+high-was)}
  if(!view)return
  const typing=!!field&&touch.matches,box=formBox.getBoundingClientRect(),{cv,at}=view,on_=cv.getBoundingClientRect()
  let p=typing||keys?1:clamp(scroller.scrollTop/170);if(calm.matches)p=p>.5?1:0
  lag+=(p-lag)*Math.min(1,dt*12);const e=lag*lag*(3-2*lag)
  // where the head rests: where it was dragged to, otherwise the top corner
  const rest=parked||{x:box.width-SIZE/2-EDGE,y:top+SIZE/2+BUBBLE} // room for the bubble above her
  let to={x:rest.x,y:rest.y}
  if(typing&&!held&&!moved){// the keyboard may hide the top of the page, so she sits just above the box being typed in
   const label=(field.closest('label')||field).getBoundingClientRect();to={x:rest.x<box.width/2?SIZE/2+EDGE:box.width-SIZE/2-EDGE,y:label.top-box.top-SIZE/2-6}}
  to.x=clamp(to.x,SIZE/2+4,box.width-SIZE/2-4);to.y=clamp(to.y,top+SIZE/2+4,box.height-SIZE/2-4)
  // her place in the kitchen, the same framing as the head's own picture
  const c=at(1.14),side=at(.634).y-at(1.647).y,from={x:on_.left+c.x-box.left,y:on_.top+c.y-box.top,s:side}
  if(held)shown={...held,s:SIZE}
  else{const want={x:mix(from.x,to.x,e),y:mix(from.y,to.y,e),s:mix(from.s,SIZE,e)},k=!shown||lag<.98?1:Math.min(1,dt*14);shown=shown?{x:mix(shown.x,want.x,k),y:mix(shown.y,want.y,k),s:mix(shown.s,want.s,k)}:want}
  head.on=lag;const {x,y,s}=shown,ring=clamp(lag*1.6-.3)
  Object.assign(chat.style,{width:s+'px',height:s+'px',transform:`translate(${x-s/2}px,${y-s/2}px)`,opacity:lag>.01?1:0,pointerEvents:lag>.9?'auto':'none',borderRadius:mix(24,50,clamp(lag*1.6))+'%',background:`rgba(246,214,170,${ring})`,boxShadow:`0 0 0 ${3*ring}px #fff4dc,0 ${8*ring}px ${22*ring}px rgba(15,4,2,${.55*ring})`})
  // large, she speaks from beside her shoulder; as a chat head, from just above it
  if(!since)since=performance.now()
  const bw=bubble.offsetWidth,bh=bubble.offsetHeight,small_=lag>.5,below=y-s/2-bh-10<4,left=x<box.width/2
  const bx=mix(clamp(x+s*.2,8,box.width-bw-8),clamp(left?x-s/2:x+s/2-bw,8,box.width-bw-8),e)
  const by=mix(clamp(y+s*.04,top+8,Math.max(top+8,top+scene.offsetHeight-bh-8)),below?y+s/2+10:y-s/2-bh-10,e)
  bubble.dataset.tail=small_?(below?'up':'down'):'side'
  bubble.style.transform=`translate(${bx}px,${by}px)`;bubble.style.setProperty('--tail',clamp(x-bx,18,Math.max(18,bw-18))+'px')
  // while typing she says it, then gets out of the way of the form
  const now=performance.now(),quiet=(typing||keys)&&now-said>3200,ready=now-since>2600
  bubble.style.opacity=ready&&!quiet?1:0
 }
 // dragging: it follows the finger, then settles against the nearer side
 let grab=null
 chat.addEventListener('pointerdown',e=>{if(!shown)return;e.preventDefault();chat.setPointerCapture(e.pointerId);grab={dx:e.clientX-shown.x,dy:e.clientY-shown.y};held={x:shown.x,y:shown.y};chat.classList.add('held')})
 chat.addEventListener('pointermove',e=>{if(!grab)return;const b=formBox.getBoundingClientRect();held={x:clamp(e.clientX-grab.dx,SIZE/2+4,b.width-SIZE/2-4),y:clamp(e.clientY-grab.dy,scene.offsetTop+SIZE/2+4,b.height-SIZE/2-4)}})
 const drop=()=>{if(!grab)return;const b=formBox.getBoundingClientRect();parked={x:held.x<b.width/2?SIZE/2+EDGE:b.width-SIZE/2-EDGE,y:held.y};grab=held=null;moved=true;chat.classList.remove('held')}
 chat.addEventListener('pointerup',drop);chat.addEventListener('pointercancel',drop)
 // a tap on the head must not close the keyboard
 chat.addEventListener('mousedown',e=>e.preventDefault())
 const typed=el=>el.matches('textarea,input:not([type=date]):not([type=hidden])')
 form.addEventListener('focusin',e=>{clearTimeout(leaving);if(typed(e.target)){field=e.target;moved=false}else field=null})
 form.addEventListener('focusout',()=>{clearTimeout(leaving);leaving=setTimeout(()=>{if(!form.contains(document.activeElement))field=null},250)})
 speak()
 window.kitchenReady.then(kitchen=>{kitchen.portrait(head);kitchen.avatar((dt,cv,at)=>{if(formBox.open)place(dt,{cv,at})})},()=>{})
 addEventListener('resize',()=>{if(parked&&formBox.open)parked.x=parked.x<formBox.clientWidth/2?SIZE/2+EDGE:formBox.clientWidth-SIZE/2-EDGE;place(0)})
 formBox.addEventListener('close',()=>{field=parked=held=grab=null;lag=0;place(0)})
}
