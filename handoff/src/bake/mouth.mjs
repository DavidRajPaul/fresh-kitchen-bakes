// Opens the lips along their painted line and builds the inside of the mouth, as a second morph target "laugh".
import fs from 'fs';
const o=JSON.parse(fs.readFileSync('bake.json')),K=6859,CX=628.5,CY=594,head=o.bones.findIndex(b=>/Head$/.test(b.name));
const X=x=>CX+x*K,Y=y=>CY+(.8417-y)*K,mx=X0=>(X0-CX)/K,my=Y0=>.8417-(Y0-CY)/K,ss=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)};
const T=x=>(X(x)-CX)/228,line=t=>1005-45*t*t-15*t**4,top=t=>975-30*t**4,bot=t=>945+162*Math.max(0,1-t*t)**.7;
// monotone cubic through traced points
const spline=P=>{const n=P.length,h=[],d=[],m=[];for(let i=0;i<n-1;i++){h[i]=P[i+1][0]-P[i][0];d[i]=(P[i+1][1]-P[i][1])/h[i]}m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2/(1/d[i-1]+1/d[i]);
 return x=>{if(x<=P[0][0])return P[0][1];if(x>=P[n-1][0])return P[n-1][1];let i=0;while(x>P[i+1][0])i++;const u=(x-P[i][0])/h[i],u2=u*u,u3=u2*u;return P[i][1]*(2*u3-3*u2+1)+h[i]*m[i]*(u3-2*u2+u)+P[i+1][1]*(-2*u3+3*u2)+h[i]*m[i+1]*(u3-u2)}};
