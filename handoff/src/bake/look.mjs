// Likeness pass on top of the mouth bake: eyebrows, side locks, lip colour, skin tone, nose. Writes bake-look.json, base.png and normal.png.
import fs from 'fs';import sharp from 'sharp';import {NodeIO} from '@gltf-transform/core';
const o=JSON.parse(fs.readFileSync('bake-new.json')),K=6859,CX=628.5,CY=594,head=o.bones.findIndex(b=>/Head$/.test(b.name));
const X=x=>CX+x*K,Y=y=>CY+(.8417-y)*K,mx=p=>(p-CX)/K,my=p=>.8417-(p-CY)/K,ss=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)},lerp=(a,b,f)=>a+(b-a)*f;
const spline=P=>{const n=P.length,h=[],d=[],m=[];for(let i=0;i<n-1;i++){h[i]=P[i+1][0]-P[i][0];d[i]=(P[i+1][1]-P[i][1])/h[i]}m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2/(1/d[i-1]+1/d[i]);
 return x=>{if(x<=P[0][0])return P[0][1];if(x>=P[n-1][0])return P[n-1][1];let i=0;while(x>P[i+1][0])i++;const u=(x-P[i][0])/h[i],u2=u*u,u3=u2*u;return P[i][1]*(2*u3-3*u2+1)+h[i]*m[i]*(u3-2*u2+u)+P[i+1][1]*(-2*u3+3*u2)+h[i]*m[i+1]*(u3-u2)}};
