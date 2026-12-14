# Three Fingers map: a 300 x 300 m piece of mountain country with a path up to the lookout.
# Writes models/map_threefingers.js. Everything is seeded, so the same map comes out every time.
#   terrain : big flat facets (heights from a coarse jittered triangulation, sampled onto a 1.5 m grid)
#   path    : routed along the slopes, graded so it is never steeper than MAXG, then cut / filled into the ground
#   lookout : cabin with a deck on a flat rock top, reached by the path
#   props   : Meshy trees, stones, logs, stumps, branches, crystals scattered by slope and height
import numpy as np, json, base64, math, sys
from scipy.spatial import Delaunay
from scipy.interpolate import LinearNDInterpolator
from scipy.ndimage import gaussian_filter
rng=np.random.default_rng(7)
HALF=150.;CELL=1.0;N=int(2*HALF/CELL)    # 300 x 300 cells
NOPATH=True    # terrain only for now: no path carved, no fences
MAXG=.27        # steepest the path may climb (rise / run), about 15 degrees
PATHW=1.9       # half width of the path
LOOK=np.array([-38.,-52.]);PAD_R=8.5;PAD_H=40.   # the lookout knoll
# ---------------- noise ----------------
P=rng.permutation(512)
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
sstep=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
# ---------------- the land ----------------
# Rock is built the way the concept art draws it: each rock mass is the meeting of a handful of flat planes
# (a convex block), so it has big flat faces and sharp edges; snow then lies on the faces that look up.
def block(x,z,cx,cz,R,H,n,seed,steep=(58,78),gentle=None):
  r=np.random.default_rng(seed);ta=r.uniform(0,6.283);tl=r.uniform(.02,.14)
  h=H-tl*((x-cx)*np.cos(ta)+(z-cz)*np.sin(ta))            # a gently tilted top
  for k in range(n):
    a=k/n*6.283+r.uniform(-.35,.35);d=(x-cx)*np.cos(a)+(z-cz)*np.sin(a)
    lo,hi=gentle[:2] if (gentle and (gentle[2]==0 or abs(((a-gentle[2]+np.pi)%(2*np.pi))-np.pi)<1.0)) else steep
    s=np.tan(np.radians(r.uniform(lo,hi)));h=np.minimum(h,H*r.uniform(.82,1.0)-s*(d-R*r.uniform(.3,.6)))
    if r.random()<.6:                                      # a second, lower bevel on some sides: stepped silhouettes
      s2=np.tan(np.radians(r.uniform(30,48)));h=np.minimum(h,H*r.uniform(.35,.6)-s2*(d-R*r.uniform(.75,1.0)))
  return h
def base(x,z):   # a low valley, rising gently towards the edges
  return 6*fbm(x,z,1/120.)+1.*fbm(x+40,z,1/38.)-3+7*sstep(70,150,np.abs(x))+9*sstep(20,-150,z)
BLOCKS=[]   # (x, z, radius, height above the ground, sides, seed, (min angle, max angle, direction or 0 for all sides))
_r=np.random.default_rng(3)
STEEP=(58,78)
# the lookout knoll: sheer rock walls, a flat snowy top, one gentler (south) side where the path climbs
BLOCKS+=[(LOOK[0],LOOK[1],24,PAD_H,9,101,(26,34,np.pi/2)),(LOOK[0]+19,LOOK[1]-4,14,PAD_H*.72,8,102,None),(LOOK[0]-17,LOOK[1]-9,15,PAD_H*.8,8,103,None),
         (LOOK[0]+10,LOOK[1]-20,13,PAD_H*.6,7,106,None),(LOOK[0]+5,LOOK[1]+21,7,6,7,104,None),(LOOK[0]-23,LOOK[1]+12,8,9,7,105,None)]
# ridges along the north and the sides (the big mountains are beyond the map)
for k in range(13):
  t=k/12;ang=np.pi*(1.08+.84*t);cx,cz=np.cos(ang)*168,np.sin(ang)*150+25
  BLOCKS.append((cx,cz,_r.uniform(32,46),_r.uniform(30,58),int(_r.integers(8,11)),200+k,(40,64,0)))
for k in range(8):
  side=-1 if k<4 else 1;BLOCKS.append((side*_r.uniform(132,152),_r.uniform(-50,135),_r.uniform(24,36),_r.uniform(18,36),9,300+k,(42,66,0)))
