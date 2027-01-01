// The baker's movements. Everything is a function of time, solved on the approved rig each frame:
// feet are pinned to the floor, hands are pinned to the props, and arms blend between those targets.
import * as THREE from 'three';
import {E,STEP,LEN,T} from './timing.js';
import {WR,padBasis,POCKET_PAD,leftOnPad,rightOnPen,penHand,penHandUp,placeEraser,placeTablet,COUNTER,TAB} from './props.js';
const V=(...a)=>new THREE.Vector3(...a),Q=()=>new THREE.Quaternion(),{sin,cos,exp,max,min,PI,abs}=Math,cl=(x,a=0,b=1)=>min(b,max(a,x)),lerp=(a,b,k)=>a+(b-a)*k;
const e5=k=>{k=cl(k);return k*k*k*(k*(6*k-15)+10)},e3=k=>{k=cl(k);return k*k*(3-2*k)},span=(t,a,b,f=e5)=>f((t-a)/(b-a)),out=k=>1-(1-cl(k))**2.6;
// smooth, never-repeating drift
const drift=(t,s)=>(sin(t*.61+s)+.6*sin(t*1.07+s*2.3)+.35*sin(t*1.83+s*3.7))/1.95;
// eraser swap, seconds from its start
export const RUB={az:3.2,psi:1.15,lean:[.6,1,.5]};
// sending, seconds from its start: notepad and pen go down, tablet comes up. Run it backwards to pick the notepad up again.
export const S3={down:.85,settle:1.12,grab:1.80,held:2.62,penDown:.7,point:1.75};
const PLANTS={Left:[[-3*LEN-.04,-9],[-LEN-.02,0],[0,2]],Right:[[-2*LEN-.03,-9],[-.01,1],[0,3]]};// [z, step index in which the foot swings to it]
PLANTS.Left=[-3.6*LEN,-1.6*LEN,0];PLANTS.Right=[-2.6*LEN,-.6*LEN,0];
const HIP=[[-.9,-3.6],[0,-3.0],[1,-2.05],[2,-1.05],[3,-.27],[4,0],[5,0]];
const hermite=(P,x)=>{let i=1;while(i<P.length-3&&x>P[i+1][0])i++;const [a,b,c,d]=[P[i-1],P[i],P[i+1],P[i+2]||P[i+1]],h=c[0]-b[0],k=cl((x-b[0])/h),m1=(c[1]-a[1])/(c[0]-a[0]),m2=d===c?0:(d[1]-b[1])/(d[0]-b[0]),k2=k*k,k3=k2*k;return(2*k3-3*k2+1)*b[1]+(k3-2*k2+k)*h*m1+(-2*k3+3*k2)*c[1]+(k3-k2)*h*m2};
export class Act{
 constructor(p,G,pad,pen,eraser){this.eraser=eraser;this.p=p;this.G=G;this.pad=pad;this.pen=pen;p.reset();const w=n=>p.b[n].getWorldPosition(V());this.ank={Left:w('LeftFoot'),Right:w('RightFoot')};this.ball={Left:w('LeftToeBase'),Right:w('RightToeBase')};this.hip=w('Hips');this.uj={Left:w('LeftUpLeg'),Right:w('RightUpLeg')};this.len=w('LeftUpLeg').distanceTo(w('LeftLeg'))+w('LeftLeg').distanceTo(w('LeftFoot'));
  this.rim=.481;this.clips=[pad,pen,eraser].map(o=>{const c=new THREE.Plane(V(0,1,0),-this.rim);o.traverse(m=>{if(m.material){m.material=m.material.clone();m.material.clippingPlanes=[c]}});return c});
  // listening hold: notepad a little lower than when writing, nib resting just above the page
  this.padQ=padBasis([.03,1,-.42],.06);this.padC=V(.004,.572,.168);const q=padBasis(WR.up,WR.yaw);this.penQ=penHand(G,this.padQ,WR.az).premultiply(Q().setFromAxisAngle(V(0,0,1),.10));
  this.tip=this.padC.clone().add(V(-.012,.026,.004).applyQuaternion(this.padQ));this.pocketPad={c:V(.012,.456,.1035),q:POCKET_PAD.clone().premultiply(Q().setFromAxisAngle(V(0,0,1),-.03))};
  this.pocketPen={tip:V(-.0545,.402,.0945),q:penHandUp(G,[-.03,1,-.07],1.75)};
  this.lay={d:[-1,.5,-.03],psi:-1.5,at:[-.11,.22],pole:[-1,-.6,-.4]};this.hold={c:[-0.004,0.601,0.191],up:[-0.336,1,-0.475],yaw:-0.258};this.low={c:[0.003,0.629,0.158],up:[-0.054,1,-0.379],yaw:-0.023};this.touch={d:[.389,.286,.683],n:[.164,-.65,-.504],pole:[-.39,-.426,-.476],curl:[.30,.46,.55,.60]};this.up_={turn:.75,fore:[-.05,.36,.92],arm:[-.40,-.95,.22]};this.workQ=padBasis(WR.up,WR.yaw);this.workC=V(...WR.c);this.nibQ=penHand(G,this.workQ,WR.az);
  this.rubQ=penHand(G,this.workQ,RUB.az,G.eraser);this.pocketEr={tip:V(-.032,.482,.0915).addScaledVector(V(...RUB.lean).normalize(),-.017),q:penHandUp(G,RUB.lean,RUB.psi,G.eraser)};this.report={}}
 foot(S,t){const first=S==='Left'?0:1,Z=PLANTS[S],off=[first,first+2].map(i=>i*STEP);let i=0;while(i<2&&t>=off[i])i++;// i = number of swings begun
  const sw=i?(t-off[i-1])/(STEP*1.0):2,to=i,z=sw<1?lerp(Z[i-1],Z[i],e3(sw)*.6+cl(sw)*.4*(2-cl(sw))*1):Z[to];
  let pitch=0,lift=0;const last=i===2,heel=last?.16:.3;if(sw<1){lift=.026*sin(PI*sw)**1.3;pitch=sw<.45?lerp(.62,.05,e3(sw/.45)):lerp(.05,-heel,e3((sw-.45)/.5))}else{pitch=i?-heel*(1-e3((t-off[i-1]-STEP)/.1)):0;const nx=off[i];if(nx!==undefined&&t>nx-.17)pitch+=.62*e3((t-nx+.17)/.17)}
  const A=this.ank[S],piv=(pitch>0?V(A.x,.004,this.ball[S].z+.012):V(A.x,0,-.046)),a=A.clone().sub(piv).applyAxisAngle(V(1,0,0),pitch).add(piv);a.z+=z;a.y+=lift;return{a,pitch,z}}
 // `t` seconds since she appeared; `glance` 0..1 looks down at the notepad
 pose(t,{glance=0,nod=0,tilt=0,write=0,nib=[-.012,.004,.012],erase=-1,rub=[0,0],ready=0,joy=0,hop=0,bounce=0,send=-1,tap=[0,.02,.03],thumb=0,oops=0,peek=0}={}){const p=this.p;p.reset();const settled=span(t,1.5,2.2),bob=t<T.walkEnd?1:exp(-(t-T.walkEnd)*7),L=this.foot('Left',t),R=this.foot('Right',t),X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
  const hz=hermite(HIP,t/STEP)*LEN,ph=t/STEP*PI,stride=cl((L.z-R.z)/LEN,-1.2,1.2),walk=1-span(t,1.25,1.8);
  const sway=walk*.009*-cos(ph)*(t>0?1:1)+settled*.0065*drift(t*.55,1.3);
  // hips ride as high as the legs allow, so knees stay soft instead of crouched and the body rises over each standing leg
  const room=(S,f)=>{const u=this.uj[S],dx=u.x+sway-f.a.x,dz=u.z+hz-f.a.z,l=this.len*(.9975-.0025*walk);return f.a.y+Math.sqrt(max(1e-6,l*l-dx*dx-dz*dz))-u.y},K=420,rl=room('Left',L),rr=room('Right',R);
  const dip=-Math.log(exp(-K*rl)+exp(-K*rr)+exp(-K*.002))/K-.007*(t>T.walkEnd-.05?sin(cl((t-T.walkEnd+.05)/.42)*PI):0)-.011*bounce;
  const breath=sin(t*2*PI/3.9),br=.6+.4*settled;
  p.move('Hips',V(sway,dip,hz));p.rot('Hips',Y,-.10*stride*walk);p.rot('Hips',Z,.02*walk*cos(ph)-settled*.012*drift(t*.55,1.3));p.rot('Hips',X,.035*walk);
  const hips=V(sway,dip,hz);
  p.rot('Spine1',Y,.17*stride*walk);p.rot('Spine1',X,.02*walk-.008*breath*br+.02*settled);p.rot('Spine2',X,-.011*breath*br);p.rot('Spine1',Z,settled*.010*drift(t*.55,1.6));
  const er=erase>=0&&erase<E.end,busy=er?span(erase,.05,.4)*(1-span(erase,E.end-.55,E.end-.1)):0,rubbing=er?span(erase,E.on-.15,E.on)*(1-span(erase,E.off,E.off+.2)):0;
  const greet=span(t,T.waveUp,T.waveOn+.1)*(1-span(t,T.waveOff-.1,T.waveOff+.4)),take=span(t,T.reach-.1,T.reach+.3)*(1-span(t,T.pull+.25,T.held+.15));
  p.rot('Spine2',Y,.05*greet-.02*take);p.rot('Spine1',Z,-.03*greet);p.rot('Spine1',X,.05*take);
  p.rot('Spine1',X,.03*busy+.02*write-.015*ready-.045*joy-.03*hop);p.rot('Spine2',Y,.004*rubbing*sin(rub[2]||0));
  const sd=send,sg=(a,b,f)=>sd<0?0:span(sd,a,b,f),sending=sg(1.5,2.4),bow=sg(0,.6)*(1-sg(1.95,2.65));p.rot('Spine1',X,.20*bow);p.rot('Spine2',X,.05*bow-.02*thumb);
  const down=max(.85*bow,.62*sending*(1-max(thumb,oops,.8*peek)),take*.75,glance,.9*busy,.95*write);p.rot('Neck',X,.03+.16*down+.05*nod);p.rot('Head',X,-.02+.24*down+.09*nod+.02*drift(t*.8,4));p.rot('Head',Y,-.07*stride*walk+.045*settled*drift(t*.7,2.2)+.02*greet);p.rot('Head',Z,.085*greet+.03*settled*drift(t*.6,5.1)+tilt+.05*ready+.03*joy+.025*hop);p.rot('Head',Z,-.085*oops);p.rot('Head',X,.05*oops);p.rot('Head',X,-.05*joy-.03*hop);
  for(const S of ['Left','Right'])p.rot(S+'Shoulder',Z,(S==='Left'?1:-1)*(.012*breath*br+.075*joy+.05*hop));
  this.short=max(p.leg('Left',L.a,L.pitch),p.leg('Right',R.a,R.pitch));
  // ---- arms: evaluate each side's current goal poses, then blend joints
  const rel=S=>{const s=S==='Left'?1:-1,sw=-s*stride*walk;p.arm(S,[.25*s,-1,.03+.42*sw],[.12*s,-1,.27+.62*sw+.12*walk]);p.wrist(S,[.05*s,-1,.2+.5*sw],[-s,0,.1]);p.curl(S,.24,.2)};
  const wave=()=>{const k=span(t,T.waveOn-.08,T.waveOn+.12)*(1-span(t,T.waveOff-.15,T.waveOff+.1)),a=(t-T.waveOn)*2*PI*2.35,s=sin(a)*k,s2=sin(a-.75)*k;p.rot('RightShoulder',Z,-.13);p.arm('Right',[-.8,-.52+.03*s,.28],[-.24-.27*s,1,.24]);p.wrist('Right',[-.10-.42*s2,1,.10],[.05*s,-.05,1]);p.curl('Right',[-.28+.05*s2,-.3,-.26-.03*s2,-.24-.06*s2],-.25)};
  const Rh=/^Right(Shoulder|Arm|ForeArm$|Hand)/,Lh=/^Left(Shoulder|Arm|ForeArm$|Hand)/,mix=(re,A,B,k)=>{if(k<=0)return A();if(k>=1)return B();const base=p.snap(re);A();const a=p.snap(re);base.forEach(([b,q])=>b.quaternion.copy(q));p.root.updateWorldMatrix(true,true);B();a.forEach(([b,q])=>b.quaternion.slerpQuaternions(q,b.quaternion.clone(),k));p.root.updateWorldMatrix(true,true)};
  // props: carried in the pocket by the hips, then lifted up and out along one continuous path
  const hq=p.b.Hips.getWorldQuaternion(Q()).multiply(p.restW.Hips.clone().invert()),inHips=v=>v.clone().sub(this.hip).applyQuaternion(hq).add(this.hip).add(hips);
  const body=hips.clone().add(V(0,.0016*breath,0)),hand=V(.0012*drift(t*1.3,7),.0012*drift(t*1.1,9),0),u=(a,b,f)=>span(t,T.pull+a,T.pull+b,f);
  const pc=inHips(this.pocketPad.c),pq=this.pocketPad.q.clone().premultiply(hq),up=u(0,.42),go=u(.22,.86);
  const lc=this.padC.clone().add(body).add(hand),C=pc.clone().add(V(0,.086*up,.012*u(.12,.4)));C.lerp(lc,go);C.z+=.022*sin(PI*go);const PQ=pq.clone().slerp(this.padQ,u(.26,.88));
  // the notepad rises and tips towards her for writing and rubbing out
  const work=max(write,er?span(erase,.5,1.2)*(1-span(erase,E.off+.1,E.off+.7)):0),wc=this.workC.clone().add(body).add(V(0,.0006*rubbing*sin((rub[2]||0)*2),0));C.lerp(wc,work);PQ.slerp(this.workQ,work);C.y-=.006*ready;
  const onPad=(x,y,z)=>V(x,y,z).applyQuaternion(PQ).add(C);
  // pen: pocket (0) to hand hold (.9 s), run backwards to put it away
  const penAt=k=>{const s=(a,b)=>span(k,a,b),nt=inHips(this.pocketPen.tip),nq=this.pocketPen.q.clone().premultiply(hq),pu=s(.04,.42),pg=s(.24,.9),N=nt.clone().add(V(-.004*pu,.10*pu,.014*pu));
   const lt=onPad(-.012,.026,.004).add(V(.0016*drift(t*1.7,3),glance*-.010+.0016*drift(t*1.4,6),0)).lerp(onPad(nib[0],nib[2],nib[1]),write);{const x=s(.46,.9),y=s(.2,.62);N.set(lerp(N.x,lt.x,x)-.012*sin(PI*y),lerp(N.y,lt.y,y)+.012*sin(PI*x),lerp(N.z,lt.z,pg)+.016*sin(PI*pg))}return{tip:N,q:nq.slerp(this.penQ.clone().slerp(this.nibQ,write),pg),slide:.052*(1-s(.3,.95)),pg,in:k<.40}};
  const erAt=k=>{const s=(a,b)=>span(k,a,b),p0=inHips(this.pocketEr.tip),q0=this.pocketEr.q.clone().premultiply(hq),up=s(0,.32),go=s(.16,.6),N=p0.clone().add(V(-.012*up,.05*up,.02*up));{const g=onPad(rub[0],.0026+.012*(1-rubbing),rub[1]),x=s(.27,.62),y=s(.1,.42);N.set(lerp(N.x,g.x,x)-.030*sin(PI*cl(y))*(1-x),lerp(N.y,g.y,y)+.014*sin(PI*x),lerp(N.z,g.z,go)+.01*sin(PI*go))}return{tip:N,q:q0.slerp(this.rubQ,go),slide:.004*(1-go),pg:go,in:k<.14}};
  const pk=er?(erase<E.penIn+.1?.9*(1-cl(erase/E.penIn)):erase<E.penUp?0:.9*cl((erase-E.penUp)/(E.end-E.penUp-.05))):t-T.pull,ek=er?(erase<E.off+.05?erase-E.erUp:.6*(1-cl((erase-E.off-.05)/(E.erIn-E.off-.05)))):0;
  const pn=penAt(pk),es=erAt(ek),padSlide=.018*(1-u(.3,.9)),lim=-(this.rim+hips.y);
  this.clips[0].constant=t<T.pull+.40?lim:9;this.clips[1].constant=pn.in?lim:9;this.clips[2].constant=es.in?lim:9;
  let rp,ls=0;const pole=(a,b,k)=>a.map((x,i)=>lerp(x,b[i],k));
  mix(Lh,()=>rel('Left'),()=>{ls=leftOnPad(p,this.G,C,PQ,padSlide,pole([1,-.1,-.5],WR.lp,go))},span(t,T.reach,T.grab+.02));
  const rk=span(t,T.reach-.05,T.grab+.05);
  mix(Rh,()=>mix(Rh,()=>rel('Right'),wave,span(t,T.waveUp,T.waveOn+.05)),()=>{const pen=()=>{rp=rightOnPen(p,this.G,pn.tip,pn.q,pn.slide,pole([-1,-.8,-.2],WR.rp,pn.pg))},rubber=()=>{rp=rightOnPen(p,this.G,es.tip,es.q,es.slide,pole([-1,-.8,-.2],WR.rp,es.pg),this.G.eraser)};
   if(!er)return pen();if(erase<E.toPen-.3)mix(Rh,pen,rubber,span(erase,E.penIn,E.toEr));else mix(Rh,rubber,pen,span(erase,E.erIn,E.toPen))},rk);
  if(sd>=0){for(const [b,,q] of p.rest)if(/(Shoulder|Arm|ForeArm|Hand)/.test(b.name)&&!/Twist/.test(b.name))b.quaternion.copy(q);p.root.updateWorldMatrix(true,true);for(const S of ['Left','Right'])p.rot(S+'Shoulder',Z,(S==='Left'?1:-1)*(.012*breath*br+.075*joy+.05*hop));
   const K=COUNTER,UP=V(0,1,0),tw=(v,a)=>Q().setFromAxisAngle(v,a);
   // notepad: lowered with its far edge touching first, then it settles flat as her hand slips out
   const c0=V(.112,K.top+.0075,.206),q0=padBasis([0,1,0],-.36),c1=c0.clone().add(V(0,.017,0)),q1=q0.clone().premultiply(tw(V(0,0,1),.24)),k=sg(0,S3.down),j=sg(S3.down+.10,S3.settle+.10);
   const pC=C.clone().set(lerp(C.x,c1.x,sg(0,.7)),lerp(C.y,c1.y,k),lerp(C.z,c1.z,sg(0,.7))).lerp(c0,j),hQ=PQ.clone().slerp(q1,k),pQ=hQ.clone().slerp(q0,j),hC=pC.clone().add(V(0,.017*j,0)),off=sg(S3.settle-.04,1.42)*(1-sg(1.36,1.66));
   // tablet: waits on a small wooden block, lifted by its left edge
   const t0=V(...TAB.c),tq0=padBasis(TAB.up,TAB.yaw),low=max(thumb,.55*oops),h=V(...this.hold.c).lerp(V(...this.low.c),low).add(body).add(hand),hq2=padBasis(this.hold.up,this.hold.yaw).slerp(padBasis(this.low.up,this.low.yaw),low),l=sg(S3.grab,S3.held),ly=sg(S3.grab,S3.held-.2);
   const tC=V(lerp(t0.x,h.x,l),lerp(t0.y,h.y,ly)+.01*sin(PI*l),lerp(t0.z,h.z,l)),tQ=tq0.clone().slerp(hq2,sg(S3.grab+.1,S3.held));placeTablet(this.tablet,tC,tQ);
   mix(Lh,()=>{ls=leftOnPad(p,this.G,hC,hQ,.072*sg(S3.down-.02,S3.settle),WR.lp)},()=>{ls=leftOnPad(p,this.G,tC,tQ,.066*(1-sg(1.48,S3.grab-.02))+.010*(1-l),pole(TAB.lp,WR.lp,l),TAB.w)},sg(S3.settle-.02,1.52));if(off>0){const w=p.b.LeftHand.getWorldPosition(V()),q=p.b.LeftHand.getWorldQuaternion(Q());ls=p.reach('Left',w.add(V(0,.022*off,0)),TAB.lp);p.setW(p.b.LeftHand,q)}
   // pen: laid beside the notepad
   const pe=V(...this.G.pen.dir),d0=pe.clone().applyQuaternion(pn.q).normalize(),LP=this.lay,d1=V(...LP.d).normalize(),d2=V(LP.d[0],0,LP.d[2]).normalize(),n0=V(LP.at[0],K.top+.0008,LP.at[1]),pk2=sg(0,S3.penDown),fl=sg(S3.penDown,S3.penDown+.16,e3);
   const nq=pn.q.clone().slerp(Q().setFromAxisAngle(d1,LP.psi).multiply(Q().setFromUnitVectors(d0,d1)).multiply(pn.q),pk2),nt=V(lerp(pn.tip.x,n0.x,pk2),lerp(pn.tip.y,n0.y,sg(.08,S3.penDown)),lerp(pn.tip.z,n0.z,pk2));
   const lay=()=>{rp=rightOnPen(p,this.G,nt.clone().add(V(0,.03*sg(S3.penDown+.02,1.1),0)),nq,pn.slide,pole(WR.rp,LP.pole,pk2))};
   // pointing finger: `tap` = [x across the screen, z down the screen, height above it]
   const onTab=V(tap[0],tap[2],tap[1]).applyQuaternion(tQ).add(tC),n=UP.clone().applyQuaternion(tQ),pose2=()=>{p.wrist('Right',this.touch.d,this.touch.n);p.curl('Right',this.touch.curl,.25)};
   const point=()=>{p.arm('Right',[-.4,-.9,.1],[.5,.3,.8]);pose2();const o=p.b.RightHandIndex4.getWorldPosition(V()).sub(p.b.RightHand.getWorldPosition(V())),sh=p.reach('Right',onTab.clone().sub(o),this.touch.pole);pose2();rp={short:sh}};
   const thumbs=()=>{rel('Right');p.arm('Right',this.up_.arm,this.up_.fore);p.wrist('Right',[.45,.3,.84],[.88,-.12,-.44]);p.fist('Right');p.aim('RightHandThumb1','RightHandThumb2',[-.05,.85,.4]);p.aim('RightHandThumb2','RightHandThumb3',[-.05,1,.08]);p.aim('RightHandThumb3','RightHandThumb4',[-.08,1,-.12]);p.rot('RightHand',[0,1,0],-this.up_.turn)};
   const palm=()=>{p.arm('Right',[-.36,-.98,.02],[-.34,.22,.90]);p.wrist('Right',[-.62,.10,.76],[.10,.93,.30]);p.curl('Right',[.0,.05,.10,.17],-.25)};
   mix(Rh,()=>mix(Rh,()=>mix(Rh,lay,point,sg(S3.penDown+.1,S3.point)),palm,oops),thumbs,thumb);
   C.copy(pC);PQ.copy(pQ);this.pad.position.copy(C);this.pad.quaternion.copy(PQ);
   const fd=d1.clone().lerp(d2,fl).normalize(),lift=nt.clone();lift.y+=.0036*fl;this.pen.position.copy(lift);this.pen.quaternion.setFromUnitVectors(V(0,1,0),sd<S3.penDown?pe.clone().applyQuaternion(nq):fd);placeEraser(this.eraser,this.G,es.tip,es.q);this.clips[1].constant=9;
   p.twist();return this.report={leg:this.short,arm:[ls,rp?rp.short:0],bend:[p.bend('Left'),p.bend('Right')],roll:[p.roll.Left,p.roll.Right]}}
  if(this.tablet)placeTablet(this.tablet,V(...TAB.c),padBasis(TAB.up,TAB.yaw));
  this.pad.position.copy(C);this.pad.quaternion.copy(PQ);this.pen.position.copy(pn.tip);this.pen.quaternion.setFromUnitVectors(V(0,1,0),V(...this.G.pen.dir).applyQuaternion(pn.q));placeEraser(this.eraser,this.G,es.tip,es.q);
  p.twist();this.report={leg:this.short,arm:[ls,rp?rp.short:0],bend:[p.bend('Left'),p.bend('Right')],roll:[p.roll.Left,p.roll.Right]};return this.report}
}
