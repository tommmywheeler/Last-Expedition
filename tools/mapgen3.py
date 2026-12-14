# Three Fingers, version 3: a 1000 x 1000 m valley built from the user's Meshy rock kit (models/rockkit.js).
#   ground : smooth snow (a heightfield, drawn with smooth shading): rolling valley floor, mountain slopes rising
#            to a ring of ridges round the edge, a raised plateau in the north-east, a long snowy shoulder under the lookout
#   rock   : kit pieces placed, scaled, turned and half-buried: the lookout (a terraced mesa, a stepped tower on top,
#            two spires beside it - the three fingers), the plateau's cliff wall, peaks along the ridges, outcrops and
#            boulders in the valley, an arch over the river
#   water  : a stream on the plateau, a waterfall off its cliff into a pool, a river winding south-west into a lake,
#            and out through the south ridge
#   house  : the user's lookout cabin (unchanged) on the top of the tallest finger - the highest point of the map
import numpy as np, json, base64, math, sys, re
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
rng=np.random.default_rng(3)
HALF=500.;CELL=2.0;N=int(2*HALF/CELL)
gx=np.linspace(-HALF,HALF,N+1);X,Z=np.meshgrid(gx,gx)
KIT=json.loads(re.search(r'window\.ROCKKIT=(.*);\s*$',open('models/rockkit.js').read(),re.S).group(1))
KN=list(KIT.keys())
def kit_tris(name):
  return np.frombuffer(base64.b64decode(KIT[name]['r']),np.float32).reshape(-1,3,3)
# ---------------- noise ----------------
def vnoise(x,z):
  xi=np.floor(x).astype(int);zi=np.floor(z).astype(int);xf=x-xi;zf=z-zi
  h=lambda i,j:(np.sin((i*127.1+j*311.7))*43758.5453)%1.0
  u=xf*xf*(3-2*xf);v=zf*zf*(3-2*zf)
  return (h(xi,zi)*(1-u)+h(xi+1,zi)*u)*(1-v)+(h(xi,zi+1)*(1-u)+h(xi+1,zi+1)*u)*v
def fbm(x,z,f,o=4):
  s=0;a=1;t=0
  for i in range(o): s+=a*vnoise(x*f*2**i+i*17.3,z*f*2**i-i*9.1);t+=a;a*=.5
  return s/t
def ridged(x,z,f,o=4):
  s=0;a=1;t=0
  for i in range(o): n=1-abs(vnoise(x*f*2**i+i*5.7,z*f*2**i+i*3.3)*2-1);s+=a*n*n;t+=a;a*=.5
  return s/t
