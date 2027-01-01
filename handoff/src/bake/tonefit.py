# Fit a soft colour map (reference / render) on plain skin only; very blurred, so no picture detail carries over.
import json,numpy as np
from PIL import Image,ImageDraw,ImageFilter
ref=np.array(Image.open('/tmp/m/laugh.png').convert('RGB')).astype(float); mod=np.array(Image.open('/tmp/m/v-front.png').convert('RGB')).astype(float)
H,W=1260,1260
face=Image.new('L',(W,H),0);d=ImageDraw.Draw(face)
d.polygon([(260,390),(330,300),(470,240),(640,180),(772,120),(880,200),(990,300),(1060,420),(1095,560),(1110,700),(1095,900),(1040,1060),(890,1190),(740,1265),(520,1265),(370,1190),(220,1060),(165,900),(150,700),(170,540),(200,450)],fill=255)
for e in [(190,450,540,720),(717,450,1070,720),(360,905,900,1180)]: d.ellipse(e,fill=0)
face=np.array(face)>0
def skin(a):
    r,g,b=a[...,0],a[...,1],a[...,2];l=.3*r+.59*g+.11*b
    return (r-g>30)&(r-b>45)&(l>85)&(l<205)
def grow(m,n): return np.array(Image.fromarray((~m).astype(np.uint8)*255).filter(ImageFilter.MaxFilter(n)))==0
m=face&grow(skin(ref),9)&grow(skin(mod),9)
def blur(a,s):
    a=a.astype(np.float64)
    r=int(round(s))
    for _ in range(3):
        for ax in (0,1):
            pad=[(0,0),(0,0)]; pad[ax]=(r+1,r); c=np.cumsum(np.pad(a,pad,mode='edge'),axis=ax); n=a.shape[ax]
            a=(np.take(c,range(2*r+1,2*r+1+n),axis=ax)-np.take(c,range(0,n),axis=ax))/(2*r+1)
    return a
def lblur(a,s): return blur(a*m,s)
wt=blur(m.astype(float),22); wide=blur(m.astype(float),90)
out=[]
for e in range(3):
    A=lblur(ref[...,e],22); B=lblur(mod[...,e],22); A2=lblur(ref[...,e],90); B2=lblur(mod[...,e],90)
    near=A/np.maximum(B,1e-3); far=A2/np.maximum(B2,1e-3); k=np.clip(wt/.35,0,1)
    out.append(np.clip(near*k+far*(1-k),.78,1.25))
R=np.stack(out,-1); step=15
M=R[::step,::step]
try: old=json.load(open('/tmp/m/b/tonemap.json'))
except Exception: old=None
if old:
    M=np.clip(M*np.array(old['m']).reshape(M.shape),.7,1.4)
json.dump(dict(x0=0,y0=0,step=step,nx=M.shape[1],ny=M.shape[0],m=[[round(float(v),3) for v in c] for c in M.reshape(-1,3)]),open('/tmp/m/b/tonemap.json','w'))
print('mean abs skin difference',float(np.abs(lblur(ref.mean(-1),6)-lblur(mod.mean(-1),6))[m].mean()),'per channel',[float((ref[...,e]-mod[...,e])[m].mean()) for e in range(3)])
