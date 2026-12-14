# Three Fingers map, version 2: a 300 x 300 m chunk of mountain built the way the concept art is drawn.
#   ground : smooth rolling snow, terraced into ledges wherever a mountain stands (snow lies on every ledge)
#   rock   : every riser between ledges is covered by big chunky rock pieces (convex blocks cut from
#            a dozen-odd planes: flat top, leaning walls, bevelled edges), stacked and overlapping like a cliff kit
#   river  : falls off the east ridge as a waterfall into a pool, winds through the valley between boulders,
#            and leaves through a gorge in the south ridge
#   lookout: the house stands on the highest of the three fingers; nothing on the map is higher
# Writes models/map_threefingers.js. Seeded: the same map comes out every time.
import numpy as np, json, base64, math, sys
from scipy.spatial import ConvexHull, HalfspaceIntersection, cKDTree
from scipy.ndimage import gaussian_filter, maximum_filter
rng=np.random.default_rng(11)
HALF=150.;CELL=1.0;N=int(2*HALF/CELL)
gx=np.linspace(-HALF,HALF,N+1);X,Z=np.meshgrid(gx,gx)        # [iz,ix]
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
# ---------------- the shapes of the mountains (smooth "how high would it be" fields) ----------------
P0=np.array([-30.,-42.])     # the lookout finger (highest point)
TOP=70.
SE=np.array([.62,.78]);SE/=np.linalg.norm(SE)   # the long side the ledges climb (toward the valley and the start)
def knoll(x,z):
  """the lookout: a tower of rock at the north-west end of a long ridge that climbs out of the valley from the
  south-east (the way in), with two lower fingers standing apart behind it"""
  dx,dz=x-P0[0],z-P0[1];d=np.hypot(dx,dz)
  core=TOP+8-(np.clip(d-7,0,None)/1.0)**1.25*1.15                      # steep tower round the top
  t=dx*SE[0]+dz*SE[1];sd=np.abs(-dx*SE[1]+dz*SE[0])                     # along / across the ridge
  wob=10*(fbm(t*.02+3,1.,1.)-.5)
  crest=TOP-4-np.clip(t,0,None)*.62-2.5*np.sin(t*.09)                   # the ridge crest falls toward the valley, in steps
  wid=9+np.clip(t,0,None)*.22
  spine=np.where(t>-6,crest-np.clip(np.abs(sd-wob)-wid*.35,0,None)**1.3*.8,-1e9)
  f2=62-(np.clip(np.hypot(x-(P0[0]+23),z-(P0[1]-20))-4,0,None))**1.25*1.5
  f3=55-(np.clip(np.hypot(x-(P0[0]-21),z-(P0[1]-27))-3.5,0,None))**1.25*1.5
  skirt=30-np.clip(d-22,0,None)*.75                                     # broad snowy shoulders round the foot
  s=np.maximum.reduce([core,spine,f2,f3,skirt])
  return np.minimum(s+4*(fbm(x,z,1/16.)-.5),TOP+1.5)
OUT=[(70,95,14,16),(-95,40,12,13),(-70,105,10,11),(40,-95,9,12),(105,30,11,14),(-110,-20,9,12)]   # rock outcrops on the valley floor
def outcrops(x,z):
  o=np.full(np.shape(x),-1e9)
  for (cx,cz,r,h) in OUT: o=np.maximum(o,h-(np.clip(np.hypot(x-cx,z-cz)-r*.3,0,None)/r)**1.4*h*1.2+2*(fbm(x,z,1/9.)-.5))
  return o
def rim(x,z):   # the ring of ridges round the map's edge: high in the north, lower east and west, low in the south
  ed=HALF-np.maximum(np.abs(x),np.abs(z));th=np.arctan2(z,x)
  north=np.clip(-np.sin(th),0,1);south=np.clip(np.sin(th),0,1)
  A=(30+22*north-14*south)*(.55+.6*ridged(x+300,z,1/70.,4))
  W=42+20*north-10*south+14*(fbm(x,z,1/60.)-.5)
  return np.minimum(A*sstep(W,4,ed)+3*(fbm(x,z,1/15.)-.5),56)
