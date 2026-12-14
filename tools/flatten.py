# Solid-colour version of a textured, rigged Meshy .glb (made for the Arctic Elder):
# usage: python3 tools/flatten.py SRC=model.glb SKIN=<name of its models/*.js> OUT=<new name> [CUT=1]
# CUT=0 (default): the mesh as it is, each face filled with the one colour covering most of it.
# CUT=1: faces are also cut along the colour shapes of the texture (much more detail, many more triangles).
# the triangles are CUT along the colour boundaries of the texture
# (traced and simplified into straight-edged shapes), instead of being subdivided into a grid.
import numpy as np, cv2, base64, io, sys, json
from PIL import Image
from collections import defaultdict
import shapely
from shapely.geometry import Polygon, MultiPolygon, box
from shapely import STRtree
import mapbox_earcut as earcut
from glbread import read
ARGS=dict(SRC='/mnt/user-data/uploads/17bea32c-Meshy_AI_Arctic_Elder_20261213_animate_1.glb',SKIN='arcticelder',K=12,MODE=7,SEED=1,LW=.5,MERGE=7.,DETAIL=60.,WHITE=215,EPS=2.5,MINAREA=12.,MINPIECE=.35,OUT='arcticflat',DEST='models',CUT=0,TIDY=2,EYES=0,DMIN=8.,DMAX=400.,DCON=35.,HEADY=.8,FACE=0,FACEY=.78,FACESKIN=.05,FEPS=.7,FK=9,PEYES=1,IRISL=70,IRMIN=20.,IRMAX=900.,IRSCALE=1.0,SCW=2.0,SCH=1.25,BROWF=.3,DEBUG=0)
for a in sys.argv[1:]:
  k,v=a.split('=');ARGS[k]=type(ARGS[k])(v)
d=read(ARGS['SRC'])
tex=np.asarray(d['tex']);S=tex.shape[0]
P,UV,IX=d['P'].astype(np.float64),d['UV'].astype(np.float64),d['IX'].astype(np.int64)
NJ=int(d['JN'].max())+1;W=np.zeros((len(P),NJ))
for i in range(len(P)):
  for j in range(4): W[i,d['JN'][i,j]]+=d['W'][i,j]
T2=UV*S   # texel coordinates
# ---------- 1. colour regions in the texture ----------
mask=np.zeros((S,S),np.uint8)
for t in IX: cv2.fillPoly(mask,[np.round(T2[t]*4).astype(np.int32)],1,shift=2)
sm=cv2.cvtColor(cv2.pyrMeanShiftFiltering(cv2.cvtColor(tex,cv2.COLOR_RGB2BGR),8,14,maxLevel=2),cv2.COLOR_BGR2RGB);lab=cv2.cvtColor(sm,cv2.COLOR_RGB2LAB).astype(np.float32);lab[...,0]*=ARGS['LW']
ys,xs=np.nonzero(mask);rng=np.random.default_rng(ARGS['SEED']);sel=rng.choice(len(ys),min(250000,len(ys)),replace=False)
K=ARGS['K'];_,_,C=cv2.kmeans(lab[ys[sel],xs[sel]],K,None,(3,60,.2),4,cv2.KMEANS_PP_CENTERS)
D=((lab[ys,xs][:,None]-C[None])**2).sum(-1).argmin(1);L=np.full((S,S),255,np.uint8);L[ys,xs]=D
L0=L.copy();L=np.where(mask>0,cv2.medianBlur(L,ARGS['MODE']),255).astype(np.uint8)
tl=cv2.cvtColor(tex,cv2.COLOR_RGB2LAB).astype(np.float32);er=cv2.erode(mask,np.ones((7,7),np.uint8))
pal=[]
for k in range(K):
  s_=(L==k)&(er>0)
  if s_.sum()<50: s_=(L==k)
  c=tl[s_]
  if len(c)==0: pal.append(np.array([0,128,128.]));continue
  med=np.median(c,0);dd=np.linalg.norm(c-med,axis=1);pal.append(c[dd<=np.percentile(dd,70)].mean(0))
pal=np.array(pal);remap=list(range(K))
for i in range(K):
  for j in range(i):
    if remap[j]==j and np.linalg.norm(pal[i]-pal[j])<ARGS['MERGE']: remap[i]=j;break
