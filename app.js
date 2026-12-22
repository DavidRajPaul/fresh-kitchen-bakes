const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const groups=[['Celebration cakes',[7,8,9,12,13,10,3]],['Cookies',[15]],['Indian sweets',[1,0,2]],['Cupcakes',[16,17]]]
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
 $('#hint').textContent=i===2&&p>.80?'View collections':p<.25?'Scroll to discover':p<.78?'Keep scrolling':'Next collection'
}
function render(p,now){
 const index=Math.min(2,Math.floor(p)),local=p-index,r=motion.matches
 const current=r?1:local
 const t=now/1000
 scenes.forEach(({group,sprites,plate},i)=>{
 const rel=p-i,enter=i===0?1:between(rel,-.035,.015),exit=i===2?0:between(rel,.86,.99)
 const opacity=enter*(1-exit)
 group.style.opacity=opacity;group.style.visibility=opacity>.002?'visible':'hidden'
 group.style.transform='translate3d('+((-1+enter)*70+exit*75)+'px,'+(-exit*34)+'px,0) scale('+(1-.10*exit-.055*(1-enter))+')'
 if(opacity<=.002)return
 const q=r?1:clamp(rel)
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
 $('#track').style.width=(100*(index+clamp(local))/3)+'%'
}
function tick(now){
 const k=motion.matches?1:1-Math.exp(-Math.min(50,now-prior)/65);prior=now;progress+=(target-progress)*k
 if(Math.abs(target-progress)<.0001)progress=target
 render(progress,now);raf=0
 if(visible&&!motion.matches&&(Math.abs(progress-target)>.0001||progress%1<.79))schedule()
}
function schedule(){if(!raf)raf=requestAnimationFrame(tick)}
function scrollStage(){target=motion.matches?target:clamp(scrollY/length)*3;visible=scrollY<=length+20;schedule()}
function sizeRig(){const art=$('#art');rig.style.setProperty('--rig-scale',Math.max(.05,Math.min(art.clientWidth/560,art.clientHeight/455)))}
new ResizeObserver(sizeRig).observe($('#art'))
function measure(){
 const vh=Math.round(window.visualViewport?.height||innerHeight)
 document.documentElement.style.setProperty('--actual-vh',vh+'px')
 sizeRig()
 length=Math.max(1,$('#journey').offsetHeight-$('#home').clientHeight)
 scrollStage();progress=target;schedule()
}
measure();addEventListener('resize',measure);window.visualViewport?.addEventListener('resize',measure);motion.onchange=measure;addEventListener('scroll',scrollStage,{passive:true})
function jump(i){
 if(i>2){$('#bakes').scrollIntoView({behavior:motion.matches?'auto':'smooth'});return}
 if(motion.matches){target=i+.999;progress=target;schedule();$('#journey').scrollIntoView();return}
 scrollTo({top:length*(i+.015)/3,behavior:'smooth'})
}
$('#skip-journey').onclick=e=>{e.preventDefault();$('#bakes').scrollIntoView({behavior:'instant'});history.replaceState(null,'','#bakes')}
steps.forEach((b,i)=>b.onclick=()=>jump(i))
$('#next').onclick=()=>jump(activeChapter+1)
$('header').onclick=e=>{const open=e.target.closest('#menu')&&!$('nav').classList.contains('open');$('nav').classList.toggle('open',!!open);$('#menu').setAttribute('aria-expanded',!!open)}
const names=['Gulab jamun','Ladoo','Cherry-topped sweets','Rainbow birthday cake','Unicorn cake','Blue car cake','Chocolate chip cookies','Tiered floral birthday cake','Fairytale castle cake','Spider-themed birthday cake','Blue car cake','Blue car cake','Rainbow cake','Unicorn cake','Rolled pastries','Chocolate chip cookies','Red velvet cupcake','Celebration cupcakes']
function ask(item){if(item)$('#treat').value=item;$('#edit').click();$('#formBox').showModal()}
const form=$('form')
form.onsubmit=e=>{e.preventDefault();$('pre').textContent=Array.from(new FormData(form)).filter(([k,v])=>v).map(([k,v])=>k+': '+v).join('\n');$('#sendMail').href='mailto:freshkitchenbakes@gmail.com?subject='+encodeURIComponent('Fresh Kitchen Bakes inquiry – '+$('#treat').value)+'&body='+encodeURIComponent($('pre').textContent);form.hidden=true;$('#review').hidden=false;$('#copy').textContent='Copy inquiry';$('#copy').focus()}
$('#edit').onclick=()=>{form.hidden=false;$('#review').hidden=true;form.elements['First name'].focus()}
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('pre').textContent);$('#copy').textContent='Copied'}catch{getSelection().selectAllChildren($('pre'));$('#copy').textContent='Select and copy above'}}