def base(x,z):   # rolling snow on the valley floor
  return 5*fbm(x,z,1/90.)+2.2*fbm(x+77,z-31,1/30.)-2.5+3*sstep(40,-140,z)
KL=[3.,12.,20.5,29.,37.,45.,52.5,59.5,65.,TOP]          # the lookout's ledge heights
RL=[4.,11.,18.,25.,32.,39.,46.,53.]                    # the ridges' ledge heights
def terrace(S,L,seed,wob=.42,ramp=.4,cap=.62):
  """snow ledges: each ledge level wobbles across the map (so bands never line up), and the snow on a ledge
  ramps up toward the next riser, so the rock steps are short and the slopes between them are snow"""
  LL=[]
  for i,l in enumerate(L):
    step=(L[i+1]-l) if i+1<len(L) else (l-L[i-1])
    w=0 if i==len(L)-1 and l==TOP else wob*step*(fbm(X+seed*131+i*57,Z-seed*71+i*33,1/45.,3)-.5)*2
    LL.append(l+w+np.zeros(S.shape))
  k=np.zeros(S.shape,int)
  for i in range(len(L)): k[S>=LL[i]]=i+1
  out=np.full(S.shape,-1e9)
  for i in range(len(L)):
    m=k==i+1;l=LL[i][m];nxt=LL[i+1][m] if i+1<len(L) else l+1e-3
    out[m]=l+np.minimum(ramp*(S[m]-l),np.maximum(nxt-l,0)*cap)
  return out,k,LL
SK=np.maximum(knoll(X,Z),outcrops(X,Z));SR=rim(X,Z)
TK,KK,KLL=terrace(SK,KL,1,wob=.3,ramp=.32,cap=.5);TR,KR,RLL=terrace(SR,RL,2,wob=.45,ramp=.5,cap=.7)
HB=base(X,Z)
H=np.maximum(HB,np.maximum(TK,TR))
H=gaussian_filter(H,1.6)   # steps soften into snow slopes; rock covers the steep ones
# the lookout's top is level for the house
dP=np.hypot(X-P0[0],Z-P0[1]);H[(dP<9)]=np.maximum(H[(dP<9)],TOP)
# ---------------- the river ----------------
def chaikin(p,n=4):
  for _ in range(n):
    q=[p[0]]
    for a,b in zip(p[:-1],p[1:]): q+= [a*.75+b*.25,a*.25+b*.75]
    q.append(p[-1]);p=np.array(q)
  return p
def resample(p,step=1.):
  d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];t=np.arange(0,d[-1],step)
  return np.stack([np.interp(t,d,p[:,0]),np.interp(t,d,p[:,1])],1)
UP=resample(chaikin(np.array([[152.,-58],[138,-62],[126,-56],[117,-57]])))          # the stream on the east ridge, to the lip
LIP=UP[-1].copy()
DOWN=resample(chaikin(np.array([[103.,-55],[92,-40],[84,-16],[66,2],[58,26],[66,48],[52,70],[24,84],[6,104],[-10,124],[-22,140],[-26,153]])))
POOL=DOWN[0].copy()
def surfH(p): # ground the river runs through, smoothed along its course
  return np.array([H[int(round((z+HALF)/CELL)),int(round((x+HALF)/CELL))] if abs(x)<=HALF and abs(z)<=HALF else H[int(np.clip(round((z+HALF)/CELL),0,N)),int(np.clip(round((x+HALF)/CELL),0,N))] for x,z in p])
