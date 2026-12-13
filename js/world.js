'use strict';
/* ===================== Blocks ===================== */
const CH=16,HY=224,SEA=32,TH=36;
const BD=[];function bd(id,n,tex,o={}){BD[id]=Object.assign({id,n,tex:Array.isArray(tex)?tex:[tex,tex,tex],solid:1,opaque:1},o)}
const A=0,GRASS=1,DIRT=2,STONE=3,SAND=4,SNOWG=5,WATER=6,LAVA=7,ASH=8,BEDROCK=9,LOG0=10,LEAF0=16,ORE0=22,PLANKS=30,BRICK=31,COBBLE=32,ROOF=33,FURNACE=34,ANVIL=35,RANGE=36,BOOTH=37,ALTAR=38,MARSH=39,ENCH=40,ICE=41,PATH=42,CACTUS=43,DEADLOG=44,STALL_B=45,STALL_G=46,STALL_F=47,LAMP=48,DEPLETED=49,STUMP=50,TALLGRASS=51,FLOWER_R=52,FLOWER_Y=53,REEDS=54,MUSH=55,DEADBUSH=56,FIRE=57,SHELF=58,FLAG=59,CRATE=60,GRAVE=61,HAY=62,SNOW=63,GRAVEL=64,BONEB=65,BARRIER=66,GLASS=67,HBAR=68,PLAZA=69;
bd(A,'Air',0,{solid:0,opaque:0});
bd(GRASS,'Grass',[0,1,2],{dig:1});bd(DIRT,'Dirt',2,{dig:1});bd(STONE,'Stone',3,{dig:2});bd(SAND,'Sand',4,{dig:1});bd(SNOWG,'Snowy grass',[5,6,2],{dig:1});
bd(WATER,'Water',7,{solid:0,opaque:0,water:1});bd(LAVA,'Lava',8,{solid:0,opaque:0,lava:1,emit:1});bd(ASH,'Ash',9,{dig:1});bd(BEDROCK,'Bedrock',10);
const TREEK=['tree','oak','willow','maple','yew','magic'];
TREEK.forEach((k,i)=>{bd(LOG0+i,(TREES[k].n),[17,11+i,17],{log:k});bd(LEAF0+i,TREES[k].n,18+i,{opaque:0,leaves:1,emit:k==='magic'?1:0,leafk:k})});
const OREK=['copper','tin','iron','coal','gold','mithril','adamant','rune'];
OREK.forEach((k,i)=>bd(ORE0+i,ROCKS[k].n,24+i,{ore:k,emit:k==='rune'?.4:0}));
bd(PLANKS,'Planks',32);bd(BRICK,'Stone bricks',33);bd(COBBLE,'Cobblestone',34);bd(ROOF,'Roof tiles',35);
bd(FURNACE,'Furnace',[37,36,37],{emit:.5,act:'Smelt'});bd(ANVIL,'Anvil',38,{act:'Smith'});bd(RANGE,'Cooking range',[39,40,40],{act:'Cook'});bd(BOOTH,'Bank booth',[41,41,32],{act:'Bank'});bd(ALTAR,'Altar',[42,42,33],{act:'Pray-at'});
bd(MARSH,'Marsh grass',[43,66,2],{dig:1});bd(ENCH,'Enchanted grass',[44,67,2],{dig:1});bd(ICE,'Ice',45,{dig:1});bd(PATH,'Path',[46,2,2],{dig:1});
bd(CACTUS,'Cactus',[48,47,48]);bd(DEADLOG,'Dead tree',[17,49,17]);
bd(STALL_B,'Baker\'s stall',[50,50,32],{stall:'bakery',act:'Steal-from'});bd(STALL_G,'Gem stall',[64,64,32],{stall:'gem',act:'Steal-from'});bd(STALL_F,'Fish stall',[65,65,32],{stall:'fish',act:'Steal-from'});
bd(LAMP,'Lantern',51,{emit:1});bd(DEPLETED,'Rocks',52);bd(STUMP,'Tree stump',[17,11,17]);
bd(TALLGRASS,'Tall grass',54,{solid:0,opaque:0,cross:1});bd(FLOWER_R,'Poppy',55,{solid:0,opaque:0,cross:1});bd(FLOWER_Y,'Dandelion',56,{solid:0,opaque:0,cross:1});bd(REEDS,'Reeds',57,{solid:0,opaque:0,cross:1});
bd(MUSH,'Glowcap',58,{solid:0,opaque:0,cross:1,emit:1});bd(DEADBUSH,'Dead bush',59,{solid:0,opaque:0,cross:1});bd(FIRE,'Fire',60,{solid:0,opaque:0,cross:1,emit:1,fire:1,act:'Cook'});
bd(SHELF,'Shelves',[32,61,32]);bd(FLAG,'Agility marker',62,{emit:.6,flag:1});bd(CRATE,'Crate',63);bd(GRAVE,'Gravestone',70);bd(HAY,'Hay bale',[71,72,71]);bd(SNOW,'Snow',5,{dig:1});bd(GRAVEL,'Gravel',68,{dig:1});bd(BONEB,'Bone pile',69);bd(BARRIER,'',0,{opaque:0,invis:1});bd(HBAR,'',0,{opaque:0,invis:1});bd(PLAZA,'Paving',47);bd(GLASS,'Window',73,{opaque:0,glass:1});
const isSolid=id=>BD[id].solid,isOpaque=id=>BD[id].opaque;

/* ===================== Noise & biomes ===================== */
/* The Far Reach is the same for everyone inside the charted box (x ±5000, z ±5000); beyond it the land is generated from a per-save random seed. */
const FIXSEED=271828,BOX={x:5000,z:5000,blend:500};/* the charted Reach: x and z ±5000 */
/* ===== plan cache: the slow one-off planning (the Perch climb search, the path network) is saved after the first load.
   The key is a fingerprint of the world-generation code itself, so any change to how the world is made throws the old plan away. ===== */
