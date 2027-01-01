import * as THREE from 'three';
const V=(...a)=>new THREE.Vector3(...a),W=.082,L=.112,T=.007;
// local axes: x = her right-to-left across the page, y = up out of the page, z = towards her (page bottom)
export function makePad(){const g=new THREE.Group(),m=(c,r=.8)=>new THREE.MeshStandardMaterial({color:c,roughness:r}),box=(w,h,l,c,y,z=0)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,l),m(c));b.position.set(0,y,z);g.add(b)};
 box(W,.0016,L,0x4a2a1c,-T+.0008);box(W-.002,T-.0016,L-.002,0xfffaf0,-(T-.0016)/2);box(W+.0006,T+.0012,.009,0x4a2a1c,-T/2+.0005,-L/2+.004);
 for(let i=0;i<7;i++){const b=new THREE.Mesh(new THREE.PlaneGeometry(W-.016,.0006),new THREE.MeshBasicMaterial({color:0xb9c6cf}));b.rotation.x=-Math.PI/2;b.position.set(0,.0002,-.036+i*.0125);g.add(b)}return g}
export function makePen(r){const g=new THREE.Group(),c=(a,b,h,y,col,ro=.35,me=0)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,20),new THREE.MeshStandardMaterial({color:col,roughness:ro,metalness:me}));m.position.y=y;g.add(m)};
 c(.0009,.0003,.002,.001,0x222222);c(r*.9,.0009,.009,.0065,0xc9a24a,.3,.7);c(r,r*.9,.05,.036,0x2f4a63);c(r*1.04,r*1.04,.003,.0625,0xc9a24a,.3,.7);c(r*.95,r,.032,.08,0x2f4a63);return g}
const basis=(x,y,z)=>new THREE.Matrix4().makeBasis(x,y,z),Qm=m=>new THREE.Quaternion().setFromRotationMatrix(m);
export const WR={"c":[-0.002,0.59,0.16],"up":[0,1,-0.369],"yaw":-0.001,"tip":[-0.007,-0.005],"az":1.333,"rp":[-1,-1.188,-0.691],"lp":[1,-0.181,-0.342]};
// ---- general holds used by the movements
export const padBasis=(up,yaw)=>{const n=V(...up).normalize(),z=V(Math.sin(yaw),0,-Math.cos(yaw));z.addScaledVector(n,-z.dot(n)).normalize();return Qm(basis(n.clone().cross(z).normalize(),n,z))};
// notepad sits sideways in the apron pocket, so the hand that lifts it is already in the writing hold
export const POCKET_PAD=Qm(basis(V(0,-1,0),V(0,0,-1),V(1,0,0)));
export function leftOnPad(p,G,c,q,slide=0,pole=WR.lp,w=W){const g=G.pad,ln=V(...g.n),lm=V(...g.m),n=V(0,1,0).applyQuaternion(q),x=V(-1,0,0).applyQuaternion(q),wq=Qm(basis(x,n,x.clone().cross(n))).multiply(Qm(basis(lm,ln,lm.clone().cross(ln))).invert()),t2=V().crossVectors(ln,lm).applyQuaternion(wq);
 const t=c.clone().addScaledVector(x,w/2-g.edge).addScaledVector(n,-T-g.b).addScaledVector(t2,-g.along).addScaledVector(x,slide),s=p.reach('Left',t,pole);p.hold('Left',g.q,wq);return s}
