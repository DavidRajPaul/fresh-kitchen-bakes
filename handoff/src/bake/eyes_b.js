// Replaces the painted eyes of the baker mesh with round eyeballs, moving lids and a smooth lash line.
import * as THREE from 'three';
const {sin,cos,abs,sqrt,max,min,PI,atan2,pow}=Math;
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>min(b,max(a,v)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
export const SHAPE={ // face space, mirrored left and right; u is the distance from the centre line
 cut:{u:.0372,y:.8452,ru:.0262,ry:.0186},
 ball:{u:.0338,y:.8443,r:.0222,lid:1.045,sink:-.0022},
 open:{inner:[.0178,.8407],outer:[.0532,.8472],up:.0116,low:.0093,pu:.95,pl:1.05,skew:-.10},
 iris:.0101,pupil:.0049
};
// Cut the hole exactly along an ellipse so the new skin meets the old skin without a gap.
export function cutEye(geo,sgn,S=SHAPE.cut){
 const names=Object.keys(geo.attributes),src=names.map(n=>geo.attributes[n]),pos=geo.attributes.position,idx=geo.index.array;
 const f=i=>{const z=pos.getZ(i);if(z<.01)return 1;const a=(sgn*pos.getX(i)-S.u)/S.ru,b=(pos.getY(i)-S.y)/S.ry;return a*a+b*b-1};
 const out=[],data=src.map(a=>Array.from(a.array)),n0=pos.count,made=new Map(),rim=[];let n=n0;
 const val=new Float32Array(n0);for(let i=0;i<n0;i++)val[i]=f(i);
 const mid=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;if(made.has(k))return made.get(k);
  // bisect for the true crossing of the curved outline
  let lo=0,hi=1;const P=t=>{const x=lerp(pos.getX(a),pos.getX(b),t),y=lerp(pos.getY(a),pos.getY(b),t),p=(sgn*x-S.u)/S.ru,q=(y-S.y)/S.ry;return p*p+q*q-1};
  const s=val[a]<0;for(let i=0;i<24;i++){const m=(lo+hi)/2;(P(m)<0)===s?lo=m:hi=m}const t=(lo+hi)/2;
  src.forEach((at,j)=>{for(let c=0;c<at.itemSize;c++)data[j].push(lerp(at.array[a*at.itemSize+c],at.array[b*at.itemSize+c],t))});
  made.set(k,n);rim.push(n);return n++};
 for(let i=0;i<idx.length;i+=3){const t=[idx[i],idx[i+1],idx[i+2]],ins=t.map(v=>val[v]<0),c=ins.filter(Boolean).length;
  if(!c){out.push(...t);continue}if(c===3)continue;
  const poly=[];for(let e=0;e<3;e++){const a=t[e],b=t[(e+1)%3];if(!ins[e])poly.push(a);if(ins[e]!==ins[(e+1)%3])poly.push(mid(a,b))}
  for(let e=1;e+1<poly.length;e++)out.push(poly[0],poly[e],poly[e+1])}
 const g=new THREE.BufferGeometry();names.forEach((nm,j)=>g.setAttribute(nm,new THREE.BufferAttribute(new src[j].array.constructor(data[j]),src[j].itemSize,src[j].normalized)));g.setIndex(out);
 const uv=g.attributes.uv,p=g.attributes.position,nr=g.attributes.normal;
 let R=rim.map(i=>({p:[p.getX(i),p.getY(i),p.getZ(i)],n:[nr.getX(i),nr.getY(i),nr.getZ(i)],uv:[uv.getX(i),uv.getY(i)],a:atan2((p.getY(i)-S.y)/S.ry,(sgn*p.getX(i)-S.u)/S.ru)})).sort((a,b)=>a.a-b.a);
 const clean=[];for(const r of R){const l=clean.at(-1);if(!l||r.a-l.a>1e-4)clean.push(r)}
 return {geometry:g,rim:clean};
}
function sampler(img){const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,1024,1024);const d=x.getImageData(0,0,1024,1024).data;const k=new THREE.Color();
 return ([u,v])=>{const i=(clamp(Math.floor(v*1024),0,1023)*1024+clamp(Math.floor(u*1024),0,1023))*4;k.setRGB(d[i]/255,d[i+1]/255,d[i+2]/255,THREE.SRGBColorSpace);return [k.r,k.g,k.b]}}