const PLAN={k:'eb_plan',sig:null,d:null};
function planSig(){if(PLAN.sig)return PLAN.sig;let t=String(FIXSEED);for(const f of[colCalc,colMix,colMix0,placePlaces,planStructs,buildTrails0,trailPath,routeToPerch,addTrail])t+=String(f);let h=5381;for(let i=0;i<t.length;i++)h=((h<<5)+h+t.charCodeAt(i))|0;return PLAN.sig='p'+(h>>>0).toString(36)}
function planGet(){if(PLAN.d)return PLAN.d;try{let o=JSON.parse(localStorage.getItem(PLAN.k)||'null');if(!(o&&o.sig===planSig())&&window.__PLAN&&window.__PLAN.sig===planSig())o=window.__PLAN;PLAN.d=o&&o.sig===planSig()?o:{sig:planSig()}}catch(e){PLAN.d={sig:planSig()}}return PLAN.d}
function planPut(){try{localStorage.setItem(PLAN.k,JSON.stringify(PLAN.d))}catch(e){try{localStorage.removeItem(PLAN.k)}catch(e2){}}}
const OUTSEED=(()=>{try{const v=+localStorage.getItem('rh_outer_seed');if(v)return v}catch(e){}const v=1+Math.floor(Math.random()*899999);try{localStorage.setItem('rh_outer_seed',v)}catch(e){}return v})();
let SEED=FIXSEED;const S_FIX=FIXSEED%9973,S_RND=OUTSEED%9973;let S_=S_FIX;
function vn(x,y,sc,o){const X=x/sc,Y=y/sc,x0=Math.floor(X),y0=Math.floor(Y),fx=X-x0,fy=Y-y0,s=t=>t*t*(3-2*t),h=(a,b)=>hs(a+o*7,b-o*13);return lerp(lerp(h(x0,y0),h(x0+1,y0),s(fx)),lerp(h(x0,y0+1),h(x0+1,y0+1),s(fx)),s(fy))}
function fbm(x,y,sc,o,oct=4){let v=0,a=1,t=0;for(let i=0;i<oct;i++){v+=vn(x,y,sc,o+i*1031)*a;t+=a;a*=.5;sc*=.5}return(v/t-.5)*1.9+.5}
function h3(x,y,z){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(z|0,1442695041)+S_*977|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
const BIO={OC:0,BE:1,PL:2,FO:3,AU:4,SW:5,DE:6,SN:7,HI:8,MO:9,VO:10,EN:11,RV:12,TG:13,MR:14,SV:15,JU:16};
const BIONAME=['Ocean','Beach','Plains','Forest','Autumn Woods','Swamp','Desert','Snowfields','Highlands','Mountains','Ashen Wastes','Enchanted Grove','River','Taiga','Moorland','Savanna','Rainforest'];
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
let FORCEVOL=null;
/* (CI is the ground-column cache; clearing it clears its older generation too) */const ciNew=()=>{const m=new Map();m.clear=function(){Map.prototype.clear.call(this);CI2=new Map()};return m};let CI2=new Map(),CI=ciNew();const THR={};
/* realistic world: continents, mountain ranges (ridged noise), broad climate bands that change slowly over hundreds of blocks */
function raw(x,z){return[fbm(x,z,1800,S_,4),fbm(x,z,2100,S_+50,4),fbm(x,z,900,S_+90,4),fbm(x,z,140,S_+120,3),fbm(x,z,700,S_+300,3)]}
function calib(){const rng=mkRng(SEED+5),F=[[],[],[],[],[]];for(let i=0;i<6000;i++){const a=rng()*TAU,r=Math.sqrt(rng())*5000,v=raw(Math.cos(a)*r,Math.sin(a)*r);v.forEach((q,j)=>F[j].push(q))}F.forEach(a=>a.sort((p,q)=>p-q));const P=(j,q)=>F[j][Math.floor(q*(F[j].length-1))];
 Object.assign(THR,{cO:P(0,.1),t05:P(1,.04),t95:P(1,.96),mD:P(2,.5),mW:P(2,.85),fF:P(3,.45),m55:P(4,.55),m90:P(4,.9)})}
const MAIN_R=215,MAIN_B=260;
const ZN={woods:{x:-120,z:-74,r:52},oak:{x:-90,z:-52,r:15},maple:{x:-158,z:-44,r:16},yew:{x:-142,z:-134,r:17},magic:{x:-186,z:-94,r:9},lake:{x:-104,z:106,r:28},quarry:{x:122,z:-98,r:30},farm:{x:92,z:88,r:22},grave:{x:164,z:22,r:12},gob:{x:8,z:-164,r:16},spider:{x:-184,z:-12,r:14}};
const zd=(z_,x,y)=>Math.hypot(x-z_.x,y-z_.z);
function mainCol(x,z,d){let h=TH+(fbm(x,z,45,S_+600,3)-.5)*6,b=BIO.PL,zone=null;for(const k of['farm','grave','gob']){const dd=zd(ZN[k],x,z);if(dd<ZN[k].r+8)h=lerp(h,TH,smooth(ZN[k].r+8,ZN[k].r,dd))}
 const dw=zd(ZN.woods,x,z);if(dw<ZN.woods.r||zd(ZN.yew,x,z)<ZN.yew.r||zd(ZN.maple,x,z)<ZN.maple.r||zd(ZN.spider,x,z)<ZN.spider.r){b=BIO.FO;zone='woods'}
 if(zd(ZN.maple,x,z)<ZN.maple.r){b=BIO.AU;zone='maple'}if(zd(ZN.yew,x,z)<ZN.yew.r)zone='yew';if(zd(ZN.oak,x,z)<ZN.oak.r)zone='oak';if(zd(ZN.spider,x,z)<ZN.spider.r)zone='spider';if(zd(ZN.magic,x,z)<ZN.magic.r){b=BIO.FO;zone='magic'}
 const dq=zd(ZN.quarry,x,z);if(dq<ZN.quarry.r+6){const k=smooth(ZN.quarry.r+6,ZN.quarry.r*.4,dq);h=lerp(h,SEA+1.2,k);if(dq<ZN.quarry.r){b=BIO.HI;zone='quarry'}}
 const dl=zd(ZN.lake,x,z)+(vn(x,z,9,S_+77)-.5)*6;if(dl<ZN.lake.r+12){if(dl<ZN.lake.r){h=SEA-2-(1-dl/ZN.lake.r)*5;b=BIO.RV;zone='lake'}else{h=lerp(SEA+1,h,smooth(ZN.lake.r,ZN.lake.r+12,dl));if(dl<ZN.lake.r+5){b=BIO.SW;zone='shore'}}}
 if(zd(ZN.farm,x,z)<ZN.farm.r)zone='farm';if(zd(ZN.grave,x,z)<ZN.grave.r)zone='grave';if(zd(ZN.gob,x,z)<ZN.gob.r)zone='gob';
 return{h,b,zone}}
/* ===== The Far Reach: seven broad zones by latitude (north = -Z). Data-driven so the bands are easy to retune. ===== */
const ZK=.5;/* zone layout scale: the seven zones fit inside z ±5000 */
const MARKET=[[55,'furs'],[35,'veg'],[125,'bread'],[145,'cloth'],[305,'meat'],[325,'fish']];
const ZONES=[{id:1,n:'Far North',c:-8800*ZK,T:-21},{id:2,n:'Northern Wilds',c:-6200*ZK,T:-8},{id:3,n:'Northern Marches',c:-3600*ZK,T:3},{id:4,n:'Heartlands',c:0,T:12},{id:5,n:'Southern Lowlands',c:3600*ZK,T:20},{id:6,n:'Wild South',c:6200*ZK,T:25},{id:7,n:'Far South & Islands',c:8800,T:28}];
const ZEDGE=[-7500,-4900,-2300,2300,4900,7500].map(v=>v*ZK);/* zone boundaries along Z, blurred by noise so biomes blend */
const WORLD={halfW:2100,north:-3700,south:3500};/* natural edges: ocean beyond these */
function zz_(x,z){return z+(fbm(x,z,1100,S_+700,2)-.5)*520}
function zoneOf(x,z){const q=zz_(x,z);let i=0;while(i<ZEDGE.length&&q>ZEDGE[i])i++;return ZONES[i]}
const MKZ=[.14,.14,.07,-.02,0,.03,0];function mkAt(x,z){const q=zz_(x,z);if(q<=ZONES[0].c)return MKZ[0];if(q>=ZONES[6].c)return MKZ[6];for(let i=0;i<6;i++){const a=ZONES[i],b=ZONES[i+1];if(q<=b.c)return lerp(MKZ[i],MKZ[i+1],smooth(a.c,b.c,q))}return 0}
function climT(x,z){const q=zz_(x,z);let t;if(q<=ZONES[0].c)t=ZONES[0].T;else if(q>=ZONES[6].c)t=ZONES[6].T;else{for(let i=0;i<6;i++){const a=ZONES[i],b=ZONES[i+1];if(q<=b.c){t=lerp(a.T,b.T,(q-a.c)/(b.c-a.c));break}}}return t+(fbm(x,z,1500,S_+710,2)-.5)*5}
/* ===== Main north-south trail: a graded route with a guaranteed passable profile (never a cliff or dead end) ===== */
const TRAIL={zN:-3585,zS:2960,w:2.2,cut:16};
function trailX(z){return(62*Math.sin(z/900)+24*Math.sin(z/310+1))*smooth(110,420,Math.abs(z))}
/* trail profile: sampled from the real terrain, smoothed, then gradient-limited so the route always stays walkable */
let RPROF=null,NOTRAIL=0;const RSTEP=4;
function buildTrailProfile(){RPROF=null;NOTRAIL=1;CI.clear();const n=Math.ceil((TRAIL.zS-TRAIL.zN)/RSTEP)+1,a=new Float32Array(n);
 for(let i=0;i<n;i++){const z=TRAIL.zN+i*RSTEP;let h=0,k=0;for(const dx of[-3,0,3]){h+=Math.max(SEA+3,col(Math.round(trailX(z)+dx),z).h);k++}a[i]=h/k}
 for(let pass=0;pass<3;pass++){const b=a.slice();for(let i=0;i<n;i++){let s=0,c=0;for(let j=-4;j<=4;j++){const q=i+j;if(q>=0&&q<n){s+=b[q];c++}}a[i]=s/c}}
 const g=.32*RSTEP;for(let i=1;i<n;i++)a[i]=clamp(a[i],a[i-1]-g,a[i-1]+g);for(let i=n-2;i>=0;i--)a[i]=clamp(a[i],a[i+1]-g,a[i+1]+g);
 for(let i=0;i<n;i++){const z=TRAIL.zN+i*RSTEP;a[i]+=44*Math.exp(-Math.pow((z+3050)/260,2));/* the long climb to Three Fingers Lookout */a[i]=lerp(TH,a[i],smooth(62,170,Math.abs(z)))}
 a[0]=SEA+3;for(let i=1;i<n;i++)a[i]=Math.min(a[i],a[i-1]+g*.9);/* the trail descends to Frosthook's harbour */
 /* anchor at town level and limit the grade outward in both directions */const i0=Math.round((0-TRAIL.zN)/RSTEP);for(let i=0;i<n;i++)if(Math.abs(TRAIL.zN+i*RSTEP)<66)a[i]=TH;for(let i=i0-1;i>=0;i--)a[i]=clamp(a[i],a[i+1]-g,a[i+1]+g);for(let i=i0+1;i<n;i++)a[i]=clamp(a[i],a[i-1]-g,a[i-1]+g);
 NOTRAIL=0;CI.clear();RPROF=a}
function trailH(z){if(RPROF){const f=(clamp(z,TRAIL.zN,TRAIL.zS)-TRAIL.zN)/RSTEP,i=Math.floor(f),t=f-i;const a=RPROF[Math.min(i,RPROF.length-1)],b=RPROF[Math.min(i+1,RPROF.length-1)];return a+(b-a)*t}return trailH0(z)}
function trailH0(z){const a=Math.abs(z);let p=SEA+7+(fbm(0,z,520,S_+760,2)-.5)*22+26*smooth(-1300,-2300,z)+38*Math.exp(-Math.pow((z+3050)/400,2))+8*smooth(1500,2200,z)-6*smooth(2500,2900,z);return lerp(TH,Math.max(SEA+4,p),smooth(62,170,a))}
/* named places along the route (easy to move: change z / side / offset) */
const PLACES=[{id:'heatherfold',n:'Heatherfold',tz:-1600,zone:3,bio:BIO.MR},{id:'pineglass',n:'Pineglass',tz:-2900,zone:2,bio:BIO.TG,river:1},{id:'perch',n:'Three Fingers Lookout',tz:-3950,zone:1,bio:BIO.MO,small:1,peak:1},
 {id:'frosthook',n:'Frosthook',tz:-4550,zone:1,bio:BIO.SN,coast:1},{id:'redwater',n:'Redwater Crossing',tz:1650,zone:5,bio:BIO.PL,river:1},{id:'greenfall',n:'Greenfall',tz:3000,zone:6,bio:BIO.JU},{id:'tideglass',n:'Tideglass Key',tz:4500,zone:7,bio:BIO.BE,island:1}];
const ROUTE_CAIRNS=[],ROUTE_PTS=[];const MINOR=[];const BEDS=[];let SKEL=null;const GIANTP=new Map((()=>{try{return JSON.parse(localStorage.getItem('rh_giantp')||'[]')}catch(e){return[]}})());const GTOP={yew:5.15,oak:4.6,maple:4.4,tree:4.1,pine:5.2,jungle:7.6,willow:3.9,acacia:3.5};
function placePlaces(){const rng=mkRng(FIXSEED+77);ROUTE_CAIRNS.length=0;PLACES.forEach(p=>{p.x=null;p.z0=null;p.raised=0});
 const flatAt=(x,z,r)=>{let lo=1e9,hi=-1e9;for(let dz=-r;dz<=r;dz+=r/2)for(let dx=-r;dx<=r;dx+=r/2){const c=col(Math.round(x+dx),Math.round(z+dz));lo=Math.min(lo,c.h);hi=Math.max(hi,c.h)}return[lo,hi]};
 for(const p of PLACES){let best=null,bs=-1e9;const cx=(rng()-.5)*(p.peak?500:3600),cz=p.tz+(rng()-.5)*(p.peak?200:600);
  for(let k=0;k<(p.peak?900:260);k++){const a=rng()*TAU,r=Math.sqrt(rng())*(p.peak?1400:900),x=Math.round(cx+Math.cos(a)*r),z=Math.round(cz+Math.sin(a)*r*.6);const c=col(x,z);
   if(p.island)continue;/* islands are placed separately, below */
   if(c.h<SEA+2)continue;
   if(p.peak){if(c.b!==BIO.MO)continue;const sc=c.h-Math.abs(z-p.tz)*.01;(p.cands=p.cands||[]).push({x,z,h:c.h,sc});if(sc>bs){bs=sc;best={x,z,h:c.h}}continue}
   const[lo,hi]=flatAt(x,z,16);if(hi-lo>7)continue;let sc=-(hi-lo)-Math.abs(c.h-SEA-8)*.15+rng()*2;
   if(p.coast||p.river){let w=0;for(let i=0;i<8;i++){const q=col(Math.round(x+Math.cos(i/8*TAU)*60),Math.round(z+Math.sin(i/8*TAU)*60));if(q.h<SEA)w++}sc+=w?6+w:-8}
   if(c.b===BIO.MO||c.b===BIO.HI)sc-=6;if(sc>bs){bs=sc;best={x,z}}}
  if(p.island){/* a key: a little island in shallow sea, a short raft trip off the coast */const ir=mkRng(FIXSEED+913);for(let k=0;k<6000;k++){const x=Math.round((ir()-.5)*7000),z=Math.round(p.tz+(ir()-.5)*1600);const c=col(x,z);if(c.b!==BIO.OC||c.h>SEA-3||c.h<SEA-40)continue;
    let land=1e9;for(let a=0;a<16&&land>60;a++)for(let r=60;r<=340;r+=20){const q=col(Math.round(x+Math.cos(a/16*TAU)*r),Math.round(z+Math.sin(a/16*TAU)*r));if(q.h>=SEA){land=Math.min(land,r);break}}
    if(land<110||land>340)continue;const sc=-Math.abs(z-p.tz)*.004-Math.abs(land-180)*.01-Math.abs(c.h-(SEA-10))*.03+ir()*.5;if(sc>bs){bs=sc;best={x,z}}}}
  if(!best)best={x:Math.round(cx),z:Math.round(cz)};p.x=best.x;p.z=best.z;
  if(p.peak){p.cands=(p.cands||[]).sort((a,b)=>b.sc-a.sc);}
  if(p.peak){/* climb to the true local summit */for(let it=0;it<200;it++){let bx=p.x,bz=p.z,bh=col(p.x,p.z).h;for(let dz=-16;dz<=16;dz+=4)for(let dx=-16;dx<=16;dx+=4){const h=col(p.x+dx,p.z+dz).h;if(h>bh){bh=h;bx=p.x+dx;bz=p.z+dz}}if(bx===p.x&&bz===p.z)break;p.x=bx;p.z=bz}best.h=col(p.x,p.z).h}
  if(p.island||p.coast)p.y=SEA+3;else if(p.peak){p.y=Math.min(HY-14,best.h+1)}else{const[lo,hi]=flatAt(p.x,p.z,12);p.y=Math.round((lo+hi)/2)}}
 {const p=PLACES.find(q=>q.id==='perch');const pc=planGet().perch;if(pc){p.x=pc.x;p.z=pc.z;p.y=pc.y;ROUTE_PTS.length=0;ROUTE_PTS.push(...pc.pts);ROUTE_CAIRNS.length=0;ROUTE_CAIRNS.push(...pc.cairns);p.cands=null}else{const tried=[];const climb=(x,z)=>{for(let it=0;it<200;it++){let bx=x,bz=z,bh=col(x,z).h;for(let dz=-16;dz<=16;dz+=4)for(let dx=-16;dx<=16;dx+=4){const h=col(x+dx,z+dz).h;if(h>bh){bh=h;bx=x+dx;bz=z+dz}}if(bx===x&&bz===z)break;x=bx;z=bz}return{x,z,h:col(x,z).h}};
  let ok=false;for(const cd of(p.cands||[]).slice(0,40)){const t=climb(cd.x,cd.z);if(tried.some(q=>Math.hypot(q.x-t.x,q.z-t.z)<30))continue;tried.push(t);p.x=t.x;p.z=t.z;p.y=Math.min(HY-14,t.h+1);if(routeToPerch(true)){ok=true;break}if(tried.length>=10)break}
  if(!ok&&tried.length){const t=tried[0];p.x=t.x;p.z=t.z;p.y=Math.min(HY-14,t.h+1);routeToPerch(false)}p.cands=null;planGet().perch={x:p.x,z:p.z,y:p.y,pts:ROUTE_PTS.slice(),cairns:ROUTE_CAIRNS.slice()};planPut()}}}
/* a natural, walkable route from the valley floor up to the Perch, found by searching the real terrain (slope-limited), marked with cairns */
function routeToPerch(strict){const p=PLACES.find(q=>q.id==='perch');if(!p||p.x==null)return false;const G=2,R=210,N=R*2/G+1,ix=(x)=>Math.round((x-p.x+R)/G),H=new Float32Array(N*N);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=p.x-R+i*G,z=p.z-R+j*G;const c=col(x,z);H[j*N+i]=c.h<SEA?1e4:c.h}
 /* start: lowest edge cell that's dry */let st=-1,sh=1e9;for(let k=0;k<N;k++)for(const[i,j]of[[k,0],[k,N-1],[0,k],[N-1,k]]){const v=H[j*N+i];if(v<sh&&v>SEA){sh=v;st=j*N+i}}
 const goal=ix(p.z)*N+ix(p.x),D=new Float32Array(N*N).fill(1e9),from=new Int32Array(N*N).fill(-1),done=new Uint8Array(N*N);/* binary heap of [dist,node]; every dry edge cell is a possible way in */const hp=[];const push=(d,v)=>{hp.push([d,v]);let i=hp.length-1;while(i){const q=(i-1)>>1;if(hp[q][0]<=hp[i][0])break;[hp[q],hp[i]]=[hp[i],hp[q]];i=q}};for(let k=0;k<N;k++)for(const[i,j]of[[k,0],[k,N-1],[0,k],[N-1,k]]){const v=j*N+i;if(H[v]>SEA+1&&H[v]<1e4&&D[v]>1e8){/* way in from the south (the Brackenford side) is cheapest */const d0=(N-1-j)*G*4;D[v]=d0;push(d0,v)}}
 const pop=()=>{const t=hp[0],l=hp.pop();if(hp.length){hp[0]=l;let i=0;for(;;){let m=i;const a=2*i+1,b=a+1;if(a<hp.length&&hp[a][0]<hp[m][0])m=a;if(b<hp.length&&hp[b][0]<hp[m][0])m=b;if(m===i)break;[hp[m],hp[i]]=[hp[i],hp[m]];i=m}}return t};
 const nb=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];let found=false,it_=0;
 while(hp.length&&it_<400000){it_++;const[du,u]=pop();if(done[u])continue;done[u]=1;if(u===goal){found=true;break}const ui=u%N,uj=(u/N)|0;
  for(const[a,b]of nb){const vi=ui+a,vj=uj+b;if(vi<0||vj<0||vi>=N||vj>=N)continue;const v=vj*N+vi;const run=G*Math.hypot(a,b),dh=H[v]-H[u];if(H[v]>=1e4)continue;const near=Math.hypot(vi-ix(p.x),vj-ix(p.z))<6;if(Math.abs(dh)>run*.84&&!near)continue;
   const cost=run*(1+Math.abs(dh)/run*1.5);if(D[u]+cost<D[v]){D[v]=D[u]+cost;from[v]=u;push(D[v],v)}}}
 let tgt=goal;if(!found&&strict)return false;if(!found){/* no walkable way onto that summit: pick a reachable point that is itself a local summit (nothing higher within ~14 blocks) */
  while(hp.length){const[du,u]=pop();if(done[u])continue;done[u]=1;const ui=u%N,uj=(u/N)|0;for(const[a,b]of nb){const vi=ui+a,vj=uj+b;if(vi<0||vj<0||vi>=N||vj>=N)continue;const v=vj*N+vi;const run=G*Math.hypot(a,b),dh=H[v]-H[u];if(H[v]>=1e4||Math.abs(dh)>run*.84)continue;const cost=run*(1+Math.abs(dh)/run*1.5);if(D[u]+cost<D[v]){D[v]=D[u]+cost;from[v]=u;push(D[v],v)}}}
  let bs=-1e9,bh=0;tgt=-1;for(let v=0;v<N*N;v++){if(!(D[v]<1e9)||H[v]>=1e4)continue;const vi=v%N,vj=(v/N)|0;let mx=-1e9;for(let dj=-7;dj<=7;dj+=1)for(let di=-7;di<=7;di+=1){const a=vi+di,b=vj+dj;if(a<0||b<0||a>=N||b>=N)continue;mx=Math.max(mx,H[b*N+a])}const sc=H[v]-1.5*Math.max(0,mx-H[v]);if(sc>bs){bs=sc;tgt=v;bh=H[v]}}if(tgt<0)return false;p.x=p.x-R+(tgt%N)*G;p.z=p.z-R+((tgt/N)|0)*G;p.y=Math.min(HY-14,Math.round(bh)+1)}
 ROUTE_CAIRNS.length=0;ROUTE_PTS.length=0;let v=tgt,k=0;while(v>=0){const px_=p.x-R+(v%N)*G+1,pz_=p.z-R+((v/N)|0)*G+1;ROUTE_PTS.push([px_,pz_]);if(from[v]<0)break;if(k%7===3)ROUTE_CAIRNS.push([px_,pz_]);v=from[v];k++}return true}
/* column cache in two generations: when the current one fills, it becomes the old one and a fresh one starts; anything
   still in use is copied forward on its next lookup. So the ground round you is never thrown away wholesale (the old
   single cache was smaller than the area in view at the default view distance, so it was wiped again and again). */
const CIMAX=()=>Math.max(260000,Math.round(((2*((typeof SET!=='undefined'&&SET.rd)||18)+5)**2)*256*.7));
function col(x,z){const key=x*65536+z;let c=CI.get(key);if(c)return c;c=CI2.get(key);if(!c)c=colMix(x,z);if(CI.size>CIMAX()){CI2=CI;CI=ciNew()}CI.set(key,c);return c}
function outsideW(x,z){const o=Math.max(Math.abs(x)-BOX.x,Math.abs(z)-BOX.z,0);return o<=0?0:smooth(0,BOX.blend,o)}
/* the Northern Sea: real open ocean along the whole north coast, carrying on past the edge of the map */
const NSEA={z:-4450,amp:190,blend:260};
function nCoast(x){return NSEA.z+(fbm(x,0,900,FIXSEED%9973+5511,3)-.5)*2*NSEA.amp+(fbm(x,0,160,FIXSEED%9973+5521,2)-.5)*70}
function colMix(x,z){if(z>NSEA.z+NSEA.amp+300)return colMix0(x,z);const c0=colMix0(x,z),o=nCoast(x)-z;/* o>0: out to sea */
 let tgt=Math.max(SEA-34,SEA+1-o*.2+(fbm(x,z,140,FIXSEED%9973+5531,2)-.5)*5*smooth(0,60,o));/* the land shelves gently down to the shore, then the sea floor drops away */
 if(c0.h<=tgt)return c0;let k=1;{const F=PLACES[3];if(F&&F.x!=null)k=smooth(140,300,Math.hypot(x-F.x,z-F.z))}if(k<=0)return c0;
 const c=Object.assign({},c0);c.h=Math.round(lerp(c0.h,tgt,k));if(c.h<SEA-.5){c.b=BIO.OC;c.str=0;c.flow=0}else if(c.h<SEA+2)c.b=BIO.BE;return c}
