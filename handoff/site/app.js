const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const groups=[['Celebration cakes',[7,8,9,12,13,10,3]],['Cookies',[19,15]],['Indian sweets',[20,1,0,2,22,23,24]],['Cupcakes',[16,17]],['Christmas cakes',[21,26,25]],['Savouries',[18]]]
const motion=matchMedia('(prefers-reduced-motion: reduce)'),steps=all('#steps button'),rig=$('#rig')
const clamp=v=>Math.max(0,Math.min(1,v)),ease=v=>v*v*(3-2*v),between=(p,a,b)=>ease(clamp((p-a)/(b-a)))
const chapters=[
 {title:'Celebration <i>cakes.</i>',label:'Explore cakes',copy:['Make your sweetest memories with a cake made just for you.','From favourite flavours to personal designs, every cake tells your story.','Made-to-order cakes for birthdays, anniversaries and milestones.'],sprites:[
 ['tier2',290,126,365,-14,.72,280,371,0,1,.04],
 ['cream',290,425,265,12,.70,280,285,0,1,.13],
 ['ganache',290,136,176,-9,.72,280,197,0,1,.24],
 ['garnish',265,340,66,7,.62,280,121,0,1,.43],
 ['berry',100,480,115,20,.83,232,118,-16,.68,.53],
 ['berryhalf',105,99,60,-24,.77,327,120,12,.65,.57],
 ['curls',105,444,383,24,.72,350,133,8,.60,.61]]},
 {title:'Chocolate chip <i>cookies.</i>',label:'Explore cookies',copy:['Golden cookies and little bites of chocolate.','A thoughtful treat for little celebrations and big milestones.','Personalised cookies for celebrations and gifting.'],sprites:[
 ['cookie2',315,152,335,-16,.72,280,347,-4,1,.04],
 ['cookie1',315,419,237,14,.70,277,270,4,1,.18],
 ['cookie0',315,171,112,-12,.72,282,194,-5,1,.33],
 ['chips',93,450,92,14,.90,178,385,14,.76,.51],
 ['chocolate',94,70,238,-22,.85,392,374,-19,.70,.59],
 ['chips',65,464,366,-20,.9,406,393,22,.65,.63]]},
 {title:'Indian <i>sweets.</i>',label:'Explore Indian sweets',copy:['Ladoos and gulab jamun, festive favourites.','A taste of tradition to share with the people you love.','Traditional sweets for your celebrations and sharing.'],sprites:[
 ['bowl',322,280,350,0,.68,280,253,0,1,.07],
 ['ladoo',122,107,109,-14,1,147,365,-8,1,.18],
 ['jamun',122,449,105,15,1,414,362,10,1,.31],
 ['ladoo',90,395,221,-10,.90,225,145,5,.74,.45],
 ['jamun',85,165,210,18,.91,345,148,-10,.76,.53],
 ['pistachio',77,280,64,-14,.8,277,407,4,.83,.62]]}
]
const built=[0,0,0],DONE=.82,BUILD=1500 // each treat puts itself together once, in its own time, and stays whole until the page reloads
let activeChapter=0,lastPhase=-1,progress=0,target=0,length=1,raf=0,prior=performance.now(),visible=true
const scenes=chapters.map((c,i)=>{
 const group=document.createElement('div');group.className='food-scene';group.setAttribute('aria-hidden','true');rig.append(group)
 if(i===0){const plate=document.createElement('div');plate.className='cake-plate';group.append(plate)}
 return {group,plate:group.querySelector('.cake-plate'),sprites:c.sprites.map((data,j)=>{const img=new Image();img.src=data[0]+'.webp';img.alt='';img.width=data[1];img.className='ingredient ingredient-'+data[0];group.append(img);return {img,data,j}})}
})
function showCopy(i,p){
 const phase=p<.28?0:p<.74?1:2
 if(i!==activeChapter||phase!==lastPhase){
 const changed=i!==activeChapter||lastPhase<0
 activeChapter=i;lastPhase=phase
 const c=chapters[i],heading=$('#story-copy h1')
 if(changed){heading.innerHTML=c.title;$('#explore').textContent=c.label}
 $('#phase-copy').textContent=c.copy[phase]
 if(!motion.matches){if(changed)heading.animate([{opacity:.2,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:300});$('#phase-copy').animate([{opacity:.2,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:250})}
 steps.forEach((b,j)=>b.setAttribute('aria-current',i===j?'step':'false'))
 }
 $('#hint').textContent=i===2&&p>=1?'View collections':i===0?'Scroll to discover':'Keep scrolling'
}
function render(p,now){
 const index=Math.min(2,Math.floor(p)),local=p-index,r=motion.matches
 const current=r?1:built[index]/DONE
 const t=now/1000
 scenes.forEach(({group,sprites,plate},i)=>{
 const rel=p-i,enter=i===0?1:between(rel,-.035,.015),exit=i===2?0:between(rel,.86,.99)
 const opacity=enter*(1-exit)
 const q=r?1:built[i]
 group.style.opacity=opacity;group.style.visibility=opacity>.002?'visible':'hidden'
 group.style.transform='translate3d('+((-1+enter)*70+exit*75)+'px,'+(-exit*34)+'px,0) scale('+(1-.10*exit-.055*(1-enter))+')'
 if(opacity<=.002)return
 const finish=between(q,.02,.77)
 if(plate){plate.style.opacity=between(q,.08,.45);plate.style.transform='translate(-50%,-50%) scale('+(.72+.28*finish)+')'}
 sprites.forEach(({img,data,j})=>{
 const [file,w,x0,y0,a0,s0,x1,y1,a1,s1,delay]=data
 const v=between(q,delay,Math.min(.79,delay+.28)),float=(1-v)*(r?0:1)
 const arc=Math.sin(v*Math.PI)*(j%2?14:-14),wave=Math.sin(t*1.15+j*1.8+i)
 const x=x0+(x1-x0)*v+wave*4*float+arc
 const y=y0+(y1-y0)*v+Math.cos(t*1.4+j*1.55)*5*float-Math.abs(arc)*.5
 const a=a0+(a1-a0)*v+wave*2.1*float
 const scale=s0+(s1-s0)*v
 img.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) rotate('+a+'deg) scale('+scale+')'
 // The loose sweets behind the serving bowl settle into the existing pile.
 img.style.opacity=i===2&&j>=3&&j<=4?1-between(q,.62,.81):1
 })
 })
 showCopy(index,current)
 $('#home').style.setProperty('--heat',between(p,.91,1.05));$('#home').style.setProperty('--honey',between(p,1.91,2.05));$('#home').style.setProperty('--spot','70%')
 $('#track').style.width=(100*(index+clamp(current))/3)+'%'
}
function tick(now){
 const dt=Math.min(50,Math.max(0,now-prior)),k=motion.matches?1:1-Math.exp(-dt/65);prior=now;progress+=(target-progress)*k
 if(Math.abs(target-progress)<.0001)progress=target
 const at=Math.min(2,Math.floor(progress));if(window.heroReady&&visible)built[at]=Math.min(DONE,built[at]+dt/BUILD*DONE)
 render(progress,now);raf=0
 if(visible&&!motion.matches&&(Math.abs(progress-target)>.0001||built[Math.min(2,Math.floor(progress))]<DONE))schedule()
}
function schedule(){if(!raf)raf=requestAnimationFrame(tick)}
// Treats assemble by themselves, so each one gets only half a screen of scrolling, and the first scroll already
// brings in the next. `s` counts those half screens; the result is where the show is, from 0 to 3.
let stretch=1
function heroWarp(s){
 if(s>=1.78)return 2.3
 const k=Math.floor(s),f=s-k
 if(f<.08)return k?k+.3:.1
 return f<=.68?k+.86+(f-.08)/.6*.16:k+1.3
}
window.heroAt=()=>heroWarp(Math.max(0,scrollY)/stretch)
function scrollStage(){target=motion.matches?target:window.heroAt();visible=scrollY<=length+20;schedule()}
function sizeRig(){const art=$('#art');rig.style.setProperty('--rig-scale',Math.max(.05,Math.min(art.clientWidth/560,art.clientHeight/455)))}
new ResizeObserver(sizeRig).observe($('#art'))
function measure(){
 const vh=Math.round(window.visualViewport?.height||innerHeight)
 document.documentElement.style.setProperty('--actual-vh',vh+'px')
 sizeRig()
 stretch=Math.max(1,vh*.5)
 $('#journey').style.cssText=motion.matches?'':'min-height:0;height:'+Math.round($('#home').clientHeight+stretch*2.35)+'px'
 length=Math.max(1,$('#journey').offsetHeight-$('#home').clientHeight)
 scrollStage();progress=target;schedule()
}
measure();addEventListener('resize',measure);window.visualViewport?.addEventListener('resize',measure);motion.onchange=measure;addEventListener('scroll',scrollStage,{passive:true})
function jump(i){
 if(i>2){$('#bakes').scrollIntoView({behavior:motion.matches?'auto':'smooth'});return}
 if(motion.matches){target=i+.999;progress=target;schedule();$('#journey').scrollIntoView();return}
 scrollTo({top:i*stretch*.9,behavior:'smooth'})
}
$('#skip-journey').onclick=e=>{e.preventDefault();$('#bakes').scrollIntoView({behavior:'instant'});history.replaceState(null,'','#bakes')}
steps.forEach((b,i)=>b.onclick=()=>jump(i))
$('#next').onclick=()=>jump(activeChapter+1)
$('header').onclick=e=>{const open=e.target.closest('#menu')&&!$('nav').classList.contains('open');$('nav').classList.toggle('open',!!open);$('#menu').setAttribute('aria-expanded',!!open)}
const names=[
 "Gulab jamun",
 "Ladoo",
 "Cherry-topped sweets",
 "Rainbow birthday cake",
 "Unicorn cake",
 "Blue car cake",
 "Chocolate chip cookies",
 "Tiered floral birthday cake",
 "Fairytale castle cake",
 "Spider-themed birthday cake",
 "Blue car cake",
 "Blue car cake",
 "Rainbow cake",
 "Unicorn cake",
 "Rolled pastries",
 "Chocolate chip cookies",
 "Red velvet cupcake",
 "Celebration cupcakes",
 "Murukku",
 "Heart cookies",
 "Rasamalai",
 "Round cashew plum cake",
 "Palkova",
 "Crescent pastries",
 "Badusha",
 "Rasa Malai Cake",
 "Rectangular cashew plum cake"
]
const form=$('#formBox form'),phone=$('#phoneNumber'),country=$('#countryCode')
// International calling codes are separate from the local number; shared codes are not guessed.
const callingCodes='CA:1 US:1 IN:91 GB:44 AU:61 NZ:64 AE:971 SG:65 MY:60 LK:94 BD:880 PK:92 NP:977 AF:93 AL:355 DZ:213 AS:1 AD:376 AO:244 AI:1 AG:1 AR:54 AM:374 AW:297 AT:43 AZ:994 BS:1 BH:973 BB:1 BY:375 BE:32 BZ:501 BJ:229 BM:1 BT:975 BO:591 BA:387 BW:267 BR:55 BN:673 BG:359 BF:226 BI:257 KH:855 CM:237 CV:238 KY:1 CF:236 TD:235 CL:56 CN:86 CO:57 KM:269 CG:242 CD:243 CK:682 CR:506 CI:225 HR:385 CU:53 CY:357 CZ:420 DK:45 DJ:253 DM:1 DO:1 EC:593 EG:20 SV:503 GQ:240 ER:291 EE:372 ET:251 FK:500 FO:298 FJ:679 FI:358 FR:33 GF:594 PF:689 GA:241 GM:220 GE:995 DE:49 GH:233 GI:350 GR:30 GL:299 GD:1 GP:590 GU:1 GT:502 GN:224 GW:245 GY:592 HT:509 HN:504 HK:852 HU:36 IS:354 ID:62 IR:98 IQ:964 IE:353 IL:972 IT:39 JM:1 JP:81 JO:962 KZ:7 KE:254 KI:686 KP:850 KR:82 KW:965 KG:996 LA:856 LV:371 LB:961 LS:266 LR:231 LY:218 LI:423 LT:370 LU:352 MO:853 MG:261 MW:265 MV:960 ML:223 MT:356 MH:692 MQ:596 MR:222 MU:230 YT:262 MX:52 FM:691 MD:373 MC:377 MN:976 ME:382 MS:1 MA:212 MZ:258 MM:95 NA:264 NR:674 NL:31 NC:687 NI:505 NE:227 NG:234 NU:683 NF:672 MK:389 MP:1 NO:47 OM:968 PW:680 PS:970 PA:507 PG:675 PY:595 PE:51 PH:63 PL:48 PT:351 PR:1 QA:974 RE:262 RO:40 RU:7 RW:250 BL:590 SH:290 KN:1 LC:1 MF:590 PM:508 VC:1 WS:685 SM:378 ST:239 SA:966 SN:221 RS:381 SC:248 SL:232 SK:421 SI:386 SB:677 SO:252 ZA:27 SS:211 ES:34 SD:249 SR:597 SZ:268 SE:46 CH:41 SY:963 TW:886 TJ:992 TZ:255 TH:66 TL:670 TG:228 TK:690 TO:676 TT:1 TN:216 TR:90 TM:993 TC:1 TV:688 UG:256 UA:380 UY:598 UZ:998 VU:678 VA:39 VE:58 VN:84 VG:1 VI:1 WF:681 YE:967 ZM:260 ZW:263 AX:358 GG:44 IM:44 JE:44 BQ:599 CW:599 SX:1 XK:383'.split(' ').map(s=>s.split(':'))
const dialCodes=[...new Set(callingCodes.map(([,code])=>code))].sort((a,b)=>b.length-a.length)
function normalizePhone(raw,region){
 const value=raw.trim(),international=value.startsWith('+')
 if(!/^\+?[\d\s().-]+$/.test(value))return null
 const digits=value.replace(/\D/g,'')
 let code='1',local=digits,selected=region
 if(international){
  code=dialCodes.find(prefix=>digits.startsWith(prefix))
  if(!code)return null
  local=digits.slice(code.length)
  if(code!=='1')selected='OTHER'
 }else if(region==='OTHER')return null
 if(local.length<5||digits.length+(international?0:code.length)>15||(code==='1'&&local.length!==10))return null
 const label=selected==='CA'?'Canada':selected==='US'?'United States':'International'
 return {region:selected,formatted:'+'+code+' '+local+' ('+label+')'}
}
for(const [label,iso] of [['+1 · Canada','CA'],['+1 · United States','US'],['Other / international','OTHER']])country.add(new Option(label,iso))
country.value='CA'
function phoneHelp(){const iso=country.value;$('#phoneHelp').textContent=iso==='OTHER'?'Enter the full international number, including + and country code.':'Enter your 10-digit phone number, or paste a complete international number.';phone.placeholder=iso==='OTHER'?'+91 98765 43210':'905 555 0123'}
function detectInternational(){const value=normalizePhone(phone.value,country.value);if(value&&value.region!==country.value){country.value=value.region;phoneHelp()}}
phone.addEventListener('input',()=>phone.setCustomValidity(''))
phone.addEventListener('blur',detectInternational);country.addEventListener('change',()=>{phone.setCustomValidity('');phoneHelp()})
phoneHelp()
const inquiryFallback=$('#inquiryFallback'),inquiryStatus=$('#inquiryStatus'),inquirySuccess=$('#inquirySuccess'),sendInquiry=$('#sendInquiry'),inquiryBox=$('#formBox')
const INQUIRY_ENDPOINT=new URL('api/inquiry',document.baseURI)
let challengeToken='',widgetId=null,challengeLoading=null,lastAttempt=null
function resetChallenge(){
 challengeToken=''
 if(widgetId!==null&&window.turnstile)window.turnstile.reset(widgetId)
}
async function prepareChallenge(){
 if(widgetId!==null)return
 if(challengeLoading)return challengeLoading
 challengeLoading=(async()=>{
  const res=await fetch(INQUIRY_ENDPOINT,{cache:'no-store',signal:AbortSignal.timeout(10000)})
  if(!res.ok)throw Error('not configured')
  const config=await res.json()
  if(typeof config.siteKey!=='string'||!config.siteKey)throw Error('not configured')
  if(!window.turnstile){
   await new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    script.async=true
    const timeout=setTimeout(()=>{script.remove();reject(Error('challenge timeout'))},15000)
    script.onload=()=>{clearTimeout(timeout);resolve()}
    script.onerror=()=>{clearTimeout(timeout);script.remove();reject(Error('challenge unavailable'))}
    document.head.append(script)
   })
  }
  widgetId=window.turnstile.render('#inquiryChallenge',{
   sitekey:config.siteKey,action:'bakery_inquiry',size:'flexible','response-field':false,
   callback:token=>{challengeToken=token},
   'expired-callback':()=>{challengeToken=''},
   'error-callback':()=>{challengeToken='';if(!inquirySending&&inquiryBox.open&&!form.hidden)reportInquiry('The security check could not load. Please retry or email the bakery.',true);return true}
  })
 })()
 try{await challengeLoading}finally{challengeLoading=null}
}
function showChallenge(){
 prepareChallenge().catch(()=>{if(!inquirySending)reportInquiry('Online inquiries are temporarily unavailable. Please retry or email the bakery.',true)})
}
let inquirySending=false
const bakerCounter=window.createBakerCounter?.(inquiryBox,form)
function reportInquiry(message,offerContact=false){inquiryStatus.textContent=message;inquiryStatus.hidden=!message;inquiryFallback.hidden=!offerContact}
function ask(item){
 if(!inquirySending){$('#treat').value=item||'Custom request';form.hidden=false;inquirySuccess.hidden=true;reportInquiry('')}
 if(!inquiryBox.open){
  inquiryBox.showModal()
  bakerCounter?.open(inquirySending?'sending':'welcome')
 }
 if(!inquirySending){bakerCounter?.refresh();showChallenge()}
}
form.onsubmit=async e=>{
 e.preventDefault();if(inquirySending)return
 const normalized=normalizePhone(phone.value,country.value)
 if(!normalized){phone.setCustomValidity(country.value==='OTHER'?'Enter a full international phone number beginning with +.':'Enter a valid 10-digit phone number.');phone.reportValidity();return}
 country.value=normalized.region;phoneHelp();phone.setCustomValidity('')
 const data=Object.fromEntries(new FormData(form))
 data['Phone number']=normalized.formatted
 if(!challengeToken){
  reportInquiry('Please complete the security check before sending.',true)
  showChallenge();return
 }
 const fingerprint=JSON.stringify(data)
 if(!lastAttempt||lastAttempt.fingerprint!==fingerprint)lastAttempt={fingerprint,id:crypto.randomUUID()}
 const id=lastAttempt.id
 inquirySending=true;sendInquiry.disabled=true;sendInquiry.textContent='Sending…';reportInquiry('Sending your inquiry. Please wait.');bakerCounter?.sending()
 const controls=[...form.querySelectorAll('input,select,textarea')].filter(el=>!el.disabled)
 controls.forEach(el=>el.disabled=true)
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),32000)
 try{
  const response=await fetch(INQUIRY_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({...data,id,token:challengeToken}),signal:controller.signal})
  const result=await response.json()
  if(response.ok&&result.ok===true&&result.id===id){
   lastAttempt=null;form.reset();country.value='CA';phoneHelp();reportInquiry('');form.hidden=true;inquirySuccess.hidden=false;$('#inquiryReference').textContent='Reference: '+id;bakerCounter?.success();inquiryBox.querySelector('.counter-scroll').scrollTop=0;inquirySuccess.focus()
  }else if(result.code==='verification'){
   reportInquiry('Please complete the refreshed security check and try again.')
  }else if(result.code==='limit'||result.code==='not_configured'){
   reportInquiry('Online inquiries are temporarily unavailable. Your details are still here. Please retry or email the bakery.',true)
  }else if(result.code==='invalid'){
   reportInquiry('Please check your contact and order details and try again.')
  }else{
   reportInquiry('We could not confirm your inquiry. Your details have been kept. Retry without changing them to avoid a duplicate, or email the bakery and mention your reference: '+id,true)
  }
 }catch(err){
  reportInquiry('We could not confirm your inquiry. Your details have been kept. Retry without changing them to avoid a duplicate, or email the bakery and mention your reference: '+id,true)
 }finally{
  clearTimeout(timer);inquirySending=false;sendInquiry.disabled=false;sendInquiry.textContent='Send inquiry';controls.forEach(el=>el.disabled=false);resetChallenge();if(!inquirySuccess.hidden)bakerCounter?.success();else bakerCounter?.error()
 }
}
$('#doneInquiry').onclick=()=>inquiryBox.close()
// Native option groups keep category enquiries separate from specific products.
function inquiryOptions(groups,names){
 return groups.map(([category,ids])=>({
  category,
  options:[{label:'General '+category.toLowerCase()+' enquiry',value:category},
   ...[...new Set(ids.map(id=>names[id]))].map(name=>({label:name,value:name}))]
 }))
}
const treat=$('#treat')
treat.add(new Option('Not sure / custom request','Custom request'))
treat.add(new Option('Mixed selection (multiple items)','Mixed selection'))
for(const {category,options} of inquiryOptions(groups,names)){
 const group=document.createElement('optgroup')
 group.label=category
 for(const {label,value} of options)group.append(new Option(label,value))
 treat.append(group)
}
groups.forEach(([title,ids],i)=>{
 const card=document.createElement('button')
 card.innerHTML='<span><img loading="lazy" src="'+ids[0]+'.webp" alt=""></span><h3>'+title+'</h3>'+(ids.length===1?'View murukku':'View collection · '+ids.length+' photos')
 card.onclick=()=>collection(i);$('#grid').append(card)
})
const stories=[
 "Soft, golden-brown dumplings soaked in sweet syrup for a wonderfully juicy bite.",
 "Golden spheres of sweet, delicate crumb that melt deliciously with every bite.",
 "Golden, flaky morsels crowned with a jewel-like cherry for a delightful sweet bite.",
 "Tender cake beneath a vibrant rainbow of frosting, a sweet centrepiece for birthdays.",
 "A whimsical celebration cake with swirls of colourful frosting and a magical charm.",
 "A playful car-shaped cake with smooth blue frosting and chocolate cookie wheels.",
 "Golden cookies studded with chocolate chips, with a comforting, chocolatey bite.",
 "Tender cake in elegant tiers, adorned with delicate swirls of floral frosting.",
 "A dreamy castle of tender cake and decorative frosting, crowned with blue turrets.",
 "A striking celebration cake with vivid frosting and delicate spider-web piping.",
 "A charming blue car cake wrapped in smooth frosting with chocolate cookie wheels.",
 "A playful sculpted car cake with rich frosting and a cheerful finish.",
 "A joyful birthday cake with rainbow frosting and a personalised sweet message.",
 "An enchanting unicorn cake with colourful rosettes and a dreamlike finish.",
 "Golden rolled pastries with a delicate, crisp bite and a tempting sweet finish.",
 "Golden chocolate chip cookies with irresistible pockets of chocolate in every bite.",
 "Velvety red cocoa cake crowned with a generous swirl of creamy frosting.",
 "Delicate little cakes topped with silky frosting, perfect for a bite of indulgence.",
 "Golden South Indian savoury spirals with a satisfying crunch and delicate seasoning.",
 "Delicate heart-shaped cookies with golden edges and a jewel-bright, sweet centre.",
 "Cloud-soft chenna dumplings in creamy saffron milk, finished with pistachios.",
 "Rich festive fruit cake with a golden crust, crowned with whole cashews.",
 "Rich, slow-simmered milk fudge with a delicate grain and slivered almonds.",
 "Crisp, hand-crimped golden crescents with a deliciously sweet centre.",
 "Golden syrup-glazed pastries with a delicate crust and tender, flaky layers.",
 "Tender sponge meets creamy rasamalai flavours, finished with rose petals.",
 "Rich Christmas fruit cake with a golden cashew-studded top, perfect for sharing."
]
const box=$('#photo'),frame=$('#frame'),hero=$('#featured'),depth=$('#photo-depth'),plane=$('#photo-plane')
let group=0,position=0,startX=0,startY=0,swiped=false,photoDirection=1,photoVersion=0
function zoom(on){frame.classList.toggle('zoomed',on);$('#zoom').innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="'+(on?'M5 12h14':'M12 5v14M5 12h14')+'"/></svg>';$('#zoom').setAttribute('aria-label',on?'Zoom out':'Zoom photo')}
const currentSlide=$('#current-slide'),frost=currentSlide.querySelector('.slide-frost')
const photoCache=new Map()
function preloadPhoto(id){if(!photoCache.has(id)){const image=new Image();image.src=id+'.webp';photoCache.set(id,image)}return photoCache.get(id)}
function setPhoto(id,version,direction){
 if(version!==photoVersion)return
 const src=id+'.webp',old=hero.getAttribute('src')
 plane.querySelectorAll('.outgoing-slide').forEach(x=>x.remove())
 currentSlide.getAnimations().forEach(a=>a.cancel());depth.getAnimations().forEach(a=>a.cancel())
 if(old===src&&!motion.matches){hero.alt=names[id];return}
 if(old&&old!==src&&!motion.matches){
  const outgoing=currentSlide.cloneNode(true);outgoing.removeAttribute('id');outgoing.classList.add('outgoing-slide');outgoing.querySelector('img').removeAttribute('id');outgoing.querySelector('img').alt='';outgoing.setAttribute('aria-hidden','true');plane.prepend(outgoing)
  const easing='cubic-bezier(.25,.76,.26,1)'
  outgoing.animate([{transform:'translateX(0)'},{transform:'translateX('+(-direction*100)+'%)'}],{duration:570,easing,fill:'forwards'}).finished.then(()=>outgoing.remove()).catch(()=>outgoing.remove())
  currentSlide.animate([{transform:'translateX('+(direction*100)+'%)'},{transform:'translateX(0)'}],{duration:570,easing})
  frost.animate([{transform:'translateX('+(-direction*13)+'%) scale(1.24)'},{transform:'translateX(0) scale(1.12)'}],{duration:570,easing})
 }
 hero.src=src;hero.alt=names[id];frost.style.backgroundImage='url("'+src+'")';depth.style.backgroundImage='url("'+src+'")'
 if(!motion.matches){depth.animate([{opacity:.48,transform:'scale(1.13)'},{opacity:.88,transform:'scale(1.06)'}],{duration:560,easing:'ease-out'});for(const el of [$('#itemName'),$('#story')]){el.getAnimations().forEach(a=>a.cancel());el.animate([{opacity:.35,transform:'translateX('+(direction*9)+'px)'},{opacity:1,transform:'none'}],{duration:340})}}
}
function select(index){
 const ids=groups[group][1],prev=position
 photoDirection=index<prev?-1:1;position=(index+ids.length)%ids.length
 const id=ids[position],version=++photoVersion,direction=photoDirection
 zoom(false)
 $('#photoCount').textContent=(position+1)+' / '+ids.length;$('#prevPhoto').disabled=ids.length<2;$('#nextPhoto').disabled=ids.length<2
 $('#itemName').textContent=names[id];$('#story').textContent=stories[id]
 $('#info .kicker').textContent=id===15||group===3?'Design inspiration · styled illustration':groups[group][0]
 all('#album button').forEach((b,i)=>b.setAttribute('aria-pressed',i===position))
 const album=$('#album'),selected=album.children[position]
 if(selected)album.scrollTo({left:selected.offsetLeft-album.offsetLeft-(album.clientWidth-selected.offsetWidth)/2,behavior:motion.matches?'auto':'smooth'})
 const image=preloadPhoto(id);if(image.complete&&image.naturalWidth)setPhoto(id,version,direction);else image.addEventListener('load',()=>setPhoto(id,version,direction),{once:true})
 $('#choose').onclick=()=>{box.close();ask(id===15?'Cookies':group===3?'Cupcakes':names[id])}
}
function collection(i){
 group=i;const [title,ids]=groups[i]
 $('#album').replaceChildren();$('#switcher').replaceChildren()
 ids.forEach(id=>preloadPhoto(id));ids.forEach((id,j)=>{const b=document.createElement('button');b.title=names[id]+' · photo '+(j+1);b.setAttribute('aria-label',b.title);b.innerHTML='<img alt="'+names[id]+'" src="'+id+'.webp">';b.onclick=()=>select(j);$('#album').append(b)})
 groups.forEach(([name],j)=>{const b=document.createElement('button');b.textContent=name;b.setAttribute('aria-pressed',i===j);b.onclick=()=>collection(j);$('#switcher').append(b)})
 if(!box.open){box.showModal();$('#info').scrollTop=0}
 box.scrollTop=0;select(0)
}
box.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();select(position+(e.key==='ArrowRight'?1:-1))}}
frame.onclick=()=>{if(swiped){swiped=false;return}zoom(!frame.classList.contains('zoomed'))}
frame.onpointermove=e=>{if(!frame.classList.contains('zoomed'))return;const r=frame.getBoundingClientRect();hero.style.transformOrigin=(100*(e.clientX-r.left)/r.width)+'% '+(100*(e.clientY-r.top)/r.height)+'%'}
frame.ontouchstart=e=>{swiped=false;startX=e.touches[0].clientX;startY=e.touches[0].clientY}
frame.ontouchend=e=>{const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-startY)){if(groups[group][1].length>1){swiped=true;select(position-Math.sign(dx))}}}


frame.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)&&Math.abs(e.deltaX)>20&&groups[group][1].length>1){e.preventDefault();if(!frame.dataset.wheeling){frame.dataset.wheeling='1';select(position+Math.sign(e.deltaX));setTimeout(()=>delete frame.dataset.wheeling,450)}}},{passive:false})
$('#prevPhoto').onclick=()=>select(position-1);$('#nextPhoto').onclick=()=>select(position+1)
const menu=$('#menu');document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('nav').classList.contains('open')){ $('nav').classList.remove('open');menu.setAttribute('aria-expanded','false');menu.focus()}})
const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('revealed');reveal.unobserve(e.target)}}),{threshold:.12})
all('#grid button,.service-grid article,.about-photo').forEach(el=>{el.classList.add('reveal');reveal.observe(el)})

const updateNav=()=>{document.body.classList.toggle('past-hero',scrollY>length+10)};addEventListener('scroll',updateNav,{passive:true});addEventListener('resize',updateNav);updateNav();
