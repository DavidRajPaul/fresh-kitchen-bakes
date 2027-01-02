// The things that make the kitchen pretty up close: glazed crockery, glass jars and bottles,
// a vase of real-petalled flowers, and linen curtains that are simulated as cloth.
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const R=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(23);
const V=(...a)=>new T.Vector3(...a);
const mix=(a,b,k)=>new T.Color(a).lerp(new T.Color(b),k);

// colour, normal and roughness maps painted together, so light catches the surface
function maps(size,paint,rx=1,ry=1,strength=2){
 const cv=[0,1,2].map(()=>{const c=document.createElement('canvas');c.width=c.height=size;return c}),[c,h,q]=cv.map(x=>x.getContext('2d',{willReadFrequently:true}));
 h.fillStyle='#808080';h.fillRect(0,0,size,size);paint(c,h,q,size);
 const src=h.getImageData(0,0,size,size).data,out=h.createImageData(size,size),at=(x,y)=>src[(((y+size)%size)*size+(x+size)%size)*4]/255;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const nx=(at(x-1,y)-at(x+1,y))*strength,ny=(at(x,y+1)-at(x,y-1))*strength,l=Math.hypot(nx,ny,1),i=(y*size+x)*4;out.data[i]=(nx/l*.5+.5)*255;out.data[i+1]=(ny/l*.5+.5)*255;out.data[i+2]=(1/l*.5+.5)*255;out.data[i+3]=255}
 h.putImageData(out,0,0);
 const [map,normalMap,roughnessMap]=cv.map((x,i)=>{const t=new T.CanvasTexture(x);if(!i)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t});
 return {map,normalMap,roughnessMap}}
const grey=v=>`rgb(${v|0},${v|0},${v|0})`;
function speckle(g,S,n,colour,r){g.fillStyle=colour;for(let i=0;i<n;i++){g.beginPath();g.arc(R()*S,R()*S,r*(.4+R()),0,7);g.fill()}}

// hand-glazed stoneware: pooled colour, iron speckles, a slightly uneven surface
const glazes=new Map();
function glaze(colour,band){const key=colour+(band||'');if(glazes.has(key))return glazes.get(key);
 const t=maps(256,(c,h,q,S)=>{c.fillStyle=colour;c.fillRect(0,0,S,S);q.fillStyle=grey(55);q.fillRect(0,0,S,S);
  for(let i=0;i<90;i++){const x=R()*S,y=R()*S,r=12+R()*40,g=c.createRadialGradient(x,y,0,x,y,r),w=R()<.5?'255,255,255':'60,30,10';g.addColorStop(0,`rgba(${w},.07)`);g.addColorStop(1,`rgba(${w},0)`);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);const d=h.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,`rgba(${w},.10)`);d.addColorStop(1,`rgba(${w},0)`);h.fillStyle=d;h.fillRect(x-r,y-r,r*2,r*2)}
  speckle(c,S,420,'rgba(70,40,20,.4)',.9);
  if(band){c.strokeStyle=band;c.lineWidth=3;for(const y of [S*.36,S*.66]){c.beginPath();c.moveTo(0,y);c.lineTo(S,y);c.stroke()}
   c.fillStyle=band;for(let i=0;i<8;i++){const x=(i+.5)*S/8,y=S*.51;for(let p=0;p<5;p++){const a=p*1.2566;c.beginPath();c.ellipse(x+Math.cos(a)*7,y+Math.sin(a)*7,6,3.6,a,0,7);c.fill()}c.beginPath();c.ellipse(x+S/16,y+4,8,2.6,.5,0,7);c.fill()}}},1,1,1.6);
 const m=new T.MeshPhysicalMaterial({...t,color:0xffffff,roughness:.8,clearcoat:.8,clearcoatRoughness:.15});glazes.set(key,m);return m}

const cork=()=>cork.m||=new T.MeshStandardMaterial({...maps(128,(c,h,q,S)=>{c.fillStyle='#b78652';c.fillRect(0,0,S,S);for(const [col,n] of [['#8c5f36',260],['#d6ab74',220],['#6d4526',70]])speckle(c,S,n,col,2.2);speckle(h,S,300,'#3a3a3a',2);speckle(h,S,200,'#c8c8c8',1.6);q.fillStyle=grey(220);q.fillRect(0,0,S,S)},2,1,2.4),roughness:1});
const glass=()=>glass.m||=new T.MeshPhysicalMaterial({color:0xcfe6df,emissive:0x4a5f5a,emissiveIntensity:.25,roughness:.32,metalness:0,transparent:true,opacity:.46,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:1.8,specularIntensity:1,depthWrite:false});
const flat=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.7,...o});
// a turned shape from [radius,height] points, smoothed into a curve
const turned=(points,seg=56)=>new T.LatheGeometry(new T.SplineCurve(points.map(p=>new T.Vector2(...p))).getPoints(points.length*6).map(p=>(p.x=Math.max(0,p.x),p)),seg);
const label=(text,w,h)=>{const c=document.createElement('canvas');c.width=256;c.height=160;const g=c.getContext('2d');g.fillStyle='#fbf1dc';g.beginPath();g.roundRect(4,4,248,152,26);g.fill();g.strokeStyle='#8a4a2a';g.lineWidth=5;g.beginPath();g.roundRect(16,16,224,128,18);g.stroke();g.fillStyle='#4a2015';g.textAlign='center';g.textBaseline='middle';g.font='700 46px Georgia, serif';g.fillText(text,128,72,200);g.font='italic 24px Georgia, serif';g.fillText('fresh kitchen',128,118);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,transparent:true,roughness:.75}))};
// a label bent round a container of radius r
const wrapLabel=(text,r,h,arc)=>{const m=label(text,r*arc,h),p=m.geometry=new T.PlaneGeometry(r*arc,h,16,1),a=p.attributes.position;for(let i=0;i<a.count;i++){const t=a.getX(i)/r;a.setXYZ(i,Math.sin(t)*r,a.getY(i),Math.cos(t)*r)}p.computeVertexNormals();return m};

