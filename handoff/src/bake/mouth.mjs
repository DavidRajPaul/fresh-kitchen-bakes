// Opens the lips along their painted line and builds the inside of the mouth, as a second morph target "laugh".
import fs from 'fs';
const o=JSON.parse(fs.readFileSync('bake.json')),K=6859,CX=628.5,CY=594,head=o.bones.findIndex(b=>/Head$/.test(b.name));
const X=x=>CX+x*K,Y=y=>CY+(.8417-y)*K,mx=X0=>(X0-CX)/K,my=Y0=>.8417-(Y0-CY)/K,ss=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)};
const T=x=>(X(x)-CX)/228,line=t=>1005-45*t*t-15*t**4,top=t=>975-30*t**4,bot=t=>945+162*Math.max(0,1-t*t)**.7;
const V=[];for(let i=0;i<o.pos.length/3;i++)V.push({p:o.pos.slice(i*3,i*3+3),n:o.nor.slice(i*3,i*3+3),uv:o.uv.slice(i*2,i*2+2),J:o.J.slice(i*4,i*4+4),W:o.W.slice(i*4,i*4+4),m:o.mpos.slice(i*3,i*3+3),mn:o.mnor?o.mnor.slice(i*3,i*3+3):[0,0,0],side:0});
let F=[];for(let i=0;i<o.idx.length;i+=3)F.push([o.idx[i],o.idx[i+1],o.idx[i+2]]);
const inBox=p=>p[2]>.04&&Math.abs(X(p[0])-CX)<330&&Y(p[1])>860&&Y(p[1])<1250;
const mix=(a,b,f)=>{const A=V[a],B=V[b],l=(u,v)=>u.map((c,i)=>c+(v[i]-c)*f),near=f<.5?A:B,n=l(A.n,B.n),h=Math.hypot(...n)||1;V.push({p:l(A.p,B.p),n:n.map(c=>c/h),uv:l(A.uv,B.uv),J:[...near.J],W:[...near.W],m:l(A.m,B.m),mn:l(A.mn,B.mn),side:0});return V.length-1};
// 1: finer triangles around the mouth (no cracks: every triangle on a split edge is split too)
for(let it=0;it<5;it++){const mid=new Map(),key=(a,b)=>a<b?a+'_'+b:b+'_'+a;
 for(const f of F)for(let e=0;e<3;e++){const a=f[e],b=f[(e+1)%3],k=key(a,b);if(mid.has(k))continue;const P=V[a].p,Q=V[b].p,c=P.map((v,i)=>(v+Q[i])/2);if(inBox(c)&&Math.hypot(P[0]-Q[0],P[1]-Q[1],P[2]-Q[2])>.0036)mid.set(k,mix(a,b,.5))}
 if(!mid.size)break;const out=[];
 for(const f of F){const m=[0,1,2].map(e=>mid.get(key(f[e],f[(e+1)%3]))),n=m.filter(v=>v!==undefined).length;
  if(!n)out.push(f);else if(n===3){const [a,b,c]=f,[ab,bc,ca]=m;out.push([a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca])}
  else{let r=0;if(n===1)while(m[r]===undefined)r++;else{while(!(m[r]!==undefined&&m[(r+1)%3]!==undefined))r++}
   const a=f[r],b=f[(r+1)%3],c=f[(r+2)%3],ab=m[r],bc=m[(r+1)%3];
   if(n===1)out.push([a,ab,c],[ab,b,c]);else out.push([ab,b,bc],[a,ab,bc],[a,bc,c])}}
 F=out;console.log('split',mid.size)}
// 2: cut along the lip line between the corners
const side=i=>Y(V[i].p[1])-line(T(V[i].p[0])),cut=i=>V[i].p[2]>.04&&Math.abs(T(V[i].p[0]))<1;
const edge=new Map(),out=[],slit=[];
const cross=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;if(edge.has(k))return edge.get(k);const da=side(a),db=side(b),i=mix(a,b,da/(da-db));let pair;
 if(Math.abs(T(V[i].p[0]))<1&&V[i].p[2]>.04){const j=V.length;V.push(structuredClone(V[i]));V[i].side=-1;V[j].side=1;pair=[i,j];slit.push(i)}else pair=[i,i];edge.set(k,pair);return pair};