# rock masses and boulder clusters over the valley: sheer sides, flat snow-capped tops
for k,(cx,cz) in enumerate([(55,40),(72,-22),(30,-88),(-98,22),(-84,96),(62,106),(98,62),(-2,-98),(104,-78),(-112,-62),(30,10),(-64,58),(-30,105),(44,128)]):
  BLOCKS.append((cx,cz,_r.uniform(6,15),_r.uniform(5,16),int(_r.integers(6,9)),400+k,None))
  for j in range(int(_r.integers(1,4))):
    a=_r.uniform(0,6.283);d=_r.uniform(6,14);BLOCKS.append((cx+np.cos(a)*d,cz+np.sin(a)*d,_r.uniform(2.5,6),_r.uniform(2,7),int(_r.integers(5,8)),500+k*5+j,None))
SH0=np.array([LOOK[0]+30,LOOK[1]+92.]);SHW=26.   # the shoulder's foot; it rises from there to the knoll's top
def shoulder(x,z):
  ax=LOOK-SH0;L=np.linalg.norm(ax);u=ax/L;rx,rz=x-SH0[0],z-SH0[1];t=np.clip((rx*u[0]+rz*u[1])/L,0,1.05);side=np.abs(rx*u[1]-rz*u[0])
  crest=2+(PAD_H-3.5)*t**1.35                       # concave profile: gentle at the foot, steeper near the top
  w=SHW*(1-.45*t);return crest-np.maximum(side-w*.35,0)*.62-12*(fbm(x,z,1/30.)-.5)*.3
def height(x,z):
  h=np.maximum(base(x,z),shoulder(x,z))
  for (cx,cz,R,H,n,sd,g) in BLOCKS:
    if np.ndim(x)==0 and np.hypot(x-cx,z-cz)>R*3.5: continue
    h=np.maximum(h,base(cx,cz)*(0 if sd<200 else .9)+block(x,z,cx,cz,R,H,n,sd,gentle=g))
  return h
# coarse jittered points -> big facets
pts=[]
for gx in np.arange(-HALF-12,HALF+13,4.2):
  for gz in np.arange(-HALF-12,HALF+13,4.2): pts.append((gx+rng.uniform(-1.6,1.6),gz+rng.uniform(-1.6,1.6)))
for k in range(36): a=k/36*6.283;pts.append((LOOK[0]+PAD_R*.95*np.cos(a),LOOK[1]+PAD_R*.95*np.sin(a)))   # the knoll's flat top
for (cx,cz,R,H,n,sd,g) in BLOCKS:   # extra points on small rocks so boulders keep their chunky shape
  if R>16: continue
  rr=np.random.default_rng(sd+9000)
  for fr,m in ((.0,1),(.45,6),(.85,8),(1.25,9),(1.8,9)):
    o=rr.uniform(0,6.283)
    for j in range(m): a=o+j/m*6.283;pts.append((cx+R*fr*np.cos(a)+rr.uniform(-.2,.2),cz+R*fr*np.sin(a)+rr.uniform(-.2,.2)))
pts=np.array(pts);ph=height(pts[:,0],pts[:,1])
# nudge every facet a little so flat faces break into many slightly different planes (more on steep rock than on snowfields)
e_=.8;gs=np.hypot(height(pts[:,0]+e_,pts[:,1])-height(pts[:,0]-e_,pts[:,1]),height(pts[:,0],pts[:,1]+e_)-height(pts[:,0],pts[:,1]-e_))/(2*e_)
ph+=rng.normal(0,1,len(ph))*(.06+.4*np.clip(gs-.3,0,1.6))
dl_=np.hypot(pts[:,0]-LOOK[0],pts[:,1]-LOOK[1]);ph[dl_<PAD_R]=np.maximum(ph[dl_<PAD_R],PAD_H)
interp=LinearNDInterpolator(Delaunay(pts),ph)
gx=np.linspace(-HALF,HALF,N+1);X,Z=np.meshgrid(gx,gx);H0=interp(X,Z)   # H0[iz,ix]
print('terrain',H0.min().round(1),H0.max().round(1))
# ---------------- the path ----------------
# waypoints: up the valley, switchbacks across the mountain side, then round the lookout rock on a ledge
def along(t,off):   # a point on the shoulder: t from foot (0) to top (1), off = sideways (+-1)
  ax=LOOK-SH0;L=np.linalg.norm(ax);u=ax/L;n=np.array([u[1],-u[0]]);w=SHW*(1-.45*t)*.3
  p=SH0+u*L*t+n*off*w;return (float(p[0]),float(p[1]))