export const penHand=(G,q,az,E=G.pen)=>{const w=V(...E.paper),e=V(...E.dir),pe=e.clone().addScaledVector(w,-e.dot(w)).normalize(),n=V(0,1,0).applyQuaternion(q),l=V(0,0,1).applyQuaternion(q).applyAxisAngle(n,az);return Qm(basis(l,n,l.clone().cross(n))).multiply(Qm(basis(pe,w,pe.clone().cross(w))).invert())};
export const penHandUp=(G,up,psi,E=G.pen)=>new THREE.Quaternion().setFromAxisAngle(V(...up).normalize(),psi).multiply(new THREE.Quaternion().setFromUnitVectors(V(...E.dir),V(...up).normalize()));
export function rightOnPen(p,G,tip,hq,slide=0,pole=WR.rp,E=G.pen){const e=V(...E.dir).applyQuaternion(hq),t=V(...E.tip).sub(V().fromArray(p.restRH)).applyQuaternion(hq).negate().add(tip).addScaledVector(e,slide),s=p.reach('Right',t,pole);p.hold('Right',E.q,hq);return{short:s,q:new THREE.Quaternion().setFromUnitVectors(V(0,1,0),e)}}
const mat=(c,r=.7,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
function slab(w,h,d,r,m){const s=new THREE.Shape(),x=w/2,y=h/2;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);
 const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.0008,bevelThickness:.0008,bevelSegments:3,curveSegments:10});g.translate(0,0,-d/2);return new THREE.Mesh(g,m)}
// eraser: worn white rubber in a paper sleeve, long axis x
export function makeEraser(){const g=new THREE.Group();g.add(slab(.034,.0155,.0085,.0032,mat(0xf6efe6,.9)));const a=slab(.021,.0166,.0096,.0022,mat(0x2f4a63,.75));a.position.x=.0055;g.add(a);const b=slab(.0035,.0168,.0098,.0012,mat(0xf3e2bd,.75));b.position.x=-.0015;g.add(b);return g}
// tablet: slim aluminium body, dark glass front, camera and buttons on the back; screen towards +z, generic order-list only
export function makeTablet(){const g=new THREE.Group(),alu=()=>mat(0xb9bec4,.38,.35),put=(m,x,y,z)=>{m.position.set(x,y,z);g.add(m);return m};
 put(slab(.108,.148,.0046,.0105,alu()),0,0,-.0004);put(slab(.1055,.1455,.0008,.0095,mat(0x15171a,.25)),0,0,.0024);
 // back: camera island with two lenses and a flash, soft bakery emblem, connector dots; edge: power and volume keys
 const B=-.0037;put(slab(.021,.021,.0012,.0058,mat(0xa9afb6,.35,.35)),-.0385,.0585,B);
 const lens=(x,y,r)=>{const d=(R,h,z,c,ro,me=0)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(R,R,h,28),mat(c,ro,me));m.rotation.x=Math.PI/2;put(m,x,y,z)};d(r*1.28,.0016,B-.0009,0xd5d9dd,.3,.4);d(r,.0018,B-.0011,0x0c0e12,.15);d(r*.45,.0019,B-.0012,0x27405e,.1)};lens(-.0428,.0628,.0034);lens(-.0342,.0542,.0034);
 {const m=new THREE.Mesh(new THREE.CylinderGeometry(.0013,.0013,.0016,16),mat(0xfff3d6,.4));m.rotation.x=Math.PI/2;put(m,-.0342,.0632,B-.0008)}
 {const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.strokeStyle=x.fillStyle='#7d848c';x.lineWidth=11;x.lineJoin=x.lineCap='round';x.beginPath();x.moveTo(82,138);x.lineTo(100,206);x.lineTo(156,206);x.lineTo(174,138);x.stroke();x.beginPath();x.moveTo(112,142);x.lineTo(118,202);x.moveTo(144,142);x.lineTo(138,202);x.stroke();x.beginPath();x.moveTo(70,136);x.bezierCurveTo(48,104,84,82,98,90);x.bezierCurveTo(104,48,152,48,158,90);x.bezierCurveTo(174,82,208,104,186,136);x.closePath();x.stroke();x.beginPath();x.arc(128,46,11,0,7);x.fill();
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.Mesh(new THREE.PlaneGeometry(.03,.03),new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:.35,metalness:.3}));m.rotation.y=Math.PI;put(m,0,-.030,B-.00015)}
 put(slab(.013,.0011,.0018,.0005,mat(0x9aa1a8,.35,.35)),-.040,.0750,-.0004);for(const y of [.040,.026])put(slab(.0011,.011,.0018,.0005,mat(0x9aa1a8,.35,.35)),-.0550,y,-.0004);
 const c=document.createElement('canvas');c.width=432;c.height=592;const x=c.getContext('2d');x.fillStyle='#fff8ec';x.fillRect(0,0,432,592);x.fillStyle='#b9604a';x.fillRect(0,0,432,92);x.fillStyle='#fff8ec';x.beginPath();x.arc(52,46,20,0,7);x.fill();x.fillRect(90,36,190,20);
 for(let i=0;i<5;i++){const y=128+i*82;x.fillStyle='#f1e2c8';x.beginPath();x.roundRect(26,y,380,62,12);x.fill();x.fillStyle='#b9604a';x.beginPath();x.arc(60,y+31,13,0,7);x.fill();x.fillStyle='#8a6a55';x.fillRect(92,y+17,[210,160,240,180,130][i],10);x.fillStyle='#c9ae93';x.fillRect(92,y+37,[130,200,110,150,90][i],8)}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.Mesh(new THREE.PlaneGeometry(.096,.132),new THREE.MeshBasicMaterial({map:t}));m.position.z=.0037;g.add(m);return g}