def sstep(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def gi(x,z): return int(np.clip(round((z+HALF)/CELL),0,N)),int(np.clip(round((x+HALF)/CELL),0,N))
# ---------------- the ground ----------------
LK=np.array([-150.,-160.])                     # the lookout
SE=np.array([.5,.866])                        # the side its shoulder runs down (toward the valley and the start)
LIPA=np.array([175.,-345.]);LIPB=np.array([370.,-150.])   # the north-east plateau's edge: a cliff along this line
LIPN=np.array([-(LIPB-LIPA)[1],(LIPB-LIPA)[0]]);LIPN/=np.linalg.norm(LIPN)
if np.dot(LIPN,[1,-1])<0: LIPN=-LIPN          # LIPN points back onto the plateau (north-east)
PLAT=46.
def ground(x,z):
  dr=DR
  valley=3+30*sstep(14,230,dr)**1.25                                              # climbs away from the river
  hills=46*np.clip(ridged(x-500,z+200,1/260.,4)-.35,0,1)**1.4*sstep(50,230,dr)     # ridges and spurs between
  base=valley+hills+4*fbm(x+40,z-90,1/110.)
  dunes=.7*ridged(x*.8+z*.6,z*.8-x*.6,1/45.,2)+.35*fbm(x,z,1/15.)                 # wind-blown drifts
  r6=(np.abs(x)**6+np.abs(z)**6)**(1/6);ed=HALF-r6;th=np.arctan2(z,x)
  north=np.clip(-np.sin(th),0,1);south=np.clip(np.sin(th),0,1)
  A=(55+28*north-14*south)*(.6+.55*ridged(x+300,z,1/130.,4))
  rim=A*sstep(220,12,ed)**1.25
  dx,dz=x-LK[0],z-LK[1]
  dome=30*np.exp(-(np.hypot(dx,dz)/150)**2)
  shoulder=0*dome
  p=np.stack([x-LIPA[0],z-LIPA[1]],-1);sdp=p[...,0]*LIPN[0]+p[...,1]*LIPN[1]
  along=(p[...,0]*(LIPB-LIPA)[0]+p[...,1]*(LIPB-LIPA)[1])/np.sum((LIPB-LIPA)**2)
  plat=PLAT*sstep(-2,5,sdp)*sstep(-.35,.05,along)*sstep(1.35,.95,along)+5*(fbm(x,z,1/40.)-.5)*sstep(0,20,sdp)
  hills=0
  return np.maximum.reduce([base,rim,dome,plat])+dunes
def chaikin(p,n=4):
  p=np.array(p,float)
  for _ in range(n):
    q=[p[0]]
    for a,b in zip(p[:-1],p[1:]): q+= [a*.75+b*.25,a*.25+b*.75]
    q.append(p[-1]);p=np.array(q)
  return p
def resample(p,step=2.):
  d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];t=np.arange(0,d[-1],step)
  return np.stack([np.interp(t,d,p[:,0]),np.interp(t,d,p[:,1])],1)
LP=LIPA+(LIPB-LIPA)*.48                                   # where the water goes over
UP=resample(chaikin([[338,-410],[318,-380],[292,-350],[300,-312],LP+LIPN*20,LP+LIPN*2]))
POOL=LP-LIPN*30
DOWN=resample(chaikin([POOL,POOL-LIPN*30+[-10,10],[190,-120],[140,-40],[172,40],[120,120],[40,165],[-40,200],[-95,225]]))
LAKE=np.array([-160.,240.]);LRX,LRZ=95.,62.
OUTR=resample(chaikin([[-225,265],[-260,320],[-250,380],[-300,440],[-330,520]]))
from scipy.spatial import cKDTree as _KD
_rp=np.r_[DOWN,OUTR];_d,_=_KD(_rp).query(np.stack([X.ravel(),Z.ravel()],1));DR=_d.reshape(X.shape)
DR=np.minimum(DR,np.maximum(0,(np.hypot((X-LAKE[0])/LRX,(Z-LAKE[1])/LRZ)-1)*75))
H=ground(X,Z)
# ---------------- the river ----------------
def hat(p): return np.array([H[gi(x,z)] for x,z in p])
WL_up=np.minimum.accumulate(gaussian_filter(hat(UP),4)-1.3);WL_up[-14:]=WL_up[-15]   # level right to the lip
LAKEL=float(min(1.0,H[gi(*LAKE)]-1.5))
dn=hat(DOWN);WL_dn=np.minimum.accumulate(np.minimum(gaussian_filter(dn,8)-1.3,7.0));WL_dn=np.maximum(WL_dn,LAKEL+np.linspace(1.4,0,len(DOWN)))
WL_dn=np.minimum.accumulate(WL_dn)
WL_out=np.minimum.accumulate(np.minimum(gaussian_filter(hat(OUTR),6)-1.3,LAKEL-.2))
tt=np.linspace(0,1,len(DOWN));W_dn=8.5+2.5*np.sin(tt*15)+12*np.exp(-(tt/.05)**2)
W_up=np.full(len(UP),4.0);W_up[-12:]=np.linspace(4,5.5,12)
W_out=np.full(len(OUTR),7.0)
def carve(path,WL,W):
  global H
  tree=cKDTree(path);pts=np.stack([X.ravel(),Z.ravel()],1);d,i=tree.query(pts,distance_upper_bound=60)
  ok=np.isfinite(d);d=np.where(ok,d,1e9);i=np.minimum(i,len(path)-1)
  w=W[i];wl=WL[i]
  bed=wl-2.4+2.4*np.clip(d/w,0,1)**1.6
  bank=wl+.35+np.clip(d-w,0,None)*.45
  prof=np.where(d<w,bed,bank)
  H=np.minimum(H.ravel(),prof).reshape(H.shape)
