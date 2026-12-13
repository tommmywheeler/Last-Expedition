/* ===================== Survival: weather, warmth, camping ===================== */
/* Game time: one day = 20 real minutes (the day cycle), so one game hour = 50 s. Weather runs in 3-hour periods. */
const WHOUR=DAYSEC/24,WPER=3*WHOUR;const COMPASS=['north','north-east','east','south-east','south','south-west','west','north-west'];
const WCOND={
 clear:{n:'Clear',dt:0,w:[3,9],wet:0,dark:0,cov:0},
 cloudy:{n:'Overcast',dt:-1.5,w:[7,15],wet:0,dark:.12,cov:.55},
 fog:{n:'Fog',dt:-1,w:[1,5],wet:0,dark:.1,cov:.4,fog:1},
 rain:{n:'Rain',dt:-3,w:[11,21],wet:1,dark:.22,cov:.8},
 storm:{n:'Storm',dt:-6,w:[30,50],wet:1,dark:.42,cov:1},
 snow:{n:'Snow',dt:-3,w:[9,18],wet:0,dark:.18,cov:.8},
 blizzard:{n:'Blizzard',dt:-9,w:[38,62],wet:0,dark:.38,cov:1}};
const WNEXT={clear:[['clear',.45],['cloudy',.33],['fog',.1],['rain',.12]],cloudy:[['clear',.25],['cloudy',.28],['rain',.3],['storm',.12],['fog',.05]],
 fog:[['clear',.5],['cloudy',.5]],rain:[['cloudy',.35],['rain',.28],['storm',.2],['clear',.17]],storm:[['rain',.5],['cloudy',.3],['storm',.2]]};
/* storm severity 1-5: most storms are 1-2; a level 5 is a once-in-a-long-while monster (100 mph, -40°C wind chill in the north) */
const SLV=[null,{w:[24,38],dt:-3,dark:.36,p:.5,n:'A blustery storm',nb:'A snow squall'},{w:[38,52],dt:-6,dark:.42,p:.3,n:'A strong gale',nb:'A heavy snowstorm'},{w:[52,68],dt:-10,dark:.5,p:.13,n:'A severe storm',nb:'A severe blizzard'},{w:[68,85],dt:-14,dark:.58,p:.05,n:'A violent tempest',nb:'A violent blizzard'},{w:[85,105],dt:-20,dark:.66,p:.02,n:'A great tempest',nb:'A whiteout'},{w:[100,125],dt:-26,dark:.74,p:0,n:'A killing tempest',nb:'A killing whiteout'}];
function pickLv(){let r=Math.random();for(let i=1;i<=5;i++){if((r-=SLV[i].p)<=0)return i}return 1}
const condOf=(c,lv)=>{const C=WCOND[c]||WCOND.clear;if((c==='storm'||c==='blizzard')&&lv){const L=SLV[lv];return Object.assign({},C,{w:L.w,dt:L.dt+(c==='blizzard'?-3:0),dark:L.dark+(c==='blizzard'?.05:0)})}return C};
const BTEMP={[BIO.OC]:12,[BIO.BE]:16,[BIO.PL]:14,[BIO.FO]:12,[BIO.AU]:11,[BIO.SW]:13,[BIO.DE]:30,[BIO.SN]:-9,[BIO.HI]:6,[BIO.MO]:-5,[BIO.VO]:30,[BIO.EN]:12,[BIO.RV]:13};
const COMFORT=8;
const WX={per:[],t0:Date.now(),temp:12,feel:12,eff:12,wind:6,dir:0,warm:100,shel:null,fire:0,town:0,lastMsg:0,flash:0,k:0,cond:'clear',sev:0};
function wPick(c){const L=WNEXT[c]||WNEXT.clear;let r=Math.random();for(const[k,p]of L){if((r-=p)<=0)return k}return L[0][0]}
function wEnsure(){if(!WX.per.length)WX.per.push({c:'clear',dir:Math.random()*TAU});while(WX.per.length<6){const pv=WX.per[WX.per.length-1];const c=wPick(pv.c);WX.per.push({c,lv:c==='storm'?(pv.c==='storm'?Math.max(1,(pv.lv||1)-1+(Math.random()<.3?1:0)):pickLv()):0,dir:pv.dir+(Math.random()-.5)*1.2})}}
wEnsure();
/* advance the period queue with real time */
function wAdvance(){const el=(Date.now()-WX.t0)/1000;if(el>=WPER){WX.t0+=WPER*1000;WX.per.shift();wEnsure()}WX.k=Math.min(1,((Date.now()-WX.t0)/1000)/WPER)}
/* temperature at a place for a given period's conditions, before wind chill */
function placeTemp(x,y,z,cond,lv){const c=col(Math.floor(x),Math.floor(z));let t=c.T??12;if(!isFinite(y))y=c.h;t-=Math.max(0,y-(SEA+10))*.14;
 /* nights are much colder everywhere; dry deserts swing hardest */const swing=c.b===BIO.DE?1.6:c.b===BIO.SN||c.b===BIO.MO?1.1:1;t+=((DAY-.14)/.86*20-14)*swing;t+=condOf(cond,lv).dt*(c.Z>=5?.35:1);return t}