function colMix0(x,z){const w=outsideW(x,z);if(w<=0)return colCalc(x,z);S_=S_RND;const b=colCalc(x,z);S_=S_FIX;if(w>=1)return b;const a=colCalc(x,z);const c=Object.assign({},w<.5?a:b);c.h=Math.round(lerp(a.h,b.h,w));c.str=0;c.flow=c.b===BIO.RV?1:0;return c}
function colCalc(x,z){let c;
 const d=Math.hypot(x,z);const[cont,tn,mn,fn,mt]=raw(x,z);
 /* climate: one smooth temperature field (°C at sea level), so snowfields fade gradually into temperate land */
 let T=climT(x,z);const Z_=zoneOf(x,z).id;
 /* terrain */
 let land=Math.max(smooth(THR.cO-.02,THR.cO+.05,cont),smooth(1100,650,d));/* southern archipelago: the land breaks into islands */if(z>7400){const isl=smooth(.56,.63,fbm(x,z,300,S_+740,3));land=Math.min(land,lerp(1,isl,smooth(7400,8200,z)))}/* Tideglass Key's island is shaped further down, with the town */const FH=PLACES[3];
 const jt=(fbm(x,z,55,S_+910,2)-.5)*.07,jT=(fbm(x,z,70,S_+920,2)-.5)*5;const mk=mkAt(x,z);/* blended across zone borders (a hard switch here made long straight cliffs) */let M=smooth(THR.m55-mk,THR.m90-mk,mt);M*=smooth(700,1800,d);/* the Heartlands around Brackenford stay open and gently rolling; mountains start well beyond *//* mountains ring the home valley */
 const wx_=x+(fbm(x,z,400,S_+350,2)-.5)*260,wz_=z+(fbm(x,z,400,S_+360,2)-.5)*260;const rr_=(v,e)=>clamp(1+e-Math.sqrt((v*2-1)*(v*2-1)+e*e),0,1);/* ridge with a rounded crest instead of a sharp cusp */const rd=rr_(fbm(wx_,wz_,820,S_+330,3),.2),rd2=rr_(fbm(wx_,wz_,260,S_+340,3),.24);
 const lx_=x+(fbm(x,z,300,S_+430,2)-.5)*180,lz_=z+(fbm(x,z,300,S_+440,2)-.5)*180;const low=SEA+4+(fbm(lx_,lz_,230,S_+400,3)-.5)*20+(fbm(lx_,lz_,70,S_+410,2)-.5)*6+Math.pow(fbm(x,z,500,S_+450,2),3)*18;
 const mh=M*(8+Math.pow(rd,1.45)*(55+75*M)+Math.pow(rd2,2.2)*18*M+(fbm(x,z,110,S_+420,2)-.5)*9);
 let h=lerp(SEA-6-(1-land)*14,low+mh,land);if(h>172)h=172+(h-172)*.55;/* soften the highest summits so they stay under the sky limit */const det=(fbm(x,z,20,S_+7,2)-.5)*(1.5+M*.8);h+=det;
 const alt=h-SEA;let b;
 if(h<SEA-.5)b=BIO.OC;else if(land<.9&&alt<2)b=BIO.BE;
 else if(alt+jT*3>62||(M>.55&&alt+jT*3>46))b=BIO.MO;else if(M>.3&&alt+jT*2>20)b=BIO.HI;
 else if(Z_===1)b=BIO.SN;/* (thresholds below are jittered so edges meander) */
 else if(Z_===2)b=T+jT<-11?BIO.SN:BIO.TG;
 else if(Z_===3)b=fn+jt>THR.fF+.04?BIO.FO:BIO.MR;
 else if(Z_===4){if(mn+jt>THR.mW&&alt<9&&M<.2)b=BIO.SW;else if(fn+jt>THR.fF)b=T+jT>4&&T+jT<10?BIO.AU:BIO.FO;else b=BIO.PL}
 else if(Z_===5){if(mn+jt>THR.mW-.02&&alt<9&&M<.25)b=BIO.SW;else if(mn+jt<THR.mD-.06)b=BIO.SV;else if(fn+jt>THR.fF)b=BIO.FO;else b=BIO.PL}
 else if(Z_===6){if(mn+jt>THR.mW-.03&&alt<9)b=BIO.SW;else if(alt>24||fn+jt>THR.fF+.05)b=BIO.JU;else b=BIO.SV}
 else{if(mn+jt>THR.mW-.04&&alt<6)b=BIO.SW;else b=BIO.JU}
 if(b===BIO.SW)h=SEA+1+(h-SEA-1)*.15;
 /* rivers and highland streams */let str=0;const qx=x+(fbm(x,z,160,S_+270,2)-.5)*90,qz=z+(fbm(x,z,160,S_+280,2)-.5)*90;/* meanders */const r=fbm(qx,qz,1250,S_+260,4),rv=Math.abs(r-.5);let dist=1e9;if(rv<.06&&land>.97){const gx=fbm(qx+1,qz,1250,S_+260,4)-r,gz=fbm(qx,qz+1,1250,S_+260,4)-r;dist=rv/Math.max(1e-5,Math.hypot(gx,gz));/* fade out smoothly instead of a hard cut (that cut made sheer walls) */dist+=smooth(.03,.06,rv)*40}/* blocks from the centreline */
 /* the wetlands and rainforest have a second, denser river network */if(land>.97&&z>ZEDGE[3]-300){const r2=fbm(qx,qz,760,S_+291,4),rv2=Math.abs(r2-.5);if(rv2<.06){const gx2=fbm(qx+1,qz,760,S_+291,4)-r2,gz2=fbm(qx,qz+1,760,S_+291,4)-r2;dist=Math.min(dist,rv2/Math.max(1e-5,Math.hypot(gx2,gz2))*1.25+smooth(.03,.06,rv2)*40)}}
 if(land>.97&&d>MAIN_B-20){const lowK=smooth(26,10,alt);/* rivers carve valleys in the lowlands, fading out with height instead of switching off */if(lowK>0&&dist<9+lowK*6){const k=smooth(9+lowK*6,3,dist)*lowK;h=Math.min(h,lerp(h,SEA-2.5,k));/* only ever lowers: rivers don't build ridges across lake and sea floors */if(h<SEA)b=BIO.RV}
  if(false&&lowK<.5&&dist<1.25){/* stepped highland streams removed: fewer, cleaner rivers */const st=b===BIO.MO?6:4,L=Math.floor((Math.floor(h)-1)/st)*st;str=L;h=L-1}}/* stepped channel: pools with falls between terraces */
 let main=0,zone=null;if(d<MAIN_B){const mc=mainCol(x,z,d);const k=smooth(MAIN_B,MAIN_R,d);h=lerp(h,mc.h,k);T=lerp(T,13,k);if(k>.5)str=0;if(d<(MAIN_R+MAIN_B)/2){b=mc.b;zone=mc.zone;main=1}}
 {const dc=Math.max(Math.abs(x),Math.abs(z));if(dc<98){const k=smooth(98,66,dc);h=lerp(h,TH,k);if(dc<80){b=BIO.PL;zone=dc<=63?'town':zone}}}
 if(FH.x!=null){const fd=Math.hypot(x-FH.x,(z-FH.z)*.7);if(fd<240){h=lerp(h,z<FH.z-30?SEA-6:SEA+3,smooth(240,70,fd));if(h<SEA&&!main)b=BIO.OC}}/* Frosthook's fjord */

 for(const s of STRUCTS)if(s.spire&&Math.abs(x-s.x)<210&&Math.abs(z-s.z)<210){/* Three Fingers Lookout: the whole summit is reshaped into a peak that falls away from the hut,
    steep and broken behind it, with a rounded rocky spur running up to the door that carries the path; two lesser fingers stand behind */
   const px=x-s.x,pz=z-s.z,dd=Math.hypot(px,pz),T=s.y;
   if(dd<=5.2){h=T;str=0}else{const al=px*s.ux+pz*s.uz,cr=-px*s.uz+pz*s.ux,cs=al/dd;const ang=Math.atan2(pz,px),an=fbm(Math.cos(ang)*60+900,Math.sin(ang)*60,30,S_+57,2),L=(8+15*clamp((cs+.2)/1.1,0,1))*(.5+1.1*an);
    const jit=(fbm(x,z,11,S_+55,2)-.5)*4*Math.min(1,(dd-3.6)/10)+(h3(x,77,z)-.5)*.6;
    /* arêtes, gullies and buttresses: sharp ridged noise at two scales plus warped spurs radiating from the top, all fading in below the summit */
    const r1=1-Math.abs(fbm(x,z,38,S_+61,3)*2-1),r2=1-Math.abs(fbm(x,z,15,S_+62,2)*2-1),wp=fbm(x,z,50,S_+58,2);
    const relief=(r1*r1*22+r2*r2*10-13+(Math.abs(Math.sin(ang*4.5+wp*6))-.6)*12)*clamp((dd-4)/14,0,1)*Math.max(.35,1-dd/180);
    const F_=T-52+(fbm(x,z,70,S_+59,2)-.5)*10;let f=F_+(T-F_)*Math.exp(-(dd-3.6)/L)+jit+relief;
    if(al>0){const off=Math.sin(al/16)*2.4*Math.min(1,al/12),pp=Math.abs(cr-off);f=Math.max(f,T-.74*Math.max(0,al-3.4)-1.05*Math.max(0,pp-1.9)+(pp>1.9?jit*.5+relief*Math.min(1,(pp-1.9)/4)*.8:0))}
    for(const[ox,oz,ht,r,sl]of s.fing){const d2=Math.hypot(x-ox,z-oz)+jit*.3;if(d2<30)f=Math.max(f,ht-Math.max(0,d2-r)*sl+(d2>r?relief*.4:0))}
    const E=T-(dd-3.6)*(1.35-.6*clamp(cs,0,1));const nh=Math.min(f,Math.max(h,E));if(nh!==h){h=nh;str=0}}}
 for(const s of STRUCTS)if(s.isle&&Math.abs(x-s.x)<s.r+90&&Math.abs(z-s.z)<s.r+90){/* the key: a round island, a sandy rim and palms, shelving into the sea */const dd=Math.hypot(x-s.x,z-s.z)+(fbm(x,z,40,S_+611,2)-.5)*26,R=s.r+30;if(dd<R+50){const top=s.y,k=smooth(R+50,R-6,dd);const ih=dd<R?lerp(SEA+1,top,smooth(R,s.r+4,dd)):lerp(h,SEA-2,smooth(R+50,R,dd));h=dd<R?Math.max(h,ih):h<SEA?Math.min(SEA-2,Math.max(h,ih)):h;if(dd<R)b=dd<s.r+4?(s.bio??BIO.BE):BIO.BE;str=0}continue}
 for(const s of STRUCTS)if(s.flat&&!s.isle&&Math.abs(x-s.x)<=s.r+6&&Math.abs(z-s.z)<=s.r+6){const dd=Math.max(Math.abs(x-s.x),Math.abs(z-s.z));const k=smooth(s.r+6,s.r,dd);h=lerp(h,s.y,k);if(dd<=s.r&&s.bio!=null)b=s.bio;str=0}
 const Tl=T-Math.max(0,h-SEA-10)*.14;const cold=!main&&Tl<-1;const zone_=Z_;
 c={b,h:Math.round(h),t:tn,m:mn,f:fn,v:0,e:cont,d,cold,zone,main,T,Tl,M,str,Z:zone_,flow:str||b===BIO.RV?1:0,trail:0};return c}

/* ===================== Structures ===================== */
const STRUCTS=[];const AGPTS=[[36,24,1],[39,22,2],[42,19,3],[45,19,4],[48,22,3],[48,26,2],[46,29,2],[43,31,1]];
function findSpot(dmin,dmax,okB,seed){const rng=mkRng(SEED+seed);for(let k=0;k<400;k++){const a=rng()*TAU,r=dmin+rng()*(dmax-dmin),x=Math.round(Math.cos(a)*r),z=Math.round(Math.sin(a)*r);const c=col(x,z);if(okB.includes(c.b)&&c.h>SEA)return{x,z,y:c.h}}return null}
function planStructs(){STRUCTS.length=0;CI.clear();calib();placePlaces();CI.clear();
 STRUCTS.push({kind:'town',n:'Brackenford',x:0,z:0,r:62,y:TH});
 const Z=(kind,n,zn,r,br)=>STRUCTS.push({kind,n,x:zn.x,z:zn.z,r,br,y:TH,zone:1});
 Z('grave','Old Graveyard',ZN.grave,10,12);Z('gob','Abandoned Village',ZN.gob,12,15);Z('docks','Mirror Lake Docks',{x:ZN.lake.x+ZN.lake.r-2,z:ZN.lake.z},0,28);Z('quarryz','Ironvale Quarry',ZN.quarry,0,34);Z('farmz','Brackenford Farm',ZN.farm,0,18);Z('woodsz','Elder Woods',ZN.woods,0,62);Z('magicz','Mystic Glade',ZN.magic,0,16);
 const add=(kind,n,p,r,extra={})=>{if(p){const s=Object.assign({kind,n,x:p.x,z:p.z,y:p.y,r,flat:1},extra);STRUCTS.push(s);CI.clear();return s}};
 for(const pl of PLACES){const sp=pl.id==='perch';const S={kind:pl.small?'perch':'village',n:pl.n,id:pl.id,x:pl.x,z:pl.z,y:pl.y,r:pl.small?5:17,flat:sp?0:1,bio:pl.small?null:pl.bio,place:pl,isle:pl.island?1:0};
  if(sp&&!pl.raised){/* raise the hut onto its finger, 12 blocks above the summit; the ridge heads off towards where the climbing route arrives */pl.raised=1;pl.y=Math.min(HY-6,pl.y+12);S.y=pl.y;
   const q=ROUTE_PTS[Math.min(9,ROUTE_PTS.length-1)]||[pl.x,pl.z+10];let ux=q[0]-pl.x,uz=q[1]-pl.z;const L=Math.hypot(ux,uz)||1;ux/=L;uz/=L;
   Object.assign(S,{spire:1,ux,uz,fing:[[pl.x-ux*7+uz*7,pl.z-uz*7-ux*7,pl.y-4,1.6,3.2],[pl.x-ux*8-uz*6,pl.z-uz*8+ux*6,pl.y-7,1.4,3.2],[pl.x-ux*24+uz*14,pl.z-uz*24-ux*14,pl.y-13,3,1.5]]})
  /* the last stretch of the climb runs straight up the spur's crest */{const nx=-uz,nz=ux,top=[];for(let a=3.6;a<=62;a+=2){const off=Math.sin(a/16)*2.4*Math.min(1,a/12);top.push([Math.round(pl.x+ux*a+nx*off),Math.round(pl.z+uz*a+nz*off)])}
    const k=ROUTE_PTS.findIndex(q=>Math.hypot(q[0]-pl.x,q[1]-pl.z)>66);const rest=k>=0?ROUTE_PTS.slice(k):[];ROUTE_PTS.length=0;ROUTE_PTS.push(...top,...rest);
    /* a climber who fell: at the foot of the spur, right of the path as you climb, seen from the hut's windows */SKEL=[Math.round(pl.x+ux*30+uz*10),Math.round(pl.z+uz*30-ux*10),Math.atan2(ux,uz)+.8];
    for(let c=ROUTE_CAIRNS.length-1;c>=0;c--)if(Math.hypot(ROUTE_CAIRNS[c][0]-pl.x,ROUTE_CAIRNS[c][1]-pl.z)<70)ROUTE_CAIRNS.splice(c,1);for(const a of[16,32,48]){const q=top[Math.round((a-3.6)/2)];ROUTE_CAIRNS.push([q[0]+2,q[1]])}}}STRUCTS.push(S)}
 /* scattered homesteads, hunters' camps and old Waymark huts across the charted Reach */{const rng=mkRng(FIXSEED+99),names=['Ashby Croft','Fenwick Farm','Holloway','Briar Steading','Coldwater Croft','Hartley\'s','Low Moss','Greyfield','Oakhanger','Thorncombe','Redmire','Whinfell','Kettle Hollow','Saltmarsh Farm','Pell\'s Holding','Larchgate'];let ni=0;
  for(let k=0;k<520&&MINOR.length<80;k++){const x=Math.round((rng()-.5)*9400),z=Math.round((rng()-.5)*9400);if(Math.hypot(x,z)<420)continue;const c=col(x,z);if(c.h<SEA+2||c.b===BIO.MO)continue;let lo=1e9,hi=-1e9;for(const[dx,dz]of[[-6,-6],[6,-6],[-6,6],[6,6],[0,0]]){const q=col(x+dx,z+dz).h;lo=Math.min(lo,q);hi=Math.max(hi,q)}if(hi-lo>3)continue;
   if(STRUCTS.some(s=>Math.hypot(s.x-x,s.z-z)<300))continue;const r=rng(),kind=r<.4&&c.Z>=3&&c.Z<=6?'homestead':r<.72?'camp':'waymark';const s={kind,n:kind==='homestead'?names[ni++%names.length]:kind==='waymark'?'Waymark hut':'Hunters\' camp',x,z,y:Math.round((lo+hi)/2),r:kind==='camp'?4:6,flat:1,minor:1,ruined:kind==='waymark'&&rng()<.55};STRUCTS.push(s);MINOR.push(s)}}
 /* whalers' lookouts on the northern coasts, each watching a stretch of deep open water */{const L=[];
  for(let z=-4950;z<=ZEDGE[1];z+=40)for(let x=-4900;x<=4900;x+=50){const c=col(x,z);if(c.h<SEA+1||c.h>SEA+20||c.b===BIO.MO)continue;let lo=1e9,hi=-1e9;for(const[dx,dz]of[[-5,-5],[5,-5],[-5,5],[5,5]]){const q=col(x+dx,z+dz).h;lo=Math.min(lo,q);hi=Math.max(hi,q)}if(hi-lo>6||lo<SEA+1)continue;
   let best=null;for(let a=0;a<8;a++){const ux=Math.cos(a*Math.PI/4),uz=Math.sin(a*Math.PI/4);let n=0;for(const r of[25,45,70,110]){const q=col(Math.round(x+ux*r),Math.round(z+uz*r));if(q.b===BIO.OC&&q.h<SEA-10&&z+uz*r<nCoast(x+ux*r))n++}if(n>=2&&(!best||n>best.n))best={n,ux,uz}}
   if(best)L.push({x,z,y:Math.round((lo+hi)/2),ux:best.ux,uz:best.uz})}
  const pick=[],names=['Sigrid\'s Lookout','Hvalnes Watch','Blowhole Point','Ivers\' Lookout','Greyback Watch','Storm Gull Lookout'];for(const c of L){if(pick.length>=6)break;if(pick.some(p=>Math.hypot(p.x-c.x,p.z-c.z)<700)||STRUCTS.some(s=>Math.hypot(s.x-c.x,s.z-c.z)<120))continue;pick.push(c)}
  pick.forEach((c,i)=>{/* the whale grounds this lookout watches: far out along its open-water bearing */let g={x:Math.round(c.x+c.ux*160),z:Math.round(c.z+c.uz*160)};for(let r=420;r>=160;r-=20){const gx=Math.round(c.x+c.ux*r),gz=Math.round(c.z+c.uz*r),q=col(gx,gz);if(q.b===BIO.OC&&q.h<SEA-12&&gz<nCoast(gx)){g={x:gx,z:gz};break}}
   const s={kind:'lookout',n:names[i%names.length],x:c.x,z:c.z,y:c.y,r:5,flat:1,minor:1,face:Math.atan2(c.ux,c.uz),ground:g,li:i};STRUCTS.push(s);MINOR.push(s)});CI.clear()}
 buildTrails();
 add('keep','Outlaws\' Keep',findSpot(290,390,[BIO.PL,BIO.FO,BIO.AU,BIO.HI,BIO.DE],4),10);
 ROADS.length=0;ROADS.push([-64,-16,-88,-36],[-88,-36,-116,-70],[-116,-70,-150,-46],[-116,-70,-138,-122],[0,64,-34,88],[-34,88,-70,100],[0,64,30,78],[30,78,76,86],[64,0,92,-34],[92,-34,108,-74],[64,0,150,20],[0,-64,8,-146],[-88,-36,-170,-12]);
 /* no long roads: beyond the valley it's wilderness */}

