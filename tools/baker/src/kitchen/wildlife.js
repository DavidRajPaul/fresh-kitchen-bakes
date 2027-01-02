// The garden outside her window: two small birds that drop by a branch, and two butterflies on the flowers.
// They live in their own little 3D scene, which is drawn into a picture that the window shows behind its frame.
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const R=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(91);
const V=(...a)=>new T.Vector3(...a),C=c=>new T.Color(c);
const between=(a,b)=>a+(b-a)*R();
const clamp=v=>Math.min(1,Math.max(0,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
const ease=(now,to,dt,speed)=>now+(to-now)*(1-Math.exp(-dt*speed));

function canvas(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
// soft barbs, laid head to tail, so a smooth shape reads as plumage
const plumage=()=>plumage.t||=(()=>{const t=canvas(256,256,(g,W,H)=>{g.fillStyle='#ececec';g.fillRect(0,0,W,H);
 for(let i=0;i<1700;i++){const x=R()*W,y=R()*H,v=R()<.5?255:150;g.strokeStyle=`rgba(${v},${v},${v},${.25+R()*.3})`;g.lineWidth=.8+R()*1.4;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+(R()-.5)*6,y+6,x+(R()-.5)*8,y+10+R()*12);g.stroke()}});
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,1.5);return t})();
const feathered=(o={})=>new T.MeshStandardMaterial({map:plumage(),vertexColors:true,roughness:.9,side:T.DoubleSide,...o});

// a smooth body drawn through rings along z: [z, y, half width, half height]
function loft(rings,paint,sides=28){
 const pos=[],uv=[],col=[],idx=[],steps=32,curve=new T.CatmullRomCurve3(rings.map(r=>V(r[2],r[1],r[0])),false,'centripetal'),tall=new T.CatmullRomCurve3(rings.map(r=>V(r[3],0,r[0])),false,'centripetal');
 for(let i=0;i<=steps;i++){const p=curve.getPoint(i/steps),q=tall.getPoint(i/steps);
  for(let j=0;j<=sides;j++){const a=j/sides*Math.PI*2,x=Math.sin(a)*Math.max(0,p.x),y=p.y+Math.cos(a)*Math.max(0,q.x);pos.push(x,y,p.z);uv.push(j/sides,i/steps);const c=paint(x,Math.cos(a),p.z,i/steps);col.push(c.r,c.g,c.b)}}
 for(let i=0;i<steps;i++)for(let j=0;j<sides;j++){const a=i*(sides+1)+j,b=a+sides+1;idx.push(a,b,a+1,b,b+1,a+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g}
// one feather, root at the origin, tip along -z, lying flat
function feather(len,wid,root,tip,dip=0){const g=new T.PlaneGeometry(1,1,4,8),p=g.attributes.position,col=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i++){const s=p.getX(i)*2,u=p.getY(i)+.5,w=wid*.5*Math.pow(Math.sin(Math.PI*Math.min(1,u*.82+.12)),.6)*(u>.999?.08:1);
  p.setXYZ(i,s*w,-Math.abs(s)*w*.18-u*u*dip,-u*len);const c=C(root).lerp(C(tip),smooth(u*1.3-.15));if(Math.abs(s)<.1)c.multiplyScalar(.75);col.set([c.r,c.g,c.b],i*3)}
 g.setAttribute('color',new T.BufferAttribute(col,3));g.computeVertexNormals();return g}
const placed=(g,x,y,z,rx=0,ry=0,rz=0)=>g.applyMatrix4(new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),V(1,1,1)));

