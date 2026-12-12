/* ======================================================================
   PERFORMANCE — keeping it smooth.
   1. Render scale: on a high-resolution (Retina) screen the game was drawing four pixels for every one. The picture is now
      drawn a little smaller when the frame rate drops (down to 60%) and sharpened back up when there's room to spare.
   2. Far animals: those more than 140 m away (out of sight, or tiny specks) think a third as often.
   3. Drawing: animals behind you aren't drawn, and small ones far away aren't either.
   ====================================================================== */
window.RSCALE=1;
{let fr=0,t0=performance.now(),good=0;(function loop(){fr++;const now=performance.now();if(now-t0>2000){const fps=fr*1000/(now-t0);fr=0;t0=now;
  if(document.hidden||(typeof PAUSED!=='undefined'&&PAUSED)){requestAnimationFrame(loop);return}
  if(fps<45&&RSCALE>.6){RSCALE=Math.max(.6,+(RSCALE-.15).toFixed(2));good=0;try{resize()}catch(e){}}
  else if(fps>57){if(++good>=3&&RSCALE<1){RSCALE=Math.min(1,+(RSCALE+.1).toFixed(2));good=0;try{resize()}catch(e){}}}else good=0}
  requestAnimationFrame(loop)})()}
/* far animals think less often (their dt is saved up, so they still cover the same ground) */
{const _mf=mobFrame;window.mobFrame=mobFrame=function(m,dt){if(m.fish||m.flyer||!m.eco)return _mf(m,dt);const d=Math.abs(m.x-P.x)+Math.abs(m.z-P.z);if(d<190)return _mf(m,dt);
  m._acc=(m._acc||0)+dt;if(((m._fc=(m._fc||0)+1)%3)!==0)return;const a=Math.min(.3,m._acc);m._acc=0;return _mf(m,a)}}
/* cheap culling: behind the camera, or small and far */
{const _dm=drawMob;window.drawMob=drawMob=function(m,now){const dx=m.x-CAM.x,dz=m.z-CAM.z,d=Math.hypot(dx,dz);if(d>14){const f=fwd(),dot=(dx*f.x+dz*f.z)/(d*Math.hypot(f.x,f.z)||1);if(dot<-.25)return;let sz=1;try{sz=mobSize(m)}catch(e){}if(sz<.5&&d>90||sz<.9&&d>150)return}return _dm(m,now)}}
