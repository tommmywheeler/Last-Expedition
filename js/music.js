/* ======================================================================
   MUSIC: quiet background music by place, like Minecraft — a track now and then, fading in and out,
   with long stretches of silence in between. Approaching a blizzard brings "November snow"; a storm
   overhead brings "Eye of the Storm". M mutes/unmutes the music. Tracks: see CREDITS.md.
   ====================================================================== */
const MUS={el:null,cur:null,next:performance.now()+25000,muted:false,vol:.22,fadeT:null,storm:0};
try{MUS.muted=localStorage.getItem('eb_music_off')==='1'}catch(e){}
const MUSIC_FOR=()=>{const c=col(Math.floor(P.x),Math.floor(P.z)),b=c.b;
 if(P.raft||b===BIO.OC)return['sea'];if(b===BIO.JU)return['rainforest'];if(b===BIO.SW)return['swamp'];if(b===BIO.DE||b===BIO.VO)return['desert'];if(b===BIO.SV)return['savanna'];
 if(b===BIO.SN||c.cold&&b!==BIO.TG)return['snow','snow_slow'];if(b===BIO.MO||b===BIO.HI)return['mountains'];if(b===BIO.TG)return['forest','snow_slow'];
 if(b===BIO.FO||b===BIO.AU||b===BIO.EN)return['forest'];return['plains']};
function musVol(){return MUS.muted||!SET.snd?0:MUS.vol}
function musPlay(id,loop){if(MUS.el){const old=MUS.el;musFade(old,0,4,()=>{old.pause()})}const a=new Audio('music/'+id+'.mp3');a.loop=!!loop;a.volume=0;MUS.el=a;MUS.cur=id;
 a.play().then(()=>musFade(a,musVol(),5)).catch(()=>{MUS.el=null;MUS.cur=null;MUS.next=performance.now()+8000});
 a.onended=()=>{if(MUS.el===a){MUS.el=null;MUS.cur=null;MUS.next=performance.now()+(120+Math.random()*180)*1000}}}
function musFade(a,to,sec,done){const tok=(a._ft=(a._ft||0)+1),from=a.volume,t0=performance.now();const step=()=>{if(a._ft!==tok)return;const k=Math.min(1,(performance.now()-t0)/(sec*1000));a.volume=Math.max(0,Math.min(1,from+(to-from)*k));if(k<1)requestAnimationFrame(step);else if(done)done()};step()}
function musStop(sec){if(!MUS.el)return;const a=MUS.el;MUS.el=null;MUS.cur=null;musFade(a,0,sec||6,()=>a.pause())}
function musTick(){if(!SET.snd){musStop(2);return}const now=performance.now();
 /* weather first: a blizzard on its way, then the storm itself */let stormNow=false,coming=false;try{stormNow=(WX.cond==='storm'||WX.cond==='blizzard')&&(WX.sev||0)>.35;const nx=WX.per&&WX.per[1];coming=!stormNow&&nx&&(nx.c==='blizzard'||nx.c==='storm'&&col(Math.floor(P.x),Math.floor(P.z)).cold)&&WX.k>.55}catch(e){}
 if(stormNow){if(MUS.cur!=='storm')musPlay('storm',true);MUS.storm=1;return}
 if(MUS.storm){MUS.storm=0;musStop(10);MUS.next=now+60000;return}
 if(coming&&MUS.cur!=='storm_coming'&&!MUS.comingDone){musPlay('storm_coming');MUS.comingDone=1;return}if(!coming)MUS.comingDone=0;
 if(MUS.el)return;if(now<MUS.next)return;const L=MUSIC_FOR();musPlay(L[Math.floor(Math.random()*L.length)])}
setInterval(()=>{try{musTick()}catch(e){}},1500);
/* M: music on/off. The world map moves to N. */
addEventListener('keydown',e=>{const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;const k=e.key.toLowerCase();
 if(k==='m'&&!e.repeat){e.stopImmediatePropagation();e.preventDefault();MUS.muted=!MUS.muted;try{localStorage.setItem('eb_music_off',MUS.muted?'1':'0')}catch(err){}if(MUS.el)musFade(MUS.el,musVol(),1.2);msg(MUS.muted?'Music off.':'Music on.','#555');if(!MUS.muted&&!MUS.el)MUS.next=performance.now()+3000}
 else if(k==='n'&&!e.repeat&&!INVOPEN){e.stopImmediatePropagation();e.preventDefault();MOD==='map'?closeModal():openMap()}},true);
/* footsteps: real steps for the player, by what's underfoot */
const STEPSET={dirt:8,stone:8,snow:2,wood:2,water:2};let STEPLAST='';
function stepKind(){if(P.inWater)return'water';const x=Math.floor(P.x),z=Math.floor(P.z),b=getB(x,Math.floor(P.y-.2),z);
 if(b===SNOWG||b===SNOW||b===ICE)return'snow';if(b===PLANKS||b===CRATE||(b>=LOG0&&b<LOG0+6)||b===DEADLOG)return'wood';if(b===STONE||b===COBBLE||b===BRICK||b===PLAZA||b===GRAVEL||b===BEDROCK||b===BARRIER)return b===BARRIER?(col(x,z).ford?'stone':'wood'):'stone';return'dirt'}
{const _snd=snd;window.snd=snd=function(t){if(t!=='step')return _snd(t);try{if(!SET.snd)return;const k=stepKind(),n=STEPSET[k];let i;do{i=1+Math.floor(Math.random()*n)}while(n>1&&'step'+k+'_'+i===STEPLAST);STEPLAST='step'+k+'_'+i;
  const b=clip('steps/'+STEPLAST);if(!b)return;const c=AC;if(!c||c.state!=='running')return;const s=c.createBufferSource();s.buffer=b;s.playbackRate.value=.94+Math.random()*.12;const g=c.createGain();g.gain.value=(P.running?.32:.22)*(P.crouch?.5:1);s.connect(g);g.connect(c.destination);s.start()}catch(e){}}}
/* load the steps early */setTimeout(()=>{try{if(!audCtx())return;for(const k in STEPSET)for(let i=1;i<=STEPSET[k];i++)clip('steps/step'+k+'_'+i)}catch(e){}},4000);
addEventListener('pointerdown',()=>{try{if(AC&&AUD.buf.size<30)for(const k in STEPSET)for(let i=1;i<=STEPSET[k];i++)clip('steps/step'+k+'_'+i)}catch(e){}},{once:true});
/* /music — play this area's music now (/music storm, /music snow … for a particular track; /music stop to stop it) */
{const _rc=runCommand;window.runCommand=runCommand=function(t){const c=String(t).trim().toLowerCase().split(/\s+/);if(c[0]!=='/music')return _rc(t);
 const ALL=['plains','forest','snow','snow_slow','mountains','rainforest','swamp','savanna','desert','sea','storm_coming','storm'];
 if(c[1]==='stop'){musStop(3);MUS.next=performance.now()+(120+Math.random()*180)*1000;return}
 if(MUS.muted){MUS.muted=false;try{localStorage.setItem('eb_music_off','0')}catch(e){}}
 let id=c[1];if(id&&!ALL.includes(id))return msg('Tracks: '+ALL.join(', ')+'. Or just /music for this area.','#a40');
 if(!id){const L=MUSIC_FOR();id=L[Math.floor(Math.random()*L.length)]}MUS.next=0;musPlay(id)}}