WP=[(10,138),(6,118),(0,96),along(0,0),along(.12,.9),along(.26,-.9),along(.40,.9),along(.54,-.9),along(.67,.8),along(.79,-.7),along(.9,.3),(LOOK[0],LOOK[1])]
WP=np.array(WP,float)
def resample(wp,step=.75):
  # smooth corners (Chaikin) then even spacing
  p=wp.copy()
  for _ in range(3):
    q=[p[0]]
    for a,b in zip(p[:-1],p[1:]): q+= [a*.75+b*.25,a*.25+b*.75]
    q.append(p[-1]);p=np.array(q)
  seg=np.hypot(*np.diff(p,axis=0).T);s=np.concatenate([[0],np.cumsum(seg)]);L=s[-1];n=int(L/step)
  t=np.linspace(0,L,n);return np.stack([np.interp(t,s,p[:,0]),np.interp(t,s,p[:,1])],1),L
path,PL=resample(WP)
# end on the rock top
d_end=np.hypot(*(path[-1]-LOOK));print('path length %.0f m, ends %.1f m from lookout centre'%(PL,d_end))
def hat(x,z):   # bilinear on the coarse-faceted grid
  fx=(x+HALF)/CELL;fz=(z+HALF)/CELL;ix=np.clip(np.floor(fx).astype(int),0,N-1);iz=np.clip(np.floor(fz).astype(int),0,N-1);u=fx-ix;v=fz-iz
  return H0[iz,ix]*(1-u)*(1-v)+H0[iz,ix+1]*u*(1-v)+H0[iz+1,ix]*(1-u)*v+H0[iz+1,ix+1]*u*v
ter=hat(path[:,0],path[:,1])
prof=gaussian_filter(ter,12,mode='nearest')
onpad=np.hypot(path[:,0]-LOOK[0],path[:,1]-LOOK[1])<PAD_R-.5;prof[onpad]=PAD_H   # on the rock top
step=np.hypot(*np.diff(path,axis=0).T)
# grade limit: forwards and backwards passes keep every step within MAXG, and the path never goes down where it should go up
for it in range(400):
  for i in range(1,len(prof)):
    if not onpad[i]: prof[i]=np.clip(prof[i],prof[i-1]-MAXG*step[i-1],prof[i-1]+MAXG*step[i-1])
  for i in range(len(prof)-2,-1,-1):
    if not onpad[i]: prof[i]=np.clip(prof[i],prof[i+1]-MAXG*step[i],prof[i+1]+MAXG*step[i])
  if (np.abs(np.diff(prof))/step).max()<=MAXG+1e-4: break
print('fill/cut along path: max fill %.1f m, max cut %.1f m'%((prof-ter).max(),(ter-prof).max()))
g=np.abs(np.diff(prof))/step;print('path steepest %.2f (%.1f deg), climbs %.1f m'%(g.max(),np.degrees(np.arctan(g.max())),prof[-1]-prof[0]))
# carve: within the path width the ground is the path; outside it eases back to the land (cut banks above, fill below)
from scipy.spatial import cKDTree
tree=cKDTree(path);pts2=np.stack([X.ravel(),Z.ravel()],1);dist,idx=tree.query(pts2)
dist=dist.reshape(X.shape);idx=idx.reshape(X.shape);ph_=prof[idx]
Hc=H0.copy()
inside=(dist<=PATHW)&(not NOPATH);Hc[inside]=ph_[inside]
band=(dist>PATHW)&(dist<PATHW+9)&(not NOPATH)
t=sstep(0,1,(dist-PATHW)/9.)
cut=H0>ph_
# banks: cut sides rise steeply (rock walls), fill sides spread wider
fw=np.where(ph_-H0>3,2.2,9.);tb=np.where(cut,sstep(0,1,(dist-PATHW)/3.),sstep(0,1,(dist-PATHW)/fw))
Hc[band]=(ph_*(1-tb)+H0*tb)[band]
# re-facet the banks beside the path: smooth blends look wrong next to faceted rock, so rebuild them from big jittered facets
# (points right at the path's edge keep the path's own height, so its edge stays clean)
bp=[];bh=[]
for gx_ in np.arange(-HALF,HALF+.1,2.4):
  for gz_ in np.arange(-HALF,HALF+.1,2.4):
    x_,z_=gx_+rng.uniform(-.9,.9),gz_+rng.uniform(-.9,.9);dd,ii=tree.query([x_,z_])
    if PATHW+.9<dd<PATHW+11:
      fi=int(np.clip(round((z_+HALF)/CELL),0,N));fj=int(np.clip(round((x_+HALF)/CELL),0,N));hh=Hc[fi,fj]
      if hh>prof[ii]+.5: hh+=rng.uniform(-.7,.7)   # rough rock on the cut side
      bp.append((x_,z_));bh.append(hh)
