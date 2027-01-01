import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {createBaker,SIZE} from './baker.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const R=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(7);
function tex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t}
const shade=(hex,k)=>{const c=new T.Color(hex);c.offsetHSL(0,0,k);return '#'+c.getHexString()};
const bricks=(base,mortar)=>(g,w,h)=>{g.fillStyle=mortar;g.fillRect(0,0,w,h);for(let r=0;r<16;r++)for(let i=-1;i<9;i++){g.fillStyle=shade(base,(R()-.5)*.12);g.beginPath();g.roundRect(i*64+(r%2)*32+3,r*32+3,58,26,4);g.fill()}};
const planks=(base)=>(g,w,h)=>{for(let i=0;i<8;i++){g.fillStyle=shade(base,(R()-.5)*.07);g.fillRect(i*64,0,64,h);g.fillStyle='rgba(40,18,6,.45)';g.fillRect(i*64,0,2,h);g.strokeStyle='rgba(60,30,12,.18)';for(let k=0;k<14;k++){g.beginPath();const x=i*64+R()*60;g.moveTo(x,0);g.bezierCurveTo(x+R()*8,h*.3,x-R()*8,h*.6,x+R()*6,h);g.stroke()}}};
const plaster=(base)=>(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){g.fillStyle=`rgba(${R()<.5?'255,255,255':'90,50,30'},.035)`;g.beginPath();g.arc(R()*w,R()*h,R()*7,0,7);g.fill()}};
const M=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.75,...o});
function pbr(size,paint,rx=1,ry=1,strength=2){const cs=[0,1,2].map(()=>{const c=document.createElement('canvas');c.width=c.height=size;return c}),[c,h,q]=cs.map(c=>c.getContext('2d',{willReadFrequently:true}));h.fillStyle='#808080';h.fillRect(0,0,size,size);q.fillStyle='#ffffff';q.fillRect(0,0,size,size);paint(c,h,q,size);
 const src=h.getImageData(0,0,size,size).data,out=h.createImageData(size,size),at=(x,y)=>src[(((y+size)%size)*size+(x+size)%size)*4]/255;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const nx=(at(x-1,y)-at(x+1,y))*strength,ny=(at(x,y+1)-at(x,y-1))*strength,l=Math.hypot(nx,ny,1),i=(y*size+x)*4;out.data[i]=(nx/l*.5+.5)*255;out.data[i+1]=(ny/l*.5+.5)*255;out.data[i+2]=(1/l*.5+.5)*255;out.data[i+3]=255}
 h.putImageData(out,0,0);
 const [map,normalMap,roughnessMap]=cs.map((cv,i)=>{const t=new T.CanvasTexture(cv);if(!i)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t});return {map,normalMap,roughnessMap}}
const grey=v=>`rgb(${v|0},${v|0},${v|0})`;
// a raised, bevelled block: used for tiles and bricks
function bevel(g,x,y,w,h,r,base=70,top=210,steps=7){for(let i=0;i<steps;i++){g.fillStyle=grey(base+(top-base)*Math.sin((i+1)/steps*Math.PI/2));g.beginPath();g.roundRect(x+i,y+i,w-2*i,h-2*i,Math.max(1,r));g.fill()}}
const woodPaint=(base,boards=6,gap=true)=>(c,h,q,S)=>{const w=S/boards;for(let i=0;i<boards;i++){const tone=shade(base,(R()-.5)*.09);c.fillStyle=tone;c.fillRect(i*w,0,w+1,S);q.fillStyle=grey(120+R()*30);q.fillRect(i*w,0,w+1,S);
  for(let k=0;k<26;k++){const x=i*w+R()*w,a=R()*w*.35,dark=R()<.6;for(const [g,style,lw] of [[c,dark?'rgba(50,22,6,.22)':'rgba(255,215,165,.14)',1+R()*2],[h,dark?'rgba(30,30,30,.35)':'rgba(220,220,220,.25)',1.5]]){g.strokeStyle=style;g.lineWidth=lw;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+a,S*.33,x-a,S*.66,x,S);g.stroke()}}
  if(R()<.7){const x=i*w+w*.5+(R()-.5)*w*.4,y=R()*S;for(let k=5;k>0;k--){c.strokeStyle='rgba(55,24,8,.3)';c.lineWidth=1.5;c.beginPath();c.ellipse(x,y,k*2.4,k*6,0,0,7);c.stroke()}}
  if(gap){c.fillStyle='rgba(35,14,4,.6)';c.fillRect(i*w,0,2,S);h.fillStyle=grey(20);h.fillRect(i*w,0,3,S)}}};