/* rain turns to snow and storms to blizzards when it's cold enough */
/* the rainforest is rainy often (but not always); deserts and savanna rarely see rain */
function biomeCond(c){const z=typeof zoneOf==='function'?zoneOf(Math.floor(P.x),Math.floor(P.z)).id:4;const h=Math.abs(Math.sin(WX.t0*1e-5+3.1)*43758.5)%1;
 if(z===7){if((c==='clear'||c==='cloudy')&&h<.5)return 'rain';if(c==='fog'&&h<.7)return 'rain';if(c==='rain'&&h<.18)return 'storm'}
 /* the rainforest rains often, but not all the time; its storms are torrential rain */if(z===6){if((c==='clear'||c==='cloudy')&&h<.5)return 'rain';if(c==='fog'&&h<.6)return 'rain';if(c==='rain'&&h<.15)return 'storm'}return c}
/* the warm south never snows: storms there are always rain */const localCond=(c,t)=>t<1.5&&zoneOf(Math.floor(P.x),Math.floor(P.z)).id<5?(c==='rain'?'snow':c==='storm'?'blizzard':c):c;
function hourNow(){const c=SET.day?((Date.now()-TIME0)/1000/DAYSEC+.15)%1:.25;return(c*24+6)%24}
/* shelters the player has built: {x,y,z,dir,tier,prog} */
const SHELT=[
 {log:'logs',lvl:1,n:'Lean-to',cnt:4,heat:4,wb:.6,xp:45,kind:0},
 {log:'oak_logs',lvl:12,n:'Oak lean-to',cnt:5,heat:6,wb:.7,xp:85,kind:0},
 {log:'willow_logs',lvl:25,n:'Willow bivouac',cnt:6,heat:8,wb:.78,xp:130,kind:1},
 {log:'maple_logs',lvl:40,n:'Maple log hut',cnt:7,heat:11,wb:.86,xp:190,kind:2},
 {log:'yew_logs',lvl:55,n:'Yew cabin',cnt:8,heat:14,wb:.92,xp:270,kind:2},
 {log:'magic_logs',lvl:70,n:"Woodsman's lodge",cnt:10,heat:18,wb:.97,xp:400,kind:2}];