upW=surfH(UP);WL_up=np.minimum.accumulate(gaussian_filter(upW,6)-1.4);WL_up=np.minimum(WL_up,WL_up[0])
dnW=surfH(DOWN);dnW=np.minimum(dnW,3.5)
WL_dn=np.minimum.accumulate(np.minimum(gaussian_filter(dnW,10)-1.2,2.2))   # always running downhill
# half widths: narrow on the ridge, a wide pool under the fall, broad bends, narrow again in the gorge
wup=np.full(len(UP),2.0)
tdn=np.linspace(0,1,len(DOWN));wdn=3.6+1.4*np.sin(tdn*17)+5.5*np.exp(-(tdn/.03)**2)-1.2*sstep(.82,.95,tdn)
def carve(path,WL,W,H):
  tree=cKDTree(path);pts=np.stack([X.ravel(),Z.ravel()],1);d,i=tree.query(pts,distance_upper_bound=40)
  ok=np.isfinite(d);d=np.where(ok,d,1e9);i=np.minimum(i,len(path)-1)
  w=W[i];wl=WL[i];bank=3.5+2.5*fbm(pts[:,0],pts[:,1],1/20.)
  bed=wl-1.1+1.1*np.clip(d/w,0,1)**2                       # dish under the water
  up=wl+.25+(d-w)*.55                                     # banks
  prof=np.where(d<w,bed,np.where(d<w+bank*3,up,1e9))
  return np.minimum(H.ravel(),prof).reshape(H.shape)
H=carve(DOWN,WL_dn,wdn,H);H=carve(UP,WL_up,wup,H)
print('ground %.1f .. %.1f'%(H.min(),H.max()))
# ---------------- rock pieces ----------------
RT=[];RTONE=[];PIECES=[]
def polytope(c,ra,ro,top,bot,yaw,seed,lean=(.04,.22),bev=(4,7),boulder=False,capP=.9):
  """A chunk of rock: a convex block cut from planes, in a frame turned by yaw (local x along the cliff, z outward)."""
  r=np.random.default_rng(seed);hy=(top-bot)/2;cy=(top+bot)/2;pl=[]
  t=r.uniform(0,.2 if not boulder else .35);a=r.uniform(0,6.283)
  pl.append(((math.sin(t)*math.cos(a),math.cos(t),math.sin(t)*math.sin(a)),hy))          # top, a little tilted
  pl.append(((0,-1,0),hy))
  ns=int(r.integers(6,10))
  for i in range(ns):                                                                        # walls, leaning back
    a=i/ns*6.283+r.uniform(-.28,.28);ex,ez=math.cos(a),math.sin(a);rad=1/math.sqrt((ex/ra)**2+(ez/ro)**2)
    l=r.uniform(*lean)*(1.6 if boulder else 1);n=(ex*math.cos(l),math.sin(l),ez*math.cos(l))
    pl.append((n,rad*math.cos(l)*r.uniform(.86,1.)))
  for i in range(int(r.integers(*bev))):                                                    # bevels along the top edges
    a=r.uniform(0,6.283);ex,ez=math.cos(a),math.sin(a);rad=1/math.sqrt((ex/ra)**2+(ez/ro)**2)
    ph=math.radians(r.uniform(28,58));n=(ex*math.cos(ph),math.sin(ph),ez*math.cos(ph))
    p=(ex*rad*r.uniform(.55,.88),hy,ez*rad*r.uniform(.55,.88));pl.append((n,n[0]*p[0]+n[1]*p[1]+n[2]*p[2]))
  if boulder:
    for i in range(int(r.integers(3,6))):                                                   # rounder: lower bevels too
      a=r.uniform(0,6.283);ex,ez=math.cos(a),math.sin(a);rad=1/math.sqrt((ex/ra)**2+(ez/ro)**2)
      ph=math.radians(-r.uniform(25,50));n=(ex*math.cos(ph),math.sin(ph),ez*math.cos(ph))
      p=(ex*rad*.8,-hy*.4,ez*rad*.8);pl.append((n,n[0]*p[0]+n[1]*p[1]+n[2]*p[2]))
  pl=[(n,d) for n,d in pl if d>1e-3]
  emit(pl,np.zeros(3),c,cy,yaw,r,None)
  if r.random()<capP:
    capd=r.uniform(.55,1.0)*(1.3 if boulder else 1)
    cp=[(n,d+(r.uniform(.35,.6) if n[1]>.9 else (.28 if abs(n[1])<.5 else .34))) for n,d in pl if n[1]>-.9]
    cp.append(((0,-1,0),-(hy-capd)))
    emit(cp,np.array([0,hy-capd*.4,0]),c,cy,yaw,r,255)
  PIECES.append((c[0],c[1],max(ra,ro),top))
