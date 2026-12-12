/* ======================================================================
   SOUND: real recordings (Mixkit, free licence) for the animals and the world around you.
   - Each animal calls now and then (five takes), sounds the alarm when it bolts, cries when hit, and dies with a sound.
   - Footsteps while it walks or runs, chewing while it grazes or feeds, lapping while it drinks — one recording
     each, pitched to the animal's size.
   - Birds clatter up when a flock takes off near you.
   - Ambience by time of day and place: a dawn chorus, rivers and streams, forest birds by day, frogs and crickets
     at night, distant wolves in the north; waking from a shelter starts the morning with a rooster near town,
     the river at sunrise by water, or the dawn chorus in the woods.
   Everything comes from where it is (left/right) and fades with distance. Replaces the old synthesised voices.
   ====================================================================== */
const AUD={buf:new Map(),load:new Map(),busy:0,loops:new Map(),amb:{},base:'sounds/'};
function audCtx(){if(!SET.snd)return null;try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();return AC}catch(e){return null}}
addEventListener('pointerdown',()=>{const c=audCtx();if(c&&c.state!=='running')c.resume()},true);addEventListener('keydown',()=>{const c=audCtx();if(c&&c.state!=='running')c.resume()},true);
function clip(id){if(AUD.buf.has(id))return AUD.buf.get(id);const c=audCtx();if(!c||AUD.load.has(id))return null;
 AUD.load.set(id,fetch(AUD.base+id+'.mp3').then(r=>r.arrayBuffer()).then(a=>new Promise((ok,no)=>c.decodeAudioData(a,ok,no))).then(b=>{AUD.buf.set(id,b);return b}).catch(()=>{}));return null}
function spFor(m){const k=m.fish?'fish':m.k;return SNDMAP[k]||null}
/* left/right and distance from the player */function place(x,z){const dx=x-P.x,dz=z-P.z,rel=Math.atan2(dx,dz)-Math.atan2(-Math.sin(P.yaw),-Math.cos(P.yaw));return{d:Math.hypot(dx,dz),pan:Math.max(-1,Math.min(1,-Math.sin(rel)*.8))}}
function playAt(id,rate,vol,x,z,R){const c=audCtx();if(!c||c.state!=='running')return null;const b=clip(id);if(!b)return null;const p=place(x,z);if(p.d>R)return null;const f=1-p.d/R;
 const s=c.createBufferSource();s.buffer=b;s.playbackRate.value=rate;const g=c.createGain();g.gain.value=Math.min(1,vol*f*f);let n=g;s.connect(g);if(c.createStereoPanner){const pn=c.createStereoPanner();pn.pan.value=p.pan;g.connect(pn);n=pn}n.connect(c.destination);AUD.busy++;s.onended=()=>AUD.busy--;s.start();return s}
function play2D(id,rate,vol){const c=audCtx();if(!c||c.state!=='running')return null;const b=clip(id);if(!b)return null;const s=c.createBufferSource();s.buffer=b;s.playbackRate.value=rate||1;const g=c.createGain();g.gain.value=vol;s.connect(g);g.connect(c.destination);s.start();return s}
/* how far a call carries */function reach(m,kind){const k=m.k;if(k==='whale')return 260;if(['wolf','longtooth','howler','grizzly','oldgrizzly','polar','whitemaw','jaguar','owl','eagle','moose'].includes(k))return 130;if(m.fish)return 25;return kind==='idle'?70:60}
window.animalSound=animalSound=function(m,kind){try{const S=spFor(m);if(!S)return;let e=kind==='idle'?S.c[Math.floor(Math.random()*S.c.length)]:kind==='alarm'?S.a:kind==='hurt'?S.h:kind==='die'?S.d:null;if(!e)return;
 if(kind==='idle'&&AUD.busy>=6)return;const size=Math.pow(m.grow||1,-.3)*(m.szK?Math.pow(m.szK,-.3):1);playAt(e[0],e[1]*size*(.96+Math.random()*.08),(S.v||.8)*(kind==='idle'?.75:1),m.x,m.z,reach(m,kind))}catch(err){}};