const SPECIES={
 // a northern cardinal: all red, a crest, a black mask and a stout orange bill
 cardinal:{size:1,crest:1,red:true,beak:'#e8702c',beakSize:[.0105,.024],leg:'#7a4a3a',tail:['#a52a1c','#6d2419'],wing:['#b1301f','#5e271f'],
  body:(x,up,z)=>up>.35?C('#a8291b').lerp(C('#7d2a20'),clamp((up-.35)*1.6)):C('#c93520').lerp(C('#dc5a3a'),clamp(-up)),
  head:(x,up,z,y)=>{const mask=z>.014&&y<.012&&y>-.022;return mask?C('#1b1210'):C('#c22f1c').lerp(C('#a8271a'),clamp(up))}},
 // a black-capped chickadee: black cap and bib, white cheeks, grey back, buff sides
 chickadee:{size:.86,crest:0,beak:'#201c1c',beakSize:[.0062,.014],leg:'#5a5a66',tail:['#6d7076','#3d4046'],wing:['#7b7f86','#34363c'],
  body:(x,up,z)=>up>.3?C('#868a8f'):up>-.45?C('#d6b48c').lerp(C('#efe4d2'),clamp(1-Math.abs(x)*30)):C('#f4eee2'),
  head:(x,up,z,y)=>y>.006-Math.max(0,-z)*.15?C('#151414'):(y<-.014&&z>0&&Math.abs(x)<.018)?C('#181716'):C('#f6f3ec')}};

function makeBird(kind){
 const s=SPECIES[kind],group=new T.Group(),tilt=new T.Group(),mat=feathered();group.add(tilt);
 const mesh=(g,m=mat,parent=tilt)=>{const o=new T.Mesh(g,m);parent.add(o);return o};
 // body: round breast, narrow rump
 const body=mesh(loft([[-.052,.004,.002,.002],[-.04,.004,.014,.012],[-.018,.0,.027,.027],[.006,.0,.033,.034],[.028,.008,.028,.029],[.042,.018,.017,.018],[.05,.024,.004,.004]],s.body));
 // head, on its own joint so that it can look about
 const neck=new T.Group();neck.position.set(0,.022,.03);tilt.add(neck);
 const head=new T.Group();head.position.set(0,.014,.008);neck.add(head);
 mesh(loft([[-.028,-.008,.003,.003],[-.017,-.002,.019,.019],[.002,.002,.0255,.0245],[.018,.0,.019,.018],[.027,-.002,.009,.008],[.031,-.003,.0015,.0015]],(x,up,z,k)=>s.head(x,up,z,up*.023)),mat,head);
 if(s.crest){const crest=[];for(let i=0;i<13;i++){const k=i/12;crest.push(placed(feather(.018+.022*Math.sin(k*Math.PI*.85),.017,'#c22f1c','#b52c1b'),(i%3-1)*.004,.019-Math.abs(k-.4)*.006,.016-k*.03,.55+(1-k)*.45,0,0))}mesh(mergeGeometries(crest),mat,head)}
 const horn=new T.MeshStandardMaterial({color:s.beak,roughness:.35}),[br,bl]=s.beakSize;
 const cone=(r,l,flat)=>{const g=new T.ConeGeometry(r,l,14,1);g.rotateX(Math.PI/2);g.translate(0,0,l/2);g.scale(1,flat,1);return g};
 const upper=mesh(cone(br,bl,.75),horn,head);upper.position.set(0,-.002,.025);upper.rotation.x=.08;
 const lower=mesh(cone(br*.8,bl*.72,.55),horn,head);lower.position.set(0,-.0085,.024);
 const ink=new T.MeshStandardMaterial({color:'#0d0806',roughness:.08,metalness:.2}),glint=new T.MeshBasicMaterial({color:'#ffffff'}),lids=[];
 for(const side of [-1,1]){const eye=new T.Group();eye.position.set(side*.0212,.0045,.012);head.add(eye);lids.push(eye);
  mesh(new T.SphereGeometry(.0052,16,12),ink,eye);const g=mesh(new T.SphereGeometry(.0012,8,6),glint,eye);g.position.set(side*.0045,.0022,.0018);
  const ring=mesh(new T.TorusGeometry(.0053,.0008,6,20),new T.MeshStandardMaterial({color:'#5a4038',roughness:.6}),eye);ring.position.x=side*.0012;ring.rotation.y=side*Math.PI/2.2}
 // tail: a narrow fan of long feathers
 const tail=new T.Group();tail.position.set(0,.006,-.044);tilt.add(tail);
 {const f=[];for(let i=-3;i<=3;i++)f.push(placed(feather(.078-Math.abs(i)*.004,.0125,s.tail[0],s.tail[1]),i*.0022,-Math.abs(i)*.0006,0,0,-i*.052,0));mesh(mergeGeometries(f),mat,tail)}
 // wings folded along the sides, and open wings for flight
 const folded=[],open=[];
 for(const side of [-1,1]){
  const f=[];
  for(const [n,len,wid,y,z,spread] of [[5,.03,.017,.017,.022,.16],[5,.046,.015,.009,.012,.12],[6,.072,.012,.002,.004,.075]])for(let i=0;i<n;i++){const k=i/(n-1);
   f.push(placed(feather(len*(1-k*.18),wid,i%2?s.wing[0]:s.wing[0],s.wing[len>.05?1:0]),side*(.0285-k*.003+(len<.05?.0025:0)),y-k*.02,z-k*.006,-.12-spread*(.5-k),side*(.16),side*(Math.PI/2-.25)))}
  if(kind==='chickadee')for(let i=0;i<4;i++)f.push(placed(feather(.05,.0028,'#f2efe8','#cfccc4'),side*.032,.008-i*.006,.008-i*.003,-.14,side*.16,side*1.3));
  folded.push(mesh(mergeGeometries(f),mat));
  const wing=new T.Group(),hand=new T.Group();wing.position.set(side*.02,.016,.012);hand.position.set(side*.043,0,0);wing.add(hand);tilt.add(wing);
  const inner=[],outer=[];
  for(let i=0;i<9;i++)inner.push(placed(feather(.05+(i%2)*.003,.017,s.wing[0],s.wing[1]),side*i*.0054,-(i%2)*.0006,.012,0,-side*.05,0));
  for(let i=0;i<9;i++){const k=i/8;outer.push(placed(feather(.056+k*.026-(i===8?.012:0),.0135,s.wing[0],s.wing[1]),side*i*.0036,-(i%2)*.0006,.012-k*.006,0,-side*(.15+k*k*1.05),0))}
  mesh(mergeGeometries(inner),mat,wing);mesh(mergeGeometries(outer),mat,hand);open.push({wing,hand,side})}
 // legs and toes, curled round the branch
 const skin=new T.MeshStandardMaterial({color:s.leg,roughness:.6}),legs=new T.Group();group.add(legs);
 for(const side of [-1,1]){const parts=[],tube=(...pts)=>parts.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts),10,.0021,6));
  const x=side*.012,foot=V(x,0,.004);tube(V(x,.03,-.004),V(x,.016,-.008),foot);
  for(const [dx,dz] of [[-.008,.014],[0,.017],[.008,.014],[0,-.013]])tube(foot,V(x+dx*.6,.001,.004+dz*.6),V(x+dx,-.006,.004+dz));
  mesh(mergeGeometries(parts),skin,legs)}
 group.scale.setScalar(s.size*1.05);
 const wings=flying=>{for(const f of folded)f.visible=!flying;for(const w of open)w.wing.visible=flying};
 wings(false);
 return {group,tilt,neck,head,upper,lower,tail,legs,lids,open,wings,body}}

