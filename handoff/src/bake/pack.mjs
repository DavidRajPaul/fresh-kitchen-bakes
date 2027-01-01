import fs from 'fs';import sharp from 'sharp';import {Document,NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS,EXTTextureWebP} from '@gltf-transform/extensions';import {meshopt} from '@gltf-transform/functions';import {MeshoptSimplifier,MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';
await Promise.all([MeshoptSimplifier.ready,MeshoptEncoder.ready,MeshoptDecoder.ready]);
const o=JSON.parse(fs.readFileSync('bake.json')),TARGET=+process.argv[2]||52000,out=process.argv[3]||'baker.glb',n=o.pos.length/3,pos=new Float32Array(o.pos),nor=new Float32Array(o.nor),uv=new Float32Array(o.uv),head=o.bones.findIndex(b=>/Head$/.test(b.name));
// attributes that must survive: shading normal and texture position; hidden body parts (below the counter) may be simplified hard
const at=new Float32Array(n*5),lock=new Uint8Array(n);let L=0;for(let i=0;i<n;i++){const [x,y,z]=[pos[i*3],pos[i*3+1],pos[i*3+2]];at.set([nor[i*3],nor[i*3+1],nor[i*3+2],uv[i*2],uv[i*2+1]],i*5);
 for(const s of [-1,1]){const a=(s*x-.0378)/.0238,b=(y-.8424)/.0160;if(z>.01&&a*a+b*b<1.02)lock[i]=1}
 if(z>.05&&Math.abs(x+.002)<.034&&y>.774&&y<.805)lock[i]=2;if(lock[i])L++}
for(let i=0;i<n;i++)if(lock[i]===2)lock[i]=0;
const idx=new Uint32Array(o.idx),face=[],legs=[],rest=[];for(let i=0;i<idx.length;i+=3){const c=[0,1,2].reduce((s,k)=>{const v=idx[i+k];return[s[0]+pos[v*3]/3,s[1]+pos[v*3+1]/3,s[2]+pos[v*3+2]/3]},[0,0,0]);(c[1]>.745&&c[2]>.0?face:c[1]<.40?legs:rest).push(idx[i],idx[i+1],idx[i+2])}
const S=(ix,k,err)=>{const [r,e]=MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(ix),pos,3,at,5,[.35,.35,.35,.6,.6],lock,Math.floor(ix.length*k/3)*3,err,['LockBorder']);console.log(ix.length/3,'->',r.length/3,e.toFixed(5));return r};
const tri=[...S(face,+process.argv[4]||.55,.004),...S(rest,+process.argv[5]||.6,.004),...S(legs,.2,.02)];
const map=new Int32Array(n).fill(-1),keep=[];const ni=tri.map(v=>map[v]<0?(keep.push(v),map[v]=keep.length-1):map[v]),pick=(a,s)=>{const r=new Float32Array(keep.length*s);keep.forEach((v,i)=>{for(let c=0;c<s;c++)r[i*s+c]=a[v*s+c]});return r};
const d=new Document(),buf=d.createBuffer(),acc=(a,t)=>d.createAccessor().setArray(a).setType(t).setBuffer(buf),src=await new NodeIO().read('new.glb'),T=Object.fromEntries(src.getRoot().listTextures().map(t=>[t.getName().split('_').pop(),t.getImage()]));
d.createExtension(EXTTextureWebP).setRequired(true);const tex=async(k,size,q)=>{const im=await sharp(T[k]).resize(size,size,{kernel:'lanczos3'}).webp({quality:q,effort:6,smartSubsample:true}).toBuffer();console.log(k,im.length);return d.createTexture(k).setImage(im).setMimeType('image/webp')};
const m=d.createMaterial('baker').setRoughnessFactor(1).setMetallicFactor(1).setBaseColorTexture(await tex('basecolor',2048,86)).setNormalTexture(await tex('normal',1024,82)).setMetallicRoughnessTexture(await tex('rm',512,75)),nm=d.createMaterial('nails').setRoughnessFactor(.32).setMetallicFactor(0).setDoubleSided(true);
const nodes=o.bones.map(b=>d.createNode(b.name).setTranslation(b.t).setRotation(b.q).setScale(b.s));o.bones.forEach((b,i)=>b.parent>=0&&nodes[b.parent].addChild(nodes[i]));const roots=nodes.filter((_,i)=>o.bones[i].parent<0),arm=d.createNode('Armature');roots.forEach(r=>arm.addChild(r));
const skin=d.createSkin().setInverseBindMatrices(acc(new Float32Array(o.ibm.flat()),'MAT4')).setSkeleton(roots[0]);nodes.forEach(x=>skin.addJoint(x));
const J=new Uint8Array(keep.length*4),W=new Float32Array(keep.length*4);keep.forEach((v,i)=>{for(let c=0;c<4;c++){J[i*4+c]=o.W[v*4+c]>0?o.J[v*4+c]:0;W[i*4+c]=o.W[v*4+c]}});
const prim=(p,nr,ix,j,w,mt,mp,mn)=>{const t=d.createPrimitiveTarget().setAttribute('POSITION',acc(mp,'VEC3')).setAttribute('NORMAL',acc(mn,'VEC3'));return d.createPrimitive().setAttribute('POSITION',acc(p,'VEC3')).setAttribute('NORMAL',acc(nr,'VEC3')).setAttribute('JOINTS_0',acc(j,'VEC4')).setAttribute('WEIGHTS_0',acc(w,'VEC4')).setIndices(acc(new Uint32Array(ix),'SCALAR')).setMaterial(mt).addTarget(t)};
const body=prim(pick(pos,3),pick(nor,3),ni,J,W,m,pick(o.mpos,3),pick(o.mnor,3)).setAttribute('TEXCOORD_0',acc(pick(uv,2),'VEC2'));
const N=o.nail,k=N.bone.length,nj=new Uint8Array(k*4),nw=new Float32Array(k*4);N.bone.forEach((b,i)=>{nj[i*4]=b;nw[i*4]=1});const nails=prim(new Float32Array(N.pos),new Float32Array(N.nor),N.idx,nj,nw,nm,new Float32Array(N.mpos),new Float32Array(N.mnor)).setAttribute('COLOR_0',acc(new Float32Array(N.col),'VEC3'));
const sc=d.createScene('Scene').addChild(arm);for(const [a,b] of [['Baker',body],['Nails',nails]])arm.addChild(d.createNode(a).setMesh(d.createMesh(a).addPrimitive(b)).setSkin(skin));
// eye rims travel as scene extras
sc.setExtras({eyes:o.eyes.map(e=>({sgn:e.sgn,rim:e.rim.map(r=>r.map(v=>+v.toPrecision(9)))}))});
console.log('verts',keep.length,'tris',tri.length/3);
await d.transform(meshopt({encoder:MeshoptEncoder,level:'medium',quantizePosition:16,quantizeNormal:10,quantizeTexcoord:14}));
await new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder}).write(out,d);console.log(out,fs.statSync(out).size);