const SHBYLOG={};SHELT.forEach((s,i)=>SHBYLOG[s.log]=i);
let SHELTERS=[];try{SHELTERS=JSON.parse(localStorage.getItem('eb_shelters')||'[]').filter(s=>s&&isFinite(s.x))}catch(e){SHELTERS=[]}
function saveShelters(){try{localStorage.setItem('eb_shelters',JSON.stringify(SHELTERS.slice(-40)))}catch(e){}}
function shelterAt(x,z){let best=null;for(const s of SHELTERS){if(s.prog<1)continue;const d=Math.hypot(s.x-x,s.z-z);if(d<(SHELT[s.tier].kind===2?1.9:1.6)&&(!best||d<best.d))best={s,d}}return best&&best.s}
function fireHeat(){let h=0;const px=Math.floor(P.x),pz=Math.floor(P.z),py=Math.floor(P.y);for(let y=py-1;y<=py+1;y++)for(let z=pz-5;z<=pz+5;z++)for(let x=px-5;x<=px+5;x++){if(getB(x,y,z)!==FIRE)continue;const d=Math.hypot(x+.5-P.x,z+.5-P.z);if(d<5.2)h=Math.max(h,18*(1-d/5.2)+2)}return h}
function insulation(){let w=0;for(const k in EQ){if(!WEAR[k])continue;const id=EQ[k];if(id&&IT[id])w+=IT[id].warm||0}return w}
/* called every tick (0.6 s) */
function survivalTick(){if(typeof weatherFires==='function')weatherFires();if(!WX.mig){WX.mig=1;for(const k in EQ)if(EQ[k]&&!WEAR[k]&&k!=='weapon'){if(IT[EQ[k]])invAdd(EQ[k]);EQ[k]=null}}wAdvance();const cur=WX.per[0],nx=WX.per[1];
 const tgt=placeTemp(P.x,P.y,P.z,cur.c,cur.lv);/* air temperature drifts towards its target over a minute or so instead of jumping */if(!isFinite(WX.tA))WX.tA=tgt;WX.tA+=(tgt-WX.tA)*.025;const base=WX.tA;const cond=localCond(biomeCond(cur.c),base);const C=condOf(cond,cur.lv);WX.lv=cur.lv||0;
 /* storms build up and ease off at the edges of their period */
 const edge=Math.min(1,WX.k/.28,(1-WX.k)/.12);WX.sev=(C.wet||cond==='snow'||cond==='blizzard'?.3+.7*edge:edge);WX.cond=cond;
 /* what's coming: in the second half of a period the sky starts to turn towards the next weather */
 const nt0=nx?placeTemp(P.x,P.y,P.z,nx.c,nx.lv):base,ncond=nx?localCond(nx.c,nt0):cond,NC=condOf(ncond,nx&&nx.lv);WX.nlv=nx&&nx.lv||0;const worse=NC.dark>C.dark+.05;WX.next=ncond;
 WX.app=worse?Math.max(0,(WX.k-.45)/.55):0;const ap=WX.app*WX.app;
 WX.cov=Math.max(C.cov*Math.max(.4,WX.sev),NC.cov*ap);WX.dark=Math.max(C.dark*WX.sev,NC.dark*ap*.8);
 const c0=col(Math.floor(P.x),Math.floor(P.z));WX.town=c0.zone==='town'?1:0;
 const gust=Math.sin(Date.now()/2300)*.5+Math.sin(Date.now()/870)*.3;let wind=C.w[0]+(C.w[1]-C.w[0])*(.5+.5*gust)*WX.sev;if(WX.app>0)wind=Math.max(wind,NC.w[0]*WX.app+(NC.w[1]-NC.w[0])*.4*WX.app*(.5+.5*gust));if(c0.b===BIO.MO||c0.b===BIO.HI||c0.b===BIO.SN)wind*=1.25;/* wind grows exponentially with height: camp low */WX.elevK=Math.min(5,Math.exp(Math.max(0,P.y-SEA-12)/60));wind*=WX.elevK;
 WX.temp=base;WX.dir=cur.dir;
 const sh=shelterAt(P.x,P.z);WX.shel=sh;const tier=sh?SHELT[sh.tier]:null;
 const wbE=tier?tier.wb:0;let wEff=wind*(1-wbE)*(WX.town?.45:1)*(EQ.body&&IT[EQ.body]&&IT[EQ.body].windproof?.4:1);WX.wind=wind;
 let feel=base-(base<14?wEff*.22:0)-(C.wet&&!tier&&!WX.town?3*WX.sev*(EQ.quiver&&IT[EQ.quiver]&&IT[EQ.quiver].rainproof?.4:1):0);WX.feel=feel;
 WX.fire=TICK%2===0?fireHeat():WX.fire;const sitK=P.sit?1.3:1;
 WX.ins=insulation();const eff=feel+WX.ins+(tier?tier.heat:0)+(WX.town?5:0)+(WX.fire||0)*sitK;if(!isFinite(eff)){if(!window.__wxe){window.__wxe=[base,feel,WX.ins,WX.fire,wind,DAY,P.y].join(',')}return}WX.eff=eff;if(!isFinite(WX.warm))WX.warm=100;
 /* warmth meter */
 if(eff<COMFORT)WX.warm=Math.max(0,WX.warm-(COMFORT-eff)*.055);else WX.warm=Math.min(100,WX.warm+Math.min(3.5,(eff-COMFORT)*.09+.25)*(P.sit?1.4:1));
 if(WX.town)WX.warm=Math.max(WX.warm,35);
 P.coldSlow=WX.warm<25?.85+.006*WX.warm:1;
 const now=performance.now();
 if(WX.warm<=0&&TICK%5===0&&!P.dead){const sev=Math.max(1,Math.floor((COMFORT-eff)/7));hurtP(ri(1,sev),`freezing — it feels ${Math.round(eff)}°C with your clothing`);if(now-WX.lastMsg>15000){WX.lastMsg=now;msg('You\'re freezing! Light a fire, build a shelter, wear warmer clothes — or get out of the cold.','#c00')}}
 else if(WX.warm<30&&eff<COMFORT&&now-WX.lastMsg>30000){WX.lastMsg=now;msg('You\'re getting very cold. Your hands are numb and you\'re slowing down.','#a40')}
 /* resting by a fire or in a shelter heals */
 if(P.sit&&(WX.fire>4||tier)&&TICK%3===0&&P.hp<lv('hitpoints'))P.hp++;
 if(C.wet||cond==='blizzard')if(cond==='storm'&&Math.random()<.025*WX.sev)WX.flash=now;
 if(WX.app>0){const stage=WX.app>.85?3:WX.app>.55?2:WX.app>.2?1:0;if(stage>(WX.omen||0)){WX.omen=stage;const stormy=ncond==='storm'||ncond==='blizzard';
   const big=(WX.nlv||0)>=4;const L=big?['The birds have gone silent. The wind keeps rising.','The sky to the '+COMPASS[((Math.round(((WX.dir%TAU)+TAU)%TAU/(TAU/8)))%8)]+' has turned black.','Something terrible is coming. Find shelter — now.']:ncond==='blizzard'?['The wind turns bitter and starts to gust.','Heavy grey cloud is piling up over the peaks.','The first flakes are blowing sideways. A blizzard is close.']:stormy?['The wind is picking up.','Dark clouds are rolling in.','Thunder rumbles in the distance. A storm is almost here.']:ncond==='snow'?['The air has a sharp chill to it.','The sky has gone a flat, heavy grey.','It smells like snow.']:['A breeze picks up.','Clouds are gathering.','The air smells of rain.'];
   msg(L[stage-1],stormy?'#a40':'#555')}
  if(ncond==='storm'&&WX.app>.6&&Math.random()<.012)WX.flash=now-120}else WX.omen=0;
 /* hunger and thirst */
 const hot=base>26,runK=P.running&&P.speed>.5?1.8:1;P.food=Math.max(0,(P.food??20)-.0055*runK*(eff<COMFORT?1.4:1));P.water=Math.max(0,(P.water??20)-.0085*runK*(hot?1.7:1));
 if(P.food<=0&&TICK%14===0&&!P.dead){hurtP(1,'starving');if(now-(WX.hm||0)>20000){WX.hm=now;msg('You\'re starving. Eat something.','#c00')}}
 if(P.water<=0&&TICK%9===0&&!P.dead){hurtP(1,'dehydration');if(now-(WX.tm||0)>20000){WX.tm=now;msg('You\'re parched. Find fresh water to drink.','#c00')}}
 if(P.food<5&&P.food>0&&now-(WX.hm||0)>60000){WX.hm=now;msg('Your stomach is growling.','#a40')}if(P.water<5&&P.water>0&&now-(WX.tm||0)>60000){WX.tm=now;msg('Your mouth is dry. You need water soon.','#a40')}
 updBars();if(typeof rhTick==='function')rhTick(); updWx()}
