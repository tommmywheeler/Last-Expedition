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
  if(m._st&&now<m._st.until){const a=m._st.a;const vx=Math.sin(a),vz=Math.cos(a);if(clearAhead(m,vx,vz,look)&&!clearAhead(m,ux,uz,look))return[m.x+vx*6,m.z+vz*6,r[2]]}
  if(clearAhead(m,ux,uz,look)){m._st=null;return r}
  const base=Math.atan2(ux,uz),pref=m._st?m._st.side:(Math.random()<.5?1:-1);
  for(const da of[.35,.7,1.05,1.4,1.75,2.1])for(const sd of[pref,-pref]){const a=base+da*sd,vx=Math.sin(a),vz=Math.cos(a);if(clearAhead(m,vx,vz,look)){m._st={a,side:sd,until:now+900};return[m.x+vx*6,m.z+vz*6,r[2]]}}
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
   g._fchk=1;og._fchk=1;const sa=strength(g),sb=strength(og);const ratio=Math.min(sa,sb)/Math.max(sa,sb,1);if(ratio>=.7)continue;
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
  const was=GHOSTB.map(b=>NATB[b]);for(const b of GHOSTB)NATB[b]=1;try{return _me2.call(this,m,dx,dz,Math.min(r,.4),Math.min(h,1.2),noStep)}finally{GHOSTB.forEach((b,i)=>NATB[b]=was[i])}}}
/* the unstick helper no longer treats trunks as walls */
window.freeAt=freeAt=function(m,x,z,h0){let c;try{c=col(Math.floor(x),Math.floor(z))}catch(e){return false}if(c.h<SEA&&!c.ford&&!iceAt(x,z))return false;return Math.abs(Math.max(c.h,SEA)-h0)<=1.6};
function runClear(x,z,ux,uz,L){let prev;try{prev=Math.max(SEA,col(Math.floor(x),Math.floor(z)).h)}catch(e){return 0}let s=1;
  for(;s<=L;s+=1){const px=x+ux*s,pz=z+uz*s;let c;try{c=col(Math.floor(px),Math.floor(pz))}catch(e){break}if(c.h<SEA&&!c.ford&&!(typeof iceAt==='function'&&iceAt(px,pz)))break;const hh=Math.max(SEA,c.h);if(Math.abs(hh-prev)>1.2)break;prev=hh}return s-1}
function planFlee(m,fx,fz){const away=Math.atan2(m.x-fx,m.z-fz);let best=null,bs=-1e9;
  for(let k=0;k<16;k++){const a=away+(k<8?k:k-16)/16*Math.PI*2;const run=runClear(m.x,m.z,Math.sin(a),Math.cos(a),30);
   const dd=Math.cos(a-away);if(dd<-.2)continue;/* never back towards the threat */const sc=Math.min(run,30)/30*2.2+dd*1.6+Math.random()*.15;if(sc>bs){bs=sc;best={a,run}}}
  if(best&&best.run>=12){const L=Math.min(best.run,28);return{pts:[[m.x+Math.sin(best.a)*L,m.z+Math.cos(best.a)*L]],i:0}}
  /* boxed in: path round it */const tx=m.x+Math.sin(away)*30,tz=m.z+Math.cos(away)*30;let p=null;try{p=typeof slopePath==='function'?slopePath(m.x,m.z,tx,tz,12):null}catch(e){}
  if(p&&p.length>1)return{pts:p.slice(1),i:0};if(best)return{pts:[[m.x+Math.sin(best.a)*Math.max(4,best.run),m.z+Math.cos(best.a)*Math.max(4,best.run)]],i:0};return null}
{const _em9=ecoMove;window.ecoMove=ecoMove=function(m,dt,dp){const r=_em9(m,dt,dp);if(!r||!isWildLand(m)||m.tgt)return r;const now=performance.now();
  if(!((m.fleeT||0)>now)){m._fr=null;return r}if(now-(m._tw||0)<600)return r;
  const fx=m.panX??P.x,fz=m.panZ??P.z;let F=m._fr;
  /* progress check */const pr=m._frp;if(!pr||now-pr.t>1200){if(pr&&F&&Math.hypot(m.x-pr.x,m.z-pr.z)<1.2)F=null;m._frp={x:m.x,z:m.z,t:now}}
  if(F&&(now>F.until||Math.hypot(F.fx-fx,F.fz-fz)>12))F=null;
  if(!F){if((m._frN||0)>now)return r;m._frN=now+250;/* don't let many animals plan in one frame */F=planFlee(m,fx,fz);if(!F)return r;F.until=now+5000;F.fx=fx;F.fz=fz;m._fr=F}
  let q=F.pts[F.i];while(q&&Math.hypot(q[0]-m.x,q[1]-m.z)<2.2){F.i++;q=F.pts[F.i]}if(!q){m._fr=null;return r}
  return[q[0],q[1],r[2]]}}