nrm0=np.stack([-np.gradient(path[:,1]),np.gradient(path[:,0])],1);nrm0/=np.linalg.norm(nrm0,axis=1,keepdims=True)
for i in range(0,len(path),2):
  for sgn in(1,-1): q=path[i]+nrm0[i]*sgn*(PATHW+.35);bp.append(tuple(q));bh.append(prof[i])
bp=np.array(bp);bi=LinearNDInterpolator(Delaunay(bp),np.array(bh))
sel=(dist>PATHW+.35)&(dist<PATHW+10.5)&(not NOPATH)
vals=bi(X[sel],Z[sel]);ok=~np.isnan(vals);tmp=Hc[sel];tmp[ok]=vals[ok];Hc[sel]=tmp
# the rock top is flat
dl=np.hypot(X-LOOK[0],Z-LOOK[1]);Hc[dl<PAD_R]=np.maximum(Hc[dl<PAD_R],PAD_H)
MAT=np.full((N,N),2,np.uint8)   # per cell: 0 rock, 1 path, 2 ground, 3 snow
# slope per cell
c=(Hc[:-1,:-1]+Hc[1:,:-1]+Hc[:-1,1:]+Hc[1:,1:])/4
sx=(Hc[:-1,1:]+Hc[1:,1:]-Hc[:-1,:-1]-Hc[1:,:-1])/(2*CELL);sz=(Hc[1:,:-1]+Hc[1:,1:]-Hc[:-1,:-1]-Hc[:-1,1:])/(2*CELL);slope=np.degrees(np.arctan(np.hypot(sx,sz)))
MAT[slope>34]=0;MAT[(c>95)&(slope<42)]=3
cd=(dist[:-1,:-1]+dist[1:,1:])/2;MAT[cd<PATHW+.2]=2   # the path itself is drawn as its own strip on top