const refU=spline([[378,942],[430,958],[497,967],[563,975],[623,980],[680,977],[747,972],[807,958],[868,943]]);
const refL=spline([[378,942],[397,956],[430,994],[470,1040],[513,1073],[563,1095],[630,1107],[697,1098],[747,1070],[797,1027],[830,988],[853,958],[868,943]]);
const cornerX=(Xp,t)=>(t<0?-21:11)*ss(.4,1,Math.abs(t));
const creases=[[[374,915],[363,941],[369,969]],[[872,915],[883,941],[877,969]]];
const creaseDist=(x,y)=>{let best=[1e9,0];for(const c of creases)for(let i=0;i<=24;i++){const u=i/24,q=[0,1].map(e=>(1-u)*(1-u)*c[0][e]+2*u*(1-u)*c[1][e]+u*u*c[2][e]),d=Math.hypot(x-q[0],y-q[1]);if(d<best[0])best=[d,u]}return best};
const dimples=[[352,958],[893,958]];
const V=[];for(let i=0;i<o.pos.length/3;i++)V.push({p:o.pos.slice(i*3,i*3+3),n:o.nor.slice(i*3,i*3+3),uv:o.uv.slice(i*2,i*2+2),J:o.J.slice(i*4,i*4+4),W:o.W.slice(i*4,i*4+4),m:o.mpos.slice(i*3,i*3+3),mn:o.mnor?o.mnor.slice(i*3,i*3+3):[0,0,0],side:0});
let F=[];for(let i=0;i<o.idx.length;i+=3)F.push([o.idx[i],o.idx[i+1],o.idx[i+2]]);
const inBox=p=>p[2]>.04&&Math.abs(X(p[0])-CX)<330&&Y(p[1])>860&&Y(p[1])<1250;
const mix=(a,b,f)=>{const A=V[a],B=V[b],l=(u,v)=>u.map((c,i)=>c+(v[i]-c)*f),near=f<.5?A:B,n=l(A.n,B.n),h=Math.hypot(...n)||1;V.push({p:l(A.p,B.p),n:n.map(c=>c/h),uv:l(A.uv,B.uv),J:[...near.J],W:[...near.W],m:l(A.m,B.m),mn:l(A.mn,B.mn),side:0});return V.length-1};
// 1: finer triangles around the mouth (no cracks: every triangle on a split edge is split too)
for(let it=0;it<7;it++){const mid=new Map(),key=(a,b)=>a<b?a+'_'+b:b+'_'+a;
 for(const f of F)for(let e=0;e<3;e++){const a=f[e],b=f[(e+1)%3],k=key(a,b);if(mid.has(k))continue;const P=V[a].p,Q=V[b].p,c=P.map((v,i)=>(v+Q[i])/2);if(inBox(c)&&Math.hypot(P[0]-Q[0],P[1]-Q[1],P[2]-Q[2])>(c[2]>.04&&((Math.abs(Y(c[1])-line(T(c[0])))<72&&Math.abs(T(c[0]))<1.08)||creaseDist(X(c[0]),Y(c[1]))[0]<34||dimples.some(q=>Math.hypot(X(c[0])-q[0],Y(c[1])-q[1])<30)||(Math.abs(X(c[0])-CX)<150&&Y(c[1])>1000&&Y(c[1])<1070)||(Math.abs(Y(c[1])-line(T(c[0])))<16&&Math.abs(T(c[0]))<1.12))?.0015:.0036))mid.set(k,mix(a,b,.5))}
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
 const lipT=Math.max(-1,Math.min(1,t)),Xl=CX+lipT*228,Xo=Xl+cornerX(Xl,lipT),fade=1-ss(1,1.45,Math.abs(t));
 dx=cornerX(Xl,lipT)*fade*Math.exp(-Math.pow(d/95,2));
 const ld=56*(1-Math.min(1,Math.abs(t))**2.2)+2;
 if(up){const a=Math.max(0,-d),w=1-ss(25,120,a),far=ss(0,90,a),lip=(refU(Xo)-line(lipT))*fade,soft=-30*Math.max(0,1-(t/1.35)**2);if(Math.abs(t)<1.45)dy=(lip*(1-far)+soft*far)*w;
  dz=.0006*Math.sin(Math.PI*Math.min(1,a/30))*Math.max(0,1-t*t)}
 else{const a=Math.max(0,d),w=1-ss(55,275,a),far=ss(0,130,a),lip=(refL(Xo)-line(lipT))*fade,jaw=100*Math.max(0,1-(t/1.4)**2);if(Math.abs(t)<1.45){dy=(lip*(1-far)+jaw*far)*w;dz=-.0012*Math.min(1,Math.max(0,dy)/100)}
  const chin=62*ss(30,170,a)*(1-ss(330,430,a))*Math.max(0,1-(t/1.35)**2);dy+=chin;dz-=.0009*Math.min(1,chin/62);
  // rounded lower lip: volume forward, fullest in the middle of the lip
  dz+=.0052*Math.pow(Math.sin(Math.PI*Math.min(1,a/(ld*1.2))),.8)*Math.max(0,1-t*t)}
 // cheek lift: up and forward, kept clear of the eyes
 for(const s of [-1,1]){const w=Math.exp(-Math.pow((Xp-(CX+s*212))/108,2)-Math.pow((Yp-845)/90,2))*ss(690,765,Yp);dy-=24*w;dx+=s*6*w;dz+=.0058*w}
 // soft crease just outside each corner, with a little fullness beyond it
 {const [c,u]=creaseDist(Xp,Yp),e=Math.sin(Math.PI*(.08+.84*u)),outer=Math.abs(Xp+dx-623)>248?1:0;dz+=(-.0015*Math.exp(-Math.pow(c/9,2))+.0015*outer*Math.exp(-Math.pow((c-19)/14,2)))*e}
 for(const q of dimples)dz-=.0021*Math.exp(-Math.pow(Math.hypot(Xp-q[0],(Yp-q[1])*.8)/11,2));
 return[dx/K,-dy/K,dz]});