const N=o.pos.length/3,P=i=>[o.pos[i*3],o.pos[i*3+1],o.pos[i*3+2]],F=[];for(let i=0;i<o.idx.length;i+=3)F.push([o.idx[i],o.idx[i+1],o.idx[i+2]]);
const key=i=>P(i).map(c=>Math.round(c*2e5)).join(),wid=[],ids=new Map();for(let i=0;i<N;i++){const k=key(i)+':'+Math.round(o.laugh.pos[i*3+1]*1e5);if(!ids.has(k))ids.set(k,ids.size);wid.push(ids.get(k))}
const W=ids.size,nb=[...Array(W)].map(()=>new Set()),wp=new Array(W);for(let i=0;i<N;i++)wp[wid[i]]=P(i);for(const f of F)for(let e=0;e<3;e++){const a=wid[f[e]],b=wid[f[(e+1)%3]];nb[a].add(b);nb[b].add(a)}
// textures of the character
const glb=await new NodeIO().read('new.glb'),tex=Object.fromEntries(glb.getRoot().listTextures().map(t=>[t.getName().split('_').pop(),t.getImage()]));
const load=async k=>{const {data,info}=await sharp(tex[k]).ensureAlpha().raw().toBuffer({resolveWithObject:true});return{data,w:info.width,h:info.height}};
const base=await load('basecolor'),normal=await load('normal'),rm=await load('rm'),outR=Buffer.from(rm.data);
const at=(img,u,v)=>{const x=Math.min(img.w-1,Math.max(0,u*img.w|0)),y=Math.min(img.h-1,Math.max(0,v*img.h|0)),k=(y*img.w+x)*4;return[img.data[k],img.data[k+1],img.data[k+2]]};
const isSkin=([r,g,b])=>r>95&&r-g>22&&g>=b-4&&r-b>38;
// ---- where the old painted brows, lips and forehead strands are
const both=(x,f)=>f(x<CX?x:2*CX-x);
const oldBrow=(x,y)=>both(x,x=>{const top=spline([[165,425],[250,345],[330,292],[420,262],[522,300]])(x),bot=spline([[165,465],[250,420],[330,392],[430,400],[522,418]])(x);return ss(150,175,x)*(1-ss(540,562,x))*ss(top-16,top,y)*(1-ss(bot,bot+18,y))});
const line=x=>{const t=(x-CX)/228;return 1005-45*t*t-15*t**4};
const oldLip=(x,y)=>{const t=(x-CX)/228,a=Math.abs(t);if(a>1.15)return 0;const d=y-line(x),depth=d<0?42*(1-Math.min(1,a)**2.4)+8:62*(1-Math.min(1,a)**2.2)+8;return(1-ss(depth*.85,depth*1.2,Math.abs(d)))*(1-ss(1,1.15,a))};
const forehead=(x,y)=>(1-ss(.75,1,Math.hypot((x-CX)/225,(y-330)/165)));
// her left-of-picture fringe was a carved strand that sank into the forehead: below this hairline is plain skin, above it plain hair
const hair=spline([[235,372],[300,305],[380,245],[460,197],[540,158],[620,112],[700,70]]);
const fringe=(x,y)=>x<235||x>700||y>430?0:ss(hair(x)-5,hair(x)+5,y)*(1-ss(640,700,x));
const hairline=spline([[255,345],[300,302],[380,262],[470,224],[560,190],[640,154],[700,126],[745,100],[772,88],[800,108],[860,160],[930,225],[1000,300],[1050,385]]);
// colour map fitted to the reference (broad warmth and soft shading only, no detail); written by tonefit.py
const TM=fs.existsSync('tonemap.json')?JSON.parse(fs.readFileSync('tonemap.json')):null;
const toneAt=(x,y)=>{if(!TM)return[1,1,1];const u=Math.min(TM.nx-1.001,Math.max(0,(x-TM.x0)/TM.step)),v=Math.min(TM.ny-1.001,Math.max(0,(y-TM.y0)/TM.step)),i=u|0,j=v|0,a=u-i,b=v-j,g=(p,q)=>TM.m[q*TM.nx+p];return[0,1,2].map(e=>lerp(lerp(g(i,j)[e],g(i+1,j)[e],a),lerp(g(i,j+1)[e],g(i+1,j+1)[e],a),b))};
// old painted eye white showed beside the inner eye corners
const corner=(x,y)=>both(x,x=>1-ss(.75,1,Math.hypot((x-508)/34,(y-642)/46)));
// where the picture shows plain skin, as a front-view outline
const OUTLINE=[[235,372],[300,305],[380,245],[460,197],[540,158],[620,112],[690,100],[750,72],[800,112],[880,175],[1000,290],[1070,400],[1105,520],[1125,640],[1130,780],[1120,900],[1060,1080],[900,1200],[740,1285],[520,1285],[360,1200],[200,1080],[140,900],[125,780],[128,640],[150,540],[195,440]];
const inFace=(x,y)=>{let c=false;for(let i=0,j=OUTLINE.length-1;i<OUTLINE.length;j=i++){const [a,b]=OUTLINE[i],[d,e]=OUTLINE[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
const inEar=(x,y)=>Math.abs(x-CX)>455&&Math.abs(x-CX)<640&&y>560&&y<920;
const maskAt=p=>{if(p[2]<.02)return 0;const x=X(p[0]),y=Y(p[1]),f=fringe(x,y);return p[2]<.035?Math.max(f,corner(x,y)):Math.max(oldBrow(x,y),oldLip(x,y),forehead(x,y),f,corner(x,y))};
// ---- skin colour under those features, filled in from the surrounding skin across the surface
const col=new Array(W).fill(null),cnt=new Array(W).fill(0),mask=new Array(W).fill(0);
for(let i=0;i<N;i++){const k=wid[i];mask[k]=Math.max(mask[k],maskAt(P(i)));const c=at(base,o.uv[i*2],o.uv[i*2+1]);if(isSkin(c)){col[k]||=[0,0,0];col[k]=col[k].map((v,e)=>v+c[e]);cnt[k]++}}
const fill=col.map((c,k)=>c&&mask[k]<.02?c.map(v=>v/cnt[k]):null),fixed=fill.map(v=>!!v),free=[];for(let k=0;k<W;k++)if(!fixed[k]&&mask[k]>0)free.push(k);
for(let it=0;it<600;it++)for(const k of free){const s=[0,0,0];let n=0;for(const j of nb[k])if(fill[j]){for(let e=0;e<3;e++)s[e]+=fill[j][e];n++}if(n)fill[k]=s.map(v=>v/n)}
// ---- skin tone: smooth correction fitted to skin samples of the reference (see fit.py)
const FIT=fs.existsSync('fit.json')?JSON.parse(fs.readFileSync('fit.json')):null;
const basis=(x,y)=>{const u=(x-CX)/450,v=(y-750)/500,g=(cx,cy,r)=>Math.exp(-(((x-cx)/r)**2)-(((y-cy)/r)**2));return[1,u,v,u*u,v*v,u*v,g(380,830,130)+g(877,830,130),g(628,1215,110),g(628,330,180)]};
const ratio=(x,y)=>{if(!FIT)return[1,1,1];const b=basis(Math.min(1000,Math.max(255,x)),Math.min(1230,Math.max(280,y)));return FIT.map(c=>Math.min(1.35,Math.max(.72,c.reduce((s,w,j)=>s+w*b[j],0))))};
const mean=FIT?ratio(628,700):[1,1,1];
// ---- one smooth skin colour over the head: patches even out, the broad warmth of the cheeks stays
let tone;
{const dom=wp.map(p=>p[1]>.70&&((inFace(X(p[0]),Y(p[1]))&&p[2]>0)||inEar(X(p[0]),Y(p[1])))),sum=new Array(W).fill(null),num=new Array(W).fill(0);
 for(let i=0;i<N;i++){const k=wid[i],c=at(base,o.uv[i*2],o.uv[i*2+1]);if(isSkin(c)&&mask[k]<.02){sum[k]||=[0,0,0];sum[k]=sum[k].map((v,e)=>v+c[e]);num[k]++}}
 tone=sum.map((c,k)=>c?c.map(v=>v/num[k]):fill[k]);
 for(let it=0;it<500;it++)tone=tone.map((c,k)=>{if(!dom[k])return c;const a=c?[...c]:[0,0,0];let n=c?1:0;for(const j of nb[k])if(dom[j]&&tone[j]){for(let e=0;e<3;e++)a[e]+=tone[j][e];n++}return n?a.map(v=>v/n):c})}
const outB=Buffer.from(base.data),outN=Buffer.from(normal.data),done=new Uint8Array(base.w*base.h);
for(const pass of [0])for(const f of F){const uv=f.map(i=>[o.uv[i*2]*base.w,o.uv[i*2+1]*base.h]),[a,b,c]=uv,den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(den)<1e-9)continue;
 const x0=Math.floor(Math.min(a[0],b[0],c[0]))-1,x1=Math.ceil(Math.max(a[0],b[0],c[0]))+1,y0=Math.floor(Math.min(a[1],b[1],c[1]))-1,y1=Math.ceil(Math.max(a[1],b[1],c[1]))+1;if(x1-x0>300||y1-y0>300)continue;
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){if(x<0||y<0||x>=base.w||y>=base.h)continue;const i=y*base.w+x;if(done[i])continue;const px=x+.5,py=y+.5,l0=((b[1]-c[1])*(px-c[0])+(c[0]-b[0])*(py-c[1]))/den,l1=((c[1]-a[1])*(px-c[0])+(a[0]-c[0])*(py-c[1]))/den,l=[l0,l1,1-l0-l1];if(pass<0){const E=[[b,c],[c,a],[a,b]];if(l.some((w,j)=>w*Math.abs(den)/(Math.hypot(E[j][0][0]-E[j][1][0],E[j][0][1]-E[j][1][1])||1)<pass))continue}else if(Math.min(...l)<-pass-1e-6)continue;done[i]=1;
  const p=[0,1,2].map(e=>l.reduce((s,w,j)=>s+w*o.pos[f[j]*3+e],0)),m=maskAt(p);if(Y(p[1])<20)continue;// the hat keeps its own paint
  let rgb=[base.data[i*4],base.data[i*4+1],base.data[i*4+2]],skin=isSkin(rgb);
  if(m>0){const fc=[0,1,2].map(e=>{let s=0,t=0;for(let j=0;j<3;j++){const q=fill[wid[f[j]]];if(q){s+=q[e]*Math.max(0,l[j]);t+=Math.max(0,l[j])}}return t?s/t:rgb[e]});rgb=rgb.map((v,e)=>lerp(v,fc[e],m));skin=skin||m>.5;
   for(let e=0;e<3;e++)outN[i*4+e]=lerp(normal.data[i*4+e],[128,128,255][e],m)}
  const hx=X(p[0]),hy=Y(p[1]),band=p[2]>.02&&hx>250&&hx<660&&hy<400?ss(hair(hx)-85,hair(hx)-60,hy)*(1-ss(hair(hx)-5,hair(hx)+5,hy)):0;
  if(band>0){const t=1+.18*Math.sin(hx*.11+hy*.17);rgb=rgb.map((v,e)=>lerp(v,[44,28,21][e]*t,band));skin=false;for(let e=0;e<3;e++)outN[i*4+e]=lerp(outN[i*4+e],[128,128,255][e],band)}
  const head2=p[1]>.70,ax=X(p[0]),ay=Y(p[1]),smoothTone=()=>{let a=[0,0,0],t=0;for(let j=0;j<3;j++){const q=tone[wid[f[j]]];if(q){const w=Math.max(1e-4,l[j]);for(let e=0;e<3;e++)a[e]+=q[e]*w;t+=w}}return t?a.map(v=>v/t):null};
  const lum0=.3*rgb[0]+.59*rgb[1]+.11*rgb[2];
  const face=head2&&p[2]>0&&inFace(ax,ay),out=head2&&!face,sideHair=out&&p[2]>.031&&ay>250&&ay<880&&Math.abs(ax-CX)>395&&(ay>420||lum0<170),pearl=lum0>140&&Math.hypot(Math.abs(ax-CX)-567,ay-828)<22,ear=out&&!sideHair&&!pearl&&inEar(ax,ay)&&(skin||lum0>120);
  if(sideHair){const t=1+.16*Math.sin(ax*.13+ay*.05);rgb=[44*t,28*t,21*t];skin=false}
  else if(head2&&!pearl&&(face||ear||skin)){const c=smoothTone();if(c){rgb=c;skin=true;const flat=ss(1,1.35,Math.hypot((ax-CX)/340,(ay-950)/300));for(let e=0;e<3;e++)outN[i*4+e]=lerp(outN[i*4+e],[128,128,255][e],flat);const q=(((y+.5)/base.h*rm.h)|0)*rm.w+(((x+.5)/base.w*rm.w)|0);outR[q*4+1]=168;outR[q*4+2]=0}}
  let isHair=false;if(skin){const tm=toneAt(X(p[0]),Y(p[1])),tw=ss(-.005,.025,p[2])*(1-.8*ss(1100,1190,Y(p[1]))),r=(p[2]>.03&&p[1]>.72?ratio(X(p[0]),Y(p[1])):mean).map((v,e)=>v*lerp(1,tm[e],tw));rgb=rgb.map((v,e)=>v*r[e])}
  else if(p[1]>.74){const lum=.3*rgb[0]+.59*rgb[1]+.11*rgb[2];if(lum<105){const h=[lum*1.3,lum*.85,lum*.6];rgb=rgb.map((v,e)=>lerp(v,h[e],.85)*.88);isHair=true}}
  const over=p[2]>.015&&p[1]>.72&&hx>255&&hx<1050&&hy>20&&hy<480?1-ss(hairline(hx)-6,hairline(hx)+7,hy):0;
  if(over>0&&(skin||lum0<110)){const t=1+.18*Math.sin(hx*.09+hy*(hx<772?.17:-.17));rgb=rgb.map((v,e)=>lerp(v,[44,28,21][e]*t,over));for(let e=0;e<3;e++)outN[i*4+e]=lerp(outN[i*4+e],[128,128,255][e],over);if(over>.5)isHair=true}
  if(isHair){const q=(((y+.5)/base.h*rm.h)|0)*rm.w+(((x+.5)/base.w*rm.w)|0);outR[q*4+1]=Math.max(outR[q*4+1],215)}
  for(let e=0;e<3;e++)outB[i*4+e]=Math.min(255,Math.max(0,Math.round(rgb[e])))}}
for(const f of F){const pts=f.map(i=>P(i));if(!pts.every(p=>p[2]>.02&&inFace(X(p[0]),Y(p[1]))&&Y(p[1])<470))continue;const q=f.map(i=>tone[wid[i]]);if(q.some(v=>!v))continue;
 const uv=f.map(i=>[o.uv[i*2]*base.w,o.uv[i*2+1]*base.h]),xs=uv.map(a=>a[0]),ys=uv.map(a=>a[1]);if(Math.max(...xs)-Math.min(...xs)>300||Math.max(...ys)-Math.min(...ys)>300)continue;
 const r=pts.map(p=>{const tm=toneAt(X(p[0]),Y(p[1]));return ratio(X(p[0]),Y(p[1])).map((v,e)=>v*lerp(1,tm[e],1-.8*ss(1100,1190,Y(p[1]))))}),cv=q.map((c,j)=>c.map((v,e)=>v*r[j][e])),mix=w=>[0,1,2].map(e=>cv[0][e]*w[0]+cv[1][e]*w[1]+cv[2][e]*w[2]);
 const hz=pts.map(p=>Y(p[1])<hairline(X(p[0]))+10);if(hz.some(v=>v))continue;
 for(let y=Math.floor(Math.min(...ys))-1;y<=Math.max(...ys)+1;y++)for(let x=Math.floor(Math.min(...xs))-1;x<=Math.max(...xs)+1;x++){if(x<0||y<0||x>=base.w||y>=base.h)continue;const [a,b,c]=uv,den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);let inside=true,bw=[1/3,1/3,1/3];
  if(Math.abs(den)>1e-6){const px=x+.5,py=y+.5,l0=((b[1]-c[1])*(px-c[0])+(c[0]-b[0])*(py-c[1]))/den,l1=((c[1]-a[1])*(px-c[0])+(a[0]-c[0])*(py-c[1]))/den;inside=Math.min(l0,l1,1-l0-l1)>-.02;bw=[l0,l1,1-l0-l1]}
  if(inside){const col=mix(bw);done[y*base.w+x]=1;for(let e=0;e<3;e++)outB[(y*base.w+x)*4+e]=Math.min(255,Math.max(0,Math.round(col[e])))}}}
{let cov=Uint8Array.from(done);for(let it=0;it<10;it++){const next=Uint8Array.from(cov);for(let y=0;y<base.h;y++)for(let x=0;x<base.w;x++){const i=y*base.w+x;if(cov[i])continue;let n=0;const a=[0,0,0],b=[0,0,0];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const u=x+dx,v=y+dy;if(u<0||v<0||u>=base.w||v>=base.h||!cov[v*base.w+u])continue;const j=(v*base.w+u)*4;for(let e=0;e<3;e++){a[e]+=outB[j+e];b[e]+=outN[j+e]}n++}
   if(n){for(let e=0;e<3;e++){outB[i*4+e]=a[e]/n;outN[i*4+e]=b[e]/n}next[i]=1}}cov=next}}
