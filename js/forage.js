/* ======================================================================
   WILD BERRIES — bushes of fruit scattered through the forests for you to pick (the bears have their own thickets along
   the trails). Blueberries in the taiga, raspberries and brambles in the woods, cloudberries in the cold, bright fruit in
   the jungle. Pick a handful (or eat straight from the bush); a picked bush fruits again after a while.
   ====================================================================== */
IC.berries=function(c,k){el(c,'#3f6a30',15,19,10,7);el(c,'#4f7a3a',18,15,7,5);const B=k,H=shade(k,.45);[[11,17],[15,14],[19,18],[14,21],[20,13],[9,13],[17,22]].forEach(([x,y])=>{el(c,'#000',x,y,3.4,3.4);el(c,B,x,y,2.8,2.8);el(c,H,x-.9,y-.9,.9,.9)})};
it('wild_berries',{n:'Wild berries',ic:'berries',c:'#b0203a',v:2,heal:1,st:1,ex:'A handful of ripe wild berries. Sweet, and a little sharp.'});
it('blueberries',{n:'Blueberries',ic:'berries',c:'#3a4aa8',v:2,heal:1,st:1,ex:'Small dusky blueberries from the taiga.'});
it('cloudberries',{n:'Cloudberries',ic:'berries',c:'#e8a040',v:3,heal:2,st:1,ex:'Amber cloudberries, rare and much prized in the north.'});
it('jungle_fruit',{n:'Jungle berries',ic:'berries',c:'#e06a1a',v:3,heal:2,st:1,ex:'Bright berries from the rainforest understorey.'});
const FORAGE_BIO=()=>new Set([BIO.FO,BIO.AU,BIO.TG,BIO.JU,BIO.MR]);
function wbKind(b,cold){return cold?'cloudberries':b===BIO.TG?'blueberries':b===BIO.JU?'jungle_fruit':'wild_berries'}
function wbCol(o){return o.kind==='blueberries'?'#3a3f9a':o.kind==='cloudberries'?'#e8a040':o.kind==='jungle_fruit'?(o.v%2?'#e06a1a':'#8a2a8a'):(o.v%3?'#c4202e':'#6a1a3a')}
/* a few bushes in each stretch of forest, off the trails and paths, clear of trunks and water */
{const _gc=genChunk;window.genChunk=genChunk=function(cx,cz){const c=_gc(cx,cz);try{const rng=mkRng((cx*73856093^cz*19349663)>>>0),FB=FORAGE_BIO();const n=rng()<.45?1+(rng()<.3?1:0):0;
  for(let i=0;i<n;i++){const x=cx*CH+1+rng()*(CH-2),z=cz*CH+1+rng()*(CH-2);const k=col(Math.floor(x),Math.floor(z));if(k.h<SEA||!FB.has(k.b))continue;
   if(typeof trailNear==='function'&&trailNear(x,z,4))continue;if(typeof onTrail==='function'&&onTrail(Math.floor(x),Math.floor(z)))continue;if(typeof nearTown==='function'&&nearTown(x,z,30))continue;
   if((c.objs||[]).some(o=>(o.t==='tree'||o.t==='rock'||o.t==='bush'||o.t==='wberry')&&Math.hypot(o.x-x,o.z-z)<1.8))continue;
   (c.objs=c.objs||[]).push({t:'wberry',x,y:k.h+1,z,v:Math.floor(rng()*1e6),b:k.b,cold:k.cold,kind:wbKind(k.b,k.cold),sc:.75+rng()*.4})}}catch(e){console.error(e)}return c}}
{const _do=drawObj;window.drawObj=drawObj=function(o){if(o.t!=='wberry')return _do(o);const rng=mkRng(o.v*7+1);X.reset();X.t(o.x,o.y,o.z);X.s(o.sc,o.sc,o.sc);
  const lf=o.b===BIO.TG?cc('#3e5a34'):o.b===BIO.JU?cc('#2e6a2a'):o.b===BIO.AU?cc('#6a6a2a'):cc('#3f6a30'),lf2=lit(lf,1.12),B=cc(wbCol(o)),B2=lit(B,1.25);
  const n=4+Math.floor(rng()*3);for(let i=0;i<n;i++){const a=i/n*TAU+rng(),r=.3+rng()*.4;blob(Math.cos(a)*r,.32+rng()*.2,Math.sin(a)*r,.45+rng()*.2,.34+rng()*.18,.45+rng()*.2,i%2?lf:lf2,rng()*1e4,.35)}
  if(!o.picked)for(let i=0;i<46;i++){const a=rng()*TAU,r=.2+rng()*.8,y=.22+rng()*.62,s_=.03+rng()*.022;box(Math.cos(a)*r-s_,y-s_,Math.sin(a)*r-s_,Math.cos(a)*r+s_,y+s_,Math.sin(a)*r+s_,i%3?B:B2)}}}
/* picking */
function wbAvail(o){return!o.picked||performance.now()-o.picked>600000}
function wbRefresh(o){if(o.picked&&wbAvail(o)){o.picked=0;const c=CHUNKS.get(ck(Math.floor(o.x/CH),Math.floor(o.z/CH)));if(c)c.odirty=1}}
function wbPick(o,eatNow){wbRefresh(o);if(!wbAvail(o))return msg('There are no ripe berries left on this bush. Come back later.','#333');const q=2+Math.floor(Math.random()*3);
 if(eatNow){P.food=Math.min(20,(P.food??20)+2);P.hp=Math.min(lv('hitpoints'),P.hp+1);P.water=Math.min(20,(P.water??20)+.5);if(typeof updBars==='function')updBars();msg(`You eat a handful of ${IT[o.kind].n.toLowerCase()} straight from the bush.`,'#333');try{snd('eat')}catch(e){}}
 else{give(o.kind,q);msg(`You pick ${q} ${IT[o.kind].n.toLowerCase()}.`,'#333');try{addXP&&addXP('cooking',2)}catch(e){}}
 o.picked=performance.now();const c=CHUNKS.get(ck(Math.floor(o.x/CH),Math.floor(o.z/CH)));if(c)c.odirty=1;dirty()}
{const _ec=extraCand;window.extraCand=extraCand=function(cand){_ec(cand);const pcx=Math.floor(P.x/CH),pcz=Math.floor(P.z/CH);for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const c=CHUNKS.get(ck(pcx+dx,pcz+dz));if(!c||!c.objs)continue;
  for(const o of c.objs)if(o.t==='wberry'&&Math.abs(o.x-P.x)<6&&Math.abs(o.z-P.z)<6){wbRefresh(o);const s=.85*o.sc;cand.push({e:o,type:'wberry',b:{x0:o.x-s,x1:o.x+s,y0:o.y,y1:o.y+.95*o.sc,z0:o.z-s,z1:o.z+s}})}}}}
EXTRA_OPTS.wberry=tg=>{const o=tg.e,n=wbAvail(o)?IT[o.kind].n:'Berry bush (picked)';return wbAvail(o)?[{a:'Pick',t:n,tc:'#0ff',fn:()=>wbPick(o,false)},{a:'Eat from',t:n,tc:'#0ff',fn:()=>wbPick(o,true)}]:[{a:'Examine',t:n,tc:'#0ff',fn:()=>msg('Picked clean. The berries will ripen again in a while.','#333')}]};

/* ======================================================================
   INVISIBLE BLOCKERS — every tree, rock and stump puts an invisible solid block where its trunk stands. When trees were
   cleared off the trails (and round springs, drinking places and so on) the blocks stayed behind: that's what you kept
   walking into on the trails and had to jump over. After a chunk is made, any such block with nothing standing on it goes.
   And animals don't catch on tree trunks at all: they slip past them (the soft push round trunks still steers them).
   ====================================================================== */
{const BH=new Set(['tree','rock','stump','furnace','anvil','range','altar','booth','stall','lamp','tent','well','hay','cart','fence']);
 const _gc=genChunk;window.genChunk=genChunk=function(cx,cz){const c=_gc(cx,cz);try{const x0=cx*CH,z0=cz*CH,d=c.d,I=(lx,y,lz)=>(y*CH+lz)*CH+lx;const keep=new Set();for(const o of c.objs||[])if(!(o.t==='tree'&&o.cut)){const kx=Math.floor(o.x)-x0,kz=Math.floor(o.z)-z0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(o.t!=='tree'&&o.t!=='rock'&&o.t!=='bush'||(!a&&!b))keep.add((kx+a)+','+(kz+b))}
  for(let lz=0;lz<CH;lz++)for(let lx=0;lx<CH;lx++){if(keep.has(lx+','+lz))continue;const h=col(x0+lx,z0+lz).h;if(h<SEA)continue;for(let y=Math.max(1,h-3);y<=h+5&&y<HY;y++){const i=I(lx,y,lz);if(d[i]===BARRIER)d[i]=A}}}catch(e){console.error(e)}return c}}
{const _me=moveEnt;window.moveEnt=moveEnt=function(){const was=NATB[BARRIER];NATB[BARRIER]=1;try{return _me.apply(this,arguments)}finally{NATB[BARRIER]=was}}}

/* ======================================================================
   SPOOKING — animals react to each other, not just to you.
   · Perched birds take off when a big animal walks close by, or any predator comes near (a moose through the reeds puts
     up the ducks; a fox sends the grouse whirring).
   · Small grazers bolt when a predator comes into view, hunting or not, and come back once it has passed.
   · Panic spreads: when one animal bolts past, others close by that are wary by nature may bolt too.
   · Fish scatter from a big animal wading or drinking right over them.
   Only worked out for animals near you, a few times a second.
   ====================================================================== */
const SPOOK={last:new WeakMap()};
const isPred=k=>typeof PREY!=='undefined'&&!!PREY[k];
setInterval(()=>{if(typeof P==='undefined'||(typeof PAUSED!=='undefined'&&PAUSED))return;const now=performance.now();
 const land=MOBS.filter(m=>m.alive&&!m.flyer&&!m.fish&&ANIM[m.k]&&Math.abs(m.x-P.x)<140&&Math.abs(m.z-P.z)<140);if(!land.length)return;
 /* birds */try{for(const f of FLOCKS){const L=f.mem[0];if(!L||!L.fl||L.fl.st!=='perch'||Math.abs(L.x-P.x)>140||Math.abs(L.z-P.z)>140)continue;if(now-(f.alarm||0)<4000)continue;
   for(const m of land){const sz=mobSize(m),moving=(m.spd||0)>.4||(m.fleeT||0)>now,d=Math.hypot(m.x-L.x,m.z-L.z),R=isPred(m.k)?14:sz>1.3?11:sz>.8?7:0;if(R&&d<R&&(moving||isPred(m.k))){f.alarm=now;try{if(Math.hypot(L.x-P.x,L.z-P.z)<60)playAt('flutter',.9+Math.random()*.3,.5,L.x,L.z,60)}catch(e){}break}}}}catch(e){}
 /* grazers and predators */for(const m of land){const A=ANIM[m.k];if(A.legend||(m.fleeT||0)>now||m.tgt||m.cub)continue;const apex=isPred(m.k)&&!Object.values(PREY).some(l=>l.includes(m.k));if(apex)continue;const sz=mobSize(m);const g=m.eco&&m.eco.g;if(g&&(g.state==='fight'||g.state==='hunt'))continue;
  if(now-(SPOOK.last.get(m)||0)<15000)continue;let from=null,why=0;
  for(const o of land){if(o===m||o.eco&&g&&o.eco.g===g)continue;const d=Math.hypot(o.x-m.x,o.z-m.z);if(d>24)continue;
   /* a predator that would eat it */if(isPred(o.k)&&PREY[o.k].includes(m.k)&&d<(sz<.6?20:15)){from=o;why=1;break}
   /* someone bolting past: wary animals catch the panic */if((o.fleeT||0)>now&&d<11&&!isPred(o.k)&&!isPred(m.k)&&Math.random()<(sz<.7?.7:.4)){from=o;why=2;break}
   /* small things scatter from big ones barging through */if(sz<.55&&mobSize(o)>1.4&&(o.spd||0)>.6&&d<5){from=o;why=3;break}}
  if(from){SPOOK.last.set(m,now);const t=why===1?9000+Math.random()*5000:why===2?4000+Math.random()*3000:1500+Math.random()*1000;if(g&&why<3)g._danger={x:from.x,z:from.z,until:now+90000};
   const mates=g?g.mem.filter(q=>q.alive):[m];for(const q of mates){q.fleeT=now+t;q.panX=from.x;q.panZ=from.z;SPOOK.last.set(q,now)}}}
 /* fish */try{for(const s of SHOALS)for(const f of s.mem){for(const m of land){if(mobSize(m)<.9)continue;if(Math.abs(m.x-f.x)<4&&Math.abs(m.z-f.z)<4&&(now-(m.drink||-1e9)<600||(m.spd||0)>.5)){f.fleeT=now+2500;break}}}}catch(e){}
},350);

/* ======================================================================
   TRUE-TO-LIFE SPEED — when an animal really runs (fleeing, chasing, charging, fighting) it now goes about as fast as the
   real animal can, scaled to the game (real top speed × 0.45; you sprint at 6.4 m/s). A grizzly that ambles about can
   charge faster than you can run; wolves run you down; deer, hares and horses outrun nearly everything; a bear can't catch
   a deer. Walking and grazing speeds are unchanged.
   Real top speeds used (km/h): wolf 60, grizzly/brown bear 56, black bear 48, polar 40, sun bear 40, spectacled bear 48,
   moose 56, deer 70, reindeer 78, marsh deer 55, horse 70, cattle 50, musk ox 50, goat/sheep 48, guanaco 56, vicuña 47,
   boar 48, peccary 35, tapir 40, capybara 35, fox 50, arctic fox 45, Andean fox 50, maned wolf 55, lynx 70, puma 70,
   jaguar 80, ocelot 61, wolverine 48, hare 70, viscacha 40, coati 30, anteater 48, beaver 8.
   ====================================================================== */