// what a perched bird does: its head snaps from one look to the next and holds still in between
function life(bird,perches){
 const p={state:'away',t:0,wait:between(1,3),at:V(),from:V(),mid:V(),to:V(),face:1,yaw:0,headYaw:0,headPitch:0,headRoll:0,want:[0,0,0],next:0,act:null,actT:0,nextAct:1,flap:0,blink:between(1,4),stay:10,perch:0};
 const {group,tilt,neck,head,lower,tail,legs,open}=bird;group.visible=false;
 const path=(k,out)=>out.copy(p.from).multiplyScalar((1-k)*(1-k)).addScaledVector(p.mid,2*k*(1-k)).addScaledVector(p.to,k*k);
 const heading=()=>{const d=p.to.x-p.from.x;return d>0?1:-1};
 function arrive(){p.perch=Math.floor(R()*perches.length);const at=perches[p.perch].pos,side=R()<.5?-1:1;p.to.copy(at);p.from.set(side*.36,at.y+between(.02,.1),.02);p.mid.set(side*.1,at.y+between(.05,.09),.05);p.state='in';p.t=0;p.face=heading();group.visible=true}
 function leave(){const side=R()<.6?p.face:-p.face;p.from.copy(group.position);p.to.set(side*.38,p.from.y+between(.05,.16),0);p.mid.set(p.from.x+side*.06,p.from.y+.08,.06);p.face=side;p.state='out';p.t=0;group.visible=true}
 const ACTS={
  // a little call: the bill opens twice
  chirp:{len:.9,run:k=>{const o=(k<.35||k>.5&&k<.85)?Math.abs(Math.sin(k*Math.PI*6)):0;lower.rotation.x=o*.5;head.position.y=.014+o*.002}},
  // turning to tidy the feathers on its back
  preen:{len:1.9,run:(k)=>{const m=smooth(k*4)*smooth((1-k)*4),nib=Math.sin(k*46)*.09*m;p.want=[2.2*m*p.side,.5*m+nib,.45*m*p.side]}},
  // a quick flick of the tail
  flick:{len:.45,run:k=>{tail.rotation.x=Math.sin(k*Math.PI*3)*.35*(1-k)}},
  // a hop that turns it to face the other way
  hop:{len:.34,run:k=>{group.position.y=p.at.y+Math.sin(k*Math.PI)*.03;if(k>.25){p.face=p.turn}bird.wings(k>.15&&k<.75);for(const w of open){w.wing.rotation.set(0,w.side*.2,w.side*Math.sin(k*30)*.9);w.hand.rotation.z=0}}},
  // looking down at the branch and wiping its bill
  wipe:{len:.8,run:k=>{const m=Math.sin(k*Math.PI);p.want=[Math.sin(k*18)*.7*m,.95*m,0];tilt.rotation.x=-.5+.75*m}}};
 const pose=(dt)=>{group.rotation.y=ease(group.rotation.y,p.face*1.15+p.yaw,dt,16)};
 function step(dt,now){
  p.t+=dt;
  if(p.state==='away'){if((p.wait-=dt)<=0)arrive();return}
  if(p.state==='in'||p.state==='out'){
   const incoming=p.state==='in',len=incoming?1.35:.95,k=Math.min(1,p.t/len),e=incoming?1-Math.pow(1-k,1.9):Math.pow(k,1.5);
   path(e,group.position);
   // small birds fly in bursts: a few quick beats, then wings tucked for a moment
   const flare=incoming&&k>.72,rest=!flare&&!(incoming?false:k<.45)&&((p.t*3.1)%1)>.68;
   p.flap+=dt*(flare?13:11)*Math.PI*2;const beat=Math.sin(p.flap),lag=Math.sin(p.flap-1.1);
   bird.wings(!rest);
   for(const w of open){w.wing.rotation.set(flare?-.5:0,w.side*(flare?.1:.16-Math.max(0,-beat)*.3),w.side*(beat*.95+(flare?.35:.08)));w.hand.rotation.z=w.side*lag*.55}
   const upright=incoming?smooth((k-.6)/.4):1-smooth(k/.3);
   tilt.rotation.x=T.MathUtils.lerp(-.08-(incoming?0:.25*(1-k)),-.5,upright)-(flare?Math.sin((k-.72)/.28*Math.PI)*.5:0);
   tail.rotation.x=flare?.45:0;legs.visible=incoming?k>.7:k<.15;legs.rotation.x=flare?-.4:0;
   group.rotation.y=p.face*1.3;group.rotation.z=beat*.03;
   neck.rotation.set(-tilt.rotation.x*.7,0,0);head.rotation.set(0,0,0);lower.rotation.x=0;
   if(k>=1){if(incoming){p.state='sit';p.t=0;p.at.copy(p.to);p.stay=between(9.5,12.5);p.next=.35;p.nextAct=between(1.4,2.4);p.act=null;p.want=[0,0,0];bird.wings(false);group.rotation.z=0}else{p.state='away';p.wait=between(5,11);group.visible=false}}
   return}
  // sitting
  const land=Math.max(0,1-p.t/.5),ready=smooth((p.t-p.stay+.35)/.3);
  group.position.copy(p.at);group.position.y+=perches[p.perch].sway();
  tilt.rotation.x=-.5+Math.sin(land*9)*land*.22+ready*.38;
  tilt.position.y=.034-Math.sin(land*Math.PI)*.008-ready*.01+Math.sin(now*5.2)*.0004;
  bird.body.scale.set(1+Math.sin(now*9)*.008,1+Math.sin(now*9)*.01,1);
  legs.visible=true;legs.rotation.x=0;
  tail.rotation.x=ease(tail.rotation.x,land*.5,dt,10);lower.rotation.x=0;head.position.y=.014;
  if((p.next-=dt)<=0&&p.act?.name!=='preen'&&p.act?.name!=='wipe'){
   // one quick look: to a side, up at the sky, down at the ground, or head cocked
   const r=R();p.want=r<.4?[between(.6,1.6)*(R()<.5?-1:1),between(-.15,.15),between(-.15,.15)]:r<.55?[between(-.4,.4),between(-.65,-.35),between(-.3,.3)]:r<.7?[between(-.9,.9),between(.35,.75),between(-.2,.2)]:r<.85?[between(-.7,.7),0,between(.35,.6)*(R()<.5?-1:1)]:[-p.face*between(.8,1.25),0,0];
   p.next=between(.35,1.35)}
  if(!p.act&&(p.nextAct-=dt)<=0&&p.t<p.stay-2.2){const r=R(),name=r<.24?'chirp':r<.44?'preen':r<.66?'flick':r<.86?'hop':'wipe';p.act={name,...ACTS[name]};p.actT=0;p.side=R()<.5?-1:1;p.turn=-p.face}
  if(p.act){p.actT+=dt;const k=Math.min(1,p.actT/p.act.len);p.act.run(k);if(k>=1){if(p.act.name==='hop')bird.wings(false);lower.rotation.x=0;p.act=null;p.nextAct=between(.8,2.2)}}
  neck.rotation.set(-tilt.rotation.x*.8+(p.headPitch=ease(p.headPitch,p.want[1],dt,26)),p.headYaw=ease(p.headYaw,p.want[0],dt,26),0);
  head.rotation.z=p.headRoll=ease(p.headRoll,p.want[2],dt,22);
  if((p.blink-=dt)<=0)p.blink=between(1.5,5);for(const eye of bird.lids)eye.scale.y=p.blink<.09?.15:1;
  pose(dt);
  if(p.t>=p.stay){tilt.position.y=.034;bird.body.scale.set(1,1,1);leave()}}
 return {step,info:p,arrive,leave}}