await sharp(outB,{raw:{width:base.w,height:base.h,channels:4}}).removeAlpha().png().toFile('base.png');
await sharp(outR,{raw:{width:rm.w,height:rm.h,channels:4}}).removeAlpha().png().toFile('rm.png');
await sharp(outN,{raw:{width:normal.w,height:normal.h,channels:4}}).removeAlpha().png().toFile('normal.png');
// ---- geometry: flatten the carved brow grooves, calm the lid edge above the eyes, soften the nose
const smooth=(weight,iters,onlyZ)=>{const w=wp.map(weight);for(let it=0;it<iters;it++){const nx=wp.map((p,k)=>{if(!w[k])return p;const s=[0,0,0];for(const j of nb[k])for(let e=0;e<3;e++)s[e]+=wp[j][e];const n=nb[k].size;return p.map((v,e)=>onlyZ&&e<2?v:v+(s[e]/n-v)*.6*w[k])});for(let k=0;k<W;k++)wp[k]=nx[k]}return w};
const front=p=>p[2]>.035,browW=smooth(p=>front(p)?Math.max(oldBrow(X(p[0]),Y(p[1])),forehead(X(p[0]),Y(p[1]))*(Y(p[1])<420?.7:0)):0,40,true);
const fringeW=smooth(p=>p[2]>.02?ss(0,1,fringe(X(p[0]),Y(p[1])-6)):0,90,true);
const noseW=smooth(p=>front(p)?.7*(1-ss(.55,1,Math.hypot((X(p[0])-CX)/140,(Y(p[1])-815)/105))):0,5,false);
const pitW=smooth(p=>front(p)?Math.exp(-Math.pow((X(p[0])-736)/34,2)-Math.pow((Y(p[1])-362)/48,2)):0,60,false);
// unfold the buried strand tip above one brow and iron out the crack beside the other
const blob=(p,cx,cy,rx,ry)=>p[2]>.02?1-ss(.7,1,Math.hypot((X(p[0])-cx)/rx,(Y(p[1])-cy)/ry)):0;
const foldW=smooth(p=>Math.max(blob(p,430,250,140,48),blob(p,722,385,48,62)),400,false);
const touched=k=>foldW[k]>0||fringeW[k]>.05||browW[k]>0||noseW[k]>0||pitW[k]>.05;
const fn=new Array(W).fill(0).map(()=>[0,0,0]);for(const f of F){const [a,b,c]=f.map(i=>wp[wid[i]]),u=b.map((q,i)=>q-a[i]),v=c.map((q,i)=>q-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const i of f)for(let e=0;e<3;e++)fn[wid[i]][e]+=n[e]}
for(let i=0;i<N;i++){const k=wid[i];if(!touched(k))continue;const t=Math.min(1,(foldW[k]+fringeW[k]+browW[k]+noseW[k]+pitW[k]*2)*1.5),h=Math.hypot(...fn[k])||1,n=[0,1,2].map(e=>lerp(o.nor[i*3+e],fn[k][e]/h,t)),l=Math.hypot(...n)||1;for(let e=0;e<3;e++){o.pos[i*3+e]=wp[k][e];o.nor[i*3+e]=n[e]/l}}
// ---- one smooth surface: the forehead had small folds that shaded as streaks
{const head3=p=>p[1]>.70&&p[2]>0,eye=(x,y)=>both(x,x=>Math.hypot((x-362)/185,(y-592)/148)),face=wp.map(p=>head3(p)&&inFace(X(p[0]),Y(p[1])));
 const run=(w,iters)=>{let q=wp.map(p=>[...p]);for(let it=0;it<iters;it++)q=q.map((p,k)=>{if(!w[k])return p;const a=[0,0,0];for(const j of nb[k])for(let e=0;e<3;e++)a[e]+=q[j][e];return p.map((v,e)=>v+(a[e]/nb[k].size-v)*.6*w[k])});return q};
 // folds: move the surface itself above the eyes
 const move=wp.map((p,k)=>{if(!face[k])return 0;const x=X(p[0]),y=Y(p[1]);return(1-ss(520,600,y))*ss(1.2,1.45,eye(x,y))});
 const moved=run(move,250);for(let k=0;k<W;k++)wp[k]=moved[k];
 // shading: normals taken from a much smoother copy of the face; the nose keeps more of its own shape, the mouth all of it
 const soft=wp.map((p,k)=>{if(!face[k])return 0;const x=X(p[0]),y=Y(p[1]);return ss(1,1.35,Math.hypot((x-CX)/340,(y-950)/300))}),proxy=run(soft,90);
 const vn=q=>{const n=new Array(W).fill(0).map(()=>[0,0,0]);for(const f of F){const [a,b,c]=f.map(i=>q[wid[i]]),u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]),m=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const i of f)for(let e=0;e<3;e++)n[wid[i]][e]+=m[e]}return n.map(a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)})};
 const pn=vn(proxy);let nn=pn;for(let it=0;it<12;it++)nn=nn.map((v,k)=>{if(!soft[k])return v;const a=[...v];for(const j of nb[k])for(let e=0;e<3;e++)a[e]+=pn[j][e];const l=Math.hypot(...a)||1;return a.map(c=>c/l)});
 for(let i=0;i<N;i++){const k=wid[i];if(!soft[k])continue;const x=X(wp[k][0]),y=Y(wp[k][1]),nose=1-ss(.7,1.1,Math.hypot((x-CX)/140,(y-815)/105)),t=soft[k]*(1-nose),n=[0,1,2].map(e=>lerp(o.nor[i*3+e],nn[k][e],t)),l=Math.hypot(...n)||1;for(let e=0;e<3;e++){o.pos[i*3+e]=wp[k][e];o.nor[i*3+e]=n[e]/l}}
 // the eyelid patches start from the same normals
 for(const ey of o.eyes)for(const r of ey.rim){let best=-1,d=1e9;for(let k=0;k<W;k++){const q=(wp[k][0]-r[0])**2+(wp[k][1]-r[1])**2+(wp[k][2]-r[2])**2;if(q<d&&soft[k]){d=q;best=k}}if(d<4e-6)for(let e=0;e<3;e++)r[3+e]=nn[best][e]}}