def emit(pl,inside,c,cy,yaw,r,tone):
  hs=np.array([[n[0],n[1],n[2],-d] for n,d in pl])
  try: V=HalfspaceIntersection(hs,inside).intersections;hull=ConvexHull(V)
  except Exception: return
  cyw,syw=math.cos(yaw),math.sin(yaw)
  W=np.stack([c[0]+V[:,0]*cyw-V[:,2]*syw,cy+V[:,1],c[1]+V[:,0]*syw+V[:,2]*cyw],1)
  eqk={}
  for f,eq in zip(hull.simplices,hull.equations):
    if eq[1]<-.7: continue                                   # undersides never show
    p,q,w=W[f];n=np.cross(q-p,w-p)
    key=tuple(np.round(eq[:3],2))
    if key not in eqk: eqk[key]=tone if tone is not None else int(r.integers(0,250))
    nw=np.array([eq[0]*cyw-eq[2]*syw,eq[1],eq[0]*syw+eq[2]*cyw])
    if np.dot(n,nw)<0: q,w=w,q
    RT.extend([*p,*q,*w]);RTONE.append(eqk[key])
def gat(x,z): return H[int(np.clip(round((z+HALF)/CELL),0,N)),int(np.clip(round((x+HALF)/CELL),0,N))]
riv=cKDTree(np.r_[DOWN,UP]);rivW=np.r_[wdn,wup]
def inriver(x,z,pad=0.):
  d,i=riv.query([x,z]);return d<rivW[i]+pad
def risers(S,L,LL,K,scale,seed0,lean=(.04,.22),steep=.6,keep=.25):
  """cover every riser (where the ledge index steps up) with pieces, biggest at the bottom"""
  rs=np.random.default_rng(seed0);n=0
  gS=np.gradient(gaussian_filter(S,2.5));SL=np.hypot(*gS)
  for k in range(1,len(L)+1):
    m=(K>=k);edge=m&~(np.roll(m,1,0)&np.roll(m,-1,0)&np.roll(m,1,1)&np.roll(m,-1,1))
    iz,ix=np.nonzero(edge)
    if len(iz)==0: continue
    pts=np.stack([gx[ix],gx[iz]],1);rs.shuffle(pts)
    tier=(L[k-1]-(L[k-2] if k>1 else L[0]-6))
    sp=np.clip(tier*.75,4.5,9)*scale;taken=[]
    for (x,z) in pts:
      if abs(x)>HALF-1 or abs(z)>HALF-1: continue
      if taken and min((x-a)**2+(z-b)**2 for a,b in taken[-400:])<sp*sp: continue
      if inriver(x,z,1.5): continue
      i=int(round((z+HALF)/CELL));j=int(round((x+HALF)/CELL))
      if SL[i,j]<steep and rs.random()>keep: continue
      taken.append((x,z));nx,nz=-gS[1][i,j],-gS[0][i,j];l=math.hypot(nx,nz)
      if l<1e-6: continue
      nx/=l;nz/=l;yaw=math.atan2(nz,nx)-math.pi/2+rs.uniform(-.25,.25)
      w=sp*rs.uniform(.75,1.05);dep=rs.uniform(5.5,9.5)*scale
      cx,cz=x-nx*dep*.3,z-nz*dep*.3
      top=max(LL[k-1][i,j],gat(x-nx*3,z-nz*3))+rs.uniform(.2,1.4)
      below=gat(x+nx*7,z+nz*7)
      bot=min(below,top-3)-2.5-rs.uniform(0,2)
      if rs.random()<.15: top+=rs.uniform(2,6)   # now and then a block stands proud: a crag
      polytope((cx,cz),w,dep/2,top,bot,yaw,seed0*1000+n,lean=lean);n+=1
      if rs.random()<.35:    # a smaller piece stacked on or leaning against it: breaks the line
        a=rs.uniform(-1,1)*w*.6;cx2,cz2=cx+math.cos(yaw)*a+nx*dep*.2,cz+math.sin(yaw)*a+nz*dep*.2
        polytope((cx2,cz2),w*rs.uniform(.35,.6),dep*.3,top-rs.uniform(1,4),bot,yaw+rs.uniform(-.5,.5),seed0*1000+50000+n,lean=lean);n+=1
  return n