// ---- butterflies ----
function wingPicture(kind){return canvas(256,256,(g)=>{
 // the right pair of wings, body along the left edge, head up
 const fore=()=>{g.beginPath();g.moveTo(6,120);g.bezierCurveTo(40,50,120,2,236,14);g.bezierCurveTo(262,40,214,108,168,132);g.bezierCurveTo(110,146,40,134,6,130);g.closePath()};
 const hind=()=>{g.beginPath();g.moveTo(6,130);g.bezierCurveTo(70,128,180,132,188,178);g.bezierCurveTo(192,226,128,258,84,244);g.bezierCurveTo(40,226,10,176,6,146);g.closePath()};
 const monarch=kind==='monarch';
 for(const [shape,cx,cy] of [[hind,90,180],[fore,110,85]]){g.save();shape();g.clip();
  const q=g.createRadialGradient(20,128,10,cx,cy,180);if(monarch){q.addColorStop(0,'#c8520c');q.addColorStop(.35,'#f07a10');q.addColorStop(1,'#ff9b22')}else{q.addColorStop(0,'#c9a63a');q.addColorStop(.35,'#ffd84a');q.addColorStop(1,'#ffe97e')}g.fillStyle=q;g.fillRect(0,0,256,256);
  g.strokeStyle='#17100c';g.lineCap='round';
  if(monarch){g.lineWidth=5;for(const [x,y] of [[236,14],[240,55],[205,100],[165,132],[188,180],[170,225],[120,250],[60,222]]){g.beginPath();g.moveTo(8,130);g.quadraticCurveTo((x+8)/2+8,(y+130)/2-6,x,y);g.stroke()}}
  else{g.lineWidth=11;for(const [x,y,a,b] of [[70,60,60,136],[125,30,112,120],[178,20,168,92],[110,170,90,222]]){g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+a)/2+8,(y+b)/2,a,b);g.stroke()}}
  g.lineWidth=34;shape();g.stroke();
  g.fillStyle=monarch?'#fff7e8':'#fff2b0';for(let i=0;i<90;i++){const a=i/90*Math.PI*2,x=cx+Math.cos(a)*(shape===fore?132:96),y=cy+Math.sin(a)*(shape===fore?62:64);if(x>60){g.beginPath();g.arc(x+(R()-.5)*8,y+(R()-.5)*8,1.6+R()*2,0,7);g.fill()}}
  if(!monarch&&shape===hind){g.fillStyle='#3f6fd0';for(let i=0;i<4;i++){g.beginPath();g.arc(150-i*26,222-Math.abs(i-1)*6,7,0,7);g.fill()}g.fillStyle='#d8482a';g.beginPath();g.arc(52,212,9,0,7);g.fill()}
  g.restore()}})}