const TOPKMH={wolf:60,grizzly:56,brownbear:56,blackbear:48,polar:40,sunbear:40,specbear:48,moose:56,deer:70,reindeer:78,marshdeer:55,horse:70,hcattle:50,cow:40,muskox:50,goat:48,sheep:48,guanaco:56,vicuna:47,boar:48,peccary:35,tapir:40,capybara:35,fox:50,arcticfox:45,andeanfox:50,manedwolf:55,lynx:70,puma:70,jaguar:80,ocelot:61,wolverine:48,hare:70,viscacha:40,coati:30,anteater:48,beaver:8};
const topSpeed=k=>TOPKMH[k]?TOPKMH[k]/3.6*.45:null;
{const _mf=mobFrame;window.mobFrame=mobFrame=function(m,dt){const ox=m.x,oz=m.z;_mf(m,dt);if(!m.alive||m.flyer||m.fish||m.cub||!dt)return;const top=topSpeed(m.k);if(!top)return;const now=performance.now();const g=m.eco&&m.eco.g;
  if(m.foe&&!(g&&g.state==='fight'))m.foe=null;/* travelling the trails (to water, wherever) is a walk or a trot, never a sprint */if(now-(m._tw||0)<600&&!((m.fleeT||0)>now))return;
  const running=(m.fleeT||0)>now||m.tgt||m.chg||(g&&(g.state==='hunt'||g.state==='flee'||g.state==='fight'))||m.foe;if(!running)return;
  const dx=m.x-ox,dz=m.z-oz,d=Math.hypot(dx,dz);if(d<1e-4)return;const v=d/dt;
  /* cubs and the young can't go flat out */const want=top*(m.cub?.75:1)*(m.grow&&m.grow<1?.85:1);
  /* pack members keep up with the one in front: a straggler gets the same top speed, plus a little to close the gap */const ld=g&&g.mem.find(q=>q.alive&&!q.cub);const gap=ld&&ld!==m?Math.hypot(ld.x-m.x,ld.z-m.z):0;const want2=gap>8?want*1.12:want;
  let k=1;if(v>want2*1.05)k=want2/v;else if(v>.3&&v<want2*.92)k=Math.min(6,want2/v);if(Math.abs(k-1)<.03)return;
  const nx=ox+dx*k,nz=oz+dz*k;try{const c=col(Math.floor(nx),Math.floor(nz));if(c.h<SEA&&!c.ford&&!(typeof iceAt==='function'&&iceAt(nx,nz)))return}catch(e){return}
  m.x=nx;m.z=nz;m.spd=want2;try{const th=typeof terrH==='function'?terrH(m.x,m.z):NaN;if(!isNaN(th)&&Math.abs(th-m.y)<2)m.y=th}catch(e){}}}

/* ======================================================================
   SMARTER FEET — when an animal is running somewhere off the trails (chasing, fleeing, charging), it looks a few metres
   ahead before it commits. If the straight line runs into water, up a cliff or off a drop, it picks the nearest heading
   that's clear (trying either side, wider and wider), and sticks with that side for a moment so it doesn't dither.
   A cornered animal with nowhere clear to go stands its ground rather than running into the lake.
   ====================================================================== */
function clearAhead(m,ux,uz,L){let h0;try{h0=Math.max(SEA,col(Math.floor(m.x),Math.floor(m.z)).h)}catch(e){return false}let prev=h0;
 for(let s=1;s<=L;s+=1){const x=m.x+ux*s,z=m.z+uz*s;let c;try{c=col(Math.floor(x),Math.floor(z))}catch(e){return false}if(c.h<SEA&&!c.ford&&!(typeof iceAt==='function'&&iceAt(x,z)))return false;const h=Math.max(SEA,c.h);if(Math.abs(h-prev)>1.3)return false;prev=h}return true}
{const _em=ecoMove;window.ecoMove=ecoMove=function(m,dt,dp){const r=_em(m,dt,dp);if(!r||m.flyer||m.fish)return r;const now=performance.now();const g=m.eco&&m.eco.g;
  const running=(m.fleeT||0)>now||(g&&(g.state==='hunt'||g.state==='flee'||g.state==='fight'));if(!running||now-(m._tw||0)<600)return r;
  const dx=r[0]-m.x,dz=r[1]-m.z,L=Math.hypot(dx,dz);if(L<1.5)return r;const ux=dx/L,uz=dz/L,look=Math.min(6,L);
  /* committed to a way round: keep to it while it's clear (1.5 s), never flip-flopping between sides */
  if(m._st&&now<m._st.until){const a=m._st.a;const vx=Math.sin(a),vz=Math.cos(a);if(clearAhead(m,vx,vz,look))return[m.x+vx*6,m.z+vz*6,r[2]]}
  if(clearAhead(m,ux,uz,look)&&!(m._st&&now<m._st.until)){m._st=null;return r}
  const base=Math.atan2(ux,uz);let pref=m._st&&now<m._st.until+1500?m._st.side:0;
  if(!pref){/* pick the side with more room */const room=sd=>{let n=0;for(const da of[.5,1,1.5])if(clearAhead(m,Math.sin(base+da*sd),Math.cos(base+da*sd),look))n++;return n};pref=room(1)>=room(-1)?1:-1}
  for(const sd of[pref,-pref])for(const da of[.35,.7,1.05,1.4,1.75,2.1,2.45,2.8]){const a=base+da*sd,vx=Math.sin(a),vz=Math.cos(a);if(clearAhead(m,vx,vz,look)){m._st={a,side:sd,until:now+1500};return[m.x+vx*6,m.z+vz*6,r[2]]}}
  /* nowhere to go */return null}}

/* ======================================================================
   TCAB CABINET — the biggest of each kind you've ever harvested, by size against an average adult (1.00×) and by
   length nose to tail. Beat your best and you're told so; an animal of truly record size (about 1 in 200 grows that big)
   is a world record. Kept on this computer between visits; shown in Settings.
   ====================================================================== */
const TLEN={moose:2.8,deer:1.8,reindeer:1.9,marshdeer:1.9,horse:2.2,hcattle:2.4,cow:2.3,muskox:2.2,goat:1.4,sheep:1.4,guanaco:1.8,vicuna:1.5,boar:1.5,peccary:.95,tapir:2,capybara:1.2,wolf:1.4,grizzly:2.2,brownbear:2.2,blackbear:1.6,polar:2.4,sunbear:1.3,specbear:1.6,fox:.7,arcticfox:.6,andeanfox:.8,manedwolf:1,lynx:1,puma:1.6,jaguar:1.7,ocelot:.9,wolverine:.9,hare:.6,viscacha:.6,coati:.6,anteater:1.8,beaver:1.1,seal:1.6,caiman:2.4,anaconda:5,snake:1.5,pheasant:.8,grouse:.45,ptarmigan:.38,howler:.6,capuchin:.45};
function trophyLen(k,s){const L=TLEN[k];return L?L*(s||1):null}
const TCAB={get(){try{return JSON.parse(localStorage.getItem('eb_trophies')||'{}')}catch(e){return{}}},set(o){try{localStorage.setItem('eb_trophies',JSON.stringify(o))}catch(e){}}};
function trophyToast(title,line,col){let el=document.getElementById('trophytoast');if(!el){el=document.createElement('div');el.id='trophytoast';el.style.cssText='position:fixed;left:50%;top:84px;transform:translateX(-50%);z-index:70;pointer-events:none;text-align:center;font:15px system-ui,sans-serif;color:#fff;transition:opacity .6s,transform .6s';document.body.appendChild(el)}
 el.innerHTML=`<div style="background:linear-gradient(#2a2418,#17130c);border:2px solid ${col};border-radius:10px;padding:10px 22px;box-shadow:0 6px 30px rgba(0,0,0,.6)"><div style="font:20px 'RSQuill8',serif;color:${col}">🏆 ${title}</div><div style="margin-top:3px">${line}</div></div>`;el.style.opacity='1';el.style.transform='translateX(-50%) translateY(0)';clearTimeout(el._t);el._t=setTimeout(()=>{el.style.opacity='0';el.style.transform='translateX(-50%) translateY(-12px)'},5200)}
{const _hc=harvestCarcass;window.harvestCarcass=harvestCarcass=function(c){const r=_hc.apply(this,arguments);try{const A=ANIM[c.k];if(!A||A.aq||c.cub)return r;const s=c.grow||1,L=trophyLen(c.k,s);const T=TCAB.get(),old=T[c.k];const name=A.n;
  if(!old||s>old.s+1e-6){T[c.k]={s,L,t:Date.now(),n:name};TCAB.set(T);const line=`${name} — ${s.toFixed(2)}×${L?' · '+L.toFixed(2)+' m':''}${old?` <span style="color:#aaa">(was ${old.s.toFixed(2)}×)</span>`:''}`;
   if(s>=1.5)trophyToast('New world record!',line,'#ffd24a');else if(s>=1.3)trophyToast('Trophy-class! New personal best',line,'#e0b050');else trophyToast(old?'New personal best':'First '+name.toLowerCase()+' for the cabinet',line,'#c8a060');try{snd('level')}catch(e){}}
  else msg(`${name}: ${s.toFixed(2)}× — your best is ${old.s.toFixed(2)}×.`,'#333')}catch(e){console.error(e)}return r}}
{const _pt=pauseTab;window.pauseTab=pauseTab=function(t){_pt(t);if(t!=='settings')return;const box=document.querySelector('#pausew .pbody');if(!box)return;const T=TCAB.get(),rows=Object.entries(T).sort((a,b)=>b[1].s-a[1].s);
  const h=document.createElement('div');h.innerHTML=`<h3 class="ph">Trophy cabinet</h3>${rows.length?`<table>${rows.map(([k,o])=>`<tr><td>${o.s>=1.5?'🏆 ':o.s>=1.3?'🥇 ':''}${esc(o.n||k)}</td><td><b>${o.s.toFixed(2)}×</b>${o.L?' · '+o.L.toFixed(2)+' m':''}</td><td style="color:#999">${new Date(o.t).toLocaleDateString()}</td></tr>`).join('')}</table><p style="color:#999;font-size:12px">1.00× is an average adult. About 1 in 200 animals grows to 1.5× or more — a world record.</p>`:'<p style="color:#999">Nothing yet. Harvest an animal you\'ve hunted to start your cabinet.</p>'}`;box.appendChild(h)}}

/* ======================================================================
   SIZE MATTERS — an animal's size sets its level, health and how hard it hits: a 1× moose is level 40, a 2× moose
   level 80, a 0.5× one level 20. Big animals are slower on their feet (and hit harder); the really big ones (1.5×+)
   are old — they're named "Old …" and plod. Rivals only fight something near their own size: a much smaller animal
   turns and runs instead.
   ====================================================================== */
const szOf=m=>m.cub?(m.grow||.5):(m.szK||m.grow||1);
function sizeD(m,base){const D=Object.create(base);const sc=()=>szOf(m);
  Object.defineProperties(D,{lvl:{get(){return Math.max(1,Math.round((base.lvl||1)*sc()))},enumerable:true},
   hp:{get(){return Math.max(1,Math.round((base.hp||1)*sc()))},enumerable:true},
   att:{get(){return Math.round((base.att||1)*Math.sqrt(sc()))},enumerable:true},
   str:{get(){return Math.round((base.str||1)*sc())},enumerable:true},
   def:{get(){return Math.round((base.def||1)*Math.sqrt(sc()))},enumerable:true},
   n:{get(){return(!m.cub&&sc()>=1.5?'Old ':'')+base.n},enumerable:true},
   _base:{value:base}});return D}
{const _sm=spawnMob;window.spawnMob=spawnMob=function(k,x,z,area,boss,ck_,id,respawn){const m=_sm.apply(this,arguments);
  if(m&&ANIM[k]&&!boss&&!ANIM[k].legend&&m.d&&!m.d._base){m.d=sizeD(m,m.d);m.hp=m.d.hp}return m}}
/* animals already in the world when this loads */
setTimeout(()=>{try{for(const m of MOBS)if(m.d&&!m.d._base&&ANIM[m.k]&&!ANIM[m.k].legend&&m.szK){const f=m.hp/(m.d.hp||1);m.d=sizeD(m,m.d);m.hp=Math.max(1,Math.round(m.d.hp*Math.min(1,f)))}}catch(e){}},0);
/* group strength for trail meetings: by (size-scaled) level */
window.strength=strength=function(g){let s=0;for(const q of g.mem)if(q.alive&&!q.cub)s+=(q.d&&q.d.lvl||10);return s};
/* bigger = slower. Running: 2× runs at ~78%, walking ~84%; old giants (1.5×+) a further 15% slower at all times.
   Only ever slows a move down (never speeds it up), so it can't push anyone into water or walls. */
{const _mf2=mobFrame;window.mobFrame=mobFrame=function(m,dt){const ox=m.x,oz=m.z;_mf2(m,dt);if(!m.alive||m.flyer||m.fish||m.cub||!ANIM[m.k]||!dt)return;
  const s=m.szK||1;if(s<=1.02)return;const now=performance.now(),g=m.eco&&m.eco.g;
  const running=(m.fleeT||0)>now||m.tgt||m.chg||(g&&(g.state==='hunt'||g.state==='flee'||g.state==='fight'))||m.foe;
  let k=Math.pow(s,running?-.35:-.25);if(s>=1.5)k*=.85;if(k>=.999)return;m.x=ox+(m.x-ox)*k;m.z=oz+(m.z-oz)*k;if(m.spd)m.spd*=k}}
/* fights only between equals: when a fight starts, if one side is much smaller it breaks off and flees */
setInterval(()=>{if(typeof PAUSED!=='undefined'&&PAUSED)return;const now=performance.now();
  for(const g of ECO.groups){if(g.state!=='fight'){g._fchk=0;continue}if(g._fchk)continue;const me=g.mem.find(q=>q.alive&&!q.cub&&q.foe&&q.foe.alive);if(!me)continue;const og=me.foe.eco&&me.foe.eco.g;if(!og)continue;
   g._fchk=1;og._fchk=1;if(predVsPrey(g,og)||predVsPrey(og,g)){const[hg,pg]=predVsPrey(g,og)?[g,og]:[og,g];huntWeakest(hg,pg,now);continue}
   const sa=strength(g),sb=strength(og);const ratio=Math.min(sa,sb)/Math.max(sa,sb,1);if(ratio>=.7)continue;
   const weak=sa<sb?g:og,strong=weak===g?og:g,big=strong.mem.find(q=>q.alive&&!q.cub)||me.foe;
   for(const G of[weak,strong]){G.state='travel';G.wp=null;G.t=0;for(const q of G.mem)q.foe=null}
   weak._danger={x:big.x,z:big.z,until:now+90000};for(const q of weak.mem)if(q.alive){q.fleeT=now+9000+Math.random()*4000;q.panX=big.x;q.panZ=big.z;q.calm=0}
   if(Math.hypot(big.x-P.x,big.z-P.z)<150){const w=weak.mem.find(q=>q.alive&&!q.cub);try{msg(`The ${(w&&w.d.n||'smaller animal').toLowerCase()} is no match for the ${big.d.n.toLowerCase()} and runs off.`,'#a40')}catch(e){}}}},400);

/* ======================================================================
   UNSTUCK & SMART FLEEING
   - Wild land animals ghost through trees (trunks, logs, leaves, stumps, dead logs). Their body for collisions is a
     slim core (radius ≤.4 m, height ≤1.2 m) whatever their size, so a 2× moose can't wedge itself between two oaks
     or hook its antlers in a canopy. Buildings, fences and terrain still block them.
   - Fleeing animals plan an escape instead of running straight away: they look round 16 headings, measure how far
     each one runs clear (no water, no cliff, no wall of terrain) and take the clearest one that still leads away from
     the threat. If none is clear for long, they A*-path round the obstacle to a spot ~30 m away. If they stop
     making progress they re-plan at once.
   ====================================================================== */
const GHOSTB=[];for(let b=10;b<22;b++)GHOSTB.push(b);GHOSTB.push(DEADLOG,STUMP,BARRIER,CACTUS);
const isWildLand=m=>m&&ANIM[m.k]&&!m.flyer&&!m.fish&&!ANIM[m.k].aq&&!m.boss;
{const _me2=moveEnt;window.moveEnt=moveEnt=function(m,dx,dz,r,h,noStep){if(!isWildLand(m))return _me2.apply(this,arguments);
  const was=GHOSTB.map(b=>NATB[b]);for(const b of GHOSTB)NATB[b]=1;try{return _me2.call(this,m,dx,dz,Math.min(r,.4),Math.min(h,1.2),noStep||(typeof canWade==='function'&&canWade(m)))}finally{GHOSTB.forEach((b,i)=>NATB[b]=was[i])}}}