for(const f of F){const s=f.map(i=>side(i)<0?-1:1);if(!f.every(i=>V[i].p[2]>.04&&Math.abs(T(V[i].p[0]))<1.25)||(s[0]===s[1]&&s[1]===s[2])){out.push(f);continue}
 let r=0;while(!(s[r]!==s[(r+1)%3]&&s[r]!==s[(r+2)%3]))r++;const a=f[r],b=f[(r+1)%3],c=f[(r+2)%3],ab=cross(a,b),ac=cross(a,c),up=s[r]<0?0:1;
 out.push([a,ab[up],ac[up]],[ab[1-up],b,c],[ab[1-up],c,ac[1-up]])}
F=out;console.log('slit verts',slit.length);
const onSlit=new Set();for(const [i,j] of edge.values())if(i!==j){onSlit.add(i);onSlit.add(j)}
// 3: where everything goes when she laughs
const move=V.map((v,i)=>{const [x,y,z]=v.p;if(z<.03)return[0,0,0];const t=T(x),Xp=X(x),Yp=Y(y),d=Yp-line(t),up=v.side?v.side<0:d<0;let dy=0,dx=0,dz=0;
 const lipT=Math.max(-1,Math.min(1,t));
 if(up){const a=Math.max(0,-d),w=1-ss(25,120,a),far=ss(0,90,a),lip=top(lipT)-line(lipT),soft=-30*Math.max(0,1-(t/1.35)**2);if(Math.abs(t)<1.35)dy=(lip*(1-far)+soft*far)*w}
 else{const a=Math.max(0,d),w=1-ss(55,275,a),far=ss(0,130,a),lip=bot(lipT)-line(lipT),jaw=100*Math.max(0,1-(t/1.4)**2);if(Math.abs(t)<1.4){dy=(lip*(1-far)+jaw*far)*w;dz=-.0022*Math.min(1,dy/100)}
  if(!(a<=0)){const chin=62*ss(30,170,a)*(1-ss(330,430,a))*Math.max(0,1-(t/1.35)**2);dy+=chin;dx*=1;dz-=.0009*Math.min(1,chin/62)}}
 if(v.side&&onSlit.has(i)===false){}
 for(const s of [-1,1]){const c=Math.hypot(Xp-(CX+s*262),Yp-862),w=1-ss(0,150,c);dy-=11*w;dx+=s*5*w}
 return[dx/K,-dy/K,dz]});
