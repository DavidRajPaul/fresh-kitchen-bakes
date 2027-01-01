// Turns the form's states into continuous movement parameters. Knows nothing about the customer or the network:
// it receives only a state name and how complete the form is.
import {E as RUBBER,T as INTRO} from './timing.js';
const {sin,cos,exp,max,min,PI,sign,abs}=Math,cl=x=>min(1,max(0,x)),e5=k=>{k=cl(k);return k*k*k*(k*(6*k-15)+10)},sp=(x,a,b)=>e5((x-a)/(b-a));
export const ROWS=4,ROW=r=>-.0257+.0125*r,X0=-.012,X1=.027,HELD=2.75;
const toward=(v,to,step)=>v+sign(to-v)*min(abs(to-v),step);
export class Director{
 constructor(){this.restAfter=20;this.reset('welcome')}
 reset(state){this.rested=false;const busy=state==='sending'||state==='success'||state==='error';this.clock=busy?30:0;this.w=this.wrote=this.ready=this.nod=0;this.er=-1;this.wantRub=false;this.send=busy?HELD:-1;this.thumb=this.oops=0;this.joyT=this.oopsT=-1;this.tapT=0;this.row=0;this.x=X0;this.lineEnd=X1;this.inkAt=null;this.state=state;this.fresh=true;this.need=0;this.calm=0;this.nodT=-1;this.marks=[]}
 set(state){if(state===this.state&&!this.fresh)return;const was=this.state;if(state!==was)this.rested=false;this.state=state;this.fresh=false;
  if(state==='erase'&&this.er<0&&this.wrote)this.wantRub=true;
  if(state==='write'||(state==='erase'&&!this.wantRub))this.need=max(this.need,1.15);
  if(state==='ready'&&was!=='ready')this.nodT=0;if(state==='error')this.calm=0}
 // advance by dt seconds and return the parameters for this frame
 step(dt){// the celebration lasts a while, then she puts the tablet down and settles back to her calm self
  if(this.joyT>this.restAfter)this.rested=true;const s=this.rested&&this.state==='success'?'idle':this.state,busy=s==='sending'||s==='success'||(s==='error'&&this.calm<2.6);
  // she arrives at her own pace, a little quicker when somebody is already typing
  const arriving=this.clock<INTRO.held,hurry=arriving&&!['welcome','wave','notebook'].includes(s)?1.45:1;this.clock+=dt*hurry;const here=this.clock>=INTRO.held+.1;
  if(s==='error')this.calm+=dt;
  // rubbing out always finishes, but faster if something else is waiting
  if(this.er>=0){this.er+=dt*(busy||s==='write'?1.9:1.15);if(this.er>=RUBBER.end){this.er=-1;this.wrote=max(0,this.wrote-1);this.x=X0}}
  const free=here&&this.er<0&&this.send<=-.6;
  if(this.wantRub&&free&&this.w<=0&&!busy){this.er=0;this.wantRub=false}
  // writing: small joined-up strokes that move along the ruled line while there is something to note
  if(this.need>0&&free&&!this.wantRub)this.need-=dt;const writing=free&&!busy&&!this.wantRub&&this.need>0;
  if(busy){this.need=0;this.wantRub=false}
  this.w=toward(this.w,writing?1:0,dt/(writing?.42:.36));this.nibT=(this.nibT||0)+dt;let down=0,y=.006;
  if(this.w>.97&&writing){const gap=(this.nibT/.62)%1>.84;y=gap?.0016:0;down=gap?0:1;this.x+=dt*.0155;this.wrote=max(this.wrote,1);if(this.x>this.lineEnd){this.nextLine()}}
  const a=this.nibT*15,nib=[this.x+(down?.001*cos(a):0),ROW(this.row)-(down?.0016*sin(a)*(1+.5*sin(this.nibT*3.1)):0),y];
  // sending: notepad down, tablet up; the tablet can only come up when her hands are free
  const wantTablet=busy&&here&&this.er<0&&this.w<=0;
  if(wantTablet)this.send=min(HELD,this.send<0?0:this.send+dt*(s==='success'&&this.send<HELD?1.7:1));else if(!busy&&this.send>=0&&this.oops<=.02&&this.thumb<=.02){this.send-=dt*1.15;if(this.send<0)this.send=-1}
  const held=this.send>=HELD-.05;this.tapT=held&&s==='sending'?this.tapT+dt:0;
  // the thumb only ever goes up in the confirmed success state
  const up=s==='success'&&held;this.thumb=toward(this.thumb,up?1:0,dt/.65);this.joyT=up?(this.joyT<0?0:this.joyT+dt):-1;
  const calm=s==='error'&&held;this.oops=toward(this.oops,calm&&this.calm<2.1?1:0,dt/.75);
  this.ready=toward(this.ready,s==='ready'&&free&&this.w<=0?1:0,dt/.8);if(this.nodT>=0&&this.ready>.3)this.nodT+=dt;if(this.nodT>1.1)this.nodT=-1;
  const j=this.joyT-.15,joy=up&&j>0?1:0,hop=joy?exp(-j*2.1)*sin(j*2*PI*1.7):0,bounce=joy?exp(-j*1.7)*(1-cos(j*2*PI*1.7))/2*sp(j,0,.15):0;
  const rt=this.er-RUBBER.on,ph=rt*2*PI*2.1,prog=cl(rt/(RUBBER.off-RUBBER.on)),rub=[.028-.038*prog+.0065*sin(ph),ROW(this.row)-.001+.0012*sin(ph*.5),ph];
  // finger on the tablet: scroll, scroll back, tap
  let tap=[-.012,.030,.020];if(this.tapT>0){const g=this.tapT%2.5,d=(a,b)=>sp(g,a,b),t1=sp(g,.19,.35)*(1-sp(g,.8,.96)),t2=sp(g,1.39,1.55)*(1-sp(g,1.65,1.81));tap=[-.012+.018*d(1.3,1.5)*(1-d(1.8,2.2)),.030-.050*d(.35,.8)+.050*d(.95,1.4)-.02*d(1.35,1.55)+.02*d(1.8,2.2),.020-.0185*max(t1,t2)]}
  const send=this.send;
  // where she looks: at her hands while they work, otherwise at the visitor
  const look=this.er>=0&&this.er<RUBBER.end-.5?[-.05,-.8]:this.w>.4?[nib[0]*4,-.8]:send>=0&&!held?(send<.8?[.18,-.75]:[-.05,-.85]):held&&s==='sending'&&this.tapT%6<4.6?[0,-.62]:null;
  return{t:this.clock,look,down,erasing:this.er>RUBBER.on&&this.er<RUBBER.off,thumb:this.thumb,pose:{write:this.w,nib,erase:this.er,rub,ready:this.ready,joy:.8*e5(this.thumb),hop,bounce,send,tap,thumb:e5(this.thumb),oops:e5(this.oops),nod:this.nodT>=0?sin(this.nodT*PI*1.8)**2*.8*(this.nodT<1.1?1:0):0,peek:held&&s==='sending'?sp(this.tapT%6,4.6,5)*(1-sp(this.tapT%6,5.6,6)):0,tilt:0}}}
 nextLine(){this.x=X0;this.row++;if(this.row>=ROWS){this.row=0;this.turned=true}}
}
