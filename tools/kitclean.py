# Clean a Meshy rock: weld, drop the ground plate, smooth away the lumpy noise (Taubin: keeps the volume),
# then simplify hard so it ends up as a few hundred big clean flat faces, like the concept art.
import numpy as np, pyfqmr
def load(f):
  V=[];F=[]
  for l in open(f):
    if l.startswith('v '):V.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('f '):
      ix=[int(t.split('/')[0])-1 for t in l.split()[1:]]
      for k in range(1,len(ix)-1):F.append([ix[0],ix[k],ix[k+1]])
  return np.array(V,float),np.array(F,np.int64)
def weld(V,F,eps):
  key=np.round(V/eps).astype(np.int64);_,idx,inv=np.unique(key,axis=0,return_index=True,return_inverse=True)
  F=inv.ravel()[F];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])];return V[idx],F
def taubin(V,F,it=8,lam=.5,mu=-.53,pin=None):
  n=len(V);import scipy.sparse as sp
  r=np.r_[F[:,0],F[:,1],F[:,2],F[:,1],F[:,2],F[:,0]];c=np.r_[F[:,1],F[:,2],F[:,0],F[:,0],F[:,1],F[:,2]]
  A=sp.coo_matrix((np.ones(len(r)),(r,c)),shape=(n,n)).tocsr();A.data[:]=1;deg=np.asarray(A.sum(1)).ravel();deg[deg==0]=1
  for k in range(it):
    for w in(lam,mu):
      L=A@V/deg[:,None]-V;D=w*L
      if pin is not None: D[pin]=0
      V=V+D
  return V
def clean(f,target,smooth=8):
  V,F=load(f);H=V[:,1].max()-V[:,1].min();V,F=weld(V,F,H*1e-4);h0=V[:,1].min()
  F=F[~(V[F][:,:,1].max(1)<h0+H*.012)]
  used=np.unique(F);m=np.full(len(V),-1);m[used]=np.arange(len(used));V=V[used];F=m[F]
  base=V[:,1]<h0+H*.03
  V=taubin(V,F,smooth,pin=base)
  s=pyfqmr.Simplify();s.setMesh(V,F);s.simplify_mesh(target_count=target,aggressiveness=7,preserve_border=False,verbose=0)
  V,F,_=s.getMesh();V=np.array(V,float);F=np.array(F,np.int64)
  n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
  if np.sum(n[:,1])<0: F=F[:,[0,2,1]]
  mn=V.min(0);mx=V.max(0);c=(mn+mx)/2;V=(V-[c[0],mn[1],c[2]])/(mx[1]-mn[1])
  return V,F