/* the unstick helper no longer treats trunks as walls */
window.freeAt=freeAt=function(m,x,z,h0){let c;try{c=col(Math.floor(x),Math.floor(z))}catch(e){return false}if(c.h<SEA&&!c.ford&&!iceAt(x,z))return false;return Math.abs(Math.max(c.h,SEA)-h0)<=1.6};
function runClear(x,z,ux,uz,L){let prev;try{prev=Math.max(SEA,col(Math.floor(x),Math.floor(z)).h)}catch(e){return 0}let s=1;
  for(;s<=L;s+=1){const px=x+ux*s,pz=z+uz*s;let c;try{c=col(Math.floor(px),Math.floor(pz))}catch(e){break}if(c.h<SEA&&!c.ford&&!(typeof iceAt==='function'&&iceAt(px,pz)))break;const hh=Math.max(SEA,c.h);if(Math.abs(hh-prev)>1.2)break;prev=hh}return s-1}
{const _em9=ecoMove;window.ecoMove=ecoMove=function(m,dt,dp){const r=_em9(m,dt,dp);if(window.FLEE_SIMPLE&&!(r&&isWildLand(m)&&wadeEscape(m)))return r;if(!r||!isWildLand(m)||m.tgt)return r;const now=performance.now();
  if(!((m.fleeT||0)>now)){m._fr=null;return r}if(now-(m._tw||0)<600)return r;
  const fx=m.panX??P.x,fz=m.panZ??P.z;let F=m._fr;
  /* progress check */const pr=m._frp;if(!pr||now-pr.t>1200){if(pr&&F&&Math.hypot(m.x-pr.x,m.z-pr.z)<1.2)F=null;m._frp={x:m.x,z:m.z,t:now}}
  if(F&&(now>F.until||Math.hypot(F.fx-fx,F.fz-fz)>12))F=null;
  if(!F){if((m._frN||0)>now)return r;m._frN=now+250;/* don't let many animals plan in one frame */F=fleeRoute(m,fx,fz);if(!F)return r;F.until=now+5000;F.fx=fx;F.fz=fz;m._fr=F}
  let q=F.pts[F.i];while(q&&Math.hypot(q[0]-m.x,q[1]-m.z)<2.2){F.i++;q=F.pts[F.i]}if(!q){m._fr=null;return r}
  return[q[0],q[1],r[2]]}}


/* ======================================================================
   SMARTER ROUTES — every animal reads the ground round it before it runs.
   A quick flood-fill over a 2 m grid (about 56 m each way) finds every spot it can actually reach on foot (no deep
   water, no step taller than it can climb). Then:
   - FLEEING: it heads for a reachable spot on the far edge of that area (so the land carries on beyond it — no
     peninsulas, no corners between two lakes), as far from the threat as possible, without running past the threat
     if there's any other way. If the only way out is past the threat, it bolts past it. Coastline is avoided.
   - STUCK on anything else (not moving for 2 s while trying to get somewhere): it floods the same way and walks the
     real route to the reachable spot nearest its goal.
   ====================================================================== */
const RG=2,RR=28;/* cells each way: 28×2 m = 56 m */
let RBUD=0,RBT=0;
function routeGrid(m,wade){const N=RR*2+1,ox=Math.round(m.x/RG)*RG-RR*RG,oz=Math.round(m.z/RG)*RG-RR*RG;const H=new Float32Array(N*N),wet=new Uint8Array(N*N);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=ox+i*RG,z=oz+j*RG;let c;try{c=col(Math.floor(x),Math.floor(z))}catch(e){H[j*N+i]=NaN;continue}
   if(c.h<SEA&&!c.ford&&!(typeof iceAt==='function'&&iceAt(x,z))){wet[j*N+i]=1;if(wade&&c.h>=SEA-1.6&&!c.cold){H[j*N+i]=SEA;wet[j*N+i]=2}else H[j*N+i]=NaN}else H[j*N+i]=Math.max(SEA,c.h)}
  return{N,ox,oz,H,wet}}
function routeFlood(Gd,sx,sz,block){const{N,ox,oz,H}=Gd;const si=Math.max(0,Math.min(N-1,Math.round((sx-ox)/RG))),sj=Math.max(0,Math.min(N-1,Math.round((sz-oz)/RG)));
  const from=new Int32Array(N*N).fill(-2),dist=new Float32Array(N*N);const s0=sj*N+si;from[s0]=-1;if(isNaN(H[s0]))H[s0]=H[s0]||SEA;const q=[s0];let qi=0;
  while(qi<q.length){const k=q[qi++],i=k%N,j=(k-i)/N,h=H[k];for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const ni=i+di,nj=j+dj;if(ni<0||nj<0||ni>=N||nj>=N)continue;const n=nj*N+ni;if(from[n]!==-2)continue;const hn=H[n];if(isNaN(hn)||Math.abs(hn-h)>1.3)continue;
    if(di&&dj&&(isNaN(H[j*N+ni])||isNaN(H[nj*N+i])))continue;/* no cutting corners round water */
    if(block&&block(ox+ni*RG,oz+nj*RG))continue;from[n]=k;dist[n]=dist[k]+(di&&dj?1.41:1)*RG;q.push(n)}}
  return{from,dist,s0}}
function routePts(Gd,F,k){const{N,ox,oz}=Gd;const out=[];for(;k>=0&&k!==F.s0;k=F.from[k]){const i=k%N;out.push([ox+i*RG,oz+(k-i)/N*RG])}out.reverse();const simp=[];for(let i=1;i<out.length;i+=2)simp.push(out[i]);if(out.length&&simp[simp.length-1]!==out[out.length-1])simp.push(out[out.length-1]);return simp}
function nearWet(Gd,k){const{N,wet}=Gd;const i=k%N,j=(k-i)/N;let n=0;for(let dj=-2;dj<=2;dj++)for(let di=-2;di<=2;di++){const a=i+di,b=j+dj;if(a>=0&&b>=0&&a<N&&b<N&&wet[b*N+a])n++}return n}
function routeBudget(){const now=performance.now();if(now-RBT>100){RBT=now;RBUD=3}return RBUD-->0}
function fleeRoute(m,fx,fz){if(!routeBudget())return null;const wade=wadeEscape(m);const Gd=routeGrid(m,wade);
  if(wade){/* a wading animal chased by wolves or cats heads for the nearest water deep enough to stand in */const F=routeFlood(Gd,m.x,m.z,null);let best=-1,bs=-1e9;const{N,ox,oz}=Gd;
   for(let k=0;k<N*N;k++){if(F.from[k]===-2||Gd.wet[k]!==2)continue;const i=k%N;const x=ox+i*RG,z=oz+(k-i)/N*RG;let deep=0;try{deep=SEA-col(Math.floor(x),Math.floor(z)).h}catch(e){}if(deep<.5)continue;const sc=-F.dist[k]+deep*6+Math.hypot(x-fx,z-fz)*.3;if(sc>bs){bs=sc;best=k}}
   if(best>=0&&F.dist[best]<45){const pts=routePts(Gd,F,best);if(pts.length)return{pts,i:0,water:1}}}const{N,ox,oz}=Gd;const d0=Math.hypot(m.x-fx,m.z-fz);
  for(const br of[Math.min(7,d0*.7),0]){const F=routeFlood(Gd,m.x,m.z,br>0?(x,z)=>Math.hypot(x-fx,z-fz)<br:null);let best=-1,bs=-1e9;
   for(let k=0;k<N*N;k++){if(F.from[k]===-2||k===F.s0)continue;const i=k%N,j=(k-i)/N;const x=ox+i*RG,z=oz+j*RG;const edge=Math.max(Math.abs(i-RR),Math.abs(j-RR))>=RR-1;
    const sc=Math.hypot(x-fx,z-fz)-.25*F.dist[k]+(edge?25:0)-nearWet(Gd,k)*.6;if(sc>bs){bs=sc;best=k}}
   if(best<0)continue;const k=best,i=k%N,j=(k-i)/N;const edge=Math.max(Math.abs(i-RR),Math.abs(j-RR))>=RR-1;if(!edge&&br>0)continue;/* hemmed in on this side: try going past */
   const pts=routePts(Gd,F,best);if(pts.length)return{pts,i:0}}
  return null}
function goalRoute(m,gx,gz){if(!routeBudget())return null;const Gd=routeGrid(m);const{N,ox,oz}=Gd;const F=routeFlood(Gd,m.x,m.z,null);let best=-1,bs=-1e9;
  for(let k=0;k<N*N;k++){if(F.from[k]===-2||k===F.s0)continue;const i=k%N;const x=ox+i*RG,z=oz+(k-i)/N*RG;const sc=-Math.hypot(x-gx,z-gz)-.15*F.dist[k];if(sc>bs){bs=sc;best=k}}
  if(best<0)return null;const pts=routePts(Gd,F,best);return pts.length?{pts,i:0}:null}
/* stuck while going somewhere (not fleeing): walk the real route */
{const _em10=ecoMove;window.ecoMove=ecoMove=function(m,dt,dp){const r=_em10(m,dt,dp);if(!isWildLand(m)||m.cub)return r;const now=performance.now();
  if((m.fleeT||0)>now)return r;/* fleeing has its own planner */if(now-(m._tw||0)<600){m._gr=null;m._gs=null;return r}/* the trail walker steers its own animals; a second steer fights it */
  const R=m._gr;if(R){if(now>R.until||!r){m._gr=null}else{let q=R.pts[R.i];while(q&&Math.hypot(q[0]-m.x,q[1]-m.z)<1.8){R.i++;q=R.pts[R.i]}if(q)return[q[0],q[1],Math.max(.6,r[2]||1)];m._gr=null}}
  if(!r)return r;const far=Math.hypot(r[0]-m.x,r[1]-m.z)>2.5;const S=m._gs;
  if(!far){m._gs=null;return r}
  if(!S||now-S.t>2000){if(S&&Math.hypot(m.x-S.x,m.z-S.z)<1){m._grN=(now-(m._grT||0)<20000?(m._grN||0):0)+1;m._grT=now;if(m._grN>=2){/* this goal can't be reached: choose another instead of trying it again */const g_=m.eco&&m.eco.g;if(g_){g_.wp=null;g_.tr=null}m._act=null;m._eat=null;m._grN=0;m._gs=null;m._hc=null;return null}/* stuck: look further ahead than the next step */const gx=m.x+(r[0]-m.x)*6,gz=m.z+(r[1]-m.z)*6;const G2=goalRoute(m,gx,gz);if(G2){G2.until=now+8000;m._gr=G2;m._gs=null;return r}}m._gs={x:m.x,z:m.z,t:now}}
  return r}}
/* footprints fade away: ordinary tracks after 4 minutes, your contract animal's after 20 */
setInterval(()=>{if(typeof PRINTS==='undefined')return;const now=Date.now(),sk=typeof SLAY!=='undefined'&&SLAY&&SLAY.k;let n=0;for(let i=0;i<PRINTS.length;i++){const q=PRINTS[i];const age=now-(q[6]||0);if(age<(q[5]===sk?600000:120000))PRINTS[n++]=q}if(n!==PRINTS.length){PRINTS.length=n;try{printsDirty=1}catch(e){}}},5000);
/* /spawn moose 2 — spawn at a given size */
{const _sc=spawnCmd;window.spawnCmd=spawnCmd=function(arg){const mt=/^(.*?)\s+(\d*\.?\d+)x?$/.exec((arg||'').trim());if(!mt||mt[1]==='all')return _sc(arg);
  const s=Math.max(.3,Math.min(3,parseFloat(mt[2])));const k=findAnimal(mt[1]);const before=new Set(ECO.groups);_sc(mt[1]);const g=ECO.groups.find(q=>!before.has(q)&&q.mem.some(m=>m.k===k));
  if(g){for(const m of g.mem)if(!m.cub){m.szK=m.grow=s;if(m.d&&m.d._base)m.hp=m.d.hp}const L=g.mem.find(q=>!q.cub);if(L)msg(`It's a ${s.toFixed(2)}× ${(L.d.n||'').toLowerCase()} — level ${L.d.lvl}.`,'#060')}}}

/* PREDATORS PICK THE WEAKEST — when wolves (or a bear or big cat) square up to a herd, it becomes a real hunt:
   the whole pack goes for one animal — a calf if there is one, otherwise the smallest/most hurt — and the herd runs.
   Then it plays out: the pack may drag it down (a carcass they stay to feed on), the herd animal may break away
   (the pack gives up after a long chase), or it may kick a wolf to death. Bites and kicks scale with size. */
const PREDK=k=>!!(typeof PREY!=='undefined'&&PREY[k])||['canid','cat','bear'].includes(MEET_GROUP(k));
function predVsPrey(a,b){const A=a.mem.find(q=>q.alive&&!q.cub),B=b.mem.find(q=>q.alive&&!q.cub);return!!(A&&B&&PREDK(A.k)&&!PREDK(B.k))}
function pickWeak(m){const g=m.eco&&m.eco.g;if(!g)return m;let best=m,bs=1e9;for(const q of g.mem){if(!q.alive)continue;const sc=(q.cub?0:100)+(q.szK||q.grow||1)*40+q.hp/(q.d&&q.d.hp||1)*20;if(sc<bs){bs=sc;best=q}}return best}
function huntWeakest(hg,pg,now){const any=pg.mem.find(q=>q.alive);if(!any)return;const pr=pickWeak(any);
  for(const G of[hg,pg])for(const q of G.mem)q.foe=null;hg.state='hunt';hg.prey=pr;hg.huntT=0;hg.beh=null;pg.state='flee';pg.hunter=hg;pg.t=0;pg.beh=null;
  for(const q of hg.mem)q.calm=0;for(const q of pg.mem){q.calm=0;if(q.alive)q.fleeT=now+12000;const h=hg.mem.find(z=>z.alive);if(h){q.panX=h.x;q.panZ=h.z}}
  const h=hg.mem.find(q=>q.alive);if(h&&Math.hypot(h.x-P.x,h.z-P.z)<150)try{msg(`The ${hg.mem.filter(q=>q.alive).length>1?plural(ANIM[h.k].n.toLowerCase())+' single':ANIM[h.k].n.toLowerCase()+' singles'} out the ${pr.cub?'young':'smallest'} ${ANIM[pr.k].n.toLowerCase()}!`,'#a40')}catch(e){}}
/* chases end one way or another — tell the player how it went */
setInterval(()=>{for(const g of ECO.groups){const was=g._hs;g._hs=g.state;if(was!=='hunt'||g.state==='hunt')continue;const h=g.mem.find(q=>q.alive);if(!h||Math.hypot(h.x-P.x,h.z-P.z)>150)continue;const nm=ANIM[h.k]&&ANIM[h.k].n.toLowerCase();
  if(g._quiet){g._quiet=0;continue}try{if(g.state==='feed')msg(g.mem.filter(q=>q.alive).length>1?`The ${plural(nm)} have made a kill.`:`The ${nm} has made a kill.`,'#a40');else msg(g.mem.filter(q=>q.alive).length>1?`The ${plural(nm)} give up the chase and head back to the trail.`:`The ${nm} gives up the chase and heads back to the trail.`,'#a40')}catch(e){}}},500);