// 4: shading for the open shape
const normals=pos=>{const acc=new Map(),key=i=>V[i].p.map(c=>Math.round(c*2e5)).join()+':'+V[i].side;
 for(const f of F){const [a,b,c]=f.map(pos),u=b.map((q,i)=>q-a[i]),w=c.map((q,i)=>q-a[i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];for(const i of f){const k=key(i),s=acc.get(k)||[0,0,0];acc.set(k,s.map((q,e)=>q+n[e]))}}
 return i=>{const s=acc.get(key(i))||[0,0,1],h=Math.hypot(...s)||1;return s.map(q=>q/h)}};
const n0=normals(i=>V[i].p),n1=normals(i=>V[i].p.map((c,e)=>c+move[i][e]));
const L={pos:[],nor:[]};V.forEach((v,i)=>{const moved=Math.hypot(...move[i])>1e-6,a=n0(i),b=n1(i);L.pos.push(...move[i]);L.nor.push(...(moved?b.map((q,e)=>q-a[e]):[0,0,0]))});
// lips: a soft rose tint over the painted ones
const tint=V.flatMap(v=>{const t=T(v.p[0]),d=Y(v.p[1])-line(t),up=v.side?v.side<0:d<0;let k=0;if(v.p[2]>.04&&Math.abs(t)<1){const depth=up?34*(1-Math.abs(t)**2.4)+2:56*(1-Math.abs(t)**2.2)+2;k=(1-ss(depth*.7,depth*1.25,Math.abs(d)))*(1-ss(.85,1,Math.abs(t)))*(up?.8:1)}return[1-.02*k,1-.27*k,1-.22*k]});
// 5: inside of the mouth
const pts=slit.map(i=>V[i].p);const fit=(()=>{const A=[[0,0,0,0],[0,0,0,0],[0,0,0,0]];for(const [x,,z] of pts){const r=[1,x*40,(x*40)**2];for(let i=0;i<3;i++){for(let j=0;j<3;j++)A[i][j]+=r[i]*r[j];A[i][3]+=r[i]*z}}for(let c=0;c<3;c++)for(let r=0;r<3;r++)if(r!==c){const f=A[r][c]/A[c][c];for(let k=c;k<4;k++)A[r][k]-=f*A[c][k]}return A.map((r,i)=>r[3]/r[i])})();
const zl=x=>fit[0]+fit[1]*x*40+fit[2]*(x*40)**2;
const M={pos:[],nor:[],col:[],bone:[],mpos:[],mnor:[],idx:[]};
const grid=(nu,nv,f)=>{const base=M.bone.length;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const t=(i/nu)*2-1,{rest,open,col}=f(t,j/nv);M.pos.push(...rest);M.mpos.push(...open.map((c,e)=>c-rest[e]));M.nor.push(0,0,1);M.mnor.push(0,0,0);M.col.push(...col.map(c=>Math.pow(c/255,2.2)));M.bone.push(head)}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=base+j*(nu+1)+i,b=a+nu+1;M.idx.push(a,b,a+1,a+1,b,b+1)}};
const lerp=(a,b,f)=>a.map((c,e)=>c+(b[e]-c)*f),hide=t=>{const x=mx(CX+t*228);return[x,my(line(t)),zl(x)-.006]};
grid(48,16,(t,v)=>{const x=mx(CX+t*228),pad=5*(1-t**8),yt=top(t)-pad,yb=bot(t)+pad,z=zl(x)-.0014-.0085*ss(0,.14,v)*ss(0,.25,1-v);
 const sh=1-.3*ss(.6,1,Math.abs(t));let col=lerp([46,12,12],[104,44,36],ss(.25,.95,v)).map(c=>c*sh);const tongue=ss(.82,1,v)*(1-ss(.3,.7,Math.abs(t)))*.45;col=lerp(col,[150,80,78],tongue);
 return{rest:hide(t),open:[x,my(yt+(yb-yt)*v),z],col}});