# ---------------- the lookout: cabin + deck, facing the path's arrival ----------------
arr=path[-25]-LOOK;ang=math.atan2(arr[1],arr[0])
def cabin():
  T=[];C=[]
  def quad(a,b,c_,d,col): T.extend([a,b,c_,a,c_,d]);C.extend([col]*6)
  def box(x0,y0,z0,x1,y1,z1,col):
    v=[(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)]
    for f in((0,1,2,3),(5,4,7,6),(4,0,3,7),(1,5,6,2),(3,2,6,7),(4,5,1,0)): quad(*[v[i] for i in f],col)
  WOOD=0;DARK=1;GLASS=2;ROOF=3;STONE=4
  DY=.5;S=4.6;D=7.6;WH=2.7
  box(-D/2,-1.2,-D/2,D/2,DY,D/2,STONE)                     # the plinth the deck sits on
  box(-D/2-.05,DY-.12,-D/2-.05,D/2+.05,DY,D/2+.05,WOOD)    # deck boards
  for k in range(2): box(D/2+k*.35,0,-1.0,D/2+.35+k*.35,DY-.25*(k+1)+.25,1.0,WOOD)   # two steps down to the path (+x side)
  # railing: posts and a top rail, open where the steps are
  posts=[];n=7
  for i in range(n+1):
    t_=-D/2+D*i/n
    for (px,pz) in((t_,-D/2+.1),(t_,D/2-.1),(-D/2+.1,t_),(D/2-.1,t_)):
      if px>D/2-.2 and abs(pz)<1.1: continue
      box(px-.06,DY,pz-.06,px+.06,DY+1.05,pz+.06,DARK)
  for (a0,b0,a1,b1) in((-D/2,-D/2+.04,D/2,-D/2+.16),(-D/2,D/2-.16,D/2,D/2-.04),(-D/2+.04,-D/2,-D/2+.16,D/2)):
    box(a0,DY+.98,b0,a1,DY+1.08,b1,WOOD)
  box(D/2-.16,DY+.98,-D/2,D/2-.04,DY+1.08,-1.1,WOOD);box(D/2-.16,DY+.98,1.1,D/2-.04,DY+1.08,D/2,WOOD)
  # cabin: low wall, a band of windows, corner posts, top beam, a wide hipped roof
  box(-S/2,DY,-S/2,S/2,DY+.95,S/2,WOOD)
  box(-S/2+.02,DY+.95,-S/2+.02,S/2-.02,DY+2.25,S/2-.02,GLASS)
  for (px,pz) in((-S/2,-S/2),(S/2,-S/2),(-S/2,S/2),(S/2,S/2)): box(px-.12,DY,pz-.12,px+.12,DY+WH,pz+.12,DARK)
  for k in range(1,4):
    t_=-S/2+S*k/4
    for (px,pz,ax) in((t_,-S/2,0),(t_,S/2,0),(-S/2,t_,1),(S/2,t_,1)): box(px-.05,DY+.95,pz-.05,px+.05,DY+2.25,pz+.05,DARK)
  box(-S/2-.05,DY+2.25,-S/2-.05,S/2+.05,DY+WH,S/2+.05,WOOD)
  # roof: pyramid with overhang
  o=1.0;y0=DY+WH;y1=y0+1.7;r=[(-S/2-o,y0,-S/2-o),(S/2+o,y0,-S/2-o),(S/2+o,y0,S/2+o),(-S/2-o,y0,S/2+o)];tp=(0,y1,0)
  for i in range(4): a,b=r[i],r[(i+1)%4];T.extend([a,tp,b]);C.extend([ROOF]*3)
  quad(r[3],r[2],r[1],r[0],DARK)
  box(-.25,y1-.3,-.25,.25,y1+.35,.25,DARK)   # little cap / chimney
  return np.array(T,float),np.array(C)
CT,CC=cabin()
# turn so the steps (+x) face where the path arrives, put it on the rock
ca,sa=math.cos(ang),math.sin(ang)
CW=np.stack([LOOK[0]+CT[:,0]*ca-CT[:,2]*sa,CT[:,1]+PAD_H,LOOK[1]+CT[:,0]*sa+CT[:,2]*ca],1)
HOUSE_PAL=[(132,100,72),(84,62,46),(46,54,66),(214,214,228),(120,108,106)]
# floors and walls the walker uses (in the cabin's own frame; the viewer turns them)
house=dict(x=float(LOOK[0]),z=float(LOOK[1]),y=PAD_H,ang=ang,deck=7.6,deckY=.5,cabin=4.6,stepx=7.6/2,stepw=1.0)
# ---------------- wooden fence along the drop side of the path ----------------
nrm=np.stack([-np.gradient(path[:,1]),np.gradient(path[:,0])],1);nrm/=np.linalg.norm(nrm,axis=1,keepdims=True)
fx=lambda x,z:Hc[int(np.clip(round((z+HALF)/CELL),0,N)),int(np.clip(round((x+HALF)/CELL),0,N))]
fences=[]
for sgn in(1,-1):
  run=[]
  for i in range(0,len(path)-6,3):            # a post every ~2.3 m
    q=path[i]+nrm[i]*sgn*(PATHW+.25);q2=path[i]+nrm[i]*sgn*(PATHW+3.5)
    if prof[i]-fx(*q2)>2.2 and np.hypot(*(q-LOOK))>9.5: run.append([float(q[0]),float(prof[i]),float(q[1])])
    else:
      if len(run)>=3: fences.append(run)
      run=[]
  if len(run)>=3: fences.append(run)