function makeButterfly(kind){
 const group=new T.Group(),mat=new T.MeshStandardMaterial({map:wingPicture(kind),transparent:false,alphaTest:.5,side:T.DoubleSide,roughness:.8,emissive:'#ffffff',emissiveIntensity:.14});mat.emissiveMap=mat.map;
 const wings=[-1,1].map(side=>{const g=new T.PlaneGeometry(.047,.062);g.rotateX(-Math.PI/2);g.translate(.0235,0,0);if(side<0){const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,-p.getX(i));const ix=g.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}g.computeVertexNormals()}const o=new T.Mesh(g,mat);o.position.y=.002;group.add(o);return {o,side}});
 // wings lie in the x/z plane; the head points along -z
 const dark=new T.MeshStandardMaterial({color:'#1c1410',roughness:.6});
 const trunk=new T.Mesh(new T.CapsuleGeometry(.0032,.026,4,10),dark);trunk.rotation.x=Math.PI/2;group.add(trunk);
 const head=new T.Mesh(new T.SphereGeometry(.0042,10,8),dark);head.position.z=-.019;group.add(head);
 for(const side of [-1,1]){const path=new T.CatmullRomCurve3([V(side*.002,.002,-.021),V(side*.008,.008,-.032),V(side*.014,.01,-.042)]);group.add(new T.Mesh(new T.TubeGeometry(path,8,.00055,4),dark));const tip=new T.Mesh(new T.SphereGeometry(.0016,8,6),dark);tip.position.copy(path.getPoint(1));group.add(tip)}
 return {group,wings}}