carve(UP,WL_up,W_up);carve(DOWN,WL_dn,W_dn);carve(OUTR,WL_out,W_out)
lr=np.hypot((X-LAKE[0])/LRX,(Z-LAKE[1])/LRZ)*(1+.12*(fbm(X,Z,1/50.)-.5))
H=np.where(lr<1.6,np.minimum(H,np.where(lr<1,LAKEL-4.5*(1-lr**2)-.3,LAKEL+.35+(lr-1)*LRX*.35)),H)
H=gaussian_filter(H,.7)
print('ground %.1f .. %.1f'%(H.min(),H.max()))
# ---------------- placing rock ----------------
INST=[]       # [kit name, x, y, z, yaw, size_x, size_y, size_z]
FOOT=[]       # (x, z, radius) of every rock, to keep trees and other rocks out
def put(name,x,z,h,yaw=None,y=None,sink=.12,stretch=(1,1)):
  k=KIT[name];yaw=rng.uniform(0,6.283) if yaw is None else yaw
  sx,sz=h*stretch[0],h*stretch[1];rx,rz=k['w']*sx/2,k['d']*sz/2;R=max(rx,rz)
  if y is None:
    c,s=math.cos(yaw),math.sin(yaw);g=[]
    for a in np.linspace(0,6.283,10,endpoint=False):
      for f in(.35,.75):
        lx,lz=math.cos(a)*rx*f,math.sin(a)*rz*f;g.append(H[gi(x+lx*c-lz*s,z+lx*s+lz*c)])
    y=min(g)-sink*h
  INST.append([name,float(x),float(y),float(z),float(yaw),float(sx),float(h),float(sz)]);FOOT.append((x,z,R*.85))
  return y
riv=cKDTree(np.r_[UP,DOWN,OUTR]);rivW=np.r_[W_up,W_dn,W_out]
def wet(x,z,pad=0.):
  d,i=riv.query([x,z]);return d<rivW[i]+pad or np.hypot((x-LAKE[0])/LRX,(z-LAKE[1])/LRZ)<1.08+pad/70
def clear(x,z,r):
  return all(np.hypot(x-a,z-b)>r+c*.6 for a,b,c in FOOT)
# -- the lookout: the big faceted mountain (Amethyst Ridge, summit cut level for the house), two spires beside it
put('lookout_mtn',LK[0],LK[1],150,yaw=.5,sink=.06,stretch=(.56,.56))
put('jagged_spire',LK[0]+150,LK[1]+40,64,yaw=.8,sink=.1)
put('jagged_spire',LK[0]+128,LK[1]+88,52,yaw=2.4,sink=.1)
for k in range(10):
  a=rng.uniform(0,6.283)
  if math.cos(a-math.atan2(SE[1],SE[0]))>.75: continue
  put(['cluster','rock_formation','stepped_ramp','silent_mesa','cluster_big'][k%5],LK[0]+math.cos(a)*rng.uniform(150,185),LK[1]+math.sin(a)*rng.uniform(145,180),rng.uniform(10,22),sink=.2)
nlook=len(INST)
# -- the plateau's cliff: pieces along the lip, faces turned to the valley
lipdir=(LIPB-LIPA)/np.linalg.norm(LIPB-LIPA);face=math.atan2(-LIPN[1],-LIPN[0])
LL=np.linalg.norm(LIPB-LIPA);c0=len(INST)
for k,f in enumerate(np.linspace(.0,1.0,9)):
  nm=['tall_mesa','mtn_cliff','stepped_plateau','sunset_cliffs','tall_mesa','mtn_cliff','stepped_ramp','tall_mesa','cluster_big'][k]
  h=PLAT*rng.uniform(1.0,1.18);half=KIT[nm]['w']*h/2
  if abs(f-.48)*LL<half+16: continue                      # keep the notch where the water goes over clear
  p=LIPA+(LIPB-LIPA)*f+LIPN*rng.uniform(3,9)
  put(nm,p[0],p[1],h,yaw=face+rng.uniform(-.25,.25)-math.pi/2*(nm in('sunset_cliffs',)),sink=.06)