nk=risers(SK,KL,KLL,KK,1.45,1,lean=(.02,.16),steep=.85,keep=.2)
nr=risers(SR,RL,RLL,KR,1.3,2,steep=1.0,keep=.06)
# the lookout's top: one big crowning block under the house
polytope((P0[0],P0[1]),11,10,TOP+.05,TOP-10,.3,77,lean=(.02,.08),bev=(5,8))
print('pieces: lookout %d, ridges %d'%(nk,nr))
# boulders: clusters on the valley floor, a line along each river bank, talus under the cliffs
nb=0
def boulder(x,z,r,seed):
  global nb
  g=min(gat(x+dx,z+dz) for dx in(-r*.7,0,r*.7) for dz in(-r*.7,0,r*.7))
  hh=r*np.random.default_rng(seed).uniform(.75,1.15)
  polytope((x,z),r*np.random.default_rng(seed+1).uniform(.8,1.2),r,g+hh*.85,g-hh*.5,np.random.default_rng(seed+2).uniform(0,6.3),seed,boulder=True,bev=(4,7));nb+=1
bs=np.random.default_rng(5)
for k in range(46):
  for _ in range(60):
    x,z=bs.uniform(-130,130,2)
    if SK[int(round((z+HALF))),int(round((x+HALF)))]<KL[0]-2 and SR[int(round((z+HALF))),int(round((x+HALF)))]<RL[0]-1 and not inriver(x,z,3): break
  r=bs.uniform(1.8,4.2);boulder(x,z,r,7000+k*11)
  for j in range(int(bs.integers(0,4))):
    a=bs.uniform(0,6.283);d=r+bs.uniform(.5,2.5);r2=bs.uniform(.5,r*.55)
    if not inriver(x+math.cos(a)*d,z+math.sin(a)*d,.5): boulder(x+math.cos(a)*d,z+math.sin(a)*d,r2,7000+k*11+j+1)
for path,W,s0 in((DOWN,wdn,9000),):
  nrm=np.gradient(path,axis=0);nrm=np.stack([-nrm[:,1],nrm[:,0]],1);nrm/=np.linalg.norm(nrm,axis=1)[:,None]+1e-9
  i=3
  while i<len(path)-3:
    side=bs.choice([-1,1]);r=bs.uniform(.6,2.4);q=path[i]+nrm[i]*side*(W[i]+r*bs.uniform(.1,.7))
    if abs(q[0])<HALF-2 and abs(q[1])<HALF-2: boulder(q[0],q[1],r,s0+i)
    if bs.random()<.3:   # a rock in the water
      q=path[i]+nrm[i]*bs.uniform(-.5,.5)*W[i];boulder(q[0],q[1],bs.uniform(.5,1.1),s0+50000+i)
    i+=int(bs.integers(3,9))
