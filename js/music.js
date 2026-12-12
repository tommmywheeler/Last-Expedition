/* ======================================================================
   MUSIC: quiet background music by place, like Minecraft — a track now and then, fading in and out,
   with long stretches of silence in between. Approaching a blizzard brings "November snow"; a storm
   overhead brings "Eye of the Storm". M mutes/unmutes the music. Tracks: see CREDITS.md.
   ====================================================================== */
const MUS={el:null,cur:null,next:performance.now()+25000,muted:false,vol:.4,fadeT:null,storm:0};
try{MUS.muted=localStorage.getItem('eb_music_off')==='1'}catch(e){}
const MUSIC_FOR=()=>{const c=col(Math.floor(P.x),Math.floor(P.z)),b=c.b;
 if(P.raft||b===BIO.OC)return['sea'];if(b===BIO.JU)return['rainforest'];if(b===BIO.SW)return['swamp'];if(b===BIO.DE||b===BIO.VO)return['desert'];if(b===BIO.SV)return['savanna'];
 if(b===BIO.SN||c.cold&&b!==BIO.TG)return['snow','snow_slow'];if(b===BIO.MO||b===BIO.HI)return['mountains'];if(b===BIO.TG)return['forest','snow_slow'];
 if(b===BIO.FO||b===BIO.AU||b===BIO.EN)return['forest'];return['plains']};
function musVol(){return MUS.muted||!SET.snd?0:MUS.vol}
/* played through the same audio system as the animal sounds (more reliable than an <audio> tag inside the game's frame) */
MUS.bufs=new Map();
function musLoad(id){if(MUS.bufs.has(id))return MUS.bufs.get(id);const c=audCtx();if(!c)return Promise.reject();const pr=fetch('music/'+id+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>new Promise((ok,no)=>c.decodeAudioData(a,ok,no)));
 MUS.bufs.set(id,pr);pr.catch(()=>MUS.bufs.delete(id));/* keep at most two tracks in memory */if(MUS.bufs.size>2)for(const k of MUS.bufs.keys()){if(k!==id&&k!==MUS.cur){MUS.bufs.delete(k);break}}return pr}
function musPlay(id,loop){const c=audCtx();if(!c)return;if(c.state!=='running')c.resume();if(MUS.el)musStop(4);MUS.cur=id;const want=id;
 musLoad(id).then(b=>{if(MUS.cur!==want)return;const s=c.createBufferSource();s.buffer=b;s.loop=!!loop;const g=c.createGain();g.gain.value=0;s.connect(g);g.connect(c.destination);s.start();
  const el={s,g,get volume(){return g.gain.value}};MUS.el=el;g.gain.setTargetAtTime(musVol(),c.currentTime,1.6);
  s.onended=()=>{if(MUS.el===el){MUS.el=null;MUS.cur=null;MUS.next=performance.now()+(120+Math.random()*180)*1000}}}).catch(()=>{if(MUS.cur===want){MUS.cur=null;MUS.next=performance.now()+8000}})}
function musFade(el,to,sec,done){const c=AC;if(!c||!el)return;el.g.gain.cancelScheduledValues(c.currentTime);el.g.gain.setValueAtTime(el.g.gain.value,c.currentTime);el.g.gain.setTargetAtTime(to,c.currentTime,Math.max(.05,sec/3));if(done)setTimeout(done,sec*1000+200)}
function musStop(sec){if(!MUS.el)return;const el=MUS.el;MUS.el=null;MUS.cur=null;musFade(el,0,sec||6,()=>{try{el.s.stop()}catch(e){}})}
function musTick(){if(!SET.snd){musStop(2);return}const now=performance.now();
 /* weather first: a blizzard on its way, then the storm itself */let stormNow=false,coming=false;try{stormNow=(WX.cond==='storm'||WX.cond==='blizzard')&&(WX.sev||0)>.35;const nx=WX.per&&WX.per[1];coming=!stormNow&&nx&&(nx.c==='blizzard'||nx.c==='storm'&&col(Math.floor(P.x),Math.floor(P.z)).cold)&&WX.k>.55}catch(e){}
 if(stormNow){if(MUS.cur!=='storm')musPlay('storm',true);MUS.storm=1;return}
 if(MUS.storm){MUS.storm=0;musStop(10);MUS.next=now+60000;return}
 if(coming&&MUS.cur!=='storm_coming'&&!MUS.comingDone){musPlay('storm_coming');MUS.comingDone=1;return}if(!coming)MUS.comingDone=0;
 if(MUS.el||MUS.cur)return;if(now<MUS.next)return;const L=MUSIC_FOR();musPlay(L[Math.floor(Math.random()*L.length)])}
