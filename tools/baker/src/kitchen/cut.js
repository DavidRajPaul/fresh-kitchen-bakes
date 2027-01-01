import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {createBaker,SIZE} from './baker.js';
window.cut=async(brim)=>{const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.localClippingEnabled=true;r.setSize(512,512);r.toneMapping=T.ACESFilmicToneMapping;const scene=new T.Scene();
 scene.environment=new T.PMREMGenerator(r).fromScene(new RoomEnvironment()).texture;scene.environmentIntensity=.42;const sun=new T.DirectionalLight(0xffe3bd,1.5);sun.position.set(-2.4,3,2.2);scene.add(sun);
 const b=createBaker(scene,{matches:true});await b.load();b.call('idle',0);const home={x:0,z:0};b.step(1e7,.05,home);for(let i=0;i<40;i++)b.step(1e7+i*50,.05,home);
 const shoot=(lo,hi,half)=>{const c=new T.OrthographicCamera(-half,half,hi,lo,.1,10);c.position.set(0,0,4);r.setSize(Math.round(half*2*800),Math.round((hi-lo)*800));r.render(scene,c);return r.domElement.toDataURL('image/webp',.92)};
 const still=shoot(.5*SIZE,1.04*SIZE,.3*SIZE);
 if(brim){r.clippingPlanes=[new T.Plane(new T.Vector3(0,1,0),-brim)]}
 return[still,shoot(1.25,1.62,.2)]};