/* ======================================================================
   INTO THE WATER — a moose, deer, horse or cow chased by wolves or big cats can wade out into a lake or river until
   it's standing chest-deep. Wolves, lynx and pumas won't follow into the cold water: they pace the shore, and after a
   while give up. (Bears and jaguars do swim, so this doesn't save you from them.)
   ====================================================================== */
const WADERS=new Set(['moose','deer','reindeer','marshdeer','elk','horse','hcattle','muskox','tapir','capybara','guanaco']);
const COLDSHY=k=>['wolf','manedwolf','wolverine','fox','arcticfox','andeanfox','lynx','puma','ocelot'].includes(k);
function hunterOf(m){const g=m.eco&&m.eco.g;const H=g&&g.hunter;return H&&H.state==='hunt'&&H.mem&&H.mem.find(q=>q.alive)}
function wadeEscape(m){if(!WADERS.has(m.k)||m.cub)return false;const h=hunterOf(m);return!!(h&&COLDSHY(h.k))}
function inWater(x,z){try{const c=col(Math.floor(x),Math.floor(z));return c.h<SEA&&!c.ford&&!(typeof iceAt==='function'&&iceAt(x,z))}catch(e){return false}}
{const _em11=ecoMove;window.ecoMove=ecoMove=function(m,dt,dp){const r=_em11(m,dt,dp);const g=m.eco&&m.eco.g,now=performance.now();if(!g)return r;
  /* the wader stands in the water while the hunters are about */
  if(inWater(m.x,m.z)&&wadeEscape(m)){const h=hunterOf(m);const dep=(x,z)=>{try{const c=col(Math.floor(x),Math.floor(z));return c.h<SEA&&!c.ford&&!c.cold?SEA-c.h:0}catch(e){return 0}};
   const want=Math.min(1.5,(typeof mobH==='function'?mobH(m):2)*.5),here=dep(m.x,m.z);m.fleeT=0;
   /* wade on out, slowly, until it's chest-deep — then it knows it's safe, and stands */
   if(here<want-.15){let best=null,bs=-1e9;for(let i=0;i<12;i++){const a=i/12*Math.PI*2,px=m.x+Math.sin(a)*2.5,pz=m.z+Math.cos(a)*2.5,d=dep(px,pz);if(d<=here+.05||d>1.6)continue;const sc=d*3+(h?Math.hypot(px-h.x,pz-h.z)*.1:0);if(sc>bs){bs=sc;best=[px,pz]}}if(best)return[best[0],best[1],.35]}
   m.spd=0;if(h){const ty=Math.atan2(-(h.x-m.x),-(h.z-m.z));m.yaw+=(((ty-m.yaw+Math.PI*3)%(Math.PI*2))-Math.PI)*Math.min(1,dt*2)}return[m.x,m.z,0]}
  /* cold-shy hunters stop at the water's edge */
  if(g.state==='hunt'&&COLDSHY(m.k)&&g.prey&&g.prey.alive&&inWater(g.prey.x,g.prey.z)){
   const L=g.mem.find(q=>q.alive)===m;if(L){g._ww=(g._ww||0)+dt;if(g._ww>10+((g.id||1)%7)*2){g.state='travel';g.wp=null;g.huntT=0;g._ww=0;const pg=g.prey.eco&&g.prey.eco.g;if(pg){pg.hunter=null;pg.state='graze';pg.t=25}
     if(Math.hypot(m.x-P.x,m.z-P.z)<150)try{msg(`The ${plural(ANIM[m.k].n.toLowerCase())} won't follow it into the cold water. They give up.`,'#a40')}catch(e){}g.prey=null;return null}}
   const dx=g.prey.x-m.x,dz=g.prey.z-m.z,L2=Math.hypot(dx,dz)||1;let s=0;for(;s<L2;s+=.7)if(inWater(m.x+dx/L2*(s+1.2),m.z+dz/L2*(s+1.2)))break;
   if(s<.7){/* at the edge: pace along it */const a=Math.atan2(dx,dz)+Math.sin(now/900+(m.ph||0))*1.3;const px=m.x+Math.sin(a+Math.PI/2)*2,pz=m.z+Math.cos(a+Math.PI/2)*2;return inWater(px,pz)?[m.x,m.z,0]:[px,pz,.35]}
   return[m.x+dx/L2*s,m.z+dz/L2*s,r?r[2]:1]}
  else if(g._ww)g._ww=0;
  return r}}
/* hunters never step into water they're shy of, whatever else asked them to */
{const _mf3=mobFrame;window.mobFrame=mobFrame=function(m,dt){const ox=m.x,oz=m.z,oy=m.y;_mf3(m,dt);if(!m.alive||!COLDSHY(m.k))return;const g=m.eco&&m.eco.g;if(!(g&&g.state==='hunt'))return;if(inWater(m.x,m.z)&&!inWater(ox,oz)){m.x=ox;m.z=oz;m.y=oy}}}

/* ======================================================================
   WALK, DON'T SPRINT — unless an animal is fleeing, hunting, fighting or charging, its ground speed is held to a
   realistic walk (a trot when it's thirsty and heading for water, or catching up with its group). Wolves amble.
   Game speeds are real speeds × .45 like the sprint table: walk ≈ 5–6 km/h, trot ≈ 9–10 km/h.
   ====================================================================== */
const WALKKMH={wolf:6,manedwolf:6,fox:5,arcticfox:5,andeanfox:5,grizzly:5,brownbear:5,blackbear:5,polar:5.5,sunbear:4,specbear:4.5,moose:6,deer:5.5,reindeer:6,marshdeer:5,horse:6.5,hcattle:4.5,cow:4,muskox:4.5,goat:4.5,sheep:4.5,boar:5,lynx:4.5,puma:5,jaguar:5,ocelot:4.5,wolverine:5.5,hare:4,beaver:2.5,capybara:3.5,tapir:4};
{const _mf4=mobFrame;window.mobFrame=mobFrame=function(m,dt){const ox=m.x,oz=m.z;_mf4(m,dt);if(!m.alive||!dt||m.flyer||m.fish||m.aq||!ANIM[m.k]||m.kvx||m.kvz)return;const now=performance.now(),g=m.eco&&m.eco.g;
  const running=(m.fleeT||0)>now||m.tgt||m.chg||(g&&(g.state==='hunt'||g.state==='flee'||g.state==='fight'))||m.foe;if(running)return;
  const dx=m.x-ox,dz=m.z-oz,d=Math.hypot(dx,dz);if(d<1e-4)return;
  const walk=(WALKKMH[m.k]||5)/3.6*.45*2.2;/* ×2.2: the game's walk reads right at about twice the literal figure */
  const ld=g&&g.mem.find(q=>q.alive&&!q.cub);const gap=ld&&ld!==m?Math.hypot(ld.x-m.x,ld.z-m.z):0;
  const trot=(g&&g.tw&&String(g.tw.mode).startsWith('drink'))||gap>7;const cap=walk*(trot?1.6:1)*(m.cub?1.25:1);
  if(d/dt>cap*1.05){const k=cap*dt/d;m.x=ox+dx*k;m.z=oz+dz*k;m.spd=cap}}}

/* /spawn always works, trail or no trail */{const _sa=spawnAt;window.spawnAt=spawnAt=function(){window.__forceSpawn=1;try{return _sa.apply(this,arguments)}finally{window.__forceSpawn=0}}}
function canWade(m){if(!wadeEscape(m))return false;try{const c=col(Math.floor(m.x),Math.floor(m.z));return c.h>=SEA-1.6&&!c.cold}catch(e){return false}}
function plural(n){return/wolf$/.test(n)?n.replace(/wolf$/,'wolves'):/(s|x)$/.test(n)?n:n+'s'}
/* a wading animal stands down in the water, not on top of it */
{const _mf5=mobFrame;window.mobFrame=mobFrame=function(m,dt){_mf5(m,dt);if(!m.alive||!WADERS.has(m.k)||m.cub)return;if(!inWater(m.x,m.z))return;try{const c=col(Math.floor(m.x),Math.floor(m.z));const want=Math.max(c.h+.05,SEA-(typeof mobH==='function'?mobH(m):1.6)*.5);m.y=want;m.ry=want}catch(e){}}}

/* ======================================================================
   ESCAPE HEATMAP — how good a place is to run to. Red at the water's edge, cliffs and dead ends; orange in between;
   green out in the open with room to keep running. Worked out lazily in 128 m tiles on an 8 m grid as animals need
   them (and quietly around you), and cached.
   Each cell's score mixes two things:
     - how far it is from the nearest water or cliff (0 → 200 m), and
     - how far you could keep running from it: 16 rays out to 150 m, averaged — so a peninsula, a lake corner or a
       box canyon scores low even if it's a long way from the shore, and a narrow pass scores middling.
   Fleeing animals weigh it heavily when picking where to run. Dev view: Shift+H.
   ====================================================================== */
const HEAT={tiles:new Map(),queue:[],show:false};const HT=128,HC=8,HN=HT/HC,HM=20;/* margin cells (160 m) */
function heatTile(tx,tz){const W=HN+HM*2,ox=tx*HT-HM*HC,oz=tz*HT-HM*HC;const h=new Float32Array(W*W),ob=new Uint8Array(W*W);
  for(let j=0;j<W;j++)for(let i=0;i<W;i++){const x=ox+i*HC+4,z=oz+j*HC+4;let c;try{c=col(Math.floor(x),Math.floor(z))}catch(e){ob[j*W+i]=1;continue}
   if(c.h<SEA&&!c.ford&&!(typeof iceAt==='function'&&iceAt(x,z))){ob[j*W+i]=1;h[j*W+i]=SEA}else h[j*W+i]=Math.max(SEA,c.h)}
  for(let j=0;j<W;j++)for(let i=0;i<W;i++){const k=j*W+i;if(ob[k]===1)continue;for(const[di,dj]of[[1,0],[0,1]]){const a=i+di,b=j+dj;if(a>=W||b>=W)continue;const n=b*W+a;if(ob[n]!==1&&Math.abs(h[n]-h[k])>5){ob[k]=2;ob[n]=2}}}
  /* distance to nearest obstacle (chamfer BFS, in cells) */const D=new Float32Array(W*W).fill(1e9);const q=[];for(let k=0;k<W*W;k++)if(ob[k]){D[k]=0;q.push(k)}
  for(let qi=0;qi<q.length;qi++){const k=q[qi],i=k%W,j=(k-i)/W;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const a=i+di,b=j+dj;if(a<0||b<0||a>=W||b>=W)continue;const n=b*W+a,nd=D[k]+(di&&dj?1.41:1);if(nd<D[n]){D[n]=nd;q.push(n)}}}
  const out=new Float32Array(HN*HN);const RS=19;/* 19 cells ≈ 150 m */
  for(let j=0;j<HN;j++)for(let i=0;i<HN;i++){const gi=i+HM,gj=j+HM,k=gj*W+gi;if(ob[k]===1){out[j*HN+i]=0;continue}
   let reach=0;for(let r=0;r<16;r++){const a=r/16*Math.PI*2,sx=Math.sin(a),sz=Math.cos(a);let s=1;for(;s<=RS;s++){const a2=Math.round(gi+sx*s),b2=Math.round(gj+sz*s);if(a2<0||b2<0||a2>=W||b2>=W){s=RS+1;break}if(ob[b2*W+a2])break}reach+=Math.min(RS,s-1)/RS}reach/=16;
   const dd=Math.min(25,D[k])/25;out[j*HN+i]=Math.max(0,Math.min(1,.6*Math.pow(dd,.8)+.4*reach*Math.min(1,dd*4)))}
  return out}
function heatAt(x,z){const tx=Math.floor(x/HT),tz=Math.floor(z/HT),key=tx*100003+tz;const t=HEAT.tiles.get(key);if(!t){if(!HEAT.queue.some(q=>q[2]===key))HEAT.queue.push([tx,tz,key]);return null}
  const i=Math.min(HN-1,Math.max(0,Math.floor((x-tx*HT)/HC))),j=Math.min(HN-1,Math.max(0,Math.floor((z-tz*HT)/HC)));return t[j*HN+i]}
function heatNow(tx,tz){const key=tx*100003+tz;let t=HEAT.tiles.get(key);if(!t){t=heatTile(tx,tz);HEAT.tiles.set(key,t);if(HEAT.tiles.size>400){const k0=HEAT.tiles.keys().next().value;HEAT.tiles.delete(k0)}}return t}
/* work through the queue a tile at a time, and warm the tiles round the player */
setInterval(()=>{if(typeof P==='undefined')return;let n=0;const t0=performance.now();while(HEAT.queue.length&&performance.now()-t0<12){const[tx,tz]=HEAT.queue.shift();heatNow(tx,tz);n++}
  if(!n&&HEAT.show){const ptx=Math.floor(P.x/HT),ptz=Math.floor(P.z/HT);for(let r=0;r<=2&&!n;r++)for(let a=-r;a<=r&&!n;a++)for(let b=-r;b<=r&&!n;b++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;if(!HEAT.tiles.has((ptx+a)*100003+ptz+b)){heatNow(ptx+a,ptz+b);n++}}}},120);
const heatCol=v=>{const r=v<.5?224:Math.round(224-(v-.5)*2*176),g=v<.5?Math.round(48+v*2*112):Math.round(160+(v-.5)*2*32),b=v<.5?32:Math.round(32+(v-.5)*2*32);return`rgb(${r},${g},${b})`};
/* the flee planner leans hard towards green */
{const _fr=fleeRoute;window.fleeRoute=fleeRoute=function(m,fx,fz){const W=wadeEscape(m);if(W)return _fr(m,fx,fz);if(!routeBudget())return null;RBUD++;
  const Gd=routeGrid(m,false);const{N,ox,oz}=Gd;const d0=Math.hypot(m.x-fx,m.z-fz);
  for(const br of[Math.min(7,d0*.7),0]){const F=routeFlood(Gd,m.x,m.z,br>0?(x,z)=>Math.hypot(x-fx,z-fz)<br:null);let best=-1,bs=-1e9;
   for(let k=0;k<N*N;k++){if(F.from[k]===-2||k===F.s0)continue;const i=k%N,j=(k-i)/N;const x=ox+i*RG,z=oz+j*RG;const edge=Math.max(Math.abs(i-RR),Math.abs(j-RR))>=RR-1;const hv=heatAt(x,z);
    /* away from the threat first (never a spot on the threat's side of us); the heatmap only rules out the red: shores, corners, dead ends */
    if(br>0&&(x-m.x)*(fx-m.x)+(z-m.z)*(fz-m.z)>0)continue;
    const sc=Math.hypot(x-fx,z-fz)-.25*F.dist[k]+(edge?25:0)-nearWet(Gd,k)*.6-(hv!=null&&hv<.35?(.35-hv)*90:0);if(sc>bs){bs=sc;best=k}}
   if(best<0)continue;const i=best%N,j=(best-i)/N;const edge=Math.max(Math.abs(i-RR),Math.abs(j-RR))>=RR-1;const hv=heatAt(ox+i*RG,oz+j*RG);if(!edge&&br>0)continue;
   const pts=routePts(Gd,F,best);if(pts.length)return{pts,i:0}}
  return null}}