setInterval(()=>{try{musTick()}catch(e){}},1500);
/* M: music on/off. The world map moves to N. */
addEventListener('keydown',e=>{const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;const k=e.key.toLowerCase();
 if(k==='m'&&!e.repeat&&!e.shiftKey&&!INVOPEN){e.stopImmediatePropagation();e.preventDefault();window.__mapTP=false;MOD==='map'?closeModal():openMap()}
 else if(k==='b'&&!e.repeat&&!INVOPEN){e.stopImmediatePropagation();e.preventDefault();if(MOD==='map'){closeModal();return}window.__mapTP=true;openMap()}
 else if(k==='m'&&!e.repeat&&e.shiftKey){e.stopImmediatePropagation();e.preventDefault();MUS.muted=!MUS.muted;try{localStorage.setItem('eb_music_off',MUS.muted?'1':'0')}catch(err){}if(MUS.el)musFade(MUS.el,musVol(),1.2);msg(MUS.muted?'Music off.':'Music on.','#555');if(!MUS.muted&&!MUS.el)MUS.next=performance.now()+3000}
 else if(k==='n'&&!e.repeat&&!INVOPEN){e.stopImmediatePropagation();e.preventDefault();MOD==='map'?closeModal():openMap()}},true);
/* footsteps: real steps for the player, by what's underfoot */
const STEPSET={dirt:8,stone:8,snow:2,wood:2,water:2};let STEPLAST='';
function stepKind(){if(P.inWater)return'water';const x=Math.floor(P.x),z=Math.floor(P.z),b=getB(x,Math.floor(P.y-.2),z);
 if(b===SNOWG||b===SNOW||b===ICE)return'snow';if(b===PLANKS||b===CRATE||(b>=LOG0&&b<LOG0+6)||b===DEADLOG)return'wood';if(b===STONE||b===COBBLE||b===BRICK||b===PLAZA||b===GRAVEL||b===BEDROCK||b===BARRIER)return b===BARRIER?(col(x,z).ford?'stone':'wood'):'stone';return'dirt'}
{const _snd=snd;window.snd=snd=function(t){if(t!=='step')return _snd(t);try{if(!SET.snd)return;/* slower, softer steps */const tn=performance.now();if(tn-(MUS.stepT||0)<(P.running?420:640))return;MUS.stepT=tn;const k=stepKind(),n=STEPSET[k];let i;do{i=1+Math.floor(Math.random()*n)}while(n>1&&'step'+k+'_'+i===STEPLAST);STEPLAST='step'+k+'_'+i;
  const b=clip('steps/'+STEPLAST);if(!b)return;const c=AC;if(!c||c.state!=='running')return;const s=c.createBufferSource();s.buffer=b;s.playbackRate.value=.94+Math.random()*.12;const g=c.createGain();g.gain.value=(P.running?.13:.08)*(P.crouch?.5:1);s.connect(g);g.connect(c.destination);s.start()}catch(e){}}}
