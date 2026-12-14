# Rock kit: the user's Meshy rock/mountain models -> models/rockkit.js
# For each piece: drop any flat ground plate, simplify (big flat faces stay), sit it on y=0, scale to height 1,
# and build a snow cap: the faces that look up, lifted a little and given a soft overhanging rim.
import numpy as np, json, base64, sys, os, pyfqmr
FILES=['/home/claude/work/kit/'+f for f in json.load(open('/home/claude/work/kit_files.json'))]
PICK={ # index in the contact sheet -> (name, kind, target triangles)
 1:('amethyst_peak','peak',900), 3:('amethyst_ridge','ridge',900), 6:('lavender_peaks','peak',800), 12:('mtn_peaks','peak',900),
 13:('mtn_peaks2','peak',700), 17:('pastel_peaks','peak',800), 18:('pastel_peaks2','peak',700), 19:('polygon_peak','peak',700),
 21:('polygon_peaks','ridge',900), 22:('polygon_peaks_wide','ridge',900), 34:('violet_peak','ridge',900),
 4:('jagged_spire','spire',700), 8:('tall_mesa','block',700), 26:('stepped_plateau','block',800), 31:('terraced_mesa','mesa',1000),
 24:('silent_mesa','mesa',700), 25:('silent_mesa2','mesa',800), 9:('mtn_cliff','cliff',800), 7:('stepped_ramp','cliff',800),
 30:('sunset_cliffs','cliff',800), 16:('pastel_cliffs','cliff',800), 10:('cluster','cluster',700), 11:('cluster_big','cluster',900),
 14:('rock_formation','cluster',600), 28:('stone_arch','arch',700), 35:('whisper_arch','arch',600), 32:('twin_basin','basin',800)}
def load(f):
  V=[];F=[]
  for l in open(f):
    if l.startswith('v '):V.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('f '):
      ix=[int(t.split('/')[0])-1 for t in l.split()[1:]]
      for k in range(1,len(ix)-1):F.append([ix[0],ix[k],ix[k+1]])
  return np.array(V,float),np.array(F,np.int64)
def fnorm(V,F):
  n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);l=np.linalg.norm(n,axis=1);return n/(l[:,None]+1e-12),l*.5
out={}
for idx,(name,kind,tgt) in PICK.items():
  V,F=load(FILES[idx]);h0=V[:,1].min();H=V[:,1].max()-h0
  # drop the ground plate: faces lying flat on the very bottom
  n,a=fnorm(V,F);low=(V[F][:,:,1].max(1)<h0+H*.012)
  F=F[~low]
  s=pyfqmr.Simplify();s.setMesh(V,F);s.simplify_mesh(target_count=tgt,aggressiveness=6,preserve_border=False,verbose=0)
  V,F,_=s.getMesh();V=np.array(V,float);F=np.array(F,np.int64)
  n,a=fnorm(V,F)
  if np.sum(n[:,1]*a)<0: F=F[:,[0,2,1]];n=-n          # outward winding: the mesh's upward faces outweigh its downward ones
  mn=V.min(0);mx=V.max(0);c=(mn+mx)/2;H=mx[1]-mn[1]
  V=(V-[c[0],mn[1],c[2]])/H
  # snow cap: up-facing faces lifted by TH, rim pushed out a little so it hangs over the edge
  TH=.016;up=n[:,1]>.8;Fs=F[up]
  cap_t=[]
  if len(Fs):
    vid=np.unique(Fs);rim={}
    from collections import Counter
    ec=Counter()
    for f in Fs:
      for e in((f[0],f[1]),(f[1],f[2]),(f[2],f[0])): ec[tuple(sorted(e))]+=1
    bnd=[e for e,k in ec.items() if k==1]
    out_dir={}
    for f,nn in zip(F[~up],n[~up]):        # which way is "out" at the rim: the side faces next to it
      for v in f: out_dir.setdefault(v,np.zeros(3));out_dir[v]+=nn*[1,0,1]
    bv=set(v for e in bnd for v in e)
    def lift(v):
      p=V[v]+[0,TH,0]
      if v in bv and v in out_dir:
        d=out_dir[v];l=np.linalg.norm(d)
        if l>1e-9: p=p+d/l*TH*.9
      return p
    L={v:lift(v) for v in vid}
    for f in Fs: cap_t.append([L[f[0]],L[f[1]],L[f[2]]])
    for (a_,b_) in bnd:       # rim wall, wound outward: find the face that owns the edge to get the order
      pa,pb=L[a_],L[b_];qa,qb=V[a_]-[0,TH*.6,0],V[b_]-[0,TH*.6,0]
      for f in Fs:
        fl=list(f)
        if a_ in fl and b_ in fl:
          i=fl.index(a_)
          if fl[(i+1)%3]!=b_: pa,pb,qa,qb=pb,pa,qb,qa
          break
      cap_t.append([pb,pa,qa]);cap_t.append([pb,qa,qb])
  rock=V[F].reshape(-1,9).astype(np.float32);cap=np.array(cap_t,np.float32).reshape(-1,9)
  ext=(V.max(0)-V.min(0))
  out[name]=dict(kind=kind,w=round(float(ext[0]),3),d=round(float(ext[2]),3),r=base64.b64encode(rock.tobytes()).decode(),c=base64.b64encode(cap.tobytes()).decode())
  print('%-20s %-7s tris %4d cap %4d  w/h %.2f d/h %.2f'%(name,kind,len(F),len(cap),ext[0],ext[2]))
js='/* rock kit: the Meshy rocks, simplified, height 1, with snow caps (tools/kit.py) */\nwindow.ROCKKIT=%s;\n'%json.dumps(out,separators=(',',':'))
open('/home/claude/last-expedition/models/rockkit.js','w').write(js);print('kb',len(js)//1024)
