// Raised-thumb correction: a pose-corrective shape, the standard cure for joints that thin out when a rig bends them far.
// Built in the raised pose (where the fault shows), then stored as a morph target so it fades in only with that pose.
import * as THREE from 'three';
const CAP=.0100,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const weld=(P,n)=>{const m=new Map(),id=new Int32Array(n);let k=0;for(let i=0;i<n;i++){const q=[P.getX(i),P.getY(i),P.getZ(i)].map(v=>Math.round(v*2e5)).join();if(!m.has(q))m.set(q,k++);id[i]=m.get(q)}return[id,k]};
const nbrs=(I,id,k)=>{const N=Array.from({length:k},()=>new Set());for(let t=0;t<I.count;t+=3){const a=[0,1,2].map(j=>id[I.getX(t+j)]);for(let j=0;j<3;j++){N[a[j]].add(a[(j+1)%3]);N[a[j]].add(a[(j+2)%3])}}return N};
const PROF=[[-.012,.0136,.0130],[-.004,.0126,.0120],[0,.0120,.0114],[.005,.0113,.0107],[.010,.0107,.0101],[.015,.0102,.0096],[.0205,.0097,.0090],[.034,.0088,.0081]];
const prof=(s,j)=>{let i=0;while(i<PROF.length-2&&s>PROF[i+1][0])i++;const a=PROF[i],b=PROF[i+1];return a[j]+(b[j]-a[j])*ss(0,1,(s-a[0])/(b[0]-a[0]))};
export const TOP=.0315;
export function raisedThumb(mesh,p,S='Right'){ // call with the raised-thumb pose applied
 const g=mesh.geometry,P=g.attributes.position,Nn=g.attributes.normal,J=g.attributes.skinIndex,W=g.attributes.skinWeight,I=g.index,n=P.count,bones=mesh.skeleton.bones;mesh.skeleton.update();mesh.updateWorldMatrix(true,true);
 const w=k=>p.b[S+k].getWorldPosition(V()),o=w('HandThumb2'),U=w('HandThumb4').sub(o).normalize(),f=w('HandIndex1').sub(w('Hand'));f.addScaledVector(U,-f.dot(U)).normalize();const d=U.clone().cross(f);
 const M=[],q=[],tw=new Float32Array(n),near=new Uint8Array(n),B=bones.map((b,i)=>new THREE.Matrix4().multiplyMatrices(b.matrixWorld,mesh.skeleton.boneInverses[i]).multiply(mesh.bindMatrix));
 for(let i=0;i<n;i++){const m=new THREE.Matrix4();m.elements.fill(0);for(let c=0;c<4;c++){const j=J.getComponent(i,c),k=W.getComponent(i,c);if(!k)continue;for(let e=0;e<16;e++)m.elements[e]+=k*B[j].elements[e];if(bones[j].name.includes(S+'HandThumb'))tw[i]+=k}M.push(m);
  const v=V().fromBufferAttribute(P,i).applyMatrix4(m).sub(o);q.push(V(v.dot(f),v.dot(d),v.dot(U)))}
 let smax=0;for(let i=0;i<n;i++)if(tw[i]>.9)smax=Math.max(smax,q[i].z);
 const r=q.map(v=>v.clone());
 for(let i=0;i<n;i++){const v=q[i];if(tw[i]<.3||v.z<-.012)continue;const k=ss(-.012,.001,v.z),s=v.z>0?v.z*TOP/smax:v.z,C=z=>[.0021-3.4*Math.max(0,z-.004)**2,-.0014],[cx,cy]=C(v.z>0?0:0),[tx,ty]=C(s),a=Math.atan2(v.y-cy,v.x-.0020),cap=.0105,z=Math.max(0,s-(TOP-cap))/cap,h=Math.sqrt(Math.max(0,1-z*z));
  r[i].lerp(V(tx+Math.cos(a)*prof(s,1)*h,ty+Math.sin(a)*prof(s,2)*h,s),k)}
 // relax the crease where the thumb meets the fist
 const [id,k]=weld(P,n),N=nbrs(I,id,k),pos=Array(k),lam=new Float32Array(k);for(let i=0;i<n;i++){pos[id[i]]=r[i];if(tw[i]>.05){const s=r[i].z;lam[id[i]]=Math.max(lam[id[i]],.6*ss(-.014,-.004,s)*(1-.6*ss(.007,.013,s)+.5*ss(TOP-.012,TOP-.005,s)))}}
 {const ring=new Float32Array(k);lam.forEach((v,i)=>ring[i]=v>.05?1:0);for(let e=0;e<3;e++){const nw=ring.slice();ring.forEach((v,i)=>{if(!v)N[i].forEach(j=>{if(ring[j])nw[i]=Math.max(nw[i],ring[j]-.28)})});ring.set(nw)}ring.forEach((v,i)=>{if(!lam[i]&&v&&pos[i].z>-.012)lam[i]=.5*v})}
 for(let t=0;t<18;t++){const nx=pos.map((v,i)=>{if(!lam[i])return v;const a=V();N[i].forEach(j=>a.add(pos[j]));return v.clone().lerp(a.multiplyScalar(1/N[i].size),lam[i])});for(let i=0;i<k;i++)pos[i]=nx[i]}
 // smoothing sharpens the tip, so put it back on a clean rounded cap
 for(let i=0;i<k;i++){const v=pos[i],s=v.z;if(!lam[i]||s<-.006||Math.hypot(v.x,v.y)>.0175)continue;const b=ss(-.006,.004,s),z0=TOP-CAP,cx=.0021-3.4*(z0-.004)**2,cy=-.0014,dx=v.x-cx+3.4*((s-.004)**2-(z0-.004)**2)*1,dy=v.y-cy,dz=Math.max(0,s-z0),a=prof(Math.min(s,z0),1),c=prof(Math.min(s,z0),2),l=Math.sqrt((dx/a)**2+(dy/c)**2+(dz/CAP)**2)||1,ns=z0+(s<z0?s-z0:dz/l),off=3.4*((ns-.004)**2-(z0-.004)**2);v.lerp(V(cx+dx/l-off,cy+dy/l,ns),b)}
 // melt the thumb's base into the hand so there is no step above the fist
 for(let t=0;t<14;t++){const nx=pos.map((v,i)=>{if(!lam[i])return v;const w=.55*ss(-.013,-.006,v.z)*(1-ss(.006,.013,v.z));if(w<.01)return v;const a=V();N[i].forEach(j=>a.add(pos[j]));return v.clone().lerp(a.multiplyScalar(1/N[i].size),w)});for(let i=0;i<k;i++)pos[i]=nx[i]}
 for(let i=0;i<n;i++)r[i]=pos[id[i]];
 const norm=A=>{const F=Array.from({length:k},()=>V()),x=V(),y=V();for(let t=0;t<I.count;t+=3){const a=[0,1,2].map(j=>id[I.getX(t+j)]);x.subVectors(A[a[1]],A[a[0]]);y.subVectors(A[a[2]],A[a[0]]);x.cross(y);a.forEach(j=>F[j].add(x))}return F.map(v=>v.normalize())};
 const nr=norm(pos),dp=new Float32Array(n*3),dn=new Float32Array(n*3),R=new THREE.Matrix3();let cnt=0;
 for(let i=0;i<n;i++){if(r[i].distanceTo(q[i])<2e-6)continue;cnt++;const inv=M[i].clone().invert(),w=v=>f.clone().multiplyScalar(v.x).addScaledVector(d,v.y).addScaledVector(U,v.z),v=w(r[i]).add(o).applyMatrix4(inv),b=nr[id[i]],nn=w(b).normalize();
  // f,d,U is always right-handed, so no flip is needed
  const on=V().fromBufferAttribute(Nn,i);nn.transformDirection(inv);
  const k2=ss(0,.0006,r[i].distanceTo(q[i]));dp.set([v.x-P.getX(i),v.y-P.getY(i),v.z-P.getZ(i)],i*3);dn.set([(nn.x-on.x)*k2,(nn.y-on.y)*k2,(nn.z-on.z)*k2],i*3)}
 g.morphTargetsRelative=true;(g.morphAttributes.position||=[]).push(new THREE.BufferAttribute(dp,3));(g.morphAttributes.normal||=[]).push(new THREE.BufferAttribute(dn,3));mesh.updateMorphTargets();mesh.material.needsUpdate=true;return{moved:cnt,smax}}
