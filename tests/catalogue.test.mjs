import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const root=new URL('../',import.meta.url);
function webpSize(b){
 assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
 for(let n=12;n+8<=b.length;){const type=b.toString('ascii',n,n+4),s=b.readUInt32LE(n+4),p=n+8;
  if(type==='VP8X')return [b.readUIntLE(p+4,3)+1,b.readUIntLE(p+7,3)+1];
  if(type==='VP8 '){assert.equal(b.readUIntLE(p+3,3),0x2a019d);return [b.readUInt16LE(p+6)&0x3fff,b.readUInt16LE(p+8)&0x3fff];}
  if(type==='VP8L'){assert.equal(b[p],0x2f);const v=b.readUInt32LE(p+1);return [(v&0x3fff)+1,((v>>>14)&0x3fff)+1];}
  n=p+s+(s&1);
 }throw Error('No supported image dimension header');
}
test('every catalogue photo is a square WebP and both plum cakes have independent entries',()=>{
 const app=readFileSync(new URL('app.js',root),'utf8');const groups=vm.runInNewContext(app.match(/^const groups=(.*)$/m)[1]);
 const ids=groups.flatMap(g=>g[1]);assert.equal(new Set(ids).size,ids.length);assert.ok(ids.includes(21)&&ids.includes(26));
 for(const id of ids){const [w,h]=webpSize(readFileSync(new URL(`${id}.webp`,root)));assert.equal(w,h,`Photo ${id} is not square`);assert.ok(w>=600,`Photo ${id} too small`);}
 assert.match(app,/Round cashew plum cake/);assert.match(app,/Rectangular cashew plum cake/);
});