const ROADS=[];
/* ===== trail network: winding paths between settlements; wide and clear near Brackenford, thinner and fainter further out, half-overgrown in the rainforest ===== */
const TRAILS=[],TGRID=new Map(),TCELL=64;
function trailWalk(ax,az,bx,bz,seed){const pts=[[ax,az]];let x=ax,z=az,head=Math.atan2(bz-az,bx-ax);const step=24;let guard=0;
 while(Math.hypot(bx-x,bz-z)>step*1.2&&guard++<900){const want=Math.atan2(bz-z,bx-x);const wob=(fbm(x,z,260,seed,2)-.5)*1.3;let best=null,bc=1e9;
  for(let k=-3;k<=3;k++){const a=head+k*.3;const nx=x+Math.cos(a)*step,nz=z+Math.sin(a)*step;const c=col(Math.round(nx),Math.round(nz)),c0=col(Math.round(x),Math.round(z));
   let cost=Math.abs(((a-want-wob+Math.PI*3)%(Math.PI*2))-Math.PI)*14+Math.abs(c.h-c0.h)*2.2;/* no climbing cliffs: check the ground along the step */{let mx=0,ph=c0.h,wet=0;for(let q=1;q<=6;q++){const hq=col(Math.round(x+(nx-x)*q/6),Math.round(z+(nz-z)*q/6)).h;if(hq<SEA){wet++;continue}mx=Math.max(mx,Math.abs(hq-ph));ph=hq}if(mx>2.5)cost+=600;else if(mx>1.6)cost+=60;if(wet>=3)cost+=500;else if(wet)cost+=30}if(c.h<SEA+1)cost+=900;/* never end a step in water: rivers are bridged in one hop */if(c.b===BIO.MO)cost+=25;if(cost<bc){bc=cost;best=[nx,nz,a]}}
  x=best[0];z=best[1];head=best[2];pts.push([Math.round(x),Math.round(z)])}
 pts.push([bx,bz]);return pts}
/* searched path on a coarse grid: goes round cliffs, lakes and summits, meanders along a noise field so it never runs dead straight */
function trailPath(ax,az,bx,bz,seed){const G=12,HC=new Map(),h=(i,j)=>{const k=i*131072+j;let v=HC.get(k);if(v===undefined){v=col(i*G,j*G).h;HC.set(k,v)}return v};
 const si=Math.round(ax/G),sj=Math.round(az/G),ti=Math.round(bx/G),tj=Math.round(bz/G),K=(i,j)=>i*131072+j;const g=new Map(),from=new Map(),hp=[];
 const push=(f,i,j)=>{hp.push([f,i,j]);let n=hp.length-1;while(n){const q=(n-1)>>1;if(hp[q][0]<=hp[n][0])break;[hp[q],hp[n]]=[hp[n],hp[q]];n=q}};
 const pop=()=>{const t=hp[0],l=hp.pop();if(hp.length){hp[0]=l;let n=0;for(;;){let m=n;const a_=2*n+1,b_=a_+1;if(a_<hp.length&&hp[a_][0]<hp[m][0])m=a_;if(b_<hp.length&&hp[b_][0]<hp[m][0])m=b_;if(m===n)break;[hp[m],hp[n]]=[hp[n],hp[m]];n=m}}return t};
 const H=(i,j)=>Math.hypot(ti-i,tj-j)*G*1.3;g.set(K(si,sj),0);push(H(si,sj),si,sj);let it=0,end=null;
 const nb=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
 const DN=new Set();while(hp.length&&it++<400000){const[,i,j]=pop();const ku=K(i,j);if(DN.has(ku))continue;DN.add(ku);const gu=g.get(ku);if(Math.abs(i-ti)<=1&&Math.abs(j-tj)<=1){end=[i,j];break}const hu=h(i,j);
  for(const[a_,b_]of nb){const vi=i+a_,vj=j+b_;if(Math.abs(vi*G)>BOX.x||Math.abs(vj*G)>BOX.z)continue;const hv=h(vi,vj),run=G*Math.hypot(a_,b_);
   const hm=col(Math.round((i+vi)*G/2),Math.round((j+vj)*G/2)).h;const st=Math.max(Math.abs(hm-hu),Math.abs(hv-hm));
   let c=run*(1+Math.abs(hv-hu)/run*5)*(.55+1.3*fbm(vi*G,vj*G,320,seed,2));if(st>run*.42)c+=run*25;if(hv<SEA+1)c+=run*6;else if(hm<SEA+1)c+=run*2;else if(h(vi+1,vj)<SEA||h(vi-1,vj)<SEA||h(vi,vj+1)<SEA||h(vi,vj-1)<SEA)c+=run*1.6;/* keep back from river banks rather than running along the edge */if(window.__tpPen)c+=window.__tpPen(vi,vj,run);
   const ng=gu+c,kv=K(vi,vj);if(DN.has(kv))continue;if(ng<(g.get(kv)??1e18)){g.set(kv,ng);from.set(kv,ku);push(ng+H(vi,vj),vi,vj)}}}
 if(!end){(window.__tfail=window.__tfail||[]).push([ax,az,bx,bz,it]);return trailWalk(ax,az,bx,bz,seed)}
 let pts=[];let k=K(end[0],end[1]);while(k!==undefined){const i=Math.round(k/131072),j=k-i*131072;pts.push([i*G,j*G]);k=from.get(k)}pts.reverse();pts[0]=[ax,az];pts.push([bx,bz]);
 /* soften the grid corners */for(let r=0;r<2;r++){const q=[pts[0]];for(let n=0;n+1<pts.length;n++){const[a1,b1]=pts[n],[a2,b2]=pts[n+1];q.push([a1*.75+a2*.25,b1*.75+b2*.25],[a1*.25+a2*.75,b1*.25+b2*.75])}q.push(pts[pts.length-1]);pts=q}
 return pts.map(([x,z])=>[Math.round(x),Math.round(z)])}
function addTrail(pts,w0,kind){const T={pts,w0,kind};TRAILS.push(T);for(let i=0;i+1<pts.length;i++){const[ax,az]=pts[i],[bx,bz]=pts[i+1];const seg=[ax,az,bx,bz,T];const x0=Math.floor((Math.min(ax,bx)-4)/TCELL),x1=Math.floor((Math.max(ax,bx)+4)/TCELL),z0=Math.floor((Math.min(az,bz)-4)/TCELL),z1=Math.floor((Math.max(az,bz)+4)/TCELL);
 for(let gz=z0;gz<=z1;gz++)for(let gx=x0;gx<=x1;gx++){const k=gx*100003+gz;let L=TGRID.get(k);if(!L)TGRID.set(k,L=[]);L.push(seg)}}}
function onTrail(x,z,solid){const L=TGRID.get(Math.floor(x/TCELL)*100003+Math.floor(z/TCELL));if(!L)return 0;const r=Math.hypot(x,z);if(!solid){const h0=col(x,z).h;if(Math.abs(col(x+1,z).h-h0)>1||Math.abs(col(x,z+1).h-h0)>1)return 0}
 for(const[ax,az,bx,bz,T]of L){const dx=bx-ax,dz=bz-az,L2=dx*dx+dz*dz||1;let t=((x-ax)*dx+(z-az)*dz)/L2;t=t<0?0:t>1?1:t;const d=Math.hypot(x-ax-dx*t,z-az-dz*t);
  const fz=Math.min(1,Math.abs(z)/4600),tr=T.tier||0;const w=(T.kind==='route'?1.1:Math.max(.75,T.w0*(1-fz*.55)))+(solid?.8:0);if(d>w+.6)continue;if(solid&&d<=w)return 1;
  /* well worn near Brackenford, fading to faint tracks towards the far north and south; rainforest trails only partly cleared */const zid=zoneOf(x,z).id;let dens=T.kind==='route'?.9:[1,.8,.62][Math.min(2,tr)]*(1-fz*.5);if(zid>=6)dens*=.7;if(d>w)dens*=.35;
  if(h3(x,91,z)<dens)return 1}return 0}
function buildTrails(){const pl=planGet();if(pl.trails){TRAILS.length=0;TGRID.clear();for(const t of pl.trails){addTrail(t[0],t[1],t[2]);TRAILS[TRAILS.length-1].tier=t[3]}CI.clear();return}buildTrails0();pl.trails=TRAILS.map(T=>[T.pts,T.w0,T.kind,T.tier]);planPut()}
function buildTrails0(){const _t0=performance.now();TRAILS.length=0;TGRID.clear();let sd=S_+900;
 /* a branching network grown out of Brackenford: every settlement and hut joins the nearest bit of network that lies TOWARDS town,
    so each path heads home in the right general direction (winding round hills and water), and paths split again the further out you go */
 const NET=[{x:0,z:-70,d:70,tier:-1},{x:0,z:70,d:70,tier:-1},{x:-70,z:0,d:70,tier:-1},{x:70,z:0,d:70,tier:-1}];
 const join=(e,maxD)=>{const re=Math.hypot(e.x,e.z);let best=null,bc=1e9;for(const n of NET){const dd=Math.hypot(n.x-e.x,n.z-e.z);if(dd>maxD)continue;const rn=Math.hypot(n.x,n.z);
   /* must make real progress towards town: no paths heading off the wrong way */if(rn>re-dd*.45&&dd>40)continue;if(((n.x-e.x)*(-e.x)+(n.z-e.z)*(-e.z))<0&&dd>40)continue;const c=dd+n.d*.12;if(c<bc){bc=c;best=n}}return best};
 const grow=(e,tierMin,kind,w0s,maxD)=>{const n=join(e,maxD);if(!n)return;const tier=Math.max(tierMin,n.tier+1);const pts=trailPath(Math.round(e.x),Math.round(e.z),Math.round(n.x),Math.round(n.z),sd++);
  addTrail(pts,w0s[Math.min(w0s.length-1,tier)],kind);TRAILS[TRAILS.length-1].tier=tier;let d=n.d;for(let i=pts.length-1;i>=0;i--){if(i<pts.length-1)d+=Math.hypot(pts[i][0]-pts[i+1][0],pts[i][1]-pts[i+1][1]);if(i%3===0&&i>0)NET.push({x:pts[i][0],z:pts[i][1],d,tier})}};
 /* settlements first, nearest to town first: these are the main roads */
 const ends=[];for(const p of PLACES){if(p.x==null||p.island)continue;ends.push(p.id==='perch'&&ROUTE_PTS.length?{x:ROUTE_PTS[ROUTE_PTS.length-1][0],z:ROUTE_PTS[ROUTE_PTS.length-1][1]}:p)}
 ends.sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z));for(const e of ends)grow(e,0,'main',[2.4,1.9,1.5],6000);
 /* then homesteads, standing huts and lookouts, again working outwards, so far ones can branch off nearer side paths */
 const ms=MINOR.filter(m=>m.kind==='homestead'||m.kind==='lookout'||(m.kind==='waymark'&&!m.ruined)).sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z));
 for(const m of ms)grow(m,1,'side',[1.6,1.3,1.05],2600);
 /* the climb to Three Fingers Lookout: the searched walkable route itself */if(ROUTE_PTS.length>2){const pts=[];for(let i=0;i<ROUTE_PTS.length;i+=2)pts.push(ROUTE_PTS[i]);pts.push(ROUTE_PTS[ROUTE_PTS.length-1]);addTrail(pts.reverse(),1.1,'route')}
 CI.clear();window.__trailMs=performance.now()-_t0}
function onRoad(x,z){if(Math.abs(x)<64&&Math.abs(z)<64)return 0;if(onTrail(x,z))return 1;for(const[ax,az,bx,bz]of ROADS){const dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz),t=((x-ax)*dx+(z-az)*dz)/(L*L);if(t<0||t>1)continue;const sd=((x-ax)*dz-(z-az)*dx)/L;const w=(vn(t*L,0,40,S_+400)-.5)*16*Math.sin(t*Math.PI);if(Math.abs(sd-w)<1.3)return 1}return 0}
const inStruct=(x,z)=>{for(const s of STRUCTS)if(s.r>0&&Math.abs(x-s.x)<=s.r+2&&Math.abs(z-s.z)<=s.r+2)return s;return null};