print('boulders',nb,'rock facets',len(RTONE))
RT=np.array(RT,np.float32);RTONE=np.array(RTONE,np.uint8)
# ---------------- what you can stand on: ground or rock, whichever is higher (1 m grid, for placing things) ----------------
R=np.full(H.shape,-1e9,np.float32);T3=RT.reshape(-1,3,3)
for tri in T3:
  a,b,c=tri;n=np.cross(b-a,c-a)
  if n[1]<=1e-4: continue
  x0,x1=int(np.floor(min(tri[:,0])+HALF)),int(np.ceil(max(tri[:,0])+HALF));z0,z1=int(np.floor(min(tri[:,2])+HALF)),int(np.ceil(max(tri[:,2])+HALF))
  x0,z0=max(x0,0),max(z0,0);x1,z1=min(x1,N),min(z1,N)
  if x1<x0 or z1<z0: continue
  xs=np.arange(x0,x1+1)-HALF;zs=np.arange(z0,z1+1)-HALF;XX,ZZ=np.meshgrid(xs,zs)
  d=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2])
  if abs(d)<1e-9: continue
  l1=((b[2]-c[2])*(XX-c[0])+(c[0]-b[0])*(ZZ-c[2]))/d;l2=((c[2]-a[2])*(XX-c[0])+(a[0]-c[0])*(ZZ-c[2]))/d;l3=1-l1-l2
  m=(l1>=-.01)&(l2>=-.01)&(l3>=-.01)
  y=l1*a[1]+l2*b[1]+l3*c[1];sub=R[z0:z1+1,x0:x1+1];sub[m]=np.maximum(sub[m],y[m])
# snow drifts banked against the rocks, so they sit in the snow instead of standing on it
Rm=np.where(R>-1e8,R,H);D=gaussian_filter(maximum_filter(Rm,5),2.2)-2.0
rd,_=riv.query(np.stack([X.ravel(),Z.ravel()],1));rd=rd.reshape(H.shape);RW=np.interp(rd,[0,6,11],[0,0,1])
H=np.where(D>H,H+np.minimum(np.minimum(D,np.where(R>-1e8,R-.3,D))-H,2.4)*.85*RW,H)
ON_ROCK=R>H+.3
# ---------------- water ----------------
WP=[];WC=[]
def ribbon(path,WL,W,col,ext=.6):
  nrm=np.gradient(path,axis=0);nrm=np.stack([-nrm[:,1],nrm[:,0]],1);nrm/=np.linalg.norm(nrm,axis=1)[:,None]+1e-9
  for i in range(len(path)-1):
    a0=path[i]+nrm[i]*(W[i]+ext);a1=path[i]-nrm[i]*(W[i]+ext);b0=path[i+1]+nrm[i+1]*(W[i+1]+ext);b1=path[i+1]-nrm[i+1]*(W[i+1]+ext)
    A=[a0[0],WL[i],a0[1]];B=[a1[0],WL[i],a1[1]];C=[b1[0],WL[i+1],b1[1]];D=[b0[0],WL[i+1],b0[1]]
    for tri in((A,C,B),(A,D,C)):
      WP.extend(sum(tri,[]))
      sh=.96+.08*((i*7)%5)/5
      WC.extend([c*sh for c in col]*3)
WATER=[.44,.62,.74]
ribbon(DOWN,WL_dn,wdn,WATER);ribbon(UP,WL_up,wup,WATER)
# the fall: a curtain from the lip down to the pool, bowing out over the rocks
y0=float(WL_up[-1]);y1=float(WL_dn[0]);out=POOL-LIP;out/=np.linalg.norm(out);side=np.array([-out[1],out[0]])
STEPS=14;FW=2.4
for s in range(STEPS):
  def at_(t):
    y=y0+(y1-y0)*t;h=(1-(1-t)**2)*np.linalg.norm(POOL-LIP)*.55+2.2*math.sin(t*math.pi)
    p=LIP+out*(h+.8);return p,y
  (p0,ya),(p1,yb)=at_(s/STEPS),at_((s+1)/STEPS)
  w0=FW*(1+s/STEPS*.5);w1=FW*(1+(s+1)/STEPS*.5)
  A=[*(p0+side*w0)];B=[*(p0-side*w0)];C=[*(p1-side*w1)];D=[*(p1+side*w1)]
  A=[A[0],ya,A[1]];B=[B[0],ya,B[1]];C=[C[0],yb,C[1]];D=[D[0],yb,D[1]]
  for tri in((A,B,C),(A,C,D),(A,C,B),(A,D,C)):        # both sides visible
    WP.extend(sum(tri,[]));t=s/STEPS;WC.extend([.78+.12*t,.86+.08*t,.94]*3)