/* dev view: Shift+H paints the heatmap on the ground round you */
addEventListener('keydown',e=>{const tg=e.target;if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'))return;if((e.key==='H'||e.key==='h')&&e.shiftKey&&!e.repeat){e.stopImmediatePropagation();HEAT.show=!HEAT.show;try{msg(HEAT.show?'Escape heatmap on (Shift+H): red = shore, cliffs and dead ends; green = open ground to run into.':'Escape heatmap off.','#333')}catch(x){}}},true);
(function heatLoop(){requestAnimationFrame(heatLoop);let c=HEAT.cv;if(!HEAT.show){if(c)c.style.display='none';return}if(typeof VP==='undefined'||!VP||typeof devProj!=='function')return;
  if(!c){c=HEAT.cv=document.createElement('canvas');c.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:24';document.body.appendChild(c);HEAT.x=c.getContext('2d')}c.style.display='block';
  const dpr=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;if(c.width!==Math.round(W*dpr)){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr)}const x=HEAT.x;x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);
  const cx=CAM?CAM.x:P.x,cz=CAM?CAM.z:P.z,R=120;x.globalAlpha=.38;
  for(let gz=Math.floor((cz-R)/HC)*HC;gz<cz+R;gz+=HC)for(let gx=Math.floor((cx-R)/HC)*HC;gx<cx+R;gx+=HC){{const dd=Math.hypot(gx+4-cx,gz+4-cz);if(dd>R||dd<5)continue}const v=heatAt(gx+4,gz+4);if(v==null||inWater(gx+4,gz+4))continue;
   const y=(X,Z)=>{const t=typeof terrH==='function'?terrH(X,Z):NaN;return(isNaN(t)?SEA:Math.max(SEA,t))+.25};const PJ=(X,Y,Z)=>{const V=VP;const w=V[3]*X+V[7]*Y+V[11]*Z+V[15];if(w<.3)return null;return[((V[0]*X+V[4]*Y+V[8]*Z+V[12])/w*.5+.5)*W,(.5-(V[1]*X+V[5]*Y+V[9]*Z+V[13])/w*.5)*H,w]};const p1=PJ(gx+.4,y(gx,gz),gz+.4),p2=PJ(gx+HC-.4,y(gx+HC,gz),gz+.4),p3=PJ(gx+HC-.4,y(gx+HC,gz+HC),gz+HC-.4),p4=PJ(gx+.4,y(gx,gz+HC),gz+HC-.4);
   if(!p1||!p2||!p3||!p4)continue;const mx=Math.max(p1[0],p2[0],p3[0],p4[0])-Math.min(p1[0],p2[0],p3[0],p4[0]),my=Math.max(p1[1],p2[1],p3[1],p4[1])-Math.min(p1[1],p2[1],p3[1],p4[1]);if(mx>W*1.5||my>H*1.5)continue;x.fillStyle=heatCol(v);x.beginPath();x.moveTo(p1[0],p1[1]);x.lineTo(p2[0],p2[1]);x.lineTo(p3[0],p3[1]);x.lineTo(p4[0],p4[1]);x.closePath();x.fill()}
  x.globalAlpha=1})();

/* ======================================================================
   LEGS — real gaits for every four-legged animal, with knees.
   - Walk: a four-beat walk (left hind, left fore, right hind, right fore, a quarter-cycle apart), small swings.
   - Trot: diagonal pairs together.  - Gallop: a rotary gallop (hinds close together, then fores), big reach.
   - Each leg bends at the knee/hock as it swings forward, so the hoof lifts and folds back instead of the whole leg
     swinging like a stiff pendulum; it straightens to take the weight.
   - Stride cadence slows with size, so a big moose takes long, slow strides and a hare patters.
   The models call legR() at the hip; boxes drawn below the knee line are split and rotated about the knee.
   ====================================================================== */
let LEGK=null;
function legR(m,sx,sz,d,K,hip){const sp=m.spd||0;if(sp<.05||m.lie){return}
  const sizeK=(typeof mobSize==='function'?mobSize(m):1)||1,ms=(typeof MSPD!=='undefined'&&MSPD[m.k])||3.3;
  const gait=sp>ms*1.15?'gallop':sp>ms*.7?'trot':'walk';const front=sz<0,left=sx<0;
  const off=gait==='walk'?(left?(front?.25:0):(front?.75:.5)):gait==='trot'?((front===left)?0:.5):(front?(left?.55:.45):(left?0:.1));
  const A=(gait==='walk'?.34:gait==='trot'?.44:.6)*Math.min(1.2,K),B=gait==='walk'?.6:gait==='trot'?.8:1.05;
  const ph=(m.ph||0)/(Math.PI*2)*Math.pow(sizeK,-.3)*(gait==='walk'?.85:1)+off;const w=ph*Math.PI*2;
  X.r(0,A*Math.sin(w));const fwd=Math.cos(w);/* swinging forward → flex */
  const bend=-B*Math.max(0,fwd)*Math.max(0,fwd)-(gait==='gallop'?.15:.05);
  LEGK={d:XS.length,y:-Math.abs(hip)*.52,b:front?bend:bend*.9}}
{const _pop=X.pop;X.pop=function(){_pop.call(X);if(LEGK&&XS.length<LEGK.d)LEGK=null}}
{const _box=box;window.box=box=function(x0,y0,z0,x1,y1,z1,col,emit){const L=LEGK;if(!L)return _box.apply(this,arguments);
  const lo=Math.min(y0,y1),hi=Math.max(y0,y1),ky=L.y;
  const bent=(a,b)=>{X.push();X.t(0,ky,0);X.r(0,L.b);X.t(0,-ky,0);_box(x0,a,z0,x1,b,z1,col,emit);XS.length&&(XF=XS.pop())};
  if(hi<=ky+.01)return bent(lo,hi);if(lo>=ky-.01)return _box.apply(this,arguments);
  _box(x0,ky,z0,x1,hi,z1,col,emit);bent(lo,ky)}}

/* ======================================================================
   GIVING UP, PROPERLY — a chase that isn't going to end in a kill now winds down the way it does in life: the hunter
   tires and slows (over ~6 s, down to about half pace), the gap opens, then it pulls up and stands for a few seconds,
   blowing, watching the prey go — and only then turns back to the trail. The prey keeps running until it's well clear.
   When it tires is different every chase (15–30 s in; bears and big cats sooner, wolves later).
   ====================================================================== */
const TIREK=k=>['grizzly','brownbear','blackbear','polar','sunbear','specbear'].includes(k)?.75:['puma','jaguar','lynx','ocelot'].includes(k)?.6:1;
{const _em12=ecoMove;window.ecoMove=ecoMove=function(m,dt,dp){const g=m.eco&&m.eco.g,now=performance.now();
  if(!g||g.state!=='hunt'){if(g){g._tire=null;g._tireAt=null}return _em12(m,dt,dp)}
  const L=g.mem.find(q=>q.alive);if(g._tireAt==null)g._tireAt=(15+Math.random()*15)*TIREK(L?L.k:m.k);
  g.huntT=Math.min(g.huntT||0,29);/* the old instant give-up never fires; this handles it */
  const pr=g.prey;if(!pr||!pr.alive)return _em12(m,dt,dp);
  if(m===L&&!g._tire){g._ht=(g._ht||0)+dt;if(g._ht>g._tireAt)g._tire={t0:now,stop:0}}
  const T=g._tire;if(!T)return _em12(m,dt,dp);
  const gap=Math.hypot(pr.x-m.x,pr.z-m.z);
  if(!T.stop&&(now-T.t0>6500||gap>26)&&m===L){T.stop=now;T.until=now+2500+Math.random()*2500}
  if(T.stop){/* standing, watching it go */m.yaw+=(((Math.atan2(-(pr.x-m.x),-(pr.z-m.z))-m.yaw+Math.PI*3)%(Math.PI*2))-Math.PI)*Math.min(1,dt*3);
   if(now>T.until&&m===L){g.state='travel';g.wp=null;g._ht=0;g._tire=null;g._tireAt=null;const pg=pr.eco&&pr.eco.g;if(pg){pg.hunter=null}for(const q of g.mem)q.calm=0;
    if(Math.hypot(m.x-P.x,m.z-P.z)<150)try{msg(`The ${g.mem.filter(q=>q.alive).length>1?plural(ANIM[m.k].n.toLowerCase())+' give':ANIM[m.k].n.toLowerCase()+' gives'} up the chase and heads back to the trail.`,'#a40')}catch(e){}g.prey=null;g._quiet=1;return null}
   return[m.x,m.z,0]}
  return _em12(m,dt,dp)}}
/* tiring hunters slow down: full pace → about half over the tiring spell */
{const _mf7=mobFrame;window.mobFrame=mobFrame=function(m,dt){const ox=m.x,oz=m.z;_mf7(m,dt);const g=m.eco&&m.eco.g;if(!g||g.state!=='hunt'||!g._tire||g._tire.stop)return;
  const p=Math.min(1,(performance.now()-g._tire.t0)/6000),k=1-.5*p;m.x=ox+(m.x-ox)*k;m.z=oz+(m.z-oz)*k;if(m.spd)m.spd*=k}}

/* ======================================================================
   WEATHER BY PLACE — a 1–10 weather level that's worked out for wherever you are:
     1 clear · 2 fair · 3 cloudy · 4 rain (snow when cold) · 5–10 storm 1–6 (blizzards when cold)
   level = local weather (drifts slowly, different from area to area, 1–5)
         + how harsh the region is (Far North +3, Northern Wilds +2, Northern Marches +1)
         + night (up to +2 after dark, a bit more in the cold north)
         + height (up to +3 on high mountains)
         + passing fronts (now and then, +1 to +4)
         − a calm spell (about 1 day in 8 a place gets a clear window, −4)
   So Three Fingers Lookout is nearly always snowing or storming, with the odd clear morning; the snowy north snows
   some days and nearly every night; the Heartlands are mostly fair. It never jumps: it moves about one level every
   half minute towards where it's heading, so storms build and clear. Temperature, wind, fog, visibility, fires and
   shelters all follow it through the existing weather code.
   ====================================================================== */
const WXN=(()=>{const h=(a,b,c)=>{const s=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return s-Math.floor(s)};const sm=t=>t*t*(3-2*t);
  return(x,y,t)=>{const xi=Math.floor(x),yi=Math.floor(y),ti=Math.floor(t),xf=sm(x-xi),yf=sm(y-yi),tf=sm(t-ti);let v=0;
   for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++)v+=h(xi+a,yi+b,ti+c)*(a?xf:1-xf)*(b?yf:1-yf)*(c?tf:1-tf);return v}})();
const ZHARSH={1:3,2:1.5,3:.5,4:0,5:0,6:.3,7:.3};
function wxLevel(x,z,y){const gt=(Date.now()-TIME0)/1000/(DAYSEC/24);/* game hours */
  const n=WXN(x/1100,z/1100,gt/5),f=WXN(x/2600+50,z/2600,gt/3),calm=WXN(x/1600+90,z/1600,gt/9);
  let L=1+3.4*Math.pow(n,1.6);
  let zid=4;try{zid=zoneOf(Math.floor(x),Math.floor(z)).id}catch(e){}L+=ZHARSH[zid]||0;
  const night=typeof DAY!=='undefined'?Math.max(0,Math.min(1,(1-DAY)/.86)):0;L+=night*(zid<=2?2:1.2);
  let h=y;if(!isFinite(h)){try{h=col(Math.floor(x),Math.floor(z)).h}catch(e){h=SEA}}L+=Math.max(0,Math.min(3,(h-SEA-50)/40));
  L+=Math.max(0,f-.76)*15;/* fronts */
  if(calm<.31)L-=6.5*Math.min(1,(.31-calm)/.07);/* calm spells */
  return Math.max(1,Math.min(10,L))}
function wxCondFor(L){const hr=typeof hourNow==='function'?hourNow():12;if(L<2.5)return{c:'clear',lv:0};if(L<3.5)return{c:(hr>4&&hr<9&&L>3)?'fog':'cloudy',lv:0};if(L<4.5)return{c:'rain',lv:0};return{c:'storm',lv:Math.max(1,Math.min(6,Math.floor(L-3.5)))}}
{const _wa=wAdvance;window.wAdvance=wAdvance=function(){_wa();if(typeof P==='undefined')return;const tgt=wxLevel(P.x,P.z,P.y);
  if(!isFinite(WX.Lf)||Math.hypot(P.x-(WX.Lx||0),P.z-(WX.Lz||0))>300)WX.Lf=tgt;else{const st=.025;WX.Lf+=Math.max(-st,Math.min(st,tgt-WX.Lf))}WX.Lx=P.x;WX.Lz=P.z;
  const L=WX.Lf;WX.L10=Math.round(L);const C=wxCondFor(L),N=wxCondFor(Math.min(10,Math.max(1,L+(tgt-L)*2)));
  const d0=WX.per[0]&&WX.per[0].dir||0;WX.per[0]={c:C.c,lv:C.lv,dir:d0};WX.per[1]={c:N.c,lv:N.lv,dir:d0};WX.k=.5}}
/* /weather — what it's doing here and why */
{const _rc=runCommand;window.runCommand=runCommand=function(t){if((t||'').trim().toLowerCase()==='/weather'){const L=WX.Lf||wxLevel(P.x,P.z,P.y);try{msg(`Weather here: level ${Math.round(L)}/10 (${WX.cond}${WX.lv?' '+WX.lv:''}), heading for ${Math.round(wxLevel(P.x,P.z,P.y))}. ${Math.round(WX.temp)}°C, feels like ${Math.round(WX.feel)}°C.`,'#333')}catch(e){}return}return _rc.apply(this,arguments)}}

/* ======================================================================
   WALK THROUGH TREES WHEN STUCK — animals still step round trunks normally, but the moment one stalls (trying to
   move, getting nowhere for about a third of a second with a trunk close by) it goes "ghost" for 4 seconds: every
   trunk push, slide and side-kick is switched off for it and it simply walks through the tree. If it's still not
   moving after that, the ghosting is extended. Cubs following their mother and animals on the trails get the same.
   ====================================================================== */
{const _tn=trunksNear;window.trunksNear=trunksNear=function(x,z){if(window.__noTrunk)return[];return _tn(x,z)}}
{const _mf8=mobFrame;window.mobFrame=mobFrame=function(m,dt){if(!m.alive||m.aq||!ANIM[m.k]||m.flyer||m.fish)return _mf8(m,dt);const now=performance.now(),ox=m.x,oz=m.z;
  const ghost=(m._ghost||0)>now;if(ghost){m.stall=0;m.kvx=m.kvx&&Math.abs(m.kvx)>3?0:m.kvx;m.kvz=m.kvz&&Math.abs(m.kvz)>3?0:m.kvz}
  window.__noTrunk=ghost;try{_mf8(m,dt)}finally{window.__noTrunk=false}
  if(!dt)return;const want=(m.spd||0)*dt,moved=Math.hypot(m.x-ox,m.z-oz);
  if(want>.01&&moved<want*.3){m._gst=(m._gst||0)+dt;if(m._gst>.15){m._gst=0;let near=false;try{near=_tnear(m)}catch(e){}if(near||ghost)m._ghost=now+4000}}else m._gst=Math.max(0,(m._gst||0)-dt)}}
