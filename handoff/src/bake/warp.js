// Reshapes the front of the head so its front view lands on the reference picture's measurements.
// Coordinates are pixels of the reference close-up (1260 square): eye midline x 628.5, eye line y 594, 6859 px per model unit.
const K=6859,CX=628.5,CY=594;
export const px=(x,y)=>[(x-CX)/K,.8417-(y-CY)/K];
// [model x,y] -> [reference x,y] for the left half; mirrored for the right
const PAIRS=[
 // mouth
 [[428,920],[400,945]],[[530,958],[515,993]],[[628,968],[628,1005],1],[[628,943],[628,968],1],[[628,1005],[628,1058],1],[[505,985],[478,1030]],
 // chin and jaw outline
 [[628,1188],[628,1244],1],[[520,1170],[468,1226]],[[400,1110],[330,1150]],[[290,1018],[205,1022]],[[230,940],[160,945]],[[190,850],[135,850]],[[175,740],[122,745]],[[170,640],[122,640]],[[185,480],[150,470]],
 // brows
 [[500,385],[505,355]],[[390,372],[398,328]],[[290,400],[275,362]],[[218,458],[190,438]],
 // nose (already right)
 [[505,822],[500,822]],[[628,800],[628,802],1],[[628,884],[628,890],1],
 // stays put: eye openings, forehead, collar
 [[238,597],[238,597]],[[492,645],[492,645]],[[375,510],[375,510]],[[385,668],[385,668]],[[628,600],[628,600],1],[[628,250],[628,250],1],[[300,230],[300,230]],[[628,90],[628,90],1],[[430,1290],[430,1290]],[[628,1300],[628,1300],1]];
const P=[],D=[];
for(const [a,b,mid] of PAIRS){const p=px(...a),q=px(...b);P.push(p);D.push([q[0]-p[0],q[1]-p[1]]);if(!mid){P.push([-p[0],p[1]]);D.push([p[0]-q[0],q[1]-p[1]])}}
const U=r2=>r2<1e-14?0:r2*Math.log(r2*1e4)/2,n=P.length,m=n+3;
const A=[...Array(m)].map(()=>new Array(m+2).fill(0));
for(let i=0;i<n;i++){for(let j=0;j<n;j++)A[i][j]=U((P[i][0]-P[j][0])**2+(P[i][1]-P[j][1])**2)+(i===j?2e-5:0);const row=[1,P[i][0],P[i][1]];for(let k=0;k<3;k++)A[i][n+k]=A[n+k][i]=row[k];A[i][m]=D[i][0];A[i][m+1]=D[i][1]}
for(let c=0;c<m;c++){let p=c;for(let r=c+1;r<m;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;[A[c],A[p]]=[A[p],A[c]];for(let r=0;r<m;r++)if(r!==c){const f=A[r][c]/A[c][c];if(f)for(let k=c;k<m+2;k++)A[r][k]-=f*A[c][k]}}
const W=A.map((r,i)=>[r[m]/r[i],r[m+1]/r[i]]);
export const shift=(x,y)=>{let dx=W[n][0]+W[n+1][0]*x+W[n+2][0]*y,dy=W[n][1]+W[n+1][1]*x+W[n+2][1]*y;for(let i=0;i<n;i++){const u=U((x-P[i][0])**2+(y-P[i][1])**2);dx+=W[i][0]*u;dy+=W[i][1]*u}return[dx,dy]};
const ss=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)};
export function warpHead(mesh){const g=mesh.geometry,p=g.attributes.position,J=g.attributes.skinIndex,S=g.attributes.skinWeight,bones=mesh.skeleton.bones;let moved=0,max=0;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);let h=0;for(let c=0;c<4;c++)if(/Head/.test(bones[J.getComponent(i,c)].name))h+=S.getComponent(i,c);
  const w=Math.max(h,ss(.752,.762,y)*ss(0,.03,z))*ss(-.035,.025,z)*ss(.73,.75,y)*(1-ss(.93,.97,y))*(1-ss(.10,.13,Math.abs(x)));if(w<=0)continue;const [dx,dy]=shift(x,y);p.setXYZ(i,x+dx*w,y+dy*w,z);moved++;max=Math.max(max,Math.hypot(dx,dy)*w)}
 p.needsUpdate=true;g.computeBoundingSphere();console.log('warped',moved,'max',max.toFixed(4))}