export const ERASER_X=.034;
// where the eraser sits for a given hand: white end on `tip`, broad faces between thumb and fingers
export function placeEraser(o,G,tip,hq){const E=G.eraser,e=V(...E.dir).applyQuaternion(hq).normalize(),b=V(...E.b).applyQuaternion(hq);b.addScaledVector(e,-b.dot(e)).normalize();o.position.copy(tip).addScaledVector(e,ERASER_X/2);o.quaternion.copy(Qm(basis(e,b.clone().cross(e),b)))}

// the bakery counter she stands behind; it belongs to the scene, not to her
export const COUNTER={top:.505,near:.142,riser:.022};
export function makeCounter(){const g=new THREE.Group(),K=COUNTER,b=(w,h,d,x,y,z,c,r=.7)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c,r));m.position.set(x,y,z);g.add(m);return m};
 b(4,.024,.30,0,K.top-.012,K.near+.15,0xb98256,.5);b(4,K.top-.03,.24,0,(K.top-.03)/2,K.near+.16,0xf0e2cb,.85);for(const i of [-1.5,-.5,.5,1.5])b(.006,K.top-.05,.004,i*.36,(K.top-.03)/2,K.near+.281,0xd9c3a0,.85);
 // low tablet stand: round weighted foot, short neck, tilted cradle
 {const st=()=>mat(0x8d949b,.4,.45),q=padBasis(TAB.up,TAB.yaw),n=V(...TAB.up).normalize(),top=V(...TAB.c).addScaledVector(n,-.0074-.0008-.0018),cy=(a,b2,h,m2)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(a,b2,h,40),m2);g.add(m);return m};
  cy(.031,.033,.0045,st()).position.set(top.x,K.top+.00225,top.z);cy(.0085,.012,top.y-K.top-.003,st()).position.set(top.x,(top.y+K.top)/2,top.z);
  const c=slab(.058,.070,.0028,.008,st());c.quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),-Math.PI/2));c.position.copy(top);g.add(c)}return g}
export const TAB={w:.1096,face:.0037,c:[-.048,COUNTER.top+COUNTER.riser+.0074+.004,.212],up:[-.2,1,-.2],yaw:-.3,lp:[0.799,-0.835,-0.529]};
// tablet lying in the notepad's axes (y out of the screen, z towards her); `c` is the middle of the screen
export function placeTablet(o,c,q){o.position.copy(c).addScaledVector(V(0,1,0).applyQuaternion(q),-TAB.face);o.quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),-Math.PI/2))}