/* load the steps early */setTimeout(()=>{try{if(!audCtx())return;for(const k in STEPSET)for(let i=1;i<=STEPSET[k];i++)clip('steps/step'+k+'_'+i)}catch(e){}},4000);
addEventListener('pointerdown',()=>{try{if(AC&&AUD.buf.size<30)for(const k in STEPSET)for(let i=1;i<=STEPSET[k];i++)clip('steps/step'+k+'_'+i)}catch(e){}},{once:true});
/* /music — play this area's music now (/music storm, /music snow … for a particular track; /music stop to stop it) */
{const _rc=runCommand;window.runCommand=runCommand=function(t){const c=String(t).trim().toLowerCase().split(/\s+/);if(c[0]!=='/music')return _rc(t);
 const ALL=['plains','forest','snow','snow_slow','mountains','rainforest','swamp','savanna','desert','sea','storm_coming','storm'];
 if(c[1]==='stop'){musStop(3);MUS.next=performance.now()+(120+Math.random()*180)*1000;return}
 if(MUS.muted){MUS.muted=false;try{localStorage.setItem('eb_music_off','0')}catch(e){}}
 let id=c[1];if(id&&!ALL.includes(id))return msg('Tracks: '+ALL.join(', ')+'. Or just /music for this area.','#a40');
 if(!id){const L=MUSIC_FOR();id=L[Math.floor(Math.random()*L.length)]}MUS.next=0;musPlay(id)}}

/* the music steps back when something worth hearing is close: a predator, a big or rare animal */
const MUS_COMMON=new Set(['deer','marshdeer','reindeer','hare','viscacha','songbird','chicken','sheep','goat','cow','hcattle','boar','peccary','rat','raven','duck','gull','capybara','beaver','coati','guanaco','vicuna','pheasant','grouse','ptarmigan','crab','scorpion','horse']);
setInterval(()=>{try{if(!MUS.el||!AC)return;let near=false;for(const m of MOBS){if(!m.alive||m.fish||MUS_COMMON.has(m.k)||!ANIM[m.k])continue;if(Math.abs(m.x-P.x)+Math.abs(m.z-P.z)<55&&Math.hypot(m.x-P.x,m.z-P.z)<45){near=true;break}}
 const want=musVol()*(near?.22:1);if(Math.abs((MUS._duck??-1)-want)>.01){MUS._duck=want;MUS.el.g.gain.setTargetAtTime(want,AC.currentTime,near?.6:2.5)}}catch(e){}},700);
/* which track is playing (shown small, bottom left, while it plays) */
const MUS_NAMES={plains:'Sunset Plains — Yoiyami',forest:'Forest Whisper — Cleyton Kauffman',snow:'Through the Snow — Cleyton Kauffman',snow_slow:'Through the Snow (slowed) — Cleyton Kauffman',mountains:'Ice Village — KarateStudios',rainforest:'Chill Jungle Ambient — Tausdei',swamp:'Mystery Forest',savanna:'The Desert of Dreams — Caryil',desert:'Caravan — yd',sea:'Deep Sea — Umplix',storm_coming:'November Snow',storm:'Eye of the Storm'};
{const d=document.createElement('div');d.id='mustrack';d.style.cssText='position:fixed;left:16px;bottom:14px;font:13px Georgia,serif;color:#f1e6cf;opacity:0;transition:opacity 1.5s;pointer-events:none;z-index:25;text-shadow:0 1px 3px #000';document.body.appendChild(d);
 setInterval(()=>{const on=!!(MUS.cur&&MUS.el)&&!MUS.muted;d.textContent=on?'♪ '+(MUS_NAMES[MUS.cur]||MUS.cur):d.textContent;d.style.opacity=on?'.75':'0'},800)}
/* the held item's name: in the temperature's typeface and size, centred just above the health */
(function(){const st=document.createElement('style');st.textContent=`#hbname{font:17px 'RSQuill8','RS',monospace!important;font-weight:400!important;color:#efe2c4!important;text-shadow:1px 1px 0 #000,0 0 4px #000!important;white-space:nowrap;transform:translateX(-50%)!important}`;document.head.appendChild(st);
 const place=()=>{const e=$('#hbname'),h=document.querySelector('#vit .hpn');if(!e||!h)return;const r=h.getBoundingClientRect();if(!r.width)return;e.style.setProperty('left',(r.left+r.width/2)+'px','important');e.style.setProperty('bottom',(innerHeight-r.top+6)+'px','important')};
 const _a=ACTT;window.ACTT=ACTT=function(n){place();return _a(n)};addEventListener('resize',place);setTimeout(place,1500)})();
/* the track name sits top left, out of the way of the temperature */
setTimeout(()=>{const d=document.getElementById('mustrack');if(d){d.style.left='16px';d.style.bottom='auto';d.style.top='36px'}},0);