/* ===================== Chunks ===================== */
const CHUNKS=new Map(),EDITS=new Map(),CHOPPED=new Set(),KILLED=new Set(),SIGNS=[];
const TLOGS={jungle:[4,7],palm:[1,2],acacia:[2,4],pine:[3,6],tree:[1,1],oak:[2,4],willow:[3,6],maple:[4,7],yew:[5,9],magic:[6,10]};
const ck=(cx,cz)=>cx+','+cz;
const idx=(x,y,z)=>(y*CH+z)*CH+x;
function getB(x,y,z){if(y<0)return BEDROCK;if(y>=HY)return A;const c=CHUNKS.get(ck(Math.floor(x/CH),Math.floor(z/CH)));if(!c)return y<=SEA?STONE:A;const v=c.d[idx(x-c.cx*CH,y,z-c.cz*CH)];return v===undefined?A:v}
function setB(x,y,z,id,persist){if(y<0||y>=HY)return;const cx=Math.floor(x/CH),cz=Math.floor(z/CH),c=CHUNKS.get(ck(cx,cz));if(persist){EDITS.set(x+','+y+','+z,id)}if(!c)return;c.d[idx(x-cx*CH,y,z-cz*CH)]=id;c.dirty=1;const lx=x-cx*CH,lz=z-cz*CH;if(lx===0)dirtyC(cx-1,cz);if(lx===CH-1)dirtyC(cx+1,cz);if(lz===0)dirtyC(cx,cz-1);if(lz===CH-1)dirtyC(cx,cz+1)}
function dirtyC(cx,cz){const c=CHUNKS.get(ck(cx,cz));if(c)c.dirty=1}
function topY(x,z){for(let y=HY-1;y>0;y--){const b=getB(x,y,z);if(isSolid(b)||b===WATER)return y}return 0}
/* writer used during generation */
function genChunk(cx,cz){const d=new Uint8Array(CH*CH*HY),x0=cx*CH,z0=cz*CH,top=new Uint8Array(CH*CH),tb=new Uint8Array(CH*CH),ents=[],objs=[];for(const[ex,ez]of[[0,0],[CH,0],[0,CH],[CH,CH]])ensureAT(x0+ex,z0+ez);
 const O=o=>{const lx=Math.floor(o.x)-x0,lz=Math.floor(o.z)-z0;if(lx<0||lz<0||lx>=CH||lz>=CH)return;objs.push(o);const BH={tree:2,rock:1,stump:1,furnace:2,anvil:1,range:1,altar:1,booth:2,stall:2,lamp:2,tent:2,well:1,hay:1,cart:1,fence:1,mstall:2,barrel:1,crate:1,banner:1};if(BH[o.t]){const n=BH[o.t];for(let k=0;k<n;k++){const i=idx(lx,o.y+k,lz);if(o.y+k<HY&&(d[i]===A||BD[d[i]].cross||d[i]===SNOW))d[i]=BARRIER}}};
 const W_=(x,y,z,id,onlyAir)=>{const lx=x-x0,lz=z-z0;if(lx<0||lz<0||lx>=CH||lz>=CH||y<1||y>=HY)return;const i=idx(lx,y,lz);if(onlyAir&&d[i]!==A&&!BD[d[i]].cross&&d[i]!==SNOW)return;d[i]=id};
 const Rr=(a,b,c)=>h3(a,b,c);
 for(let lz=0;lz<CH;lz++)for(let lx=0;lx<CH;lx++){const x=x0+lx,z=z0+lz,c=col(x,z);let h=clamp(c.h,3,HY-8);const strm=c.str&&c.h>SEA?c.str:0;const b=c.b,bridge=c.h<SEA&&(b===BIO.RV||c.flow)&&onTrail(x,z,1),road=(c.h>=SEA-1&&onRoad(x,z))||bridge;
  let topB=GRASS,sub=DIRT;
  if(b===BIO.OC||b===BIO.BE||b===BIO.RV){topB=h<SEA-3&&b===BIO.OC?GRAVEL:SAND;sub=SAND}else if(b===BIO.DE){topB=SAND;sub=SAND}else if(b===BIO.SN){topB=SNOWG}else if(b===BIO.SW)topB=MARSH;else if(b===BIO.EN)topB=ENCH;
  else if(b===BIO.VO){topB=ASH;sub=STONE}else if(b===BIO.MO){topB=c.Tl<-2?SNOW:STONE;sub=STONE}else if(b===BIO.HI){topB=c.cold?SNOWG:GRASS}else if(b===BIO.TG){topB=c.Tl<-3?SNOWG:GRASS}else if(b===BIO.SV){topB=GRASS;sub=DIRT}
  if(c.zone==='quarry'){topB=Rr(x,4,z)<.5?GRAVEL:STONE;sub=STONE}
  if(road)topB=PATH;
  for(let y=0;y<=h;y++){let id;if(y===0)id=BEDROCK;else if(y===h)id=topB;else if(y>=h-3)id=sub;else id=STONE;
   d[idx(lx,y,lz)]=id}
  if(b===BIO.VO&&fbm(x,z,18,S_+300,2)>.7&&!road){d[idx(lx,h,lz)]=LAVA}
  for(let y=h+1;y<=SEA;y++)d[idx(lx,y,lz)]=(y===SEA&&c.cold&&!c.flow&&(c.Tl<-5||c.b===BIO.SN||c.b===BIO.TG||c.b===BIO.MO||c.b===BIO.HI)&&!(c.b===BIO.OC&&h<SEA-7))?ICE:WATER;/* deep open ocean stays unfrozen (leads in the pack ice) */
  if(strm&&strm<HY-2){/* keep water inside its banks: never higher than the lowest dry neighbour */let bank=1e9,bankHi=-1e9,top=strm;for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz)continue;const n=col(x+dx,z+dz);if(!n.str){bank=Math.min(bank,n.h);bankHi=Math.max(bankHi,n.h)}else if(!dx||!dz){if(n.str>top+1)top=Math.max(top,n.str-1)}}
   top=top>strm?Math.min(top,Math.max(bank,bankHi-1)):Math.min(top,bank);/* a fall can stand taller than the low bank beside it */for(let y=h+1;y<=top;y++)d[idx(lx,y,lz)]=WATER}
  if(road&&h<SEA){d[idx(lx,SEA+1,lz)]=PLANKS;if(bridge&&(x+z)%4===0)for(let y=h+1;y<=SEA;y++)d[idx(lx,y,lz)]=LOG0;h=SEA+1}/* bridge deck, with posts down into the water */
  top[lz*CH+lx]=Math.max(h,SEA);tb[lz*CH+lx]=d[idx(lx,Math.max(h,SEA),lz)];
  if(h>=SEA&&!road&&!strm&&!inStruct(x,z)){const r=Rr(x,h+1,z),above=idx(lx,h+1,lz);
   if(c.zone==='quarry'&&r<.02){d[above]=A;O({t:'rock',k:'iron',dep:1,x:x+.5,y:h+1,z:z+.5})}
   if(topB===GRASS&&b===BIO.JU){if(r<.42)d[above]=TALLGRASS;else if(r<.46)d[above]=r<.44?FLOWER_R:FLOWER_Y;else if(r>.955){d[above]=A;O({t:'fern',x:x+.5,y:h+1,z:z+.5,v:Math.floor(r*997)%3})}}
   else if(topB===GRASS&&b===BIO.SV){if(r<.22)d[above]=TALLGRASS}
   else if(topB===GRASS){if(r<(b===BIO.PL?.14:.05))d[above]=TALLGRASS;else if(r<(b===BIO.PL?.17:.065))d[above]=r<.155||b!==BIO.PL?FLOWER_R:FLOWER_Y}
   else if(topB===MARSH&&r<.12)d[above]=REEDS;else if(topB===ENCH&&r<.08)d[above]=MUSH;else if(topB===SAND&&b===BIO.DE&&r<.012)d[above]=DEADBUSH;else if(topB===SNOWG&&fbm(x,z,11,S_+71,2)>.5)d[above]=SNOW;
   if(b===BIO.DE&&r>.994){for(let k=1;k<=2+Math.floor(r*997%3);k++)d[idx(lx,h+k,lz)]=CACTUS}
   if(!c.main&&(b===BIO.HI||b===BIO.MR||(b===BIO.MO&&!c.cold))&&r>.997&&!(c.cold&&r<.9993)){d[above]=A;O({t:'rock',k:'iron',dep:1,x:x+.5,y:h+1,z:z+.5})}/* plain boulders: highlands, mountains, moor, tundra only */}}
 /* giant trees: rare, two to three times an oak's size, standing out over the canopy. One candidate spot per 96-block cell */
 {const GC=96;for(let gz=Math.floor(z0/GC);gz<=Math.floor((z0+CH-1)/GC);gz++)for(let gx=Math.floor(x0/GC);gx<=Math.floor((x0+CH-1)/GC);gx++){const x=Math.floor(gx*GC+12+h3(gx,301,gz)*(GC-24)),z=Math.floor(gz*GC+12+h3(gx,302,gz)*(GC-24));if(x<x0||x>=x0+CH||z<z0||z>=z0+CH)continue;if(h3(gx,303,gz)>.5)continue;
  const c=col(x,z);if(c.h<SEA+2||inStruct(x,z)||onRoad(x,z)||Math.hypot(x,z)<150)continue;let k={[BIO.FO]:'yew',[BIO.AU]:'maple',[BIO.PL]:'yew',[BIO.TG]:'pine',[BIO.JU]:'jungle',[BIO.SW]:'willow',[BIO.SV]:'acacia',[BIO.HI]:'tree',[BIO.MR]:'tree'}[c.b];/* in snowy country the giant lookout trees are always yews (broadleaf giants looked wrong in the snow) */if(k&&c.cold)k='yew';if(!k||!TC_||!TC_[k])continue;
  let st=0;for(const[dx,dz]of[[2,0],[-2,0],[0,2],[0,-2]])st=Math.max(st,Math.abs(col(x+dx,z+dz).h-c.h));if(st>2)continue;for(let i=objs.length-1;i>=0;i--){const q=objs[i];if((q.t==='tree'||q.t==='stump')&&!q.giant&&Math.hypot(q.x-x-.5,q.z-z-.5)<4.5)objs.splice(i,1)}O({t:'tree',k,x:x+.5,y:c.h+1,z:z+.5,v:0,giant:1,sc:k==='jungle'?1.7:2.6,logs:20,main:c.main,snow:c.cold});const gp=GIANTP.get(x+','+z);if(gp){objs[objs.length-1].plat=1}if(gp)O({t:'lookplat',x:x+.5,y:c.h+1,z:z+.5,py:gp.py,k})}}
 if(SKEL){const[x,z,r]=SKEL;if(x>=x0&&x<x0+CH&&z>=z0&&z<z0+CH){const c=col(x,z);O({t:'skeleton',x:x+.5,y:c.h+1,z:z+.5,r})}}
 /* cairns marking the route up to Three Fingers Lookout */for(const[x,z]of ROUTE_CAIRNS){if(x<x0||x>=x0+CH||z<z0||z>=z0+CH)continue;const c=col(x,z);O({t:'cairn',x:x+.5,y:c.h+1,z:z+.5,pole:1})}
 // trees -> low-poly objects
 for(let z=z0;z<z0+CH;z++)for(let x=x0;x<x0+CH;x++){const r=h3(x,7,z);if(r>.09)continue;const c=col(x,z);if(c.h<=SEA||inStruct(x,z)||onRoad(x,z))continue;const lx=x-x0,lz=z-z0;const tb_=d[idx(lx,c.h,lz)];if(tb_!==GRASS&&tb_!==SNOWG&&tb_!==MARSH&&tb_!==ENCH&&tb_!==DIRT&&!(tb_===ASH&&c.b===BIO.VO)&&!(tb_===SAND&&c.b===BIO.BE))continue;{let st=0;for(const[ax,az]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const dh=Math.abs(col(x+ax,z+az).h-c.h);if(dh>st)st=dh}if(st>1)continue}let k=null;const q=h3(x,11,z),rr=r/.09;
  if(c.main){const zz=c.zone;if(zz==='town'||zz==='farm'||zz==='grave'||zz==='gob'||zz==='quarry'||zz==='lake')continue;if(zz==='shore'){if(rr<.35)k='willow'}else if(zz==='oak'){if(rr<.5)k=q<.8?'oak':'tree'}else if(zz==='maple'){if(rr<.45)k=q<.85?'maple':'oak'}else if(zz==='yew'){if(rr<.32)k='yew'}else if(zz==='magic'){if(rr<.35)k='magic'}else if(zz==='woods'||zz==='spider'){if(rr<.42)k=q<.25?'oak':'tree'}else if(rr<.05)k=q<.3?'oak':'tree'}
  else switch(c.b){case BIO.PL:if(rr<.07)k=q<.25?'oak':'tree';break;case BIO.FO:if(rr<.5)k=q<.35?'oak':'tree';break;case BIO.AU:if(rr<.45)k=q<.75?'maple':'oak';break;case BIO.SW:if(rr<.22)k='willow';break;case BIO.SN:if(rr<.025)k='yew';break;case BIO.HI:if(rr<.05)k=c.cold?'yew':'tree';break;case BIO.TG:if(rr<.6)k=q<.7?'pine':q<.9?'yew':'magic';break;case BIO.MR:if(rr<.03)k=q<.6?'pine':'tree';break;case BIO.SV:if(rr<.07)k='acacia';break;case BIO.JU:if(rr<.92)k=c.h>SEA+40?(q<.6?'jungle':'pine'):q<.7?'jungle':q<.85?'palm':'willow';break;case BIO.BE:if(c.Z>=6&&rr<.2)k='palm';break}
  if(!k)continue;if(d[idx(lx,c.h+1,lz)]!==A&&!BD[d[idx(lx,c.h+1,lz)]].cross&&d[idx(lx,c.h+1,lz)]!==SNOW)continue;const v=Math.floor(q*997)%3;
  if(!c.main&&CHOPPED.has(x+','+z))O({t:'stump',k,x:x+.5,y:c.h+1,z:z+.5,v});else O({t:'tree',k,x:x+.5,y:c.h+1,z:z+.5,v,main:c.main,snow:c.cold,sc:.85+h3(x,12,z)*.35,logs:k==='dead'?1:TLOGS[k][0]+Math.floor(h3(x,13,z)*(TLOGS[k][1]-TLOGS[k][0]+1))})}
 for(const s of STRUCTS){const R_=(s.br||s.r)+8;if(!(x0+CH>=s.x-R_&&x0<=s.x+R_&&z0+CH>=s.z-R_&&z0<=s.z+R_))continue;const own=Math.floor(s.x/CH)===cx&&Math.floor(s.z/CH)===cz;const e2=[];BUILDERS[s.kind](W_,s,e2,O);for(const e of e2)if(e.type==='spot'?(e.x>=x0&&e.x<x0+CH&&e.z>=z0&&e.z<z0+CH):own)ents.push(e)}
 // fishing spots
 for(let lz=1;lz<CH-1;lz++)for(let lx=1;lx<CH-1;lx++){if(d[idx(lx,SEA,lz)]!==WATER||d[idx(lx,SEA+1,lz)]!==A)continue;const x=x0+lx,z=z0+lz;let land=0;for(const[a,b2]of[[1,0],[-1,0],[0,1],[0,-1]]){const t=d[idx(lx+a,SEA,lz+b2)],t2=d[idx(lx+a,SEA+1,lz+b2)];if(isSolid(t)&&!isSolid(t2))land=1}if(!land)continue;const c=col(x,z),r=h3(x,77,z);if(r>(c.b===BIO.OC?.025:.05))continue;let k;if(c.b===BIO.OC){const q=h3(x,78,z);k=c.d>200&&q<.35?'harpoon':c.d>120&&q<.65?'cage':'net'}else k=h3(x,79,z)<.6?'rod':'net';ents.push({type:'spot',k,x:x+.5,y:SEA+.9,z:z+.5})}
 // monsters
 for(const[k,zx,zz,r,n]of ZMOBS)if(Math.floor(zx/CH)===cx&&Math.floor(zz/CH)===cz)ents.push({type:'group',k,n,x:zx,z:zz,r,respawn:1,id:'z'+zx+','+zz});
 const rng=mkRng(cx*92821+cz*68917+S_);const c0=col(x0+8,z0+8);if(!c0.main&&c0.d>MAIN_B&&!inStruct(x0+8,z0+8)&&rng()<.07){const list=(BIOMON[c0.b]||[]).filter(([m,md])=>c0.d>=md);if(list.length){const mk=list[Math.floor(rng()*list.length)][0];const n=mk==='cow'||mk==='chicken'?3:1+Math.floor(rng()*2);for(let i=0;i<n;i++){const lx=2+Math.floor(rng()*12),lz=2+Math.floor(rng()*12);ents.push({type:'mob',k:mk,x:x0+lx+.5,z:z0+lz+.5,id:cx+','+cz+','+i})}}}
 // apply edits
 for(let lz=0;lz<CH;lz++)for(let lx=0;lx<CH;lx++)for(let y=1;y<HY;y++){}
 const pre=cx+','+cz+'|';
 return{cx,cz,d,top,tb,ents,objs,dirty:1,odirty:1,mesh:null}}