for sd in(-1,1):                                           # two tall blocks frame the fall
  h=PLAT*1.12;p=LP+lipdir*sd*(11+KIT['tall_mesa']['w']*h/2)+LIPN*4
  put('tall_mesa',p[0],p[1],h,yaw=face+sd*.15,sink=.05)
c1=len(INST);FOOT.append((LP[0]-LIPN[0]*20,LP[1]-LIPN[1]*20,30))      # nothing else lands on the fall or the pool
# -- peaks along the ridges round the edge (none as high as the lookout)
TOP_LIMIT=INST[0][2]+150-30
peaks=[n for n in KN if KIT[n]['kind'] in('peak','ridge')]
for k in range(70):
  for _ in range(80):
    a=rng.uniform(0,6.283);r=rng.uniform(.55,.92)*HALF/max(abs(math.cos(a)),abs(math.sin(a)))**.15
    x,z=r*math.cos(a),r*math.sin(a)
    if abs(x)<HALF-25 and abs(z)<HALF-25 and not wet(x,z,30) and clear(x,z,8) and np.hypot(x-LK[0],z-LK[1])>230: break
  north=max(0,-math.sin(a));g=H[gi(x,z)]
  h=max(18,min(rng.uniform(40,70)+30*north,TOP_LIMIT-g+14));put(peaks[rng.integers(len(peaks))],x,z,h,sink=.22,stretch=(rng.uniform(.9,1.3),rng.uniform(.9,1.3)))
# -- outcrops on the valley floor
mid=[n for n in KN if KIT[n]['kind'] in('cluster','mesa','cliff','block','basin')]
for k in range(26):
  for _ in range(100):
    x,z=rng.uniform(-HALF*.75,HALF*.75,2)
    if not wet(x,z,18) and clear(x,z,20) and np.hypot(x-LK[0],z-LK[1])>200 and np.hypot(x-40,z-300)>40: break
  put(mid[rng.integers(len(mid))],x,z,rng.uniform(9,26),sink=.18)
# -- an arch over the river
ia=int(len(DOWN)*.55);p=DOWN[ia];tg=DOWN[ia+3]-DOWN[ia-3];put('stone_arch',p[0],p[1],24,yaw=math.atan2(tg[1],tg[0])+math.pi/2,y=float(WL_dn[ia])-3.5)
# -- boulders: along the banks and in clusters
small=['rock_formation','cluster','silent_mesa','cluster_big','polygon_peak']
for path,W in((DOWN,W_dn),(OUTR,W_out),(UP,W_up)):
  nrm=np.gradient(path,axis=0);nrm=np.stack([-nrm[:,1],nrm[:,0]],1);nrm/=np.linalg.norm(nrm,axis=1)[:,None]+1e-9
  i=4
  while i<len(path)-4:
    sd=rng.choice([-1,1]);h=rng.uniform(1.6,5.5);q=path[i]+nrm[i]*sd*(W[i]+h*rng.uniform(-.2,.9))
    if abs(q[0])<HALF-4 and abs(q[1])<HALF-4: put(small[rng.integers(len(small))],q[0],q[1],h,sink=.25)
    i+=int(rng.integers(6,16))
for k in range(30):
  for _ in range(60):
    x,z=rng.uniform(-HALF*.8,HALF*.8,2)
    if not wet(x,z,4) and clear(x,z,6): break
  for j in range(int(rng.integers(1,4))):
    put(small[rng.integers(len(small))],x+rng.uniform(-6,6),z+rng.uniform(-6,6),rng.uniform(1.5,4.5),sink=.25)
