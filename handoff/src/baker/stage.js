// The 3D baker for the enquiry page. Same contract as the drawn baker: render(state,time,progress,reduced).
// Prepared quietly after the homepage has finished loading, so she is there when the enquiry opens. It never sees form values and makes no requests except for its own model file.
import {Vector3,CanvasTexture,DirectionalLight,Mesh,MeshBasicMaterial,NoToneMapping,PCFShadowMap,PerspectiveCamera,PlaneGeometry,PMREMGenerator,Scene,SRGBColorSpace,WebGLRenderer} from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {Poser} from './pose.js';import {Act} from './act.js';import {restoreEyes} from './eyes.js';import {makePad,makePen,makeEraser,makeTablet,makeCounter} from './props.js';import GRIPS from './grips.json';
import {Director} from './director.js';
const SMALL='(max-width:760px),(max-aspect-ratio:1/1)';
export async function createStage(canvas,modelUrl,{onLost}={}){
 const small=matchMedia(SMALL),renderer=new WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'default'});
 renderer.toneMapping=NoToneMapping;renderer.localClippingEnabled=true;renderer.setClearColor(0,0);renderer.shadowMap.enabled=!small.matches;// phones skip the second drawing pass
 renderer.shadowMap.type=PCFShadowMap;
 let dead=false;canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!dead){dead=true;onLost?.()}});
 let gltf;try{gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(modelUrl)}catch(e){dead=true;renderer.dispose();renderer.forceContextLoss();throw e}
 const scene=new Scene(),pm=new PMREMGenerator(renderer),room=new RoomEnvironment(),env=pm.fromScene(room);scene.environment=env.texture;scene.environmentIntensity=.5;room.dispose();pm.dispose();
 const sun=new DirectionalLight(0xfff4e6,1.6);sun.position.set(.6,1.8,2);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-.5,right:.5,top:.55,bottom:-.45,near:.5,far:4});sun.shadow.bias=-.0006;sun.shadow.normalBias=.004;sun.shadow.radius=3;sun.target.position.set(0,.55,.1);scene.add(sun,sun.target);
 const g=gltf.scene;scene.add(g);let body,nails,mouth,cavity;g.traverse(o=>{if(!o.isMesh)return;o.frustumCulled=false;if(o.material.name==='nails')nails=o;else if(o.material.name==='mouth')mouth=o;else if(o.material.name==='cavity')cavity=o;else if(o.material.name==='baker')body=o});body.castShadow=true;body.receiveShadow=false;
 const poser=new Poser(g,body),life=restoreEyes(gltf.scene.userData.eyes,g,poser.b.Head);life.squintTo=.05;
 const pad=makePad(),pen=makePen(GRIPS.pen.r),eraser=makeEraser(),tablet=makeTablet(),counter=makeCounter();scene.add(pad,pen,eraser,tablet,counter);
 [pad,pen,eraser,tablet].forEach(o=>o.traverse(m=>{if(m.isMesh)m.castShadow=true}));counter.traverse(m=>{if(m.isMesh)m.receiveShadow=true});
 // generic scribbles only: nothing a visitor types is ever drawn here
 const sheet=document.createElement('canvas');sheet.width=410;sheet.height=560;const ink=sheet.getContext('2d'),inkTex=new CanvasTexture(sheet);inkTex.colorSpace=SRGBColorSpace;inkTex.anisotropy=4;const page=new Mesh(new PlaneGeometry(.082,.112),new MeshBasicMaterial({map:inkTex,transparent:true}));page.rotation.x=-Math.PI/2;page.position.y=.00035;pad.add(page);
 counter.traverse(m=>{if(m.isMesh&&m.geometry.type==='BoxGeometry'){m.material=m.material.clone();m.material.colorWrite=false;m.receiveShadow=false;m.renderOrder=-1}});
 const act=new Act(poser,GRIPS,pad,pen,eraser);act.tablet=tablet;const director=new Director(),cam=new PerspectiveCamera(20,1,.1,10);
 let last=null,lookKey='',size='',slow=0,frames=0,ratio=0;
 const at=a=>[(a[0]+.041)*5e3,(a[1]+.056)*5e3];
 function draw(f){const n=f.pose.nib;if(director.turned){director.turned=false;ink.clearRect(0,0,410,560);inkTex.needsUpdate=true}
  if(f.down&&last&&Math.abs(n[1]-last[1])<.006&&Math.abs(n[0]-last[0])<.01){ink.globalCompositeOperation='source-over';ink.strokeStyle='#3b3f48';ink.lineWidth=3.5;ink.lineCap='round';ink.beginPath();ink.moveTo(...at(last));ink.lineTo(...at(n));ink.stroke();inkTex.needsUpdate=true}last=f.down?n.slice():null;
  if(f.erasing){const [a,b]=at(f.pose.rub);ink.globalCompositeOperation='destination-out';const q=ink.createRadialGradient(a,b,5,a,b,31);q.addColorStop(0,'rgba(0,0,0,.62)');q.addColorStop(.7,'rgba(0,0,0,.45)');q.addColorStop(1,'rgba(0,0,0,0)');ink.fillStyle=q;ink.fillRect(a-31,b-31,62,62);inkTex.needsUpdate=true}}
 function fit(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return false;const cap=small.matches?1.75:2;if(!ratio||ratio>cap)ratio=Math.min(devicePixelRatio||1,cap);const k=w+'x'+h+'@'+ratio+view;if(k!==size){size=k;renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);const s=w/h;cam.aspect=s;
   // keep head, hands and counter in view for any shape of canvas
   // on wide screens she stands above the greeting; on phones she stands left of it
   if(view==='peek'){const top=1.01,low=.5,need=Math.max(top-low,.44/s),d=need/2/Math.tan(cam.fov*Math.PI/360);cam.position.set(0,low+need/2+.1,d+.1);cam.lookAt(0,low+need/2,.1);cam.updateProjectionMatrix();return true}
   const phone=small.matches,part=phone?.6:1,top=phone?1.01:1.03,low=phone?.478:.315,need=Math.max(top-low,(phone?.52:.60)/(s*part)),mid=(top+low)/2+(need-(top-low))*(phone?.3:-.1),d=need/2/Math.tan(cam.fov*Math.PI/360),x=phone?need*s*(1-part)/2:-.022;cam.position.set(x,mid+.10,d+.1);cam.lookAt(x,mid,.1);cam.updateProjectionMatrix()}return true}
 // drop resolution before dropping smoothness
 function pace(ms){frames++;slow=slow*.94+ms*.06;if(frames>45&&slow>30&&ratio>1){ratio=Math.max(1,ratio-.35);frames=0;slow=16}}
 let clock=0,view='scene',hold=0,since=99;const WAIT=1.7,edge=new Vector3();
 // stand the (unseen) counter edge exactly on the kitchen's table
 function align(){const row=globalThis.kitchenTableRow,w=canvas.clientWidth,h=canvas.clientHeight;cam.clearViewOffset();if(view!=='scene'||!row)return;cam.updateMatrixWorld();edge.set(0,.505,.142).project(cam);cam.setViewOffset(w,h,0,(1-edge.y)/2*h-(row-canvas.getBoundingClientRect().top),w,h)}
 const api={canvas,get lost(){return dead},director,
  // every arrival starts at the far end of the walk, and waits there until a frame has really been shown
  restart(state){director.reset(state);hold=2;since=/sending|success|error/.test(state)?99:0;last=null;ink.clearRect(0,0,410,560);inkTex.needsUpdate=true;clock=0;life.look(null);lookKey=''},
  render(state){if(dead||!fit())return;align();const now=performance.now(),raw=clock?now-clock:16;clock=now;let dt=hold>0?(hold--,0):Math.min(.05,raw/1000);if(since<WAIT){since+=dt;dt=0}if(raw<400)pace(raw);
   director.set(state);const f=director.step(dt),k=JSON.stringify(f.look);if(k!==lookKey){const a=f.look;if(!a||!lookKey||lookKey==='null'||Math.abs(a[0]-(JSON.parse(lookKey)||[9])[0])>.05){life.look(a?a[0]:null,a?a[1]:0);lookKey=k}}
   const happy=Math.min(1,f.pose.joy/.7);for(const o of [body,nails,mouth,cavity])if(o?.morphTargetInfluences?.length>1)o.morphTargetInfluences[1]=happy;life.joy(happy);life.step(dt);const m=Math.min(1,Math.max(0,(f.thumb-.35)/.6)),mi=m*m*(3-2*m);body.morphTargetInfluences[0]=mi;if(nails?.morphTargetInfluences)nails.morphTargetInfluences[0]=mi;
   const report=act.pose(f.t,f.pose),cpu=performance.now()-now;draw(f);renderer.render(scene,cam);api.info={reach:report.arm,cpu,frames:(api.info?.frames||0)+1,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,ms:slow,ratio}},
  frame(name){view=name;if(name==='peek')since=99;counter.visible=tablet.visible=name!=='peek';clock=0},
  pause(){clock=0},
  dispose(){dead=true;scene.traverse(o=>{o.geometry?.dispose();for(const m of [].concat(o.material||[])){for(const v of Object.values(m))v?.isTexture&&v.dispose();m.dispose()}});env.dispose();renderer.dispose();renderer.forceContextLoss()}};
 // prepare everything before she is shown, so the first frames do not stutter
 director.step(0);act.pose(30,{});renderer.setSize(64,64,false);await renderer.compileAsync(scene,cam);renderer.render(scene,cam);director.reset('welcome');
 return api}