// ---- forehead: lay it on one smooth curved surface, so folded scraps cannot show as lines
{const B=(x,y)=>{const u=(x-CX)/400,v=(y-350)/250,r=[];for(let i=0;i<=4;i++)for(let j=0;i+j<=4;j++)r.push(u**i*v**j);return r};
 const data=[];for(let k=0;k<W;k++){const p=wp[k],x=X(p[0]),y=Y(p[1]);if(p[2]>.03&&y>110&&y<500&&inFace(x,y)&&!(Math.abs(Math.abs(x-CX)-265)<190&&y>440))data.push([B(x,y),p[2],1])}
 let c;for(let it=0;it<8;it++){const n=data[0][0].length,A=[...Array(n)].map(()=>new Array(n+1).fill(0));for(const [b,z,w] of data)for(let i=0;i<n;i++){for(let j=0;j<n;j++)A[i][j]+=w*b[i]*b[j];A[i][n]+=w*b[i]*z}for(let i=0;i<n;i++)A[i][i]+=1e-4;
  for(let i=0;i<n;i++)for(let r=i+1;r<n;r++){const f=A[r][i]/A[i][i];for(let j=i;j<=n;j++)A[r][j]-=f*A[i][j]}c=new Array(n);for(let i=n-1;i>=0;i--){let v=A[i][n];for(let j=i+1;j<n;j++)v-=A[i][j]*c[j];c[i]=v/A[i][i]}
  for(const d of data){const e=d[1]-d[0].reduce((a,b,i)=>a+b*c[i],0);d[2]=1/(1+(e/.0015)**2)}}
 const fit=(x,y)=>B(x,y).reduce((a,b,i)=>a+b*c[i],0);let moved=0;
 for(let i=0;i<N;i++){const k=wid[i],p=wp[k],x=X(p[0]),y=Y(p[1]);if(p[2]<.02||!inFace(x,y))continue;const w=(1-ss(390,470,y))*ss(1.25,1.5,both(x,x=>Math.hypot((x-362)/185,(y-592)/148)));if(w<=0)continue;moved++;
  const z=lerp(p[2],fit(x,y),w),dx=(fit(x+4,y)-fit(x-4,y))/(8/K),dy=-(fit(x,y+4)-fit(x,y-4))/(8/K),l=Math.hypot(dx,dy,1),n=[-dx/l,-dy/l,1/l];
  o.pos[i*3+2]=z;const m=[0,1,2].map(e=>lerp(o.nor[i*3+e],n[e],w)),ml=Math.hypot(...m)||1;for(let e=0;e<3;e++)o.nor[i*3+e]=m[e]/ml}
 console.log('forehead verts laid flat',moved)}