export function decor(scene){
 const put=(o,x,y,z,cast=true)=>{o.position.set(x,y,z);o.traverse?.(m=>{if(m.isMesh){m.castShadow=cast&&!m.material.transparent;m.receiveShadow=true}});scene.add(o);return o};
 const mesh=(g,m)=>new T.Mesh(g,m);
 const at=(parent,g,m,x=0,y=0,z=0)=>{const o=mesh(g,m);o.position.set(x,y,z);parent.add(o);return o};
 const twine=()=>twine.m||=flat('#a8804a',{roughness:1});
 const tie=(group,y,r)=>{for(const dy of [0,.007]){const t=at(group,new T.TorusGeometry(r,.0032,6,40),twine(),0,y+dy);t.rotation.x=Math.PI/2}for(const s of [-1,1]){const loop=at(group,new T.TorusGeometry(.012,.0025,6,20),twine(),s*.012,y+.002,r+.002);loop.rotation.z=s*.5;loop.scale.y=.6}};

 // glass storage jar, filled, with a cork stopper
 const FILL={cookies:['#c98f4e','#b87a3c','#d7a364'],candy:['#e9607a','#f2b63c','#7fbf8e','#fff1d6'],beans:['#5a321b','#6d3d22','#46240f'],sugar:['#fff8ec','#f4ead8']};
 function jar(x,y,z,kind,text){const g=new T.Group(),H=.2,r=.085;
  const cookie=kind==='cookies',sugar=kind==='sugar';
  at(g,turned(cookie?[[0,.004],[r*.4,.004],[r*.4,H*.62],[0,H*.62]]:[[0,.004],[r*.72,.004],[r*.76,.09],[r*.72,H*.7],[r*.4,H*.73],[0,H*.74]],40),flat(mix(FILL[kind][0],'#2a1000',cookie?.55:.25),{roughness:.9}));
  const bit=cookie?turned([[0,0],[.031,0],[.036,.006],[.032,.013],[.016,.017],[0,.017]],20):kind==='beans'?new T.SphereGeometry(.012,10,8):kind==='candy'?new T.SphereGeometry(.017,14,10):new T.BoxGeometry(.016,.014,.016);
  const chips=cookie&&(()=>{const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d');q.fillStyle='#fff';q.fillRect(0,0,128,128);speckle(q,128,60,'rgba(120,70,30,.25)',3);speckle(q,128,34,'#4a2410',3.4);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})();
  const many=kind==='beans'?150:cookie?42:90,inst=new T.InstancedMesh(bit,flat('#ffffff',{roughness:kind==='candy'?.25:.8,...(cookie?{map:chips}:{})}),many),o=new T.Object3D();
  for(let i=0;i<many;i++){if(cookie){// three crooked stacks against the glass, and a few standing on top
     const col=i%4,row=(i/4)|0,a=col*1.5708+.4+(R()-.5)*.25;if(row<9){o.position.set(Math.cos(a)*r*.52+(R()-.5)*.006,.006+row*.0165,Math.sin(a)*r*.52+(R()-.5)*.006);o.rotation.set((R()-.5)*.16,R()*6,(R()-.5)*.16)}else{o.position.set(Math.cos(a)*r*.34,H*.75,Math.sin(a)*r*.34);o.rotation.set(1.25+(R()-.5)*.3,0,0);o.rotation.y=R()*6}}
   else{const a=R()*6.283,k=R()<.75?1:Math.sqrt(R()),rr=r*.83*k,top=i%4===0;o.position.set(Math.cos(a)*rr,top?H*.76+R()*.014:.014+R()*(H*.74),Math.sin(a)*rr);o.rotation.set((R()-.5)*3,R()*6,(R()-.5)*3);if(kind==='beans')o.scale.set(1,.7,.75)}
   o.updateMatrix();inst.setMatrixAt(i,o.matrix);inst.setColorAt(i,new T.Color(FILL[kind][(R()*FILL[kind].length)|0]))}
  g.add(inst);
  const shell=at(g,turned([[0,0],[r*.94,0],[r*1.02,.02],[r*1.03,H*.7],[r*.92,H*.84],[r*.72,H*.92],[r*.74,H*.99],[r*.8,H]]),glass());shell.renderOrder=3;
  const lip=at(g,new T.TorusGeometry(r*.77,.006,10,56),new T.MeshPhysicalMaterial({color:0xe6f2ee,roughness:.05,transparent:true,opacity:.55,envMapIntensity:2}),0,H);lip.rotation.x=Math.PI/2;
  at(g,turned([[0,H-.01],[r*.7,H-.01],[r*.76,H+.012],[r*.8,H+.03],[r*.74,H+.042],[0,H+.046]],40),cork());
  tie(g,H*.875,r*.86);
  if(text){const l=wrapLabel(text,r*1.045,.058,1.35);l.position.y=H*.42;g.add(l)}
  return put(g,x,y,z)}

 // lidded stoneware canister
 function pot(x,y,z,colour,text,s=1){const g=new T.Group(),light=new T.Color(colour).getHSL({}).l>.6,m=glaze(colour,text?null:light?'#8a4a2a':'#f3e3c3');
  at(g,turned([[0,0],[.066,0],[.078,.012],[.092,.07],[.09,.14],[.074,.183],[.062,.196],[.066,.206],[.06,.208]]),m);
  at(g,turned([[0,.238],[.03,.236],[.062,.224],[.071,.214],[.068,.206],[0,.206]]),cork());
  at(g,turned([[0,.268],[.015,.264],[.019,.253],[.01,.245],[.011,.235],[0,.235]],24),m);
  if(text){const l=wrapLabel(text,.0935,.064,1.45);l.position.y=.1;g.add(l)}
  g.scale.setScalar(s);return put(g,x,y,z)}

 // milk bottle in cloudy glass with a black screw cap
 const cloudy=()=>cloudy.m||=Object.assign(glass().clone(),{opacity:.66,roughness:.45});
 function bottle(x,y,z,text='MILK'){const g=new T.Group();
  at(g,turned([[0,.006],[.052,.006],[.056,.03],[.056,.165],[.046,.205],[.027,.244],[.023,.27],[0,.272]],40),flat('#fffaf0',{roughness:.35}));
  const shell=at(g,turned([[0,0],[.058,0],[.065,.012],[.065,.17],[.054,.214],[.033,.248],[.03,.286],[.033,.292]]),cloudy());shell.renderOrder=3;
  const black=new T.MeshStandardMaterial({color:'#17130f',roughness:.32,metalness:.25});
  const cap=new T.CylinderGeometry(.0355,.0355,.028,96,1),a=cap.attributes.position;for(let i=0;i<a.count;i++){const r=Math.hypot(a.getX(i),a.getZ(i));if(r<.01)continue;const k=1+.035*Math.sign(Math.sin(Math.atan2(a.getX(i),a.getZ(i))*30));a.setX(i,a.getX(i)*k);a.setZ(i,a.getZ(i)*k)}cap.computeVertexNormals();
  at(g,cap,black,0,.299);const rim=at(g,new T.TorusGeometry(.034,.0035,8,48),black,0,.313);rim.rotation.x=Math.PI/2;
  const l=wrapLabel(text,.0665,.056,1.5);l.position.y=.095;g.add(l);
  g.scale.setScalar(.74);return put(g,x,y,z)}

 // hammered copper kettle with a swan neck
 function kettle(x,y,z){const g=new T.Group(),t=maps(256,(c,h,q,S)=>{c.fillStyle='#c97a45';c.fillRect(0,0,S,S);q.fillStyle=grey(70);q.fillRect(0,0,S,S);for(let i=0;i<520;i++){const X=R()*S,Y=R()*S,r=5+R()*6,d=h.createRadialGradient(X,Y,0,X,Y,r);d.addColorStop(0,'rgba(40,40,40,.7)');d.addColorStop(1,'rgba(128,128,128,0)');h.fillStyle=d;h.fillRect(X-r,Y-r,r*2,r*2);c.fillStyle=`rgba(${R()<.5?'255,200,150':'110,50,20'},.10)`;c.beginPath();c.arc(X,Y,r*.8,0,7);c.fill()}},3,1,2),cu=new T.MeshStandardMaterial({...t,metalness:.95,roughness:.55,envMapIntensity:1.6}),brass=flat('#d9b066',{metalness:.95,roughness:.22}),wood=flat('#3b1d10',{roughness:.4});
  at(g,turned([[0,0],[.085,0],[.108,.018],[.118,.07],[.102,.122],[.066,.152],[.045,.158]]),cu);
  at(g,turned([[0,.188],[.028,.182],[.052,.166],[.056,.156],[.046,.154]]),cu);at(g,new T.SphereGeometry(.016,20,14),wood,0,.198);
  for(const [h,r] of [[.018,.108],[.128,.098]]){const b=at(g,new T.TorusGeometry(r,.005,8,64),brass,0,h);b.rotation.x=Math.PI/2}
  const neck=new T.CatmullRomCurve3([V(.1,.05,0),V(.155,.068,0),V(.165,.13,0),V(.2,.17,0)]),tube=new T.TubeGeometry(neck,32,1,16),p=tube.attributes.position,n=tube.attributes.normal;for(let i=0;i<p.count;i++){const k=Math.floor(i/17)/32,c=neck.getPointAt(k),rr=.022-.014*k;p.setXYZ(i,c.x+n.getX(i)*rr,c.y+n.getY(i)*rr,c.z+n.getZ(i)*rr)}at(g,tube,cu);
  const bow=new T.CatmullRomCurve3([V(-.085,.13,0),V(-.08,.225,0),V(0,.262,0),V(.08,.225,0),V(.085,.13,0)]);at(g,new T.TubeGeometry(bow,48,.006,10),brass);
  at(g,new T.TubeGeometry(new T.CatmullRomCurve3([bow.getPointAt(.38),bow.getPointAt(.5),bow.getPointAt(.62)]),20,.013,12),wood);
  return put(g,x,y,z)}

 // one curved petal or leaf: u runs from stalk to tip
 function blade(len,wid,cup,curl,from,to,tip=.25){const g=new T.PlaneGeometry(1,1,6,8),p=g.attributes.position,col=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){const v=p.getX(i)*2,u=p.getY(i)+.5,w=wid*Math.pow(Math.sin(Math.PI*(.06+u*(.94-tip*.25))),.6)*.5;
   p.setXYZ(i,v*w,u*len,cup*v*v*w-curl*u*u*u*len);const c=mix(from,to,Math.pow(u,.8)).offsetHSL(0,0,-Math.abs(v)*.02+(1-Math.abs(v))*(u<.5?-.02:.01));col.set([c.r,c.g,c.b],i*3)}
  g.setAttribute('color',new T.BufferAttribute(col,3));g.computeVertexNormals();return g}
 const ring=(list,n,geo,radius,tilt,height,turn=0)=>{for(let i=0;i<n;i++){const a=turn+i/n*6.283+(R()-.5)*.25,g=geo.clone();g.rotateX(tilt+(R()-.5)*.14);g.translate(0,height,radius);g.rotateY(a);list.push(g)}};
 const blooms={
  rose(dark,light){const l=[];[[3,.004,.1,.03,.021],[4,.007,.28,.031,.027],[5,.009,.55,.033,.032],[6,.011,.86,.036,.037],[7,.012,1.22,.037,.04]].forEach(([n,rad,tilt,len,wid],k)=>ring(l,n,blade(len,wid,.9-k*.12,.06+k*.06,dark,light),rad,tilt,0,k*2.1));return l},
  daisy(dark,light){const l=[];ring(l,16,blade(.044,.014,.45,.12,dark,light,.6),.009,1.35,.004);ring(l,13,blade(.035,.012,.45,.05,dark,light,.6),.008,1.1,.006,.2);
   const heart=new T.SphereGeometry(.013,16,8,0,6.283,0,1.6);heart.scale(1,.75,1);const c=new Float32Array(heart.attributes.position.count*3);for(let i=0;i<c.length;i+=3){const k=mix('#c98a10','#f6c62a',R());c.set([k.r,k.g,k.b],i)}heart.setAttribute('color',new T.BufferAttribute(c,3));heart.translate(0,.005,0);l.push(heart);return l},
  ranunculus(dark,light){const l=[];[[5,.001,.15,.017],[7,.004,.4,.021],[9,.007,.68,.025],[10,.01,.98,.029],[11,.012,1.28,.032]].forEach(([n,rad,tilt,len],k)=>ring(l,n,blade(len,len*.95,1.1-k*.12,.02,dark,light,.9),rad,tilt,.012-k*.003,k*1.7));return l}};
 const petalMat=()=>petalMat.m||=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.62,envMapIntensity:.8});
 const leafMat=()=>leafMat.m||=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,128,128);g.strokeStyle='rgba(30,60,10,.45)';g.lineWidth=3;g.beginPath();g.moveTo(64,128);g.lineTo(64,4);g.stroke();g.lineWidth=1.5;for(let y=112;y>16;y-=15)for(const s of [-1,1]){g.beginPath();g.moveTo(64,y);g.quadraticCurveTo(64+s*28,y-6,64+s*60,y-30);g.stroke()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return new T.MeshStandardMaterial({map:t,vertexColors:true,side:T.DoubleSide,roughness:.55})})();
 const merge=(list,m,parent)=>{const o=mesh(mergeGeometries(list.map(g=>g.index?g.toNonIndexed():g)),m);parent.add(o);return o};

 // a full, round bouquet in a hand-painted jug
 function vase(x,y,z,s=1){const g=new T.Group(),neck=.2;
  at(g,turned([[0,0],[.052,0],[.058,.012],[.05,.022],[.083,.065],[.085,.105],[.062,.15],[.038,.175],[.036,.195],[.05,.214],[.044,.216]],72),glaze('#f3ead9','#3f6f8f'));
  const ringG=at(g,new T.TorusGeometry(.046,.004,10,56),flat('#d9b066',{metalness:.9,roughness:.25}),0,.215);ringG.rotation.x=Math.PI/2;
  const handle=new T.CatmullRomCurve3([V(-.045,.205,0),V(-.105,.19,0),V(-.118,.13,0),V(-.08,.09,0)]);at(g,new T.TubeGeometry(handle,32,.009,12),glaze('#f3ead9','#3f6f8f'));
  const bouquet=new T.Group();bouquet.position.y=neck;g.add(bouquet);
  const petals=[],leaves=[],stems=[],buds=[];
  // [kind, dark, light, x, height, z, size]
  const heads=[['rose','#b3283f','#ee7b88',0,.165,.035,1.3],['ranunculus','#e8862a','#ffd27a',-.085,.14,.025,1.15],['rose','#d96d5a','#ffc4ad',.09,.135,.02,1.15],['daisy','#f4e3e0','#ffffff',-.035,.23,-.005,1.05],['ranunculus','#d64f7c','#ffb3c8',.055,.215,0,1.05],['rose','#f0a9a0','#fff0e6',-.12,.085,.045,.95],['daisy','#f7e9b0','#fffdf0',.125,.08,.045,.95],['daisy','#f4e3e0','#ffffff',.02,.095,.085,.9],['ranunculus','#c23a4a','#f58a7c',-.135,.17,-.035,.9],['rose','#b3283f','#ee7b88',.13,.17,-.04,.95],['daisy','#f7e9b0','#fffdf0',-.005,.27,-.05,.9],['ranunculus','#e8862a','#ffd27a',.04,.16,-.065,1]];
  for(const [kind,dark,light,X,Y,Z,k] of heads){const head=V(X,Y,Z),out=V(X*1.5,.14,Z*1.6+.02).normalize(),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),out),m=new T.Matrix4().compose(head,q,V(k,k,k));
   for(const p of blooms[kind](dark,light)){if(!p.attributes.uv)p.setAttribute('uv',new T.BufferAttribute(new Float32Array(p.attributes.position.count*2),2));p.applyMatrix4(m);petals.push(p)}
   stems.push(new T.TubeGeometry(new T.CatmullRomCurve3([V(X*.08,-.07,Z*.08),V(X*.4,Y*.5,Z*.4),head]),16,.0032,6));
   for(let i=0;i<5;i++){const s2=blade(.018,.008,.4,-.15,'#3f6b2c','#7ea64e');s2.rotateX(1.25);s2.rotateY(i*1.2566);s2.applyMatrix4(m);leaves.push(s2)}}
  // leaves fill the gaps and spill over the lip
  for(let i=0;i<34;i++){const a=i*2.399,low=i<14,leaf=blade(.062+R()*.035,.03+R()*.016,.35,low?.45:.18,'#2f5a24','#6f9c45',0),tilt=low?1.2+R()*.5:.35+R()*.75;leaf.rotateY((R()-.5)*1.4);leaf.rotateX(tilt);leaf.translate(0,low?.01+R()*.03:.03+R()*.1,.02+R()*.04);leaf.rotateY(a);leaves.push(leaf)}
  // sprigs of tiny white blossom
  for(let i=0;i<16;i++){const a=R()*6.283,d=.07+R()*.1,tip=V(Math.cos(a)*d,.1+R()*.2,Math.sin(a)*d*.6-.01);stems.push(new T.TubeGeometry(new T.CatmullRomCurve3([V(0,-.03,0),tip.clone().multiply(V(.5,.6,.5)),tip]),10,.0013,5));
   for(let j=0;j<5;j++){const b=new T.IcosahedronGeometry(.0065,1);b.translate(tip.x+(R()-.5)*.03,tip.y+(R()-.5)*.028,tip.z+(R()-.5)*.028);buds.push(b)}}
  merge(petals,petalMat(),bouquet);merge(leaves,leafMat(),bouquet);merge(stems,flat('#4c6b30',{roughness:.8}),bouquet);merge(buds,flat('#fffaf0',{roughness:.5,emissive:'#3a3222'}),bouquet);
  // fallen petals on the counter
  for(const [X,Z,a] of [[.12,.09,.7],[.17,.03,2.4],[-.1,.11,4]]){const p=blade(.035,.028,.5,.1,'#d96d5a','#ffc4ad');p.rotateX(-1.45);p.rotateY(a);at(g,p,petalMat(),X,.006,Z)}
  g.scale.setScalar(s);put(g,x,y,z);return {bouquet}}

 // ---- linen curtains: a grid of points held together by springs, pinned to the rod and gathered by a tie
 const linen=maps(256,(c,h,q,S)=>{c.fillStyle='#fbf1e2';c.fillRect(0,0,S,S);q.fillStyle=grey(225);q.fillRect(0,0,S,S);
  // soft check woven in, with little sprigs
  for(let i=0;i<8;i++){c.fillStyle='rgba(200,96,63,.34)';c.fillRect(i*32,0,12,S);c.fillRect(0,i*32,S,12)}
  for(let y=0;y<S;y+=3){h.fillStyle=`rgba(${R()<.5?'255,255,255':'0,0,0'},.28)`;h.fillRect(0,y,S,1.5);c.fillStyle='rgba(120,80,50,.07)';c.fillRect(0,y,S,1)}
  for(let x=0;x<S;x+=3){h.fillStyle=`rgba(${R()<.5?'255,255,255':'0,0,0'},.24)`;h.fillRect(x,0,1.5,S)}
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=i*64+22,y=j*64+22;c.fillStyle='#7f9a6a';c.beginPath();c.ellipse(x+5,y+6,6,2.6,.7,0,7);c.fill();c.fillStyle='#c8603f';for(let p=0;p<5;p++){c.beginPath();c.arc(x+Math.cos(p*1.2566)*3.4,y+Math.sin(p*1.2566)*3.4,2.6,0,7);c.fill()}c.fillStyle='#f2b63c';c.beginPath();c.arc(x,y,2,0,7);c.fill()}},1.4,3,1.5);
 const fabric=new T.MeshPhysicalMaterial({...linen,color:0xffffff,side:T.DoubleSide,roughness:1,sheen:.6,sheenColor:new T.Color('#ffd9b0'),sheenRoughness:.7,emissive:'#3b1c0c',emissiveIntensity:.18,emissiveMap:linen.map});
 const cloths=[];
 // side: -1 hangs on the left of the window, +1 on the right
 function curtain(cx,top,z,half,drop,side,wide=.17){const NX=22,NY=26,N=(NX+1)*(NY+1),pos=new Float32Array(N*3),prev=new Float32Array(N*3),geo=new T.PlaneGeometry(1,1,NX,NY),pins=new Map(),links=[];
  const edge=cx+side*(half+.035),id=(i,j)=>j*(NX+1)+i,tieRow=Math.round(NY*.66),full=wide*1.45;
  for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const u=i/NX,v=j/NY,k=id(i,j)*3,gather=v<.66?1-.62*Math.pow(v/.66,1.6):.38+.5*(v-.66)/.34,x=edge-side*(u*wide*gather-.012),fold=Math.sin(u*Math.PI*9)*(.016-.004*v);
   pos[k]=prev[k]=x;pos[k+1]=prev[k+1]=top-v*drop;pos[k+2]=prev[k+2]=z+fold}
  for(let i=0;i<=NX;i++)pins.set(id(i,0),[pos[i*3],top,pos[i*3+2]]);
  for(let i=0;i<=NX;i+=1){const u=i/NX,k=id(i,tieRow)*3;pins.set(id(i,tieRow),[edge-side*(u*wide*.36-.012),top-drop*.66-u*.012,z+Math.sin(u*Math.PI*9)*.012])}
  // rest lengths come from the flat cloth, which is wider than the rod: that is what makes the folds
  const dx=full/NX,dy=drop/NY;
  const add=(a,b,L,s)=>links.push(a,b,L,s);
  for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const taper=j<tieRow?1-.45*(j/tieRow):.55+.35*(j-tieRow)/(NY-tieRow),w=dx*taper;
   if(i<NX)add(id(i,j),id(i+1,j),w,1);if(j<NY)add(id(i,j),id(i,j+1),dy,1);
   if(i<NX&&j<NY){add(id(i,j),id(i+1,j+1),Math.hypot(w,dy),.35);add(id(i+1,j),id(i,j+1),Math.hypot(w,dy),.35)}
   if(i<NX-1)add(id(i,j),id(i+2,j),w*2,.12);if(j<NY-1)add(id(i,j),id(i,j+2),dy*2,.2)}
  geo.setAttribute('position',new T.BufferAttribute(pos,3));
  const m=new T.Mesh(geo,fabric);m.receiveShadow=false;m.castShadow=false;m.frustumCulled=false;scene.add(m);
  const c={pos,prev,geo,pins,links,NX,NY,z,cx,phase:R()*6};cloths.push(c);
  // brass rod, rings and tie
  const brass=flat('#d9b066',{metalness:.9,roughness:.25});
  for(let i=0;i<=NX;i+=3){const t=mesh(new T.TorusGeometry(.011,.0022,6,20),brass);t.position.set(pos[i*3],top+.008,z);t.rotation.y=Math.PI/2;scene.add(t)}
  const band=mesh(new T.TorusGeometry(1,.16,10,32),flat('#8a3f2a',{roughness:.8}));band.position.set(edge-side*(wide*.18-.012),top-drop*.665,z);band.rotation.x=Math.PI/2;band.scale.set(wide*.2,.028,.06);scene.add(band);
  return c}
 function rod(cx,top,z,half){const brass=flat('#d9b066',{metalness:.9,roughness:.25}),r=mesh(new T.CylinderGeometry(.008,.008,half*2+.16,16),brass);r.rotation.z=Math.PI/2;r.position.set(cx,top+.018,z);scene.add(r);for(const s of [-1,1]){const k=mesh(new T.SphereGeometry(.018,20,14),brass);k.position.set(cx+s*(half+.085),top+.018,z);scene.add(k)}}

 // a breeze that comes and goes through the window
 const gust=t=>Math.max(0,Math.sin(t*.55)+.6*Math.sin(t*1.37+1)-.15);
 let clock=0,time=0;const STEP=1/60;
 function step(c){const {pos,prev,pins,links}=c,g=gust(time+c.phase*.15);
  for(let i=0;i<pos.length;i+=3){if(pins.has(i/3))continue;const x=pos[i],y=pos[i+1],zz=pos[i+2],wave=Math.sin(time*3.1+y*17+x*9+c.phase),free=1;
   const ax=(.34*g+.07*wave)*.9*free,az=(.85*g*(.6+.4*wave)+.1*Math.sin(time*2.2+y*11+c.phase))*free;
   pos[i]+=(x-prev[i])*.975+ax*STEP*STEP;pos[i+1]+=(y-prev[i+1])*.975-3.2*STEP*STEP;pos[i+2]+=(zz-prev[i+2])*.975+az*STEP*STEP;prev[i]=x;prev[i+1]=y;prev[i+2]=zz}
  for(let it=0;it<5;it++){for(let l=0;l<links.length;l+=4){const a=links[l]*3,b=links[l+1]*3,L=links[l+2],dx=pos[b]-pos[a],dy=pos[b+1]-pos[a+1],dz=pos[b+2]-pos[a+2],d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6,k=(d-L)/d*.5*links[l+3];pos[a]+=dx*k;pos[a+1]+=dy*k;pos[a+2]+=dz*k;pos[b]-=dx*k;pos[b+1]-=dy*k;pos[b+2]-=dz*k}
   for(const [i,p] of pins){pos[i*3]=p[0];pos[i*3+1]=p[1];pos[i*3+2]=p[2]}}
  // never back through the window frame
  const back=c.z-.014;for(let i=2;i<pos.length;i+=3)if(pos[i]<back)pos[i]=back}
 const show=c=>{c.geo.attributes.position.needsUpdate=true;c.geo.computeVertexNormals()};
 // hang them and let them settle before anyone sees them
 function settle(){for(const c of cloths){for(let i=0;i<180;i++){time=0;step(c)}show(c)}}
 const swayers=[];

 // a money plant (golden pothos): heart-shaped, variegated leaves in a terracotta pot, with vines trailing down
 const pothos=()=>pothos.m||=(()=>{const t=maps(256,(c,h,q,S)=>{c.fillStyle='#4f8a34';c.fillRect(0,0,S,S);q.fillStyle=grey(120);q.fillRect(0,0,S,S);
   // creamy gold splashes, mostly out from the middle
   for(let i=0;i<70;i++){const x=S*.5+(R()-.5)*S*.8,y=R()*S;c.fillStyle=`rgba(${R()<.6?'222,214,110':'160,196,80'},${.18+R()*.35})`;c.beginPath();c.ellipse(x,y,3+R()*9,8+R()*26,(x<S/2?.7:-.7)+(R()-.5)*.4,0,7);c.fill()}
   const vein=(a,b,x,y,w)=>{for(const [g,col] of [[c,'rgba(205,228,140,.7)'],[h,'rgba(30,30,30,.8)']]){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(a,b);g.quadraticCurveTo((a+x)/2,b-(b-y)*.75,x,y);g.stroke()}};
   vein(S/2,S,S/2,4,5);for(let y=S*.88;y>S*.2;y-=S*.16)for(const s of [-1,1])vein(S/2,y,S/2+s*S*.44,y-S*.22,2)},1,1,2);
  return new T.MeshPhysicalMaterial({...t,vertexColors:true,side:T.DoubleSide,roughness:.85,clearcoat:.35,clearcoatRoughness:.3})})();
 function heart(len){const g=new T.PlaneGeometry(1,1,8,8),p=g.attributes.position,col=new Float32Array(p.count*3),tint=mix('#ffffff',R()<.5?'#9fc47a':'#d6e6a0',R()*.8),wid=len*(.72+R()*.14);
  for(let i=0;i<p.count;i++){const v=p.getX(i)*2,u=p.getY(i)+.5,w=wid*.5*Math.pow(Math.sin(Math.PI*Math.min(1,u*.86+.1)),.7)*(1-.5*u*u*u)*(u>.999?0:1);
   p.setXYZ(i,v*w,u*len-v*v*Math.pow(1-u,3)*len*.22,Math.abs(v)*w*.28-u*u*len*.22);col.set([tint.r,tint.g,tint.b],i*3)}
  g.setAttribute('color',new T.BufferAttribute(col,3));g.computeVertexNormals();return g}
 // a leaf on its little stalk, its tip pointing along `way` and its face towards the room
 function leafAt(list,stalks,from,way,len){const tip=way.clone().normalize(),face=V(0,.35,1).addScaledVector(tip,-V(0,.35,1).dot(tip)).normalize(),x=tip.clone().cross(face).normalize(),base=from.clone().addScaledVector(tip,len*.28).add(V(0,0,.008));
  const g=heart(len);g.applyMatrix4(new T.Matrix4().makeBasis(x,tip,face).setPosition(base));list.push(g);
  stalks.push(new T.TubeGeometry(new T.QuadraticBezierCurve3(from,from.clone().lerp(base,.5).add(V(0,.006,0)),base),5,.0016,4))}
 const plantGreen=()=>plantGreen.m||=flat('#5d7f2e',{roughness:.7});
 const terracotta=()=>terracotta.m||=new T.MeshStandardMaterial({...maps(256,(c,h,q,S)=>{c.fillStyle='#bd6b45';c.fillRect(0,0,S,S);q.fillStyle=grey(220);q.fillRect(0,0,S,S);for(const [col,n] of [['rgba(255,220,190,.22)',420],['rgba(90,35,15,.22)',380]])speckle(c,S,n,col,2);speckle(h,S,600,'#6a6a6a',1.5);for(let y=20;y<S;y+=9){h.fillStyle='rgba(60,60,60,.18)';h.fillRect(0,y,S,2)}},2,1,1.6),roughness:.92});
 function plant(x,y,z){const g=new T.Group();
  at(g,turned([[0,0],[.052,0],[.06,.006],[.078,.098],[.088,.1],[.09,.124],[.078,.127],[.074,.112],[0,.112]],56),terracotta());
  at(g,new T.CircleGeometry(.075,32),flat('#3b2415',{roughness:1}),0,.116).rotation.x=-Math.PI/2;
  // a full crown of leaves over the pot
  const crown=[],stalks=[];
  for(let i=0;i<30;i++){const a=i*2.399,d=Math.sqrt((i+.5)/30),from=V(Math.cos(a)*d*.06,.118,Math.sin(a)*d*.035),up=V(Math.cos(a)*d*.9,1.15-d*.9,Math.sin(a)*d*.5+.25),end=from.clone().addScaledVector(up.normalize(),.025+R()*.04);
   stalks.push(new T.TubeGeometry(new T.LineCurve3(from,end),3,.002,4));leafAt(crown,stalks,end,V(Math.cos(a),.25-R()*.8,Math.sin(a)*.5+.45),.05+R()*.026)}
  const join=(list,m,parent)=>{const o=mesh(mergeGeometries(list),m);parent.add(o);return o};
  join(crown,pothos(),g);join(stalks,plantGreen(),g);
  put(g,x,y,z);
  // the trailing vines, each hung from the rim so the breeze can move it
  for(const [side,drop,front] of [[-.085,.2,.07],[-.03,.34,.1],[.05,.14,.105],[.09,.27,.055]]){
   const vine=new T.Group(),leaves=[],stems=[];
   const path=new T.CatmullRomCurve3([V(side*.35,.005,-.02),V(side*.85,.012,front*.75),V(side*1.12,-.03,front+.012),V(side*1.2+(R()-.5)*.03,-.03-drop*.45,front+.028),V(side*1.1+(R()-.5)*.05,-.03-drop,front+.022)]);
   stems.push(new T.TubeGeometry(path,40,.0026,5));
   const n=Math.round(path.getLength()/.032);
   for(let i=1;i<=n;i++){const k=i/n,from=path.getPointAt(k),way=i===n?path.getTangentAt(1):V((i%2?1:-1)*(.8+R()*.4),-.35-R()*.5,.15+R()*.3);leafAt(leaves,stems,from,way,(.056-.026*k)*(.85+R()*.3))}
   join(leaves,pothos(),vine);join(stems,plantGreen(),vine);put(vine,x,y+.118,z,false);swayers.push({object:vine,amount:.9,phase:R()*6,base:0})}}

 // crusty bread: browned on top, paler underneath, with floury slashes
 const crust=()=>crust.m||=new T.MeshStandardMaterial({...maps(256,(c,h,q,S)=>{c.fillStyle='#c07a30';c.fillRect(0,0,S,S);q.fillStyle=grey(170);q.fillRect(0,0,S,S);for(let i=0;i<300;i++){const x=R()*S,y=R()*S,r=3+R()*16,k=R()<.5?'110,50,10':'240,185,100',g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${k},.28)`);g.addColorStop(1,`rgba(${k},0)`);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}speckle(c,S,500,'rgba(255,240,215,.55)',.8);speckle(h,S,700,'#505050',1.8);speckle(h,S,500,'#b0b0b0',1.6)},2,2,2.2),vertexColors:true});
 function bread(len,r,slashes){const g=new T.CapsuleGeometry(r,len,12,28,48),p=g.attributes.position,col=new Float32Array(p.count*3),half=len/2+r;
  // capsule lies along x; z is across, y is up
  g.rotateZ(Math.PI/2);
  for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const up=Math.max(0,y/r);let cut=0;
   for(let k=0;k<slashes;k++){const at=-len*.42+len*.84*k/Math.max(1,slashes-1),d=Math.abs(x-at-z*.75);cut=Math.max(cut,Math.max(0,1-d/(r*.34))*Math.max(0,up-.45)*2)}
   cut=Math.min(1,cut);const k=1-.18*cut;y=(y<0?y*.6:y*(1-.12*Math.abs(x/half)))*k;p.setXYZ(i,x,y,z*k);
   const c=mix(y<0?'#f0cf98':mix('#f3d2a0','#a8652a',Math.min(1,up*1.15)),'#ffedc4',cut);col.set([c.r,c.g,c.b],i*3)}
  g.setAttribute('color',new T.BufferAttribute(col,3));g.computeVertexNormals();return mesh(g,crust())}
 function loaf(x,y,z,s=1){const o=bread(.17*s,.078*s,3);o.rotation.y=(R()-.5)*.5;return put(o,x,y+.046*s,z)}
 const wicker=()=>wicker.m||=new T.MeshStandardMaterial({...maps(256,(c,h,q,S)=>{c.fillStyle='#6d4620';c.fillRect(0,0,S,S);q.fillStyle=grey(180);q.fillRect(0,0,S,S);const w=S/16,t=S/10;for(let j=0;j<10;j++)for(let i=0;i<16;i++){const x=i*w,y=j*t+((i%2)?t/2:0);for(const [cx,col] of [[c,mix('#a8743a','#d0a262',R()).getStyle()],[h,'#d0d0d0']]){cx.fillStyle=col;cx.beginPath();cx.roundRect(x-2,y+2,w+4,t-5,t/2.4);cx.fill()}}},3,1,3),side:T.DoubleSide});
 function basket(x,y,z){const g=new T.Group();at(g,turned([[0,0],[.18,0],[.19,.012],[.222,.09],[.245,.15]],48),wicker());for(const [h,r,t] of [[.155,.245,.018],[.012,.19,.012]]){const rim=at(g,new T.TorusGeometry(r,t,12,64),wicker(),0,h);rim.rotation.x=Math.PI/2}
  for(let i=0;i<6;i++){const o=bread(.34,.036,5),a=i*1.05;o.position.set(Math.cos(a)*.1,.22+R()*.05,Math.sin(a)*.07);o.rotation.set(R()*.5-.25,R()*.4-.2,Math.PI/2+R()*.8-.4,'ZYX');g.add(o)}
  return put(g,x,y,z)}
 // a jute flour sack, slumped, with the top rolled down
 const jute=()=>jute.m||=new T.MeshStandardMaterial({...maps(256,(c,h,q,S)=>{c.fillStyle='#d9c29a';c.fillRect(0,0,S,S);q.fillStyle=grey(240);q.fillRect(0,0,S,S);for(let i=0;i<S;i+=5){for(const [a,b,w,d] of [[i,0,3,S],[0,i,S,3]]){c.fillStyle=`rgba(${R()<.5?'120,85,45':'255,245,220'},.28)`;c.fillRect(a,b,w,d);h.fillStyle=R()<.5?'rgba(255,255,255,.5)':'rgba(0,0,0,.4)';h.fillRect(a,b,w,d)}}},3,2,2.5),roughness:1});
 function sack(x,y,z,text,s=1){const g=new T.Group(),body=turned([[0,0],[.105,0],[.138,.035],[.13,.13],[.108,.22],[.102,.262]],48),p=body.attributes.position;
  for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),h=p.getY(i),k=1+.035*Math.sin(a*7+h*30)*Math.min(1,h*8)+.02*Math.sin(a*3-h*18);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k*.88)}body.computeVertexNormals();
  at(g,body,jute());const roll=at(g,new T.TorusGeometry(.1,.022,12,56),jute(),0,.262);roll.rotation.x=Math.PI/2;roll.scale.y=.88;
  const flour=at(g,new T.SphereGeometry(.095,28,14,0,6.283,0,Math.PI/2),flat('#fffdf6',{roughness:1}),0,.258);flour.scale.set(1,.42,.88);
  const l=wrapLabel(text,.14,.085,1.15);l.position.y=.115;l.scale.z=.9;g.add(l);g.scale.setScalar(s);return put(g,x,y,z)}
 // cupcakes with a piped swirl, sprinkles and a cherry
 function cupcake(x,y,z,colour){const g=new T.Group(),paper=new T.CylinderGeometry(.052,.04,.065,48,1),p=paper.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),k=1+.06*Math.sin(a*18);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}paper.computeVertexNormals();
  at(g,paper,flat('#e8c9a0',{roughness:.9}),0,.0325);
  const swirl=new T.CatmullRomCurve3(Array.from({length:40},(_,i)=>{const k=i/39,a=k*Math.PI*6,r=.04*(1-k*.92);return V(Math.cos(a)*r,.072+k*.052,Math.sin(a)*r)}));
  at(g,new T.TubeGeometry(swirl,140,.0135,10),new T.MeshPhysicalMaterial({color:colour,roughness:.45,clearcoat:.3}));at(g,new T.SphereGeometry(.043,20,12),flat(colour),0,.068).scale.y=.45;
  at(g,new T.SphereGeometry(.014,16,12),new T.MeshPhysicalMaterial({color:'#a3172a',roughness:.15,clearcoat:1}),0,.137);
  for(let i=0;i<14;i++){const a=R()*6.283,k=R()*.8,s=at(g,new T.CapsuleGeometry(.0022,.007,3,6),flat(['#e9607a','#f2b63c','#7fbf8e','#6aa7d9'][i%4]),Math.cos(a)*.046*(1-k),.083+k*.048,Math.sin(a)*.046*(1-k));s.rotation.set(R()*3,R()*3,R()*3)}
  return put(g,x,y,z)}
 return {loaf,basket,sack,cupcake,plant,jar,pot,bottle,kettle,vase,curtain,rod,settle,
  // anything hung up can swing a little with the same breeze
  swing(object,amount=1){swayers.push({object,amount,phase:R()*6,base:object.rotation.z});return object},
  breeze(dt,eye){const near=cloths.filter(c=>Math.abs(c.cx-eye)<3.2);// only the curtains that can be seen are simulated
   clock=Math.min(clock+dt,4*STEP);while(clock>=STEP){time+=STEP;clock-=STEP;for(const c of near)step(c)}for(const c of near)show(c);
   const g=gust(time);for(const s of swayers){s.object.rotation.z=s.base+(Math.sin(time*1.6+s.phase)*.018+g*.03*Math.sin(time*2.4+s.phase*2))*s.amount}}}}