// upper teeth: one closed solid per crown, on the approved arch width
const TW=.84,widths=[.66,.76,.86,.98,1.22,1.22,.98,.86,.76,.66],sum=widths.reduce((a,b)=>a+b),NS=16,NV=12,teeth=[];
{let t0=-TW;for(let k=0;k<widths.length;k++){const w=2*TW*widths[k]/sum,tc=t0+w/2,half=w/2*1.004;t0+=w;
 const base=M.bone.length,mid=1-Math.abs(tc)/TW,R=3.5+3*mid;
 const point=(s,v,back)=>{const t=tc+s*half,x=mx(CX+t*228),yt=top(t)-11,h=61-44*t*t-13*ss(.7,.84,Math.abs(t));
  // lower edge: gently convex downward, rounding up into a small notch at each neighbour
  const a=Math.abs(s),rise=R*(.55*a**3+.45*(1-Math.sqrt(Math.max(0,1-a**8)))),y=yt+(h-rise)*v;
  const arch=.0022*Math.pow(Math.abs(t)/TW,4),convex=.0013*(1-Math.sqrt(Math.max(0,1-.92*s*s))),edge=.0012*Math.pow(Math.max(0,(v-.72)/.28),2);
  let z=zl(x)-.0007-arch-convex-edge-.0012*(1-ss(0,.3,v));if(back)z=zl(x)-.0044-arch;
  return[x,my(y),z]};
 const col=(s,v,back)=>{const t=tc+s*half,occ=(.62+.38*ss(.02,.36,v))*(1-.62*ss(.42,.86,Math.abs(t)))*(1-.08*ss(.75,1,Math.abs(s)))*(1-.03*Math.sin(k*2.1))*(back?.55:1),tip=ss(.72,1,v);
  return[(232-6*tip)*occ,(221-3*tip)*occ,(200+6*tip)*occ]};
 const add=(s,v,back)=>{const open=point(s,v,back),r=[mx(CX+tc*228),my(line(tc)),zl(mx(CX+tc*228))-.006];
  M.pos.push(...r);M.mpos.push(...open.map((c,e)=>c-r[e]));M.nor.push(0,0,0);M.mnor.push(0,0,0);M.col.push(...col(s,v,back).map(c=>Math.pow(c/255,2.2)));M.bone.push(head);return M.bone.length-1};
 const F0=[],B=[];for(let j=0;j<=NV;j++)for(let i=0;i<=NS;i++){const s=Math.sin((i/NS*2-1)*Math.PI/2),v=j/NV;F0.push(add(s,v,false))}
 for(let j=0;j<=NV;j++)for(let i=0;i<=NS;i++){const s=Math.sin((i/NS*2-1)*Math.PI/2),v=j/NV;B.push(add(s,v,true))}
 const at=(g,i,j)=>g[j*(NS+1)+i],tri=[],quad=(a,b,c,d)=>tri.push(a,b,c,a,c,d);
 for(let j=0;j<NV;j++)for(let i=0;i<NS;i++){quad(at(F0,i,j),at(F0,i,j+1),at(F0,i+1,j+1),at(F0,i+1,j));quad(at(B,i,j),at(B,i+1,j),at(B,i+1,j+1),at(B,i,j+1))}
 for(let i=0;i<NS;i++){quad(at(F0,i,NV),at(B,i,NV),at(B,i+1,NV),at(F0,i+1,NV));quad(at(F0,i,0),at(F0,i+1,0),at(B,i+1,0),at(B,i,0))}
 for(let j=0;j<NV;j++){quad(at(F0,0,j),at(B,0,j),at(B,0,j+1),at(F0,0,j+1));quad(at(F0,NS,j),at(F0,NS,j+1),at(B,NS,j+1),at(B,NS,j))}
 // smooth normals from the open shape, so light models the labial curve and bevel
 const op=i=>[0,1,2].map(e=>M.pos[i*3+e]+M.mpos[i*3+e]);
 for(let q=0;q<tri.length;q+=3){const [a,b,c]=[tri[q],tri[q+1],tri[q+2]].map(op),u=b.map((v,e)=>v-a[e]),w2=c.map((v,e)=>v-a[e]),n=[u[1]*w2[2]-u[2]*w2[1],u[2]*w2[0]-u[0]*w2[2],u[0]*w2[1]-u[1]*w2[0]];for(const i of [tri[q],tri[q+1],tri[q+2]])for(let e=0;e<3;e++)M.nor[i*3+e]+=n[e]}
 for(let i=base;i<M.bone.length;i++){const h=Math.hypot(M.nor[i*3],M.nor[i*3+1],M.nor[i*3+2])||1;for(let e=0;e<3;e++)M.nor[i*3+e]/=h}
 M.idx.push(...tri);
 teeth.push({tc,half,front:F0.map(op),back:B.map(op),tri:tri.map(i=>i-base),edge:[...Array(NS+1)].map((_,i)=>op(at(F0,i,NV))),fn:F0.map(i=>M.nor[i*3+2])})}}
fs.writeFileSync('teeth.json',JSON.stringify({NS,NV,teeth}));
// laugh creases at the corners of the smile: they sit flat at rest and open up when she laughs
for(const s of [1,-1])grid(8,1,(t,v)=>{const u=(t+1)/2,x0=mx(CX+s*.98*228),y0=my(line(s*.98)),x=x0+s*.022*u,y=y0-.012*u-.005*Math.sin(Math.PI*u),dy=(v-.5)*.0016*(1-.5*u);
 return{rest:[x0,y0,zl(x0)-.003],open:[x,y+dy,zl(x)+.0006],col:[112,64,50]}});
Object.assign(o,{pos:V.flatMap(v=>v.p),nor:V.flatMap(v=>v.n),uv:V.flatMap(v=>v.uv),J:V.flatMap(v=>v.J),W:V.flatMap(v=>v.W),mpos:V.flatMap(v=>v.m),mnor:V.flatMap(v=>v.mn),idx:F.flat(),tint,laugh:L,mouth:M});
fs.writeFileSync('bake-new.json',JSON.stringify(o));console.log('verts',V.length,'tris',F.length);