for i0 in ([] if NOPATH else (40,150,250,330)):          # a few stretches of fence along the lower path too, on the downhill side
  run=[];im=i0+15;side=1 if fx(*(path[im]+nrm[im]*4))<fx(*(path[im]-nrm[im]*4)) else -1   # one side for the whole run
  for i in range(i0,min(i0+30,len(path)-6),3):
    q=path[i]+nrm[i]*side*(PATHW+.25)
    run.append([float(q[0]),float(prof[i]),float(q[1])])
  fences.append(run)
if NOPATH: fences=[]
rails=[]
print('fence runs',len(fences),'posts',sum(map(len,fences)))
# ---------------- props ----------------
def at(x,z): return Hc[int(np.clip(round((z+HALF)/CELL),0,N)),int(np.clip(round((x+HALF)/CELL),0,N))]
def cellslope(x,z):
  i=int(np.clip((z+HALF)/CELL,0,N-1));j=int(np.clip((x+HALF)/CELL,0,N-1));return slope[i,j]
props=[]
def free(x,z,r): return (NOPATH or tree.query([x,z])[0]>PATHW+r) and np.hypot(x-LOOK[0],z-LOOK[1])>PAD_R+3 and np.hypot(x-path[0][0],z-path[0][1])>14
TYPES=['pine_a','pine_b','pine_c','stones_a','stones_b','log','stump','branch','crystals']
tries=0
while sum(p[0]<3 for p in props)<420 and tries<60000:
  tries+=1;x,z=rng.uniform(-HALF+3,HALF-3,2);h=at(x,z);s=cellslope(x,z)
  dens=sstep(70,25,h)*sstep(32,18,s)*(.35+.65*fbm(x,z,1/35.))
  if rng.random()<dens*.9 and free(x,z,2.5):
    t=int(rng.integers(0,3));props.append([t,x,h-.3,z,rng.random()*6.283,float(rng.uniform(7,13.5))])
for k in range(110):
  for _ in range(200):
    x,z=rng.uniform(-HALF+3,HALF-3,2)
    if free(x,z,1.2): break
  h=at(x,z);props.append([3+int(rng.integers(0,2)),x,h-.25,z,rng.random()*6.283,float(rng.uniform(1.,3.2))])
k=0;tries=0
while k<(0 if NOPATH else 36) and tries<2000:   # logs, stumps and dead branches by the path, only where the ground beside it is level
  tries+=1;i=int(rng.integers(0,len(path)-30));sgn=rng.choice([-1,1]);q=path[i]+nrm[i]*sgn*(PATHW+rng.uniform(1.5,4))
  if cellslope(*q)>18 or abs(at(*q)-prof[i])>1.2: continue
  k+=1
  t=[5,6,7][k%3];props.append([t,q[0],at(*q)-.15,q[1],rng.random()*6.283,float({5:rng.uniform(3,5),6:rng.uniform(.9,1.4),7:rng.uniform(1.6,2.8)}[t])])
for k in range(0 if NOPATH else 60):   # big boulders beside the path, like the concept art
  for _ in range(60):
    i=int(rng.integers(5,len(path)-40));sgn=rng.choice([-1,1]);sz=float(rng.uniform(2.5,6));q=path[i]+nrm[i]*sgn*(PATHW+sz*.55+rng.uniform(.3,2.5))
    if free(q[0],q[1],sz*.45) and cellslope(*q)<35 and abs(fx(*q)-prof[i])<3: break
  props.append([3+int(rng.integers(0,2)),float(q[0]),fx(*q)-sz*.12,float(q[1]),rng.random()*6.283,sz])
print('props',len(props))
# ---------------- backdrop: a ring of big peaks beyond the edge ----------------
# ---------------- the land beyond the map: foothills, a main range of sharp peaks, a far range; big jagged facets ----------------
OR=1800.
def outer_h(x,z):
  d=np.maximum(np.abs(x),np.abs(z))-HALF;ang=np.arctan2(z,x);north=np.clip(-np.sin(ang),0,1)
  wx=x+60*fbm(x,z,1/300.);wz=z+60*fbm(x+500,z,1/300.)                       # warp, so ridges wander
  foot=(26+30*fbm(wx,wz,1/120.,5))*sstep(0,120,d)                            # forested foothills
  rid=ridged(wx,wz,1/260.,6);rid2=ridged(wx+2000,wz-900,1/140.,5)
  main=(210+230*north)*sstep(110,460,d)*(rid**1.25*.8+.2*rid2)              # the main range: sharp ridges and peaks
  far=(300+260*north)*sstep(600,1150,d)*ridged(wx-3000,wz+1700,1/420.,5)**1.4
  h=np.maximum(foot,np.maximum(main,far)*.92+foot*.3)
  for (px,pz,ph_,pr) in FINGERS3:                                            # the three fingers, far to the north
    dd=np.hypot(x-px,z-pz)*(1+.25*np.sin(np.arctan2(z-pz,x-px)*5+px));h=np.maximum(h,np.where(dd<pr,ph_*np.clip(1-dd/pr,0,1)**.9,-1e9))
  return h