function _tnear(m){const r=(typeof mobSize==='function'?mobSize(m):1)*.5+1.2;window.__noTrunk=false;for(const t of trunksNear(m.x,m.z))if(Math.hypot(t.x-m.x,t.z-m.z)<t.r+r)return true;return false}
/* TWO TREES TOO CLOSE — the moment an animal touches two trunks at once (a gap too narrow for its body), it doesn't
   wait to stall: both trunks stop pushing it (no more being bounced between them) and it turns away, picking the
   side nearer where it was heading, and walks that way for a second and a half before carrying on. */
{const _mf9=mobFrame;window.mobFrame=mobFrame=function(m,dt){if(!m.alive||m.aq||!ANIM[m.k]||m.flyer||m.fish||!dt)return _mf9(m,dt);const now=performance.now();
  if((m._ghost||0)<now&&(m.spd||0)>.2&&!(m._det&&now<m._det.until)){const r=(typeof mobSize==='function'?mobSize(m):1)*.35+.25;let hit=[];
   try{for(const t of trunksNear(m.x,m.z))if(Math.hypot(t.x-m.x,t.z-m.z)<t.r+r+.35)hit.push(t)}catch(e){}
   if(hit.length>=2){const mx=(hit[0].x+hit[1].x)/2,mz=(hit[0].z+hit[1].z)/2,away=Math.atan2(m.x-mx,m.z-mz),head=Math.atan2(-Math.sin(m.yaw),-Math.cos(m.yaw));
    const opts=[away+1.1,away-1.1];const dA=a=>Math.abs(((a-head+Math.PI*3)%(Math.PI*2))-Math.PI);const a=dA(opts[0])<dA(opts[1])?opts[0]:opts[1];
    m._det={a,until:now+1500};m._ghost=now+1500;m.kvx=m.kvz=0;m.stall=0}}
  return _mf9(m,dt)}}

/* ======================================================================
   FLEE BY INSTINCT, WITH A GLANCE AHEAD — a fleeing animal runs straight away from whatever scared it (the arrow, the
   wolf, you), like it always did. It only bends that line when it can see trouble: before committing it glances
   ~25 m down its path; if that runs into water, a cliff or a red (dead-end) patch, it veers by the smallest angle that
   clears it — 20°, 40°, … up to 100° — and keeps veering to the same side for a few seconds so it doesn't zig-zag.
   Only if it's properly boxed in does the route planner take over.
   ====================================================================== */
{const _em13=ecoMove;window.ecoMove=ecoMove=function(m,dt,dp){const r=_em13(m,dt,dp);if(window.FLEE_SIMPLE)return r;if(!r||!isWildLand(m)||m.tgt||m.cub)return r;const now=performance.now();
  if(!((m.fleeT||0)>now))return r;if(wadeEscape(m)||inWater(m.x,m.z))return r;if(now-(m._tw||0)<600)return r;
  const fx=m.panX??P.x,fz=m.panZ??P.z,a0=Math.atan2(m.x-fx,m.z-fz);
  if(m._fs&&now<m._fs.until&&Math.abs(((m._fs.a0-a0+Math.PI*3)%(Math.PI*2))-Math.PI)<.5){const a=m._fs.a;if(runClear(m.x,m.z,Math.sin(a),Math.cos(a),14)>=12)return[m.x+Math.sin(a)*9,m.z+Math.cos(a)*9,r[2]||1.6]}
  const side=m._fs?m._fs.side:(Math.random()<.5?1:-1);const order=[0];for(const d of[20,40,60,80,100])order.push(d*side,-d*side);
  for(const deg of order){const a=a0+deg*Math.PI/180,sx=Math.sin(a),sz=Math.cos(a);const run=runClear(m.x,m.z,sx,sz,25);if(run<18)continue;const hv=heatAt(m.x+sx*18,m.z+sz*18);if(hv!=null&&hv<.25&&deg!==0&&Math.abs(deg)<100)continue;if(hv!=null&&hv<.25&&deg===0)continue;
   if(deg!==0)m._fs={a,a0,side:deg>0?1:-1,until:now+3500};else m._fs=null;m._fr=null;return[m.x+sx*9,m.z+sz*9,r[2]||1.6]}
  return r/* boxed in: the planner's route */}}

/* WATER THAT'S RIGHT THERE — the trail walker picks the drinking spot that's nearest *along the trails*, which can be
   all the way round a lake when there's a perfectly good spot 40 m away across open ground. Now, if a spot within
   ~55 m can be walked to directly (checked on the walkable-ground map, so no swimming), and that's clearly shorter
   than the trail route, the animal walks straight there. */
{const _dr=drinkRoute;window.drinkRoute=drinkRoute=function(x,z,R){const r=trimBehind(_dr.apply(this,arguments),x,z);
  let near=[];try{near=drinkSpots().filter(s=>Math.hypot(s.x-x,s.z-z)<55).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z)).slice(0,4)}catch(e){}if(!near.length)return r;
  let tl=Infinity;if(r&&r.path&&r.path.length){tl=Math.hypot(r.path[0][0]-x,r.path[0][1]-z);for(let i=1;i<r.path.length;i++)tl+=Math.hypot(r.path[i][0]-r.path[i-1][0],r.path[i][1]-r.path[i-1][1]);if(r.s)tl+=Math.hypot(r.s.x-r.path[r.path.length-1][0],r.s.z-r.path[r.path.length-1][1])}
  const Gd=routeGrid({x,z},false),F=routeFlood(Gd,x,z,null),{N,ox,oz}=Gd;
  for(const s of near){let bk=-1,bd=1e9;const ci=Math.round((s.x-ox)/RG),cj=Math.round((s.z-oz)/RG);for(let dj=-2;dj<=2;dj++)for(let di=-2;di<=2;di++){const i=ci+di,j=cj+dj;if(i<0||j<0||i>=N||j>=N)continue;const k=j*N+i;if(F.from[k]===-2)continue;const d=Math.hypot(ox+i*RG-s.x,oz+j*RG-s.z);if(d<bd){bd=d;bk=k}}
   if(bk<0||bd>4)continue;const L=F.dist[bk]+bd;if(L*1.4+25<tl){const pts=routePts(Gd,F,bk);return{...(r||{}),path:pts.length?pts:[[x,z]],s}}}
  return r}}

/* STEADY ON THE STEPPING STONES — on an animal crossing the stones are solid blocks for you, but animals ignore those
   blocks (so they don't snag on tree remains), which left them dropping onto the riverbed and popping back up stone
   by stone. Now an animal on a crossing simply walks level along the tops of the stones. */
function onFord(x,z){try{if(typeof CARVE==='undefined')return false;const k=Math.floor(x)*65536+Math.floor(z);return(CARVE.fordC&&CARVE.fordC.has(k))||(CARVE.ford&&CARVE.ford.has(k))}catch(e){return false}}
{const _mf10=mobFrame;window.mobFrame=mobFrame=function(m,dt){_mf10(m,dt);if(!m.alive||m.flyer||m.fish||m.aq||!ANIM[m.k])return;if(!onFord(m.x,m.z))return;if(typeof iceAt==="function"&&iceAt(m.x,m.z))return;
  const y=SEA+.33;m.y=y;m.ry=y;m.vy=0;m.ground=1}}

/* ======================================================================
   NO DITHERING — the last word on where an animal heads. Once it sets off in a direction it commits to it: a new
   target that would swing it round by more than ~100° is ignored for 2.5 s (1 s when fleeing or hunting, where a
   real change of plan matters), and it keeps going where it was going. Small course changes pass straight through.
   Close-quarters moves (fighting, biting, the last steps to a drinking slot, wading, deliberate side-steps round
   trees, the stand-off) are left alone.
   ====================================================================== */
{const _em14=ecoMove;window.ecoMove=ecoMove=function(m,dt,dp){const r=_em14(m,dt,dp);if(!r||!isWildLand(m))return r;const now=performance.now(),g=m.eco&&m.eco.g;
  const dx=r[0]-m.x,dz=r[1]-m.z,d=Math.hypot(dx,dz);if(d<1.5||(r[2]===0))return r;
  if((m._det&&now<m._det.until)||m.foe||m.tgt||inWater(m.x,m.z))return(m._hc=null,r);
  const mode=g&&g.tw&&now-(m._tw||0)<600?g.tw.mode:'';if(mode==='standoff'||mode==='drinkAt')return(m._hc=null,r);
  if(g&&g.state==='hunt'&&g.prey&&Math.hypot(g.prey.x-m.x,g.prey.z-m.z)<6)return(m._hc=null,r);
  if((m.fleeT||0)>now)return(m._hc=null,r);const a=Math.atan2(dx,dz),H=m._hc;const urgent=(m.fleeT||0)>now||(g&&(g.state==='hunt'||g.state==='flee'));
  if(H){const diff=Math.abs(((a-H.a+Math.PI*3)%(Math.PI*2))-Math.PI);
   if(diff>1.75&&now-H.t<(urgent?1000:2500)&&Math.hypot(H.tx-m.x,H.tz-m.z)>2)return[H.tx,H.tz,r[2]];
   if(diff>.6){m._hc={a,t:now,tx:r[0],tz:r[1]}}else{H.a=a;H.tx=r[0];H.tz=r[1]}}
  else m._hc={a,t:now,tx:r[0],tz:r[1]};
  return r}}

/* a route that starts by doubling back: drop the points behind the animal (it cuts across to the first one ahead) */
function trimBehind(r,x,z){if(!r||!r.path)return r;const P_=r.path;let k=0;while(k+1<P_.length&&Math.hypot(P_[k+1][0]-x,P_[k+1][1]-z)<=Math.hypot(P_[k+1][0]-P_[k][0],P_[k+1][1]-P_[k][1])+1)k++;if(k)r.path=P_.slice(k);return r}

/* fleeing is back to the original: straight away from the threat, steered round water and cliffs by the look-ahead (the route planner and heatmap steering are switched off). */
window.FLEE_SIMPLE=true;

/* KEEP AN EYE ON THE DANGER — a fleeing animal keeps checking where the threat is and runs from where it is NOW, not
   where it was when it bolted: if you chase it or cut across in front, it swerves away from you; a hunted animal
   runs from the nearest of its hunters. Getting close again also keeps it running for longer. */
{const _em15=ecoMove;window.ecoMove=ecoMove=function(m,dt,dp){const now=performance.now();
  if((m.fleeT||0)>now&&m.alive&&!m.tgt&&!m.cub){const g=m.eco&&m.eco.g;let th=null,d=1e9;
   const hm=g&&g.hunter&&g.hunter.mem;if(hm)for(const q of hm){if(!q.alive)continue;const dd=Math.hypot(q.x-m.x,q.z-m.z);if(dd<d){d=dd;th=q}}
   if(!P.dead&&!P.invis){const dpl=Math.hypot(P.x-m.x,P.z-m.z);if(dpl<Math.min(d,45)){d=dpl;th=P}}
   if(th){m.panX=th.x;m.panZ=th.z;if(d<25)m.fleeT=Math.max(m.fleeT,now+5000)}}
  /* a chase: while you keep coming after it (within ~50 m and closing, or just close), it keeps running — even if it had started to settle */
  if(m.alive&&!m.cub&&!m.tgt&&!P.dead&&!P.invis&&isWildLand(m)&&!(m.eco&&m.eco.g&&m.eco.g.state==='hunt')){const dpl=Math.hypot(P.x-m.x,P.z-m.z),sp=Math.hypot(P.vx||0,P.vz||0),appr=sp>.05&&((m.x-P.x)*(P.vx||0)+(m.z-P.z)*(P.vz||0))>0;
   if(((m.fleeT||0)>now-8000||m._chased)&&(dpl<18||dpl<50&&appr)){m._chased=now;m.fleeT=Math.max(m.fleeT||0,now+4000);m.panX=P.x;m.panZ=P.z}else if(m._chased&&now-m._chased>8000)m._chased=0}
  return _em15(m,dt,dp)}}

/* Settings: smooth edges (anti-aliasing) on/off — on by default; needs a reload because the browser fixes it when the game starts */
{const _pt=pauseTab;window.pauseTab=pauseTab=function(t){_pt(t);if(t!=='settings')return;try{const host=document.querySelector('#pausew .pbody')||document.querySelector('.pbody')||document.querySelector('#pause .body')||document.querySelector('#pause');if(!host||host.querySelector('#aaRow'))return;
  const on=(()=>{try{return localStorage.getItem('eb_aa')!=='0'}catch(e){return true}})();const d=document.createElement('div');d.id='aaRow';d.style.cssText='margin:10px 0;display:flex;gap:10px;align-items:center;cursor:pointer';
  d.innerHTML=`<input type="checkbox" ${on?'checked':''} style="width:18px;height:18px;cursor:pointer"><span>Smooth edges (anti-aliasing) — stops trees and snow shimmering; slightly slower. <i style="opacity:.7">Applies after reloading the page.</i></span>`;
  const cb=d.querySelector('input');d.onclick=e=>{if(e.target!==cb)cb.checked=!cb.checked;try{localStorage.setItem('eb_aa',cb.checked?'1':'0')}catch(x){}try{msg('Smooth edges '+(cb.checked?'on':'off')+' — reload the page to apply.','#333')}catch(x){}};
  const tc=host.querySelector('h3.ph');if(tc)host.insertBefore(d,tc);else host.appendChild(d)}catch(e){}}}

/* FLAT COLOURS (test look): turns off the fine speckle the colour shader adds to every surface — ground, snow, trees,
   rocks, animals — leaving plain flat-shaded colours. /flat flips it instantly; Settings has the same switch. */
/* flat is now the default look; '0' in storage means the player switched the texture back on */window.FLATK=(()=>{try{return localStorage.getItem('eb_flat')==='0'?1:0}catch(e){return 0}})();
/* block textures (snow blocks, leaves, logs, stone, planks…) get the same treatment: every 16-px tile of the texture sheet is
   filled with its own average colour (cut-out shapes such as leaves keep their outline) */
const FLATATL=(()=>{try{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.drawImage(ATL,0,0);const d=x.getImageData(0,0,256,256),D=d.data;
  for(let ty=0;ty<16;ty++)for(let tx=0;tx<16;tx++){let r=0,g=0,b=0,n=0;for(let y=0;y<16;y++)for(let xx=0;xx<16;xx++){const i=((ty*16+y)*256+tx*16+xx)*4;if(D[i+3]<128)continue;r+=D[i];g+=D[i+1];b+=D[i+2];n++}if(!n)continue;r/=n;g/=n;b/=n;
   for(let y=0;y<16;y++)for(let xx=0;xx<16;xx++){const i=((ty*16+y)*256+tx*16+xx)*4;if(D[i+3]<128)continue;D[i]=r;D[i+1]=g;D[i+2]=b}}x.putImageData(d,0,0);return c}catch(e){return null}})();