FOCUS=True          # step 1: the big mountain on its own
if FOCUS: INST=INST[:1]+INST[c0:c1];FOOT=FOOT[:1]+FOOT[c0:c1]
print('rock instances',len(INST),'tris',sum(len(kit_tris(i[0])) for i in INST))
# ---------------- the house: on the highest point of the tower ----------------
def world_tris(inst):
  nm,x,y,z,yaw,sx,sy,sz=inst;T=kit_tris(nm).copy();c,s=math.cos(yaw),math.sin(yaw)
  lx,ly,lz=T[...,0]*sx,T[...,1]*sy,T[...,2]*sz
  return np.stack([x+lx*c-lz*s,y+ly,z+lx*s+lz*c],-1)
TW=world_tris(INST[0]);top=TW[...,1].max()
# snow banked up the mountain's foot, so it grows out of the snowfield instead of standing on it
RM=np.full(H.shape,-1e9)
for tri in TW:
  a,b,c=tri;x0,x1=int(np.floor((tri[:,0].min()+HALF)/CELL)),int(np.ceil((tri[:,0].max()+HALF)/CELL));z0,z1=int(np.floor((tri[:,2].min()+HALF)/CELL)),int(np.ceil((tri[:,2].max()+HALF)/CELL))
  x0,z0=max(x0,0),max(z0,0);x1,z1=min(x1,N),min(z1,N)
  if x1<x0 or z1<z0: continue
  XX,ZZ=np.meshgrid(gx[x0:x1+1],gx[z0:z1+1]);d=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2])
  if abs(d)<1e-9: continue
  l1=((b[2]-c[2])*(XX-c[0])+(c[0]-b[0])*(ZZ-c[2]))/d;l2=((c[2]-a[2])*(XX-c[0])+(a[0]-c[0])*(ZZ-c[2]))/d;l3=1-l1-l2;m=(l1>=-.01)&(l2>=-.01)&(l3>=-.01)
  sub=RM[z0:z1+1,x0:x1+1];y=l1*a[1]+l2*b[1]+l3*c[1];sub[m]=np.maximum(sub[m],y[m])
INSIDE=RM>-1e8;base0=gaussian_filter(np.where(INSIDE,np.nan_to_num(H),H),1)
SKIRT=gaussian_filter(np.where(INSIDE,np.minimum(RM,H+16+8*fbm(X,Z,1/60.)),H),4.5)
H=np.where(np.hypot(X-LK[0],Z-LK[1])<260,np.maximum(H,SKIRT-1.2),H)
cand=TW.reshape(-1,3);hi=cand[cand[:,1]>top-3]
HX,HZ=float(hi[:,0].mean()),float(hi[:,2].mean())
nT=np.cross(TW[:,1]-TW[:,0],TW[:,2]-TW[:,0]);up=nT[:,1]/(np.linalg.norm(nT,axis=1)+1e-9)
def topAt(x,z):
  best=-1e9
  for tri in TW[up>.3]:
    a,b,c=tri;d=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2])
    if abs(d)<1e-9: continue
    l1=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/d;l2=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/d;l3=1-l1-l2
    if min(l1,l2,l3)>=-.01: best=max(best,l1*a[1]+l2*b[1]+l3*c[1])
  return best