/* --- what each nearby animal is doing: walking, running, grazing, feeding, drinking --- */
function doing(m,now){const S=spFor(m);if(!S||m.fish||m.flyer||!m.alive||m.lie)return null;const g=m.eco&&m.eco.g;
 if(m.drink&&now-m.drink<600&&S.dr)return['drink',S.dr,.55];
 /* worn out: breathing hard for a while after a chase or a run for its life */if(m.fleeT>now)m._run=1;else if(m._run){m._run=0;m._tired=now}const sp0=m.spd||0;if(S.pt&&m._tired&&now-m._tired<9000&&sp0<1.6)return['pant',S.pt*Math.pow(m.grow||1,-.2),.55*(1-(now-m._tired)/12000)];
 if(g&&g.state==='feed'&&g.carc&&Math.hypot(g.carc.x-m.x,g.carc.z-m.z)<3&&S.eat)return[S.eat,S.ep||1,.6];
 if(m.flyer&&m.fl&&m.fl.st!=='perch'&&!m.fl.soarT){const big=['eagle','condor','heron','jabiru','blackcrown','owl'].includes(m.k);return[big?'wingloop':'wingloop2',big?.8:1.15,big?.6:.4]}
 const sp=m.spd||0;if(sp>3.6&&S.run)return[S.run,(S.rp||1)*Math.min(1.25,.85+sp/18),.8*(S.rv||1)];if(sp>.45&&S.st)return[S.st,(S.sp||1)*Math.min(1.2,.8+sp/7),.55*(S.sv||1)];
 if(g&&g.state==='graze'&&sp<.3&&S.eat==='graze')return['graze',S.ep||1,.5];return null}
function loopTick(){const c=audCtx();if(!c||c.state!=='running')return;const now=performance.now(),want=[];
 for(const m of MOBS){if(!m.alive)continue;const d=Math.abs(m.x-P.x)+Math.abs(m.z-P.z)+(m.flyer?Math.abs((m.y||0)-P.y):0);if(d>40)continue;const w=doing(m,now);if(!w)continue;const R=w[0]==='gallop'?38:w[0]==='walk'?22:w[0]==='pant'?18:w[0].startsWith('wingloop')?16:16;const p=place(m.x,m.z);if(p.d<R)want.push([p.d,m,w,R,p])}
 want.sort((a,b)=>a[0]-b[0]);const keep=new Set(want.slice(0,5).map(q=>q[1]));
 for(const[m,L]of AUD.loops)if(!keep.has(m)||!m.alive){L.g.gain.setTargetAtTime(0,c.currentTime,.12);const s=L.s;setTimeout(()=>{try{s.stop()}catch(e){}},600);AUD.loops.delete(m)}
 for(const[d,m,w,R,p]of want.slice(0,5)){let L=AUD.loops.get(m);if(L&&L.id!==w[0]){/* changed what it's doing */L.g.gain.setTargetAtTime(0,c.currentTime,.1);const s=L.s;setTimeout(()=>{try{s.stop()}catch(e){}},500);AUD.loops.delete(m);L=null}
  const f=1-d/R,vol=Math.min(1,w[2]*(spFor(m).v||.8)*f*f*1.3)*(AUD.master||1)*.8;
  if(!L){const b=clip(w[0]);if(!b)continue;const s=c.createBufferSource();s.buffer=b;s.loop=true;const g=c.createGain();g.gain.value=0;s.connect(g);let n=g,pn=null;if(c.createStereoPanner){pn=c.createStereoPanner();g.connect(pn);n=pn}n.connect(c.destination);s.start(0,Math.random()*b.duration);L={s,g,pn,id:w[0]};AUD.loops.set(m,L)}
  L.s.playbackRate.setTargetAtTime(w[1]*Math.pow(m.grow||1,-.25),c.currentTime,.2);L.g.gain.setTargetAtTime(vol,c.currentTime,.15);if(L.pn)L.pn.pan.setTargetAtTime(p.pan,c.currentTime,.1)}}
