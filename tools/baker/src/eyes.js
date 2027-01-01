// Round eyeballs, moving lids and a smooth lash line, fitted into the openings of the baked model.
import * as THREE from 'three';
const {sin,cos,abs,sqrt,max,min,PI,atan2,pow}=Math;
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>min(b,max(a,v)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
export const SHAPE={ // face space, mirrored left and right; u is the distance from the centre line
 cut:{u:.0384,y:.8420,ru:.0238,ry:.0170},
 ball:{u:.0355,y:.8417,r:.0215,lid:1.07,sink:-.0022},
 open:{inner:[.0199,.8338],outer:[.0568,.8413],up:.0163,low:.0080,pu:.92,pl:1.0,skew:-.08},
 shut:{inner:.8362,outer:.8376,dip:.0055},
 iris:.0113,pupil:.0064,
 // lid margins traced on the reference laugh panel (1260 px close-up, image-left eye)
 upper:[[230,600],[248,556],[265,536],[300,509],[345,495],[390,499],[420,514],[452,533],[472,562],[482,594],[486,617],[488,636]],
 lower:[[230,600],[250,637],[300,665],[360,677],[420,674],[454,668],[475,659],[485,648],[488,636]],
 lashes:[[234,585,204,578],[236,576,198,563],[239,566,197,544],[243,556,200,528],[249,545,209,511],[256,535,220,497],[264,526,233,486],[274,517,248,477],[286,509,266,470],[300,501,288,467]]
};
// monotone curve through traced points, given and answered in face units
const K0=6859,curve=P=>{const n=P.length,h=[],d=[],m=[];for(let i=0;i<n-1;i++){h[i]=P[i+1][0]-P[i][0];d[i]=(P[i+1][1]-P[i][1])/h[i]}m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2/(1/d[i-1]+1/d[i]);
 return u=>{const x=628.5-u*K0;let y;if(x<=P[0][0])y=P[0][1];else if(x>=P[n-1][0])y=P[n-1][1];else{let i=0;while(x>P[i+1][0])i++;const t=(x-P[i][0])/h[i],t2=t*t,t3=t2*t;y=P[i][1]*(2*t3-3*t2+1)+h[i]*m[i]*(t3-2*t2+t)+P[i+1][1]*(-2*t3+3*t2)+h[i]*m[i+1]*(t3-t2)}return .8417-(y-594)/K0}};
const UPPER=curve(SHAPE.upper),LOWER=curve(SHAPE.lower);
SHAPE.open.inner=[(628.5-488)/K0,.8417-(636-594)/K0];SHAPE.open.outer=[(628.5-230)/K0,.8417-(600-594)/K0];
function irisTexture(){
 const N=512,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),C=N/2,R=N*.46;
 x.fillStyle='#ded4ce';x.fillRect(0,0,N,N);
 const disc=(r,f)=>{x.beginPath();x.arc(C,C,r,0,7);x.fillStyle=f;x.fill()};
 let g=x.createRadialGradient(C,C,R*.9,C,C,R*1.06);g.addColorStop(0,'#2b150c');g.addColorStop(.55,'#2b150cee');g.addColorStop(1,'#2b150c00');disc(R*1.06,g);
 g=x.createRadialGradient(C,C,R*.4,C,C,R*.97);g.addColorStop(0,'#240d04');g.addColorStop(.45,'#451c07');g.addColorStop(.78,'#361404');g.addColorStop(1,'#200a02');disc(R*.95,g);
 let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
 x.lineCap='round';for(let i=0;i<260;i++){const a=i/260*2*PI+rnd()*.02,r0=R*(.5+rnd()*.08),r1=R*(.68+rnd()*.22);x.strokeStyle=rnd()>.45?`rgba(150,86,46,${.10+rnd()*.16})`:`rgba(45,20,9,${.08+rnd()*.14})`;x.lineWidth=1+rnd()*1.5;x.beginPath();x.moveTo(C+cos(a)*r0,C+sin(a)*r0);x.lineTo(C+cos(a+.02)*r1,C+sin(a+.02)*r1);x.stroke()}
 g=x.createRadialGradient(C,C+R*.62,0,C,C+R*.62,R*.62);g.addColorStop(0,'#b35c1c88');g.addColorStop(1,'#d07a2a00');x.save();x.beginPath();x.arc(C,C,R*.9,0,7);x.clip();x.fillStyle=g;x.fillRect(0,0,N,N);x.restore();
 const pr=R*SHAPE.pupil/SHAPE.iris;g=x.createRadialGradient(C,C,pr*.94,C,C,pr*1.07);g.addColorStop(0,'#070403');g.addColorStop(1,'#07040300');disc(pr*1.07,g);
 g=x.createRadialGradient(C,C,pr*.94,C,C,pr*1.07);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');disc(pr*1.07,g);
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
  const raw=rim.map(r=>col(r.uv)),good=raw.filter(c=>c[1]<c[0]*.55),mid=[0,1,2].map(e=>good.map(c=>c[e]).sort((a,b)=>a-b)[good.length>>1]);
  // a few rim samples fell on the old painted eye white and left a pale gap: those take the usual skin colour
  const cs=raw.map(c=>c[1]<c[0]*.55?c:mid),sm=cs.map((_,i)=>{const o=[0,0,0];let w=0;for(let k=-14;k<=14;k++){const g=Math.exp(-k*k/70);w+=g;for(let e=0;e<3;e++)o[e]+=cs[(i+k+N*2)%N][e]*g}return o.map(v=>v/w)});
  this.up=rim.map(r=>clamp(sin(r.a)*3));
  for(let i=0;i<N;i++)for(let k=0;k<K;k++){const s=this.s[k],o=(i*K+k)*3,t=smooth((s-.4)/.6);let m=1,warm=[1,1,1];
    if(s<=0){warm=[.92,.62,.56];m=.8}
    const crease=this.up[i]*Math.exp(-(((s-.3)/.07)**2))*max(0,sin(rim[i].a));m*=1-.24*crease*smooth((cos(rim[i].a)+.6)/.6);
    m*=1-.12*Math.exp(-max(0,s)/.12);
    for(let e=0;e<3;e++)c[o+e]=lerp(sm[i][e],cs[i][e],t)*m*warm[e]}
  for(let i=0;i<N;i++)for(let k=0;k<K-1;k++){const a=i*K+k,b=((i+1)%N)*K+k;sgn>0?ix.push(a,a+1,b,b,a+1,b+1):ix.push(a,b,a+1,b,b+1,a+1)}
  const g=this.skin=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(this.pos,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setIndex(ix);
  this.group.add(this.skinMesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:0})));
  // eyeball: a true sphere, iris mapped by angle from the gaze axis so it is always a perfect circle
  const bg=new THREE.SphereGeometry(B.r,64,48);bg.rotateX(PI/2);const bp=bg.attributes.position,bu=bg.attributes.uv,ar=Math.asin(S.iris/B.r);
  for(let i=0;i<bp.count;i++){const X=bp.getX(i)/B.r,Y=bp.getY(i)/B.r,Z=bp.getZ(i)/B.r,rr=Math.hypot(X,Y),an=Math.acos(clamp(Z,-1,1)),k=min(.5,an/ar*.46)/max(rr,1e-6);bu.setXY(i,.5+X*k,.5+Y*k)}
  this.ball=new THREE.Mesh(bg,new THREE.MeshStandardMaterial({map:tex,roughness:.95,envMapIntensity:.25}));this.ball.position.set(...this.center);this.group.add(this.ball);
  this.pupil=new THREE.Mesh(cap(B.r*1.003,S.pupil*.97/B.r),new THREE.MeshBasicMaterial({color:0x0a0605}));this.ball.add(this.pupil);
  // one round catchlight, fixed to the light and not to the eye
  const h=new THREE.Mesh(cap(B.r*1.008,.0016/B.r),new THREE.MeshBasicMaterial({color:0xfffaf2}));const dir=new THREE.Vector3(.27,.28,1).normalize();
  h.position.set(...this.center);h.lookAt(new THREE.Vector3(...this.center).addScaledVector(dir,1));this.group.add(h);this.glint=h;
  // a second, smaller sparkle that only appears with excitement
  const h2=this.spark=new THREE.Mesh(cap(B.r*1.008,.00115/B.r),new THREE.MeshBasicMaterial({color:0xfffaf2}));const d2=new THREE.Vector3(-.17,-.17,1).normalize();h2.position.set(...this.center);h2.lookAt(new THREE.Vector3(...this.center).addScaledVector(d2,1));this.group.add(h2);h2.visible=false;
  // lash line and soft lid shadow follow the upper lid
  const T=this.T=48,W=6;this.W=W;const li=[],si=[],sc=[];
  for(let i=0;i<T;i++)for(let j=0;j<W;j++){const a=i*(W+1)+j,b=a+W+1;li.push(a,b,a+1,b,b+1,a+1)}
  const lg=this.lash=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array((T+1)*(W+1)*3),3));lg.setIndex(li);
  this.group.add(new THREE.Mesh(lg,new THREE.MeshStandardMaterial({color:0x0d0503,roughness:.9,side:THREE.DoubleSide,envMapIntensity:.12})));
  for(let i=0;i<=T;i++)for(let j=0;j<4;j++)sc.push(.07,.03,.02,[.72,.46,.17,0][j]);for(let i=0;i<T;i++)for(let j=0;j<3;j++){const a=i*4+j,b=a+4;si.push(a,b,a+1,b,b+1,a+1)}
  const sg=this.shade=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(new Float32Array((T+1)*4*3),3));sg.setAttribute('color',new THREE.BufferAttribute(new Float32Array(sc),4));sg.setIndex(si);
  const sh=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide}));sh.renderOrder=2;this.group.add(sh);
  const L=SHAPE.lashes.length,Q=8,lp2=new Float32Array(L*(Q+1)*2*3),li2=[];for(let k=0;k<L;k++)for(let q=0;q<Q;q++){const a=(k*(Q+1)+q)*2;li2.push(a,a+1,a+2,a+1,a+3,a+2)}
  const hg=this.hairs=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.BufferAttribute(lp2,3));hg.setIndex(li2);this.Q=Q;
  this.group.add(new THREE.Mesh(hg,new THREE.MeshStandardMaterial({color:0x0d0503,roughness:.9,side:THREE.DoubleSide,envMapIntensity:.12})));
  this.group.traverse(o=>o.frustumCulled=false);this.update(0,0,0,0);
 }
 // k 0..1: wider lids, larger pupils, brighter eyes; brow moves the skin patch with the forehead
 excite(k,brow,field,big=k){this.wide=k;k=big;const R=SHAPE.ball.r;setCap(this.pupil,SHAPE.pupil*.97/R*(1+.22*k));setCap(this.glint,.0016/R*(1+.15*k));this.spark.visible=false;setCap(this.spark,.00115/R*max(.05,k));this.rim0||=this.rim.map(r=>[...r.p]);this.rimD||=this.rim0.map(q=>field(...q));this.rim.forEach((r,i)=>{for(let e=0;e<3;e++)r.p[e]=this.rim0[i][e]+brow*this.rimD[i][e]})}
 // lid margin in (u,y); th: 0 outer corner, PI/2 top, PI inner corner
 margin(th,b,sq,lift){const O=SHAPE.open,x=cos(th),s=sin(th),m=(x+1)/2,u=lerp(O.inner[0],O.outer[0],m),base=lerp(O.inner[1],O.outer[1],m);
  const low=(LOWER(u)-base)*(1-.74*sq)+(.0012*b*abs(s)),upH=(UPPER(u)-base)*(1-.10*sq)*(.9+.1*this.wide)+lift*abs(s);
  // closed eyes follow their own curve, dipping in the middle
  const C=SHAPE.shut,shut=lerp(C.inner,C.outer,m)-C.dip*sin(PI*m);
  return [u,lerp(base+(s>=0?upH:low),shut-(s<0?.0002*abs(s):0),b)]}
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
     z-=.0007*this.up[i]*max(0,sin(r.a))*(1-.75*b)*Math.exp(-(((t-.3)/.08)**2));
     if(t<.93){const bz=this.lidZ(u,y,1.035);if(bz>z)z=bz}}
    this.pos[o]=sgn*u;this.pos[o+1]=y;this.pos[o+2]=z}}
  this.skin.attributes.position.needsUpdate=true;this.skin.computeVertexNormals();
  const nn=this.skin.attributes.normal;for(let i=0;i<N;i++)for(let k=K-4;k<K;k++){const w=[.25,.5,.8,1][k-K+4],j=i*K+k,n=rim[i].n;const v=[nn.getX(j),nn.getY(j),nn.getZ(j)].map((c,e)=>lerp(c,n[e],w)),l=Math.hypot(...v);nn.setXYZ(j,v[0]/l,v[1]/l,v[2]/l)}
  // shade the inner corner as one smooth surface, so no ring shows round it
  for(let i=0;i<N;i++){const r=rim[i],wi=smooth((-cos(r.a)+.35)/.7);if(!wi)continue;for(let k=3;k<K;k++){const j=i*K+k,o=j*3,u=sgn*this.pos[o]-B.u,v=this.pos[o+1]-B.y,e=.001,fx=sgn*(this.face(u+e,v)-this.face(u-e,v))/(2*e),fy=(this.face(u,v+e)-this.face(u,v-e))/(2*e),fl=Math.hypot(fx,fy,1),t=smooth((this.s[k]-.55)/.4),m=[-fx/fl,-fy/fl,1/fl].map((c,q)=>lerp(c,r.n[q],t)),a=wi*.9*smooth((this.s[k]-.02)/.16)*(1-b),v3=[nn.getX(j),nn.getY(j),nn.getZ(j)].map((c,q)=>lerp(c,m[q],a)),l=Math.hypot(...v3);nn.setXYZ(j,v3[0]/l,v3[1]/l,v3[2]/l)}}
  const lp=this.lash.attributes.position,sp=this.shade.attributes.position,W=this.W;
  const band=m=>{const P=[[0,1],[.25,17],[.5,26],[.75,34],[.9,38],[1,16]];let i=0;while(i<P.length-2&&m>P[i+1][0])i++;return lerp(P[i][1],P[i+1][1],clamp((m-P[i][0])/(P[i+1][0]-P[i][0])))/K0};
  const front=(u,yy,lift)=>{const z=this.lidZ(u,yy);return (z>0?z:this.face(u-B.u,yy-B.y))+lift};
  for(let i=0;i<=this.T;i++){const f=i/this.T,th=lerp(0,PI*.86,f),[u,y]=this.margin(th,b,squint,lift),m=(cos(th)+1)/2,h=band(m)*(1-.3*b),e=pow(sin(PI*clamp(f*.975+.012)),.5);
   for(let j=0;j<=W;j++){const a=j/W,yy=y-.0003+h*a,uu=u+.0006*a*m,arch=sin(PI*a);lp.setXYZ(i*(W+1)+j,sgn*uu,yy,front(uu,yy,.0018+.0064*smooth((m-.45)/.25)+.0006*arch))}
   for(let j=0;j<4;j++){const yy=y+.0004-[0,.0012,.0030,.0058][j]*e;const z=this.lidZ(u,yy,1.006);sp.setXYZ(i*4+j,sgn*u,yy,z>0?z:this.cz)}}
  const O=SHAPE.open,hp=this.hairs.attributes.position,Q=this.Q;SHAPE.lashes.forEach(([rx,ry,tx,ty],k)=>{const u0=(628.5-rx)/K0,m=clamp((u0-O.inner[0])/(O.outer[0]-O.inner[0])),th=Math.acos(2*m-1),[u,y]=this.margin(th,b,squint,lift),[,y0]=this.margin(th,0,0,0);
   const ru=u,rY=y+(.8417-(ry-594)/K0-y0)*(1-.6*b),du=(rx-tx)/K0,dy=(ry-ty)/K0*(1-1.7*b);
   for(let q=0;q<=Q;q++){const t=q/Q,cu=ru+du*t,cy=rY+dy*t-.0011*sin(PI*t)*(1-2*b),w=.0021*pow(1-t,1.1)+.00008,tu=du,ty2=dy-.0011*PI*cos(PI*t)*(1-2*b),l=Math.hypot(tu,ty2)||1,nu=-ty2/l,ny=tu/l,z=front(ru,rY,.0034+.005*smooth((m-.45)/.25))+.0018*t-.0012*t*t;
    hp.setXYZ((k*(Q+1)+q)*2,sgn*(cu+nu*w/2),cy+ny*w/2,z);hp.setXYZ((k*(Q+1)+q)*2+1,sgn*(cu-nu*w/2),cy-ny*w/2,z)}});
  hp.needsUpdate=true;this.hairs.computeVertexNormals();
  lp.needsUpdate=sp.needsUpdate=true;this.lash.computeVertexNormals();
  this.ball.rotation.set(.054-gy*.38,gx*.45,0,'YXZ');
 }
}
// `data` comes with the model: the outline of each eye opening and the skin colour beside it.
export function restoreEyes(data,root,head,open=.2){
 const tex=irisTexture(),eyes=data.map(d=>{const e=new Eye(d.sgn,d.rim.map(r=>({p:r.slice(0,3),n:r.slice(3,6),a:r[6],uv:r.slice(7,10)})),c=>c,tex);e.excite(open,0,()=>[0,0,0],.3);return e});
 eyes.forEach(e=>{root.add(e.group);e.group.updateWorldMatrix(true,true);head.attach(e.group)});return new EyeLife(eyes)}