// flies in loose loops, dipping with each beat, and settles on a flower to open and close its wings slowly
function flutter(fly,flowers,start){
 const pos=fly.group.position,vel=V(),aim=V(),b={state:'fly',t:between(2,5),flap:R()*6,beat:1,target:start,glide:0,phase:R()*6,open:0};
 pos.set(between(-.16,.16),between(-.1,.06),.05);
 const pick=()=>{b.target=(b.target+1+Math.floor(R()*(flowers.length-1)))%flowers.length};
 const face=new T.Quaternion(),up=V(),side=V(),fwd=V(),m=new T.Matrix4();
 function step(dt,now){
  const flower=flowers[b.target];
  if(b.state==='sit'){pos.copy(flower.head);b.t-=dt;b.phase+=dt*(1.6+.9*Math.sin(now*.7));
   b.open=.15+1.15*Math.pow(Math.abs(Math.cos(b.phase)),1.6);
   if(b.t<=0){b.state='fly';b.t=between(3.5,7.5);vel.set(between(-.08,.08),.14,.02);pick()}
  }else{
   b.t-=dt;b.glide-=dt;
   const landing=b.t<=0;
   if(landing)aim.copy(flower.head);else aim.set(Math.sin(now*.53+b.phase)*.14+Math.sin(now*1.7+b.phase*3)*.04,-.04+Math.sin(now*.81+b.phase*2)*.085,.05+Math.sin(now*.6+b.phase)*.02);
   const to=aim.sub(pos),far=to.length();to.setLength(Math.min(landing?.16:.2,far*(landing?2.4:3)));
   vel.lerp(to,1-Math.exp(-dt*(landing?5:2.6)));
   // never a straight line: little sideways jinks
   vel.x+=Math.sin(now*11+b.phase)*dt*.32*Math.min(1,far*8);vel.y+=Math.sin(now*14.3+b.phase*2)*dt*.22*Math.min(1,far*8);
   if(b.glide<-between(.9,2.2))b.glide=between(.12,.3);
   b.flap+=dt*Math.PI*2*(b.glide>0?0:5.6);
   b.open=b.glide>0?ease(b.open,.35,dt,14):.55-Math.cos(b.flap)*.9;
   pos.addScaledVector(vel,dt);pos.y+=Math.sin(b.flap)*dt*(b.glide>0?0:.16);if(b.glide>0)pos.y-=dt*.025;
   if(landing&&far<.012){b.state='sit';b.t=between(2.5,6);b.phase=0}}
  // wings face the room when resting, and lean the way it is going when on the wing
  fwd.set(b.state==='sit'?.35*(b.target%2?1:-1):vel.x*5,b.state==='sit'?1:.55+vel.y*3,-.25).normalize();
  up.set(b.state==='sit'?0:-vel.x*1.5,-.15,1).addScaledVector(fwd,-up.dot(fwd)).normalize();up.addScaledVector(fwd,-up.dot(fwd)).normalize();side.crossVectors(fwd,up).normalize();up.crossVectors(side,fwd);
  face.setFromRotationMatrix(m.makeBasis(side,up,fwd.clone().negate()));fly.group.quaternion.slerp(face,1-Math.exp(-dt*8));
  for(const w of fly.wings)w.o.rotation.z=w.side*b.open}
 return {step,info:b}}

