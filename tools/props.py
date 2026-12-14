# Meshy prop models (OBJ, untextured) -> models/props.js: one flat-shaded mesh per type, base at y=0, centred,
# largest dimension 1 (the map gives each prop its size in metres), one plain colour each for now.
import numpy as np, base64, json, glob, sys, io
from PIL import Image
SRC=sys.argv[1] if len(sys.argv)>1 else '/home/claude/work/assets'
TYPES=[('pine_a','Snow_Crowned_Pine',(52,74,58)),('pine_b','Snowbound_Evergreen',(48,70,56)),('pine_c','Snowy_Low_Poly_Pine',(58,80,60)),
       ('stones_a','Snowcapped_Stones',(128,104,98)),('stones_b','Moonlit_Stones',(120,98,94)),('log','Snow_Capped_Log',(112,78,54)),
       ('stump','Snow_Topped_Tree_Stump',(108,76,54)),('branch','Bare_Winter_Branch',(96,70,52)),('crystals','Shadow_Crystals',(96,108,138))]
STYLE=dict(pine_a='tree',pine_b='tree',pine_c='tree',stones_a='rock',stones_b='rock',log='wood',stump='wood',branch='wood',crystals='rock')
out={}
for name,key,col in TYPES:
  f=glob.glob(f'{SRC}/*{key}*/*.obj')[0];V=[];F=[]
  for l in open(f):
    a=l.split()
    if not a: continue
    if a[0]=='v':V.append([float(x) for x in a[1:4]])
    elif a[0]=='f':
      ix=[int(p.split('/')[0])-1 for p in a[1:]]
      for k in range(1,len(ix)-1): F.append([ix[0],ix[k],ix[k+1]])
  V=np.array(V);F=np.array(F)
  V[:,0]-=(V[:,0].max()+V[:,0].min())/2;V[:,2]-=(V[:,2].max()+V[:,2].min())/2;V[:,1]-=V[:,1].min();V/=np.ptp(V,0).max()
  T=V[F];n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12
  cen=T.mean(1);H=np.ptp(V[:,1])
  # colour each face: snow on faces that look up, the material below; tree trunks brown
  snow=(220,222,234);kind=STYLE[name];base=np.array(col);pal=[snow,tuple(base)]
  lab=np.ones(len(F),int)
  ny=np.abs(n[:,1])*np.sign(n[:,1]+1e-9)
  if kind=='tree':
    trunk=(cen[:,1]<H*.16)&(np.hypot(cen[:,0],cen[:,2])<.09);pal.append((92,64,46));lab[trunk]=2
    lab[(ny>.62)&~trunk]=0
  elif kind=='rock': lab[ny>.55]=0
  elif kind=='wood': lab[ny>.62]=0
  rngp=np.random.default_rng(len(name));shade=rngp.uniform(-.05,.05,len(F))   # a touch of variation per face
  A=np.zeros((len(F)*3,8),np.float32);A[:,:3]=T.reshape(-1,3);A[:,3:6]=np.repeat(n,3,0);A[:,6]=np.repeat((lab+.5)/len(pal),3);A[:,7]=.5
  im=Image.fromarray(np.array([pal],np.uint8));b=io.BytesIO();im.save(b,'PNG')
  out[name]=dict(n=len(A),flat=1,v=base64.b64encode(A.tobytes()).decode(),tex='data:image/png;base64,'+base64.b64encode(b.getvalue()).decode(),h=float(H))
  print(name,len(F),'tris, height/size',round(float(np.ptp(V[:,1])),2))
js='/* Meshy props for the map (tools/props.py): flat-shaded, base at y=0, largest side 1, one colour each. */\nwindow.PROPDATA=%s;\n'%json.dumps(out,separators=(',',':'))
open('models/props.js','w').write(js);print('kb',len(js)//1024)