/* lightning flash overlay, called every frame */
function wxFrame(){const f=$('#flash');if(!f)return;const k=Math.max(0,1-(performance.now()-WX.flash)/220);f.style.opacity=(k*k*.55).toFixed(3)}
/* ===== Camping: building shelters ===== */
function canBuildShelter(log){const i=SHBYLOG[log];if(i==null)return null;const T=SHELT[i];
 if(lv('camping')<T.lvl){msg(`You need a Camping level of ${T.lvl} to build a ${T.n.toLowerCase()}.`);return null}
 if(invCount(log)<T.cnt){msg(`You need ${T.cnt} ${IT[log].n.toLowerCase()} to build a ${T.n.toLowerCase()}.`);return null}
 const fx=P.x-Math.sin(P.yaw)*2.2,fz=P.z-Math.cos(P.yaw)*2.2;
 const c=col(Math.floor(fx),Math.floor(fz));if(c.zone==='town'||Math.max(Math.abs(fx),Math.abs(fz))<66){msg('You can\'t camp inside the town walls.');return null}
 let lo=1e9,hi=-1e9;for(let dz=-1.4;dz<=1.41;dz+=.7)for(let dx=-1.4;dx<=1.41;dx+=.7){const h=terrH(fx+dx,fz+dz);if(isNaN(h))return null;lo=Math.min(lo,h);hi=Math.max(hi,h)}
 if(lo<SEA+.2){msg('The ground here is too wet to build on.');return null}
 if(hi-lo>.75){msg('The ground here isn\'t flat enough. Find a level spot.');return null}
 for(const s of SHELTERS)if(Math.hypot(s.x-fx,s.z-fz)<4){msg('There\'s already a shelter here.');return null}
 return{x:fx,y:(lo+hi)/2,z:fz,dir:Math.round(P.yaw/(Math.PI/2))*(Math.PI/2)+Math.PI,tier:i}}
function buildShelter(log){const s=canBuildShelter(log);if(!s)return;s.prog=0;s.mine=1;SHELTERS.push(s);const T=SHELT[s.tier];
 P.act={k:'camp',sh:s,log,step:0,steps:T.cnt,timer:3,ox:P.x,oz:P.z,spot:{x:s.x,z:s.z}};holdTool('axe','woodcutting');msg(`You clear the ground and start building a ${T.n.toLowerCase()}.`,'#333')}
function campStep(a){const s=a.sh,T=SHELT[s.tier];if(!invCount(a.log)){msg('You\'ve run out of logs.');if(s.prog<=0)SHELTERS.splice(SHELTERS.indexOf(s),1);return stopAct()}
 a.timer=3;invRemove(a.log,1);a.step++;s.prog=a.step/a.steps;P.swing=performance.now();snd('chop');for(let i=0;i<5;i++)part(s.x+(rnd()-.5)*2,s.y+.4,s.z+(rnd()-.5)*2,(rnd()-.5)*.03,.04,(rnd()-.5)*.03,'#8a6a40',30,.06,1,.002);
 addXP('camping',T.xp/T.cnt*.4);
 if(a.step>=a.steps){s.prog=1;addXP('camping',T.xp*.6);saveShelters();msg(`You finish your ${T.n.toLowerCase()}. Stand inside it to keep out of the wind and weather.`,'#060');stopAct()}dirty()}