function applyEdits(c){const x0=c.cx*CH,z0=c.cz*CH;for(const[k,id]of EDITS){const p=k.split(',');const x=+p[0],y=+p[1],z=+p[2];if(x>=x0&&x<x0+CH&&z>=z0&&z<z0+CH)c.d[idx(x-x0,y,z-z0)]=id}}
const ZMOBS=[['cow',ZN.farm.x+4,ZN.farm.z+6,6,3],['chicken',ZN.farm.x-8,ZN.farm.z-8,3,3],['goblin',ZN.gob.x,ZN.gob.z,8,4],['spider',ZN.spider.x,ZN.spider.z,7,3],['boar',-134,-18,8,2],['frog',ZN.lake.x+22,ZN.lake.z+26,6,2],['rat',-140,88,5,2],['skeleton',ZN.grave.x,ZN.grave.z,7,4],['wisp',ZN.magic.x,ZN.magic.z,4,2]];
/* bears, wolves, moose and deer are not dotted around - they live in the wildlife ecosystem (see game.js ECO) */
const BIOMON={[BIO.PL]:[['chicken',0],['cow',0],['boar',90]],[BIO.FO]:[['boar',0]],[BIO.AU]:[['boar',0]],[BIO.SW]:[['rat',0]],[BIO.DE]:[['scorpion',0]],[BIO.BE]:[['crab',0]],[BIO.HI]:[['boar',0]]};
const MONBIO={};for(const b in BIOMON)for(const[m]of BIOMON[b]){(MONBIO[m]=MONBIO[m]||new Set()).add(BIONAME[b])}MONBIO.skeleton=new Set(['Old Graveyard']);for(const[k,x,z]of ZMOBS){const zn=Object.keys(ZN).find(q=>zd(ZN[q],x,z)<ZN[q].r+4);const nm={woods:'Elder Woods',spider:'Elder Woods',yew:'Elder Woods',lake:'Mirror Lake',farm:'Brackenford Farm',gob:'Abandoned Village',grave:'Old Graveyard',magic:'Old Pinewood',maple:'Elder Woods'}[zn];if(nm)(MONBIO[k]=MONBIO[k]||new Set()).add(nm)}MONBIO.knight=new Set(['Black Knight Keep']);MONBIO.bear=new Set(['Forest','Autumn Woods','Snowfields','Highlands','river banks']);MONBIO.wolf=new Set(['Forest','Snowfields','Highlands','Plains']);MONBIO.moose=new Set(['Forest','Swamp','Snowfields']);MONBIO.deer=new Set(['Plains','Forest','Autumn Woods']);
/* ===================== Trees ===================== */
function buildTree(W_,x,y,z,k,rng,snow){const L=k==='dead'?DEADLOG:LOG0+TREEK.indexOf(k),F=LEAF0+TREEK.indexOf(k);const ball=(cx,cy,cz,r,ry=r,id=F,ch=1)=>{for(let dy=-Math.ceil(ry);dy<=Math.ceil(ry);dy++)for(let dz=-Math.ceil(r);dz<=Math.ceil(r);dz++)for(let dx=-Math.ceil(r);dx<=Math.ceil(r);dx++){const q=dx*dx/(r*r)+dy*dy/(ry*ry)+dz*dz/(r*r);if(q<=1&&(q<.75||rng()<ch))W_(cx+dx,cy+dy,cz+dz,id,1)}};
 if(k==='tree'){const hgt=4+Math.floor(rng()*2);for(let i=0;i<hgt;i++)W_(x,y+i,z,L);ball(x,y+hgt,z,2.3,2,F,.6)}
 else if(k==='oak'){const hgt=5+Math.floor(rng()*2);for(let i=0;i<hgt;i++)W_(x,y+i,z,L);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(rng()<.6)W_(x+a,y+hgt-2,z+b,L);ball(x,y+hgt,z,3.6,2.4,F,.55)}
 else if(k==='willow'){const hgt=5;for(let i=0;i<hgt;i++)W_(x,y+i,z,L);ball(x,y+hgt,z,3.3,1.8,F,.6);for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++){const q=dx*dx+dz*dz;if(q>=6&&q<=11&&rng()<.55){const len=2+Math.floor(rng()*3);for(let i=0;i<len;i++)W_(x+dx,y+hgt-1-i,z+dz,F,1)}}}
 else if(k==='maple'){const hgt=6+Math.floor(rng()*2);for(let i=0;i<hgt;i++)W_(x,y+i,z,L);ball(x,y+hgt-.5,z,3,3.2,F,.5)}
 else if(k==='yew'){const hgt=9+Math.floor(rng()*3);for(let i=0;i<hgt;i++)W_(x,y+i,z,L);for(let i=0;i<hgt-1;i++){const yy=y+2+i,r=Math.max(0,(hgt-i)*.42);if(i%3===2&&r>1)continue;for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++)if(dx*dx+dz*dz<=r*r+.5&&(dx||dz))W_(x+dx,yy,z+dz,F,1)}W_(x,y+hgt,z,F,1);if(snow)for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++)if(rng()<.5)W_(x+dx,y+hgt-2-Math.floor(rng()*6),z+dz,SNOW,1)&&0}
 else if(k==='magic'){const hgt=7;for(let i=0;i<hgt;i++)W_(x,y+i,z,L);ball(x,y+hgt,z,2.6,2.2,F,.45);for(let i=0;i<4;i++)W_(x+Math.round(rng()*4-2),y+hgt-3,z+Math.round(rng()*4-2),F,1)}
 else if(k==='dead'){const hgt=4+Math.floor(rng()*3);for(let i=0;i<hgt;i++)W_(x,y+i,z,L);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(rng()<.5){W_(x+a,y+hgt-1,z+b,L);if(rng()<.5)W_(x+a*2,y+hgt,z+b*2,L)}}}
/* ===================== Builders ===================== */
function houseB(W_,O,Y,x0,z0,x1,z1,style,doors0,name,o={}){const h=o.h||4;
   /* every entrance is two cells wide, and each building also gets a back door on the opposite wall */
   const doors=[];const add=(x,z)=>{if(!doors.some(d=>d[0]===x&&d[1]===z))doors.push([x,z])};const main=doors0[0];const opp=([x,z])=>z===z0?[x,z1]:z===z1?[x,z0]:x===x0?[x1,z]:[x0,z];
   for(const d of o.noBack?doors0:[...doors0,opp(main)]){const[x,z]=d;add(x,z);if(z===z0||z===z1)add(Math.min(x+1,x1-1),z);else add(x,Math.min(z+1,z1-1))}for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){W_(x,Y,z,HBAR);for(let y=Y+1;y<=Y+h+3;y++)W_(x,y,z,A);if(x===x0||x===x1||z===z0||z===z1)for(let y=Y+1;y<=Y+h;y++)W_(x,y,z,HBAR)}
   for(const[dx,dz]of doors){W_(dx,Y+1,dz,A);W_(dx,Y+2,dz,A);W_(dx,Y+3,dz,A);
    const nx=dx===x0?-1:dx===x1?1:0,nz=dz===z0?-1:dz===z1?1:0;for(let k=1;k<=2;k++){const ox=dx+nx*k,oz=dz+nz*k;W_(ox,Y,oz,PATH);for(let y=Y+1;y<=Y+3;y++)W_(ox,y,oz,A)}}
   const[dx,dz]=doors[0],nx=dx===x0?-1:dx===x1?1:0,nz=dz===z0?-1:dz===z1?1:0;const sx_=dx+.5+nx*.82-(nz?1.0:0),sz_=dz+.5+nz*.82-(nx?1.0:0);
   O({t:'house',x:(x0+x1)/2+.5,z:(z0+z1)/2+.5,x0,z0,x1,z1,y:Y+1,h,style,doors,panor:o.panor,roof:o.roof||'gable',rc:o.rc,wc:o.wc,chim:o.chim??1,name,cath:o.cath,spire:o.spire,
     sign:null});
   if(name)O({t:'sign',x:sx_,z:sz_,y:Y+2.9,nx,nz,text:name,hang:1,icon:o.icon,inv:1});
   O({t:'lantern',x:(x0+x1)/2+.5,z:(z0+z1)/2+.5,y:Y+h})}