// depth of the skin under a front-view point
const zAt=(x,y)=>{let best=-1;const qx=mx(x),qy=my(y);for(const f of F){const [a,b,c]=f.map(P);if(a[2]<.02||Math.abs(a[0]-qx)>.02||Math.abs(a[1]-qy)>.02)continue;const d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(d)<1e-12)continue;const l0=((b[1]-c[1])*(qx-c[0])+(c[0]-b[0])*(qy-c[1]))/d,l1=((c[1]-a[1])*(qx-c[0])+(a[0]-c[0])*(qy-c[1]))/d,l2=1-l0-l1;if(l0>=-1e-6&&l1>=-1e-6&&l2>=-1e-6)best=Math.max(best,l0*a[2]+l1*b[2]+l2*c[2])}return best};
const mesh=()=>({pos:[],nor:[],col:[],bone:[],idx:[]}),srgb=c=>c.map(v=>Math.pow(Math.max(0,v)/255,2.2));
let seed=5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
// ---- eyebrows: soft raised shapes lying on the forehead, traced from the reference, with fine strands
const brows=mesh(),bTop=spline([[188,424],[213,374],[253,330],[303,298],[355,283],[405,279],[455,282],[487,292],[505,312]]),bBot=spline([[188,426],[222,393],[265,365],[320,346],[400,339],[450,343],[497,348],[505,336]]);
const vert=(m,x,y,lift,c,n=[0,0,1])=>{m.pos.push(mx(x),my(y),zAt(x,y)+lift);m.nor.push(...n);m.col.push(...srgb(c));m.bone.push(head);return m.bone.length-1};
for(const s of [1,-1]){const S=x=>s>0?x:2*CX-x,NU=56,NV=10,start=brows.bone.length;
 for(let i=0;i<=NU;i++){const x=lerp(188,505,i/NU),t=bTop(x),b=Math.max(t+1,bBot(x));for(let j=0;j<=NV;j++){const v=j/NV,edge=Math.sin(Math.PI*v),end=ss(465,505,x),soft=Math.max(1-ss(0,.38,Math.min(v,1-v)),end*.5);
   const streak=.5+.5*Math.sin((x*.23+v*5)*1.7)*Math.sin(x*.11+v*9),c=[40+11*streak*(1-soft),27+8*streak*(1-soft),22+6*streak],skin=[150,92,62],warm=s>0?1:.72;
   vert(brows,S(x),lerp(t,b,v),.0013+.0012*Math.pow(edge,.6),c.map((q,e)=>lerp(q*warm,skin[e],soft*.5)),[0,(.5-v)*1.1,1])}}
 for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const a=start+i*(NV+1)+j,b=a+NV+1;brows.idx.push(a,b,a+1,a+1,b,b+1)}
 for(let h=0;h<90;h++){const u=rnd(),x=lerp(200,500,u),t=bTop(x),b=bBot(x),y=lerp(t+2,b-2,rnd()),ang=x>440?lerp(1.25,.45,(505-x)/65):lerp(-.55,.3,(x-188)/252),len=10+rnd()*8,dx=-Math.cos(ang)*len,dy=-Math.sin(ang)*len*(x>440?1:.6),w=.9+.7*rnd(),shade=rnd();
  const c=[44+14*shade,26+8*shade,19+5*shade],nx=-dy/len,ny=dx/len,q=[[x+nx*w,y+ny*w],[x-nx*w,y-ny*w],[x+dx,y+dy]].map(([px,py])=>vert(brows,S(px),py,.00145,c));brows.idx.push(...q)}}