HY=max(topAt(HX+dx,HZ+dz) for dx in(-3,0,3) for dz in(-3,0,3))
print('house at %.1f %.1f %.1f (highest rock elsewhere %.1f)'%(HX,HY,HZ,max([world_tris(i)[...,1].max() for i in INST[1:]] or [0])))
def cabin():   # the lookout cabin, unchanged from v2
  T=[];C=[]
  def quad(a,b,c_,d,col): T.extend([a,b,c_,a,c_,d]);C.extend([col]*6)
  def box(x0,y0,z0,x1,y1,z1,col):
    v=[(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)]
    for f in((0,1,2,3),(5,4,7,6),(4,0,3,7),(1,5,6,2),(3,2,6,7),(4,5,1,0)): quad(*[v[i] for i in f],col)
  WOOD=0;DARK=1;GLASS=2;ROOF=3;STONE=4
  DY=.5;S=4.6;D=7.6;WH=2.7
  box(-D/2,-1.2,-D/2,D/2,DY,D/2,STONE)
  box(-D/2-.05,DY-.12,-D/2-.05,D/2+.05,DY,D/2+.05,WOOD)
  for k in range(2): box(D/2+k*.35,0,-1.0,D/2+.35+k*.35,DY-.25*(k+1)+.25,1.0,WOOD)
  n=7
  for i in range(n+1):
    t_=-D/2+D*i/n
    for (px,pz) in((t_,-D/2+.1),(t_,D/2-.1),(-D/2+.1,t_),(D/2-.1,t_)):
      if px>D/2-.2 and abs(pz)<1.1: continue
      box(px-.06,DY,pz-.06,px+.06,DY+1.05,pz+.06,DARK)
  for (a0,b0,a1,b1) in((-D/2,-D/2+.04,D/2,-D/2+.16),(-D/2,D/2-.16,D/2,D/2-.04),(-D/2+.04,-D/2,-D/2+.16,D/2)):
    box(a0,DY+.98,b0,a1,DY+1.08,b1,WOOD)
  box(D/2-.16,DY+.98,-D/2,D/2-.04,DY+1.08,-1.1,WOOD);box(D/2-.16,DY+.98,1.1,D/2-.04,DY+1.08,D/2,WOOD)
  box(-S/2,DY,-S/2,S/2,DY+.95,S/2,WOOD)
  box(-S/2+.02,DY+.95,-S/2+.02,S/2-.02,DY+2.25,S/2-.02,GLASS)
  for (px,pz) in((-S/2,-S/2),(S/2,-S/2),(-S/2,S/2),(S/2,S/2)): box(px-.12,DY,pz-.12,px+.12,DY+WH,pz+.12,DARK)
  for k in range(1,4):
    t_=-S/2+S*k/4
    for (px,pz) in((t_,-S/2),(t_,S/2),(-S/2,t_),(S/2,t_)): box(px-.05,DY+.95,pz-.05,px+.05,DY+2.25,pz+.05,DARK)
  box(-S/2-.05,DY+2.25,-S/2-.05,S/2+.05,DY+WH,S/2+.05,WOOD)
  o=1.0;y0=DY+WH;y1=y0+1.7;r=[(-S/2-o,y0,-S/2-o),(S/2+o,y0,-S/2-o),(S/2+o,y0,S/2+o),(-S/2-o,y0,S/2+o)];tp=(0,y1,0)
  for i in range(4): a,b=r[i],r[(i+1)%4];T.extend([a,tp,b]);C.extend([ROOF]*3)
  quad(r[3],r[2],r[1],r[0],DARK)
  box(-.25,y1-.3,-.25,.25,y1+.35,.25,DARK)
  return np.array(T,float),np.array(C)
CT,CC=cabin();ang=math.atan2(SE[1],SE[0]);ca,sa=math.cos(ang),math.sin(ang)
CW=np.stack([HX+CT[:,0]*ca-CT[:,2]*sa,CT[:,1]+HY,HZ+CT[:,0]*sa+CT[:,2]*ca],1)
HOUSE_PAL=[(132,100,72),(84,62,46),(46,54,66),(214,214,228),(120,108,106)]
house=dict(x=HX,z=HZ,y=float(HY),ang=ang,deck=7.6,deckY=.5,cabin=4.6,stepx=3.8,stepw=1.0)
# ---------------- water: vertices carry x y z, s (metres along the flow), t (-1..1 across), depth, kind ----------------
WV=[]
def hb(x,z):   # ground under a point (bilinear)
  fx=(x+HALF)/CELL;fz=(z+HALF)/CELL;i=int(np.clip(np.floor(fx),0,N-1));j=int(np.clip(np.floor(fz),0,N-1));u=fx-i;v=fz-j
  return H[j,i]*(1-u)*(1-v)+H[j,i+1]*u*(1-v)+H[j+1,i]*(1-u)*v+H[j+1,i+1]*u*v