/* --- calls, alarms and hits, and birds taking off --- */
window.soundTick=soundTick=function(){if(!SET.snd)return;const now=performance.now();let h=12;try{h=hourNow()}catch(e){}const night=h<5||h>21,dawn=h>=4.5&&h<8.5;
 for(const m of MOBS){if(!m.alive||m.lie)continue;const S=spFor(m);if(!S)continue;const d=Math.abs(m.x-P.x)+Math.abs(m.z-P.z);if(d>300)continue;
  if(m.fleeT&&m.fleeT>now&&m._sFl!==m.fleeT){m._sFl=m.fleeT;if(Math.random()<.4)animalSound(m,'alarm')}
  if(m.flash&&m._sHit!==m.flash&&now-m.flash<300){m._sHit=m.flash;if(m.hp>0)animalSound(m,'hurt')}
  if(m.flyer&&m.fl){const st=m.fl.st;if(m._sSt==='perch'&&st!=='perch'&&m.fl.f&&m.fl.f.mem[0]===m&&d<45)playAt(S.fl||'flutters',.9+Math.random()*.25,.8,m.x,m.z,45);m._sSt=st}
  if(m.fish||!S.c.length)continue;if(!m._sT){m._sT=now+2000+Math.random()*20000;continue}
  if(now>m._sT){const k=m.k;let base=['songbird'].includes(k)?6:['wolf','longtooth','owl','howler','whale'].includes(k)?35:['chicken','boar','peccary','sheep','goat'].includes(k)?14:22;
   if(dawn&&(m.flyer||k==='chicken'))base*=.45;/* birds are loudest at dawn */m._sT=now+base*3*(.6+Math.random()*.9)*1000;
   if((k==='wolf'||k==='longtooth')&&!night&&Math.random()<.65)continue;if(k==='owl'&&!night&&Math.random()<.75)continue;if((k==='songbird'||k==='macaw'||k==='toucan')&&night&&Math.random()<.85)continue;
   /* not annoying: one call at a time nearby, and the same kind of animal doesn't call again for a good while */
   const sc=AUD.spCool||(AUD.spCool={}),gap=k==='songbird'?18000:k==='chicken'?60000:['wolf','longtooth','owl'].includes(k)?50000:35000;
   if(now<(AUD.lastCall||0)+5000||now<(sc[k]||0))continue;AUD.lastCall=now;sc[k]=now+gap*(.8+Math.random()*.5);animalSound(m,'idle')}}};
/* --- the world around you --- */
function ambLayer(id,vol){const c=audCtx();if(!c||c.state!=='running')return;let L=AUD.amb[id];if(!L){if(vol<=.001)return;const b=clip(id);if(!b)return;const s=c.createBufferSource();s.buffer=b;s.loop=true;const g=c.createGain();g.gain.value=0;s.connect(g);g.connect(c.destination);s.start(0,Math.random()*b.duration);L=AUD.amb[id]={s,g,v:0}}
 L.g.gain.setTargetAtTime(vol,c.currentTime,2.2);L.v=vol;if(vol<=.001&&!L.stopT){L.stopT=setTimeout(()=>{if(AUD.amb[id]===L&&L.v<=.001){try{L.s.stop()}catch(e){}delete AUD.amb[id]}},9000)}else if(vol>.001&&L.stopT){clearTimeout(L.stopT);L.stopT=null}}