// The model's thumb tips have a notch beside the nail that reads as a lump in profile. Smooth it without shrinking the tip.
export function smoothThumbTips(mesh){const g=mesh.geometry,P=g.attributes.position,Nn=g.attributes.normal,J=g.attributes.skinIndex,W=g.attributes.skinWeight,n=P.count,[id,k]=weld(P,n),N=nbrs(g.index,id,k),pos=Array(k),lam=new Float32Array(k),B=mesh.skeleton.bones;
 for(let i=0;i<n;i++){pos[id[i]]=V().fromBufferAttribute(P,i);let t=0;for(let c=0;c<4;c++)if(/HandThumb3$/.test(B[J.getComponent(i,c)].name))t+=W.getComponent(i,c);lam[id[i]]=Math.max(lam[id[i]],ss(.4,.95,t))}
 for(let t=0;t<24;t++){const L=t%2?-.52:.5,nx=pos.map((v,i)=>{if(!lam[i])return v;const a=V();N[i].forEach(j=>a.add(pos[j]));return v.clone().lerp(a.multiplyScalar(1/N[i].size),L*lam[i])});for(let i=0;i<k;i++)pos[i]=nx[i]}
 const F=Array.from({length:k},()=>V()),x=V(),y=V(),I=g.index;for(let t=0;t<I.count;t+=3){const a=[0,1,2].map(j=>id[I.getX(t+j)]);x.subVectors(pos[a[1]],pos[a[0]]);y.subVectors(pos[a[2]],pos[a[0]]);x.cross(y);a.forEach(j=>F[j].add(x))}
 for(let i=0;i<n;i++)if(lam[id[i]]){const v=pos[id[i]],a=F[id[i]].normalize(),b=V().fromBufferAttribute(Nn,i).lerp(a,lam[id[i]]).normalize();P.setXYZ(i,v.x,v.y,v.z);Nn.setXYZ(i,b.x,b.y,b.z)}P.needsUpdate=Nn.needsUpdate=true}

