// Prototype: the baker lives inside the kitchen. One scene, one camera: nothing appears when you inquire.
// She is posed exactly as on the enquiry page (with the group at the origin), then set down behind the kitchen counter.
import {CanvasTexture,Group,Mesh,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace,Sprite,SpriteMaterial,TextureLoader} from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {Poser} from '../baker/pose.js';import {Act} from '../baker/act.js';import {restoreEyes} from '../baker/eyes.js';
import {makePad,makePen,makeEraser,makeTablet,makeCounter} from '../baker/props.js';import GRIPS from '../baker/grips.json';import {Director} from '../baker/director.js';
export const SIZE=1.584;// her counter top (.505) lands on the kitchen's (.8)
const {sin,max,min,abs}=Math,ease=k=>{k=min(1,max(0,k));return k*k*k*(k*(6*k-15)+10)};
const DUCK=.40,HATDROP=.66,BACKSTEP=.14,ASIDE=.3,RISE=.72,READY=1.55,SPEED=1.35;// how far she goes down, how long she takes to stand, and the moment of her arrival she starts from
// Rummaging: never a steady bounce. She digs, pauses, shifts across, digs again, and once in a while half looks up.
export function rummage(s){const burst=max(0,sin(s*2.7)+.35*sin(s*4.2+1))/1.35,peek=ease((sin(s*.53)-.86)/.14);
 return{x:.1*sin(s*1.25)+.028*sin(s*3.3+.5),y:.026*sin(s*9.5)*burst+.012*sin(s*3.6)+.012*peek,roll:.2*sin(s*1.25+1.1)+.07*sin(s*4.1)*burst,nod:.05*sin(s*8.3+1)*burst-.2*peek,yaw:.3*sin(s*1.25+.4)}}