def ribbon(path,WL,W,kind=0,s0=0.,ext=1.5):
  nrm=np.gradient(path,axis=0);nrm=np.stack([-nrm[:,1],nrm[:,0]],1);nrm/=np.linalg.norm(nrm,axis=1)[:,None]+1e-9
  S=s0+np.r_[0,np.cumsum(np.hypot(*np.diff(path,axis=0).T))];TS=[-1,-.55,-.2,.2,.55,1]
  row=lambda i:[(path[i]+nrm[i]*(W[i]+ext)*t,t) for t in TS]
  for i in range(len(path)-1):
    A,B=row(i),row(i+1)
    for k in range(len(TS)-1):
      q=[(A[k],WL[i],S[i]),(A[k+1],WL[i],S[i]),(B[k+1],WL[i+1],S[i+1]),(B[k],WL[i+1],S[i+1])]
      for a,b,c in((0,2,1),(0,3,2)):
        for (p_,t_),wl,s_ in(q[a],q[b],q[c]): WV.extend([p_[0],wl,p_[1],s_,t_,max(0.,wl-hb(*p_)),kind])
  return S[-1]
ribbon(UP,WL_up,W_up,s0=1000.);ribbon(DOWN,WL_dn,W_dn);ribbon(OUTR,WL_out,W_out)
# the lake: rings out from the middle
NR,NA=14,72
def lakept(r,a):
  rr=r*(1+.12*(fbm(LAKE[0]+math.cos(a)*LRX,LAKE[1]+math.sin(a)*LRZ,1/50.)-.5))
  return LAKE[0]+math.cos(a)*LRX*r/ (1+.12*(fbm(LAKE[0]+math.cos(a)*LRX*r,LAKE[1]+math.sin(a)*LRZ*r,1/50.)-.5)),LAKE[1]+math.sin(a)*LRZ*r/(1+.12*(fbm(LAKE[0]+math.cos(a)*LRX*r,LAKE[1]+math.sin(a)*LRZ*r,1/50.)-.5))
for ri in range(NR):
  r0,r1=ri/NR*1.12,(ri+1)/NR*1.12
  for ai in range(NA):
    a0,a1=ai/NA*6.283,(ai+1)/NA*6.283
    P=[lakept(r0,a0),lakept(r1,a0),lakept(r1,a1),lakept(r0,a1)]
    for a,b,c in((0,2,1),(0,3,2)):
      for p_ in(P[a],P[b],P[c]): WV.extend([p_[0],LAKEL,p_[1],p_[0],p_[1],max(0.,LAKEL-hb(*p_)),2])
# the fall: a curtain from the lip to the pool, bowing out, in rows so the shader can stream it
y0=float(WL_up[-1]);y1=float(WL_dn[0]);out=-LIPN;side=np.array([-out[1],out[0]]);FH=y0-y1
ROWS=30;FW0=7.0
for r_ in range(ROWS):
  def at_(t):
    h=(1-(1-t)**2.2)*9+2.0*math.sin(t*math.pi)+1.0
    return LP+out*h,y0-(y0-y1)*t
  (p0,ya),(p1,yb)=at_(r_/ROWS),at_((r_+1)/ROWS)
  w0=FW0*(1+r_/ROWS*.45);w1=FW0*(1+(r_+1)/ROWS*.45)
  for k in range(4):
    t0,t1=-1+k*.5,-1+(k+1)*.5
    A=(p0+side*w0*t0,ya,t0);B=(p0+side*w0*t1,ya,t1);C=(p1+side*w1*t1,yb,t1);D=(p1+side*w1*t0,yb,t0)
    for q in((A,B,C),(A,C,D)):
      for (p_,y_,t_) in q: WV.extend([p_[0],y_,p_[1],y0-y_,t_,0.,1])
