// Bakes the approved baker into plain geometry: face, constant slight smile, thumb correction and nails.
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js';
import {installEyes,SHAPE} from './eyes_b.js';import {warpHead} from './warp.js';
Object.assign(SHAPE,{cut:{u:.0384,y:.8420,ru:.0238,ry:.0170},ball:{u:.0355,y:.8417,r:.0215,lid:1.07,sink:-.0022},open:{inner:[.0199,.8338],outer:[.0568,.8413],up:.0163,low:.0080,pu:.92,pl:1.0,skew:-.08},iris:.0116,pupil:.0068});import {Poser,addForearmTwist} from './pose.js';
import {evenThumbColour,raisedThumb,smoothThumbTips} from './thumb.js';import {addNails} from './nails.js';
const thumbs=p=>{for(const [S,s] of [['Left',1],['Right',-1]]){p.arm(S,[.27*s,-1,.03],[.12*s,-1,.25]);p.wrist(S,[.04*s,-1,.2],[-s,0,.1]);p.curl(S,.22,.2)}p.arm('Right',[-.42,-.95,.35],[.34,.38,.86]);p.wrist('Right',[.45,.3,.84],[.88,-.12,-.44]);p.fist('Right');p.aim('RightHandThumb1','RightHandThumb2',[-.05,.85,.4]);p.aim('RightHandThumb2','RightHandThumb3',[-.05,1,.08]);p.aim('RightHandThumb3','RightHandThumb4',[-.08,1,-.12]);p.rot('Head',[0,0,1],-.06)};
window.bake=async url=>{const g=(await new GLTFLoader().loadAsync(url)).scene;let mesh;g.traverse(o=>{if(o.isMesh)mesh=o});addForearmTwist(g,mesh);const p=new Poser(g,mesh);warpHead(mesh);
 // eyes: cut the holes and record the rim and skin colours the lids need
 const cols=[],life=installEyes(mesh);smoothThumbTips(mesh);evenThumbColour(mesh);p.reset();thumbs(p);p.twist();raisedThumb(mesh,p);p.reset();p.twist();
 const G=mesh.geometry,P=G.attributes.position,N=G.attributes.normal,mp=G.morphAttributes.position,mn=G.morphAttributes.normal;
 // nails first, they need the thumb morph
 V_nails(addNails(mesh,p));
 for(let i=0;i<P.count;i++){const q=[P.getX(i),P.getY(i),P.getZ(i)],n=new THREE.Vector3(N.getX(i),N.getY(i),N.getZ(i));for(const [k,w] of []){q[0]+=w*mp[k].getX(i);q[1]+=w*mp[k].getY(i);q[2]+=w*mp[k].getZ(i);n.x+=w*mn[k].getX(i);n.y+=w*mn[k].getY(i);n.z+=w*mn[k].getZ(i)}n.normalize();P.setXYZ(i,...q);N.setXYZ(i,n.x,n.y,n.z)}
 const bones=mesh.skeleton.bones,out={pos:[...P.array],nor:[...N.array],uv:[...G.attributes.uv.array],idx:[...G.index.array],mpos:[...mp[0].array],mnor:mn&&mn[0]?[...mn[0].array]:null};
 const nail={pos:[],nor:[],col:[],bone:[],mpos:[],mnor:[],idx:[]};g.traverse(o=>{if(!/Nail$/.test(o.name))return;const a=o.geometry.attributes,b=bones.indexOf(o.parent),base=nail.bone.length,m=o.geometry.morphAttributes;for(let i=0;i<a.position.count;i++)nail.bone.push(b);nail.pos.push(...a.position.array);nail.nor.push(...a.normal.array);nail.col.push(...a.color.array);const z=new Array(a.position.count*3).fill(0);nail.mpos.push(...(m.position?m.position[0].array:z));nail.mnor.push(...(m.normal?m.normal[0].array:z));nail.idx.push(...[...o.geometry.index.array].map(v=>v+base))});
 const J=G.attributes.skinIndex,W=G.attributes.skinWeight;out.J=[];out.W=[];for(let i=0;i<P.count;i++)for(let c=0;c<4;c++){out.J.push(J.getComponent(i,c));out.W.push(W.getComponent(i,c))}
 const eyes=life.eyes.map(e=>({sgn:e.sgn,rim:e.rim.map((r,i)=>[...r.p,...r.n,r.a,...e.cs[i]])}));
 const bn=bones.map(b=>({name:b.name,parent:bones.indexOf(b.parent),t:b.position.toArray(),q:b.quaternion.toArray(),s:b.scale.toArray()}));
 const chain=[];let r=bones.find(b=>!bones.includes(b.parent)).parent;while(r&&r!==g.parent){chain.push([r.name,r.position.toArray(),r.quaternion.toArray(),r.scale.toArray()]);r=r.parent}
 return JSON.stringify({...out,nail,eyes,bones:bn,chain,ibm:mesh.skeleton.boneInverses.map(m=>m.toArray()),bind:mesh.bindMatrix.toArray(),mw:mesh.matrixWorld.toArray()})};
function V_nails(x){console.log(x.join(' | '))}
