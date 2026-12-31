import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {Director,HELD} from '../tools/baker/src/director.js';
import {E as RUBBER,T as INTRO} from '../tools/baker/src/timing.js';
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const run=(d,state,seconds,each)=>{let f;d.set(state);for(let t=0;t<seconds;t+=1/30){f=d.step(1/30);each?.(f)}return f};
const settled=()=>{const d=new Director();run(d,'idle',INTRO.held+1);return d};
const never=f=>assert.equal(f.pose.thumb,0);
test('thumbs up appears only in the confirmed success state',()=>{
 const d=settled();for(const s of ['write','erase','ready','sending'])run(d,s,7,never);
 run(d,'error',6,never);run(d,'sending',4,never);
 assert.equal(run(d,'success',3).pose.thumb,1);
});
test('a failure puts the tablet away and a retry picks it up again',()=>{
 const d=settled();run(d,'sending',4);let calm=0;run(d,'error',2,f=>calm=Math.max(calm,f.pose.oops));assert.ok(calm>.9);
 assert.equal(run(d,'error',6).pose.send,-1);assert.equal(run(d,'sending',4).pose.send,HELD);
});
test('an answer that beats the tablet still waits until she holds it',()=>{
 const d=settled();run(d,'success',.6,f=>{if(f.pose.send<HELD-.05)never(f)});assert.equal(run(d,'success',4).pose.thumb,1);
});
test('correcting finishes the eraser swap before anything else starts',()=>{
 const d=settled();run(d,'write',2);let top=-1;run(d,'erase',1);run(d,'sending',8,f=>{top=Math.max(top,f.pose.erase);if(f.pose.erase>=0)assert.ok(f.pose.send<0)});
 assert.ok(top>RUBBER.erIn);assert.equal(d.send,HELD);
});
test('props move without jumps through a full visit',()=>{
 const d=new Director();let last;const check=f=>{const v=[f.pose.write,f.pose.thumb,f.pose.oops,f.pose.ready];if(last)v.forEach((x,i)=>assert.ok(Math.abs(x-last[i])<.2));last=v};
 for(const [s,t] of [['welcome',.5],['write',3],['erase',2],['write',2],['ready',2],['sending',.3],['error',1],['sending',3],['success',3]])run(d,s,t,check);
});
test('3D files wait for the homepage to finish, stay small, and tooling is never published',()=>{
 const controller=read('baker-counter.js'),build=read('scripts/build.mjs'),html=read('index.html');
 assert.match(controller,/await import\(RUNTIME\)/);assert.match(controller,/addEventListener\('load',\(\)=>setTimeout\(prepare/);assert.doesNotMatch(html,/baker-3d\.js|baker\.glb/);
 assert.match(controller,/saveData/);assert.match(controller,/onLost/);
 for(const name of ['baker-3d.js','baker.glb','still-phone.webp','still-wide.webp','three-license.txt'])assert.ok(build.includes("'"+name+"'"));
 assert.doesNotMatch(build,/copyFile\([^)]*tools/);
 assert.ok(statSync(new URL('../assets/baker/baker.glb',import.meta.url)).size<2e6);
});
test('a baker who is still loading is shown as her own picture, never as the drawn one',()=>{
 const controller=read('baker-counter.js'),open=controller.slice(controller.indexOf(' open(state,reduced){'),controller.indexOf('// the still picture is framed'));
 assert.match(open,/this\.mode\('wait'\)/);assert.match(open,/STALLED/);
 for(const n of ['phone','wide'])assert.ok(statSync(new URL('../assets/baker/still-'+n+'.webp',import.meta.url)).size<4e4);
});
test('the small baker on the notebook never catches taps',()=>{
 assert.match(read('baker-counter.css'),/#bakerPeek\{[^}]*pointer-events:none/);
});
test('the paper is ruled from its top edge, so rows of text stay on the lines whatever its height',()=>{
 const css=read('baker-counter.css');assert.match(css,/repeating-linear-gradient\(180deg,transparent 0 31px,#7296a341 31px 32px\)/);assert.match(css,/--row:32px/);
});