# mist where the fall lands: crossed upright sheets (kind 3; s,t are -1..1 across each sheet)
mc=POOL*.35+LP*.65-LIPN*12
for k in range(5):
  a=k/5*math.pi+.3;d=np.array([math.cos(a),math.sin(a)]);R=16;yb=y1-1;yt=y1+20
  for (u0,u1) in((-1,0),(0,1)):
    for (v0,v1) in((-1,0),(0,1)):
      P=lambda u,v_:[mc[0]+d[0]*u*R,yb+(v_+1)/2*(yt-yb),mc[1]+d[1]*u*R]
      for (u,v_) in((u0,v0),(u1,v0),(u1,v1),(u0,v0),(u1,v1),(u0,v1)): WV.extend([*P(u,v_),u,v_,float(k),3])
# a foam disc where the water hits the pool
for k in range(24):
  a0,a1=k/24*6.283,(k+1)/24*6.283;c0=mc;R=11
  for (a,r) in((0,0),(a1,R),(a0,R)):
    WV.extend([c0[0]+math.cos(a)*r,y1+.08,c0[1]+math.sin(a)*r,math.cos(a)*r/R,math.sin(a)*r/R,0.,4])
WV=np.array(WV,np.float32)
print('water verts',len(WV)//7,'fall height %.1f'%FH)
# ---------------- trees (placeholders until the real assets) ----------------
TYPES=['pine_a','pine_b','pine_c','stones_a','stones_b','log','stump','branch','crystals']
gy,gxx=np.gradient(gaussian_filter(H,1.2),CELL);SLOPE=np.hypot(gy,gxx)
FT=cKDTree(np.array([(a,b) for a,b,c in FOOT]));FR=np.array([c for a,b,c in FOOT])
props=[];tries=0
while len(props)<(0 if FOCUS else 950) and tries<200000:
  tries+=1;x,z=rng.uniform(-HALF+6,HALF-6,2);i,j=gi(x,z)
  if SLOPE[i,j]>.55 or wet(x,z,5): continue
  near=FT.query_ball_point([x,z],90)
  if any(np.hypot(x-FOOT[k][0],z-FOOT[k][1])<FR[k]+2 for k in near): continue
  if np.hypot(x-40,z-300)<14: continue
  dens=sstep(.42,.68,fbm(x,z,1/70.))*(.35+.65*sstep(.3,.6,fbm(x+300,z,1/25.)))
  if rng.random()<dens: props.append([int(rng.integers(0,3)),x,H[i,j]-.3,z,rng.random()*6.283,float(rng.uniform(7,15))])
print('trees',len(props))
# ---------------- write ----------------
SX,SZ=40.,300.;start=[SX,float(H[gi(SX,SZ)]),SZ]
pth=np.array([[SX,SZ-k*2.,float(H[gi(SX,SZ-k*2)])] for k in range(20)],np.float32)
b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
out=dict(v=3,nopath=True,pathw=1.9,half=HALF,cell=CELL,n=N,h=b64(H.astype(np.float32)),mat=b64(np.zeros((N+1)*(N+1),np.uint8)),
  path=b64(pth),start=start,house=house,houseTris=b64(CW.astype(np.float32)),houseCol=b64(CC.astype(np.uint8)),housePal=HOUSE_PAL,fences=[],rails=[],
  inst=[[i[0]]+[round(v,3) for v in i[1:]] for i in INST],water=b64(WV),lake=dict(x=float(LAKE[0]),z=float(LAKE[1]),y=LAKEL),
  fall=dict(x=float(LP[0]),z=float(LP[1]),top=y0,bot=y1,px=float(POOL[0]),pz=float(POOL[1]),ox=float(out[0]),oz=float(out[1])),
  props=[[int(p[0]),round(float(p[1]),2),round(float(p[2]),2),round(float(p[3]),2),round(float(p[4]),2),round(float(p[5]),2)] for p in props],types=TYPES)
js='/* Three Fingers v3: 1000 x 1000 m, the rock kit, river, waterfall and lake (tools/mapgen3.py). */\nwindow.MAPDATA=%s;\n'%json.dumps(out,separators=(',',':'))
open('models/map_threefingers.js','w').write(js);print('map js kb',len(js)//1024)