// 4: shading for the open shape
const normals=pos=>{const acc=new Map(),key=i=>V[i].p.map(c=>Math.round(c*2e5)).join()+':'+V[i].side;
 for(const f of F){const [a,b,c]=f.map(pos),u=b.map((q,i)=>q-a[i]),w=c.map((q,i)=>q-a[i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];for(const i of f){const k=key(i),s=acc.get(k)||[0,0,0];acc.set(k,s.map((q,e)=>q+n[e]))}}
 return i=>{const s=acc.get(key(i))||[0,0,1],h=Math.hypot(...s)||1;return s.map(q=>q/h)}};
const n0=normals(i=>V[i].p),n1=normals(i=>V[i].p.map((c,e)=>c+move[i][e]));
const wk=i=>V[i].p.map(c=>Math.round(c*2e5)).join()+':'+V[i].side,nb=new Map();for(const f of F)for(let e=0;e<3;e++){const a=wk(f[e]),b=wk(f[(e+1)%3]);if(!nb.has(a))nb.set(a,new Set());if(!nb.has(b))nb.set(b,new Set());nb.get(a).add(b);nb.get(b).add(a)}
const smooth=(val,weight,iters)=>{const m=new Map(),w=new Map();V.forEach((v,i)=>{const k=wk(i),g=m.get(k)||[0,0,0,0],q=val(i);m.set(k,[g[0]+q[0],g[1]+q[1],g[2]+q[2],g[3]+1]);w.set(k,weight(v))});
 let cur=new Map([...m].map(([k,g])=>[k,[g[0]/g[3],g[1]/g[3],g[2]/g[3]]]));for(let it=0;it<iters;it++){const nx=new Map(cur);for(const [k,c] of cur){const a=w.get(k),ns=nb.get(k);if(!a||!ns)continue;const s=[0,0,0];let n=0;for(const j of ns){const q=cur.get(j);if(q){s[0]+=q[0];s[1]+=q[1];s[2]+=q[2];n++}}if(n)nx.set(k,c.map((v,e)=>v+(s[e]/n-v)*.6*a))}cur=nx}return i=>cur.get(wk(i))};
const region=v=>{const Xp=X(v.p[0]),Yp=Y(v.p[1]);if(v.p[2]<.04)return 0;const nose=1-ss(.6,1,Math.hypot((Xp-CX)/150,(Yp-815)/110)),chin=1-ss(.6,1,Math.hypot((Xp-CX)/230,(Yp-1150)/105));const lips=1-ss(.6,1,Math.hypot((Xp-CX)/300,(Yp-1040)/200));return Math.max(nose,chin,lips)};
const soft=smooth(i=>V[i].n,region,6),delta=smooth(i=>n1(i).map((q,e)=>q-n0(i)[e]),v=>v.p[2]>.04?1:0,14);
V.forEach((v,i)=>{if(region(v)>0){const q=soft(i),h=Math.hypot(...q)||1;v.n=q.map(c=>c/h)}});
const L={pos:[],nor:[]};V.forEach((v,i)=>{const moved=Math.hypot(...move[i])>1e-6,a=n0(i),b=n1(i);L.pos.push(...move[i]);L.nor.push(...delta(i))});
// lips: their own soft coral shapes (the painted ones are removed from the texture), dimmer on the upper lip
const LIP_UP=[.8,.55,.78],LIP_LO=[.86,.57,.8];
const tint=V.flatMap(v=>{const t=T(v.p[0]),a=Math.abs(t),d=Y(v.p[1])-line(t),up=v.side?v.side<0:d<0;if(v.p[2]<.04||a>=1.08)return[1,1,1];
 const bow=up?1-.18*Math.exp(-Math.pow(t/.14,2))+.1*Math.exp(-Math.pow((a-.28)/.2,2)):1,depth=(up?33*(1-Math.min(1,a)**2.2)*bow:44*(1-Math.min(1,a)**2.4))+2,k=(1-ss(depth-7,depth+6,Math.abs(d)))*(1-ss(.86,1.04,a)),base=up?LIP_UP:LIP_LO,seam=1-.4*(1-ss(1,6,Math.abs(d)))*(1-ss(.9,1.05,a));
 return base.map(c=>(1+(c-1)*k)*seam)});
// colour that only arrives with the laugh: soft corner shading, dimples, cheek blush, coral lower lip and its highlight
const vUp=spline([[378,942],[430,941],[500,937],[560,933],[602,930],[628,936],[655,930],[700,935],[760,939],[815,941],[868,942]]),vLo=spline([[378,942],[400,975],[430,1022],[470,1072],[520,1118],[575,1146],[640,1155],[700,1142],[750,1112],[797,1064],[835,1008],[855,972],[868,942]]);
L.col=V.flatMap((v,i)=>{const base=tint.slice(i*3,i*3+3);if(v.p[2]<.04)return[0,0,0];const Xp=X(v.p[0]+move[i][0]),Yp=Y(v.p[1]+move[i][1]);let m=[1,1,1];const blend=(c,w)=>{m=m.map((q,e)=>q*(1+(c[e]-1)*w))},g=(x,y,sx,sy)=>Math.exp(-Math.pow((Xp-x)/sx,2)-Math.pow((Yp-y)/sy,2));
 for(const [x,y] of [[382,944],[864,944]])blend([.74,.62,.6],g(x,y,24,17));
 for(const q of dimples)blend([.86,.79,.77],g(q[0],q[1],10,13));
 for(const s of [-1,1])blend([1.03,.9,.9],g(CX+s*225,838,90,70));
 // vermilion borders traced on the reference, each lip on its own
 const t=T(v.p[0]),d=Y(v.p[1])-line(t),low=v.side?v.side>0:d>=0;let final=m.slice();
 if(Math.abs(t)<1.08){const end=1-ss(.9,1.04,Math.abs(t));
  if(!low){const k=ss(-6,6,Yp-vUp(Xp))*end*(1-ss(95,130,-d));final=m.map((q,e)=>q*(1+([.74,.5,.72][e]-1)*k))}
  else{const k=(1-ss(-6,7,Yp-vLo(Xp)))*end*(1-ss(110,150,d));final=m.map((q,e)=>q*(1+([.84,.55,.78][e]-1)*k));const h=Math.exp(-Math.pow((Xp-650)/75,2)-Math.pow((Yp-1124)/13,2))*k;final=final.map((q,e)=>q*(1+[.22,.34,.42][e]*h))}}
 else final=m;
 return base.map((c,e)=>final[e]-c)});
// 5: inside of the mouth
const pts=slit.map(i=>V[i].p);const fit=(()=>{const A=[[0,0,0,0],[0,0,0,0],[0,0,0,0]];for(const [x,,z] of pts){const r=[1,x*40,(x*40)**2];for(let i=0;i<3;i++){for(let j=0;j<3;j++)A[i][j]+=r[i]*r[j];A[i][3]+=r[i]*z}}for(let c=0;c<3;c++)for(let r=0;r<3;r++)if(r!==c){const f=A[r][c]/A[c][c];for(let k=c;k<4;k++)A[r][k]-=f*A[c][k]}return A.map((r,i)=>r[3]/r[i])})();
const zl=x=>fit[0]+fit[1]*x*40+fit[2]*(x*40)**2;
const M={pos:[],nor:[],col:[],bone:[],mpos:[],mnor:[],idx:[]};
const lerp=(a,b,f)=>a.map((c,e)=>c+(b[e]-c)*f);
const cutSet=new Set([...edge.values()].flat()),use=new Map();for(const f of F)for(let e=0;e<3;e++){const a=f[e],b=f[(e+1)%3];if(!cutSet.has(a)||!cutSet.has(b))continue;const k=[wk(a),wk(b)].sort().join('|'),g=use.get(k)||[0,a,b];g[0]++;use.set(k,g)}
const bound=[...use.values()].filter(g=>g[0]===1),chain=side=>{const ids=new Map();for(const [,a,b] of bound)if(V[a].side===side||V[b].side===side)for(const i of [a,b])ids.set(wk(i),i);return[...ids.values()].sort((a,b)=>V[a].p[0]-V[b].p[0])};
const upper=chain(-1),lower=chain(1);if(wk(upper[0])!==wk(lower[0])||wk(upper.at(-1))!==wk(lower.at(-1)))throw new Error('lip edges do not meet at the corners');
console.log('lip edge verts',upper.length,lower.length,'corner T',T(V[upper[0]].p[0]),T(V[upper.at(-1)].p[0]));
const tv=i=>T(V[i].p[0]),at=(ch,t)=>{let j=0;while(j<ch.length-2&&t>tv(ch[j+1]))j++;const a=ch[j],b=ch[j+1],f=Math.min(1,Math.max(0,(t-tv(a))/((tv(b)-tv(a))||1)));return{rest:lerp(V[a].p,V[b].p,f),open:lerp(V[a].p.map((c,e)=>c+move[a][e]),V[b].p.map((c,e)=>c+move[b][e]),f)}};
const cols=[...new Set([...upper,...lower].map(i=>+tv(i).toFixed(5)))].sort((a,b)=>a-b),tL=cols[0],tR=cols.at(-1);
const rows=['fu',0,.004,.012,.03,.06,.1,.15,.21,.28,.35,.42,.49,.56,.62,.68,.73,.78,.83,.87,.91,.95,.98,.995,1,'fl'];
const C={pos:[],mpos:[],col:[],bone:[],idx:[]};
for(const t of cols){const U=at(upper,t),Lw=at(lower,t),span=t<0?-tL:tR,r=Math.min(1,Math.abs(t)/span),taper=Math.sqrt(Math.max(0,1-r**8));
 for(const row of rows){const v=row==='fu'?0:row==='fl'?1:row,open=lerp(U.open,Lw.open,v);let rest=lerp(U.rest,Lw.rest,v);
  if(v>0&&v<1){open[1]+=(12*(1-ss(.02,.2,v))-7*ss(.8,.98,v))/K*taper;open[2]-=.0105*taper*Math.min(1,v/.012,(1-v)/.02+.0)*(1-.35*ss(.72,.96,v));rest=[rest[0],rest[1],rest[2]-.009*taper]}
  if(row==='fu'||row==='fl'){open[1]+=(row==='fu'?4:-4)/K*taper;open[2]-=.0045;rest=[rest[0],rest[1],rest[2]-.006]}
  const Yp=Y(open[1]),yt=1056+66*t*t,mid=Math.exp(-Math.pow((X(open[0])-625)/17,2));
  let col=lerp([34,9,8],[70,21,18],ss(.18,.7,v));
  const tongue=ss(yt-7,yt+9,Yp)*(1-ss(.48,.78,Math.abs(t)));col=lerp(col,lerp(lerp([128,48,46],[178,94,92],ss(yt+4,1100,Yp)),[205,128,124],.6*Math.exp(-Math.pow((X(open[0])-648)/55,2)-Math.pow((Yp-1082)/13,2))).map(c=>c*(1-.07*mid)),tongue);
  col=col.map(c=>c*(1-.3*(1-ss(.004,.3,v)))*(1-.5*ss(.45,1,r)));
  col=lerp(col,[104,42,32],ss(.74,1,r));col=lerp(col,[112,44,38],1-ss(0,.012,v));col=lerp(col,[150,68,60],ss(.975,1,v)*(1-.4*ss(.6,1,r)));
  C.pos.push(...rest);C.mpos.push(...open.map((c,e)=>c-rest[e]));C.col.push(...col.map(c=>Math.pow(c/255,2.2)));C.bone.push(head)}}
for(let i=0;i<cols.length-1;i++)for(let j=0;j<rows.length-1;j++){const a=i*rows.length+j,b=a+rows.length;C.idx.push(a,b,a+1,a+1,b,b+1)}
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
 const col=(s,v,back)=>{const t=tc+s*half,occ=(.62+.38*ss(.02,.36,v))*(1-.62*ss(.42,.86,Math.abs(t)))*(1-.02*ss(.75,1,Math.abs(s)))*(1-.03*Math.sin(k*2.1))*(back?.55:1),tip=ss(.72,1,v);
  return[(231-5*tip)*occ,(214-2*tip)*occ,(184+7*tip)*occ]};
 const add=(s,v,back)=>{const open=point(s,v,back),r=[open[0],open[1],open[2]-.002];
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
 // soften the seams: turn the side normals back toward the front
 for(let j=0;j<=NV;j++)for(let i=0;i<=NS;i++){const s=Math.sin((i/NS*2-1)*Math.PI/2),q=F0[j*(NS+1)+i]*3;M.nor[q]*=1-.75*ss(.45,1,Math.abs(s));const h=Math.hypot(M.nor[q],M.nor[q+1],M.nor[q+2])||1;for(let e=0;e<3;e++)M.nor[q+e]/=h}
 M.idx.push(...tri);
 teeth.push({tc,half,front:F0.map(op),back:B.map(op),tri:tri.map(i=>i-base),edge:[...Array(NS+1)].map((_,i)=>op(at(F0,i,NV))),fn:F0.map(i=>M.nor[i*3+2])})}}
fs.writeFileSync('teeth.json',JSON.stringify({NS,NV,teeth}));
Object.assign(o,{pos:V.flatMap(v=>v.p),nor:V.flatMap(v=>v.n),uv:V.flatMap(v=>v.uv),J:V.flatMap(v=>v.J),W:V.flatMap(v=>v.W),mpos:V.flatMap(v=>v.m),mnor:V.flatMap(v=>v.mn),idx:F.flat(),tint,laugh:L,mouth:M,cavity:C});
fs.writeFileSync('bake-new.json',JSON.stringify(o));console.log('verts',V.length,'tris',F.length);