const VILLAGE_PLAN=[[-11,-11,-4,-5,'timber','A'],[4,-11,11,-5,'log','B'],[-11,5,-4,11,'stone','C'],[4,5,11,11,'tudor','D']];
const BUILDERS={
 village(W_,s,ents,O){const Y=s.y,pl=s.place,st={heatherfold:['stone','plaster','stone','log'],pineglass:['log','log','timber','log'],frosthook:['timber','log','stone','timber'],redwater:['plaster','timber','plaster','brick'],greenfall:['plaster','log','timber','plaster'],tideglass:['plaster','timber','log','plaster']}[pl.id]||['timber','log','stone','tudor'];
  const names=VILLAGE_NAMES[pl.id]||[];for(let z=s.z-s.r;z<=s.z+s.r;z++)for(let x=s.x-s.r;x<=s.x+s.r;x++){for(let y=Y+1;y<Y+12;y++)W_(x,y,z,A)}
  for(let z=s.z-2;z<=s.z+1;z++)for(let x=s.x-s.r;x<=s.x+s.r;x++)W_(x,Y,z,PATH);for(let x=s.x-2;x<=s.x+1;x++)for(let z=s.z-s.r;z<=s.z+s.r;z++)W_(x,Y,z,PATH);
  VILLAGE_PLAN.forEach(([a,b,c,d],i)=>{const x0=s.x+a,z0=s.z+b,x1=s.x+c,z1=s.z+d;const door=b<0?[[Math.round((x0+x1)/2),z1]]:[[Math.round((x0+x1)/2),z0]];houseB(W_,O,Y,x0,z0,x1,z1,st[i],door,names[i]||null,{rc:['#6e4430','#4a5040','#5a3a2a','#7a3e2c'][i],roof:i===1?'thatch':'gable',noBack:1})});
  O({t:'lamp',x:s.x+3.5,z:s.z+3.5,y:Y+1});ents.push({type:'spot',k:'village',x:s.x,z:s.z})},
 homestead(W_,s,ents,O){const Y=s.y;for(let z=s.z-s.r;z<=s.z+s.r;z++)for(let x=s.x-s.r;x<=s.x+s.r;x++)for(let y=Y+1;y<Y+9;y++)W_(x,y,z,A);houseB(W_,O,Y,s.x-3,s.z-3,s.x+3,s.z+2,['log','timber','plaster','stone'][Math.abs(s.x+s.z)%4],[[s.x,s.z+2]],s.n,{rc:'#5a4030',roof:'thatch',noBack:1,h:3.5});for(let i=-5;i<=5;i+=2)O({t:'fence',x:s.x+i+.5,z:s.z+5.5,y:Y+1,r:0});O({t:'lamp',x:s.x+1.5,z:s.z+3.5,y:Y+1})},
 camp(W_,s,ents,O){const Y=s.y;for(let z=s.z-4;z<=s.z+4;z++)for(let x=s.x-4;x<=s.x+4;x++)for(let y=Y+1;y<Y+6;y++)W_(x,y,z,A);O({t:'tent',x:s.x-1.5,z:s.z,y:Y+1});O({t:'campfire',x:s.x+1.5,z:s.z+1.5,y:Y+1})},
 lookout(W_,s,ents,O){const Y=s.y,L=PLANKS,PL=PLANKS;for(let z=s.z-s.r;z<=s.z+s.r;z++)for(let x=s.x-s.r;x<=s.x+s.r;x++)for(let y=Y+1;y<Y+11;y++)W_(x,y,z,A);
  /* a tall log watchtower with a plank platform and corner rails */for(const[dx,dz]of[[-2,-2],[2,-2],[-2,2],[2,2]])for(let y=Y+1;y<=Y+9;y++)W_(s.x+dx,y,s.z+dz,L);
  for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){W_(s.x+dx,Y+6,s.z+dz,PL)}for(let d=-1;d<=1;d++){W_(s.x+d,Y+9,s.z-2,PL);W_(s.x+d,Y+9,s.z+2,PL);W_(s.x-2,Y+9,s.z+d,PL);W_(s.x+2,Y+9,s.z+d,PL)}
  const fx=Math.round(Math.sin(s.face)*4),fz=Math.round(Math.cos(s.face)*4);O({t:'campfire',x:s.x-fz+.5,z:s.z+fx+.5,y:Y+1});O({t:'tent',x:s.x+fz+.5,z:s.z-fx+.5,y:Y+1,c:'#5a5a52'});O({t:'lamp',x:s.x+1.5,z:s.z+1.5,y:Y+7});
  0},
 waymark(W_,s,ents,O){const Y=s.y;for(let z=s.z-s.r;z<=s.z+s.r;z++)for(let x=s.x-s.r;x<=s.x+s.r;x++)for(let y=Y+1;y<Y+8;y++)W_(x,y,z,A);if(s.ruined){for(let i=0;i<5;i++)O({t:'stump',k:'tree',x:s.x-2+i+.5,y:Y+1,z:s.z+(i%2)+.5,v:0})}else houseB(W_,O,Y,s.x-2,s.z-2,s.x+2,s.z+2,'log',[[s.x,s.z+2]],'Waymark hut',{rc:'#3a3a32',roof:'gable',noBack:1,h:3,chim:1})},
 perch(W_,s,ents,O){const Y=s.y;const door3=s=>{const ax=s.ux||1,az=s.uz||0;return Math.abs(ax)>Math.abs(az)?[s.x+3*Math.sign(ax),s.z]:[s.x,s.z+3*Math.sign(az)]};for(let z=s.z-s.r;z<=s.z+s.r;z++)for(let x=s.x-s.r;x<=s.x+s.r;x++)for(let y=Y+1;y<Y+10;y++)W_(x,y,z,A);const ax=s.ux||1,az=s.uz||0,door=Math.abs(ax)>Math.abs(az)?[s.x+2*Math.sign(ax),s.z]:[s.x,s.z+2*Math.sign(az)];
  /* a fire lookout: windows all round, two bunks (Alden's and a spare he lets you use), a stove, a table and a shelf */
  houseB(W_,O,Y,s.x-3,s.z-3,s.x+3,s.z+3,'plaster',[door3(s)],'Three Fingers Lookout',{rc:'#6a6c70',roof:'gable',h:3,noBack:1,chim:1,panor:1});
  const A_=Math.abs(ax)>Math.abs(az)?[Math.sign(ax),0]:[0,Math.sign(az)],B_=[-A_[1],A_[0]],at=(a,b)=>[s.x+.5+A_[0]*a+B_[0]*b,s.z+.5+A_[1]*a+B_[1]*b],rA=Math.atan2(A_[0],A_[1]);
  const put=(t,a,b,r,ex={})=>{const[x,z]=at(a,b);const o=Object.assign({t,x,z,y:Y+1,r},ex);O(o);return o};
  for(const[b,spare]of[[-2,0],[2,1]]){const o=put('bed',-1.5,b,rA-Math.PI/2,{spare,c:spare?'#5a6a4a':'#7a3a2a'});if(!BEDS.some(q=>Math.abs(q.x-o.x)<.1&&Math.abs(q.z-o.z)<.1))BEDS.push({x:o.x,z:o.z,y:o.y,spare,owner:'Alden Rook',where:'Three Fingers Lookout'})}
  /* fire-finder in the middle under the lantern; writing table under the back window between the bunks; stove and shelf in the front corners */
  put('finder',0,0,rA);put('table',-2,0,rA);put('stool',-1.15,.1,rA+.3);put('stove',1.55,-2.05,rA);put('shelf',1.6,2.25,rA-Math.PI/2)},
 town(W_,s,ents,O){const Y=TH,G_=(x,z,id)=>W_(x,Y,z,id);
  const box=(x0,z0,x1,z1,y0,y1,id,hollow)=>{for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){if(hollow&&x>x0&&x<x1&&z>z0&&z<z1)W_(x,y,z,A);else W_(x,y,z,id)}};
  const TR_=61;for(let z=-TR_-1;z<=TR_+1;z++)for(let x=-TR_-1;x<=TR_+1;x++){for(let y=Y+1;y<Y+14;y++)W_(x,y,z,A)}
  for(let z=-TR_;z<=TR_;z++)for(let x=-TR_;x<=TR_;x++){const r=h3(x,Y,z);const road=(Math.abs(x)<=2&&Math.abs(z)<=TR_)||(Math.abs(z)<=2&&x>-29)||(Math.abs(z+16)<=1&&x<=-31)||(x>=-33&&x<=-31&&z>=-17&&z<=-10)||(Math.abs(z+11)<=1&&x>=-33&&x<=-24)||(Math.abs(x+25)<=1&&z>=-12&&z<=-2);if(road)G_(x,z,PATH);else if(r<.06)W_(x,Y+1,z,TALLGRASS);else if(r<.075)W_(x,Y+1,z,r<.068?FLOWER_R:FLOWER_Y)}
  /* town wall (Varrock-style): stone curtain wall, corner towers, gatehouses */
  const WH=5,gate=(x,z)=>(Math.abs(z)===60&&Math.abs(x)<=2)||(x===60&&Math.abs(z)<=2)||(x===-60&&z>=-18&&z<=-14);
  for(let i=-60;i<=60;i++)for(const[x,z,nx,nz]of[[i,-60,0,-1],[i,60,0,1],[-60,i,-1,0],[60,i,1,0]]){if(Math.abs(i)===60&&nx!==0)continue;const g=gate(x,z);for(let y=Y+1;y<=Y+WH;y++)W_(x,y,z,g&&y<=Y+4?A:HBAR);if(g)G_(x,z,PATH);O({t:'wall',x:x+.5,z:z+.5,y:Y+1,nx,nz,g:g?1:0,c:(x*7+z*13)&3})}
  const tower=(x,z,r,h)=>{for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++)if(Math.hypot(dx,dz)<=r+.3)for(let y=Y+1;y<=Y+h;y++)W_(x+dx,y,z+dz,HBAR);O({t:'tower',x:x+.5,z:z+.5,y:Y+1,r:r+.6,h})};
  for(const[x,z]of[[-60,-60],[60,-60],[-60,60],[60,60]])tower(x,z,2,9);
  for(const[x,z]of[[-5,-60],[5,-60],[-5,60],[5,60],[60,-5],[60,5],[-60,-21],[-60,-11]])tower(x,z,2,7);
  for(const[x,z,ax]of[[0,-60,1],[0,60,1],[60,0,0],[-60,-16,0]])O({t:'gate',x:x+.5,z:z+.5,y:Y+1,ax});
  for(let z=-9;z<=9;z++)for(let x=-9;x<=9;x++){if(Math.hypot(x,z)>9.6)continue;G_(x,z,PLAZA);W_(x,Y+1,z,A)}
  for(let z=-3;z<=3;z++)for(let x=-3;x<=3;x++)if(Math.hypot(x+.5,z+.5)<=2.9){W_(x,Y+1,z,HBAR);W_(x,Y+2,z,HBAR)}O({t:'fountain',x:0,y:Y+1,z:0});
  /* buildings: invisible collision blocks + one low-poly 'house' object that draws walls, windows, doors, floor, roof and a hanging sign */
  const house=(...a)=>houseB(W_,O,Y,...a);
  house(-17,-17,-9,-10,'stone',[[-13,-10]],'Bank',{roof:'hip',rc:'#3e4650',wc:'#9a9484',icon:'coins',h:5,chim:0});for(let x=-16;x<=-10;x+=2)O({t:'booth',x:x+.5,y:Y+1,z:-13.5});
  house(9,-17,17,-10,'tudor',[[13,-10]],'Marlow\'s Smokehouse',{rc:'#7a3e2c',icon:'bag',h:5.5});for(const x of[10,11,16])W_(x,Y+1,-16,SHELF);W_(16,Y+1,-15,CRATE);
  house(-17,10,-9,17,'stone',[[-13,10]],'Bell\'s Bow & Tool',{rc:'#3a3a40',wc:'#7a746c',icon:'anvil',chim:2});O({t:'furnace',x:-15.5,y:Y+1,z:15.5});O({t:'anvil',x:-11.5,y:Y+1,z:13.5});O({t:'anvil',x:-11.5,y:Y+1,z:15.5});W_(-10,Y+1,16,CRATE);
  house(9,10,17,17,'plaster',[[13,10]],'Brackenford Tannery',{rc:'#9a8456',wc:'#c2ad84',roof:'thatch',icon:'fish'});O({t:'range',x:15.5,y:Y+1,z:15.5});O({t:'range',x:15.5,y:Y+1,z:12.5});W_(11,Y+1,16,CRATE);
  house(-52,-9,-30,9,'stone',[[-30,-1]],'Brackenford Church',{rc:'#3e4248',wc:'#9a9282',h:8,icon:'star',chim:0,cath:1,noBack:1});O({t:'altar',x:-45.5,y:Y+1,z:.5});
  for(let x=-42;x<=-34;x+=2)for(const z of[-6,-4,3,5])O({t:'pew',x:x+.5,y:Y+1,z:z+.5});
  house(20,5,27,11,'log',[[20,7]],'Vale\'s Range & River Exchange',{rc:'#5a2a22',roof:'thatch',icon:'skull'});
  house(-30,-20,-23,-14,'tudor',[[-26,-14]],'Reedmill Yard',{rc:'#6a4a3a',roof:'thatch',h:5});
  house(-12,24,-6,30,'brick',[[-9,24]],null,{rc:'#3a4a5a',roof:'hip'});
  house(7,24,13,30,'plaster',[[10,24]],null,{rc:'#8e7a50',wc:'#b8988a',roof:'thatch'});
  house(20,-20,26,-14,'log',[[23,-14]],null,{rc:'#4a5a3a'});
  house(-30,12,-24,18,'brick',[[-27,12]],null,{rc:'#6e3a2c'});
  /* more homes, each with someone living inside */
  house(30,-36,37,-30,'stone',[[33,-30]],'Far Reach Expedition Office',{rc:'#4a4a52',h:4.5});house(-44,-34,-37,-28,'timber',[[-41,-28]],null,{rc:'#74402c'});house(30,34,36,40,'plaster',[[33,34]],'The Bent Antler Inn',{rc:'#3a4a6a',wc:'#b4b6b4',icon:'mug',h:5.5});
  house(-42,32,-36,38,'log',[[-39,32]],null,{rc:'#5a6a3a',roof:'thatch'});house(-12,40,-5,46,'tudor',[[-9,40]],null,{rc:'#7a3a2a',h:5});house(5,40,12,46,'brick',[[8,40]],null,{rc:'#2e3a4a',roof:'hip'});
  house(-12,-48,-5,-42,'plaster',[[-9,-42]],null,{rc:'#8e7a50',wc:'#cbbd9a',roof:'thatch'});house(5,-48,12,-42,'stone',[[8,-42]],null,{rc:'#4a5058'});house(40,-14,47,-8,'tudor',[[43,-8]],null,{rc:'#6e4430',h:5});house(40,8,47,13,'timber',[[43,8]],null,{rc:'#6a3a2a',roof:'thatch'});
  house(-26,44,-19,50,'brick',[[-23,44]],null,{rc:'#5a3a2a'});house(20,-50,27,-44,'log',[[23,-44]],null,{rc:'#4a3a2a',roof:'thatch'});
  /* the market: stalls ringed round the fountain, facing in, with their traders behind; more along the south street */
  for(const[a,k]of MARKET){const r_=a*Math.PI/180;O({t:'mstall',k,x:Math.cos(r_)*7.6,y:Y+1,z:Math.sin(r_)*7.6,r:Math.atan2(Math.cos(r_),Math.sin(r_))})}
  O({t:'mstall',k:'pots',x:5.5,y:Y+1,z:20,r:Math.PI/2});O({t:'mstall',k:'candles',x:-4.5,y:Y+1,z:20,r:-Math.PI/2});
  for(const[t,x,z,c]of[['barrel',3.6,4.4],['barrel',4.2,3.8],['crate',-4.2,4.3],['crate',-4.8,3.7],['barrel',7.6,-2.4],['crate',-7.6,2.6],['barrel',-3.6,-4],['crate',3.4,-4.6],['barrel',6.4,19],['crate',6.8,21.1],['barrel',-5.8,21.2],
   ['crate',-6.2,18.9],['cart',-6.5,13.5],['cart',7,-13.5],['barrel',-3.2,-6.3],['crate',-7.2,-3.8],['banner',3.4,-10.4,'#8a2a22'],['banner',-3.4,-10.4,'#2a4a7a'],['banner',10.4,3.4,'#2a6a3a'],['banner',10.4,-3.4,'#8a6a1a'],['banner',-3.4,10.4,'#2a4a7a'],['banner',3.4,10.4,'#8a2a22'],
   ['banner',-10.4,3.4,'#8a6a1a'],['banner',-10.4,-3.4,'#2a6a3a'],['hay',4.5,-55.5],['hay',5.6,-56.2],['hay',55.5,4.5],['hay',4.5,55.5],['hay',-55.5,-11.5]])O({t,x:x+(t==='cart'?.5:0),y:Y+1,z:z+(t==='cart'?.5:0),c})
  for(const[x,z]of[[-9,-3],[9,-3],[-9,3],[9,3],[-3,-22],[3,22],[-22,3],[22,-4],[3,-34],[-3,34],[34,-3],[-24,-3],[-3,-52],[3,52],[52,-3],[-3,-56],[3,-56],[-3,56],[3,56],[56,-3],[56,3],[-56,-13],[-56,-19],[18,3],[-18,-3]])O({t:'lamp',x:x+.5,y:Y+1,z:z+.5});
  O({t:'sign',x:33.5,y:Y+1,z:20.5,text:'Agility Course',icon:'boot',post:1,nx:0,nz:-1});O({t:'sign',x:-3.5,y:Y+1,z:64.5,text:'Mirror Lake & Farm',icon:'fish',post:1,nx:0,nz:1});O({t:'sign',x:-63.5,y:Y+1,z:-19.5,text:'Elder Woods',icon:'tree',post:1,nx:-1,nz:0});O({t:'sign',x:64.5,y:Y+1,z:-3.5,text:'Quarry & Graveyard',icon:'pick',post:1,nx:1,nz:0});O({t:'sign',x:3.5,y:Y+1,z:-64.5,text:'Goblin Village',icon:'goblin',post:1,nx:0,nz:-1});
  for(const[x,z,k]of[[-38,-22,'oak'],[-40,18,'tree'],[38,-22,'tree'],[20,30,'oak'],[-22,-38,'tree'],[52,40,'oak'],[-30,28,'tree'],[28,-40,'oak'],[-52,40,'oak'],[52,-40,'tree'],[-50,-48,'oak'],[48,52,'tree'],[-20,54,'oak'],[18,54,'tree']])O({t:'tree',k,x:x+.5,y:Y+1,z:z+.5,v:1,sc:1,main:1,logs:TLOGS[k][1]});
  AGPTS.forEach(([x,z,h],i)=>{for(let y=Y+1;y<Y+1+h;y++)W_(x,y,z,COBBLE);W_(x,Y+1+h,z,i===0||i===AGPTS.length-1?FLAG:PLANKS)});
  O({t:'well',x:-5.5,y:Y+1,z:-5.5})},
 grave(W_,s,ents,O){const Y=TH;for(let z=-10;z<=10;z++)for(let x=-10;x<=10;x++){const r=h3(s.x+x,1,s.z+z);W_(s.x+x,Y,s.z+z,r<.3?GRAVEL:GRASS);for(let y=Y+1;y<Y+8;y++)W_(s.x+x,y,s.z+z,A);if(x%3===0&&z%3===0&&Math.abs(x)<9&&Math.abs(z)<9&&r>.3)W_(s.x+x,Y+1,s.z+z,GRAVE)}
  for(let i=-10;i<=10;i++){for(const[a,b]of[[i,-10],[i,10],[-10,i],[10,i]])if(Math.abs(i)>1)W_(s.x+a,Y+1,s.z+b,COBBLE)}W_(s.x,Y+1,s.z,BONEB);O({t:'sign',x:s.x-11.5,y:Y+1,z:s.z+.5,text:'Old Graveyard',icon:'cross',post:1,nx:-1,nz:0});O({t:'lamp',x:s.x-10.5,y:Y+1,z:s.z+2.5})},
 gob(W_,s,ents,O){const Y=TH;for(let z=-12;z<=12;z++)for(let x=-12;x<=12;x++){if(Math.hypot(x,z)>12)continue;W_(s.x+x,Y,s.z+z,h3(x,2,z)<.6?DIRT:GRASS);for(let y=Y+1;y<Y+7;y++)W_(s.x+x,y,s.z+z,A)}O({t:'campfire',x:s.x+.5,y:Y+1,z:s.z+.5});for(let i=0;i<6;i++){const a=i/6*TAU;O({t:'tent',x:Math.round(s.x+Math.cos(a)*7)+.5,y:Y+1,z:Math.round(s.z+Math.sin(a)*7)+.5,c:['#7a5a3a','#5a6a3a','#8a4a3a'][i%3]})}O({t:'sign',x:s.x+.5,y:Y+1,z:s.z+13.5,text:'Goblin Village',icon:'goblin',post:1,nx:0,nz:1})},
 gobw(W_,s,ents,O){const Y=s.y;for(let z=-4;z<=4;z++)for(let x=-4;x<=4;x++){W_(s.x+x,Y,s.z+z,DIRT);for(let y=Y+1;y<Y+6;y++)W_(s.x+x,y,s.z+z,A)}O({t:'campfire',x:s.x+.5,y:Y+1,z:s.z+.5});O({t:'tent',x:s.x+3.5,y:Y+1,z:s.z-2.5,c:'#7a5a3a'});ents.push({type:'group',k:'goblin',n:4,x:s.x,z:s.z,r:3,id:'g'+s.x+','+s.z})},
 docks(W_,s,ents,O){const px=ZN.lake.x+ZN.lake.r+4,pz=ZN.lake.z;for(let x=px-22;x<=px;x++)for(const z of[pz,pz+1]){W_(x,SEA,z,PLANKS);for(let y=SEA+1;y<SEA+5;y++)W_(x,y,z,A);if(x%4===0)W_(x,SEA-1,z,PLANKS)}
  for(let z=pz-7;z<=pz+8;z++)for(const x of[px-14,px-13]){W_(x,SEA,z,PLANKS);for(let y=SEA+1;y<SEA+5;y++)W_(x,y,z,A)}
  O({t:'lamp',x:px-21.5,y:SEA+1,z:pz+1.5});O({t:'lamp',x:px-12.5,y:SEA+1,z:pz-6.5});O({t:'sign',x:px+.5,y:col(px,pz-2).h+1,z:pz-1.5,text:'Mirror Lake Docks',icon:'fish',post:1,nx:1,nz:0});
  for(const[k,dx,dz]of[['net',-4,-1],['net',-8,2],['net',-6,3],['rod',-10,-1],['rod',-11,-6],['cage',-16,-1],['cage',-15,6],['harpoon',-20,-1],['harpoon',-23,1],['harpoon',-15,-8]])ents.push({type:'spot',k,x:px+dx+.5,y:SEA+.9,z:pz+dz+.5})},
 quarryz(W_,s,ents,O){const qx=Math.round(ZN.quarry.x-ZN.quarry.r*.8),qz=Math.round(ZN.quarry.z+ZN.quarry.r*.75);O({t:'sign',x:qx+.5,y:col(qx,qz).h+1,z:qz+.5,text:'Ironvale Quarry',icon:'pick',post:1,nx:-1,nz:1});O({t:'cart',x:qx+4.5,y:col(qx+4,qz-3).h+1,z:qz-2.5})},
 farmz(W_,s,ents,O){const Y=TH,x0=ZN.farm.x-14,x1=ZN.farm.x+14,z0=ZN.farm.z-14,z1=ZN.farm.z+14;for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){W_(x,Y,z,GRASS);for(let y=Y+1;y<Y+5;y++)W_(x,y,z,A);if((x===x0||x===x1||z===z0||z===z1)&&!(x===x0&&Math.abs(z-ZN.farm.z)<2)&&!(z===z0&&Math.abs(x-ZN.farm.x)<2))O({t:'fence',x:x+.5,y:Y+1,z:z+.5,ax:(z===z0||z===z1)?1:0})}
  for(let x=x0;x<=x0+12;x++)if(Math.abs(x-x0-6)>1)O({t:'fence',x:x+.5,y:Y+1,z:z0+12.5,ax:1});for(let z=z0;z<=z0+12;z++)if(Math.abs(z-z0-6)>1)O({t:'fence',x:x0+12.5,y:Y+1,z:z+.5,ax:0});
  for(let z=z0+16;z<=z1-2;z+=2)for(let x=x0+16;x<=x1-2;x++){W_(x,Y,z,DIRT);W_(x,Y+1,z,TALLGRASS)}
  for(const[x,z]of[[x1-2,z0+2],[x1-3,z0+2],[x1-2,z0+3]])O({t:'hay',x:x+.5,y:Y+1,z:z+.5});O({t:'sign',x:x0-1.5,y:Y+1,z:ZN.farm.z+2.5,text:'Brackenford Farm',icon:'wheat',post:1,nx:-1,nz:0})},
 woodsz(W_,s,ents,O){const P_=(x,z,text,nx,nz)=>O({t:'sign',x:x+.5,y:col(x,z).h+1,z:z+.5,text,icon:'tree',post:1,nx,nz});P_(-86,-38,'Elder Woods',1,1);P_(ZN.yew.x+ZN.yew.r+3,ZN.yew.z,'Yew Grove',1,0);P_(ZN.maple.x+ZN.maple.r+3,ZN.maple.z,'Maple Grove',1,0)},
 magicz(W_,s,ents,O){const Y=col(ZN.magic.x,ZN.magic.z).h;for(let a=0;a<TAU;a+=.05){const x=Math.round(ZN.magic.x+Math.cos(a)*(ZN.magic.r+1)),z=Math.round(ZN.magic.z+Math.sin(a)*(ZN.magic.r+1));if(a>.1&&a<.5)continue;const h=col(x,z).h;W_(x,h+1,z,COBBLE)}O({t:'sign',x:ZN.magic.x+ZN.magic.r+3.5,y:col(ZN.magic.x+12,ZN.magic.z+3).h+1,z:ZN.magic.z+3.5,text:'Mystic Glade (Lvl 75)',icon:'magic',post:1,nx:1,nz:0})},
 giants(W_,s,ents,O){const Y=s.y;for(let z=-7;z<=7;z++)for(let x=-7;x<=7;x++){W_(s.x+x,Y,s.z+z,DIRT);for(let y=Y+1;y<Y+8;y++)W_(s.x+x,y,s.z+z,A)}W_(s.x,Y+1,s.z,FIRE);for(const[a,b]of[[-4,-4],[4,-4],[-4,4]]){W_(s.x+a,Y+1,s.z+b,HAY);W_(s.x+a,Y+2,s.z+b,HAY)}ents.push({type:'group',k:'giant',n:6,x:s.x,z:s.z,r:6,id:'g'+s.x+','+s.z})},
 keep(W_,s,ents,O){const Y=s.y;for(let z=-10;z<=10;z++)for(let x=-10;x<=10;x++){W_(s.x+x,Y,s.z+z,COBBLE);for(let y=Y+1;y<Y+14;y++)W_(s.x+x,y,s.z+z,A)}
  for(let z=-8;z<=8;z++)for(let x=-8;x<=8;x++){if(Math.abs(x)===8||Math.abs(z)===8){for(let y=Y+1;y<=Y+6;y++)W_(s.x+x,y,s.z+z,BRICK);if((x+z)%2===0)W_(s.x+x,Y+7,s.z+z,BRICK)}}
  for(const[a,b]of[[-8,-8],[8,-8],[-8,8],[8,8]])for(let y=Y+1;y<=Y+10;y++)for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)W_(s.x+a+dx,y,s.z+b+dz,BRICK);
  for(let y=Y+1;y<=Y+3;y++)for(let dz=-1;dz<=1;dz++)W_(s.x-8,y,s.z+dz,A);W_(s.x,Y+1,s.z,CRATE);W_(s.x-6,Y+4,s.z+5,LAMP);ents.push({type:'group',k:'knight',n:6,x:s.x,z:s.z,r:5,id:'g'+s.x+','+s.z})},
 lair(W_,s,ents,O){const Y=s.y;for(let z=-11;z<=11;z++)for(let x=-11;x<=11;x++){const d=Math.hypot(x,z/.85);if(d>11)continue;for(let y=Y+1;y<Y+12;y++)W_(s.x+x,y,s.z+z,A);if(d<7)W_(s.x+x,Y,s.z+z,ASH);else if(d<9.5){const a=Math.atan2(z,x);W_(s.x+x,Y,s.z+z,a>2.7||a<-2.7?ASH:LAVA)}else W_(s.x+x,Y,s.z+z,ASH)}
  for(let i=0;i<6;i++){const a=i/6*TAU;for(let y=1;y<=3+i%3;y++)W_(Math.round(s.x+Math.cos(a)*5.5),Y+y,Math.round(s.z+Math.sin(a)*5.5),BONEB)}ents.push({type:'mob',k:'wyrm',x:s.x+.5,z:s.z+.5,boss:1,id:'boss'});ents.push({type:'group',k:'imp',n:4,x:s.x-16,z:s.z,r:4,id:'g'+s.x+','+s.z})}};