rm=np.array(remap+[255]*(256-K),np.uint8);L=np.where(L<255,rm[L],255).astype(np.uint8);L0=np.where(L0<255,rm[L0],255)
palLab=pal.copy();pal=cv2.cvtColor(np.clip(pal,0,255).astype(np.uint8)[None],cv2.COLOR_LAB2RGB)[0].astype(float)
keep=(mask>0)&(L0<255)&(L<255);dl=np.zeros(L.shape);dl[keep]=np.abs(palLab[L0[keep],0]-palLab[L[keep],0])
L=np.where(keep&(dl>ARGS['DETAIL']),L0,L).astype(np.uint8)
hi=(mask>0)&(cv2.cvtColor(tex,cv2.COLOR_RGB2LAB)[...,0]>ARGS['WHITE'])
if hi.sum(): wk=len(pal);pal=np.vstack([pal,np.median(tex[hi],0)]);L=np.where(hi,wk,L).astype(np.uint8)
labels=sorted(set(np.unique(L[mask>0]).tolist())-{255})
print('colours',len(labels))
if not ARGS['CUT']:
  # ---------- plain: one colour a face, the colour covering most of it ----------
  def dom(t):
    p=np.round(T2[t]*4).astype(np.int32);x0,y0=np.maximum(p.min(0)//4-1,0);x1,y1=np.minimum(p.max(0)//4+2,S)
    m=np.zeros((y1-y0,x1-x0),np.uint8);cv2.fillPoly(m,[p-np.array([x0*4,y0*4])],1,shift=2);l=L[y0:y1,x0:x1][m>0];l=l[l<255]
    if len(l)==0:
      c=np.clip(T2[t].mean(0).astype(int),0,S-1);v=L[c[1],c[0]];return (labels[0] if v==255 else int(v)),0.
    b=np.bincount(l,minlength=len(pal));return int(b.argmax()),b.max()/b.sum()
  res=[dom(t) for t in IX];lab_f=np.array([r[0] for r in res]);pur=np.array([r[1] for r in res])
  # on the head, a face that is partly brow or hair shows the brow/hair, not the skin under it
  if ARGS['BROWF']>0:
    pl0=cv2.cvtColor(np.clip(pal,0,255).astype(np.uint8)[None],cv2.COLOR_RGB2LAB)[0].astype(float)
    skin0=int(np.argmax([(c[1]-128)+(c[2]-128)*.5 if c[0]>90 else -1e9 for c in pl0]));top0=P[:,1].max();nb_=0
    for ti,t in enumerate(IX):
      if lab_f[ti]!=skin0 or P[t][:,1].mean()<.85*top0: continue
      p=np.round(T2[t]*4).astype(np.int32);x0,y0=np.maximum(p.min(0)//4-1,0);x1,y1=np.minimum(p.max(0)//4+2,S)
      m=np.zeros((y1-y0,x1-x0),np.uint8);cv2.fillPoly(m,[p-np.array([x0*4,y0*4])],1,shift=2);l=L[y0:y1,x0:x1][m>0];l=l[l<255]
      if not len(l): continue
      b=np.bincount(l,minlength=len(pal)).astype(float)/len(l);b[skin0]=0;k=int(b.argmax())
      if b[k]>=ARGS['BROWF'] and pl0[k][0]>pl0[skin0][0]-25 and abs(pl0[k][1]-128)<22: lab_f[ti]=k;nb_+=1   # greyish, not dark lid or shadow
    print('brow/hair faces fixed',nb_)
  # tidy: a face that is mixed and whose neighbours agree on another colour takes theirs
  pk=lambda i:tuple(np.round(P[i],5));ed=defaultdict(list)
  for ti,t in enumerate(IX):
    for x,y in((t[0],t[1]),(t[1],t[2]),(t[2],t[0])):
      A_,B_=pk(x),pk(y);ed[(A_,B_) if A_<B_ else (B_,A_)].append(ti)
  nb=defaultdict(set)
  for l_ in ed.values():
    for a_ in l_:
      for b_ in l_:
        if a_!=b_: nb[a_].add(b_)
  from collections import Counter
  for it in range(ARGS['TIDY']):
    new=lab_f.copy()
    for ti in range(len(IX)):
      c=Counter(lab_f[j] for j in nb[ti])
      if not c: continue
      lb,n=c.most_common(1)[0]
      if lb!=lab_f[ti] and n>=2 and (pur[ti]<.75 or lab_f[ti] not in c): new[ti]=lb
    lab_f=new
  # small, high-contrast shapes (eyes, catch-lights) are the one thing cut into the faces, so the face still has eyes
  palL=cv2.cvtColor(np.clip(pal,0,255).astype(np.uint8)[None],cv2.COLOR_RGB2LAB)[0].astype(float)[:,0]
  small=[]
  if ARGS['EYES']:
    for k in labels:
      cs,_=cv2.findContours((L==k).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
      for c in cs:
        ar=cv2.contourArea(c)
        if ARGS['DMIN']<=ar<=ARGS['DMAX']:
          x,y,w_,h_=cv2.boundingRect(c);ring=L[max(0,y-3):y+h_+3,max(0,x-3):x+w_+3];ring=ring[(ring!=k)&(ring<255)]
          if len(ring)==0: continue
          sur=np.bincount(ring).argmax()
          if abs(palL[k]-palL[sur])>=ARGS['DCON']:
            pg=Polygon(cv2.approxPolyDP(c,.8,True)[:,0,:].astype(float)+.5).buffer(0)
            if pg.area>0: small.append((k,pg))
    print('detail shapes cut in',len(small))
  stree=STRtree([g for _,g in small]) if small else None
  # the face: triangles on the head that show skin get every colour shape cut in (brows, eyes, nose, lips, beard edge)
  face=set()
  if ARGS['FACE']:
    palLab=cv2.cvtColor(np.clip(pal,0,255).astype(np.uint8)[None],cv2.COLOR_RGB2LAB)[0].astype(float)
    skin=int(np.argmax([(c[1]-128)+(c[2]-128)*.5 if c[0]>90 else -1e9 for c in palLab]))   # the warmest light colour
    top=P[:,1].max()
    for ti,t in enumerate(IX):
      if P[t][:,1].mean()<ARGS['FACEY']*top: continue
      p=np.round(T2[t]*4).astype(np.int32);x0,y0=np.maximum(p.min(0)//4-1,0);x1,y1=np.minimum(p.max(0)//4+2,S)
      m=np.zeros((y1-y0,x1-x0),np.uint8);cv2.fillPoly(m,[p-np.array([x0*4,y0*4])],1,shift=2);l=L[y0:y1,x0:x1][m>0]
      if len(l) and (l==skin).mean()>ARGS['FACESKIN']: face.add(ti)
    # the face gets its own, finer set of colours (iris, pupil, lids, nose and lip shading), taken from the face texels only
    fm=np.zeros((S,S),np.uint8)
    for ti in face: cv2.fillPoly(fm,[np.round(T2[IX[ti]]*4).astype(np.int32)],1,shift=2)
    fy,fx=np.nonzero(fm);flab=cv2.cvtColor(cv2.GaussianBlur(tex,(3,3),0),cv2.COLOR_RGB2LAB).astype(np.float32)
    _,_,FC=cv2.kmeans(flab[fy,fx],ARGS['FK'],None,(3,80,.1),6,cv2.KMEANS_PP_CENTERS)
    fl=((flab[fy,fx][:,None]-FC[None])**2).sum(-1).argmin(1)
    base=len(pal);fpal=[]
    for k in range(ARGS['FK']):
      c=tl[fy,fx][fl==k];fpal.append(np.median(c,0) if len(c) else FC[k])
    fpal=cv2.cvtColor(np.clip(np.array(fpal),0,255).astype(np.uint8)[None],cv2.COLOR_LAB2RGB)[0].astype(float)
    pal=np.vstack([pal,fpal]);LF=np.full((S,S),255,np.uint8);LF[fy,fx]=fl+base
    LF=np.where(fm>0,cv2.medianBlur(LF,3),255).astype(np.uint8)
    print('face colours',['#%02x%02x%02x'%tuple(c) for c in fpal.astype(int)])
    fregs={}
    for k in range(base,base+ARGS['FK']):
      cs,hier=cv2.findContours((LF==k).astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
      if hier is None: continue
      hier=hier[0];ps=[]
      for i,c in enumerate(cs):
        if hier[i][3]!=-1: continue
        ext=cv2.approxPolyDP(c,ARGS['FEPS'],True)[:,0,:].astype(float)
        if len(ext)<3: continue
        holes=[];ch=hier[i][2]
        while ch!=-1:
          h=cv2.approxPolyDP(cs[ch],ARGS['FEPS'],True)[:,0,:].astype(float)
          if len(h)>=3: holes.append(h+.5)
          ch=hier[ch][0]
        pg=Polygon(ext+.5,holes).buffer(0)
        if pg.area>=3: ps+=list(pg.geoms) if hasattr(pg,'geoms') else [pg]
      if ps: fregs[k]=(ps,STRtree(ps))
    print('face triangles',len(face),'skin colour',skin)
  def bary(tri2,pts):
    a,b,c=tri2;v0,v1=b-a,c-a;den=v0[0]*v1[1]-v1[0]*v0[1]
    if abs(den)<1e-12: return np.tile([1,0,0.],(len(pts),1))
    v2=pts-a;l1=(v2[:,0]*v1[1]-v1[0]*v2[:,1])/den;l2=(v0[0]*v2[:,1]-v2[:,0]*v0[1])/den;return np.stack([1-l1-l2,l1,l2],1)
  out=[]
  def emitp(t,poly,lb):
    rings=[np.array(poly.exterior.coords)[:-1]]+[np.array(h.coords)[:-1] for h in poly.interiors];vs=np.vstack(rings)
    idx=earcut.triangulate_float64(vs,np.cumsum([len(r) for r in rings]).astype(np.uint32));B=bary(T2[t],vs);p3=B@P[t];w=B@W[t]
    for q in np.array(idx).reshape(-1,3):
      for i in q:
        top=np.argsort(-w[i])[:4];ww=np.maximum(w[i][top],0);ww=ww/(ww.sum() or 1);out.append([*p3[i],(lb+.5)/len(pal),.5,*top,*ww])
  for ti_,(t,lb) in enumerate(zip(IX,lab_f)):
    if ti_ in face:
      tp=Polygon(T2[t]).buffer(0)
      if tp.area>1e-6:
        rest=tp;hits=[]
        for k,(ps,tree) in fregs.items():
          ii=tree.query(tp)
          if len(ii)==0: continue
          g=shapely.union_all([ps[i] for i in ii]).intersection(tp)
          if g.area>0: hits.append((g.area,k,g))
        hits.sort(key=lambda h:h[0]);parts=[]
        for ar,k,g in hits:
          g=g.intersection(rest)
          if g.area<.3: continue
          parts.append((k,g));rest=rest.difference(g)
        big=max(parts,key=lambda q:q[1].area)[0] if parts else lb
        if rest.area>1e-6: parts.append((big,rest))
        byc=defaultdict(list)
        for k,g in parts: byc[k].append(g)
        for k,gs in byc.items():
          g=shapely.union_all(gs)
          for pg in (g.geoms if hasattr(g,'geoms') else [g]):
            if isinstance(pg,Polygon) and pg.area>1e-6: emitp(t,pg,k)
        continue
    hit=[] if stree is None or Polygon(T2[t]).area<1e-6 or P[t][:,1].mean()<ARGS['HEADY']*(P[:,1].max()) else stree.query(Polygon(T2[t]))   # face only
    if len(hit):
      tp=Polygon(T2[t]).buffer(0);rest=tp;cut=False
      for j in hit:
        k,g=small[j];g=g.intersection(rest)
        if k==lb or g.area<.3: continue
        for pg in (g.geoms if hasattr(g,'geoms') else [g]):
          if isinstance(pg,Polygon) and pg.area>0: emitp(t,pg,k);cut=True
        rest=rest.difference(g)
      if cut:
        for pg in (rest.geoms if hasattr(rest,'geoms') else [rest]):
          if isinstance(pg,Polygon) and pg.area>1e-6: emitp(t,pg,lb)
        continue
    for i in t:
      top=np.argsort(-W[i])[:4];ww=W[i][top];ww=ww/(ww.sum() or 1);out.append([*P[i],(lb+.5)/len(pal),.5,*top,*ww])
  # ---- clean eyes: find each dark iris in the texture and put a proper eye on the face there:
  #      a round iris and a small white catch-light, lying on the skin, moving with the head ----
  if ARGS['PEYES']:
    pl=cv2.cvtColor(np.clip(pal,0,255).astype(np.uint8)[None],cv2.COLOR_RGB2LAB)[0].astype(float)
    skin=int(np.argmax([(c[1]-128)+(c[2]-128)*.5 if c[0]>90 else -1e9 for c in pl]))
    tlab=cv2.cvtColor(tex,cv2.COLOR_RGB2LAB)
    top=P[:,1].max();head=np.zeros((S,S),np.uint8)
    for t in IX:
      if P[t][:,1].mean()>ARGS['FACEY']*top: cv2.fillPoly(head,[np.round(T2[t]*4).astype(np.int32)],1,shift=2)
    dark=((tlab[...,0]<ARGS['IRISL'])&(head>0)).astype(np.uint8)
    n,cc,st,cen=cv2.connectedComponentsWithStats(dark)
    # candidate irises: compact dark blobs, mostly surrounded by skin
    eyes=[]
    for k in range(1,n):
      ar=st[k,4]
      if not(ARGS['IRMIN']<=ar<=ARGS['IRMAX']): continue
      x,y,w_,h_=st[k,:4];ring=L[max(0,y-4):y+h_+4,max(0,x-4):x+w_+4];ring=ring[(ring<255)]
      if len(ring)==0: continue
      skinfrac=(ring==skin).mean()
      eyes.append((skinfrac,ar,cen[k]))
    eyes.sort(key=lambda e:-e[0])
    if ARGS['DEBUG']: print('candidates',[(round(float(a),2),int(b),c.round(0).tolist()) for a,b,c in eyes[:12]])
    # where each candidate sits on the body; the eyes are the pair that mirror each other across the face
    def host(cuv):
      for t in IX:
        B=bary(T2[t],np.array([cuv]))[0]
        if (B>=-1e-6).all() and Polygon(T2[t]).area>1e-6: return t,B
      return None,None
    loc=[]
    for e in eyes[:16]:
      t,B=host(e[2])
      if t is not None: loc.append((e,B@P[t]))
    best=None
    for i in range(len(loc)):
      for j in range(i):
        a_,b_=loc[i][1],loc[j][1]
        if abs(a_[0])<.005 or a_[0]*b_[0]>0: continue
        sc=abs(a_[0]+b_[0])+abs(a_[1]-b_[1])+abs(a_[2]-b_[2])
        if abs(a_[0]-b_[0])>.2: continue
        if best is None or sc<best[0]: best=(sc,[loc[i][0],loc[j][0]],a_,b_)
    if ARGS['DEBUG']: print('eye pair',best and (round(best[0],4),best[2].round(3),best[3].round(3)))
    eyes=best[1] if best and best[0]<.06 else []
    print('eyes found',[(round(float(a),2),int(b),c.round(1).tolist()) for a,b,c in eyes])
    oldK=len(pal);nrows=len(out);pal=np.vstack([pal,[[52,28,20]],[[244,242,238]],[[238,232,224]]]);ci=len(pal)-3;cw=len(pal)-2;cs_=len(pal)-1
    for row in out[:nrows]: row[3]=(round(row[3]*oldK-.5)+.5)/len(pal)   # palette grew: re-point the earlier faces
    def ring3(c,nrm,u,v,r,k=12): return [c+r*(np.cos(a)*u+np.sin(a)*v) for a in np.linspace(0,2*np.pi,k+1)[:-1]]
    for fs,ar,cuv in eyes:
      # which triangle holds the iris centre (in uv), and where that is on the body
      for t in IX:
        B=bary(T2[t],np.array([cuv]))[0]
        if (B>=-1e-6).all():
          break
      else: continue
      p0=B@P[t];w0=B@W[t];nrm=np.cross(P[t][1]-P[t][0],P[t][2]-P[t][0]);nrm/=np.linalg.norm(nrm)
      if nrm[2]<0: nrm=-nrm   # eyes look forward
      # uv -> 3d scale from the host triangle, so the iris is the size it was painted
      e1,e2=T2[t][1]-T2[t][0],T2[t][2]-T2[t][0];auv=abs(e1[0]*e2[1]-e1[1]*e2[0])
      s3=np.sqrt(np.linalg.norm(np.cross(P[t][1]-P[t][0],P[t][2]-P[t][0]))/max(1e-9,auv))
      r=np.sqrt(ar/np.pi)*s3*ARGS['IRSCALE']
      u=np.cross(nrm,[0,1,0]);u/=np.linalg.norm(u);v=np.cross(nrm,u)
      if v[1]<0: v=-v
      c=p0+nrm*r*.25;ring=ring3(c,nrm,u,v,r)
      hc=c+nrm*r*.05+(u*.35+v*.4)*r;hring=ring3(hc,nrm,u,v,r*.32,8)
      top4=np.argsort(-w0)[:4];ww=w0[top4];ww=ww/ww.sum()
      sc=p0+nrm*r*.1;sring=[sc+r*(ARGS['SCW']*np.cos(a_)*u+ARGS['SCH']*np.sin(a_)*v) for a_ in np.linspace(0,2*np.pi,17)[:-1]]   # the white of the eye, almond-wide
      for cen_,rr,col in ((sc,sring,cs_),(c,ring,ci),(hc,hring,cw)):
        for k in range(len(rr)):
          for q in (cen_,rr[k],rr[(k+1)%len(rr)]): out.append([*q,(col+.5)/len(pal),.5,*top4,*ww])
    # every u coordinate was written against the old palette size: rescale them
  A=np.array(out,np.float32);print('faces',len(IX),'-> triangles',len(A)//3)
  im=Image.fromarray(np.clip(pal,0,255).astype(np.uint8)[None]);b=io.BytesIO();im.save(b,'PNG')
  js=('/* %s in solid colours: Meshy\'s mesh unchanged, each face filled with the one colour (of %d, taken from its texture)\n'
      '   that covers most of it; stray faces tidied into their neighbours. Skeleton and animations come from %s.js.\n'
      '   Per vertex: x,y,z, u,v (palette strip), 4 joints, 4 weights. */\n'
      'window.MODELDATA=window.MODELDATA||{};MODELDATA.%s={skinFrom:"%s",flat:1,n:%d,soup:"%s",tex:"data:image/png;base64,%s"};\n')%(ARGS['OUT'],len(pal),ARGS['SKIN'],ARGS['OUT'],ARGS['SKIN'],len(A),base64.b64encode(A.tobytes()).decode(),base64.b64encode(b.getvalue()).decode())
  open(ARGS['DEST']+'/%s.js'%ARGS['OUT'],'w').write(js);print('js kb',len(js)//1024);sys.exit()
# ---------- 2. trace each colour's regions into simplified straight-edged polygons ----------
regions={}
for k in labels:
  m=(L==k).astype(np.uint8)
  cs,hier=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
  if hier is None: continue
  hier=hier[0];polys=[]
  for i,c in enumerate(cs):
    if hier[i][3]!=-1: continue
    eps=ARGS['EPS'] if cv2.contourArea(c)>300 else 1.0   # small shapes (eyes, highlights) keep their outline
    ext=cv2.approxPolyDP(c,eps,True)[:,0,:].astype(float)
    if len(ext)<3: continue
    holes=[];ch=hier[i][2]
    while ch!=-1:
      h=cv2.approxPolyDP(cs[ch],ARGS['EPS'],True)[:,0,:].astype(float)
      if len(h)>=3: holes.append(h)
      ch=hier[ch][0]
    pg=Polygon(ext+.5,[h+.5 for h in holes]).buffer(0)
    if pg.area>=ARGS['MINAREA']: polys+= list(pg.geoms) if hasattr(pg,'geoms') else [pg]
  regions[k]=(polys,STRtree(polys)) if polys else None
# ---------- 3. cut every triangle along those shapes ----------
def bary(tri2,pts):
  a,b,c=tri2;v0,v1=b-a,c-a;den=v0[0]*v1[1]-v1[0]*v0[1]
  if abs(den)<1e-12: return np.tile([1,0,0.],(len(pts),1))
  v2=pts-a;l1=(v2[:,0]*v1[1]-v1[0]*v2[:,1])/den;l2=(v0[0]*v2[:,1]-v2[:,0]*v0[1])/den
  return np.stack([1-l1-l2,l1,l2],1)
out=[];stats=defaultdict(int)
def emit(t,poly,lb):
  ring=np.array(poly.exterior.coords)[:-1];rings=[ring]+[np.array(h.coords)[:-1] for h in poly.interiors]
  vs=np.vstack(rings);ends=np.cumsum([len(r) for r in rings]).astype(np.uint32)
  idx=earcut.triangulate_float64(vs,ends)
  if len(idx)==0: return
  B=bary(T2[t],vs);p3=B@P[t];w=B@W[t]
  for q in np.array(idx).reshape(-1,3):
    a,b,c=vs[q]
    if abs((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))<1e-9: continue
    for i in q:
      top=np.argsort(-w[i])[:4];ww=np.maximum(w[i][top],0);ww=ww/(ww.sum() or 1)
      out.append([*p3[i],(lb+.5)/len(pal),.5,*top,*ww])
    stats['tris']+=1
for ti,t in enumerate(IX):
  tp=Polygon(T2[t])
  if tp.area<1e-6:   # degenerate in uv: one colour at its centre
    c=np.clip(T2[t].mean(0).astype(int),0,S-1);lb=L[c[1],c[0]];lb=labels[0] if lb==255 else lb
    for i in t:
      top=np.argsort(-W[i])[:4];ww=W[i][top];ww=ww/(ww.sum() or 1);out.append([*P[i],(lb+.5)/len(pal),.5,*top,*ww])
    stats['tris']+=1;continue
  tp=tp.buffer(0);rest=tp;parts=[]
  # small regions first so details (eyes, highlights) sit on top of the big colours around them
  hits=[]
  for k in labels:
    if regions.get(k) is None: continue
    ps,tree=regions[k];ii=tree.query(tp)
    if len(ii)==0: continue
    g=shapely.union_all([ps[i] for i in ii]).intersection(tp)
    if g.area>0: hits.append((g.area,k,g))
  hits.sort(key=lambda h:h[0])
  for ar,k,g in hits:
    g=g.intersection(rest)
    if g.area<ARGS['MINPIECE']: continue
    parts.append((k,g));rest=rest.difference(g)
  # whatever is left (gaps from simplifying) joins the colour that covers most of the triangle
  big=max(parts,key=lambda p:p[1].area)[0] if parts else None
  if big is None:
    c=np.clip(T2[t].mean(0).astype(int),0,S-1);big=L[c[1],c[0]];big=labels[0] if big==255 else big
  if rest.area>1e-6: parts.append((big,rest))
  # merge pieces of the same colour, emit
  bycol=defaultdict(list)
  for k,g in parts: bycol[k].append(g)
  for k,gs in bycol.items():
    g=shapely.union_all(gs)
    for pg in (g.geoms if hasattr(g,'geoms') else [g]):
      if isinstance(pg,Polygon) and pg.area>1e-6: emit(t,pg,k)
A=np.array(out,np.float32)
print('triangles',len(A)//3)
im=Image.fromarray(np.clip(pal,0,255).astype(np.uint8)[None]);b=io.BytesIO();im.save(b,'PNG')
js=('/* Arctic Elder in solid colours: Meshy\'s texture grouped into %d colours, each colour region traced and simplified into\n'
    '   straight-edged shapes, and every triangle cut along those shapes, so eyes, trims and fur edges are real geometry.\n'
    '   Skeleton and animations come from arcticelder.js. Per vertex: x,y,z, u,v (palette strip), 4 joints, 4 weights. */\n'
    'window.MODELDATA=window.MODELDATA||{};MODELDATA.%s={skinFrom:"%s",flat:1,n:%d,soup:"%s",tex:"data:image/png;base64,%s"};\n')%(len(pal),ARGS['OUT'],ARGS['SKIN'],len(A),base64.b64encode(A.tobytes()).decode(),base64.b64encode(b.getvalue()).decode())
open(ARGS['DEST']+'/%s.js'%ARGS['OUT'],'w').write(js);print('js kb',len(js)//1024)