function irisTexture(){
 const N=1024,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),C=N/2,R=N*.46;
 x.fillStyle='#e9e1d8';x.fillRect(0,0,N,N);
 const disc=(r,f)=>{x.beginPath();x.arc(C,C,r,0,7);x.fillStyle=f;x.fill()};
 let g=x.createRadialGradient(C,C,R*.9,C,C,R*1.06);g.addColorStop(0,'#2b150c');g.addColorStop(.55,'#2b150cee');g.addColorStop(1,'#2b150c00');disc(R*1.06,g);
 g=x.createRadialGradient(C,C,R*.4,C,C,R*.97);g.addColorStop(0,'#43210f');g.addColorStop(.45,'#673719');g.addColorStop(.78,'#552b14');g.addColorStop(1,'#341a0e');disc(R*.95,g);
 let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
 x.lineCap='round';for(let i=0;i<260;i++){const a=i/260*2*PI+rnd()*.02,r0=R*(.5+rnd()*.08),r1=R*(.68+rnd()*.22);x.strokeStyle=rnd()>.45?`rgba(190,120,66,${.10+rnd()*.16})`:`rgba(45,20,9,${.08+rnd()*.14})`;x.lineWidth=2+rnd()*3;x.beginPath();x.moveTo(C+cos(a)*r0,C+sin(a)*r0);x.lineTo(C+cos(a+.02)*r1,C+sin(a+.02)*r1);x.stroke()}
 g=x.createRadialGradient(C,C+R*.62,0,C,C+R*.62,R*.62);g.addColorStop(0,'#d08a4a66');g.addColorStop(1,'#d08a4a00');x.save();x.beginPath();x.arc(C,C,R*.9,0,7);x.clip();x.fillStyle=g;x.fillRect(0,0,N,N);x.restore();
 const pr=R*SHAPE.pupil/SHAPE.iris;g=x.createRadialGradient(C,C,pr*.94,C,C,pr*1.07);g.addColorStop(0,'#070403');g.addColorStop(1,'#07040300');disc(pr*1.07,g);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