/* ===================== Raycast & collision ===================== */
function raycast(ox,oy,oz,dx,dy,dz,maxD,pred){if(!isFinite(ox+oy+oz+dx+dy+dz))return null;let x=Math.floor(ox),y=Math.floor(oy),z=Math.floor(oz);const sx=Math.sign(dx),sy=Math.sign(dy),sz=Math.sign(dz);
 const tdx=Math.abs(1/dx),tdy=Math.abs(1/dy),tdz=Math.abs(1/dz);let tx=dx?((sx>0?x+1-ox:ox-x))*tdx:1e9,ty=dy?((sy>0?y+1-oy:oy-y))*tdy:1e9,tz=dz?((sz>0?z+1-oz:oz-z))*tdz:1e9;let t=0,nx=0,ny=0,nz=0;
 while(t<=maxD){const b=getB(x,y,z);if(b!==A&&(pred?pred(b):(b!==WATER)))return{x,y,z,b,t,nx,ny,nz};if(tx<ty&&tx<tz){x+=sx;t=tx;tx+=tdx;nx=-sx;ny=0;nz=0}else if(ty<tz){y+=sy;t=ty;ty+=tdy;nx=0;ny=-sy;nz=0}else{z+=sz;t=tz;tz+=tdz;nx=0;ny=0;nz=-sz}}return null}
function boxFreeB(x0,y0,z0,x1,y1,z1){for(let y=Math.floor(y0);y<=Math.floor(y1);y++)for(let z=Math.floor(z0);z<=Math.floor(z1);z++)for(let x=Math.floor(x0);x<=Math.floor(x1);x++){const b=getB(x,y,z);if(isSolid(b)&&!NATB[b])return false}return true}
function boxFree(x0,y0,z0,x1,y1,z1){for(let y=Math.floor(y0);y<=Math.floor(y1);y++)for(let z=Math.floor(z0);z<=Math.floor(z1);z++)for(let x=Math.floor(x0);x<=Math.floor(x1);x++)if(isSolid(getB(x,y,z)))return false;return true}
planStructs();

const VILLAGE_NAMES={heatherfold:['Heatherfold Inn','Fen Croft',null,null],pineglass:['Pineglass Cookhouse','Logging Office',null,null],frosthook:['Frosthook Supply House','Noll Boatworks',null,null],redwater:['Ferry House','Redwater Cookhouse',null,null],greenfall:['Greenfall Outfitters','Guide\'s Lodge',null,null],tideglass:['Harbour Shed','Tideglass Supplies',null,null]};
function colAt(x,z){return col(x,z)}
/* ===================== animal trails =====================
   A faint, imperfect network in every biome: game trails linking the places animals drink, feed and rest.
   Built a region at a time as you approach; worn into the ground as broken patches of bare earth. */
const ATRAILS=[],ATGRID=new Map(),ATREG=new Set(),ATR=512,ATC=32;
/* ===== species veins =====
   Every land species has its own network of long trails across its whole range. The map is cut into 512-block areas; in each one,
   a species' veins meet at a hub on good ground for it and run out to fixed meeting points ("gates") on the area's edges. The same
   gate is used by the neighbouring area, so the veins carry on unbroken across the map, through every biome the species uses —
   a grizzly's run through mountains, rivers and woods. Different species' veins overlap and cross. Built a little at a time. */
const ATQ=[],ATQS=new Set();
/* the game-trail network is now precomputed (js/veins.js): long wandering veins between wildlife hotspots. Loaded once, on first use. */
let VEINS_ON=false;const HOTSPOTS=[];
function loadVeins(){if(VEINS_ON||typeof ANIM==='undefined'||!window.__VEINS)return;VEINS_ON=true;const V=window.__VEINS;for(const h of V.H)HOTSPOTS.push({x:h[0],z:h[1]});
 for(const pts of V.T){const zs=new Set();for(let i=0;i<pts.length;i+=8)zs.add(zoneOf(pts[i][0],pts[i][1]).id);zs.add(zoneOf(pts[pts.length-1][0],pts[pts.length-1][1]).id);
  const T={pts,kind:'prey',zid:zoneOf(pts[0][0],pts[0][1]).id,id:ATRAILS.length,spk:null,sz:'m',sp:vZoneSp([...zs])};ATRAILS.push(T);
  for(let i=0;i+1<pts.length;i++){const[ax,az]=pts[i],[bx,bz]=pts[i+1];const L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(L/(ATC/2)));const seen=new Set();for(let t=0;t<=n;t++){const cx=Math.floor((ax+(bx-ax)*t/n)/ATC),cz2=Math.floor((az+(bz-az)*t/n)/ATC),kc=cx*100003+cz2;if(seen.has(kc))continue;seen.add(kc);let Lc=ATGRID.get(kc);if(!Lc)ATGRID.set(kc,Lc=[]);Lc.push([ax,az,bx,bz,T])}}}
 for(const c of CHUNKS.values())c.tdecV=-1}
function ensureAT(x,z){loadVeins()}
function vSpecies(){if(vSpecies.L)return vSpecies.L;const L=[];if(typeof ANIM==='undefined')return L;for(const k in ANIM){const A=ANIM[k];if(A.legend||A.aq||A.farm||A.base==='chicken'||!A.hab||!A.zr)continue;L.push(k)}return vSpecies.L=L}
/* one shared network: good, gentle ground any animal will use — never cliff tops above water, never high on the peaks */
function vOK(k,x,z){const c=col(x,z);if(c.h<SEA+1||c.h-SEA>70)return false;for(const[dx,dz]of[[4,0],[-4,0],[0,4],[0,-4],[3,3],[-3,-3]])if(col(x+dx,z+dz).h<SEA&&c.h>SEA+2)return false;let st=0;for(const[dx,dz]of[[3,0],[-3,0],[0,3],[0,-3]])st=Math.max(st,Math.abs(col(x+dx,z+dz).h-c.h));return st<=2}
/* the gate on one edge of an area (shared by the areas either side), or null */
function vGate(k,rx,rz,side){const ex=side==='E'?rx+1:rx,ez=side==='S'?rz+1:rz,vert=side==='E'||side==='W';{const nx=side==='E'?rx+1:side==='W'?rx-1:rx,nz=side==='S'?rz+1:side==='N'?rz-1:rz;if(!vHubs(rx,rz).ok||!vHubs(nx,nz).ok)return null}
 const h=(i)=>h3(ex*31+(vert?7:13),97+i,ez*17+(vert?3:5));if(h(0)<.15)return null;
 for(let i=0;i<8;i++){const t=60+h(i+1)*(ATR-120),x=vert?ex*ATR:Math.floor(rx*ATR+t),z=vert?Math.floor(rz*ATR+t):ez*ATR;if(vOK(0,x,z))return{x,z}}return null}
/* the two hubs of an area (deterministic, cached) — a gate only exists between two areas that both have somewhere to join it to */
const VHUB=new Map();
function vInBox(rx,rz){return rx*ATR>=-BOX.x&&(rx+1)*ATR<=BOX.x&&rz*ATR>=-BOX.z&&(rz+1)*ATR<=BOX.z}
function vHubs(rx,rz){const k=rx*100003+rz;if(VHUB.has(k))return VHUB.get(k);const x0=rx*ATR,z0=rz*ATR;
 const hubIn=(ax,az,bx,bz,salt)=>{for(let i=0;i<30;i++){const x=Math.floor(ax+h3(rx*7+i,salt,rz*11)*(bx-ax)),z=Math.floor(az+h3(rx*13,salt+i,rz*5)*(bz-az));if(vOK(0,x,z)&&!inStruct(x,z))return{x,z}}return null};
 const diag=h3(rx,41,rz)<.5;const A=diag?hubIn(x0+50,z0+50,x0+ATR/2,z0+ATR/2,53):hubIn(x0+ATR/2,z0+50,x0+ATR-50,z0+ATR/2,53),B=diag?hubIn(x0+ATR/2,z0+ATR/2,x0+ATR-50,z0+ATR-50,59):hubIn(x0+50,z0+ATR/2,x0+ATR/2,z0+ATR-50,59);
 const r={A,B,diag,ok:!!(A||B)&&vInBox(rx,rz)&&vZoneSp([zoneOf(x0+ATR/2,z0+ATR/2).id]).length>0};VHUB.set(k,r);return r}
/* only areas joined up to the main network (or to a sizeable network of their own) get trails, so no line is ever left on its own */
let VCOMP=null;
function vComp(){if(VCOMP)return VCOMP;VCOMP=new Map();const L=Math.ceil((BOX.x+400)/ATR);let id=0;const size=[];
 for(let rz=-L;rz<=L;rz++)for(let rx=-L;rx<=L;rx++){const k=rx*100003+rz;if(VCOMP.has(k)||!vHubs(rx,rz).ok)continue;const q=[[rx,rz]];VCOMP.set(k,id);let n=0;
  while(q.length){const[x,z]=q.pop();n++;for(const[sd,dx,dz]of[['N',0,-1],['S',0,1],['E',1,0],['W',-1,0]]){const nk=(x+dx)*100003+z+dz;if(VCOMP.has(nk))continue;if(!vGate(0,x,z,sd))continue;VCOMP.set(nk,id);q.push([x+dx,z+dz])}}size[id++]=n}
 {let bi=0;for(let i=1;i<size.length;i++)if(size[i]>size[bi])bi=i;VCOMP.big=new Set([bi])}return VCOMP}
function vZoneSp(zids){return vSpecies().filter(k=>zids.some(z=>ANIM[k].zr[z]))}
function buildRegion(rx,rz,key){const x0=rx*ATR,z0=rz*ATR,cz=zoneOf(x0+ATR/2,z0+ATR/2).id;let n=0;
 const sp=vZoneSp([cz,zoneOf(x0,z0).id,zoneOf(x0+ATR,z0+ATR).id]);if(!sp.length){ATREG.add(key);ATQS.delete(key);return 0}
 const G={};for(const sd of['N','S','E','W'])G[sd]=vGate(0,rx,rz,sd);
 /* two hubs in the area, one in each half; each takes two edges, and the hubs are joined */
 const hubIn=(ax,az,bx,bz,salt)=>{for(let i=0;i<30;i++){const x=Math.floor(ax+h3(rx*7+i,salt,rz*11)*(bx-ax)),z=Math.floor(az+h3(rx*13,salt+i,rz*5)*(bz-az));if(vOK(0,x,z)&&!inStruct(x,z))return{x,z}}return null};
 const HB=vHubs(rx,rz),diag=HB.diag,A=HB.A,B=HB.B;const VC=vComp();if(!HB.ok||!VC.big.has(VC.get(key))||!Object.values(G).some(Boolean)){ATREG.add(key);ATQS.delete(key);return 0}
 const links=[];if(A){if(G.N)links.push([A,G.N]);if(diag?G.W:G.E)links.push([A,diag?G.W:G.E])}if(B){if(G.S)links.push([B,G.S]);if(diag?G.E:G.W)links.push([B,diag?G.E:G.W])}if(A&&B)links.push([A,B]);
 if(!A||!B){const H=A||B;if(H)for(const sd of['N','S','E','W'])if(G[sd]&&!links.some(l=>l[1]===G[sd]))links.push([H,G[sd]])}
 /* a drinking spur: down to a low, gentle shore */const H=A||B;if(H&&h3(rx,61,rz)<.6){let sh=null;for(let i=0;i<40&&!sh;i++){const a_=h3(rx+i,67,rz)*TAU,r_=30+h3(rx,71+i,rz)*170,x=Math.floor(H.x+Math.cos(a_)*r_),z=Math.floor(H.z+Math.sin(a_)*r_);const c=col(x,z);if(c.h<SEA+1||c.h>SEA+2)continue;let wet=0,st=0;for(const[dx,dz]of[[3,0],[-3,0],[0,3],[0,-3]]){const q=col(x+dx,z+dz).h;if(q<SEA)wet=1;st=Math.max(st,Math.abs(q-c.h))}if(wet&&st<=2)sh={x,z}}if(sh)links.push([H,sh])}
 for(const[a,g]of links){const pts=trailPath(a.x,a.z,g.x,g.z,1000+rx*7+rz+n);if(pts.length<2)continue;/* end exactly on the hub and gate, so trails meet */{const f=pts[0],l=pts[pts.length-1];if(Math.hypot(f[0]-a.x,f[1]-a.z)>Math.hypot(l[0]-a.x,l[1]-a.z))pts.reverse();if(pts[0][0]!==a.x||pts[0][1]!==a.z)pts.unshift([a.x,a.z]);const e=pts[pts.length-1];if(e[0]!==g.x||e[1]!==g.z)pts.push([g.x,g.z])}let len=0;for(let i=1;i<pts.length;i++)len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
   const T={pts,kind:'prey',zid:cz,id:ATRAILS.length,spk:null,sz:'m',sp};ATRAILS.push(T);n++;
   for(let i=0;i+1<pts.length;i++){const[ax,az]=pts[i],[bx,bz]=pts[i+1];const seen=new Set();for(let t=0;t<=1;t+=.25){const cx=Math.floor((ax+(bx-ax)*t)/ATC),cz2=Math.floor((az+(bz-az)*t)/ATC),kc=cx*100003+cz2;if(seen.has(kc))continue;seen.add(kc);let L=ATGRID.get(kc);if(!L)ATGRID.set(kc,L=[]);L.push([ax,az,bx,bz,T])}}
   for(let i=0;i<pts.length;i+=3){const c=CHUNKS.get(ck(Math.floor(pts[i][0]/CH),Math.floor(pts[i][1]/CH)));if(c)c.tdecV=-1}}
 ATREG.add(key);ATQS.delete(key);return n}
/* work through the queue nearest-first, a slice at a time */
setInterval(()=>{if(!ATQ.length||typeof P==='undefined')return;const t0=performance.now();ATQ.sort((a,b)=>Math.hypot((a[0]+.5)*ATR-P.x,(a[1]+.5)*ATR-P.z)-Math.hypot((b[0]+.5)*ATR-P.x,(b[1]+.5)*ATR-P.z));
 while(ATQ.length&&performance.now()-t0<25){const[rx,rz,k]=ATQ.shift();try{buildRegion(rx,rz,k)}catch(e){ATREG.add(k);ATQS.delete(k)}}},60);
setInterval(()=>{if(typeof P==='undefined')return;const rx=Math.floor(P.x/ATR),rz=Math.floor(P.z/ATR);for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)ensureAT((rx+dx)*ATR+1,(rz+dz)*ATR+1)},1000);
function trailNear(x,z,R=3,sp){const cx=Math.floor(x/ATC),cz=Math.floor(z/ATC),rr=Math.ceil(R/ATC);let best=null,bd=R;for(let dz=-rr;dz<=rr;dz++)for(let dx=-rr;dx<=rr;dx++){const L=ATGRID.get((cx+dx)*100003+cz+dz);if(!L)continue;for(const[ax,az,bx,bz,T]of L){if(sp&&!T.sp.includes(sp))continue;const ex=bx-ax,ez=bz-az,L2=ex*ex+ez*ez||1;let t=((x-ax)*ex+(z-az)*ez)/L2;t=t<0?0:t>1?1:t;const d=Math.hypot(x-ax-ex*t,z-az-ez*t);if(d<bd){bd=d;best={d,T,x:ax+ex*t,z:az+ez*t}}}}return best}
function onATrail(x,z){const n=trailNear(x,z,1.3);if(!n)return 0;/* imperfect: worn in broken patches, never a clean line */return h3(x,93,z)<(n.d<.7?.42:.18)?1:0}