// Natural timing: quick close, short hold, slower open; irregular gaps; tiny eye darts; lids follow the gaze.
export class EyeLife{
 constructor(eyes,seed=11){this.eyes=eyes;this.seed=seed;this.t=0;this.next=1.1;this.start=-9;this.gaze=[0,0];this.from=[0,0];this.to=[0,0];this.dart=0;this.nextDart=.8;this.target=null;this.squint=0;this.squintTo=0}
 rnd(){return (this.seed=(this.seed*16807)%2147483647)/2147483647}
 static curve(t){return t<0?0:t<.085?smooth(t/.085):t<.125?1:t<.335?1-(1-pow(1-(t-.125)/.21,2.4)):0}
 look(x,y){this.target=x===null?null:[x,y];this.nextDart=this.t}
 joy(k){k=Math.round(k*30)/30;if(k===this.k)return;this.k=k;for(const e of this.eyes)e.excite(.2+.8*k,0,()=>[0,0,0],.3+.3*k)}
 step(dt){this.t+=dt;const t=this.t;
  if(t>=this.next){this.start=t;this.next=t+(this.rnd()<.14?.42:2.4+this.rnd()*3.4)}
  if(t>=this.nextDart){this.from=[...this.gaze];const b=this.target||[0,0];this.to=[b[0]+(this.rnd()-.5)*.14,b[1]+(this.rnd()-.5)*.08];this.dart=t;this.nextDart=t+.7+this.rnd()*1.8}
  const k=smooth((t-this.dart)/.055);this.gaze=[lerp(this.from[0],this.to[0],k),lerp(this.from[1],this.to[1],k)];
  this.squint+=(this.squintTo-this.squint)*(1-Math.exp(-dt*7));this.apply(EyeLife.curve(t-this.start))}
 apply(b){this.blink=b;for(const e of this.eyes)e.update(b,this.squint,this.gaze[0],this.gaze[1])}
}