// ---- side locks: drop the blunt ones and grow tapered S-curved locks along the traced paths
const dark=f=>{const u=f.reduce((s,i)=>s+o.uv[i*2],0)/3,v=f.reduce((s,i)=>s+o.uv[i*2+1],0)/3,c=at(base,u,v);return !isSkin(c)&&.3*c[0]+.59*c[1]+.11*c[2]<165};
const gone=[],keepF=[];for(const f of F){const p=[0,1,2].map(e=>f.reduce((s,i)=>s+o.pos[i*3+e],0)/3),x=X(p[0]),y=Y(p[1]),side=Math.min(x,2*CX-x);
 // only the old blunt tips that hang free below the ear are removed; anything lying on the head stays
 const free=y>835&&y<1270&&side<(y<1000?175:260)&&p[2]>-.012&&(dark(f)||(y>950&&side<140));(p[1]>.70&&free?gone:keepF).push(f)}
// clear the torn scraps left beside the ears
{const par=[...Array(W)].map((_,i)=>i),fd=i=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i]}return i};for(const f of keepF){const r=f.map(i=>fd(wid[i]));par[r[1]]=r[0];par[fd(r[2])]=r[0]}
 const size=new Map();for(const f of keepF){const r=fd(wid[f[0]]);size.set(r,(size.get(r)||0)+1)}const before=keepF.length;for(let i=keepF.length-1;i>=0;i--)if(size.get(fd(wid[keepF[i][0]]))<250&&keepF[i].some(v=>Math.abs(o.pos[v*3])>.05))keepF.splice(i,1);console.log('scraps',before-keepF.length)}