function applyFlatAtlas(){try{if(!FLATATL||typeof ATEX==='undefined')return;gl.bindTexture(gl.TEXTURE_2D,ATEX);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,FLATK?ATL:FLATATL)}catch(e){}}
applyFlatAtlas();
{const _sc=setCommon;window.setCommon=setCommon=function(p,l){_sc(p,l);if(p&&p.u&&p.u.uTexK)gl.uniform1f(p.u.uTexK,window.FLATK)}}
{const _rc=runCommand;window.runCommand=runCommand=function(t){if((t||'').trim().toLowerCase()==='/flat'){FLATK=FLATK?0:1;applyFlatAtlas();try{localStorage.setItem('eb_flat',FLATK?'0':'1')}catch(e){}try{msg(FLATK?'Textured colours (the speckle is back).':'Flat colours — no speckle texture. Type /flat again to switch back.','#333')}catch(e){}return}return _rc.apply(this,arguments)}}
{const _pt=pauseTab;window.pauseTab=pauseTab=function(t){_pt(t);if(t!=='settings')return;try{const host=document.querySelector('#pausew .pbody');if(!host||host.querySelector('#flatRow'))return;const d=document.createElement('div');d.id='flatRow';d.style.cssText='margin:10px 0;display:flex;gap:10px;align-items:center;cursor:pointer';
  d.innerHTML=`<input type="checkbox" ${FLATK?'':'checked'} style="width:18px;height:18px;cursor:pointer"><span>Flat colours (no speckle texture) — try it with /flat</span>`;const cb=d.querySelector('input');d.onclick=e=>{if(e.target!==cb)cb.checked=!cb.checked;FLATK=cb.checked?0:1;applyFlatAtlas();try{localStorage.setItem('eb_flat',cb.checked?'1':'0')}catch(x){}};
  const ref=host.querySelector('#aaRow')||host.querySelector('h3.ph');if(ref)host.insertBefore(d,ref);else host.appendChild(d)}catch(e){}}}

/* FIRES: hovering the flames themselves now offers "Add logs" (it used to only offer Cook there — Add logs was on the
   fire patch underneath, which the flames usually cover). */
{const _op=opts;window.opts=opts=function(tg){const o=_op(tg);try{if(tg&&tg.type==='block'&&tg.hit&&getB(tg.hit.x,tg.hit.y,tg.hit.z)===FIRE){const r=RESP.find(q=>q.fire&&q.x===tg.hit.x&&q.y===tg.hit.y&&q.z===tg.hit.z);
  if(r&&!o.some(q=>/add log/i.test(q.a))){const left=Math.max(0,Math.ceil(r.t)),lt=left>=60?Math.round(left/60)+' min':left+'s';o.unshift({a:'Add Logs',t:`Fire (${lt} left)`,tc:'#ff9040',fn:()=>{const log=typeof pitLogs==='function'?pitLogs():['logs','mature_logs','hardwood_logs'].find(l=>invCount(l));if(!log)return msg('You need logs to add to the fire.');const cap=fireTicks(log)*3;if(r.t>=cap-20)return msg('The fire is burning as high as it can.');invRemove(log,1);r.t=Math.min(cap,r.t+fireTicks(log));r.t0=Math.max(r.t0||0,r.t);snd('fire');P.swing=performance.now();msg('You add a log to the fire.','#333');dirty()}})}}}catch(e){}return o}}
/* a new shelter is set at the height of the ground under its bedding, so the bed is never buried on a slope */
{const _sb=startBuild;window.startBuild=startBuild=function(g){try{const T=SHELT[g.tier],M=MATS[T.kind]||MATS[0];const mx=g.x+Math.sin(g.dir)*M[0],mz=g.z+Math.cos(g.dir)*M[0];const gy=terrH(mx,mz);if(!isNaN(gy)&&gy>g.y-.05)g.y=gy+.03}catch(e){}return _sb.apply(this,arguments)}}

/* ======================================================================
   CAMPFIRES — drawn live instead of as a flat picture: a ring of stones, three crossed logs charred at the ends, a bed of
   glowing embers that pulses, and five flame tongues (orange outside, yellow inside, a pale tip) that flicker in height,
   lean and sway out of step with each other. Sparks drift up now and then.
   ====================================================================== */
const FC_=h=>{const n=parseInt(h.slice(1),16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]};
const FIREC={log:FC_('#3a2414'),logE:FC_('#1c1410'),stone:FC_('#6f6a64'),stone2:FC_('#5a5650'),emb:FC_('#ff5a14'),emb2:FC_('#c8300c'),o:FC_('#ff7418'),y:FC_('#ffc93a'),t:FC_('#fff0a8')};
let FIRE_LAST=0;
{const _de=drawEntities;window.drawEntities=drawEntities=function(){const r=_de.apply(this,arguments);try{if(typeof CAM==='undefined')return r;const now=performance.now(),t=now/1000,dt=Math.min(.1,(now-(FIRE_LAST||now))/1000);FIRE_LAST=now;
  const pcx=Math.floor(CAM.x/CH),pcz=Math.floor(CAM.z/CH);
  for(let dz=-4;dz<=4;dz++)for(let dx=-4;dx<=4;dx++){const c=CHUNKS.get(ck(pcx+dx,pcz+dz));if(!c||!c.lights)continue;for(const L of c.lights){if(L[3]!==FIRE)continue;const fx=L[0],fy=L[1]-.5,fz=L[2];const d=Math.hypot(fx-CAM.x,fz-CAM.z);if(d>60)continue;if(getB(Math.floor(fx),Math.floor(fy),Math.floor(fz))!==FIRE)continue;
   const sd=(Math.floor(fx)*73+Math.floor(fz)*37)%100/16;
   X.reset();X.t(fx,fy,fz);
   /* stones */for(let i=0;i<7;i++){const a=i/7*Math.PI*2+sd;X.push();X.t(Math.cos(a)*.46,0,Math.sin(a)*.46);X.r(1,a*1.7);box(-.09,0,-.07,.09,.1+(i%3)*.02,.07,i%2?FIREC.stone:FIREC.stone2);X.pop()}
   /* logs */for(let i=0;i<3;i++){X.push();X.r(1,i*2.094+sd);X.t(0,.06+i*.035,0);box(-.36,-.05,-.055,.36,.05,.055,FIREC.log);box(-.4,-.05,-.055,-.32,.05,.055,FIREC.logE);box(.32,-.05,-.055,.4,.05,.055,FIREC.logE);X.pop()}
   /* embers */{const k=.75+.25*Math.sin(t*3.1+sd)*Math.sin(t*1.7);const e=FIREC.emb.map((v,i)=>v*k+FIREC.emb2[i]*(1-k));box(-.2,.02,-.2,.2,.07,.2,e,1)}
   /* flames */for(let i=0;i<5;i++){const a=i/5*Math.PI*2+sd,rr=i===0?0:.11;const fl=.8+.22*Math.sin(t*8.3+i*2.1+sd)+.1*Math.sin(t*17.3+i*1.3);const h=(i===0?.72:.5)*fl,w=(i===0?.13:.1)*(1.05-.1*fl);
    X.push();X.t(Math.cos(a)*rr,.07,Math.sin(a)*rr);X.r(1,t*.6+i);X.r(0,.13*Math.sin(t*3.3+i*1.9));X.r(2,.1*Math.sin(t*2.7+i));
    box(-w,0,-w,w,h*.5,w,FIREC.o,1);box(-w*.66,h*.35,-w*.66,w*.66,h*.82,w*.66,FIREC.y,1);box(-w*.3,h*.75,-w*.3,w*.3,h,w*.3,FIREC.t,1);X.pop()}
   /* sparks */if(d<30&&typeof part==='function'&&Math.random()<dt*2.5)part(fx+(Math.random()-.5)*.3,fy+.5,fz+(Math.random()-.5)*.3,(Math.random()-.5)*.01,.018+Math.random()*.012,(Math.random()-.5)*.01,Math.random()<.5?'#ffb040':'#ff7020',60+Math.random()*50,.026,1,-.0002)}}}catch(e){}return r}}

/* PERFORMANCE METER (bottom-right, above the version): how hard the computer is working, updated twice a second.
   fps    — pictures drawn per second (60 is smooth)
   CPU    — share of each frame the game spends thinking + preparing the picture (100% = no time to spare)
   memory — how much memory the game is holding (Chrome only)
   Toggle with /perf or the Settings checkbox. */
{let on=true;try{on=localStorage.getItem('eb_perf')!=='0'}catch(e){}window.PERFON=on;
 const el=document.createElement('div');el.id='perfm';el.style.cssText="position:fixed;right:8px;bottom:22px;z-index:30;pointer-events:none;font-family:'RSSmall','RS',monospace;font-size:14px;text-align:right;text-shadow:1px 1px 0 #000;line-height:1.2";document.body.appendChild(el);
 let work=0,frames=0,t0=performance.now();
 const _fr=frame;window.frame=frame=function(now){const a=performance.now();_fr(now);work+=performance.now()-a;frames++};
 const col=(v,g,r)=>v<g?'#9be37a':v<r?'#f0c75a':'#ff6a5a';
 setInterval(()=>{const now=performance.now(),dt=now-t0;el.style.display=PERFON?'':'none';if(!PERFON||!frames){work=0;frames=0;t0=now;return}
  const fps=frames*1000/dt,cpu=Math.min(100,work/dt*100),mem=performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null;
  el.innerHTML=`<span style="color:${col(-fps,-55,-30)}">${Math.round(fps)} fps</span> · <span style="color:${col(cpu,50,85)}">CPU ${Math.round(cpu)}%</span>`+(mem!==null?` · <span style="color:${col(mem,600,1200)}">${mem} MB</span>`:'');
  work=0;frames=0;t0=now},500);
 const _rc=runCommand;window.runCommand=runCommand=function(t){if((t||'').trim().toLowerCase()==='/perf'){PERFON=!PERFON;try{localStorage.setItem('eb_perf',PERFON?'1':'0')}catch(e){}const r=document.querySelector('#perfRow input');if(r)r.checked=PERFON;try{msg(PERFON?'Performance meter on.':'Performance meter off.')}catch(e){}return}return _rc(t)};
 const _pt=pauseTab;window.pauseTab=pauseTab=function(t){_pt(t);if(t!=='settings')return;try{const host=document.querySelector('#pausew .pbody');if(!host||host.querySelector('#perfRow'))return;const d=document.createElement('div');d.id='perfRow';d.style.cssText='margin:10px 0;display:flex;gap:10px;align-items:center;cursor:pointer';
  d.innerHTML=`<input type="checkbox" ${PERFON?'checked':''} style="width:18px;height:18px;cursor:pointer"><span>Show performance meter (fps · CPU · memory) — or /perf</span>`;const cb=d.querySelector('input');d.onclick=e=>{if(e.target!==cb)cb.checked=!cb.checked;PERFON=cb.checked;try{localStorage.setItem('eb_perf',PERFON?'1':'0')}catch(x){}};
  const ref=host.querySelector('#flatRow')||host.querySelector('#aaRow')||host.querySelector('h3.ph');if(ref)host.insertBefore(d,ref);else host.appendChild(d)}catch(e){}}}