// a disc that hugs the eyeball at any size
const cap=(r,a)=>{const g=new THREE.SphereGeometry(r,40,8,0,PI*2,0,1).rotateX(PI/2);g.userData={r,a};bend(g,a);return g};
const bend=(g,a)=>{const p=g.attributes.position,n=g.attributes.normal,r=g.userData.r;for(let j=0;j<=8;j++)for(let i=0;i<=40;i++){const t=a*j/8,f=i/40*2*PI,x=sin(t)*cos(f),y=sin(t)*sin(f),z=cos(t),k=j*41+i;p.setXYZ(k,x*r,y*r,z*r);n.setXYZ(k,x,y,z)}p.needsUpdate=n.needsUpdate=true};
const setCap=(m,a)=>bend(m.geometry,a);
class Eye{
 constructor(sgn,rim,col,tex){
  this.sgn=sgn;this.wide=0;const S=SHAPE,B=S.ball;this.rim=rim;const N=this.N=rim.length;
  // smooth face surface under the patch: quadratic fit to the rim
  const A=[],y=[];for(const r of rim){const u=(sgn*r.p[0]-B.u)/.025,v=(r.p[1]-B.y)/.025;A.push([1,u,v,u*u,u*v,v*v]);y.push(r.p[2])}
  const M=[...Array(6)].map((_,i)=>[...Array(7)].map((_,j)=>j<6?A.reduce((q,a)=>q+a[i]*a[j],0)+(i===j?1e-6:0):A.reduce((q,a,k)=>q+a[i]*y[k],0)));
  for(let i=0;i<6;i++){let p=i;for(let r=i+1;r<6;r++)if(abs(M[r][i])>abs(M[p][i]))p=r;[M[i],M[p]]=[M[p],M[i]];for(let r=0;r<6;r++)if(r!==i){const f=M[r][i]/M[i][i];for(let c=i;c<7;c++)M[r][c]-=f*M[i][c]}}
  const q=M.map((r,i)=>r[6]/r[i]);this.face=(u,v)=>(u/=.025,v/=.025,q[0]+q[1]*u+q[2]*v+q[3]*u*u+q[4]*u*v+q[5]*v*v);
  const rr=rim.map(r=>r.p[2]-this.face(sgn*r.p[0]-B.u,r.p[1]-B.y));this.res=rr.map((_,i)=>{let a=0,w=0;for(let k=-9;k<=9;k++){const g=Math.exp(-k*k/30);a+=g*rr[(i+k+N)%N];w+=g}return a/w});
  // seat the ball so both corners of the opening meet the face surface
  const d=c=>{const u=c[0]-B.u,v=c[1]-B.y;return this.face(u,v)-sqrt(max(1e-9,(B.r*B.lid)**2-u*u-v*v))};
  this.cz=(d(S.open.inner)+d(S.open.outer))/2-B.sink;
  this.center=[sgn*B.u,B.y,this.cz];this.group=new THREE.Group();
  // rings of the skin patch
  this.s=[-.12,-.05,0,.03,.07,.12,.18,.24,.3,.36,.42,.5,.6,.7,.8,.9,1];const K=this.s.length;this.K=K;
  this.pos=new Float32Array(N*K*3);const c=new Float32Array(N*K*3),ix=[];
  const cs=this.cs=rim.map(r=>col(r.uv)),sm=cs.map((_,i)=>{const o=[0,0,0];let w=0;for(let k=-14;k<=14;k++){const g=Math.exp(-k*k/70);w+=g;for(let e=0;e<3;e++)o[e]+=cs[(i+k+N*2)%N][e]*g}return o.map(v=>v/w)});
  this.up=rim.map(r=>clamp(sin(r.a)*3));
  for(let i=0;i<N;i++)for(let k=0;k<K;k++){const s=this.s[k],o=(i*K+k)*3,t=smooth((s-.4)/.6);let m=1,warm=[1,1,1];
    if(s<=0){warm=[.92,.62,.56];m=.8}
    const crease=this.up[i]*Math.exp(-(((s-.3)/.07)**2))*max(0,sin(rim[i].a));m*=1-.24*crease;
    m*=1-.12*Math.exp(-max(0,s)/.12);
    for(let e=0;e<3;e++)c[o+e]=lerp(sm[i][e],cs[i][e],t)*m*warm[e]}
  for(let i=0;i<N;i++)for(let k=0;k<K-1;k++){const a=i*K+k,b=((i+1)%N)*K+k;sgn>0?ix.push(a,a+1,b,b,a+1,b+1):ix.push(a,b,a+1,b,b+1,a+1)}
  const g=this.skin=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(this.pos,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setIndex(ix);
  this.group.add(this.skinMesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:0})));
  // eyeball: a true sphere, iris mapped by angle from the gaze axis so it is always a perfect circle
  const bg=new THREE.SphereGeometry(B.r,64,48);bg.rotateX(PI/2);const bp=bg.attributes.position,bu=bg.attributes.uv,ar=Math.asin(S.iris/B.r);
  for(let i=0;i<bp.count;i++){const X=bp.getX(i)/B.r,Y=bp.getY(i)/B.r,Z=bp.getZ(i)/B.r,rr=Math.hypot(X,Y),an=Math.acos(clamp(Z,-1,1)),k=min(.5,an/ar*.46)/max(rr,1e-6);bu.setXY(i,.5+X*k,.5+Y*k)}
  this.ball=new THREE.Mesh(bg,new THREE.MeshStandardMaterial({map:tex,roughness:.85,envMapIntensity:.45}));this.ball.position.set(...this.center);this.group.add(this.ball);
  this.pupil=new THREE.Mesh(cap(B.r*1.003,S.pupil*.97/B.r),new THREE.MeshStandardMaterial({color:0x070403,roughness:.85,envMapIntensity:.45}));this.ball.add(this.pupil);
  // one round catchlight, fixed to the light and not to the eye
  const h=new THREE.Mesh(cap(B.r*1.008,.0019/B.r),new THREE.MeshBasicMaterial({color:0xfffaf2}));const dir=new THREE.Vector3(.17,.2,1).normalize();
  h.position.set(...this.center);h.lookAt(new THREE.Vector3(...this.center).addScaledVector(dir,1));this.group.add(h);this.glint=h;
  // a second, smaller sparkle that only appears with excitement
  const h2=this.spark=new THREE.Mesh(cap(B.r*1.008,.00115/B.r),new THREE.MeshBasicMaterial({color:0xfffaf2}));const d2=new THREE.Vector3(-.17,-.17,1).normalize();h2.position.set(...this.center);h2.lookAt(new THREE.Vector3(...this.center).addScaledVector(d2,1));this.group.add(h2);h2.visible=false;
  // lash line and soft lid shadow follow the upper lid
  const T=this.T=48,W=6;this.W=W;const li=[],si=[],sc=[];
  for(let i=0;i<T;i++)for(let j=0;j<W;j++){const a=i*(W+1)+j,b=a+W+1;li.push(a,b,a+1,b,b+1,a+1)}
  const lg=this.lash=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array((T+1)*(W+1)*3),3));lg.setIndex(li);
  this.group.add(new THREE.Mesh(lg,new THREE.MeshStandardMaterial({color:0x1d0f0a,roughness:.75,side:THREE.DoubleSide,envMapIntensity:.3})));
  for(let i=0;i<=T;i++)for(let j=0;j<4;j++)sc.push(.07,.03,.02,[.72,.46,.17,0][j]);for(let i=0;i<T;i++)for(let j=0;j<3;j++){const a=i*4+j,b=a+4;si.push(a,b,a+1,b,b+1,a+1)}
  const sg=this.shade=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(new Float32Array((T+1)*4*3),3));sg.setAttribute('color',new THREE.BufferAttribute(new Float32Array(sc),4));sg.setIndex(si);
  const sh=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide}));sh.renderOrder=2;this.group.add(sh);
  this.group.traverse(o=>o.frustumCulled=false);this.update(0,0,0,0);
 }
 // k 0..1: wider lids, larger pupils, brighter eyes; brow moves the skin patch with the forehead
 excite(k,brow,field,big=k){this.wide=k;k=big;const R=SHAPE.ball.r;setCap(this.pupil,SHAPE.pupil*.97/R*(1+.22*k));setCap(this.glint,.0019/R*(1+.32*k));this.spark.visible=k>.05;setCap(this.spark,.00115/R*max(.05,k));this.rim0||=this.rim.map(r=>[...r.p]);this.rimD||=this.rim0.map(q=>field(...q));this.rim.forEach((r,i)=>{for(let e=0;e<3;e++)r.p[e]=this.rim0[i][e]+brow*this.rimD[i][e]})}
 // lid margin in (u,y); th: 0 outer corner, PI/2 top, PI inner corner
 margin(th,b,sq,lift){const O=SHAPE.open,x=cos(th),s=sin(th),m=(x+1)/2,u=lerp(O.inner[0],O.outer[0],m),base=lerp(O.inner[1],O.outer[1],m);
  const lowH=-O.low*pow(abs(s),O.pl)*(1-.1*x),low=lowH*(1-.74*sq)+(.0012*b*abs(s)),upH=O.up*pow(abs(s),O.pu)*(1+O.skew*x)*(1-.10*sq)*(1+.19*this.wide)+lift*abs(s);
  const meet=lowH*(1-.74*sq)+.0012*abs(s)+.0002;
  return [u,base+(s>=0?lerp(upH,meet,b):low)]}
 lidZ(u,y,k=SHAPE.ball.lid){const B=SHAPE.ball,R=B.r*k,d=R*R-(u-B.u)**2-(y-B.y)**2;return d>0?this.cz+sqrt(d):-1}
 update(blink,squint,gx,gy){
  const {N,K,s:SS,rim,sgn}=this,B=SHAPE.ball,b=clamp(blink),lift=gy*.0045*(gy<0?1.3:.6);
  for(let i=0;i<N;i++){const r=rim[i],[mu,my]=this.margin(r.a,b,squint,lift),ou=sgn*r.p[0],oy=r.p[1],res=r.p[2]-this.face(ou-B.u,oy-B.y);
   for(let k=0;k<K;k++){const t=SS[k],o=(i*K+k)*3;let u,y,z;const rs=lerp(this.res[i],res,smooth((t-.55)/.45));
    if(t<=0){u=mu;y=my;z=this.lidZ(u,y,lerp(B.lid,1-.03,-t/.12));if(z<0)z=this.face(u-B.u,y-B.y)}
    else{u=lerp(mu,ou,t);y=lerp(my,oy,t);const fz=this.face(u-B.u,y-B.y)+rs*smooth(t),lz=this.lidZ(u,y);
     const w=.0016+.0016*max(0,-sin(r.a)),dz=lz<0?-1:lz-fz;z=dz<-w*4?fz:fz+w*Math.log(1+Math.exp(dz/w));
     const keep=smooth(t/.12);if(lz>0)z=lerp(lz,z,keep);
     z=lerp(z,fz,smooth((t-.72)/.28));
     z-=.0007*this.up[i]*max(0,sin(r.a))*(1-.75*b)*Math.exp(-(((t-.3)/.08)**2))}
    this.pos[o]=sgn*u;this.pos[o+1]=y;this.pos[o+2]=z}}
  this.skin.attributes.position.needsUpdate=true;this.skin.computeVertexNormals();
  const nn=this.skin.attributes.normal;for(let i=0;i<N;i++)for(let k=K-4;k<K;k++){const w=[.25,.5,.8,1][k-K+4],j=i*K+k,n=rim[i].n;const v=[nn.getX(j),nn.getY(j),nn.getZ(j)].map((c,e)=>lerp(c,n[e],w)),l=Math.hypot(...v);nn.setXYZ(j,v[0]/l,v[1]/l,v[2]/l)}
  const lp=this.lash.attributes.position,sp=this.shade.attributes.position,W=this.W;
  for(let i=0;i<=this.T;i++){const f=i/this.T,th=lerp(-.02,PI*.985,f),[u,y]=this.margin(max(0,th),b,squint,lift),e=pow(sin(PI*clamp(f*.975+.012)),.5),h=.0023*e*(1+.42*cos(th))+.00012,wing=.0019*Math.exp(-f*16);
   for(let j=0;j<=W;j++){const a=j/W,yy=y-.0003+h*a+wing*(.5+a*.5),uu=u+wing*1.1,arch=sin(PI*a),z=this.lidZ(uu,yy);const base=z>0?z:this.face(uu-B.u,yy-B.y);lp.setXYZ(i*(W+1)+j,sgn*uu,yy,base+.0003+.0007*arch*e)}
   for(let j=0;j<4;j++){const yy=y+.0004-[0,.0012,.0030,.0058][j]*e;const z=this.lidZ(u,yy,1.006);sp.setXYZ(i*4+j,sgn*u,yy,z>0?z:this.cz)}}
  lp.needsUpdate=sp.needsUpdate=true;this.lash.computeVertexNormals();
  this.ball.rotation.set(-gy*.38,gx*.45,0,'YXZ');
 }
}
export function installEyes(mesh){
 let g=mesh.geometry;const tex=irisTexture(),col=sampler(mesh.material.map.image),eyes=[],skinned=mesh.isSkinnedMesh;
 for(const s of [-1,1]){const c=cutEye(g,s);g=c.geometry;eyes.push(new Eye(s,c.rim,col,tex))}
 mesh.geometry=g;
 if(skinned){ // the face around the eyes must follow the head alone, or the lids would drift from the skin
  const k=mesh.skeleton.bones.findIndex(b=>/Head$/.test(b.name)),p=g.attributes.position,j=g.attributes.skinIndex,w=g.attributes.skinWeight,S=SHAPE.cut,one=w.normalized?1:1;
  for(let i=0;i<p.count;i++){const u=(abs(p.getX(i))-S.u)/S.ru,v=(p.getY(i)-S.y)/S.ry;if(p.getZ(i)>0&&u*u+v*v<2.6){j.setXYZW(i,k,0,0,0);w.setXYZW(i,one,0,0,0)}}
  mesh.frustumCulled=false;const head=mesh.skeleton.bones[k];mesh.updateWorldMatrix(true,true);
  eyes.forEach(e=>{mesh.add(e.group);e.group.updateWorldMatrix(true,true);head.attach(e.group)})
 }else eyes.forEach(e=>mesh.add(e.group));
 return new EyeLife(eyes);
}
// Natural timing: quick close, short hold, slower open; irregular gaps; tiny eye darts; lids follow the gaze.
export class EyeLife{
 constructor(eyes,seed=11){this.eyes=eyes;this.seed=seed;this.t=0;this.next=1.1;this.start=-9;this.gaze=[0,0];this.from=[0,0];this.to=[0,0];this.dart=0;this.nextDart=.8;this.target=null;this.squint=0;this.squintTo=0}
 rnd(){return (this.seed=(this.seed*16807)%2147483647)/2147483647}
 static curve(t){return t<0?0:t<.085?smooth(t/.085):t<.125?1:t<.335?1-(1-pow(1-(t-.125)/.21,2.4)):0}
 look(x,y){this.target=x===null?null:[x,y];this.nextDart=this.t}
 step(dt){this.t+=dt;const t=this.t;
  if(t>=this.next){this.start=t;this.next=t+(this.rnd()<.14?.42:2.4+this.rnd()*3.4)}
  if(t>=this.nextDart){this.from=[...this.gaze];const b=this.target||[0,0];this.to=[b[0]+(this.rnd()-.5)*.14,b[1]+(this.rnd()-.5)*.08];this.dart=t;this.nextDart=t+.7+this.rnd()*1.8}
  const k=smooth((t-this.dart)/.055);this.gaze=[lerp(this.from[0],this.to[0],k),lerp(this.from[1],this.to[1],k)];
  this.squint+=(this.squintTo-this.squint)*(1-Math.exp(-dt*7));this.apply(EyeLife.curve(t-this.start))}
 apply(b){this.blink=b;for(const e of this.eyes)e.update(b,this.squint,this.gaze[0],this.gaze[1])}
}
