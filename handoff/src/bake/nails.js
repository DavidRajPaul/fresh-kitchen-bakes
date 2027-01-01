// Natural fingernails: a thin curved plate on each fingertip, measured from the finger's own surface so it sits in the skin.
import * as THREE from 'three';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),{abs,max,min,pow,sin,cos,PI,hypot,exp}=Math,lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const col=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]},BED=col(0xd6937c),MOON=col(0xe6b7a5),TIP=col(0xecc6b1),EDGE=col(0xb87862);
export const NAIL={len:1.25,wide:.74,thumb:[.80,.60],lift:.00042};
// call in the rest pose, after every thumb correction has been stored
export function addNails(mesh,p){const g=mesh.geometry,P=g.attributes.position,J=g.attributes.skinIndex,W=g.attributes.skinWeight,I=g.index,B=mesh.skeleton.bones,mp=g.morphAttributes.position,M=g.morphAttributes.position&&mp[0],inv=mesh.matrixWorld.clone().invert(),out=[];
 for(const S of ['Left','Right']){const w=n=>p.b[S+n].getWorldPosition(V()).applyMatrix4(inv),H=p.hand[S],dorsal=H.n.clone().negate(),radial=w('HandIndex1').sub(w('HandPinky1')).normalize();
  for(const F of ['Thumb','Index','Middle','Ring','Pinky']){const th=F==='Thumb',a=w('Hand'+F+'3'),d=w('Hand'+F+'4').sub(a).normalize(),up=(th?dorsal.clone().multiplyScalar(NAIL.thumb[0]).addScaledVector(radial,NAIL.thumb[1]):dorsal.clone());up.addScaledVector(d,-up.dot(d)).normalize();const side=d.clone().cross(up);
   const b0=B.findIndex(b=>b===p.b[S+'Hand'+F+'3']),b1=B.findIndex(b=>b===p.b[S+'Hand'+F+'4']),wt=i=>{let q=0;for(let c=0;c<4;c++){const j=J.getComponent(i,c);if(j===b0||j===b1)q+=W.getComponent(i,c)}return q};
   const build=morph=>{const at=i=>{const v=V().fromBufferAttribute(P,i);if(morph&&M){v.x+=M.getX(i);v.y+=M.getY(i);v.z+=M.getZ(i)}return v.sub(a)};const T=[];let tip=0,n=0;const cen=V();
    for(let t=0;t<I.count;t+=3){const q=[I.getX(t),I.getX(t+1),I.getX(t+2)];if(max(...q.map(wt))<.45)continue;const v=q.map(at).map(v=>V(v.dot(side),v.dot(up),v.dot(d)));T.push(v);v.forEach(x=>tip=max(tip,x.z))}
    // middle of the finger near its end
    const near=T.flat().filter(v=>v.z>tip-.013&&v.z<tip-.004);let x0=1,x1=-1,y0=1,y1=-1;near.forEach(v=>{x0=min(x0,v.x);x1=max(x1,v.x);y0=min(y0,v.y);y1=max(y1,v.y)});const cx=(x0+x1)/2,cy=(y0+y1)/2,rx=(x1-x0)/2,ry=(y1-y0)/2;
    // distance from the axis to the skin, at height s along the finger and angle q from the nail's middle
    const hit=(s,q)=>{const ux=sin(q),uy=cos(q);let best=0;for(const [A,B2,C] of T){const z0=min(A.z,B2.z,C.z),z1=max(A.z,B2.z,C.z);if(s<z0||s>z1)continue;const e1=V().subVectors(B2,A),e2=V().subVectors(C,A),h=V(ux,uy,0).cross(e2),k=e1.dot(h);if(abs(k)<1e-14)continue;const o=V(cx-A.x,cy-A.y,s-A.z),u=o.dot(h)/k;if(u<-1e-4||u>1.0001)continue;const qv=o.cross(e1),v=(ux*qv.x+uy*qv.y)/k;if(v<-1e-4||u+v>1.0001)continue;const r=e2.dot(qv)/k;if(r>best)best=r}return best};
    const raw=hit,memo=new Map();const hw=rx*NAIL.wide,L=2*hw*NAIL.len,s1=tip-.0009,s0=s1-L,nu=16,nv=28,pos=[];
    const sm=(s,q)=>{let a=0,w=0;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const r=raw(min(s+i*.0009,tip-.0035),q+j*.11);if(r>0){const k=exp(-(i*i+j*j)/3);a+=r*k;w+=k}}return a/w};const rad=(s,q)=>{const k=s0+L*.55;if(s<=k)return sm(s,q);const r=sm(k,q),sl=(r-sm(k-L*.22,q))/(L*.22);return r+max(-.55,min(0,sl))*(s-k)-(s-k)*(s-k)*22};
    const grid=()=>{const Q=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu*2-1,v=j/nv,t=2*v-1,f=pow(max(0,1-pow(abs(t),t<0?2.6:3.0)),1/(t<0?2.3:2.4)),q=u*max(f,.02)*hw/rx*1.12,sv=s0+L*v;Q.push([q,t,max(rad(sv,q),raw(min(sv,tip-.0008),q))])}
     // smooth surface (few terms) that leans towards the highest skin so nothing pokes through
     const T=(q,t)=>[1,q,q*q,q*q*q*q,t,t*t,t*t*t,q*t,q*q*t,q*q*t*t],n=10;let c=null;for(let it=0;it<12;it++){const A=Array.from({length:n},()=>Array(n+1).fill(0));for(const [q,t,r] of Q){const b=T(q,t),w=c&&r>b.reduce((s,x,k)=>s+x*c[k],0)?14:1;for(let a=0;a<n;a++){for(let k=0;k<n;k++)A[a][k]+=w*b[a]*b[k];A[a][n]+=w*b[a]*r}}
      for(let a=0;a<n;a++){let m=a;for(let k=a+1;k<n;k++)if(abs(A[k][a])>abs(A[m][a]))m=k;[A[a],A[m]]=[A[m],A[a]];for(let k=0;k<n;k++)if(k!==a){const z=A[k][a]/A[a][a];for(let l=a;l<=n;l++)A[k][l]-=z*A[a][l]}}c=A.map((r,a)=>r[n]/r[a])}
     return(q,t)=>T(q,t).reduce((s,x,k)=>s+x*c[k],0)},fit=grid();
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu*2-1,v=j/nv,t=2*v-1,f=pow(max(0,1-pow(abs(t),t<0?2.6:3.0)),1/(t<0?2.3:2.4)),x=u*max(f,.02),q=x*hw/rx*1.12,sv=s0+L*v,r=fit(q,t),rim=max(abs(u),abs(t)),h=.00020+NAIL.lift*(1-pow(rim,4))-.00062*pow(rim,18);
     const X=cx+sin(q)*(r+h),Y=cy+cos(q)*(r+h);pos.push(a.clone().addScaledVector(side,X).addScaledVector(up,Y).addScaledVector(d,sv))}
    return{pos,nu,nv,dim:[rx,ry,L]}};
   const A=build(false),C=[];for(let j=0;j<=A.nv;j++)for(let i=0;i<=A.nu;i++){const u=i/A.nu*2-1,v=j/A.nv,moon=1-ss(.75,1.05,hypot(u/.62,(v-.02)/.24)),fr=ss(.86,.93,v+.05*u*u),rim=max(pow(abs(u),10),v<.5?pow(1-2*v,7):0);let c=BED.map((x,k)=>lerp(x,MOON[k],moon*.55));c=c.map((x,k)=>lerp(x,TIP[k],fr*.7));c=c.map((x,k)=>lerp(x,EDGE[k],rim*.55*(1-fr)));C.push(...c)}
   const ix=[];for(let j=0;j<A.nv;j++)for(let i=0;i<A.nu;i++){const q=j*(A.nu+1)+i,r=q+A.nu+1;ix.push(q,q+1,r,q+1,r+1,r)}
   const mk=ps=>{const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(ps.flatMap(v=>v.toArray()),3));o.setIndex(ix);o.computeVertexNormals();return o},o=mk(A.pos);{const n=V().fromBufferAttribute(o.attributes.normal,((A.nv/2|0)*(A.nu+1))+(A.nu/2|0));if(n.dot(up)<0){for(let t=0;t<ix.length;t+=3)[ix[t],ix[t+1]]=[ix[t+1],ix[t]];o.setIndex(ix);o.computeVertexNormals()}}
   o.setAttribute('color',new THREE.Float32BufferAttribute(C,3));const m=new THREE.Mesh(o,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.32,envMapIntensity:.7,side:THREE.DoubleSide}));
   if(th&&S==='Right'&&M){const q=mk(build(true).pos);q.setIndex(ix);q.computeVertexNormals();const sub=(x,y)=>new THREE.Float32BufferAttribute(x.array.map((v,i)=>v-y.array[i]),3);o.morphTargetsRelative=true;o.morphAttributes.position=[sub(q.attributes.position,o.attributes.position)];o.morphAttributes.normal=[sub(q.attributes.normal,o.attributes.normal)];m.updateMorphTargets();m.onBeforeRender=()=>{m.morphTargetInfluences[0]=mesh.morphTargetInfluences[0]}}
   m.frustumCulled=false;m.name=S+F+'Nail';mesh.add(m);m.updateWorldMatrix(true,true);p.b[S+'Hand'+F+'3'].attach(m);out.push([m.name,...A.dim.map(x=>(x*1000).toFixed(1))].join(' '))}}
 return out}