FINGERS3=[(-150,-640,380,115),(-40,-700,430,120),(70,-650,370,110)]
# points: dense near the map, sparse far away; none inside the map
opts=[]
for ring_d,step in ((0,10),(80,16),(220,26),(500,40),(1000,60)):
  for gx_ in np.arange(-OR,OR+1,step):
    for gz_ in np.arange(-OR,OR+1,step):
      x_,z_=gx_+rng.uniform(-.38,.38)*step,gz_+rng.uniform(-.38,.38)*step;dd=max(abs(x_),abs(z_))-HALF
      nxt={0:80,80:220,220:500,500:1000,1000:1e9}[ring_d]
      if ring_d<=dd<nxt or (ring_d==0 and -1<dd<0): opts.append((x_,z_))
for t in np.linspace(-HALF,HALF,301):   # the map's edge, matched exactly
  for (x_,z_) in((t,-HALF),(t,HALF),(-HALF,t),(HALF,t)): opts.append((x_,z_))
for k in range(400):
  for (px,pz,ph_,pr) in FINGERS3: a=rng.uniform(0,6.283);r=pr*np.sqrt(rng.random());opts.append((px+r*np.cos(a),pz+r*np.sin(a)))
opts=np.array(opts);oh=outer_h(opts[:,0],opts[:,1])
oh+=rng.normal(0,1,len(oh))*np.clip(oh*.025,0,7)      # break up flat faces
def mapH(x,z): return Hc[int(np.clip(round((z+HALF)/CELL),0,N)),int(np.clip(round((x+HALF)/CELL),0,N))]
dd=np.maximum(np.abs(opts[:,0]),np.abs(opts[:,1]))-HALF
for i in np.nonzero(dd<90)[0]:                         # join the map's edge smoothly
  ex,ez=np.clip(opts[i,0],-HALF,HALF),np.clip(opts[i,1],-HALF,HALF);t=np.clip(dd[i]/90.,0,1);t=t*t*(3-2*t)
  oh[i]=mapH(ex,ez)*(1-t)+oh[i]*t-(.6 if dd[i]<.5 else 0)
tri=Delaunay(opts).simplices
cen=opts[tri].mean(1);inside=(np.abs(cen[:,0])<HALF-.01)&(np.abs(cen[:,1])<HALF-.01);tri=tri[~inside]
OV=np.stack([opts[:,0],oh,opts[:,1]],1).astype(np.float32)
print('beyond the map: %d points, %d facets, highest %.0f m'%(len(OV),len(tri),oh.max()))
# ---------------- boulders: separate chunky convex rocks (big flat planes), sat into the snow ----------------
from scipy.spatial import ConvexHull
BR=np.random.default_rng(55);BOUL=[];BTRI=[]
def boulder(cx,cz,r,sd):
  rr=np.random.default_rng(sd);n=int(rr.integers(11,17));hgt=r*rr.uniform(.85,1.15);sx,sz=rr.uniform(.8,1.25),rr.uniform(.8,1.25);rot=rr.uniform(0,6.283)
  P=[]
  for k in range(n):
    u=rr.uniform(-1,1);a=rr.uniform(0,6.283);q=np.sqrt(1-u*u);rad=rr.uniform(.82,1.08)
    x,y,z=q*np.cos(a)*rad*sx,u*rad,q*np.sin(a)*rad*sz
    if y>.6: y=.6+(y-.6)*.4          # flattish tops hold snow
    P.append((x,y,z))
  P+= [(np.cos(a)*1.05*sx,-.35,np.sin(a)*1.05*sz) for a in np.linspace(0,6.283,7)[:-1]+rr.uniform(0,1)]
  P=np.array(P);c,s_=np.cos(rot),np.sin(rot);X=P[:,0]*c-P[:,2]*s_;Z=P[:,0]*s_+P[:,2]*c
  g=min(at(cx+dx,cz+dz) for dx in(-r,0,r) for dz in(-r,0,r))
  V=np.stack([cx+X*r,g+(P[:,1]+.45)*hgt*.75,cz+Z*r],1);hull=ConvexHull(V)
  for f,eq in zip(hull.simplices,hull.equations):
    p,q,w=V[f];nrm=np.cross(q-p,w-p)
    if np.dot(nrm,eq[:3])<0: q,w=w,q
    if eq[1]<-.6: continue                  # bottom faces never show
    BTRI.extend([*p,*q,*w])
  BOUL.append((cx,cz,r*1.0))