o.idx=keepF.flat();console.log('removed lock tris',gone.length);
const paths=[[[100,450],[92,505],[86,575],[68,650],[46,734],[26,810],[20,887],[33,945],[60,990],[94,1035],[116,1080],[122,1126],[110,1170],[88,1210],[54,1238]],
 [[1150,450],[1150,520],[1169,632],[1189,708],[1208,785],[1226,861],[1225,927],[1207,983],[1176,1029],[1146,1075],[1128,1126],[1130,1167],[1148,1208],[1190,1240]]];
const depth=y=>y<560?.028:y<800?lerp(.028,.022,(y-560)/240):lerp(.022,.03,Math.min(1,(y-800)/300));
const locks=mesh(),catmull=(P,t)=>{const n=P.length-1,i=Math.min(n-1,Math.floor(t*n)),u=t*n-i,p=k=>P[Math.min(n,Math.max(0,k))];return[0,1].map(e=>{const a=p(i-1)[e],b=p(i)[e],c=p(i+1)[e],d=p(i+2)[e];return .5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u*u*u)})};
const strand=(P,width,off,tone,zoff,from=0)=>{const NS=70,R=8,start=locks.bone.length;for(let i=0;i<=NS;i++){const t=from+(1-from)*i/NS,c=catmull(P,t),d=catmull(P,Math.min(1,t+.01)),b=catmull(P,Math.max(0,t-.01)),tx=d[0]-b[0],ty=d[1]-b[1],l=Math.hypot(tx,ty)||1,nx=-ty/l,ny=tx/l;
  const w=width*Math.pow(1-i/NS,.75)*(.82+.18*Math.sin(t*17+off))*ss(0,.06,i/NS+.02)+.6,oo=off*Math.sin(Math.PI*Math.min(1,(i/NS)*1.1));
  for(let r=0;r<R;r++){const a=r/R*2*Math.PI,ca=Math.cos(a),sa=Math.sin(a),px=c[0]+nx*(ca*w/2+oo),py=c[1]+ny*(ca*w/2+oo),streak=.5+.5*Math.sin(a*3+t*9+off);
   locks.pos.push(mx(px),my(py),depth(c[1])+zoff+sa*w*.62/K);const nn=[nx*ca,-ny*ca,sa*1.4],h=Math.hypot(...nn);locks.nor.push(...nn.map(v=>v/h));locks.col.push(...srgb([(42+26*streak)*tone,(22+13*streak)*tone,(13+7*streak)*tone]));locks.bone.push(head)}}
 for(let i=0;i<NS;i++)for(let r=0;r<R;r++){const a=start+i*R+r,b=start+i*R+(r+1)%R;locks.idx.push(a,b,a+R,b,b+R,a+R)}};