// ---- the branch and the flowers they visit ----
// the branch crosses the clear upper pane, just above the window bars
const BOUGH=.082;
function blossom(scene,at,petal,eye,size){
 const g=new T.Group(),leaf=[];g.position.copy(at);
 const petals=[];for(let i=0;i<9;i++){const a=i/9*Math.PI*2;petals.push(placed(feather(size,size*.5,petal,C(petal).lerp(C('#ffffff'),.45),size*.18),0,0,0,0,a,0))}
 const face=new T.Group();face.rotation.x=.95;face.add(new T.Mesh(mergeGeometries(petals),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.75,emissive:petal,emissiveIntensity:.08})));
 const dot=new T.Mesh(new T.SphereGeometry(size*.27,14,10),new T.MeshStandardMaterial({color:eye,roughness:.9}));dot.scale.y=.55;face.add(dot);g.add(face);
 const green=new T.MeshStandardMaterial({color:'#4c7a32',roughness:.75,vertexColors:false});
 g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(0,-.004,-.004),V(between(-.012,.012),-.06,-.012),V(between(-.02,.02),-.16,-.014)]),12,.0028,5),green));
 for(let i=0;i<3;i++)leaf.push(placed(feather(.055,.022,'#3f6b2a','#6f9c46',.012),0,-.03-i*.028,-.012,-.15,(i%2?1:-1)*between(1,1.9),0));
 g.add(new T.Mesh(mergeGeometries(leaf),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.8})));
 scene.add(g);return g}
function branch(scene){
 const bark=new T.MeshStandardMaterial({map:canvas(256,64,(g,W,H)=>{g.fillStyle='#7a5236';g.fillRect(0,0,W,H);for(let i=0;i<500;i++){g.fillStyle=R()<.5?'rgba(40,22,10,.5)':'rgba(190,150,115,.35)';g.fillRect(R()*W,R()*H,3+R()*16,1+R()*2)}}),roughness:.95});
 const limb=(pts,r0,r1)=>{const curve=new T.CatmullRomCurve3(pts),g=new T.TubeGeometry(curve,48,1,10),p=g.attributes.position;
  for(let i=0;i<=48;i++){const c=curve.getPointAt(i/48),r=r0+(r1-r0)*i/48;for(let j=0;j<=10;j++){const n=i*11+j;p.setXYZ(n,c.x+(p.getX(n)-c.x)*r,c.y+(p.getY(n)-c.y)*r,c.z+(p.getZ(n)-c.z)*r)}}
  g.computeVertexNormals();return {mesh:new T.Mesh(g,bark),curve}};
 const group=new T.Group();group.position.set(-.3,BOUGH,0);
 const main=limb([V(0,-.03,0),V(.13,-.006,.01),V(.27,-.018,.015),V(.4,.004,.008),V(.47,.028,0)],.012,.0045);group.add(main.mesh);
 const twigs=[[V(.16,-.007,.01),V(.19,.03,0),V(.185,.075,-.01)],[V(.37,-.003,.01),V(.42,-.035,0),V(.47,-.045,-.01)],[V(.45,.02,0),V(.46,.07,-.01),V(.5,.1,-.012)]];
 const leaves=[];for(const pts of twigs){group.add(limb(pts,.0048,.0018).mesh);const end=pts[2];for(let i=0;i<5;i++)leaves.push(placed(feather(between(.035,.052),.022,'#568a34','#93b84e',.01),end.x+between(-.008,.008),end.y-i*.006,end.z,between(-.5,.5),i*1.31,between(-.7,.7)))}
 group.add(new T.Mesh(mergeGeometries(leaves),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.75})));
 scene.add(group);return {group,curve:main.curve}}