/* ===== the low-poly style for the rest of the animals (cats, hares, cattle, highland cattle, goat, sheep, horse) ===== */
{const gzOf=(m,now,per)=>GZ(m,(!(m.spd>.4)&&now-(m.drink||0)<400||!(m.spd>.4)&&Math.sin(now/(per||900)+mobSeed(m))>.55)?1:0);
 const sdOf=m=>mobSeed(m);
 /* cats: lynx, puma, ocelot, jaguar */
 NEWMDL.cat=function(m,now,F,A,k,ls,mv){const C=F(A.c1),L=F(A.c2),Dk=F('#2a1e12'),LX=m.k==='lynx',g=gzOf(m,now),att=now-m.anim<350?-1.6:0;
  quadLegs(m,{h:6.8,fx:1.8,fz:4.6,hx:1.95,hz:4.6,fr:legF(6.8,1.35,.78,.78),hr:legH(6.8,1.5,.82,.8,1.2),sd:600},[C,C,C,C,L],1.2);X.t(0,-1.2,0);
  lpBody([[-7.6,11.6,2.2,2.5],[-6,11.4,2.9,3.2],[-2.6,11.6,2.7,2.9],[1,11.6,2.5,2.6],[4.4,11.9,2.9,2.8],[6.6,12,2.4,2.3],[7.6,12.1,1.2,1.2]],C,[0,12.1,8.1],L);
  if(A.spots)for(let i=0;i<16;i++){const z=-5.6+(i>>1)*1.5+(i%2)*.7,y=11.6+((i*7)%5-2)*.45,s=i%2?1:-1,x=s*2.45;tz(x,y,z+.35,.32,.3, y,z-.35,.32,.26,Dk)}
  X.push();X.t(0,12.8,7.8);X.r(0,LX?.2:.35+Math.sin(now/320+sdOf(m))*(mv?.1:.05));
  if(LX)lpLoft([lpJ([0,0,0],.8,.8,6,620),lpJ([0,-.2,1.6],.75,.75,6,621)],[C],false,[0,-.25,2.3]),tz(0,-.25,2.1,.45,.45,-.25,2.5,.3,.3,Dk);
  else lpLoft([lpJ([0,0,0],.85,.85,6,622),lpJ([0,-1.6,2.8],.72,.72,6,623),lpJ([0,-3.2,5.4],.66,.66,6,624),lpJ([0,-3.6,8.2],.6,.6,6,625),lpJ([0,-2.9,10],.55,.55,6,626)],[C,C,C,A.spots?Dk:C],false,[0,-2.4,10.6]);X.pop();
  X.push();X.t(0,12.6,-7.4+att);headMove(m,now);X.r(0,-.05-g*.9);
  boxHead({w:2.3,h:2.05,len:2.6,y:.3,col:C,bel:L,sn:{w:1.15,h:.8,len:1.05,y:-.45,col:L,jaw:L,taper:.82},nose:F('#4a2a28'),eye:{x:1.08,y:.35,s:.9,col:[.5,.4,.08]},
   ear:s=>{lpEar([s*1.35,2.25,-1.1],.9,.45,[s*1.6,LX?3.9:3.4,-.9],C);lpEar([s*1.38,2.4,-1.32],.45,.12,[s*1.55,LX?3.4:3,-1.1],L);if(LX)lpEar([s*1.6,3.85,-.92],.12,.08,[s*1.7,5,-.85],Dk)},
   extra:()=>{if(LX)for(const s of[-1,1])lpLoft([lpJ([s*2,-.6,-1.6],.5,.75,5,630+s),lpJ([s*2.6,-1.3,-.9],.3,.45,5,632+s)],L,true,[s*3,-1.8,-.4])}});
  X.pop()};
 /* hares and viscachas: a crouched rounded body, long hind feet, long ears */
 NEWMDL.rabbit=function(m,now,F,A,k,ls,mv){const C=F(A.c1),L=F('#f0ece4'),Dk=F('#2a2220'),hop=mv?Math.abs(Math.sin(m.ph*1.3))*2.2:0,VS=m.k==='viscacha';X.t(0,hop,0);
  lpBody([[-3,4.2,1.5,1.7],[-2,4.5,2.1,2.4],[0,5,2.5,2.9],[2,5,2.7,2.9],[3.3,4.4,2.2,2.3],[4,3.8,1.1,1.1]],C,[0,3.6,4.3],L);
  for(const s of[-1,1]){lpLoft([lpJ([s*2,4.8,2.4],.9,2,6,640+s),lpJ([s*2.2,2.4,2.4],.9,1.8,6,642+s),lpJ([s*2.25,.9,2.2],.75,1.3,6,644+s)],C,true,true);/* haunches */
   tz(s*2.15,.45,3.2,.62,.42, .32,.2,.5,.3,C);/* long hind feet under the haunches */ty(s*1.2,3.2,-2,.55,.6, s*1.2,0,-2.3,.45,.52,C)}
  if(VS){X.push();X.t(0,4.2,4);X.r(0,.9);lpLoft([lpJ([0,0,0],.5,.5,5,650),lpJ([0,-.6,3.2],.45,.45,5,651)],[C],false,[0,-.7,3.8]);X.pop()}else tz(0,4.4,4.1,.8,.8,4.5,4.9,.6,.6,L);/* tail */
  X.push();X.t(0,6,-2.9);headMove(m,now);X.r(0,mv?.1:-.05);
  boxHead({w:1.5,h:1.4,len:2.2,col:C,bel:L,sn:{w:.8,h:.6,len:.55,y:-.45,col:L,taper:.85},nose:F('#6a4a4a'),eye:{x:.82,y:.35,s:.62},
   ear:s=>{lpLoft([lpJ([s*.6,1.1,-.6],.45,.25,6,660+s),lpJ([s*.8,VS?2.4:3.4,-.25],.5,.24,6,662+s),lpJ([s*.85,VS?2.9:4.4,-.05],.34,.17,6,664+s)],C,true,[s*.9,VS?3.1:4.8,0]);if(!VS)tz(s*.86,4.6,.1,.2,.25,4.9,-.15,.14,.18,Dk)}});
  X.pop()};
 /* cattle: big and square, patchy coat, pink muzzle */
 const cowM=(m,now,F,o)=>{const W=F(o.c1),W2=F(o.c2||o.c1),Hf=[.08,.07,.06],g=gzOf(m,now,o.per);
  quadLegs(m,{h:8.2,fx:3.4,fz:5.6,hx:3.5,hz:5.8,fr:legF(8.2,2,1.15,1.1),hr:legH(8.2,2.2,1.2,1.1,1.1),sd:o.sd},[W,W,W,o.sock?F(o.sock):W2,Hf],1);
  X.t(0,-1.4,0);{const pt=o.patch?F(o.patch):null,r=Math.floor(sdOf(m)*13);lpBody([[-8.8,15.2,3,3.4],[-6.8,15.4,4.8,5.1],[-2.6,15.6,5,5.1],[1.6,15.4,5,4.9],[5.6,15.6,5,4.9],[8,15.8,3.7,3.7],[9.1,15.8,1.5,1.5]],pt?(sg,i)=>(i>=1&&i<=7&&sg>=1&&sg<=4&&((sg*4+i*3+r)%5<2))?pt:W:W,[0,15.8,9.7],W2)}/* black patches are part of the coat (no flicker) */
  if(o.body)o.body(W,W2);
  X.push();X.t(0,16.4,9.4);X.r(0,.12+Math.sin(now/600+sdOf(m))*.1);tz(0,0,0,.35,.35,-7,.4,.28,.28,W2);tz(0,-7,.4,.55,.7,-8.6,.5,.4,.4,F(o.tuft||'#2a2420'));X.pop();
  X.push();X.t(0,17.4,-9);headMove(m,now);X.r(0,-.3-g*.95);tz(0,-.4,1.4,2.6,3,0,-1.2,2.4,2.7,W);
  boxHead({w:2.5,h:2.4,len:3,y:.2,col:W,bel:W2,sn:{w:1.85,h:1.3,len:1.5,y:-1.1,col:F(o.mz||'#e8b0a8'),taper:.9},nose:F(o.nose||'#c08080'),eye:{x:1.35,y:.55,s:.88},
   ear:s=>{tz(s*3,.9,-1.5,.95,.35, .75,-2,.6,.25,W2)},extra:o.head});X.pop()};
 const _nb=NEWB;window.NEWB=NEWB=function(m,now,F,mv,ls){const K0=(Object.getPrototypeOf(m)||{}).k;
  if(m.k==='cow'&&K0!=='muskox'){cowM(m,now,F,{c1:'#f0ece4',c2:'#d8d2c8',mz:'#e8b0a8',sd:700,patch:'#262626',
    head:()=>{const Hn=F('#e8e0c8');for(const s of[-1,1]){X.push();X.t(s*1.7,2.4,-1.4);X.r(2,s*-.6);ty(0,1.1,0,.25,.25,0,0,0,.35,.35,Hn);X.pop()}tz(0,.6,-2.95,1.1,.9,.6,-3.05,1,.8,F('#262626'))}});return 1}
  return _nb.apply(this,arguments)};
 /* highland cattle: long ginger coat, a fringe over the eyes, wide upswept horns */
 NEWMDL.hcow=function(m,now,F,A,k,ls,mv){cowM(m,now,F,{c1:'#b8622a',c2:'#9a4e1e',mz:'#c88a6a',nose:'#3a2418',sock:'#7a3e18',tuft:'#6a3414',sd:720,per:1100,
   body:(W,W2)=>{for(let i=0;i<9;i++){const z=-8+i*2;for(const s of[-1,1])lpLoft([lpJY([s*4.6,12.6,z],.55,1.3,5,730+i),lpJY([s*5,10.2,z+.2],.45,1.15,5,740+i)],W2,false,[s*5.1,9.6,z+.3])}lpLoft([lpJ([0,20.2,-6],3.6,.9,8,750),lpJ([0,20.8,-1],3.8,1,8,751),lpJ([0,20.4,4],3.4,.8,8,752)],F('#d08040'),true,true)},
   head:()=>{const Hn=F('#e8dcc0'),Hk=F('#3a2a1a');tz(0,1.7,-2.6,2.7,1.2, 1.2,-3.6,2.5,1.05,F('#d08040'));/* fringe over the eyes */
    for(const s of[-1,1]){X.push();X.t(s*2.4,2.2,-1.2);box(s>0?0:-3.4,-.5,-.55,s>0?3.4:0,.5,.55,Hn);X.t(s*3.4,0,0);X.r(2,-s*.9);box(s>0?0:-2.2,-.4,-.45,s>0?2.2:0,.4,.45,Hn);X.t(s*2.1,0,0);box(s>0?0:-.8,-.28,-.32,s>0?.8:0,.28,.32,Hk);X.pop()}}})};
 /* mountain goat: shaggy white, a hump, beard, short black horns */
 NEWMDL.mgoat=function(m,now,F,A,k,ls,mv){const W=F('#f4f1e8'),W2=F('#e0dbce'),Bk=F('#1c1a18'),g=gzOf(m,now);
  quadLegs(m,{h:6.8,fx:2.4,fz:5,hx:2.4,hz:5,fr:legF(6.8,1.6,.95,.85),hr:legH(6.8,1.75,1,.85,1),sd:760},[W,W,W,W2,Bk],1);X.t(0,-2.2,0);
  lpBody([[-8,13.4,2.6,3],[-6.2,13.8,3.9,4.4],[-2.4,13.6,3.8,4],[1.6,13.4,3.6,3.8],[5,13.6,3.6,3.6],[7.2,13.6,2.6,2.6],[8.1,13.6,1.2,1.2]],W,[0,13.6,8.6],W2);
  lpLoft([lpJ([0,17.6,-7],2.4,.8,6,770),lpJ([0,18.4,-4.4],3,1.2,6,771),lpJ([0,17.6,-1.6],2,.6,6,772)],W,true,true);/* shoulder hump */
  for(let i=0;i<7;i++){const z=-6.6+i*2.2;for(const s of[-1,1])lpLoft([lpJY([s*3.3,11.2,z],.5,1.2,5,780+i),lpJY([s*3.6,9.4,z+.2],.4,1.05,5,790+i)],W2,false,[s*3.6,8.9,z+.3])}/* shaggy skirt */
  tz(0,15.4,8.2,.7,.7,15.2,9,.5,.5,W);
  X.push();X.t(0,16,-8.2);headMove(m,now);X.r(0,-.25-g*.9);
  boxHead({w:1.75,h:1.85,len:2.6,y:.2,col:W,bel:W2,sn:{w:1.15,h:1,len:1.6,y:-.75,col:W,taper:.82,drop:.3},nose:Bk,eye:{x:1,y:.35,s:.8},
   ear:s=>lpEar([s*1.45,1.2,-.6],.55,.25,[s*2.5,1.6,-.2],W2),
   extra:()=>{for(const s of[-1,1]){X.push();X.t(s*.8,1.9,-1.6);X.r(0,.55);ty(0,2.4,0,.16,.16,0,0,0,.32,.32,Bk);X.pop()}lpLoft([lpJ([0,-2.2,-3.4],.8,.4,5,800),lpJ([0,-4.2,-3.6],.5,.25,5,801)],W2,true,[0,-4.9,-3.6])}});X.pop()};
 /* sheep: a big woolly body, dark face and legs */
 NEWMDL.sheep=function(m,now,F,A,k,ls,mv){const W=F(A.c1||'#e8e2d4'),W2=F('#d8d2c2'),D=F('#2a2622'),g=gzOf(m,now,700);
  quadLegs(m,{h:6,fx:2.2,fz:4,hx:2.2,hz:4.2,fr:legF(6,.85,.6,.6),hr:legH(6,.95,.62,.6,.8),sd:820},[W,D,D,D,D],1);
  {const B=[[-6.2,10,2.6,2.8],[-4.8,10.2,4.2,4.2],[-1.6,10.4,4.6,4.5],[1.8,10.4,4.6,4.4],[4.8,10.2,4,4],[6.4,10,2.4,2.4]];lpLoft(B.map(([z,y,rx,ry],i)=>{const r=lpRZ([0,y,z],rx,ry,10,-Math.PI/2);r.forEach((q,j)=>{const f=1+(((j*73+i*37+11)%17)/17-.5)*.24;q[0]=(q[0])*f;q[1]=y+(q[1]-y)*f});return r}),W,true,[0,10,7],W2)}/* lumpy wool */
  X.push();X.t(0,11,-6);headMove(m,now);X.r(0,-.2-g*.8);
  boxHead({w:1.4,h:1.6,len:2.6,y:-.2,col:D,sn:{w:1,h:.9,len:.8,y:-.95,col:D,taper:.85},nose:F('#141210'),eye:{x:.8,y:.3,s:.7,col:[.02,.02,.02]},
   ear:s=>tz(s*1.9,.5,-1.1,.7,.28,.4,-1.5,.5,.22,D),extra:()=>lpLoft([lpJ([0,1.6,.6],1.5,.7,6,830),lpJ([0,1.7,-1.2],1.4,.6,6,831)],W,true,true)});X.pop()};
 /* wild horse: long legs, deep barrel, arched neck with a mane, long face, flowing tail */
 NEWMDL.horse=function(m,now,F,A,k,ls,mv){const v=Math.floor(Math.abs(sdOf(m)*7))%3;const C=F(['#6a4228','#3a2a20','#8a6a48'][v]),C2=F(['#4e301c','#241a14','#6a5034'][v]),Mn=F(['#1e1410','#141010','#3a2a1e'][v]),Hf=F('#2a2420'),g=gzOf(m,now,1300);
  quadLegs(m,{h:13,fx:2.3,fz:6.8,hx:2.3,hz:6.8,fr:legF(13,1.7,.9,.95),hr:legH(13,1.9,.95,.95,1.6),sd:850},[C,C,C2,C2,Hf],1.1);
  lpBody([[-9.6,17.6,2.6,3],[-7.6,17.4,3.4,3.8],[-3,17.2,3.4,3.6],[2,17.4,3.3,3.5],[6.4,17.8,3.5,3.6],[8.8,17.8,2.8,2.8],[9.8,17.8,1.3,1.3]],C,[0,17.8,10.3],C2);
  X.push();X.t(0,20,9.6);X.r(0,-.45+Math.sin(now/700+sdOf(m))*.08);lpLoft([lpJ([0,0,0],.6,.7,5,860),lpJ([0,-3,.9],1,.9,5,861),lpJ([0,-7,1.2],.8,.7,5,862)],Mn,true,[0,-8.6,1.2]);X.pop();
  X.push();X.t(0,19,-9);headMove(m,now);X.r(0,-g*1.3);
  lpLoft([lpJ([0,-1,1.4],2.4,3.2,8,870),lpJ([0,3,-1.2],1.95,2.6,8,871),lpJ([0,6.6,-2.4],1.6,2.1,8,872)],C,false,false,C2);/* arched neck */
  for(let i=0;i<5;i++){const t=i/4;tz(0,7+t*-6.2+.6,-2.2+t*3.2,.35,.9, 7+t*-6.2-.6,-1.4+t*3.2,.3,.8,Mn)}/* mane */
  X.t(0,6.8,-2.6);X.r(0,-.75+g*.6);
  X.s(1.22,1.22,1.22);boxHead({w:1.4,h:1.6,len:2,y:0,col:C,bel:C2,sn:{w:1.15,h:1.25,len:3.2,y:-.55,col:C,taper:.85,drop:.4},nose:C2,eye:{x:.85,y:.45,s:.75},
   ear:s=>lpEar([s*.85,1.5,-.4],.4,.25,[s*1.1,3,-.2],C),extra:()=>{tz(0,1.4,-1.9,.6,.4,1.2,-2.3,.5,.3,Mn)}});X.pop()};
}

/* ===== walking feels alive: the body bobs (feet stay planted — legs take up the bob), rocks side to side and pitches with each step ===== */
{const gaitY=(m,sz)=>{const sp=m.spd||0,ph=m.ph||0,run=sp>(MSPD[m.k]||3)*1.15;return sp>.1?Math.abs(Math.sin(ph))*(run?.14:.06)*sz:0};
 const roll=m=>(m.spd||0)>.1?Math.sin(m.ph||0)*.035:0;
 const _nb2=NEWB;window.NEWB=NEWB=function(m,now,F,mv,ls){const o=Object.getPrototypeOf(m)||m,sz=(typeof mobSize==='function'?mobSize(o):1)||1,k=PXU*(m.grow||1);
  window.__BOBL=gaitY(o.k?o:m,sz)/k;X.r(2,roll(m));try{return _nb2.apply(this,arguments)}finally{window.__BOBL=0}};
 for(const key of Object.keys(NEWMDL)){const f=NEWMDL[key];NEWMDL[key]=function(m,now,F,A,k,ls,mv){const sz=(typeof mobSize==='function'?mobSize(m):1)||1;window.__BOBL=gaitY(m,sz)/k;X.r(2,roll(m));try{return f.apply(this,arguments)}finally{window.__BOBL=0}}}}