/* ===== Shelter models (drawn each frame like animals) ===== */
function drawShelter(s){const T=SHELT[s.tier],LC=cc(IT[T.log].c||'#7a5a3a'),LD=lit(LC,.8),BG=cc('#3e5a2e'),PL=cc('#6a5034');const N=T.kind===2?14:T.kind===1?12:11;let k=0;const show=()=>k++<Math.ceil(s.prog*N);
 X.reset();X.t(s.x,s.y,s.z);X.r(1,s.dir);
 const pole=(x0,y0,z0,x1,y1,z1,r,c)=>{const dx=x1-x0,dy=y1-y0,dz=z1-z0,L=Math.hypot(dx,dy,dz);X.push();X.t(x0,y0,z0);X.r(1,Math.atan2(dx,dz));X.r(0,Math.atan2(Math.hypot(dx,dz),dy));cyl(0,0,0,r,r*.9,L,6,c);X.pop()};
 if(T.kind===0){X.push();X.r(1,Math.PI);/* lean-to (turned so the open side faces the fire): forked posts, ridge pole, sloped roof of poles, covered in boughs */
  if(show()){pole(-1.3,0,-.9,-1.3,1.9,-.9,.08,LD);pole(1.3,0,-.9,1.3,1.9,-.9,.08,LD)}if(show())pole(-1.5,1.8,-.9,1.5,1.8,-.9,.08,LC);
  for(let i=0;i<7;i++){if(!show())break;const x=-1.2+i*.4;pole(x,1.85,-.95,x,.05,1.3,.07,i%2?LC:LD)}
  if(show()){for(let i=0;i<6;i++){const x=-1.0+i*.4;pole(x,1.9,-.9,x,.1,1.28,.07,i%2?LD:LC)}pole(-1.4,1.3,-.38,1.4,1.3,-.38,.05,LD);pole(-1.4,.7,.42,1.4,.7,.42,.05,LD)}
  if(show()){pole(-1.4,.05,1.3,-1.35,1.8,-.9,.06,LD);pole(1.4,.05,1.3,1.35,1.8,-.9,.06,LD)}X.pop()}
 else if(T.kind===1){/* bivouac: A-frame of poles both sides, open front, boughs over */
  if(show()){pole(-.1,0,-1.2,0,2,-1.2,.07,LD);pole(.1,0,-1.2,0,2,-1.2,.07,LD)}if(show())pole(0,2,-1.3,0,2,1.3,.08,LC);
  for(let i=0;i<6;i++){if(!show())break;const z=-1.1+i*.44;pole(-1.3,0,z,0,2.02,z,.06,LC);pole(1.3,0,z,0,2.02,z,.06,LD)}
  if(show()){for(let i=0;i<5;i++){const z=-.88+i*.44;pole(-1.3,0,z,0,2.04,z,.06,LD);pole(1.3,0,z,0,2.04,z,.06,LC)}for(const sd of[-1,1])for(const h of[.55,1.3])pole(sd*(1.3-h*.64),h,-1.3,sd*(1.3-h*.64),h,1.3,.05,LD);for(let i=0;i<5;i++){const x=-.9+i*.45;pole(x,0,-1.3,x*.2,2*(1-Math.abs(x)/1.3)+.05,-1.25,.05,i%2?LC:LD)}}
  if(show())box(-1.1,0,1.05,1.1,.12,1.3,PL)}
 else{/* log hut / cabin / lodge: stacked log walls with a doorway, plank gable roof */
  const W=1.7,D=1.6,H=2,rows=7;for(let r=0;r<rows;r++){if(!show())break;const y=r*H/rows+.14,c=r%2?LC:LD,rr=.15;
   pole(-W,y,-D,W,y,-D,rr,c);pole(-W,y,D,-.5,y,D,rr,c);pole(.5,y,D,W,y,D,rr,c);pole(-W,y,-D,-W,y,D,rr,lit(c,.95));pole(W,y,-D,W,y,D,rr,lit(c,.95))}
  if(show()){for(const sd of[-1,1]){X.push();X.t(sd*W*.52,H+.55,0);X.r(2,sd*-.58);box(-W*.62,-.07,-D-.35,W*.62,.07,D+.35,lit(PL,.9+(sd>0?.08:0)));X.pop()}}
  if(show()){Tn([-W,H+.1,-D+.05],[W,H+.1,-D+.05],[0,H+1.1,-D+.05],LD,[0,0,-1]);Tn([-W,H+.1,D-.05],[W,H+.1,D-.05],[0,H+1.1,D-.05],LD,[0,0,1]);box(-.06,H+.05,-D,.06,H+1.15,D,LC)}
  if(show()){box(-.55,0,D-.06,-.45,H,D+.1,LD);box(.45,0,D-.06,.55,H,D+.1,LD);box(-.55,H-.12,D-.06,.55,H,D+.1,LD)}
  if(T.lvl>=55&&show()){box(-W+.3,0,-D+.3,-W+.9,H+1.4,-D+.9,cc('#6e665a'))}}
}
/* ===== Precipitation, drawn around the camera ===== */
const hh1=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
function stormy(){return WX.cond==='storm'||WX.cond==='blizzard'}
/* fires out in the open burn down faster in rain and storms */
function weatherFires(){const C=WCOND[WX.cond]||{};const wet=C.wet||WX.cond==='snow'||WX.cond==='blizzard';if(!wet)return;const k=(stormy()?1+(WX.lv||1)*.9:.6)*(WX.sev||1);for(const r of RESP){if(!r.fire)continue;let roof=0;for(let y=r.y+2;y<r.y+9;y++){const b=getB(r.x,y,r.z);if(b!==A&&BD[b]&&BD[b].opaque){roof=1;break}}if(!roof&&typeof SHELTERS!=='undefined'&&SHELTERS.some(s=>s.prog>=1&&SHELT[s.tier].kind===2&&Math.hypot(s.x-r.x-.5,s.z-r.z-.5)<1.6))roof=1;if(!roof)r.t-=k}}
function precipSnow(){return WX.cond==='snow'||WX.cond==='blizzard'}/* storms are rain unless it's cold enough to snow (then they're blizzards) */
function drawPrecip(){const C=WCOND[WX.cond];if(!C||!(C.wet||WX.cond==='snow'||WX.cond==='blizzard'))return;if(P.headW)return;const snow=precipSnow(),lv=stormy()?(WX.lv||1):0;
 /* storms: more snow per level, driven sideways by the wind */
 const torr=!snow&&zoneOf(Math.floor(P.x),Math.floor(P.z)).id===6;const n=Math.round((snow?300:340)*Math.max(.45,WX.sev||1)*(lv?.5+lv*.95:1)*(torr?1.8:1)),R=lv>=3?20:16,H=14,t=performance.now()/1000;
 const hv=(snow?.6:.25)+(lv?lv*(snow?2.6:1.6):(WX.wind||0)*.04),ux=Math.sin(WX.dir||0),uz=Math.cos(WX.dir||0);
 const col_=snow?[1.9,1.9,1.95]:[.42,.6,.95];X.reset();const md=(v,m)=>((v%m)+m)%m;
 for(let i=0;i<n;i++){const sp=snow?1.1+hh1(i+7)*.6+lv*.25:13+hh1(i+3)*4;const ph=hh1(i+1)*H;const fall=(t*sp+ph)%H,y=H-fall;const bx=(hh1(i+11)*2-1)*R,bz=(hh1(i+17)*2-1)*R;
  const tt=fall/sp,dr=hv*tt*(.8+hh1(i+23)*.4),wob=snow?Math.sin(t*2.3+i)*.25*(1+lv*.3):0;
  const x=CAM.x-R+md(bx+ux*dr-uz*wob-(CAM.x-R),2*R),z=CAM.z-R+md(bz+uz*dr+ux*wob-(CAM.z-R),2*R);const yy=CAM.y-4+y;if(Math.abs(x-CAM.x)<1.6&&Math.abs(z-CAM.z)<1.6&&Math.abs(yy-CAM.y)<1.6)continue;const g=terrH(x,z);if(!isNaN(g)&&yy<g)continue;
  if(snow){const s=.03+hh1(i+5)*.03,l=lv>=3?s*(1+lv*.7):s;box(x-s-Math.abs(ux)*(l-s),yy-s,z-s-Math.abs(uz)*(l-s),x+s+Math.abs(ux)*(l-s),yy+s,z+s+Math.abs(uz)*(l-s),col_,1)}
  else{const lx=ux*hv*.03,lz=uz*hv*.03;box(x-.008+Math.min(0,lx),yy,z-.008+Math.min(0,lz),x+.008+Math.max(0,lx),yy+.45,z+.008+Math.max(0,lz),col_,1)}}}