// The thumb was painted redder than the hand, with a hard line round its base. Low-pass the skin colour there so it blends.
export function evenThumbColour(mesh){const g=mesh.geometry,uv=g.attributes.uv,J=g.attributes.skinIndex,W=g.attributes.skinWeight,n=uv.count,B=mesh.skeleton.bones,Z=1024,c=document.createElement('canvas');c.width=c.height=Z;const x=c.getContext('2d');x.filter='blur(2px)';x.drawImage(mesh.material.map.image,0,0,Z,Z);const D=x.getImageData(0,0,Z,Z).data,lin=v=>Math.pow(v/255,2.2),out=new Float32Array(n*3).fill(1);
 const [id,k]=weld(g.attributes.position,n),N=nbrs(g.index,id,k),raw=Array.from({length:k},()=>[0,0,0,0]),own=[],hand=new Uint8Array(k),th=new Float32Array(k);
 for(let i=0;i<n;i++){const px=Math.min(Z-1,((uv.getX(i)%1)+1)%1*Z|0),py=Math.min(Z-1,((uv.getY(i)%1)+1)%1*Z|0),o=(py*Z+px)*4,r=[0,1,2].map(j=>lin(D[o+j]));own.push(r);const q=raw[id[i]];r.forEach((v,j)=>q[j]+=v);q[3]++;for(let c=0;c<4;c++){const w=W.getComponent(i,c),b=B[J.getComponent(i,c)].name;if(w>.2&&/Hand/.test(b))hand[id[i]]=1;if(/HandThumb[123]$/.test(b))th[id[i]]=Math.max(th[id[i]],w)}}
 let C=raw.map(q=>q.slice(0,3).map(v=>v/q[3]));const C0=C;
 for(let t=0;t<90;t++)C=C.map((v,i)=>{if(!hand[i])return v;const a=[0,0,0];let m=0;N[i].forEach(j=>{if(hand[j]){m++;for(let e=0;e<3;e++)a[e]+=C[j][e]}});return m?v.map((e,q)=>e*.5+a[q]/m*.5):v});
 for(let i=0;i<n;i++){const v=id[i];if(!hand[v])continue;const w=ss(.02,.35,th[v]);if(!w)continue;for(let j=0;j<3;j++)out[i*3+j]=1+w*.85*(Math.min(1.6,Math.max(.6,C[v][j]/Math.max(.01,own[i][j])))-1)}
 g.setAttribute('color',new THREE.BufferAttribute(out,3));mesh.material.vertexColors=true;mesh.material.needsUpdate=true}