k=0;tries=0
while k<55 and tries<3000:
  tries+=1;cx,cz=BR.uniform(-135,135,2)
  if np.hypot(cx-LOOK[0],cz-LOOK[1])<30 or any(np.hypot(cx-b[0],cz-b[1])<14 for b in BOUL): continue
  r=BR.uniform(2.6,6.5);boulder(cx,cz,r,900+k);k+=1
  for j in range(int(BR.integers(0,4))):   # smaller ones round it
    a=BR.uniform(0,6.283);d=r+BR.uniform(.6,2.5);r2=BR.uniform(.7,r*.6);boulder(cx+np.cos(a)*(d+r2*.5),cz+np.sin(a)*(d+r2*.5),r2,5000+k*7+j)
props=[p for p in props if not any(np.hypot(p[1]-b[0],p[3]-b[1])<b[2]+1.2 for b in BOUL)]
print('boulders',len(BOUL),'facets',len(BTRI)//9)
# ---------------- pine groves past the map edge ----------------
from scipy.interpolate import LinearNDInterpolator
OI=LinearNDInterpolator(opts,oh);ng=0
for k in range(9000):
  if ng>=700: break
  x,z=rng.uniform(-HALF-260,HALF+260,2);d=max(abs(x),abs(z))-HALF
  if d<4 or fbm(x,z,1/90.)<.02: continue
  h=float(OI(x,z));e=.6
  if not np.isfinite(h) or h>130: continue
  sl=max(abs(float(OI(x+e*3,z))-float(OI(x-e*3,z))),abs(float(OI(x,z+e*3))-float(OI(x,z-e*3))))/(6*e)
  if sl>.55: continue
  props.append([int(rng.integers(0,3)),x,h-.4,z,rng.random()*6.283,float(rng.uniform(8,15))]);ng+=1
print('outer pines',ng)
# ---------------- write ----------------
b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
out=dict(boul=b64(np.array(BTRI,np.float32)),bcol=[[round(b[0],2),round(b[1],2),round(b[2],2)] for b in BOUL],nopath=NOPATH,pathw=PATHW,half=HALF,cell=CELL,n=N,h=b64(Hc.astype(np.float32)),mat=b64(MAT),
  path=b64(np.concatenate([path,prof[:,None]],1).astype(np.float32)),
  start=[float(path[0][0]),float(prof[0]),float(path[0][1])],
  house=house,houseTris=b64(CW.astype(np.float32)),houseCol=b64(CC.astype(np.uint8)),housePal=HOUSE_PAL,
  fences=[[[round(v,2) for v in p] for p in r] for r in fences],rails=rails,props=[[int(p[0]),round(float(p[1]),2),round(float(p[2]),2),round(float(p[3]),2),round(float(p[4]),2),round(float(p[5]),2)] for p in props],types=TYPES,
  outer=dict(v=b64(OV),t=b64(tri.astype(np.uint32))))
js='/* Three Fingers: 300 x 300 m map made by tools/mapgen.py (heights on a %.1f m grid, path, lookout, props, backdrop peaks). */\nwindow.MAPDATA=%s;\n'%(CELL,json.dumps(out,separators=(',',':')))
open(sys.argv[1] if len(sys.argv)>1 else 'models/map_threefingers.js','w').write(js);print('map js kb',len(js)//1024)
np.save('/tmp/H.npy',Hc);np.save('/tmp/path.npy',np.concatenate([path,prof[:,None]],1))