/* severe storms (level 4-5) buffet the camera */
function stormShake(axis){if(!stormy()||(WX.lv||0)<4||P.dead||P.headW||MOD)return 0;const t=performance.now()/1000,a=((WX.lv||4)-3)*.006*(1+.6*Math.max(0,Math.sin(t*.7)));return axis?a*.7*(Math.sin(t*23.1)+.6*Math.sin(t*37.7+1)):a*(Math.sin(t*19.3)+.5*Math.sin(t*31.9+2))}
/* ===== HUD ===== */
const WXIC={};function wxIcon(c){if(WXIC[c])return WXIC[c];const cv=document.createElement('canvas');cv.width=cv.height=32;const g=cv.getContext('2d');
 const sun=(x,y,r)=>{g.fillStyle='#e8c050';g.strokeStyle='#e8c050';g.lineWidth=2;for(let i=0;i<8;i++){const a=i/8*TAU;g.beginPath();g.moveTo(x+Math.cos(a)*(r+2),y+Math.sin(a)*(r+2));g.lineTo(x+Math.cos(a)*(r+5),y+Math.sin(a)*(r+5));g.stroke()}g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
 const cloud=(x,y,s,col)=>{g.fillStyle=col;g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=1;g.beginPath();g.arc(x-6*s,y+2*s,5*s,0,TAU);g.arc(x,y-2*s,7*s,0,TAU);g.arc(x+7*s,y+2*s,5*s,0,TAU);g.rect(x-11*s,y+2*s,18*s,5*s);g.fill()};
 if(c==='clear')sun(16,16,7);else if(c==='cloudy'){sun(11,11,5);cloud(18,17,1,'#b8b4aa')}else if(c==='fog'){g.strokeStyle='#b8b4aa';g.lineWidth=3;for(let i=0;i<4;i++){g.beginPath();g.moveTo(4+(i%2)*3,8+i*6);g.lineTo(28-(i%2)*3,8+i*6);g.stroke()}}
 else{cloud(16,12,1,c==='storm'||c==='blizzard'?'#6a6a72':'#9a9a9e');if(c==='rain'||c==='storm'){g.strokeStyle='#7ab0e0';g.lineWidth=2;for(let i=0;i<4;i++){g.beginPath();g.moveTo(8+i*5,22);g.lineTo(6+i*5,28);g.stroke()}}
  if(c==='snow'||c==='blizzard'){g.fillStyle='#f0f4f8';for(let i=0;i<5;i++){g.beginPath();g.arc(7+i*4.5,23+(i%2)*4,1.8,0,TAU);g.fill()}}if(c==='storm'||c==='blizzard'){g.fillStyle='#f0d040';g.beginPath();g.moveTo(17,17);g.lineTo(12,25);g.lineTo(16,25);g.lineTo(13,31);g.lineTo(21,22);g.lineTo(17,22);g.lineTo(19,17);g.fill()}}
 return WXIC[c]=cv.toDataURL()}
const fmtT=t=>`${Math.round(t)}°C`;
const feelWord=t=>t<-15?'Deathly cold':t<-5?'Bitterly cold':t<2?'Freezing':t<8?'Cold':t<14?'Cool':t<22?'Mild':t<30?'Warm':'Hot';
function skyWords(){const c=WX.cond,a=WX.app||0,n=WX.next,L=SLV[WX.lv]||SLV[1],NL=SLV[WX.nlv]||SLV[1];
 if(a>.55&&(n==='storm'||n==='blizzard'))return WX.nlv>=4?'Something terrible is coming':n==='blizzard'?'A blizzard is coming':'A storm is brewing';if(a>.3)return n==='rain'?'Clouds gathering':n==='snow'?'Smells like snow':'The wind is rising';
 if(c==='storm')return L.n;if(c==='blizzard')return L.nb;
 return{clear:DAY<.35?'A still, clear night':'Clear skies',cloudy:'Grey and overcast',fog:'Thick fog',rain:'Raining',snow:'Snowing'}[c]||''}
let wxSig='';function updWx(){const el=$('#wx');if(!el)return;el.style.display=SET.col===false?'none':'';
 const st=WX.town?'Within the walls':WX.shel?(WX.shel.label||`In your ${SHELT[WX.shel.tier].n.toLowerCase()}`):WX.fire>4?(P.sit?'Resting by the fire':'By the fire'):'';
 const fr=clamp((WX.eff+20)/55,0,1);const tc=WX.eff<COMFORT?'#7ab8f0':WX.eff>30?'#e87a40':'#e8dcc0';
 const sig=[Math.round(WX.eff),Math.round(WX.temp),skyWords(),st].join('|');if(sig===wxSig)return;wxSig=sig;
 el.innerHTML=`<div class="therm"><i style="height:${Math.round(fr*100)}%;background:${tc}"></i></div><div class="wtx"><b style="color:${tc}">${fmtT(WX.temp)}</b> <span>${feelWord(WX.eff)}</span><small>${skyWords()}${st?' · '+st:''}</small></div>`}
/* F4 panel */
function campPanel(){const L=lv('camping');const rows=SHELT.map(s=>`<div class="row" style="${L<s.lvl?'opacity:.5':''}"><span>${s.n} <small style="color:#c8b48a">(${s.cnt} ${IT[s.log].n.toLowerCase()})</small></span><b>Lv ${s.lvl}</b></div>`).join('');
 return`<h3>Camping &amp; survival</h3><div class="row"><span>Warmth</span><b>${Math.round(WX.warm)}%</b></div><div class="row"><span>Air temperature</span><b>${fmtT(WX.temp)}</b></div><div class="row"><span>Wind</span><b>${Math.round(WX.wind)} mph</b></div><div class="row"><span>Clothing warmth</span><b>+${WX.ins||0}°</b></div><div class="row"><span>How warm you feel</span><b>${fmtT(WX.eff)}</b></div>
 <div style="margin:8px 0 4px;color:#ff981f">Shelters</div>${rows}
 <div style="font-size:13px;color:#c8b48a;margin-top:8px;line-height:1.35">Below ${COMFORT}°C you lose warmth; at zero you start taking damage. Wind and rain make it worse.<br>• <b style="color:#ff0">Build a shelter</b>: use logs on flat ground outside town.<br>• <b style="color:#ff0">Light a fire</b> and press <b style="color:#ff0">X</b> to sit by it — you warm up and heal faster.<br>• <b style="color:#ff0">Warm clothes</b>: sew wolf, bear or polar furs with a needle and thread, or buy wool from the store.<br>• Check the forecast before setting out.</div>`}

/* ===== Water ===== */
const SKINMAX=4;const skinN=id=>id==='waterskin'?0:/^waterskin[1-4]$/.test(id)?+id.slice(9):-1;
function salty(x,z){const b=col(Math.floor(x),Math.floor(z)).b;return b===BIO.OC||b===BIO.BE}
function drinkWater(hit){if(salty(hit.x,hit.z)){msg('That\'s seawater — drinking it would only make you thirstier.','#a40');return}if(P.eatCd>0)return;P.eatCd=2;P.water=Math.min(20,(P.water??20)+5);snd('splash');msg(P.water>=20?'You drink your fill of cool water.':'You scoop up some water and drink.','#333');updBars()}
function fillSkins(hit){if(salty(hit.x,hit.z)){msg('You don\'t want seawater in your waterskin.');return}let n=0;for(let i=0;i<40;i++){const s=INV[i];if(s&&skinN(s.id)>=0&&skinN(s.id)<SKINMAX){INV[i]={id:'waterskin'+SKINMAX,q:1};n++}}if(n){snd('splash');msg(n>1?'You fill your waterskins.':'You fill your waterskin.','#333');dirty()}else msg('You have no waterskin to fill.')}
function drinkSkin(i){const s=INV[i];const k=skinN(s.id);if(k<=0){msg('Your waterskin is empty. Fill it at a stream or lake.');return}if(P.eatCd>0)return;P.eatCd=2;INV[i]={id:k-1?'waterskin'+(k-1):'waterskin',q:1};P.water=Math.min(20,(P.water??20)+5);snd('eat');msg(k-1?'You take a drink from your waterskin.':'You drain the last of your waterskin.','#333');dirty();updBars()}
/* ===== Hunger / thirst bars (above the hotbar) ===== */
const BARIC={};function barIcon(kind,st){const key=kind+st;if(BARIC[key])return BARIC[key];const cv=document.createElement('canvas');cv.width=cv.height=18;const g=cv.getContext('2d');
 const draw=(fill,clip)=>{g.save();if(clip){g.beginPath();g.rect(0,0,9,18);g.clip()}if(kind==='food'){g.fillStyle=fill?'#b8683a':'#2a2016';g.strokeStyle='#120c06';g.lineWidth=1.4;g.beginPath();g.ellipse(7,7,5.2,4.4,-.7,0,TAU);g.fill();g.stroke();g.fillStyle=fill?'#ece2c8':'#2a2016';g.fillRect(10,10,5,2.4);g.strokeRect(10,10,5,2.4);g.beginPath();g.arc(15.4,10,1.6,0,TAU);g.arc(15.4,12.6,1.6,0,TAU);g.fill();if(fill){g.fillStyle='#d88a50';g.beginPath();g.ellipse(5.6,5.6,2,1.4,-.7,0,TAU);g.fill()}}
  else{g.fillStyle=fill?'#4a8ad0':'#1a2028';g.strokeStyle='#0a0e14';g.lineWidth=1.4;g.beginPath();g.moveTo(9,1.5);g.bezierCurveTo(13,7,15,10,15,12);g.arc(9,12,6,0,Math.PI);g.bezierCurveTo(3,10,5,7,9,1.5);g.fill();g.stroke();if(fill){g.fillStyle='#a8d0f0';g.beginPath();g.ellipse(7,11.5,1.3,2.2,0,0,TAU);g.fill()}}g.restore()};
 draw(0);if(st==='full')draw(1);else if(st==='half')draw(1,1);return BARIC[key]=cv.toDataURL()}
let barSig='';function updBars(){const el=$('#sbars');if(!el)return;const f=Math.ceil(P.food??20),w=Math.ceil(P.water??20);const sig=f+'|'+w;if(sig===barSig)return;barSig=sig;
 const row=(kind,v)=>{let h='';for(let i=0;i<10;i++){const st=v>=i*2+2?'full':v===i*2+1?'half':'empty';h+=`<img src="${barIcon(kind,st)}" alt="">`}return h};
 el.innerHTML=`<div class="sb food${f<=6?' low':''}" title="Hunger">${row('food',f)}</div><div class="sb water${w<=6?' low':''}" title="Thirst">${[...row('water',w).matchAll(/<img[^>]*>/g)].map(m=>m[0]).reverse().join('')}</div>`}
