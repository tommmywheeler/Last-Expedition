import json,struct,numpy as np,io
from PIL import Image
def read(path):
  f=open(path,'rb').read();cl,_=struct.unpack('<II',f[12:20]);J=json.loads(f[20:20+cl]);o=20+cl;bl,_=struct.unpack('<II',f[o:o+8]);B=f[o+8:o+8+bl]
  CT={5126:'f4',5123:'u2',5121:'u1',5125:'u4'};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
  def acc(i):
    a=J['accessors'][i];bv=J['bufferViews'][a['bufferView']];n=NC[a['type']]
    return np.frombuffer(B,dtype=CT[a['componentType']],count=a['count']*n,offset=bv.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],n).copy()
  p=J['meshes'][0]['primitives'][0];A=p['attributes']
  d=dict(P=acc(A['POSITION']),UV=acc(A['TEXCOORD_0']),JN=acc(A['JOINTS_0']),W=acc(A['WEIGHTS_0']).astype(np.float32),IX=acc(p['indices']).reshape(-1,3))
  im=J['images'][0];bv=J['bufferViews'][im['bufferView']];d['tex']=Image.open(io.BytesIO(B[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']])).convert('RGB')
  d['J']=J;return d