export function createBaker(scene,calm){
 const group=new Group(),body=new Group();group.add(body);group.scale.setScalar(SIZE);scene.add(group);
 let ready=null,failed=false,state='welcome',wanted=false,arrivedAt=0,up=0,standing=false,last=null,lookKey='';
 const director=new Director();director.restAfter=20*SPEED;const sheet=document.createElement('canvas');sheet.width=410;sheet.height=560;const ink=sheet.getContext('2d'),inkTex=new CanvasTexture(sheet);inkTex.colorSpace=SRGBColorSpace;
 // until she has loaded, her hat alone keeps searching: a small cut-out of the very same hat
 const loader=new TextureLoader(),flat=(name)=>{const m=new Sprite(new SpriteMaterial({transparent:true,toneMapped:false,opacity:0}));loader.load(new URL(name,document.baseURI).href,t=>{t.colorSpace=SRGBColorSpace;m.material.map=t;m.material.opacity=1;m.material.needsUpdate=true;m.userData.ok=true});scene.add(m);return m};
 const hat=flat('hat.webp'),still=flat('still.webp');still.visible=false;
 const at=a=>[(a[0]+.041)*5e3,(a[1]+.056)*5e3];
 async function load(){
  try{
   const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(new URL('assets/baker/baker.glb',document.baseURI).href);
   const g=gltf.scene;let mesh,nails,mouth,cavity;g.traverse(o=>{if(!o.isMesh)return;o.frustumCulled=false;if(o.material.name==='nails')nails=o;else if(o.material.name==='mouth')mouth=o;else if(o.material.name==='cavity')cavity=o;else if(o.material.name==='baker')mesh=o});
   const here=new Group();here.add(g);const poser=new Poser(g,mesh),life=restoreEyes(g.userData.eyes,g,poser.b.Head);life.squintTo=.05;
   const pad=makePad(),pen=makePen(GRIPS.pen.r),eraser=makeEraser(),tablet=makeTablet(),stand=makeCounter();
   for(const m of [...stand.children])if(m.geometry?.type==='BoxGeometry')stand.remove(m);// the kitchen has the counter; keep only the tablet's foot
   const page=new Mesh(new PlaneGeometry(.082,.112),new MeshBasicMaterial({map:inkTex,transparent:true}));page.rotation.x=-Math.PI/2;page.position.y=.00035;pad.add(page);
   const act=new Act(poser,GRIPS,pad,pen,eraser);act.tablet=tablet;body.add(g,pad,pen,eraser);group.add(tablet,stand);
   group.traverse(o=>{for(const m of [].concat(o.material||[]))m.toneMapped=false});
   ready={g,mesh,nails,mouth,cavity,life,act,poser,pad};
  }catch(e){console.error('baker '+(e&&e.stack||e));failed=true}
 }
 function draw(f){const n=f.pose.nib;if(director.turned){director.turned=false;ink.clearRect(0,0,410,560);inkTex.needsUpdate=true}
  if(f.down&&last&&abs(n[1]-last[1])<.006&&abs(n[0]-last[0])<.01){ink.globalCompositeOperation='source-over';ink.strokeStyle='#3b3f48';ink.lineWidth=3.5;ink.lineCap='round';ink.beginPath();ink.moveTo(...at(last));ink.lineTo(...at(n));ink.stroke();inkTex.needsUpdate=true}last=f.down?n.slice():null;
  if(f.erasing){const [a,b]=at(f.pose.rub);ink.globalCompositeOperation='destination-out';const q=ink.createRadialGradient(a,b,5,a,b,31);q.addColorStop(0,'rgba(0,0,0,.62)');q.addColorStop(1,'rgba(0,0,0,0)');ink.fillStyle=q;ink.fillRect(a-31,b-31,62,62);inkTex.needsUpdate=true}}
 return{group,load,director,
  get standing(){return standing&&up>=1},get info(){return{up,standing,loaded:!!ready,failed}},
  // the visitor has asked for her; `arrive` is when the camera gets there
  call(next,arrive){wanted=true;state=next;arrivedAt=performance.now()+arrive;if(/sending|success|error/.test(next)){up=1;standing=true;director.reset(next)}},
  say(next){state=next},
  rest(){wanted=false;standing=false;state='welcome'},
  // one frame. `home` is where she stands, `now` the clock in ms
  step(now,dt,home){
   const s=now/1000,still_=calm.matches,r=still_?{x:0,y:0,roll:0,nod:0,yaw:0}:rummage(s);
   if(wanted&&!standing&&(ready||failed)&&now>arrivedAt+1400){standing=true;director.reset(state);director.clock=READY;last=null;ink.clearRect(0,0,410,560);inkTex.needsUpdate=true;lookKey=''}
   up=still_?(wanted?1:0):min(1,max(0,up+(standing?dt/RISE:-dt/.8)));
   const u=ease(up),down=1-u,spring=standing?sin(min(1,up)*Math.PI)*.012:0;
   group.position.set(home.x,0,home.z);
   hat.visible=!ready&&hat.userData.ok&&!failed;hat.position.set(home.x+(ASIDE+r.x)*down,1.435-HATDROP*down+r.y*down,home.z-BACKSTEP*SIZE*down);hat.material.rotation=-r.roll*.7*down;hat.scale.set(.4,.37,1);
   // if she can never load, her picture rises from behind the counter instead
   still.visible=failed&&still.userData.ok&&up>0;if(still.visible){still.scale.set(.95,.855,1);still.position.set(home.x,1.22-.7*down,home.z)}
   if(!ready){group.visible=false;return}
   group.visible=true;const {life,act,poser,mesh,nails,mouth,cavity,pad}=ready;
   // pose at the origin, where all her measurements were taken
   group.position.set(0,0,0);group.scale.setScalar(1);body.position.set(0,0,0);group.updateWorldMatrix(true,true);
   if(standing&&up>.75){director.set(state)}else{director.clock=READY}
   const f=director.step(standing&&up>.75?dt*SPEED:0),k=JSON.stringify(f.look);if(k!==lookKey){const a=f.look;if(!a||!lookKey||lookKey==='null'||abs(a[0]-(JSON.parse(lookKey)||[9])[0])>.05){life.look(a?a[0]:null,a?a[1]:0);lookKey=k}}
   const happy=min(1,f.pose.joy/.7);for(const o of [mesh,nails,mouth,cavity])if(o?.morphTargetInfluences?.length>1)o.morphTargetInfluences[1]=happy;life.joy(happy);life.step(dt);const m=min(1,max(0,(f.thumb-.35)/.6)),mi=m*m*(3-2*m);mesh.morphTargetInfluences[0]=mi;if(nails?.morphTargetInfluences)nails.morphTargetInfluences[0]=mi;
   act.pose(f.t,f.pose);
   if(down>.001){// bent over, looking into the shelf below the counter
    poser.rot('Spine1',[1,0,0],.18*down);poser.rot('Spine2',[1,0,0],.08*down);poser.rot('Head',[1,0,0],(.14+r.nod)*down);poser.rot('Spine1',[0,0,1],r.roll*.45*down);poser.rot('Head',[0,0,1],r.roll*.55*down);poser.rot('Head',[0,1,0],r.yaw*down);
    for(const S of ['Left','Right']){const x=S==='Left'?1:-1;poser.arm(S,[.25*x,-1,.25],[-.15*x,-.8+.15*sin(s*7+x),.5])}poser.twist()}
   draw(f);
   // set her down in the kitchen
   group.position.set(home.x,0,home.z);group.scale.setScalar(SIZE);body.position.set((ASIDE+r.x)*down/SIZE,-DUCK*down+r.y*down/SIZE+spring,-BACKSTEP*down);
   for(const c of act.clips)c.constant=c.constant<0?(c.constant>-2?c.constant*SIZE:c.constant):99;
   pad.visible=up>.75;
  }}
}
