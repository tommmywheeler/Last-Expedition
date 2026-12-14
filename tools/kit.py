# Rock kit: the user's Meshy rocks -> models/rockkit.js
# Each piece is cleaned (tools/kitclean.py: weld, drop the ground plate, smooth the noise, simplify to big clean
# flat faces), sat on y=0 and scaled to height 1. Snow is decided per face in the viewer (faces that look up).
import numpy as np, json, base64, sys
sys.path.insert(0,'tools');from kitclean import clean
FILES=['/home/claude/work/kit/'+f for f in json.load(open('/home/claude/work/kit_files.json'))]
PICK={1:('amethyst_peak','peak',380), 3:('amethyst_ridge','ridge',420), 6:('lavender_peaks','peak',300), 12:('mtn_peaks','peak',340),
 13:('mtn_peaks2','peak',300), 17:('pastel_peaks','peak',320), 18:('pastel_peaks2','peak',300), 19:('polygon_peak','peak',260),
 21:('polygon_peaks','ridge',380), 22:('polygon_peaks_wide','ridge',380), 34:('violet_peak','ridge',380),
 4:('jagged_spire','spire',300), 8:('tall_mesa','block',260), 26:('stepped_plateau','block',300), 31:('terraced_mesa','mesa',420),
 24:('silent_mesa','mesa',260), 25:('silent_mesa2','mesa',320), 9:('mtn_cliff','cliff',300), 7:('stepped_ramp','cliff',320),
 30:('sunset_cliffs','cliff',320), 16:('pastel_cliffs','cliff',300), 10:('cluster','cluster',260), 11:('cluster_big','cluster',360),
 14:('rock_formation','cluster',220), 28:('stone_arch','arch',300), 35:('whisper_arch','arch',260), 32:('twin_basin','basin',320)}
out={}
def emit(name,kind,V,F):
  ext=V.max(0)-V.min(0);rock=V[F].reshape(-1,9).astype(np.float32)
  out[name]=dict(kind=kind,w=round(float(ext[0]),3),d=round(float(ext[2]),3),r=base64.b64encode(rock.tobytes()).decode(),c='')
  print('%-20s %-7s tris %4d  w/h %.2f d/h %.2f'%(name,kind,len(F),ext[0],ext[2]))
for idx,(name,kind,tgt) in PICK.items():
  V,F=clean(FILES[idx],tgt);emit(name,kind,V,F)
# the lookout's mountain: Amethyst Ridge in more detail, its summit cut level for the house
V,F=clean(FILES[3],900,6);top=.86;V[:,1]=np.minimum(V[:,1],top);V[:,1]/=top;emit('lookout_mtn','hero',V,F)
js='/* rock kit: the Meshy rocks, cleaned to big flat faces, height 1 (tools/kit.py) */\nwindow.ROCKKIT=%s;\n'%json.dumps(out,separators=(',',':'))
open('models/rockkit.js','w').write(js);print('kb',len(js)//1024)