# foam on the pool
for k in range(10):
  a=k/10*6.283;b=(k+1)/10*6.283;r0=wdn[0]*.55;c0=POOL+out*1.5
  WP.extend([c0[0],y1+.06,c0[1],c0[0]+math.cos(b)*r0,y1+.06,c0[1]+math.sin(b)*r0,c0[0]+math.cos(a)*r0,y1+.06,c0[1]+math.sin(a)*r0]);WC.extend([.9,.93,.98]*3)
print('water tris',len(WP)//9)
# ---------------- the lookout cabin ----------------
def cabin():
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
CW=np.stack([P0[0]+CT[:,0]*ca-CT[:,2]*sa,CT[:,1]+TOP,P0[1]+CT[:,0]*sa+CT[:,2]*ca],1)
HOUSE_PAL=[(132,100,72),(84,62,46),(46,54,66),(214,214,228),(120,108,106)]
house=dict(x=float(P0[0]),z=float(P0[1]),y=TOP,ang=ang,deck=7.6,deckY=.5,cabin=4.6,stepx=3.8,stepw=1.0)
# ---------------- trees and logs (placeholders until the real assets) ----------------
TYPES=['pine_a','pine_b','pine_c','stones_a','stones_b','log','stump','branch','crystals']
gy,gxx=np.gradient(gaussian_filter(H,1.5));SLOPE=np.hypot(gy,gxx)
props=[];tries=0
while len(props)<520 and tries<80000:
  tries+=1;x,z=rng.uniform(-HALF+2,HALF-2,2);i=int(round(z+HALF));j=int(round(x+HALF))
  if ON_ROCK[i,j] or SLOPE[i,j]>.6 or inriver(x,z,2.5) or np.hypot(x-P0[0],z-P0[1])<12: continue
  if np.any(ON_ROCK[max(0,i-2):i+3,max(0,j-2):j+3]): continue
  dens=(.25+.75*sstep(.45,.7,fbm(x,z,1/40.)))*(1 if H[i,j]<TOP-3 else 0)
  if rng.random()<dens: props.append([int(rng.integers(0,3)),x,H[i,j]-.3,z,rng.random()*6.283,float(rng.uniform(7,13.5))])
for k in range(24):
  for _ in range(200):
    x,z=rng.uniform(-HALF+4,HALF-4,2);i=int(round(z+HALF));j=int(round(x+HALF))
    if not ON_ROCK[i,j] and SLOPE[i,j]<.2 and not inriver(x,z,2): break
  t=[5,6][k%2];props.append([t,x,H[i,j]-.15,z,rng.random()*6.283,float(rng.uniform(3,5) if t==5 else rng.uniform(.9,1.4))])
print('props',len(props))
# ---------------- write ----------------
start=[float(22),float(gat(22,132)),132.]
b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
out=dict(v=2,nopath=True,pathw=1.9,half=HALF,cell=CELL,n=N,h=b64(H.astype(np.float32)),mat=b64(np.zeros((N+1)*(N+1),np.uint8)),
  path=b64(np.array([[22,132,start[1]],[22,131,start[1]]],np.float32)),start=start,
  house=house,houseTris=b64(CW.astype(np.float32)),houseCol=b64(CC.astype(np.uint8)),housePal=HOUSE_PAL,fences=[],rails=[],
  rock=b64(RT),rtone=b64(RTONE),water=b64(np.array(WP,np.float32)),wcol=b64(np.array(WC,np.float32)),
  props=[[int(p[0]),round(float(p[1]),2),round(float(p[2]),2),round(float(p[3]),2),round(float(p[4]),2),round(float(p[5]),2)] for p in props],types=TYPES)
js='/* Three Fingers v2: 300 x 300 m, terraced snow, rock pieces, river (tools/mapgen2.py). */\nwindow.MAPDATA=%s;\n'%json.dumps(out,separators=(',',':'))
open(sys.argv[1] if len(sys.argv)>1 else 'models/map_threefingers.js','w').write(js);print('map js kb',len(js)//1024)
np.save('/tmp/H2.npy',H);np.save('/tmp/R2.npy',R)