function waterNear(r){let best=1e9;for(let a=0;a<12;a++)for(const d of[4,10,r]){const x=P.x+Math.cos(a*.5236)*d,z=P.z+Math.sin(a*.5236)*d,q=col(Math.floor(x),Math.floor(z));if(q.h<SEA&&q.b!==BIO.OC){best=Math.min(best,d);break}}return best}
let AMBT=0,WAKE=0;
function ambTick(){if(!SET.snd){for(const id in AUD.amb)ambLayer(id,0);return}let h=12;try{h=hourNow()}catch(e){}const c=col(Math.floor(P.x),Math.floor(P.z)),b=c.b,cold=c.cold,town=typeof nearTown==='function'&&nearTown(P.x,P.z,60);
 const wd=waterNear(30),wet=wd<30,woods=[BIO.FO,BIO.AU,BIO.TG,BIO.JU,BIO.SW,BIO.EN].includes(b),marsh=[BIO.SW,BIO.JU].includes(b);const dawn=h>=4.5&&h<8.5,day=h>=8.5&&h<19.5,dusk=h>=19.5&&h<21.5,night=!dawn&&!day&&!dusk;
 const wake=performance.now()-WAKE<25000?1.6:1,V={};const add=(id,v)=>V[id]=Math.max(V[id]||0,v);
 const jungle=b===BIO.JU;
 if(dawn){if(jungle)add('amb_stream',.24*wake);else if(!cold)add(town?'amb_garden':'amb_dawn',(town?.3:.32)*wake);if(wet&&!jungle)add('amb_river',.3*(1.2-wd/30)*wake)}
 if(jungle&&(day||dusk))add('amb_stream',.24);if(jungle&&(night||dusk||dawn))add('amb_frogs',.28*(dawn?.5:1));
 if(day||dusk){if(woods&&!cold)add('amb_forest',.22*(dusk?.6:1));if(wet)add('amb_stream',.26*(1.2-wd/30));if(town&&Math.hypot(P.x,P.z)<220)add('amb_farm',.08)}
 if(night||dusk){if((marsh||wet)&&!cold)add('amb_frogs',.26*(dusk?.5:1))}
 if(P.headW)for(const k in V)V[k]*=.25;/* muffled underwater */
 for(const id of Object.values(AMBMAP))ambLayer(id,V[id]||0);
 /* one-offs: crickets on warm nights, wolves far off in the north at night, a rooster at first light in town */
 const now=performance.now();if(now>AMBT){AMBT=now+6000+Math.random()*12000;
  if(night&&!cold&&!P.headW&&Math.random()<.7)play2D(Math.random()<.5?'cricket':'cricket2',.9+Math.random()*.3,.12+Math.random()*.08);
  if(night&&(cold||[BIO.TG,BIO.SN,BIO.FO,BIO.HI].includes(b))&&Math.random()<.18)play2D('wolvesfar',.9+Math.random()*.15,.12);
  if(dawn&&town&&Math.random()<.35)play2D('rooster',.95+Math.random()*.1,.18)}}
/* waking from a shelter: the morning comes in loud for a little while */
{const _sk=skipToMorning;window.skipToMorning=skipToMorning=function(how){const r=_sk.apply(this,arguments);setTimeout(()=>{WAKE=performance.now();const c=col(Math.floor(P.x),Math.floor(P.z)),town=typeof nearTown==='function'&&nearTown(P.x,P.z,80);
  if(c.b===BIO.JU)play2D('wake_river',1,.45);/* the rainforest: a whole minute of river at sunrise, slowly fading */else if(town)play2D('rooster',1,.35);else if(c.cold)play2D('raven',.95,.25);else if(waterNear(30)<30)play2D('geese',1.15,.18);else play2D('songtrees',1,.35)},1500);return r}}
/* the old synthesised voices are switched off; this takes over */
setInterval(()=>{try{loopTick()}catch(e){}},200);setInterval(()=>{try{ambTick()}catch(e){}},1000);
/* load what's likely to be needed soon */setInterval(()=>{try{if(!SET.snd||!AC)return;let n=0;for(const m of MOBS){if(n>4)break;if(!m.alive||Math.abs(m.x-P.x)+Math.abs(m.z-P.z)>160)continue;const S=spFor(m);if(!S)continue;for(const e of[...S.c,S.a,S.h,S.d])if(e&&!AUD.buf.has(e[0])&&!AUD.load.has(e[0])){clip(e[0]);n++}for(const id of[S.st,S.run,S.eat,S.dr&&'drink',S.pt&&'pant'])if(id&&!AUD.buf.has(id)&&!AUD.load.has(id)){clip(id);n++}}}catch(e){}},900);
/* the synthesised takes are no longer rendered */window.aBuf=aBuf=function(){return null};
/* ---- only animals for now: no background loops, no one-off world sounds, no waking-up sounds; everything quieter and calmer ---- */
AUD.master=.3;
window.ambTick=ambTick=function(){for(const id in AUD.amb){try{AUD.amb[id].s.stop()}catch(e){}delete AUD.amb[id]}};
window.play2D=play2D=function(){return null};
{const _pa=playAt;window.playAt=playAt=function(id,rate,vol,x,z,R){return _pa(id,rate,vol*AUD.master,x,z,R)}}