export function createOutside(renderer,width,height){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(18,width/height,.1,10);camera.position.set(0,0,height/2/Math.tan(9*Math.PI/180));camera.lookAt(0,0,0);
 scene.add(new T.HemisphereLight(0xdcefff,0x8a7a4a,1.9));const sun=new T.DirectionalLight(0xffe6bd,2.4);sun.position.set(1,1.4,1.2);scene.add(sun);
 const target=new T.WebGLRenderTarget(448,Math.round(448*height/width),{samples:4});
 const wood=branch(scene);
 // two places to sit on the branch, both inside the opening between the curtains
 const perches=[.47,.61].map(u=>{const q=wood.curve.getPointAt(u),pos=V();return {pos:pos.set(q.x-.3,q.y+BOUGH+.011,q.z),sway:()=>wood.group.position.y-BOUGH}});
 const blooms=[[-.125,-.165,.03,'#e9607a','#f6c62a',.032],[-.035,-.2,.045,'#fff6e6','#f2a93c',.034],[.06,-.17,.035,'#b57edc','#f6c62a',.03],[.135,-.205,.045,'#f2a93c','#7a4a12',.033]];
 const flowers=blooms.map(([x,y,z,p,e,s],i)=>{const g=blossom(scene,V(x,y,z),p,e,s);return {g,x,y,z,phase:i*1.7,head:V(x,y+.012,z+.008)}});
 const birds=['cardinal','chickadee'].map(k=>{const b=makeBird(k);scene.add(b.group);return life(b,perches)});
 const flies=['monarch','swallowtail'].map((k,i)=>{const b=makeButterfly(k);scene.add(b.group);return flutter(b,flowers,i*2)});
 // the cardinal first; the chickadee joins part-way through some visits
 birds[0].info.wait=1.2;birds[1].info.wait=between(9,13);
 let clock=0;const held=new T.Color();
 function step(dt){
  clock+=dt;
  wood.group.position.y=BOUGH+Math.sin(clock*1.3)*.0025+Math.sin(clock*.47)*.002;
  for(const f of flowers){const dx=Math.sin(clock*1.5+f.phase)*.004;f.g.position.x=f.x+dx;f.g.rotation.z=-dx*3;f.head.x=f.x+dx}
  for(let i=0;i<birds.length;i++){const b=birds[i],other=birds[1-i].info;
   // two birds never share a perch
   if(b.info.state==='away'&&b.info.wait<=dt&&other.state!=='away'&&other.state!=='sit')b.info.wait+=1;
   b.step(dt,clock);
   if(b.info.state==='in'&&b.info.t<=dt&&other.state==='sit'&&other.perch===b.info.perch){b.info.perch=1-other.perch;b.info.to.copy(perches[b.info.perch].pos)}}
  for(const f of flies)f.step(dt,clock)}
 function draw(){const was=renderer.getRenderTarget(),alpha=renderer.getClearAlpha();renderer.getClearColor(held);renderer.setRenderTarget(target);renderer.setClearColor(0,0);renderer.clear();renderer.render(scene,camera);renderer.setRenderTarget(was);renderer.setClearColor(held,alpha)}
 return {texture:target.texture,step,draw,birds,flies}}
