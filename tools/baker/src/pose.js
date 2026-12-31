// Small posing toolkit for the Mixamo-named rig: everything is set in world space from the rest pose.
import * as THREE from 'three';
const V=(...a)=>new THREE.Vector3(...a),Q=()=>new THREE.Quaternion();
// The auto-rig has one rigid forearm bone, so all palm rotation used to pinch the skin at the wrist.
// Add three twist bones per forearm and hand the forearm's skin over to them gradually from elbow to wrist.
export function addForearmTwist(root,mesh){
 root.updateWorldMatrix(true,true);const sk=mesh.skeleton,bones=sk.bones.slice(),inv=sk.boneInverses.map(m=>m.clone()),g=mesh.geometry=mesh.geometry.clone(),P=g.attributes.position,J=g.attributes.skinIndex,W=g.attributes.skinWeight;
 const find=n=>bones.findIndex(b=>b.name.replace(/^mixamorig:?/,'')===n),nJ=new Uint16Array(P.count*4),nW=new Float32Array(P.count*4),sets=[];
 for(const S of ['Left','Right']){const f=find(S+'ForeArm'),h=find(S+'Hand'),a=V().setFromMatrixPosition(inv[f].clone().invert()),b=V().setFromMatrixPosition(inv[h].clone().invert()),ids=[f];
  for(let k=1;k<=3;k++){const t=new THREE.Bone();t.name=S+'ForeArmTwist'+k;bones[f].add(t);t.position.copy(bones[h].position).multiplyScalar(k/3);t.updateWorldMatrix(true,false);
   const rest=inv[f].clone().invert();rest.setPosition(a.clone().lerp(b,k/3));ids.push(bones.length);bones.push(t);inv.push(rest.invert())}
  sets.push({f,ids,a,d:b.clone().sub(a)})}
 const v=V();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const m=new Map(),add=(k,w)=>w>1e-4&&m.set(k,(m.get(k)||0)+w);
  for(let c=0;c<4;c++){const j=J.getComponent(i,c),w=W.getComponent(i,c),s=sets.find(s=>s.f===j);if(!s){add(j,w);continue}
   const t=THREE.MathUtils.clamp(v.clone().sub(s.a).dot(s.d)/s.d.lengthSq(),0,1)*3,k=Math.min(2,Math.floor(t));add(s.ids[k],w*(1-t+k));add(s.ids[k+1],w*(t-k))}
  const e=[...m].sort((x,y)=>y[1]-x[1]).slice(0,4),T=e.reduce((x,y)=>x+y[1],0);e.forEach(([j,w],c)=>{nJ[i*4+c]=j;nW[i*4+c]=w/T})}
 g.setAttribute('skinIndex',new THREE.BufferAttribute(nJ,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(nW,4));
 const bm=mesh.bindMatrix.clone();mesh.bind(new THREE.Skeleton(bones,inv),bm)}
