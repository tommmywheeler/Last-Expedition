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
  if(now-(SPOOK.last.get(m)||0)<6000)continue;let from=null,why=0;
  for(const o of land){if(o===m||o.eco&&g&&o.eco.g===g)continue;const d=Math.hypot(o.x-m.x,o.z-m.z);if(d>24)continue;
   /* a predator that would eat it */if(isPred(o.k)&&PREY[o.k].includes(m.k)&&d<(sz<.6?20:15)){from=o;why=1;break}
   /* someone bolting past: wary animals catch the panic */if((o.fleeT||0)>now&&d<11&&!isPred(o.k)&&!isPred(m.k)&&Math.random()<(sz<.7?.7:.4)){from=o;why=2;break}
   /* small things scatter from big ones barging through */if(sz<.55&&mobSize(o)>1.4&&(o.spd||0)>.6&&d<5){from=o;why=3;break}}
  if(from){SPOOK.last.set(m,now);const t=why===1?3500+Math.random()*3000:why===2?2000+Math.random()*2000:1200+Math.random()*800;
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
  const running=(m.fleeT||0)>now||m.tgt||m.chg||(g&&(g.state==='hunt'||g.state==='flee'||g.state==='fight'))||m.foe;if(!running)return;
  const dx=m.x-ox,dz=m.z-oz,d=Math.hypot(dx,dz);if(d<1e-4)return;const v=d/dt;
  /* cubs and the young can't go flat out */const want=top*(m.cub?.75:1)*(m.grow&&m.grow<1?.85:1);
  let k=1;if(v>want*1.05)k=want/v;else if(v>want*.25&&v<want*.92)k=Math.min(2.6,want/v);if(Math.abs(k-1)<.03)return;
  const nx=ox+dx*k,nz=oz+dz*k;try{const c=col(Math.floor(nx),Math.floor(nz));if(c.h<SEA&&!c.ford&&!(typeof iceAt==='function'&&iceAt(nx,nz)))return}catch(e){return}
  m.x=nx;m.z=nz;m.spd=want;try{const th=typeof terrH==='function'?terrH(m.x,m.z):NaN;if(!isNaN(th)&&Math.abs(th-m.y)<2)m.y=th}catch(e){}}}
