import json,struct,io,base64,sys
from PIL import Image
src,name,out=sys.argv[1],sys.argv[2],sys.argv[3];NOIMG=len(sys.argv)>4 and sys.argv[4]=='noimg'   # noimg: drop the texture (skeleton/animation-only file)
f=open(src,'rb').read()
cl,_=struct.unpack('<II',f[12:20]);J=json.loads(f[20:20+cl]);o=20+cl;bl,_=struct.unpack('<II',f[o:o+8]);B=f[o+8:o+8+bl]
imgbv={im['bufferView']:i for i,im in enumerate(J.get('images',[]))}
nb=bytearray()
for i,bv in enumerate(J['bufferViews']):
  data=B[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']]
  if i in imgbv and NOIMG: data=b''
  elif i in imgbv:
    im=Image.open(io.BytesIO(data)).convert('RGB');im=im.resize((1024,1024),Image.LANCZOS) if im.width>1024 else im
    b=io.BytesIO();im.save(b,'JPEG',quality=88);data=b.getvalue();J['images'][imgbv[i]]['mimeType']='image/jpeg'
  while len(nb)%4: nb.append(0)
  bv['byteOffset']=len(nb);bv['byteLength']=len(data);nb+=data
while len(nb)%4: nb.append(0)
J['buffers']=[{'byteLength':len(nb)}]
js=json.dumps(J,separators=(',',':')).encode()
while len(js)%4: js+=b' '
glb=struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(nb))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(nb),0x004E4942)+bytes(nb)
txt=('/* %s: rigged Meshy model (.glb, texture '+('removed: skeleton, mesh and animations only' if NOIMG else 'shrunk to 1024px JPEG')+'), stored as base64 so it also works from file://. */\n'
     'window.MODELDATA=window.MODELDATA||{};MODELDATA.%s={glb:"%s"};\n')%(name,name,base64.b64encode(glb).decode())
open(out,'w').write(txt);print('glb kb',len(glb)//1024,'js kb',len(txt)//1024)
