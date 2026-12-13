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
  if(fps<45&&RSCALE>.75){RSCALE=Math.max(.75,+(RSCALE-.15).toFixed(2));good=0;try{resize()}catch(e){}}
  else if(fps>57){if(++good>=3&&RSCALE<1){RSCALE=Math.min(1,+(RSCALE+.1).toFixed(2));good=0;try{resize()}catch(e){}}}else good=0}
  requestAnimationFrame(loop)})()}
/* far animals think less often (their dt is saved up, so they still cover the same ground) */
{const _mf=mobFrame;window.mobFrame=mobFrame=function(m,dt){if(m.fish||m.flyer||!m.eco)return _mf(m,dt);const d=Math.abs(m.x-P.x)+Math.abs(m.z-P.z);if(d<190)return _mf(m,dt);
  m._acc=(m._acc||0)+dt;if(((m._fc=(m._fc||0)+1)%3)!==0)return;const a=Math.min(.3,m._acc);m._acc=0;return _mf(m,a)}}
/* cheap culling: behind the camera, or small and far */
{const _dm=drawMob;window.drawMob=drawMob=function(m,now){const dx=m.x-CAM.x,dz=m.z-CAM.z,d=Math.hypot(dx,dz);if(d>14){const f=fwd(),dot=(dx*f.x+dz*f.z)/(d*Math.hypot(f.x,f.z)||1);if(dot<-.25)return;let sz=1;try{sz=mobSize(m)}catch(e){}if(sz<.5&&d>90||sz<.9&&d>150)return}return _dm(m,now)}}

/* ======================================================================
   CUBS STAY WITH MOTHER — whatever else is going on, a cub keeps to its mother's side: a step or two behind and to one
   side when she walks, close in when she stops, at a run to catch up, and right with her if she flees. It never wanders
   off to graze, rub, chase or fight on its own. If it's somehow left far behind out of sight, it's simply back at her side.
   Only if she dies does it fend for itself.
   ====================================================================== */
function cubMother(m){const g=m.eco&&m.eco.g;if(!g)return null;let best=null;for(const q of g.mem){if(!q.alive||q.cub||q===m)continue;if(q.mama)return q;if(!best)best=q}return best}
{const _mf=mobFrame;window.mobFrame=mobFrame=function(m,dt){if(!m.cub||!m.alive)return _mf(m,dt);const mum=cubMother(m);if(!mum)return _mf(m,dt);
  const ox=m.x,oz=m.z;_mf(m,dt);/* whatever the rest of the game wanted, the cub's place is by its mother */m.tgt=0;m._act=null;m._eat=null;m.foe=null;m._det=null;
  const now=performance.now();const cubs=mum.eco.g.mem.filter(q=>q.alive&&q.cub),i=Math.max(0,cubs.indexOf(m));
  /* her speed, from how far she's moved since last time */const mv=mum._cubLast?Math.hypot(mum.x-mum._cubLast[0],mum.z-mum._cubLast[1])/Math.max(.001,(now-mum._cubLast[2])/1000):0;if(!mum._cubLast||now-mum._cubLast[2]>120)mum._cubLast=[mum.x,mum.z,now];
  const moving=mv>.25,side=i%2?-1:1,back=moving?1.6+i*.9:.9,lat=moving?.8*side:1.3*side;const sy=Math.sin(mum.yaw),cy=Math.cos(mum.yaw);
  /* "behind" her is along the way she's facing (forward is -sin/-cos of yaw) */const tx=mum.x+sy*back+cy*lat,tz=mum.z+cy*back-sy*lat;
  const dx=tx-ox,dz=tz-oz,d=Math.hypot(dx,dz),far=Math.hypot(mum.x-ox,mum.z-oz);
  if(far>30&&Math.hypot(P.x-ox,P.z-oz)>40){m.x=tx;m.z=tz}
  else if(d>.35){const sp=Math.max(mv*(d>3?1.6:1.05),d>6?5:d>2?2.2:1.1),step=Math.min(d,sp*dt);m.x=ox+dx/d*step;m.z=oz+dz/d*step;const ty=Math.atan2(-dx,-dz);let a=((ty-m.yaw+Math.PI*3)%(Math.PI*2))-Math.PI;m.yaw+=a*Math.min(1,dt*7);m.spd=step/Math.max(dt,.001)}
  else{m.x=ox;m.z=oz;let a=((mum.yaw-m.yaw+Math.PI*3)%(Math.PI*2))-Math.PI;m.yaw+=a*Math.min(1,dt*3);m.spd=0;if(now-(mum.drink||-1e9)<500)m.drink=now}
  try{const c=col(Math.floor(m.x),Math.floor(m.z));if(c.h<SEA&&!c.ford&&!(typeof iceAt==='function'&&iceAt(m.x,m.z))){m.x=ox;m.z=oz}else{const th=typeof terrH==='function'?terrH(m.x,m.z):NaN;m.y=isNaN(th)?Math.max(SEA,c.h)+1:th}}catch(e){}
  if((mum.fleeT||0)>now){m.fleeT=mum.fleeT;m.panX=mum.panX;m.panZ=mum.panZ}}}