// fuller hair down both sides, in front of the ears
for(const P of [[[150,300],[100,420],[80,560],[66,690],[46,790],[22,880]],[[1105,300],[1156,420],[1180,560],[1194,690],[1212,790],[1234,880]]]){strand(P,80,0,.92,.011);strand(P,32,24,1.05,.013,.1);strand(P,24,-24,.8,.01,.05)}
for(const P of paths){strand(P,50,0,1,0);strand(P,24,14,.85,-.0025);strand(P,18,-11,1.15,.002);strand(P,5,22,1.1,0,.3)}
// clean fringe strands lying on top of the forehead, each ending in a fine point
const onSkin=(P,width,lift,tone,off=0)=>{const NS=60,R=8,start=locks.bone.length;let z0=.04;for(let i=0;i<=NS;i++){const t=i/NS,c=catmull(P,t),d=catmull(P,Math.min(1,t+.01)),b=catmull(P,Math.max(0,t-.01)),tx=d[0]-b[0],ty=d[1]-b[1],l=Math.hypot(tx,ty)||1,nx=-ty/l,ny=tx/l,w=width*Math.pow(1-t,.8)*ss(0,.08,t+.03)+.7;
  const zz=zAt(c[0],c[1]);if(zz>0)z0=zz;
  for(let r=0;r<R;r++){const a=r/R*2*Math.PI,ca=Math.cos(a),sa=Math.sin(a),px=c[0]+nx*ca*w/2,py=c[1]+ny*ca*w/2,streak=.5+.5*Math.sin(a*3+t*9+off),zr=zAt(px,py);
   locks.pos.push(mx(px),my(py),(zr>0?zr:z0)+lift+(sa+1)*w*.16/K);const nn=[nx*ca*.6,-ny*ca*.6,.5+sa],h=Math.hypot(...nn);locks.nor.push(...nn.map(v=>v/h));locks.col.push(...srgb([(42+22*streak)*tone,(23+12*streak)*tone,(15+7*streak)*tone]));locks.bone.push(head)}}
 for(let i=0;i<NS;i++)for(let r=0;r<R;r++){const a=start+i*R+r,b=start+i*R+(r+1)%R;locks.idx.push(a,b,a+R,b,b+R,a+R)}};
onSkin([[778,62],[742,112],[680,156],[596,192],[508,222],[428,246],[358,264],[308,296]],46,.0009,.95,0);
onSkin([[772,70],[748,130],[690,180],[610,214],[528,234],[452,248]],30,.0012,1,1.7);
onSkin([[758,82],[712,144],[650,190],[576,222],[505,240]],13,.0017,1.12,3.1);
onSkin([[740,80],[668,128],[578,170],[488,206],[402,240],[334,290]],40,.0008,.9,4.2);
onSkin([[770,62],[806,112],[866,168],[940,230],[1010,306],[1070,390],[1100,470]],34,.0009,.95,2.4);
onSkin([[774,74],[812,140],[880,205],[952,262],[1000,320]],12,.0015,1.1,.8);
// the eyelid patches take their colour from the finished skin beside them, or their outline shows as a ring
{const uvOf=new Array(W);for(let i=N-1;i>=0;i--)uvOf[wid[i]]=[o.uv[i*2],o.uv[i*2+1]];
 for(const ey of o.eyes)for(const r of ey.rim){let best=0,d=1e9;for(let k=0;k<W;k++){const q=(wp[k][0]-r[0])**2+(wp[k][1]-r[1])**2+(wp[k][2]-r[2])**2;if(q<d){d=q;best=k}}
  const [u,v]=uvOf[best],cx=u*base.w|0,cy=v*base.h|0,a=[0,0,0];let n=0;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const j=((cy+dy)*base.w+cx+dx)*4;if(j<0||j>=outB.length)continue;for(let e=0;e<3;e++)a[e]+=outB[j+e];n++}
  for(let e=0;e<3;e++)r[7+e]=Math.pow(a[e]/n/255,2.2)}
 // neighbouring samples are evened out so the closed lid shows no vertical streaks
 for(let it=0;it<12;it++)for(const ey of o.eyes){const c=ey.rim.map(r=>r.slice(7,10)),n=c.length;ey.rim.forEach((r,i)=>{for(let e=0;e<3;e++)r[7+e]=(c[i][e]*2+c[(i+1)%n][e]+c[(i+n-1)%n][e])/4})}}
fs.writeFileSync('bake-look.json',JSON.stringify({...o,brows,locks}));console.log('brow verts',brows.bone.length,'lock verts',locks.bone.length);