export class Poser{
 constructor(root,mesh){this.root=root;this.b={};mesh.skeleton.bones.forEach(b=>this.b[b.name.replace(/^mixamorig:?/,'')]=b);root.updateWorldMatrix(true,true);
  this.rest=Object.values(this.b).map(b=>[b,b.position.clone(),b.quaternion.clone()]);this.restW={};for(const k in this.b)this.restW[k]=this.b[k].getWorldQuaternion(Q());
  this.restRH=this.b.RightHand.getWorldPosition(V()).toArray();this.hand={};for(const S of ['Left','Right']){const p=n=>this.b[S+n].getWorldPosition(V()),d=p('HandMiddle1').sub(p('Hand')).normalize(),a=p('HandIndex1').sub(p('HandPinky1')).normalize(),n=d.clone().cross(a).multiplyScalar(S==='Left'?1:-1).normalize();this.hand[S]={d,n}}}
 reset(){for(const [b,p,q] of this.rest){b.position.copy(p);b.quaternion.copy(q)}this.root.updateWorldMatrix(true,true)}
 setW(b,q){b.quaternion.copy(b.parent.getWorldQuaternion(Q()).invert().multiply(q));b.updateWorldMatrix(false,true)}
 rot(n,axis,ang){const b=this.b[n];this.setW(b,Q().setFromAxisAngle(V(...axis).normalize(),ang).multiply(b.getWorldQuaternion(Q())))}
 aim(n,child,dir){const b=this.b[n],a=this.b[child].getWorldPosition(V()).sub(b.getWorldPosition(V())).normalize();this.setW(b,Q().setFromUnitVectors(a,V(...dir).normalize()).multiply(b.getWorldQuaternion(Q())))}
 arm(S,up,fore){this.aim(S+'Arm',S+'ForeArm',up);this.aim(S+'ForeArm',S+'Hand',fore)}
 wrist(S,dir,palm){const h=this.hand[S],B=(d,n)=>{const z=n.clone().addScaledVector(d,-n.dot(d)).normalize();return Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(d,z,d.clone().cross(z)))};
  const d=V(...dir).normalize(),n=V(...palm).normalize(),q=B(d,n).multiply(B(h.d,h.n).invert());
  // share the twist with the forearm so the wrist does not candy-wrap
  this.setW(this.b[S+'Hand'],q.clone().multiply(this.restW[S+'Hand']));this.hq=this.hq||{};this.hq[S]=q}
 curl(S,amt,thumb=.3,fingers=['Index','Middle','Ring','Pinky']){const b=this.b[S+'Hand'],q=b.getWorldQuaternion(Q()).multiply(this.restW[S+'Hand'].clone().invert()),h=this.hand[S],ax=h.d.clone().cross(h.n).normalize().applyQuaternion(q);
  fingers.forEach((f,i)=>{const a=Array.isArray(amt)?amt[i]:amt;[1,1.1,.8].forEach((k,j)=>this.rot(S+'Hand'+f+(j+1),ax.toArray(),a*k))});
  const tx=h.d.clone().applyQuaternion(q);[.6,.9,.8].forEach((k,j)=>this.rot(S+'HandThumb'+(j+1),(j?ax:tx.multiplyScalar(S==='Left'?1:-1)).toArray(),thumb*k*(j?1:.5)))}

 // Spread the wrist's roll along the forearm. Call after every pose or blend.
 twist(){this.roll={};for(const S of ['Left','Right']){const h=this.b[S+'Hand'],q0=this.rest.find(r=>r[0]===h)[2],a=h.position.clone().normalize(),d=h.quaternion.clone().multiply(q0.clone().invert());if(d.w<0)d.set(-d.x,-d.y,-d.z,-d.w);
  const ang=2*Math.atan2(a.x*d.x+a.y*d.y+a.z*d.z,d.w);this.roll[S]=ang*57.3;for(let k=1;k<=3;k++)this.b[S+'ForeArmTwist'+k].quaternion.setFromAxisAngle(a,ang*k/3)}this.root.updateWorldMatrix(true,true)}
 bend(S){const w=n=>this.b[S+n].getWorldPosition(V()),f=w('Hand').sub(w('ForeArm')).normalize();return f.angleTo(w('HandMiddle1').sub(w('Hand')))*57.3}
 // Two-bone reach: put the wrist at `t`, elbow towards `pole`. Returns the distance it fell short.
 reach(S,t,pole){const w=n=>this.b[S+n].getWorldPosition(V()),a=w('Arm'),l1=w('ForeArm').distanceTo(a),l2=w('Hand').distanceTo(w('ForeArm')),d=t.clone().sub(a),D=Math.min(d.length(),(l1+l2)*.998),u=d.clone().normalize(),x=(l1*l1-l2*l2+D*D)/(2*D),p=V(...pole);p.addScaledVector(u,-p.dot(u)).normalize();
  const e=a.clone().addScaledVector(u,x).addScaledVector(p,Math.sqrt(Math.max(0,l1*l1-x*x)));this.aim(S+'Arm',S+'ForeArm',e.clone().sub(a).toArray());this.aim(S+'ForeArm',S+'Hand',a.clone().addScaledVector(u,D).sub(e).toArray());return Math.max(0,d.length()-D)}
 // Leg reach: ankle at `t`, foot pitched by `pitch` (toe down positive), toes stay on the floor while the heel lifts.
 leg(S,t,pitch,yaw=0){const w=n=>this.b[S+n].getWorldPosition(V()),a=w('UpLeg'),l1=w('Leg').distanceTo(a),l2=w('Foot').distanceTo(w('Leg')),d=t.clone().sub(a),D=Math.min(d.length(),(l1+l2)*.9995),u=d.clone().normalize(),x=(l1*l1-l2*l2+D*D)/(2*D),p=V(S==='Left'?.08:-.08,0,1);p.addScaledVector(u,-p.dot(u)).normalize();
  const e=a.clone().addScaledVector(u,x).addScaledVector(p,Math.sqrt(Math.max(0,l1*l1-x*x)));this.aim(S+'UpLeg',S+'Leg',e.clone().sub(a).toArray());this.aim(S+'Leg',S+'Foot',a.clone().addScaledVector(u,D).sub(e).toArray());
  const R=Q().setFromAxisAngle(V(1,0,0),pitch);this.setW(this.b[S+'Foot'],R.multiply(this.restW[S+'Foot']));if(pitch>0)this.setW(this.b[S+'ToeBase'],Q().setFromAxisAngle(V(1,0,0),pitch*.25).multiply(this.restW[S+'ToeBase']));return Math.max(0,d.length()-D)}
 move(n,v){const b=this.b[n],w=b.getWorldPosition(V()).add(v);b.position.copy(b.parent.worldToLocal(w));b.updateWorldMatrix(false,true)}
 snap(re){return Object.keys(this.b).filter(k=>re.test(k)).map(k=>[this.b[k],this.b[k].quaternion.clone()])}
 // Closed hand: knuckles roll over progressively and the tips converge on the middle of the palm.
 fist(S){const s=S==='Left'?1:-1,Z=V();[['Index',1.18,1.62,.95,.06],['Middle',1.24,1.62,.95,-.02],['Ring',1.3,1.6,.95,-.14],['Pinky',1.36,1.62,.95,-.34]].forEach(([f,a,b,c,y])=>{const h=this.b[S+'Hand'],q=h.getWorldQuaternion(Q()).multiply(this.restW[S+'Hand'].clone().invert()),H=this.hand[S],n=H.n.clone().applyQuaternion(q),ax=H.d.clone().cross(H.n).normalize().applyQuaternion(q);ax.applyAxisAngle(n,y*s);[a,b,c].forEach((k,j)=>this.rot(S+'Hand'+f+(j+1),ax.toArray(),k))})}
 // Finger rotations solved against a prop, expressed relative to the hand.
 fingers(S,q,hand){for(const k in q)this.setW(this.b[k],hand.clone().multiply(new THREE.Quaternion(...q[k])).multiply(this.restW[k]))}
 hold(S,q,hand){this.setW(this.b[S+'Hand'],hand.clone().multiply(this.restW[S+'Hand']));this.fingers(S,q,hand)}
}