;['Custom request','Celebration cakes','Cookies','Indian sweets','Cupcakes','Mixed selection',...new Set(names.filter((n,i)=>![6,11,14].includes(i)))].forEach(n=>$('#treat').add(new Option(n,n)))
groups.forEach(([title,ids],i)=>{
 const card=document.createElement('button')
 card.innerHTML='<span><img loading="lazy" src="'+ids[0]+'.webp" alt=""></span><h3>'+title+'</h3>'+(i===1||i===3?'View collection':'View collection · '+ids.length+' photos')
 card.onclick=()=>collection(i);$('#grid').append(card)
})
const stories=['Deep brown, syrup-soaked and made for sharing. Tell us how many pieces you’d like.','Golden orange ladoos with a tiny garnish on each one. Choose a quantity for your gathering.','A golden, flaky sweet with a bright red cherry at the centre.','A sweep of rainbow colours framed by a piped border. Add a name or a birthday message.','A mane of hand-piped rosettes in violet, blue and yellow. Choose a colour palette for your celebration.','Blue frosting, a wide smile and chocolate sandwich cookies for wheels. Tell us the birthday number and favourite colour.','Chocolate chip cookies for inspiration. Tell us about your favourite flavours and how many you need.']
stories.push('A tiered birthday cake with colourful floral piping.','A castle cake with blue turrets and decorative details.','A round red and orange birthday cake with spider-web piping.','A sculpted blue car with a smiling face and cookie wheels.','A sculpted blue car cake.','A rainbow design with a piped birthday message.','A unicorn cake with vibrant piped rosettes.','Rolled pastries.','Chocolate chip cookies. Ask about flavours and custom designs.','A frosted cupcake. Ask about flavours and decoration.','Cupcakes arranged on a stand. Ask about quantities and your celebration theme.')
const box=$('#photo'),frame=$('#frame'),hero=$('#featured'),depth=$('#photo-depth'),plane=$('#photo-plane')
let group=0,position=0,startX=0,startY=0,swiped=false,photoDirection=1,photoVersion=0
function zoom(on){frame.classList.toggle('zoomed',on);$('#zoom').innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="'+(on?'M5 12h14':'M12 5v14M5 12h14')+'"/></svg>';$('#zoom').setAttribute('aria-label',on?'Zoom out':'Zoom photo')}
function select(index){
 const ids=groups[group][1],prev=position
 photoDirection=index<prev?-1:1
 position=(index+ids.length)%ids.length
 const id=ids[position],version=++photoVersion
 zoom(false)
 $('#photoCount').textContent=(position+1)+' / '+ids.length;$('#prevPhoto').disabled=ids.length<2;$('#nextPhoto').disabled=ids.length<2
 const old=hero.getAttribute('src')
 hero.alt=names[id]
 $('#itemName').textContent=names[id];$('#story').textContent=stories[id]
 $('#info .kicker').textContent=group===1||group===3?'Design inspiration · original website':groups[group][0]
 all('#album button').forEach((b,i)=>b.setAttribute('aria-pressed',i===position))
 const album=$('#album'),selected=album.children[position]
 if(selected)album.scrollTo({left:selected.offsetLeft-album.offsetLeft-(album.clientWidth-selected.offsetWidth)/2,behavior:motion.matches?'auto':'smooth'})
 const src=id+'.webp',load=new Image()
 load.onload=()=>{
 if(version!==photoVersion)return
 frame.querySelectorAll('.outgoing-photo').forEach(x=>x.remove())
 hero.getAnimations().forEach(a=>a.cancel());depth.getAnimations().forEach(a=>a.cancel())
 if(!motion.matches&&old&&old!==src){
 const outgoing=new Image();outgoing.src=old;outgoing.alt='';outgoing.className='outgoing-photo';plane.prepend(outgoing)
 outgoing.animate([{transform:'translateX(0) scale(1)',opacity:1},{transform:'translateX('+(-photoDirection*19)+'%) scale(.91)',opacity:0}],{duration:480,easing:'cubic-bezier(.22,.72,.2,1)',fill:'forwards'}).finished.then(()=>outgoing.remove()).catch(()=>outgoing.remove())
 }
 hero.src=src;depth.style.backgroundImage='url("'+src+'")'
 if(!motion.matches){
 hero.animate([{transform:'translateX('+(photoDirection*22)+'%) scale(1.065)',opacity:old?0:.4},{transform:'translateX(0) scale(1)',opacity:1}],{duration:640,easing:'cubic-bezier(.18,.8,.2,1)'})
 depth.animate([{transform:'translateX('+(photoDirection*5)+'%) scale(1.15)',opacity:.12},{transform:'translateX(0) scale(1.08)',opacity:.29}],{duration:850,easing:'cubic-bezier(.2,.7,.22,1)'})
 for(const el of [$('#itemName'),$('#story')]){el.getAnimations().forEach(a=>a.cancel());el.animate([{opacity:.2,transform:'translateX('+(photoDirection*8)+'px)'},{opacity:1,transform:'none'}],{duration:420})}
 }
 }
 load.onerror=()=>{if(version===photoVersion)hero.src=src};load.src=src
 $('#choose').onclick=()=>{box.close();ask(group===1?'Cookies':group===3?'Cupcakes':names[id])}
}
function collection(i){
 group=i;const [title,ids]=groups[i]
 $('#album').replaceChildren();$('#switcher').replaceChildren()
 if(ids.length>1)ids.forEach((id,j)=>{const b=document.createElement('button');b.title=names[id]+' · photo '+(j+1);b.setAttribute('aria-label',b.title);b.innerHTML='<img alt="'+names[id]+'" src="'+id+'.webp">';b.onclick=()=>select(j);$('#album').append(b)})
 groups.forEach(([name],j)=>{const b=document.createElement('button');b.textContent=name;b.setAttribute('aria-pressed',i===j);b.onclick=()=>collection(j);$('#switcher').append(b)})
 if(!box.open)box.showModal()
 box.scrollTop=0;select(0)
}
box.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();select(position+(e.key==='ArrowRight'?1:-1))}}
frame.onclick=()=>{if(swiped){swiped=false;return}zoom(!frame.classList.contains('zoomed'))}
frame.onpointermove=e=>{const r=frame.getBoundingClientRect();hero.style.transformOrigin=(100*(e.clientX-r.left)/r.width)+'% '+(100*(e.clientY-r.top)/r.height)+'%'}
frame.ontouchstart=e=>{swiped=false;startX=e.touches[0].clientX;startY=e.touches[0].clientY}
frame.ontouchend=e=>{const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-startY)){if(groups[group][1].length>1){swiped=true;select(position-Math.sign(dx))}}}

box.addEventListener('scroll',()=>{const v=motion.matches?0:Math.min(box.scrollTop,120);frame.style.setProperty('--photo-parallax',v*.12+'px');frame.style.setProperty('--depth-parallax',v*.3+'px')},{passive:true})
frame.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)&&Math.abs(e.deltaX)>20&&groups[group][1].length>1){e.preventDefault();if(!frame.dataset.wheeling){frame.dataset.wheeling='1';select(position+Math.sign(e.deltaX));setTimeout(()=>delete frame.dataset.wheeling,450)}}},{passive:false})
$('#prevPhoto').onclick=()=>select(position-1);$('#nextPhoto').onclick=()=>select(position+1)
const menu=$('#menu');document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('nav').classList.contains('open')){ $('nav').classList.remove('open');menu.setAttribute('aria-expanded','false');menu.focus()}})
const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('revealed');reveal.unobserve(e.target)}}),{threshold:.12})
all('#grid button,.service-grid article,.about-photo').forEach(el=>{el.classList.add('reveal');reveal.observe(el)})

const updateNav=()=>{document.body.classList.toggle('past-hero',scrollY>length+10)};addEventListener('scroll',updateNav,{passive:true});addEventListener('resize',updateNav);updateNav();