const marble=(c,h,q,S)=>{c.fillStyle='#f3ede2';c.fillRect(0,0,S,S);q.fillStyle=grey(60);q.fillRect(0,0,S,S);for(let i=0;i<260;i++){const x=R()*S,y=R()*S,r=8+R()*60,gr=c.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${R()<.5?'255,255,255':'170,150,130'},.09)`);gr.addColorStop(1,'rgba(200,190,175,0)');c.fillStyle=gr;c.fillRect(x-r,y-r,r*2,r*2)}
 for(let v=0;v<11;v++){let x=R()*S,y=R()*S,a=.5+R()*.5;c.lineCap='round';for(let k=0;k<60;k++){const X=x+Math.cos(a)*9,Y=y+Math.sin(a)*9;c.strokeStyle=v%4===0?`rgba(176,128,72,${.25+R()*.3})`:`rgba(112,104,100,${.12+R()*.24})`;c.lineWidth=(v<3?3:1.2)*(.4+R());c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();x=X;y=Y;a+=(R()-.5)*.8}}};
let scene,lights=0;
const add=(geo,m,x,y,z,o={})=>{const n=new T.Mesh(geo,m);n.position.set(x,y,z);if(o.r)n.rotation.set(...o.r);if(o.s)n.scale.set(...o.s);n.castShadow=o.cast!==false;n.receiveShadow=true;scene.add(n);return n};
const box=(w,h,d,m,x,y,z,o)=>add(new T.BoxGeometry(w,h,d),m,x,y,z,o),cyl=(a,b,h,m,x,y,z,o)=>add(new T.CylinderGeometry(a,b,h,40),m,x,y,z,o),ball=(r,m,x,y,z,o)=>add(new T.SphereGeometry(r,28,18),m,x,y,z,o);
const loader=new T.TextureLoader();const images={};
const load=n=>loader.loadAsync(new URL(n+'.webp',document.baseURI).href).then(t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;images[n]=t});
// a real cake photo standing on a shelf or stand, base at y
function cake(n,x,y,z,w){const t=images[n],h=w*t.image.height/t.image.width;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.02,color:0xe9dfd6}));m.position.set(x,y+h*.47,z);scene.add(m);return h}
function stand(x,y,z,r,col){const m=M(col,{roughness:.3,metalness:.2});cyl(r*.45,r*.5,.025,m,x,y+.012,z);cyl(r*.09,r*.14,.14,m,x,y+.09,z);cyl(r,r,.022,m,x,y+.17,z);return y+.181}
function loaf(x,y,z,s){const m=M(shade('#b9772f',(R()-.5)*.1),{roughness:.65});add(new T.CapsuleGeometry(.075*s,.2*s,8,20),m,x,y+.065*s,z,{r:[0,R()*.6-.3,Math.PI/2],s:[1,1,.95]});for(let i=-1;i<2;i++)box(.012*s,.008,.11*s,M('#e9bd7a'),x+i*.07*s,y+.138*s,z,{r:[0,.5,0]})}
function basket(x,y,z){const m=M('#9a6a36',{roughness:.9});cyl(.24,.19,.15,m,x,y+.075,z);add(new T.TorusGeometry(.24,.022,10,40),m,x,y+.15,z,{r:[Math.PI/2,0,0]});for(let i=0;i<7;i++){const a=i*.9;add(new T.CapsuleGeometry(.035,.34,6,14),M(shade('#c58a3e',(R()-.5)*.1)),x+Math.cos(a)*.1,y+.27+R()*.05,z+Math.sin(a)*.08,{r:[R()*.4-.2,0,R()*.9-.45]})}}
function jar(x,y,z,c){cyl(.075,.075,.17,M(c,{roughness:.8}),x,y+.09,z);cyl(.082,.082,.2,new T.MeshPhysicalMaterial({color:0xffffff,roughness:.05,transparent:true,opacity:.22}),x,y+.1,z,{cast:false});cyl(.06,.06,.035,M('#8a5a36'),x,y+.217,z)}
function cupcakes(x,y,z,cols){cols.forEach((c,i)=>{const dx=x+i*.15;cyl(.052,.04,.07,M('#e8d2b0'),dx,y+.035,z);ball(.056,M(c,{roughness:.5}),dx,y+.085,z,{s:[1,.75,1]});ball(.014,M('#a3172a',{roughness:.25}),dx,y+.135,z)})}
function lamp(x,y,z,col,shadeCol){cyl(.006,.006,1.2,M('#2b1a10'),x,y+.66,z,{cast:false});add(new T.ConeGeometry(.19,.16,40,1,true),M(shadeCol,{side:T.DoubleSide,roughness:.4,metalness:.3}),x,y+.05,z,{cast:false});ball(.05,new T.MeshBasicMaterial({color:0xfff0c4}),x,y-.03,z,{cast:false});const l=new T.PointLight(col,1.1,3.2,1.6);l.position.set(x,y-.1,z+.1);scene.add(l)}
function frame(x,y,z,n,w,h){box(w+.08,h+.08,.04,M('#c9a15f',{roughness:.35,metalness:.5}),x,y,z);const t=images[n].clone();t.needsUpdate=true;add(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,color:0xd9d0c8}),x,y,z+.025,{cast:false})}
function sign(x,y,z,w,text,bg,fg){const h=w*.24;const t=tex(1024,246,(g,W,H)=>{g.fillStyle=bg;g.beginPath();g.roundRect(0,0,W,H,60);g.fill();g.strokeStyle=fg;g.lineWidth=6;g.beginPath();g.roundRect(18,18,W-36,H-36,46);g.stroke();g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font='600 104px Georgia, serif';g.fillText(text,W/2,H/2+4,W-90)});return add(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,transparent:true,roughness:.6}),x,y,z,{cast:false})}
let gardenTex;const gardenTime={value:0};
function canvasTex(w,h,draw){const t=tex(w,h,draw);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return t}
function leafy(g,x,y,rx,ry,base,n,size){const blob=(X,Y,r,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(X,Y,r,r*.62,R()*3,0,7);g.fill()};
 for(let i=0;i<n;i++){const a=R()*6.3,d=Math.sqrt(R()),X=x+Math.cos(a)*d*rx,Y=y+Math.sin(a)*d*ry,light=(-(X-x)/rx*.5-(Y-y)/ry)*.5+(i/n-.5)*.55;blob(X,Y,size*(.6+R()*.8),shade(base,light*.24+(R()-.5)*.07))}}
function tree(g,x,ground,s,base){g.strokeStyle='#6b4426';g.lineCap='round';const limb=(x0,y0,x1,y1,w)=>{g.lineWidth=w;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo((x0+x1)/2,y0-(y0-y1)*.35,x1,y1);g.stroke()};
 limb(x,ground,x,ground-110*s,22*s);limb(x,ground-80*s,x-48*s,ground-165*s,10*s);limb(x,ground-92*s,x+52*s,ground-170*s,9*s);
 g.strokeStyle='rgba(255,214,150,.35)';limb(x-5*s,ground,x-5*s,ground-105*s,5*s);
 for(const [dx,dy,r] of [[-55,-170,52],[55,-178,50],[0,-220,66],[-18,-160,46],[26,-150,40]])leafy(g,x+dx*s,ground+dy*s,r*s,r*.8*s,base,Math.round(190*s),8*s)}
function garden(){return gardenTex||=[
 canvasTex(512,640,(g,W,H)=>{const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'#8ecbf2');q.addColorStop(.55,'#dff1f4');q.addColorStop(.75,'#ffe9bd');g.fillStyle=q;g.fillRect(0,0,W,H);
  const sun=g.createRadialGradient(390,150,6,390,150,150);sun.addColorStop(0,'rgba(255,250,222,1)');sun.addColorStop(.2,'rgba(255,236,170,.55)');sun.addColorStop(1,'rgba(255,236,170,0)');g.fillStyle=sun;g.fillRect(0,0,W,H);
  for(const [x,y,s] of [[110,130,1],[330,240,.7],[210,70,.55]])for(let i=0;i<22;i++){g.fillStyle='rgba(255,255,255,.32)';g.beginPath();g.ellipse(x+(R()-.5)*130*s,y+(R()-.5)*26*s,30*s+R()*20*s,18*s,0,0,7);g.fill()}
  for(const [y,amp,col] of [[365,34,'#a9c9cf'],[405,28,'#93b9a4'],[455,22,'#80a878']]){g.fillStyle=col;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=16)g.lineTo(x,y+Math.sin(x*.012+y)*amp+Math.sin(x*.04)*6);g.lineTo(W,H);g.fill();
   for(let i=0;i<16;i++){const x=R()*W;leafy(g,x,y+Math.sin(x*.012+y)*amp+Math.sin(x*.04)*6,16,19,col,40,5)}}}),
 canvasTex(512,640,(g,W,H)=>{g.fillStyle='#79a552';g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=16)g.lineTo(x,505+Math.sin(x*.02)*10);g.lineTo(W,H);g.fill();for(let i=0;i<900;i++){g.strokeStyle=shade('#79a552',(R()-.5)*.2);g.lineWidth=1.5;const x=R()*W,y=515+R()*125;g.beginPath();g.moveTo(x,y);g.lineTo(x+(R()-.5)*5,y-7-R()*7);g.stroke()}
  tree(g,120,545,1.15,'#5c8f45');tree(g,405,520,.9,'#6f9d46');for(let i=0;i<70;i++){g.fillStyle=R()<.5?'#f39a3d':'#ffd36a';const x=(R()<.6?120:405)+(R()-.5)*150,y=330+R()*110;g.beginPath();g.arc(x,y,3.4,0,7);g.fill()}}),
 canvasTex(512,640,(g,W,H)=>{for(let x=8;x<W;x+=46){g.fillStyle='#fbf3e2';g.beginPath();g.roundRect(x,505,22,135,[11,11,0,0]);g.fill();g.fillStyle='rgba(120,90,60,.22)';g.fillRect(x+16,515,6,125)}g.fillStyle='#f3e7d0';g.fillRect(0,540,W,14);g.fillRect(0,590,W,14);
  for(const [x,y,r] of [[40,590,70],[215,622,55],[330,615,62],[480,585,76]]){leafy(g,x,y,r,r*.72,'#4f8040',240,9);for(let i=0;i<18;i++){const X=x+(R()-.5)*r*1.6,Y=y-R()*r*.6,c=['#e9607a','#ffd0dc','#fff6e6','#f2a93c'][Math.floor(R()*4)];g.fillStyle=c;for(let p=0;p<5;p++){g.beginPath();g.arc(X+Math.cos(p*1.256)*5,Y+Math.sin(p*1.256)*5,4,0,7);g.fill()}g.fillStyle='#8a4a10';g.beginPath();g.arc(X,Y,2.4,0,7);g.fill()}}
  for(let i=0;i<110;i++){const x=R()<.5?R()*130:W-R()*90,y=R()*(x<180?110:90)+(R()<.5?0:20);g.fillStyle=shade('#4d7c36',(R()-.5)*.22);g.beginPath();g.ellipse(x,y,15,7,R()*3,0,7);g.fill()}})]}
function gardenView(x,y,z,w,h){const [far,mid,near]=garden();return new T.ShaderMaterial({uniforms:{far:{value:far},mid:{value:mid},near:{value:near},time:gardenTime,centre:{value:new T.Vector2(x,y)},size:{value:new T.Vector2(w,h)}},
 vertexShader:'varying vec3 vW;void main(){vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:`uniform sampler2D far,mid,near;uniform float time;uniform vec2 centre,size;varying vec3 vW;
 vec2 at(float depth,float grow,float sway){vec3 d=vW-cameraPosition;vec2 p=vW.xy+d.xy/max(-d.z,.001)*depth;vec2 u=(p-centre)/(size*grow)+.5;u.x+=sin(time*.9+u.y*7.)*sway*u.y;return clamp(u,.002,.998);}
 void main(){vec3 c=texture2D(far,at(.9,1.7,0.)).rgb;vec4 m=texture2D(mid,at(.38,1.3,.006));c=mix(c,m.rgb,m.a);vec4 n=texture2D(near,at(.12,1.08,.004));c=mix(c,n.rgb,n.a);gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`})}
function windowArch(x,y,z,w,h,frameCol){const s=new T.Shape();const r=w/2;s.moveTo(-r,-h/2);s.lineTo(r,-h/2);s.lineTo(r,h/2-r);s.absarc(0,h/2-r,r,0,Math.PI);s.lineTo(-r,-h/2);add(new T.ShapeGeometry(s,40),gardenView(x,y,z,w,h),x,y,z,{cast:false});const f=M(frameCol,{roughness:.45});for(const dx of [-r,0,r])box(.032,h-r,.08,f,x+dx,y-r/2,z+.035);for(const dy of [-h/2,0,h/2-r])box(w+.06,.034,.09,f,x,y+dy,z+.035);add(new T.TorusGeometry(r,.032,12,48,Math.PI),f,x,y+h/2-r,z+.035);add(new RoundedBoxGeometry(w+.2,.055,.18,3,.016),f,x,y-h/2-.03,z+.08)}
const shelf=(x,y,z,w,m)=>{box(w,.04,.26,m,x,y-.02,z);for(const s of [-w/2+.1,w/2-.1])box(.035,.12,.2,m,x+s,y-.1,z-.03)};
let flames=[],motes,herBoard;const HERS=5.9,HOME={x:HERS,z:-.22};
const TOP=.8,BACK=0;
function table(){const walnut=M('#ffffff',{...pbr(512,woodPaint('#7d4a28',5,false),1,1,2),roughness:.75}),dark=M('#5a321b',{roughness:.6}),top=M('#ffffff',{...pbr(512,marble,2.4,.6,.5),roughness:.55,metalness:.02}),brass=M('#d9b066',{roughness:.22,metalness:.9}),z=BACK+.35;
 add(new RoundedBoxGeometry(3.5,.065,.76,4,.022),top,HERS,TOP-.033,z);
 box(3.42,.018,.72,brass,HERS,TOP-.074,z);
 box(3.36,TOP-.17,.58,dark,HERS,(TOP-.17)/2+.085,z);
 // fluted front: rounded walnut slats between two posts
 for(let x=-1.56;x<=1.561;x+=.065)cyl(.031,.031,TOP-.24,walnut,HERS+x,(TOP-.24)/2+.12,BACK+.64,{cast:false});
 for(const s of [-1.65,1.65]){add(new RoundedBoxGeometry(.13,TOP-.08,.66,3,.02),walnut,HERS+s,(TOP-.08)/2,z);add(new RoundedBoxGeometry(.15,.05,.69,3,.012),brass,HERS+s,.1,z)}
 for(const y of [TOP-.105,.105])add(new RoundedBoxGeometry(3.24,.05,.05,3,.012),walnut,HERS,y,BACK+.665);
 box(3.28,.07,.6,dark,HERS,.035,z-.02);
 for(const s of [-1.35,-.45,.45,1.35]){const sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(.08,0);sh.quadraticCurveTo(.07,-.1,0,-.16);sh.lineTo(0,0);const g=new T.ExtrudeGeometry(sh,{depth:.045,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:2});g.rotateY(-Math.PI/2);add(g,brass,HERS+s+.022,TOP-.082,BACK+.69,{cast:false})}
 cyl(.012,.012,3.4,brass,HERS,.16,BACK+.74,{r:[0,0,Math.PI/2]});for(const s of [-1.5,-.5,.5,1.5])box(.02,.02,.08,brass,HERS+s,.16,BACK+.705)}

// ingredients: simple shapes, with names on the containers so they read even when soft
const label=(text,bg,fg)=>tex(256,128,g=>{g.fillStyle=bg;g.fillRect(0,0,256,128);g.strokeStyle=fg;g.lineWidth=5;g.strokeRect(8,8,240,112);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font='700 52px Georgia, serif';g.fillText(text,128,68,220)});
const tag=(text,x,y,z,w,bg='#fff3dc',fg='#4a2015')=>add(new T.PlaneGeometry(w,w/2),new T.MeshStandardMaterial({map:label(text,bg,fg),roughness:.8}),x,y,z,{cast:false});
function sack(x,y,z,text,s=1){const m=M('#e4d3b4',{roughness:.95});cyl(.11*s,.13*s,.27*s,m,x,y+.135*s,z);add(new T.TorusGeometry(.1*s,.022*s,10,30),m,x,y+.27*s,z,{r:[Math.PI/2,0,0]});ball(.085*s,M('#fffdf6',{roughness:1}),x,y+.265*s,z,{s:[1,.45,1]});tag(text,x,y+.14*s,z+.132*s,.17*s)}
function pot(x,y,z,c,text,s=1){cyl(.085*s,.085*s,.2*s,M(c,{roughness:.55}),x,y+.1*s,z);cyl(.092*s,.092*s,.03*s,M('#8a5a36'),x,y+.215*s,z);if(text)tag(text,x,y+.1*s,z+.088*s,.14*s)}
function bowlOf(x,y,z,r,col,bit,n,size,shape){add(new T.SphereGeometry(r,32,16,0,Math.PI*2,Math.PI/2,Math.PI/2),M(col,{side:T.DoubleSide,roughness:.3,metalness:.25}),x,y+r*.8,z,{s:[1,.8,1]});const m=M(bit,{roughness:.5});for(let i=0;i<n;i++){const a=R()*7,d=Math.sqrt(R())*r*.75,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d,Y=y+r*.72+R()*r*.18+(1-d/r)*r*.12;if(shape==='nut')add(new T.TorusGeometry(size,size*.5,8,14,Math.PI*1.2),m,X,Y,Z,{r:[R()*3,R()*3,R()*3]});else ball(size,m,X,Y,Z,{s:shape==='long'?[1.7,.8,.8]:[1,.9,1],r:[0,R()*3,0]})}}
function eggsBowl(x,y,z){bowlOf(x,y,z,.13,'#fff3dc','#f0ddbd',0,.04);for(const [dx,dz,dy] of [[-.06,0,0],[.02,-.03,0],[.07,.02,0],[-.01,.04,0],[.01,0,.035]])ball(.04,M('#edcfa6',{roughness:.45}),x+dx,y+.1+dy,z+dz,{s:[1,1.3,1]})}
function bottle(x,y,z){const m=M('#fffaf0',{roughness:.2});cyl(.06,.065,.21,m,x,y+.105,z);cyl(.03,.06,.07,m,x,y+.245,z);cyl(.034,.034,.025,M('#b4583a'),x,y+.29,z);tag('MILK',x,y+.11,z+.068,.1)}
function butter(x,y,z){box(.24,.02,.13,M('#fffaf4',{roughness:.3}),x,y+.01,z);box(.17,.075,.085,M('#ffd76a',{roughness:.4}),x,y+.058,z);tag('BUTTER',x,y+.058,z+.044,.13)}
function whisk(x,y,z){const m=M('#c9ced2',{roughness:.25,metalness:.9});for(let i=0;i<5;i++)add(new T.TorusGeometry(.055,.005,6,28),m,x,y+.075,z,{r:[0,i*Math.PI/5,0],s:[1,1.35,1]});cyl(.016,.016,.15,M('#6d3d22'),x,y+.21,z)}
function choc(x,y,z){for(let k=0;k<3;k++){const m=M('#4a2313',{roughness:.35});box(.2,.028,.11,m,x+k*.015,y+.016+k*.032,z,{r:[0,(k-1)*.14,0]});for(let i=-1;i<2;i++)box(.052,.008,.08,m,x+k*.015+i*.062,y+.033+k*.032,z,{r:[0,(k-1)*.14,0]})}}
function tray(x,y,z){box(.4,.018,.24,M('#9aa0a3',{roughness:.35,metalness:.85}),x,y+.009,z);for(let i=0;i<3;i++)for(let j=0;j<2;j++){const X=x-.12+i*.12,Z=z-.055+j*.11;ball(.042,M('#d9a865',{roughness:.8}),X,y+.035,Z,{s:[1,.55,1]});for(let c=0;c<4;c++)ball(.009,M('#3a1a0a'),X+(R()-.5)*.05,y+.06,Z+(R()-.5)*.05)}}
function cutters(x,y,z){const m=M('#d2a85c',{roughness:.3,metalness:.8});add(new T.TorusGeometry(.065,.012,8,5),m,x,y+.075,z);add(new T.TorusGeometry(.06,.012,8,40),m,x+.16,y+.07,z);add(new T.TorusGeometry(.07,.012,8,3),m,x+.31,y+.055,z,{r:[0,0,Math.PI/2]})}

function kitchen(){
 const wood=M('#ffffff',{...pbr(512,woodPaint('#a5672f',8),1,1,2.2),roughness:.9}),sage=M('#8fa98c',{roughness:.65}),sageDk=M('#7b957a',{roughness:.7}),cream=M('#fff3dc',{roughness:.6}),copper=M('#c9834f',{roughness:.28,metalness:.85}),brass=M('#d2a85c',{roughness:.3,metalness:.8}),iron=M('#2f2a28',{roughness:.5,metalness:.5});
 scene.background=new T.Color('#e9d3b4');
 box(20,5,.1,M('#ffffff',{...pbr(256,(c,h,q,S)=>{plaster('#f1ddbf')(c,S,S);for(let i=0;i<1500;i++){h.fillStyle=`rgba(${R()<.5?'255,255,255':'0,0,0'},.12)`;h.beginPath();h.arc(R()*S,R()*S,1+R()*5,0,7);h.fill()}},18,4,1.4),roughness:.95}),1.5,1.5,-.95);
 // tiled floor and ceiling beams give the camera something to travel past
 const floor=pbr(512,(c,h,q,S)=>{h.fillStyle=grey(30);h.fillRect(0,0,S,S);const w=S/4;for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.fillStyle=shade((i+j)%2?'#b4583a':'#ecd7b8',(R()-.5)*.06);c.fillRect(i*w,j*w,w,w);for(let k=0;k<70;k++){c.fillStyle=`rgba(${R()<.5?'255,240,220':'90,40,20'},.12)`;c.beginPath();c.arc(i*w+R()*w,j*w+R()*w,R()*3,0,7);c.fill()}c.strokeStyle='#c9ab8a';c.lineWidth=5;c.strokeRect(i*w,j*w,w,w);bevel(h,i*w+3,j*w+3,w-6,w-6,4);q.fillStyle=grey(90+R()*50);q.fillRect(i*w,j*w,w,w)}},17,6,2);
 add(new T.PlaneGeometry(20,7),M('#ffffff',{...floor,roughness:.8}),1.5,0,1.5,{r:[-Math.PI/2,0,0],cast:false});
 for(const x of [-2.6,2.4])box(.14,.12,3,wood,x,2.28,.4,{cast:false});box(20,.14,.18,wood,1.5,2.24,-.82);
 // sage cupboards with an oak top along the whole wall
 for(const [x0,x1] of [[-6,HERS-1.15],[HERS+1.15,9]]){box(x1-x0,.82,.3,sage,(x0+x1)/2,.41,-.76);box(x1-x0+.04,.05,.38,wood,(x0+x1)/2,.845,-.73)}
 const {abs}=Math;for(let i=-14;i<21;i++){if(abs(i*.42+.21-HERS)<1.35)continue;box(.36,.6,.02,sageDk,i*.42+.21,.4,-.6);ball(.018,brass,i*.42+.34,.52,-.575)}
 // 1. morning window with herbs
 windowArch(-3.2,1.45,-.88,.9,1.0,'#fffaf0');
 for(const dx of [-.3,0,.3]){cyl(.07,.055,.12,M('#b4583a'),-3.2+dx,.93,-.66);for(let i=0;i<14;i++)ball(.035+R()*.02,M(shade('#5f8a4a',(R()-.5)*.15)),-3.2+dx+(R()-.5)*.14,1.02+R()*.1,-.66+(R()-.5)*.08)}
 // 2. cake corner: the board greets you first, with everything a cake needs under it
 sign(-1.72,1.86,-.82,.9,'Fresh Kitchen Bakes','#3b1d10','#f6dcae');
 shelf(-1.75,1.4,-.8,1.15,wood);pot(-2.18,1.4,-.78,'#7a4327','COCOA');pot(-1.95,1.4,-.78,'#efe3c8','SUGAR');jar(-1.72,1.4,-.78,'#c9674a');cupcakes(-1.55,1.4,-.78,['#f4a9b8','#fff3e0','#a9d6c4']);
 sack(-2.35,.87,-.68,'FLOUR',1.15);eggsBowl(-2.07,.87,-.62);bottle(-1.86,.87,-.7);butter(-1.66,.87,-.6);bowlOf(-1.38,.87,-.64,.13,'#b4583a','#c81f33',18,.032);bowlOf(-1.1,.87,-.64,.12,'#a9c9bb','#fff6e6',14,.04);whisk(-1.1,.97,-.64);
 {const top=stand(-.82,.87,-.68,.2,'#d2a85c');cake('tier0',-.82,top,-.66,.36)}
 // her counter: always part of the kitchen
 table();
 // between cakes and cookies: the day's bread
 shelf(-.1,1.35,-.8,.8,wood);loaf(-.34,1.35,-.78,1);loaf(-.08,1.35,-.78,.9);loaf(.18,1.35,-.78,1);basket(0,.87,-.68);
 // her corner, just past the sweets: the name board, jars, and the spot where she waits on her stool
 herBoard=sign(HERS,1.74,-.86,.72,'Fresh Kitchen Bakes','#3b1d10','#f6dcae');
 shelf(HERS+.62,1.28,-.8,.46,wood);jar(HERS+.54,1.28,-.78,'#efe3c8');jar(HERS+.74,1.28,-.78,'#7a4327');
 for(const dx of [-.2,0,.2])cyl(.004,.004,.2,iron,HERS+dx,2.07,-.7,{cast:false});
 lamp(HERS-1.05,1.95,-.35,0xffc47a,'#b4583a');lamp(HERS+1.05,1.95,-.35,0xffc47a,'#b4583a');
 // 3. brick oven with trays
 box(1.5,1.9,.08,M('#ffffff',{...pbr(512,(c,h,q,S)=>{c.fillStyle='#dcc4a4';c.fillRect(0,0,S,S);h.fillStyle=grey(40);h.fillRect(0,0,S,S);for(let r=0;r<16;r++)for(let i=-1;i<9;i++){const x=i*64+(r%2)*32+3,y=r*32+3;c.fillStyle=shade('#a8533a',(R()-.5)*.14);c.beginPath();c.roundRect(x,y,58,26,4);c.fill();bevel(h,x,y,58,26,4,80,200,5);for(let k=0;k<14;k++){const X=x+R()*56,Y=y+R()*24;c.fillStyle=`rgba(${R()<.5?'255,220,190':'60,20,8'},.25)`;c.fillRect(X,Y,2+R()*3,2);h.fillStyle=grey(90);h.fillRect(X,Y,3,2)}}},2,2,3),roughness:.95}),1.8,1.4,-.86);
 const stone=M('#d6bd9d',{roughness:1});add(new T.TorusGeometry(.34,.08,14,40,Math.PI),stone,1.8,1.25,-.8);for(const dx of [-.34,.34])box(.16,.36,.12,stone,1.8+dx,1.07,-.8);add(new T.CircleGeometry(.32,40,0,Math.PI),new T.MeshBasicMaterial({color:0x2a0d04}),1.8,1.25,-.805,{cast:false});box(.64,.38,.01,new T.MeshBasicMaterial({color:0x2a0d04}),1.8,1.07,-.81);
 for(const [dx,h,r,c] of [[-.16,.09,.06,0xff6a10],[-.06,.17,.07,0xff8a18],[.06,.2,.075,0xff9a22],[.16,.12,.062,0xff7412],[-.02,.1,.045,0xffd36a],[.07,.11,.04,0xffe08a]])flames.push(ball(r,new T.MeshBasicMaterial({color:c,transparent:true,opacity:.85}),1.8+dx,.92+h*.5,-.77,{s:[1,h/r,.3],cast:false}));
 const fire=new T.PointLight(0xff7a20,1.5,2.2,1.5);fire.position.set(1.8,1.1,-.5);scene.add(fire);
 bowlOf(1.15,.87,-.62,.14,'#fff3dc','#3a1a0a',60,.018);tag('CHOC CHIPS',1.15,.93,-.47,.2);choc(1.46,.87,-.62);tray(1.86,.87,-.6);{const top=stand(2.26,.87,-.66,.17,'#d2a85c');cake('cookie0',2.26,top,-.64,.3)}shelf(2.52,1.5,-.8,.66,wood);pot(2.32,1.5,-.78,'#8a5a30','BROWN SUGAR');pot(2.56,1.5,-.78,'#3b1d10',null,.9);pot(2.76,1.5,-.78,'#efe3c8','VANILLA',.85);cutters(1.02,.87,-.8);
 // 4. sweets corner: copper pans and the brass bowl
 box(1.2,.03,.03,iron,3.4,1.96,-.82);for(const [dx,r] of [[-.42,.15],[-.05,.19],[.38,.13]]){cyl(.005,.005,.14,iron,3.4+dx,1.89,-.8);add(new T.CylinderGeometry(r,r*.8,.07,40),copper,3.4+dx,1.82-r,-.78,{r:[Math.PI/2,0,0]})}
 bowlOf(2.9,.87,-.62,.12,'#d2a85c','#d9580f',46,.012,'long');tag('SAFFRON',2.9,.93,-.49,.16);pot(3.14,.87,-.7,'#f0b429','GHEE',1.15);cake('bowl',3.46,.87,-.6,.4);bowlOf(3.8,.87,-.62,.13,'#c9834f','#7fae4a',44,.022,'long');bowlOf(4.08,.87,-.64,.12,'#d2a85c','#efd9a6',26,.022,'nut');shelf(3.4,1.4,-.8,1.1,wood);pot(3.0,1.4,-.78,'#efe3c8','SUGAR');bowlOf(3.3,1.4,-.78,.1,'#d2a85c','#8fae6a',30,.012,'long');bottle(3.58,1.4,-.78);pot(3.82,1.4,-.78,'#c9674a','ROSE');
 for(const [x,y] of [[-2.55,1.86],[-1.2,1.98],[1.05,1.98],[2.85,1.9]])lamp(x,y,-.35,0xffc47a,'#b4583a');
 // flour dust hanging in the light
 const n=260,p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=(R()-.5)*8;p[i*3+1]=.6+R()*1.6;p[i*3+2]=-.6+R()*1.8}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));motes=new T.Points(g,new T.PointsMaterial({color:0xfff2d0,size:.012,transparent:true,opacity:.7}));scene.add(motes);
}

// ---- the finish: tiles, soft light and shadow, a window, growing things, a little steam
const puffs=[];
const soft=(inner,outer)=>tex(128,128,g=>{const q=g.createRadialGradient(64,64,2,64,64,64);q.addColorStop(0,inner);q.addColorStop(1,outer);g.fillStyle=q;g.fillRect(0,0,128,128)});
const fade=(top,bottom)=>tex(8,128,g=>{const q=g.createLinearGradient(0,0,0,128);q.addColorStop(0,top);q.addColorStop(1,bottom);g.fillStyle=q;g.fillRect(0,0,8,128)});
const wash=(map,x,y,z,w,h,o=1,blend)=>add(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,opacity:o,depthWrite:false,blending:blend||T.NormalBlending}),x,y,z,{cast:false});
// glazed tiles, each a slightly different shade, laid like bricks
const tiles=(cols,rows,base)=>pbr(512,(c,h,q,S)=>{c.fillStyle='#b9a58a';c.fillRect(0,0,S,S);h.fillStyle=grey(30);h.fillRect(0,0,S,S);const w=S/cols,t=S/rows;for(let j=0;j<rows;j++)for(let i=-1;i<=cols;i++){const x=i*w+(j%2)*w/2+2,y=j*t+2;c.fillStyle=shade(base,(R()-.5)*.08);c.beginPath();c.roundRect(x,y,w-4,t-4,7);c.fill();bevel(h,x,y,w-4,t-4,7,60,190,9);q.fillStyle=grey(45+R()*45);q.fillRect(x,y,w-4,t-4)}},1,1,2.6);
function backsplash(x0,x1,y0,y1){const w=x1-x0,h=y1-y0,t=tiles(4,6,'#f3ead8');for(const m of Object.values(t))m.repeat.set(w/.72,h/.54);add(new T.PlaneGeometry(w,h),M('#ffffff',{...t,roughness:.6,metalness:.05}),(x0+x1)/2,(y0+y1)/2,-.89,{cast:false});box(w,.022,.03,M('#c99a62',{roughness:.4,metalness:.3}),(x0+x1)/2,y1+.008,-.885)}
function bunch(x,y,z,leaf,flower){cyl(.004,.004,.16,M('#6a4a2a'),x,y+.08,z,{cast:false});for(let i=0;i<26;i++){const a=R()*6.3,d=R()*.07,drop=R()*.17;add(new T.ConeGeometry(.012,.09,6),M(shade(leaf,(R()-.5)*.14)),x+Math.cos(a)*d,y-drop,z+Math.sin(a)*d*.6,{r:[Math.PI+(R()-.5)*.7,0,(R()-.5)*.9],cast:false});if(flower&&i%3===0)ball(.016,M(flower),x+Math.cos(a)*d,y-drop-.04,z+Math.sin(a)*d*.6,{cast:false})}add(new T.TorusGeometry(.022,.006,6,14),M('#c9a15f'),x,y+.005,z,{r:[Math.PI/2,0,0],cast:false})}
function trail(x,y,z){cyl(.085,.062,.12,M('#b4583a',{roughness:.6}),x,y+.06,z);for(let i=0;i<34;i++){const a=R()*6.3;ball(.026+R()*.018,M(shade('#5f8a4a',(R()-.5)*.18)),x+Math.cos(a)*.09*R(),y+.14+R()*.07,z+Math.sin(a)*.06,{s:[1,.6,1],cast:false})}for(const dx of [-.085,.07,.1]){const n=7+Math.floor(R()*6);for(let i=0;i<n;i++)ball(.022-i*.0009,M(shade('#6f9a54',(R()-.5)*.14)),x+dx+Math.sin(i*1.3+dx*20)*.018,y+.09-i*.034,z+.085,{s:[1,.7,.5],cast:false})}}
function vase(x,y,z){const glaze=M('#f4efe4',{roughness:.2,metalness:.1});add(new T.LatheGeometry([[0,0],[.05,0],[.075,.05],[.07,.11],[.038,.16],[.048,.19]].map(p=>new T.Vector2(...p)),28),glaze,x,y,z);for(let i=0;i<11;i++){const a=i*2.4,d=.02+R()*.08,h=.28+R()*.13,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d*.5;const stem=add(new T.CylinderGeometry(.003,.003,h-.16,5),M('#5f7a3a'),(x+X)/2,y+.16+(h-.16)/2,(z+Z)/2,{cast:false});stem.rotation.z=(x-X)*2.4;const c=['#f2b63c','#e9785a','#fff6e6','#d94f6a'][i%4];for(let p=0;p<6;p++)ball(.017,M(c,{roughness:.6}),X+Math.cos(p)*.022,y+h,Z+Math.sin(p)*.022,{s:[1,.5,1],cast:false});ball(.012,M('#7a4a12'),X,y+h+.008,Z,{cast:false})}}
function chalk(x,y,z){box(.82,.56,.035,M('#8a5a30',{roughness:.5}),x,y,z);const t=tex(768,512,g=>{g.fillStyle='#2f3a33';g.fillRect(0,0,768,512);for(let i=0;i<500;i++){g.fillStyle='rgba(255,255,255,.025)';g.fillRect(R()*768,R()*512,R()*40,2)}g.textAlign='center';g.fillStyle='#f7e9c8';g.font='italic 700 74px Georgia, serif';g.fillText("Today's bake",384,112);g.strokeStyle='#e9b872';g.lineWidth=4;g.beginPath();g.moveTo(200,146);g.quadraticCurveTo(384,170,568,146);g.stroke();g.fillStyle='#fff';g.font='52px Georgia, serif';['Celebration cakes','Chocolate chip cookies','Indian sweets'].forEach((s,i)=>g.fillText(s,384,236+i*78));g.fillStyle='#e9b872';g.font='italic 40px Georgia, serif';g.fillText('made to order',384,478)});add(new T.PlaneGeometry(.76,.5),M('#ffffff',{map:t,roughness:.95}),x,y,z+.02,{cast:false})}
function picture(n,x,y,z,w,h){box(w+.07,h+.07,.035,M('#c9a15f',{roughness:.35,metalness:.55}),x,y,z);box(w+.025,h+.025,.01,M('#fff8ea'),x,y,z+.018);const t=images[n].clone();t.needsUpdate=true;const a=images[n].image.width/images[n].image.height,b=w/h;if(a>b){t.repeat.set(b/a,1);t.offset.set((1-b/a)/2,0)}else{t.repeat.set(1,a/b);t.offset.set(0,(1-a/b)/2)}add(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,color:0xe6ddd3}),x,y,z+.026,{cast:false})}
function steam(x,y,z){const m=soft('rgba(255,250,240,.55)','rgba(255,250,240,0)');for(let i=0;i<5;i++){const s=new T.Sprite(new T.SpriteMaterial({map:m,transparent:true,depthWrite:false,opacity:0}));s.position.set(x,y,z);scene.add(s);puffs.push({s,x,y,at:i/5})}}
const twinkle=[];
function fairy(points,z,every=.16,glow=.12){const bulb=new T.MeshBasicMaterial({color:0xffc04a,toneMapped:false}),halo=soft('rgba(255,170,60,.7)','rgba(255,170,60,0)'),pts=points.map(([x,y])=>new T.Vector3(x,y,z));const path=new T.CatmullRomCurve3(pts,false,'centripetal');scene.add(new T.Line(new T.BufferGeometry().setFromPoints(path.getPoints(points.length*14)),new T.LineBasicMaterial({color:0x4a321c})));
 const n=Math.max(2,Math.round(path.getLength()/every));for(let i=0;i<=n;i++){const p=path.getPointAt(i/n);ball(.013,bulb,p.x,p.y-.016,z,{cast:false});const sp=new T.Sprite(new T.SpriteMaterial({map:halo,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.7}));sp.position.set(p.x,p.y-.016,z+.012);sp.scale.set(glow,glow,1);scene.add(sp);twinkle.push(sp)}}
// a row of scallops from x0 to x1
const swag=(x0,x1,y,drop,span)=>{const p=[],n=Math.max(1,Math.round((x1-x0)/span));for(let i=0;i<n;i++)for(let k=0;k<6;k++)p.push([x0+(x1-x0)*(i+k/6)/n,y-drop*Math.sin(k/6*Math.PI)]);p.push([x1,y]);return p};
const halo_=(x,y,r,drop)=>{const p=[[x-r,y-drop]];for(let i=0;i<=10;i++){const a=Math.PI-i*Math.PI/10;p.push([x+Math.cos(a)*r,y+Math.sin(a)*r])}p.push([x+r,y-drop]);return p};
function fairyLights(){
 fairy(swag(-4,9.4,2.16,.11,1.25),-.6,.31,.14);
 // framing both windows
 fairy(halo_(-3.2,1.5,.54,.5),-.78,.13,.1);fairy(halo_(HERS-.57,1.41,.31,.24),-.76,.11,.08);
 // round the name boards
 fairy(swag(-2.24,-1.2,2.04,.045,.35),-.79,.1,.07);fairy(swag(HERS-.4,HERS+.4,1.9,.035,.4),-.82,.1,.07);
 // under the shelves
 for(const [x0,x1,y] of [[-2.3,-1.2,1.345],[-.48,.28,1.295],[2.2,2.84,1.445],[2.86,3.94,1.345]])fairy(swag(x0,x1,y,.03,.4),-.67,.12,.08);
 // and along the edge of her counter
 fairy(swag(HERS-1.58,HERS+1.58,TOP-.115,.06,.53),BACK+.72,.13,.09)}
function finish(){
 // tiles behind the worktops, reaching down behind her where there are no cupboards
 backsplash(-6,HERS-1.15,.87,1.2);backsplash(HERS-1.15,HERS+1.15,0,1.2);backsplash(HERS+1.15,9,.87,1.2);
 // light falls from the top, and gathers in warm pools under the lamps
 wash(fade('rgba(70,32,14,.38)','rgba(70,32,14,0)'),1.5,2.0,-.893,20,.75);
 for(const x of [-2.55,-1.2,1.05,2.85,HERS-1.05,HERS+1.05])wash(soft('rgba(255,190,110,.34)','rgba(255,190,110,0)'),x,1.62,-.88,1.2,1.15,1,T.AdditiveBlending);
 // soft shade where things meet
 for(const [x,y,w] of [[-1.75,1.4,1.2],[-.1,1.35,.85],[2.52,1.5,.7],[3.4,1.4,1.15],[HERS+.62,1.28,.5]])wash(fade('rgba(60,28,10,.34)','rgba(60,28,10,0)'),x,y-.14,-.884,w,.2);
 for(const [x0,x1] of [[-6,HERS-1.15],[HERS+1.15,9]])wash(fade('rgba(60,28,10,0)','rgba(60,28,10,.3)'),(x0+x1)/2,.92,-.882,x1-x0,.09);
 // her corner: a window with the morning in it, and its light across the wall
 windowArch(HERS-.57,1.36,-.87,.46,.56,'#fffaf0');
 for(const dx of [-.26,.26]){const m=M('#c8603f',{roughness:.9});for(let i=0;i<3;i++)cyl(.026-i*.004,.04-i*.004,.56,m,HERS-.57+dx+(dx<0?-1:1)*i*.035,1.36,-.81,{cast:false});box(.13,.03,.05,M('#c9a15f',{metalness:.6,roughness:.3}),HERS-.57+dx+(dx<0?-.035:.035),1.25,-.79)}
 {const ray=wash(soft('rgba(255,226,160,.30)','rgba(255,226,160,0)'),HERS-.2,1.25,-.6,.5,1.7,1,T.AdditiveBlending);ray.rotation.z=.62}
 vase(HERS+.67,TOP,.1);trail(HERS+.9,1.28,-.76);
 // between the treats: the day's menu, two favourites framed, and herbs hanging to dry
 chalk(-.08,1.78,-.86);picture('7',.68,1.79,-.86,.27,.34);picture('12',4.5,1.78,-.86,.3,.38);picture('22',4.92,1.72,-.86,.24,.24);
 for(const [x,f] of [[-2.72,'#c9a4d8'],[.98,null],[4.22,'#f2b63c'],[HERS+.52,'#e9785a']])bunch(x,2.04,-.66,'#7d9458',f);
 trail(-2.62,1.5,-.8);trail(3.95,1.4,-.76);
 fairyLights();
 steam(3.4,1.1,-.62);steam(HERS-1.25,1.02,-.6);
 // a copper kettle to go with one of those wisps
 {const cu=M('#c9834f',{roughness:.25,metalness:.9}),x=HERS-1.28;ball(.11,cu,x,.95,-.66,{s:[1,.85,1]});cyl(.04,.06,.03,cu,x,1.05,-.66);ball(.018,M('#3b1d10'),x,1.08,-.66);add(new T.TorusGeometry(.08,.009,8,24,Math.PI),M('#3b1d10'),x,1.02,-.66);cyl(.012,.022,.13,cu,x+.12,.97,-.66,{r:[0,0,-.9]})}
}
// everything that gently lives
function breathe(s){for(const p of puffs){const k=(s*.22+p.at)%1;p.s.position.set(p.x+Math.sin(k*7+p.at*9)*.025*k,p.y+k*.36,p.s.position.z);p.s.scale.setScalar(.05+k*.15);p.s.material.opacity=Math.sin(k*Math.PI)*.5}gardenTime.value=s;twinkle.forEach((b,i)=>b.material.opacity=.58+.22*Math.sin(s*1.7+i*2.3))}
// camera stations: where the camera stands and what it looks at
const S={home:[-.9,1.55,4.7,.1,1.12],bakes:[-1.0,1.4,3.4,-.9,1.18],about:[-1.9,1.45,3.4,-1.85,1.28],process:[1.1,1.38,3.4,1.05,1.18],services:[2.1,1.4,3.4,2.05,1.22],end:[.6,1.9,5.2,0,1.05],counter:[HERS,1.2,3.2,HERS,1.2]};
// the opening scroll: one corner per bake, drifting gently while it assembles, then walking on
const CAKE=[-1.3,1.4,3.35,-1.27,1.29],COOKIE=[1.36,1.4,3.35,1.36,1.27],SWEET=[2.87,1.4,3.35,2.87,1.27];
const H=[[0,...CAKE],[.8,...CAKE],[1.25,...COOKIE],[1.8,...COOKIE],[2.25,...SWEET],[3,...SWEET]];
const heroAt=p=>{let i=0;while(i<H.length-2&&p>H[i+1][0])i++;const a=H[i],b=H[i+1],k=Math.min(1,Math.max(0,(p-a[0])/(b[0]-a[0]))),e=k*k*(3-2*k);return a.slice(1).map((v,j)=>v+(b[j+1]-v)*e)};
window.startKitchen=async canvas=>{
 await Promise.all(['tier0','tier1','tier2','bowl','cookie0','cookie1','cookie2','7','12','22'].map(load));
 const r=new T.WebGLRenderer({canvas,antialias:true,alpha:true});r.localClippingEnabled=true;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.92;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;
 scene=new T.Scene();const pm=new T.PMREMGenerator(r);scene.environment=pm.fromScene(new RoomEnvironment()).texture;scene.environmentIntensity=.42;kitchen();finish();
 const sun=new T.DirectionalLight(0xffe3bd,1.5);sun.position.set(-2.4,3,2.2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-4.8,right:8.5,top:3,bottom:-2});sun.shadow.radius=5;sun.shadow.bias=-.0008;scene.add(sun);
 // second preview: morning at the top of the page, a warm evening at the bottom
 const morning=new T.Color(0xfff0d2),evening=new T.Color(0xff8a42),day=new T.Color('#e9d3b4'),dusk=new T.Color('#6a4452'),bulbs=[];scene.traverse(o=>{if(o.isPointLight)bulbs.push([o,o.intensity])});
 function daylight(t){sun.color.copy(morning).lerp(evening,t);sun.intensity=1.9-1.35*t;scene.environmentIntensity=.5-.3*t;r.toneMappingExposure=1-.14*t;scene.background.copy(day).lerp(dusk,t);for(const [l,i] of bulbs)l.intensity=i*(.25+2.1*t)}
 if(LIGHT)daylight(0);scene.traverse(o=>{if(o.isLight)o.layers.enable(1)});
 S.home=heroAt(0);const cam=new T.PerspectiveCamera(24,1,.1,30),cur=[...S.home],goal=[...S.home];let flight=null,still=false,size='',last=0;
 const small=matchMedia('(max-width:760px),(max-aspect-ratio:1/1)');
 const row=()=>small.matches?.37:.67,calm=matchMedia('(prefers-reduced-motion: reduce)'),baker=createBaker(scene,calm),fovFor=a=>Math.min(46,2*Math.atan(Math.tan(15*Math.PI/180)*Math.max(1,Math.pow(1.3/a,.6)))*180/Math.PI);
 let cooking=false,head=null,hook=null;const spot=new T.Vector3();
 const peekCam=new T.PerspectiveCamera(20,1,.1,20);peekCam.layers.set(1);
 const api={
  baker,cook(v){cooking=v;size=''},peek(){},
  // `state` is {el, on}: the canvas of her chat head, and how far she has turned into it
  portrait(state){head=state},
  // `fn` is called after each drawn frame, so a phone's round picture of her can be copied from it
  avatar(fn){hook=fn},
  // scroll position moves the camera from station to station
  follow(a,b,k){const e=k*k*(3-2*k);for(let i=0;i<5;i++)goal[i]=S[a][i]+(S[b][i]-S[a][i])*e},
  hero(p){const v=heroAt(p);for(let i=0;i<5;i++)goal[i]=v[i];S.home=heroAt(3)},
  below(t){const v=[...SWEET];v[1]-=.28*t;v[4]-=.4*t;for(let i=0;i<5;i++)goal[i]=v[i];S.home=v},
  light(t){if(LIGHT)daylight(t)},
  fly(name,ms){const to=[...S[name]];if(name==='counter'){// where the camera stands when you have come to see her
    const phone=small.matches,aspect=canvas.clientWidth/canvas.clientHeight,cy=1.2,cz=phone?3.25:3.4,half=phone?Math.tan(fovFor(aspect)*Math.PI/360):Math.tan(12*Math.PI/180),mid=Math.atan((TOP-cy)/(cz-BACK))-Math.atan((1-2*row())*half);
    herBoard.position.y=phone?1.62:1.66;herBoard.position.x=phone?HERS+.4:HERS+.44;
    // she stands to the left of the notebook
    const aside=(phone?.5-.34:.5-.25)*2*(cz-HOME.z)*half*aspect;to[0]=to[3]=HERS+aside;to[1]=cy;to[2]=cz;to[4]=cy+(cz+.8)*Math.tan(mid)}
    flight={from:[...cur],to,start:performance.now(),ms,name};still=false},
  back(ms){flight={from:[...cur],to:null,start:performance.now(),ms};still=false},
  rest(v){still=v}
 };
 function frame(now){requestAnimationFrame(frame);if(document.hidden||still&&!flight||!cooking&&now-last<30)return;const dt=Math.min(.1,(now-last)/1000||.03);last=now;
  const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight,k=w+'x'+h+cooking;if(k!==size){size=k;r.setPixelRatio(Math.min(devicePixelRatio||1,cooking?(small.matches?1.75:2):small.matches?1.25:1.4));r.setSize(w,h,false);cam.aspect=w/h;r.shadowMap.needsUpdate=true}
  if(flight){let t=Math.min(1,(now-flight.start)/flight.ms);const e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,to=flight.to||goal;for(let i=0;i<5;i++)cur[i]=flight.from[i]+(to[i]-flight.from[i])*e;if(!flight.to&&t>=1)flight=null}
  else for(let i=0;i<5;i++)cur[i]+=(goal[i]-cur[i])*Math.min(1,dt*2.2);
  const atCounter=flight?.name==='counter',fov=atCounter&&!small.matches?24:Math.min(46,2*Math.atan(Math.tan(15*Math.PI/180)*Math.max(1,Math.pow(1.3/cam.aspect,.6)))*180/Math.PI);
  cam.fov+=(fov-cam.fov)*Math.min(1,dt*3);cam.position.set(cur[0],cur[1],cur[2]);cam.lookAt(cur[3],cur[4],-.8);cam.updateProjectionMatrix();
  const s=now/1000;flames.forEach((f,i)=>f.scale.x=1+.18*Math.sin(s*9+i*2));motes.position.y=Math.sin(s*.25)*.08;motes.position.x=Math.sin(s*.11)*.15;if(!calm.matches)breathe(s);
  baker.step(now,dt,HOME);
  // on a phone she can leave the scene as a round "chat head": drawn on her own, without the counter, down to her hips
  let away=false;
  if(head&&head.on>.01&&baker.info.loaded){const side=180,ratio=r.getPixelRatio(),low=.4,top=1.04,need=top-low,d=need/2/Math.tan(10*Math.PI/180)*SIZE;
    baker.group.visible=true;baker.group.traverse(o=>o.layers.enable(1));peekCam.position.set(HOME.x,(low+need/2+.08)*SIZE,HOME.z+d+.16);peekCam.lookAt(HOME.x,(low+need/2)*SIZE,HOME.z+.16);peekCam.updateProjectionMatrix();
    const back=scene.background;scene.background=null;r.setClearColor(0,0);r.setViewport(0,0,side,side);r.setScissor(0,0,side,side);r.setScissorTest(true);r.clear();r.render(scene,peekCam);
    const px=Math.round(side*ratio),el=head.el;if(el.width!==px)el.width=el.height=px;const g=el.getContext('2d');g.clearRect(0,0,px,px);g.drawImage(canvas,0,canvas.height-px,px,px,0,0,px,px);
    scene.background=back;r.setScissorTest(false);r.setViewport(0,0,w,h);away=true}
  if(away)baker.group.visible=false;
  r.render(scene,cam);
  if(hook){cam.updateMatrixWorld();hook(dt,canvas,y=>{spot.set(HOME.x,y,HOME.z).project(cam);return{x:(spot.x+1)/2*w,y:(1-spot.y)/2*h}})}}
 r.shadowMap.needsUpdate=true;requestAnimationFrame(frame);
 // she comes in quietly once the page itself is done
 const fetchHer=()=>setTimeout(()=>baker.load(),300);if(document.readyState==='complete')fetchHer();else addEventListener('load',fetchHer,{once:true});
 return api};
