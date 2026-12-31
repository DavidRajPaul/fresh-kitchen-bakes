/* Presentation only. No networking, storage, or customer data reaches the character renderer.
   The 3D baker and the drawn CanvasBaker share one contract: render(state,time,progress,reduced). */
(function(){
'use strict';
const copy={
 welcome:['Hello there!','Lovely to meet you.'],wave:['Welcome!','Let’s plan your special treat.'],
 notebook:['Let me take a note.','Tell me what you have in mind.'],idle:['I’m listening.',''],
 write:['Got it!',''],erase:['No problem!','We can change that.'],ready:['Wonderful!',''],
 sending:['One moment…','Checking your inquiry.'],success:['Thank you!','We’ll be in touch.'],
 error:['Let’s try again.','Your details are still here.']
};
class CanvasBaker{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d')}
 render(state,time,progress,reduced){
  const c=this.ctx;if(!c)return;const t=reduced?0:time,pi=Math.PI;
  c.clearRect(0,0,440,440);c.save();
  const wave=state==='welcome'||state==='wave',thumb=state==='success',tablet=state==='sending',write=state==='write',erase=state==='erase',look=write||erase||tablet,notebook=state==='notebook';
  const x=state==='welcome'&&!reduced?-120*(1-Math.min(t/.45,1)):0;
  c.translate(10+x,10+(reduced?0:Math.sin(t*2.4)*1.8));
  function grad(x,y,r,a,b){const g=c.createRadialGradient(x-r*.26,y-r*.3,r*.03,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);return g}
  function ellipse(x,y,rx,ry,color,rot=0){c.beginPath();c.ellipse(x,y,rx,Math.max(.1,ry),rot,0,2*pi);c.fillStyle=color;c.fill()}
  function path(p,color){c.beginPath();c.moveTo(...p[0]);for(const a of p.slice(1))a.length===6?c.bezierCurveTo(...a):c.lineTo(...a);c.closePath();c.fillStyle=color;c.fill()}
  function line(x,y,X,Y,col,w){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.lineCap='round';c.strokeStyle=col;c.stroke()}
  function rr(x,y,w,h,r,color){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()}
  const skin=(x,y)=>grad(x,y,26,'#efbd94','#b57552');
  function arm(x,y,X,Y){line(x,y,X,Y,'#c8b59c',39);line(x,y-2,X,Y-2,'#fbefdb',31);ellipse(X,Y,14,15,skin(X,Y))}
  ellipse(210,401,127,13,'#200c0766');
  // Coat, apron, pocket
  path([[119,395],[125,270],[140,246,172,233,210,233],[249,233,283,246,295,270],[301,395]],grad(192,276,166,'#fff3dc','#c6b49b'));
  path([[145,395],[150,287],[180,276],[240,276],[270,287],[275,395]],grad(204,310,122,'#d07b4e','#803b29'));
  line(164,285,176,241,'#b3643b',14);line(256,285,244,241,'#b3643b',14);
  rr(182,347,58,35,8,'#a95737');line(188,349,234,349,'#edac7b',2);
  rr(193,213,34,38,12,skin(210,229));
  // Large rounded head, hair, ears, face
  ellipse(210,147,93,105,grad(201,108,125,'#65442b','#291710'));
  ellipse(130,162,17,24,skin(129,158));ellipse(291,162,17,24,skin(290,158));
  c.save();c.translate(210,153);c.rotate(look?.04:reduced?0:Math.sin(t*.9)*.018);
  ellipse(0,0,79,90,grad(-9,-17,102,'#f6c89e','#b97653'));
  ellipse(-43,24,24,17,'#e990795b',-.12);ellipse(43,24,24,17,'#e990795b',.12);
  path([[-79,-24],[-82,-77,-43,-100,0,-87],[49,-98,80,-72,79,-24],[43,-19,22,-36,-2,-64],[-31,-39,-49,-22,-79,-24]],grad(-12,-68,97,'#65432d','#261610'));
  const blink=!reduced&&t%4.2>4.04?.12:1,open=(look?.72:1+progress*.11)*blink;
  for(const dx of [-33,33]){
   c.save();c.translate(dx,-5);ellipse(0,0,23,27*open,'#fff8ea');
   ellipse(look?7:1,(look?8:0)*open,15,19*open,grad(3,0,23,'#95613a','#3b241a'));
   ellipse(look?7:1,(look?8:0)*open,10,14*open,'#201610');
   if(blink>.5){ellipse(-4+(look?5:0),-8*open,5,6*open,'#fff9ed');ellipse(7,5*open,2.3,2.5*open,'#fff9edb0')}
   c.beginPath();c.moveTo(-20,-19*open);c.quadraticCurveTo(0,-31*open,19,-19*open);c.strokeStyle='#503023';c.lineWidth=3;c.stroke();c.restore()
  }
  c.beginPath();c.moveTo(-56,-35);c.quadraticCurveTo(-33,-47-progress*3,-14,-35);c.moveTo(14,-35);c.quadraticCurveTo(33,-47-progress*3,55,-35);c.strokeStyle='#583823';c.lineWidth=5;c.lineCap='round';c.stroke();
  ellipse(0,15,11,10,grad(0,13,15,'#f6c49b','#c27b5a'));
  const smile=11;c.beginPath();c.moveTo(-22,36);c.quadraticCurveTo(0,36+smile,22,36);c.strokeStyle='#8c4937';c.lineWidth=3.7;c.stroke();
  c.restore();
  // Cream puffed cap
  ellipse(210,63,83,22,'#f7ebd6');ellipse(167,47,35,32,grad(163,37,44,'#fffef8','#d5c4aa'));ellipse(210,35,44,39,grad(205,23,53,'#fffef8','#d9c8ae'));ellipse(253,47,36,32,grad(249,34,48,'#fffdf4','#cdbda6'));rr(135,63,150,26,13,grad(204,70,85,'#fff9ed','#d8c7ab'));
  if(wave||thumb){
   arm(142,280,134,346);arm(273,278,307,207);c.save();c.translate(307,207);c.rotate(wave&&!reduced?Math.sin(t*12)*.26:0);ellipse(0,-1,18,22,skin(0,-4));
   if(thumb){rr(-14,-37,14,38,7,'#e8af85');for(let i=0;i<3;i++)line(-2,-11+i*9,11,-11+i*9,'#bd805b',2)}
   else{for(let i=0;i<4;i++)rr(-14+i*8,-39+(i===3?7:0),7,25,4,'#e9af83');rr(-24,-9,12,22,6,'#e6ad83')}c.restore();
  }else{
   arm(142,280,161,331);arm(274,280,257,320);c.save();c.translate(211,316);c.rotate(tablet?-.035:-.13);
   if(notebook&&!reduced)c.translate(0,Math.max(0,1-t*2)*48);
   if(tablet){rr(-55,-40,110,85,9,'#2e3b3b');rr(-48,-33,96,70,5,'#a6c0bf');rr(-31,-13,62,36,6,'#f4ede0');line(-31,-13,0,8,'#879c9a',2);line(31,-13,0,8,'#879c9a',2)}
   else{rr(-54,-38,104,89,7,'#673d26');rr(-50,-42,96,87,5,'#f9e7ba');for(let i=0;i<6;i++)line(-36,-22+i*10,34,-22+i*10,'#b7a587',1);for(let i=0;i<5;i++)ellipse(-38+i*17,-40,3,5,'#9a7858');for(let i=0;i<Math.round(progress*5);i++)line(-34,-22+i*10,9+i*3,-22+i*10,'#7d654f',1.5);
    if(write||erase){const move=reduced?0:Math.sin(t*16)*18;if(erase)rr(move-9,-9,21,13,4,'#e8a09a');else{line(move,3,move+20,-26,'#4c2c1b',5);line(move,3,move+3,-2,'#453e35',2)}}
   }c.restore();ellipse(258,320,13,14,skin(258,316));ellipse(161,331,13,14,skin(161,326));
  }c.restore();
 }
}
/* Shows the 3D baker when the device can, and the drawn baker whenever it cannot (reduced motion, data saver,
   no WebGL, a slow or failed download). The 3D files load only after the enquiry has been opened. */
const MODEL='assets/baker/baker.glb?v=1',RUNTIME='./assets/baker/baker-3d.js?v=1',PATIENCE=4000,KEEP=120000;
class BakerStage{
 constructor(dialog,canvas,onReady){this.dialog=dialog;this.canvas=canvas;this.drawn=new CanvasBaker(canvas);this.onReady=onReady;this.stage=null;this.loading=false;this.failed=false;this.showDrawn=true;this.visit=0;this.last=null}
 get live(){return !!this.stage&&!this.stage.lost}
 open(state,reduced){
  clearTimeout(this.release);this.visit++;
  if(reduced||this.failed||navigator.connection?.saveData){this.mode('drawn');return}
  if(this.live){this.stage.restart(state);this.mode('3d');return}
  this.mode('wait');clearTimeout(this.patience);this.patience=setTimeout(()=>{if(!this.live)this.mode('drawn')},PATIENCE);this.load();
 }
 async load(){
  if(this.loading)return;this.loading=true;const el=document.createElement('canvas');el.id='bakerStage';el.setAttribute('aria-hidden','true');
  try{
   this.canvas.before(el);const {createStage}=await import(RUNTIME);
   const stage=await createStage(el,new URL(MODEL,document.baseURI).href,{onLost:()=>this.fail(el)});
   if(this.failed){stage.dispose();return}
   this.stage=stage;if(this.dialog.open)this.onReady();else this.close();
  }catch{this.fail(el)}finally{this.loading=false}
 }
 fail(el){this.failed=true;this.stage=null;el.remove();clearTimeout(this.patience);this.mode('drawn');this.redraw()}
 mode(m){this.showDrawn=m==='drawn';this.dialog.dataset.bakerMode=m;if(this.showDrawn)this.redraw()}
 redraw(){if(this.last)this.drawn.render(...this.last)}
 render(state,time,progress,reduced){
  this.last=[state,time,progress,reduced];
  if(this.live&&!reduced){if(this.dialog.dataset.bakerMode!=='3d')this.mode('3d');this.stage.render(state,time,progress,reduced);return}
  if(reduced&&!this.showDrawn)this.mode('drawn');else if(this.showDrawn)this.redraw();
 }
 pause(){this.stage?.pause()}
 close(){this.pause();clearTimeout(this.patience);clearTimeout(this.release);this.release=setTimeout(()=>{if(this.dialog.open||!this.stage)return;const el=this.stage.canvas;this.stage.dispose();this.stage=null;el.remove()},KEEP)}
}
window.createBakerCounter=function(dialog,form){
 const canvas=dialog.querySelector('#bakerCharacter'),renderer=new BakerStage(dialog,canvas,arrive);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),message=dialog.querySelector('#bakerGreeting'),subtitle=dialog.querySelector('#bakerLine');
 const fields=[...form.querySelectorAll('input:not([name="_honey"]),select,textarea')];
 const required=fields.filter(el=>el.required||el.name==='Request');
 let state='idle',progress=0,start=0,raf=0,sequence=[],reaction=0,settle=0,sending=false,success=false,opened=false,viewportHeight=0;
 const lengths=new WeakMap();let edited=false,touched=false;
 function updateProgress(){progress=required.filter(el=>el.value.trim()&&el.validity.valid).length/Math.max(1,required.length)}
 function display(){renderer.render(state,(performance.now()-start)/1000,progress,reduced.matches)}
 function tick(now){raf=0;if(!opened||reduced.matches||document.hidden)return;renderer.render(state,(now-start)/1000,progress,false);raf=requestAnimationFrame(tick)}
 function run(){if(!raf&&!reduced.matches&&opened&&!document.hidden)raf=requestAnimationFrame(tick)}
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;renderer.pause()}
 function set(next){state=next;dialog.dataset.bakerState=next;start=performance.now();message.textContent=copy[next][0];subtitle.textContent=copy[next][1];display();run()}
 function cancelSequence(){sequence.forEach(clearTimeout);sequence=[];clearTimeout(reaction);clearTimeout(settle)}
 function after(fn,ms){sequence.push(setTimeout(fn,ms))}
 function refresh(){updateProgress();for(const el of fields)lengths.set(el,el.value.length);display()}
 function viewport(){if(!opened)return;const vv=window.visualViewport;const height=Math.round(vv?.height||innerHeight);dialog.style.setProperty('--counter-vh',height+'px');dialog.toggleAttribute('data-keyboard',viewportHeight-height>110)}
 let greeting=false;
 // the 3D baker walks in at her own pace; the form is usable the whole time
 function greet(slow){greeting=true;set('welcome');after(()=>set('wave'),slow?1500:470);after(()=>set('notebook'),slow?3000:1120);after(finishIntro,slow?4500:1800)}
 function arrive(){
  if(!opened||reduced.matches)return;renderer.stage.restart(sending?'sending':state==='success'||state==='error'?state:'welcome');
  if(greeting||(!touched&&state==='idle')){cancelSequence();greet(true)}else display();run()
 }
 function finishIntro(){if(!opened||sending||success)return;greeting=false;cancelSequence();dialog.removeAttribute('data-baker-opening');set(progress===1?'ready':'idle')}
 function open(initial='welcome'){
  cancelSequence();opened=true;success=false;sending=initial==='sending';edited=touched=greeting=false;viewportHeight=Math.round(window.visualViewport?.height||innerHeight);viewport();renderer.open(initial,reduced.matches);refresh();
  dialog.querySelector('.counter-scroll').scrollTop=0;
  if(sending){set('sending');return}
  if(reduced.matches){set('idle');return}
  dialog.setAttribute('data-baker-opening','');greet(renderer.live)
 }
 function onEdit(e){
  const el=e.target;if(!fields.includes(el)||!opened||sending||success)return;
  touched=true;if(greeting)finishIntro();
  const old=lengths.get(el)??0;edited=edited||el.value.length<old||e.inputType?.startsWith('delete');lengths.set(el,el.value.length);updateProgress();
  clearTimeout(reaction);clearTimeout(settle);reaction=setTimeout(()=>{if(!opened||sending||success)return;set(edited?'erase':'write');edited=false;settle=setTimeout(()=>{if(opened&&!sending&&!success)set(progress===1?'ready':'idle')},1050)},320)
 }
 form.addEventListener('input',onEdit);form.addEventListener('change',onEdit);
 form.addEventListener('focusin',()=>{touched=true;if(greeting)finishIntro()});
 dialog.querySelector('.counter-back').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>{opened=greeting=false;cancelSequence();stop();renderer.close();dialog.removeAttribute('data-baker-opening');dialog.removeAttribute('data-keyboard')});
 reduced.addEventListener('change',()=>{if(!opened)return;if(reduced.matches){stop();if(greeting)finishIntro();display()}else{if(!renderer.live)renderer.open(state,false);display();run()}});
 window.visualViewport?.addEventListener('resize',viewport);window.addEventListener('resize',viewport);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(opened)run()});
 return {open,refresh,sending(){cancelSequence();sending=true;success=false;dialog.removeAttribute('data-baker-opening');set('sending')},success(){if(success)return;cancelSequence();sending=false;success=true;progress=1;set('success')},error(){cancelSequence();sending=false;success=false;set('error')}}
};
})();
