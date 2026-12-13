/* ================= items, tools, storage (loaded after rangehand.js, before ui.js) ================= */
/* tools in the fixed hotbar slots */
it('compass',{n:'Compass',ic:'globe',c:'#c89a48',img:'icons/compass.png',v:40,ex:'Hold it (slot 1) and the needle swings toward the region your contract is in. Otherwise it points north.'});
it('axe',{n:'Axe',ic:'axe',c:'#9a9aa0',img:'icons/tools/axe.png',v:60,tool:'axe',tp:4,treq:1,eq:{slot:'weapon',a:3,s:4,spd:4},ex:'For felling trees.'});
IT.hammer.img='icons/tools/hammer.png';IT.bow.img='icons/tools/bow.png';IT.knife.img='icons/tools/knife.png';IT.tinderbox.img='icons/tools/tinderbox.png';
IT.arrow.img='icons/tools/arrows.png';IT.arrow_fine.img='icons/tools/arrows.png';
for(const k in LOGFM)LOGFM[k]=Object.assign({},LOGFM[k],{lvl:1});/* firemaking is an action, not a skill */
/* the three log types and the arrows live in their own stacks, not in the loot bag */
const STOREIDS=['logs','mature_logs','hardwood_logs','arrow','arrow_fine','arrow_poison'];
const STORE={};for(const k of STOREIDS)STORE[k]=0;
try{Object.assign(STORE,JSON.parse(localStorage.getItem('rh_store')||'{}'))}catch(e){}
const saveStore=()=>{try{localStorage.setItem('rh_store',JSON.stringify(STORE))}catch(e){}};
const OLDLOG={oak_logs:'mature_logs',willow_logs:'mature_logs',maple_logs:'mature_logs',yew_logs:'hardwood_logs',magic_logs:'hardwood_logs'};
const canon=id=>OLDLOG[id]||(typeof OLDMAP!=='undefined'&&OLDMAP[id]&&IT[OLDMAP[id]]?OLDMAP[id]:id);
{const _a=invAdd,_c=invCount,_r=invRemove;
 invAdd=function(id,q=1){id=canon(id);if(STORE[id]!=null){STORE[id]+=q;saveStore();dirty();return 0}return _a(id,q)};
 invCount=function(id){id=canon(id);if(STORE[id]!=null)return STORE[id];return _c(id)};
 invRemove=function(id,q=1){id=canon(id);if(STORE[id]!=null){if(STORE[id]<q)return false;STORE[id]-=q;saveStore();dirty();return true}return _r(id,q)}}
/* 10 hotbar + 20 loot-bag slots */
const BAGN=20,INVN=10+BAGN;
function normaliseInv(){/* convert old items, pull logs/arrows into their stacks, fit into 30 slots */
 const extra=[];for(let i=0;i<INV.length;i++){const s=INV[i];if(!s)continue;const id=canon(s.id);if(!IT[id]){INV[i]=null;continue}s.id=id;if(STORE[id]!=null){STORE[id]+=s.q;INV[i]=null;continue}if(i>=INVN){extra.push(s);INV[i]=null}}
 INV.length=INVN;for(let i=0;i<INVN;i++)if(INV[i]===undefined)INV[i]=null;
 /* merge duplicate stacks */for(let i=0;i<INVN;i++){const s=INV[i];if(!s||!IT[s.id].st&&!IT[s.id].sig&&!IT[s.id].heal)continue;for(let j=i+1;j<INVN;j++){const t=INV[j];if(t&&t.id===s.id&&i>=NFIX&&j>=NFIX){s.q+=t.q;INV[j]=null}}}
 for(const s of extra){const e=INV.findIndex((x,k)=>!x&&k>=NFIX);if(e>=0)INV[e]=s}
 saveStore()}
/* stack matching items to reduce clutter: everything except gear stacks */
for(const id in IT){const d=IT[id];if(!d.eq&&!d.tool&&!d.st&&id!=='compass'&&!/^waterskin/.test(id))d.st=1}
/* death: logs and arrows are lost with everything else */
{const _die=die;die=function(){const was=P.dead;_die();if(!was&&P.dead){for(const k of STOREIDS)STORE[k]=0;saveStore()}}}
/* first boot after the update: tidy the pack, make sure the six fixed tools exist and sit in slots 1–6 */
(function itemsBoot(){const L=$('#load');if(!L||L.style.display!=='none'||!RH.kit){setTimeout(itemsBoot,400);return}
 /* contracts for animals that no longer exist (or old proof items) are cancelled without penalty */for(const k of['con','side'])if(RH[k]&&(!ANIM[RH[k].sp]||!IT[RH[k].item])){if(ANIM[RH[k].sp]&&ANIM[RH[k].sp].sig){RH[k].item=ANIM[RH[k].sp].sig}else{RH[k]=null;msg('Your old contract was withdrawn while you were away — ask for new work.','#a40')}}
 normaliseInv();for(const id of FIXED)if(!invCount(id)){const e=INV.findIndex((x,k)=>!x&&k>=NFIX);if(e>=0)INV[e]={id,q:1}}
 if(!STORE.logs&&!STORE.mature_logs&&!localStorage.getItem('rh_store_init')){STORE.logs=12;STORE.arrow=Math.max(STORE.arrow,120)}localStorage.setItem('rh_store_init','1');
 arrangeHotbar();for(let i=0;i<FIXED.length;i++)if(INV[i]&&INV[i].id!==FIXED[i]){const j=INV.findIndex(s=>s&&s.id===FIXED[i]);if(j>=0){const t=INV[i];INV[i]=INV[j];INV[j]=t}}
 saveStore();dirty()})();
setInterval(saveStore,5000);
it('quiver',{n:'Leather quiver',ic:'pbag',c:'#7a5a3a',img:'icons/tools/arrows.png',v:30,eq:{slot:'quiver'},ex:'Holds your arrows. They are fired best-first.'});
/* old RuneScape-era tools that no longer belong in the pack */
const PURGE=/^(bronze|iron|steel|black|mithril|adamant|rune)_(dagger|axe|pickaxe|sword|scimitar|mace|longsword|2h|battleaxe|warhammer|spear|full_helm|platebody|platelegs|chainbody|kiteshield|sq_shield|med_helm)$/;
{const _n=normaliseInv;normaliseInv=function(){for(let i=0;i<INV.length;i++){const s=INV[i];if(s&&(PURGE.test(s.id)||s.id==='compass'))INV[i]=null}_n();if(!EQ.quiver&&!invCount('quiver'))EQ.quiver='quiver'}}
WEAR.quiver=1;if(!SLOTS.includes('quiver'))SLOTS.push('quiver');if(!('quiver' in EQ))EQ.quiver=null;
/* coconuts from coastal palms: drinkable */
it('coconut',{n:'Coconut',ic:'pbag',c:'#7a5a32',v:8,st:1,ex:'Crack it open and drink the water inside.'});
{const _ro=rhInvOps;rhInvOps=function(s,i,op){_ro(s,i,op);if(s.id==='coconut')op('Drink',()=>{if(!invRemove('coconut',1))return;P.water=Math.min(20,(P.water??20)+7);P.food=Math.min(20,(P.food??20)+1);msg('You crack the coconut and drink the sweet water.','#333');if(typeof updBars==='function')updBars();dirty()})}}
/* small pixel icons for items the pack didn't include */
function pixIcon(rows,pal){const c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d');rows.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch!=='.'&&pal[ch]){g.fillStyle=pal[ch];g.fillRect(x,y,1,1)}}));const o=document.createElement('canvas');o.width=o.height=64;const og=o.getContext('2d');og.imageSmoothingEnabled=false;og.drawImage(c,0,0,64,64);return o.toDataURL()}
IT.coconut.img=pixIcon(['................','.....kkkkk......','...kkbbbbbkk....','..kbbbbbbbbbk...','..kbbdbbdbbbk...','.kbbbbbbbbbbbk..','.kbbbbdbbbbbbk..','.kbbbbbbbbbbbk..','.kbbbbbbbbbbbk..','.kbbbbbbbbbbbk..','..kbbbbbbbbbk...','..kbbbbbbbbbk...','...kkbbbbbkk....','.....kkkkk......','................','................'],{k:'#2a1a0e',b:'#7a5232',d:'#3a2414'});
IT.orca_tooth.img=pixIcon(['................','......kkk.......','.....kwwwk......','.....kwwwwk.....','....kwwwwwk.....','....kwwwwwwk....','....kwwwwwwk....','....kwwwwwwk....','.....kwwwwwk....','.....kwwwwk.....','......kwwwk.....','......kwwk......','.......kwk......','.......kk.......','................','................'],{k:'#2a2620',w:'#ece4cc'});
IT.giant_grizzly_claw.img=pixIcon(['................','..kk............','..kdk...........','...kdk..........','...kddk.........','....kddk........','....kdddk.......','.....kdddk......','.....kddddk.....','......kddddkk...','......kdddddk...','.......kkddddk..','.........kkddk..','...........kkk..','................','................'],{k:'#141010',d:'#3a302a'});
IT.manhunter_fang.img=pixIcon(['................','.......kkk......','......kwwwk.....','......kwwwk.....','.....kwwwwwk....','.....kwwwwwk....','......kwwwk.....','......kwwwk.....','......kwwwk.....','.......kwk......','.......kwk......','.......kwk......','........k.......','................','................','................'],{k:'#3a2a20',w:'#f4eedc'});
/* the pack is 30 slots: keep it that way after anything that wipes it */
{const _d2=die;die=function(){_d2();INV.length=INVN;for(let i=0;i<INVN;i++)if(INV[i]===undefined)INV[i]=null}}
/* ================= legendary rewards: each trophy makes its own item, in Brackenford, with ordinary supplies ================= */
it('white_maw_mantle',{n:'White Maw Mantle',ic:'body',c:'#f4f0e8',img:'icons/gear/white-maw-mantle.png',v:20000,eq:{slot:'body',d:6},warm:16,windproof:1,ex:'Made from the White Maw\'s hide. The best protection from cold and wind there is.'});
it('greatclaw_knife',{n:'Greatclaw Knife',ic:'dagger',c:'#3a2e24',img:'icons/gear/greatclaw-knife.png',v:12000,eq:{slot:'weapon',a:14,s:12,spd:3},knife:1,greatclaw:1,ex:'A blade set from the giant grizzly\'s claw. Carcasses give more meat and bone.'});
it('manhunter_bow',{n:'Manhunter Bow',ic:'bow',c:'#4a3a2a',img:'icons/gear/manhunter-bow.png',v:15000,eq:{slot:'weapon',a:16,s:14,spd:5},bow:1,bowDmg:1.5,ex:'Strung with sinew from the two man-hunting wolves. Hits much harder than a plain bow.'});
it('coilbound_quiver',{n:'Coilbound Quiver',ic:'pbag',c:'#4a5a2a',img:'icons/gear/coilbound-quiver.png',v:9000,eq:{slot:'quiver'},rainproof:1,ex:'Bound in giant anaconda skin. Keeps your arrows — and you — drier in the rain.'});
it('shadowstalker_hood',{n:'Shadowstalker Hood',ic:'cowl',c:'#2a2018',img:'icons/gear/shadowstalker-hood.png',v:12000,eq:{slot:'head',d:2},warm:3,stealth:1,ex:'Cut from the giant jaguar\'s pelt. Animals notice you much later.'});
const LEGCRAFT={white_maw_pelt:{out:'white_maw_mantle',need:{thread:20,sheep_fleece:2},coins:800},giant_grizzly_claw:{out:'greatclaw_knife',need:{hardwood_logs:2,thread:4},coins:400},
 manhunter_fang:{out:'manhunter_bow',n:2,need:{hardwood_logs:3,thread:10},coins:600},giant_anaconda_skin:{out:'coilbound_quiver',need:{thread:10,deer_hide:1},coins:300},giant_jaguar_pelt:{out:'shadowstalker_hood',need:{thread:10},coins:400}};
function inTown(){return Math.hypot(P.x,P.z)<140||WX.town}
function legCraft(id){const L=LEGCRAFT[id];if(!inTown())return msg('Only the craftsmen in Brackenford can work this. Take it home.','#a40');
 const miss=[];if(invCount(id)<(L.n||1))miss.push(`${(L.n||1)} × ${IT[id].n.toLowerCase()}`);for(const k in L.need)if(invCount(k)<L.need[k])miss.push(`${L.need[k]} × ${IT[k].n.toLowerCase()}`);if(P.coins<L.coins)miss.push(`${L.coins} coins`);
 if(miss.length)return msg(`To have the ${IT[L.out].n} made you still need: ${miss.join(', ')}.`,'#a40');
 invRemove(id,L.n||1);for(const k in L.need)invRemove(k,L.need[k]);P.coins-=L.coins;invAdd(L.out,1);addXP('crafting',800);msg(`The craftsmen of Brackenford hand you the ${IT[L.out].n}.`,'#060');dirty()}
{const _ro2=rhInvOps;rhInvOps=function(s,i,op){_ro2(s,i,op);const L=LEGCRAFT[s.id];if(L)op(`Have the ${IT[L.out].n} made`,()=>legCraft(s.id))}}
/* legend kills: the White Maw story, and both Manhunter wolves must fall */
{const _k=killM;killM=function(m){const lg=m.d&&m.d.legend;_k(m);if(!lg||m.alive)return;if(LEGENDS[lg].pair){RH.legends[lg+'_n']=(RH.legends[lg+'_n']||0)+1;if(RH.legends[lg+'_n']>=2)RH.legends[lg]='dead'}else RH.legends[lg]='dead';rhSave()}}
/* legendary gear effects */
{const _ins=insulation;insulation=function(){return _ins()}}
/* Greatclaw Knife: carcasses give extra meat and bone */
{const _h=harvestCarcass;harvestCarcass=function(c){if(invCount('greatclaw_knife')&&c&&c.loot){c.loot=c.loot.map(l=>/meat|bones/.test(l.id)?{id:l.id,q:l.q+1}:l)}return _h(c)}}
/* ================= held tool models, matched to the inventory art ================= */
const HELD3={
 hammer(){X.r(1,Math.PI/2);/* striking face / blade forward */const W=cc('#8a5a30'),Wd=cc('#5e3a1c'),L=cc('#3a2414'),H=cc('#8c9096'),Hl=cc('#b8bcc0'),Hd=cc('#5c6066');
  bar([0,4.5],[0,-9.6],.62,.66,W,.55,.6);grip(4.5,1,.7,L,lit(L,1.3));box(-.75,-9.9,-.75,.75,-9.2,.75,Wd);
  box(-3.2,-13.6,-1.9,3.2,-9.4,1.9,H);box(-3.2,-13.62,-1.92,3.2,-13.1,1.92,Hd);box(3.2,-13.4,-1.7,3.9,-9.6,1.7,Hl);box(-3.9,-13.4,-1.7,-3.2,-9.6,1.7,Hl);box(-3.25,-11.9,-1.95,3.25,-11.2,1.95,Hd)},
 axe(){X.r(1,-Math.PI/2);/* striking face / blade forward */const W=cc('#8a5a30'),L=cc('#3a2414'),S=cc('#6e747c'),E=cc('#d8dce2'),Sd=cc('#4a4e54');
  bar([0,4.5],[.4,-6],.6,.62,W,.5,.55);bar([.4,-6],[0,-14],.62,.58,W,.55,.5);grip(4.5,1.5,.68,L,lit(L,1.3));
  /* bearded head: dark iron with a bright cutting edge */const t=.55;const P_=[[-.9,-10.6],[2.2,-10.2],[4.6,-9],[5.6,-11.6],[5.2,-14.6],[3.8,-15.6],[2.2,-13.8],[-.9,-13.4]];
  for(const sd of[1,-1])for(let i=1;i<P_.length-1;i++){const a=P_[0],b=P_[i],c=P_[i+1];tri([a[0],a[1],t*sd],[b[0],b[1],t*sd],[c[0],c[1],t*sd],sd>0?S:lit(S,.85))}
  for(let i=0;i<P_.length;i++){const a=P_[i],b=P_[(i+1)%P_.length];quadT([a[0],a[1],t],[b[0],b[1],t],[b[0],b[1],-t],[a[0],a[1],-t],i>=2&&i<=4?E:Sd)}
  box(4.6,-14.2,-.25,5.5,-9.6,.25,E);box(-1.4,-13.8,-.8,.9,-10.2,.8,Sd)},
 knife(){const W=cc('#7a4626'),Wl=cc('#9a6236'),B=cc('#c8a050'),S=cc('#c4c8ce');
  bar([0,4.2],[0,-.6],.62,.58,W,.72,.66);for(const y of[3,1])box(-.66,y-.2,-.25,.66,y+.2,.25,B);box(-.4,4.2,-.4,.4,4.7,.4,Wl);
  box(-1.1,-1.3,-.95,1.1,-.6,.95,B);blade3(-1.3,8,1.1,.22,cc('#d4d8de'),.22,6,.3)},
 bow(){const W=cc('#7a4a26'),Wd=cc('#4a2a16'),G=cc('#3a2414'),Str=cc('#e8dcc0');const dr=typeof BOWD!=='undefined'&&BOWD?Math.min(1,(performance.now()-BOWD.t0)/850):0;
  /* recurve: limbs bend back, tips flick forward; drawing pulls the tips in */const pts=[];for(let i=0;i<=12;i++){const t=-1+i/6,y=t*(15-dr*1.6),x=-3.2*(1-t*t)+(Math.abs(t)>.82?(Math.abs(t)-.82)*9:0)+dr*2.2*t*t;pts.push([x,y])}
  for(let i=0;i<pts.length-1;i++){const tt=Math.abs((i+.5)/6-1),r=.75-tt*.42;bar(pts[i],pts[i+1],r,r-.03,tt>.85?Wd:W,r*.8,(r-.03)*.8)}
  box(-3.9,-2.2,-.8,-2.4,2.2,.8,G);const top=pts[12],bot=pts[0],mx=top[0]+.15+dr*10;
  if(dr>0){bar([top[0]+.15,top[1]],[mx,0],.09,.09,Str,.09,.09);bar([mx,0],[bot[0]+.15,bot[1]],.09,.09,Str,.09,.09);
   /* nocked arrow */const A_=cc('#b8925a'),T_=cc('#cfd3d8'),F_=cc('#e8e0d0');bar([mx,0],[-6,0],.26,.26,A_,.26,.26);box(-7.4,-.35,-.35,-5.8,.35,.35,T_);for(const s of[-1,1])box(mx-2.2,.05*s,-.05,mx-.4,.7*s,.05,F_)}
  else bar([top[0]+.15,top[1]],[bot[0]+.15,bot[1]],.09,.09,Str,.09,.09)},
 tinderbox(){const M=cc('#8a8e94'),Ml=cc('#b4b8bc'),Br=cc('#6a4a2a');box(-2.4,-1.6,-1.6,2.4,1.2,1.6,M);box(-2.5,1.2,-1.7,2.5,1.7,1.7,Ml);box(-.6,1.7,-.4,.6,2.1,.4,Br)}};
{const _lp=lookP;lookP=function(){const o=_lp();const s=INV[SEL];if(s&&HELD3[s.id]&&!(P.act&&P.act.k==='fish')){o.wep=null;o.hitem=null;o.held3=s.id}return o}}
/* ===== the animal your contract is for leaves permanent tracks: faint (10% black) footprints wherever it walks ===== */
const PRINTS=(()=>{try{return JSON.parse(localStorage.getItem('rh_prints')||'[]')}catch(e){return[]}})();
let printsDirty=0;setInterval(()=>{if(printsDirty){printsDirty=0;try{localStorage.setItem('rh_prints',JSON.stringify(PRINTS.slice(-5000)))}catch(e){}}},4000);
setInterval(()=>{/* every land animal moving near you leaves fresh, readable tracks */for(const m of MOBS){const A=ANIM[m.k];if(!m.alive||!A||A.aq||m.aq||A.base==='chicken'||Math.abs(m.x-P.x)>60||Math.abs(m.z-P.z)>60)continue;const L=m.fp;const step=Math.max(1.4,(mobSize(m)||1)*1.1);/* not every step: a print every stride or so */if(L&&Math.hypot(m.x-L.x,m.z-L.z)<step)continue;
  const side=L?-L.s:1,yaw=L?Math.atan2(m.x-L.x,m.z-L.z):(m.yaw||0);const ox=Math.cos(yaw)*side*.18*(mobSize(m)||1),oz=-Math.sin(yaw)*side*.18*(mobSize(m)||1);
  const gy=terrH(m.x+ox,m.z+oz);m.fp={x:m.x,z:m.z,s:side};PRINTS.push([Math.round((m.x+ox)*10)/10,Math.round((isNaN(gy)?m.y:gy)*100)/100,Math.round((m.z+oz)*10)/10,Math.round(yaw*100)/100,Math.round((mobSize(m)||1)*100)/100,m.k,Date.now()]);if(PRINTS.length>6000)PRINTS.splice(0,1000);printsDirty=1}},200);

/* ===== white mountain goat: shaggy white coat, shoulder hump, beard, short black horns, black hooves ===== */
NEWMDL.mgoat=function(m,now,F,A,k,ls,mv){const W=F('#f4f1e8'),W2=F('#e4dfd2'),Bk=F('#1c1a18'),Ey=F('#141210');
 for(const[sx,sz,d]of[[-1,-1,1],[1,-1,-1],[-1,1,-1],[1,1,1]]){X.push();X.t(sx*2.6,10,sz*5.6);legR(m,sx,sz,d,1,10);box(-1.3,-8.5,-1.3,1.3,0,1.3,W2);box(-1.5,-6,-1.6,1.5,-1.5,1.6,W);box(-1.2,-10,-1.2,1.2,-8.5,1.2,Bk);X.pop()}
 box(-3.8,9.5,-8.2,3.8,18,7.8,W);box(-4.2,8.2,-7.5,4.2,11,7,W2);/* shaggy skirt */box(-3.4,17.5,-7.8,3.4,20.4,-1,W);/* shoulder hump */box(-1.2,12,7.6,1.2,15,9.4,W2);/* tail */
 const gz=GZ(m,(!(m.spd>.4)&&now-(m.drink||0)<400||!(m.spd>.4)&&Math.sin(now/900+(m.sd??(m.sd=Math.random()*997)))>.55)?1:0);X.push();X.t(0,17.5,-8);X.r(0,-gz*.9);
 box(-1.9,-2,-3,1.9,3,1,W);/* neck */box(-1.7,-1.2,-8.6,1.7,2.6,-2.6,W);/* long face */box(-1,-5,-7.8,1,-1.2,-5.6,W2);/* beard */box(-1.1,-.9,-8.9,1.1,.3,-8.4,Bk);/* nose */
 for(const sd of[-1,1]){box(sd*1.75-.25,1,-6.8,sd*1.75+.25,1.6,-6.2,Ey);/* eyes */bar([sd*1,4.4],[sd*1.3,6.8],.45,.25,Bk,.45,.25);X.push();X.t(sd*1.15,2.4,-4.6);X.r(0,.55);box(-.45,0,-.45,.45,3.6,.45,Bk);X.pop();/* horns sweep back */box(sd*2-.5,1.8,-3.4,sd*2+.5,3.2,-2.4,W2)}X.pop()};
ANIM.goat.mdl='mgoat';ANIM.goat.sc=1.3;ANIM.goat.c1='#f4f1e8';delete ANIM.goat.base;delete ANIM.goat.pal;mobSizeOv.goat=1.3;if(typeof MDLSZ!=='undefined')MDLSZ.mgoat=[1.1,1.3];
/* ===== lanterns at lived-in places: a warm glow you can see across the valley at night, even far past the draw distance ===== */
const FARL={pts:null,n:-1,i:0};
function farLights(){if(FARL.pts&&FARL.n===MINOR.length)return FARL.pts;const L=[];
 for(const m of MINOR){if(m.kind==='homestead')L.push({x:m.x+1.5,y:m.y+3.6,z:m.z+3.5,s:1});else if(m.kind==='lookout')L.push({x:m.x+1.5,y:m.y+9.6,z:m.z+1.5,s:1.2})}
 {const pp=PLACES.find(q=>q.id==='perch');if(pp&&pp.x!=null)L.push({x:pp.x+.5,y:pp.y+2.5,z:pp.z+.5,s:2.2,far:1})}
 for(const p of PLACES){if(p.x==null||p.id==='perch')continue;for(let k=0;k<4;k++){const a=k*1.7+p.x;L.push({x:p.x+Math.cos(a)*9,y:(p.y||TH)+3.5,z:p.z+Math.sin(a)*9,s:1.1})}}
 for(let k=0;k<8;k++){const a=k/8*TAU;L.push({x:Math.cos(a)*40,y:TH+3.5,z:Math.sin(a)*40,s:1.2})}
 for(const q of L)q.vis=1;FARL.pts=L;FARL.n=MINOR.length;return L}
let PGL=null,GLB=null,GLV=null;
function farGlow(cx,cy,cz){const night=clamp((.75-DAY)/.5,0,1);if(night<=0||typeof MINOR==='undefined'||!MINOR.length)return;
 if(!PGL){PGL=prog(`#version 300 es
in vec4 aP;in float aA;uniform mat4 uVP;out float vA;void main(){gl_Position=uVP*vec4(aP.xyz,1.);gl_PointSize=aP.w;vA=aA;}`,`#version 300 es
precision mediump float;in float vA;out vec4 o;void main(){vec2 d=gl_PointCoord*2.-1.;float r=dot(d,d);if(r>1.)discard;float k=exp(-r*4.5)*.7+exp(-r*28.)*1.2;o=vec4(vec3(1.,.72,.38)*k*vA,1.);}`);
  GLB=gl.createBuffer();GLV=gl.createVertexArray();gl.bindVertexArray(GLV);gl.bindBuffer(gl.ARRAY_BUFFER,GLB);const lP=gl.getAttribLocation(PGL.p,'aP'),lA=gl.getAttribLocation(PGL.p,'aA');gl.enableVertexAttribArray(lP);gl.vertexAttribPointer(lP,4,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(lA);gl.vertexAttribPointer(lA,1,gl.FLOAT,false,20,16);gl.bindVertexArray(null)}
 const L=farLights(),far=SET.rd*CH*1.2*.85,wx=(WX.cond==='fog'||WX.cond==='blizzard')?.25+.75*(1-(WX.sev||0)):WX.cond==='storm'?.6:1;
 /* hills in the way hide a light: check a few lights each frame against the ground along the line of sight */
 for(let q=0;q<6;q++){const l=L[FARL.i++%L.length];const dx=l.x-cx,dz=l.z-cz,d=Math.hypot(dx,dz);let vis=1;if(d>30){const n=Math.min(40,Math.ceil(d/25));for(let k=1;k<n;k++){const t=k/n;if(t*d>d-8)break;const h=col(Math.round(cx+dx*t),Math.round(cz+dz*t)).h;if(h>cy+(l.y-cy)*t+.5){vis=0;break}}}l.vis=vis}
 const buf=new Float32Array(L.length*5);let n=0;
 for(const l of L){let x=l.x-cx,y=l.y-cy,z=l.z-cz;const d=Math.hypot(x,y,z);if(d<4)continue;l.a=(l.a??l.vis)+((l.vis)-(l.a??l.vis))*.15;const a=night*wx*l.a*clamp(1.25-d/7000,.3,1)*(l.far?1.6:1);if(a<.02)continue;if(d>far){const k=far/d;x*=k;y*=k;z*=k}
  buf[n*5]=cx+x;buf[n*5+1]=cy+y;buf[n*5+2]=cz+z;buf[n*5+3]=clamp(VH*5*l.s/d,l.far?34:24,l.far?140:110)/(P.fovK||1);buf[n*5+4]=a;n++}
 if(!n)return;gl.useProgram(PGL.p);gl.uniformMatrix4fv(PGL.u.uVP,false,VP);gl.bindVertexArray(GLV);gl.bindBuffer(gl.ARRAY_BUFFER,GLB);gl.bufferData(gl.ARRAY_BUFFER,buf.subarray(0,n*5),gl.DYNAMIC_DRAW);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.drawArrays(gl.POINTS,0,n);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)}
/* ===== the map: the whole Far Reach at once, with you on it ===== */
function reachMap(){const S=Math.max(300,Math.min(600,Math.floor(innerHeight-320)));openModal('The Far Reach',`<canvas id="reachcv" width="${S}" height="${S}" style="width:${S}px;height:${S}px;border:2px solid #000;display:block;margin:0 auto"></canvas>`,'map');
 const cv=$('#reachcv');const loop=()=>{if(!document.body.contains(cv))return;drawReach(cv);setTimeout(loop,400)};loop()}
drawReach=function(cv){const x=cv.getContext('2d'),W=cv.width,H=cv.height;x.fillStyle='#1a2a3a';x.fillRect(0,0,W,H);x.imageSmoothingEnabled=true;if(RMAP.cv)x.drawImage(RMAP.cv,0,0,W,H);
 const sx=W/(BOX.x*2),sz=H/(BOX.z*2),X_=v=>(v+BOX.x)*sx,Z_=v=>(v+BOX.z)*sz;
 /* paths: main roads bold, branches thinner and fainter */const tl=T=>{x.beginPath();T.pts.forEach((q,i)=>i?x.lineTo(X_(q[0]),Z_(q[1])):x.moveTo(X_(q[0]),Z_(q[1])))};
 for(const T of TRAILS){const tr=T.kind==='route'?1:Math.min(2,T.tier||0);x.lineJoin='round';tl(T);x.strokeStyle='rgba(40,26,12,.55)';x.lineWidth=[3.6,2.4,1.8][tr];x.stroke();x.strokeStyle=T.kind==='route'?'#f4ecd8':['#f0d08a','#dcc08a','#c8b088'][tr];x.lineWidth=[2,1.2,.9][tr];if(tr===2)x.setLineDash([3,2]);x.stroke();x.setLineDash([])}
 const label=(t,px,pz,f,c)=>{pz=Math.max(16,pz);x.font=f;x.textAlign='center';x.lineWidth=3;x.strokeStyle='rgba(0,0,0,.85)';x.strokeText(t,px,pz);x.fillStyle=c;x.fillText(t,px,pz)};
 for(const s of MINOR){if(!(s.kind==='homestead'||s.kind==='lookout'||s.kind==='waymark'))continue;const px=X_(s.x),pz=Z_(s.z);x.fillStyle='#000';x.fillRect(px-2,pz-2,4,4);x.fillStyle=s.kind==='waymark'?(s.ruined?'#8a7a60':'#d8c8a0'):'#ffcf70';x.fillRect(px-1,pz-1,2,2);if(s.kind!=='waymark'&&(s.seen||Math.hypot(s.x-P.x,s.z-P.z)<600)){s.seen=1;label(s.n,px,pz-5,'16px "RSQuill8","RSSmall",monospace','#e8d8b0')}}
 for(const p of PLACES){if(p.x==null||(p.id==='perch'&&!RH.story.heardAlden))continue;const px=X_(p.x),pz=Z_(p.z);x.fillStyle='#000';x.fillRect(px-4,pz-4,8,8);x.fillStyle='#ffe890';x.fillRect(px-3,pz-3,6,6);label(p.n,px,pz-9,'23px "RSQuill","RS",monospace','#ffe890')}
 {const px=X_(0),pz=Z_(0);x.fillStyle='#000';x.fillRect(px-5,pz-5,10,10);x.fillStyle='#fff';x.fillRect(px-4,pz-4,8,8);label('Brackenford',px,pz-10,'26px "RSQuill","RS",monospace','#fff')}
 /* you */{const px=X_(P.x),pz=Z_(P.z);x.save();x.translate(px,pz);x.rotate(-P.yaw);x.fillStyle='#ff3b30';x.strokeStyle='#000';x.lineWidth=2;x.beginPath();x.moveTo(0,-10);x.lineTo(6,7);x.lineTo(0,3);x.lineTo(-6,7);x.closePath();x.stroke();x.fill();x.restore();label('You',px,pz+22,'14px "RSQuill8","RSSmall",monospace','#ff8070')}
 x.textAlign='left';x.font='14px "RSQuill8","RSSmall",monospace';const zt=`X ${Math.round(P.x)}  Z ${Math.round(P.z)}  ·  ${zoneOf(Math.floor(P.x),Math.floor(P.z)).n}`;x.fillStyle='rgba(0,0,0,.6)';x.fillRect(6,H-26,x.measureText(zt).width+12,20);x.fillStyle='#ffe890';x.fillText(zt,12,H-11);
 x.textAlign='right';x.fillStyle='rgba(255,232,144,.85)';x.fillText('N ↑',W-10,20);
 if(!RMAP.done){x.textAlign='center';x.fillStyle='rgba(0,0,0,.6)';x.fillRect(0,H/2-14,W,24);x.fillStyle='#e8dcc0';x.fillText(`Charting the Reach… ${Math.round(RMAP.y/(BOX.z*2/RMAP.S)*100)}%`,W/2,H/2+3)}};

/* ===== Highland cattle: long shaggy ginger coat, a fringe over the eyes, wide upswept horns ===== */
NEWMDL.hcow=function(m,now,F,A,k,ls,mv){const G=F('#b8622a'),G2=F('#9a4e1e'),G3=F('#d08040'),Hn=F('#e8dcc0'),Hk=F('#3a2a1a'),Bk=F('#1a1410');
 for(const[sx,sz,d]of[[-1,-1,1],[1,-1,-1],[-1,1,-1],[1,1,1]]){X.push();X.t(sx*3.4,11,sz*7.2);legR(m,sx,sz,d,1,11);box(-1.6,-9.5,-1.6,1.6,0,1.6,G2);box(-1.9,-7,-1.9,1.9,-1.5,1.9,G);box(-1.4,-11,-1.4,1.4,-9.5,1.4,Bk);X.pop()}
 box(-5,10,-10,5,20,10,G);box(-5.6,8.2,-9.4,5.6,12,9.4,G2);/* shaggy skirt */box(-4.6,19.5,-9.6,4.6,21.8,8,G3);/* coat top */box(-1,13,9.8,1,19,11.2,G2);box(-1.4,10,10.4,1.4,13.4,11.8,Hk);/* tail */
 const gz=GZ(m,(!(m.spd>.4)&&now-(m.drink||0)<400||!(m.spd>.4)&&Math.sin(now/1100+(m.sd??(m.sd=Math.random()*997)))>.5)?1:0);X.push();X.t(0,16,-10);X.r(0,-gz*.85);
 box(-3.2,-2.4,-4,3.2,4,1,G);/* neck */box(-3,-2.6,-9.4,3,3,-3.4,G);box(-2.4,-2.4,-10.4,2.4,.8,-9.2,F('#c88a6a'));box(-1.8,-1.6,-10.6,1.8,-.4,-10.3,Bk);/* muzzle */
 box(-3.4,1.4,-9.8,3.4,4.4,-6.4,G3);/* fringe over the eyes */
 for(const sd of[-1,1]){X.push();X.t(sd*2.8,2.6,-6.4);box(sd>0?0:-4.2,-.6,-.7,sd>0?4.2:0,.6,.7,Hn);X.t(sd*4,0,0);X.r(2,-sd*.9);box(sd>0?0:-2.4,-.45,-.5,sd>0?2.4:0,.45,.5,Hn);X.t(sd*2.2,0,0);box(sd>0?0:-.9,-.3,-.35,sd>0?.9:0,.3,.35,Hk);X.pop();box(sd*3.2-.6,.2,-5.4,sd*3.2+.6,1.6,-4.4,G2)}X.pop()};
/* /kit — the best clothing and legendary gear, full log and arrow stores, food, water, traps and bait */
{const _rc=runCommand;window.runCommand=runCommand=function(t){if(String(t).trim().toLowerCase()!=='/kit')return _rc(t);
 const top=CLOTH[CLOTH.length-1].mat;for(const slot of['head','body','legs','feet']){const id=`cl_${top}_${slot}`;if(IT[id])EQ[slot]=id}
 if(IT.shadowstalker_hood)EQ.head='shadowstalker_hood';if(IT.white_maw_mantle)EQ.body='white_maw_mantle';if(IT.coilbound_quiver)EQ.quiver='coilbound_quiver';
 Object.assign(STORE,{logs:Math.max(STORE.logs,99),mature_logs:Math.max(STORE.mature_logs,99),hardwood_logs:Math.max(STORE.hardwood_logs,99),arrow:Math.max(STORE.arrow,500),arrow_fine:Math.max(STORE.arrow_fine,300),arrow_poison:Math.max(STORE.arrow_poison,100)});
 /* the fixed tools in slots 1–5, then everything else */FIXED.forEach((id,i)=>{if(!INV[i]||INV[i].id!==id){const j=INV.findIndex(q=>q&&q.id===id);if(j>=0){const t=INV[i];INV[i]=INV[j];INV[j]=t}else INV[i]={id,q:1}}});
 for(const[id,q]of[['manhunter_bow',1],['greatclaw_knife',1],['large_cmeat',10],['waterskin4',2],['snare',5],['peccary_trap',3],['foothold_trap',3],['bait_salmon',3],['salt_lick',3],['needle',1],['thread',20],['bread',5],['quiver',1]])if(IT[id]&&invCount(id)<q)invAdd(id,q-invCount(id));
 P.coins=Math.max(P.coins||0,5000);P.hp=lv('hitpoints');P.food=20;P.water=20;WX.warm=100;if(typeof drawEquip==='function')drawEquip();msg('Kit issued: best clothing and legendary gear, full stores, food, water, traps and bait.','#060');dirty()}}

/* ===== footprints as ground decals in the 3D pass, so hills, trees and buildings hide them ===== */
let PDEC=null,DBUF=null,DVAO=null;
function drawDecals(){if(typeof DEC==='undefined')return;DEC.length=0;
 /* fresh tracks from live animals: much more visible */const FA=window.__FPA||.42,nowD=Date.now(),sk=typeof SLAY!=='undefined'&&SLAY&&SLAY.k;const f=fwd();for(let i=PRINTS.length-1;i>=0;i--){const q=PRINTS[i];const dx=q[0]-CAM.x,dz=q[2]-CAM.z;if(dx*dx+dz*dz>30*30||dx*f.x+dz*f.z<-1)continue;/* tracks fade as they age: crisp when fresh, gone after 2 minutes (your contract animal's last 10) */const life=q[5]===sk?600000:120000,age=nowD-(q[6]||0);if(age>=life)continue;DECA=FA*Math.pow(1-age/life,.8);livePrint(q[0],q[1]+.04,q[2],q[3],q[5],q[4])}
 trailChunks();if(!DEC.length&&!(typeof BLOOD!=='undefined'&&BLOOD.length)&&PDEC)return;
 if(!PDEC){PDEC=prog(`#version 300 es
in vec4 aP;uniform mat4 uVP;out float vA;void main(){gl_Position=uVP*vec4(aP.xyz,1.);vA=aP.w;}`,`#version 300 es
precision mediump float;in float vA;uniform vec3 uC;uniform float uK;out vec4 o;void main(){o=vec4(uC,min(.65,vA*uK));}`);DBUF=gl.createBuffer();DVAO=gl.createVertexArray();gl.bindVertexArray(DVAO);gl.bindBuffer(gl.ARRAY_BUFFER,DBUF);const l=gl.getAttribLocation(PDEC.p,'aP');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,16,0);gl.bindVertexArray(null)}
 gl.useProgram(PDEC.p);gl.uniformMatrix4fv(PDEC.u.uVP,false,VP);gl.bindVertexArray(DVAO);gl.bindBuffer(gl.ARRAY_BUFFER,DBUF);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(DEC),gl.DYNAMIC_DRAW);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-2);gl.disable(gl.CULL_FACE);
 gl.uniform1f(PDEC.u.uK,1);gl.uniform3f(PDEC.u.uC,0,0,0);gl.drawArrays(gl.TRIANGLES,0,DEC.length/4);
 /* blood */if(typeof BLOOD!=='undefined'&&BLOOD.length){DEC.length=0;const now=performance.now();for(let i=BLOOD.length-1;i>=0;i--){const b=BLOOD[i],age=(now-b.t)/1000;if(age>90){BLOOD.splice(i,1);continue}if(Math.abs(b.x-CAM.x)>40||Math.abs(b.z-CAM.z)>40)continue;DECA=.55*Math.max(0,1-age/90);smudge(b.x,b.y+.045,b.z,b.yaw,b.r,b.r*1.4)}if(DEC.length){gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(DEC),gl.DYNAMIC_DRAW);gl.uniform3f(PDEC.u.uC,.42,.02,.02);gl.drawArrays(gl.TRIANGLES,0,DEC.length/4)}}
 gl.disable(gl.POLYGON_OFFSET_FILL);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)}
/* ===== wild horse: long legs, deep barrel, arched neck with a mane, long face, flowing tail ===== */
NEWMDL.horse=function(m,now,F,A,k,ls,mv){const v=Math.floor(Math.abs((m.sd??(m.sd=Math.random()*997))*7))%3;const C=F(['#6a4228','#3a2a20','#8a6a48'][v]),C2=F(['#4e301c','#241a14','#6a5034'][v]),Mn=F(['#1e1410','#141010','#3a2a1e'][v]),Hf=F('#2a2420');
 for(const[sx,sz,d]of[[-1,-1,1],[1,-1,-1],[-1,1,-1],[1,1,1]]){X.push();X.t(sx*2.4,14,sz*7.4);legR(m,sx,sz,d,1.1,14);box(-1.2,-7,-1.3,1.2,0,1.3,C);box(-.85,-13,-.85,.85,-7,.85,C2);box(-1.05,-14.2,-1.05,1.05,-13,1.05,Hf);X.pop()}
 box(-3.2,13,-9.5,3.2,20,9.5,C);box(-2.8,12.4,-8,2.8,13.2,8,C2);box(-3,19.4,-8.5,3,20.6,-2,C);/* withers */
 X.push();X.t(0,20.5,8.8);X.r(0,-.5);box(-.7,-1,-.6,.7,0,.6,Mn);box(-.55,-9,-.8,.55,-1,.8,Mn);X.pop();/* tail */
 const gz=GZ(m,(!(m.spd>.4)&&now-(m.drink||0)<400||!(m.spd>.4)&&Math.sin(now/1300+(m.sd??(m.sd=Math.random()*997)))>.45)?1:0);X.push();X.t(0,18,-9);X.r(0,-.45-gz*1.55);
 box(-1.6,-1.6,-2,1.6,7.5,2,C);box(-.5,1,1.4,.5,8.5,2.8,Mn);/* neck and mane */X.push();X.t(0,7.6,0);X.r(1,Math.PI);X.r(0,.34-gz*1.07);/* head faces forward, about 45° down; nose to the grass when grazing */box(-1.3,-1.2,-1,1.3,1.6,7.5,C);box(-1.1,-1.1,7.3,1.1,.9,8.4,C2);/* long face, muzzle */
 for(const sd of[-1,1]){box(sd*1.3-.15,.4,2,sd*1.3+.15,.9,2.6,F('#111'));box(sd*.7-.35,1.5,-.6,sd*.7+.35,3,.2,C)}X.pop();X.pop()};
ANIM.horse.mdl='horse';delete ANIM.horse.base;delete ANIM.horse.pal;ANIM.horse.sc=1.1;if(typeof mobSizeOv!=='undefined')mobSizeOv.horse=1.1;if(typeof MDLSZ!=='undefined')MDLSZ.horse=[1.3,1.6];
/* /watch <animal> — go to a good spot in that animal's habitat and watch a group behave naturally. /animals lists them. */
{const _rc2=runCommand;window.runCommand=runCommand=function(t){const raw=String(t).trim(),c=raw.toLowerCase();
 if(c==='/animals'){const L=Object.keys(ANIM).filter(k=>!ANIM[k].legend).map(k=>k).join(', ');msg('Animals for /watch: '+L,'#060');return}
 if(!c.startsWith('/watch'))return _rc2(t);const k=findAnimal(c.slice(6));if(!k){msg('Unknown animal. Type /animals for the list.','#a00');return}const A=ANIM[k];
 if(A.aq){const L=typeof whaleGround==='function'&&whaleGround();if(L){P.raft=null;P.fly=0;P.x=L.x+.5;P.z=L.z+.5;P.y=floorAt(P.x,P.z,250)+.05;msg(`Whale lookout. Watch the sea for the ${A.n.toLowerCase()}.`,'#060')}return}
 /* search the animal's zones for open, flat ground in its habitat, away from towns */
 const zs=Object.keys(A.zr).map(Number),hab=A.hab||[];let best=null;const rng=mkRng(Date.now()%100000);
 const OPEN=[BIO.PL,BIO.SV,BIO.MR,BIO.HI,BIO.SN,BIO.MO,BIO.SW],openHab=hab.filter(b=>OPEN.includes(b));for(let i=0;i<4000&&!best;i++){const x=Math.round((rng()-.5)*BOX.x*1.9),z=Math.round((rng()-.5)*BOX.z*1.9);if(!zs.includes(zoneOf(x,z).id))continue;const q=col(x,z);const want=A.watchHab?(i<3000?A.watchHab:hab):i<2500&&openHab.length?openHab:hab;if(q.h<SEA+2||(A.maxAlt&&q.h-SEA>(i<3000?A.maxAlt*.6:A.maxAlt))||(want.length&&!want.includes(q.b))||inStruct(x,z)||Math.hypot(x,z)<200)continue;
  if(A.shore||k==='grizzly'){if(!findShore(x,z,60)&&A.shore)continue}let st=0;for(const[dx,dz]of[[3,0],[-3,0],[0,3],[0,-3]])st=Math.max(st,Math.abs(col(x+dx,z+dz).h-q.h));if(st>2&&!A.climb)continue;best={x,z}}
 if(!best){msg(`Couldn't find a good spot for the ${A.n.toLowerCase()}.`,'#a00');return}
 P.raft=null;P.fly=0;P.look=null;P.x=best.x+.5;P.z=best.z+.5;P.y=floorAt(P.x,P.z,250)+.05;P.vx=P.vy=P.vz=0;P.yaw=0;P.pitch=-.05;WX.tA=NaN;
 msg(`Watching: ${A.n}. A group is ahead of you — crouch (Shift) to get closer without spooking them, or climb a giant tree.`,'#060');
 setTimeout(()=>{/* bears: half the time, a bear fishing on a shore with salmon on the bank */if(k==='grizzly'||k==='specbear'||k==='polar'){const sh=findShore(Math.round(P.x),Math.round(P.z-30),50);if(sh&&k!=='polar'){const g=ecoSpawn('bearfish',sh.x,sh.z,sh);if(g)g.mem.forEach(m=>{m.k=k;m.d=MON[k]});for(let i=0;i<3;i++)dropClue('salmon',k,sh.x+(rnd()-.5)*4,sh.z+(rnd()-.5)*4);P.yaw=Math.atan2(-(sh.x-P.x),-(sh.z-P.z));msg('A bear is fishing on the shore ahead — there are salmon on the bank.','#a40');return}}
  const x=Math.round(P.x),z=Math.round(P.z-35);const n=ri(A.g[0],A.g[1]);const g=ecoHerd(k,n,x,z);if(!g){msg('The ground ahead was no good — try /watch again.','#a00');return}g.state=A.tm==='flee'||k==='moose'?'graze':'travel';g.t=40;/* settled for a while so you can watch before they react to you */for(const m of g.mem){m.calm=1;m.yaw=Math.atan2(-(P.x-m.x),-(P.z-m.z))+(rnd()-.5)*2}setTimeout(()=>{for(const m of g.mem)m.calm=0},25000)},2500)}}

/* /trap <animal> — hands you the right trap or lure, ready in your hand */
it('lure_meat',{n:'Meat lure',ic:'meat',c:'#9a3a2a',img:'icons/loot/game-meat.png',v:14,wt:1,ex:'A bloody cut of meat to put out as a lure for predators. Set it down, back well off, crouch and wait.'});
it('salt_lick',{n:'Salt lick',ic:'pbag',c:'#d8d0c0',v:12,wt:1,ex:'A block of salt. Grazing animals can\'t resist it. Set it down near a game trail, back well off and wait.'});
function giveHeld(id,q){invAdd(id,q);let i=INV.findIndex(s=>s&&s.id===id);if(i<0)return;if(i>=10){let f=-1;for(let j=NFIX;j<10;j++)if(!INV[j]){f=j;break}if(f<0)f=9;const t=INV[f];INV[f]=INV[i];INV[i]=t;i=f}SEL=i;dirty()}
{const _rc3=runCommand;window.runCommand=runCommand=function(t){const c=String(t).trim().toLowerCase();if(!c.startsWith('/trap'))return _rc3(t);const k=findAnimal(c.slice(5));if(!k){msg('Unknown animal. Type /animals for the list.','#a00');return}const A=ANIM[k];const nm=A.n.toLowerCase();RH.lureFor=k;
 const small=A.sz==='s'&&A.base!=='chicken',pig=['peccary','capybara','coati','boar','viscacha'].includes(k),bear=A.bear||A.base==='bear'||A.base==='polar'||['grizzly','specbear','polar'].includes(k),pred=A.tm==='aggr'||['fox','arcticfox','andeanfox','wolverine','lynx','ocelot','jaguar','puma','wolf'].includes(k);
 if(A.aq){msg(`The ${nm} lives in the water — it can't be trapped or lured. Watch for it from a lookout.`,'#a40');return}
 if(['fox','arcticfox','andeanfox','lynx','wolverine','ocelot','manedwolf','beaver'].includes(k)){giveHeld('foothold_trap',3);msg(`3 foothold traps for the ${nm}, in your hand. Press R on a game trail to set one, bait it with meat, and come back after a day or so.`,'#060')}
 else if(pig){giveHeld('peccary_trap',3);msg(`3 peccary traps for the ${nm}, in your hand. Stand on a game trail and press R to set one, then come back after a day or so.`,'#060')}
 else if(small){giveHeld('snare',3);msg(`3 snares for the ${nm}, in your hand. Stand on a small game trail and press R to set one.`,'#060')}
 else if(bear){giveHeld('bait_salmon',3);msg(`3 salmon baits for the ${nm}, in your hand. Press R to lay one out in the open, back off 30+ blocks, crouch and wait.`,'#060')}
 else if(pred){giveHeld('lure_meat',3);msg(`3 meat lures for the ${nm}, in your hand. Press R to put one out, back well off, crouch and wait.`,'#060')}
 else{giveHeld('salt_lick',3);msg(`3 salt licks for the ${nm}, in your hand. Press R to set one down near its trail, back well off, crouch and wait.`,'#060')}dirty()}}

/* ===== species veins as worn ground, built once per chunk into its own buffer (cheap to draw lots of them) ===== */
function buildTrailChunk(c){const x0=c.cx*CH,z0=c.cz*CH,save=DEC.slice();DEC.length=0;const seen=new Set();
 for(const kc of[Math.floor(x0/ATC)*100003+Math.floor(z0/ATC),Math.floor((x0+CH-1)/ATC)*100003+Math.floor(z0/ATC),Math.floor(x0/ATC)*100003+Math.floor((z0+CH-1)/ATC),Math.floor((x0+CH-1)/ATC)*100003+Math.floor((z0+CH-1)/ATC)]){const L=ATGRID.get(kc);if(!L)continue;
  for(const sg of L){if(seen.has(sg))continue;seen.add(sg);const[ax,az,bx,bz,T]=sg;trailInfo(T);const K=TPK[T.sz]||TPK.m,len=Math.hypot(bx-ax,bz-az);if(!len)continue;const ux=(bx-ax)/len,uz=(bz-az)/len,nx=-uz,nz=ux;let prev=null;
   for(let t=0;t<=len+1e-3;t+=K.st){const tt=Math.min(t,len),x0_=ax+ux*tt,z0_=az+uz*tt;if(x0_<x0-.5||x0_>=x0+CH+.5||z0_<z0-.5||z0_>=z0+CH+.5){prev=null;continue}
    const hx=Math.floor(x0_*3),hz=Math.floor(z0_*3),w=K.w*(.7+.6*h3(hx,74,hz)),cc_=(h3(hx,75,hz)-.5)*K.w*.5;const pts=[];for(const[o_,a_]of[[-w+cc_,K.a*.6],[-w*.45+cc_,K.a],[w*.45+cc_,K.a],[w+cc_,K.a*.6]]){const x=x0_+nx*o_,z=z0_+nz*o_,y=terrH(x,z);pts.push(isNaN(y)?null:[x,y+.035,z,a_])}
    if(prev&&pts.every(Boolean)&&prev.every(Boolean))for(let i=0;i<3;i++){const A_=prev[i],B=prev[i+1],C=pts[i+1],D=pts[i],ea=i===1?1:.55;DEC.push(A_[0],A_[1],A_[2],A_[3]*ea,B[0],B[1],B[2],B[3]*ea,C[0],C[1],C[2],C[3]*ea,A_[0],A_[1],A_[2],A_[3]*ea,C[0],C[1],C[2],C[3]*ea,D[0],D[1],D[2],D[3]*ea)}prev=pts;
    DECA=K.a*.9;for(let k=0;k<K.n;k++){const r1=h3(hx+k*7,71,hz),r2=h3(hx+k*7,72,hz),r3=h3(hx+k*7,73,hz);if(r3>.45)continue;const off=(r1-.5)*1.6*w,x=x0_+nx*off,z=z0_+nz*off,y=terrH(x,z);if(!isNaN(y))smudge(x,y+.04,z,r3*TAU,K.r*(.8+r2*.5),K.r*(1.2+r1*.6))}}}}
 const data=new Float32Array(DEC);DEC.length=0;for(const v of save)DEC.push(v);if(c.tdecB){gl.deleteBuffer(c.tdecB);c.tdecB=null}c.tdecN=data.length/4;if(c.tdecN){c.tdecB=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,c.tdecB);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)}c.tdecV=1;c.tdecChh=c.chh}
const TDQ=[];function trailChunks(){window.__tdl=[];let built=0;for(const c of CHUNKS.values()){if(!c.chh)continue;const dx=c.cx*CH+CH/2-CAM.x,dz=c.cz*CH+CH/2-CAM.z;if(dx*dx+dz*dz>260*260)continue;if(c.tdecV!==1||c.tdecChh!==c.chh){if(built<3){buildTrailChunk(c);built++}else continue}if(c.tdecN)window.__tdl.push(c)}}
{const _dd=drawDecals;window.drawDecals=drawDecals=function(){_dd();const L=window.__tdl;if(!L||!L.length||!PDEC)return;gl.useProgram(PDEC.p);gl.uniformMatrix4fv(PDEC.u.uVP,false,VP);gl.uniform3f(PDEC.u.uC,0,0,0);gl.uniform1f(PDEC.u.uK,window.__trailX?20:3);gl.bindVertexArray(DVAO);
 const l=gl.getAttribLocation(PDEC.p,'aP');gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-2);
 for(const c of L){gl.bindBuffer(gl.ARRAY_BUFFER,c.tdecB);gl.vertexAttribPointer(l,4,gl.FLOAT,false,16,0);gl.drawArrays(gl.TRIANGLES,0,c.tdecN)}
 gl.bindBuffer(gl.ARRAY_BUFFER,DBUF);gl.vertexAttribPointer(l,4,gl.FLOAT,false,16,0);gl.disable(gl.POLYGON_OFFSET_FILL);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)}}
/* ===================== the map: full screen, just the map and a close ✕; scroll to zoom, drag to pan ===================== */
{const MV={z:1,cx:0,cz:0,el:null,cv:null,drag:null,tiles:new Map(),q:[]};const TR=5,TS=200,TW=TR*TS;/* detail tiles: 5 blocks a pixel, 1000 blocks a tile */
 function mpix(x,z){const c=colMix(x,z);let rgb=BIOCOL[c.b]||[100,100,100];if(c.h<SEA&&c.b!==BIO.OC)rgb=BIOCOL[12];const sh=clamp(.72+(c.h-SEA)*.006,.55,1.35);return[rgb[0]*sh,rgb[1]*sh,rgb[2]*sh]}
 function tileGen(){const t0=performance.now();while(MV.q.length&&performance.now()-t0<12){const T=MV.q[0];if(!T.cv){T.cv=document.createElement('canvas');T.cv.width=T.cv.height=TS;T.ctx=T.cv.getContext('2d');T.img=T.ctx.createImageData(TS,1);T.y=0}
   const d=T.img.data,z=T.tz*TW+T.y*TR;for(let i=0;i<TS;i++){const p=mpix(T.tx*TW+i*TR,z);d[i*4]=p[0];d[i*4+1]=p[1];d[i*4+2]=p[2];d[i*4+3]=255}T.ctx.putImageData(T.img,0,T.y);if(++T.y>=TS){T.done=1;MV.q.shift()}}
  if(MV.q.length&&MV.el)setTimeout(tileGen,30);else MV.gen=0}
 function needTile(tx,tz){const k=tx+','+tz;let T=MV.tiles.get(k);if(!T){T={tx,tz};MV.tiles.set(k,T);MV.q.push(T);if(!MV.gen){MV.gen=1;setTimeout(tileGen,0)}}return T}
 function draw(){const cv=MV.cv;if(!cv||!MV.el)return;const W=cv.width,H=cv.height,x=cv.getContext('2d');x.fillStyle='#22344a';x.fillRect(0,0,W,H);
  const base=Math.min(W,H)/(BOX.x*2),s=base*MV.z;/* pixels per block */const X_=v=>W/2+(v-MV.cx)*s,Z_=v=>H/2+(v-MV.cz)*s;
  x.imageSmoothingEnabled=true;if(RMAP.cv)x.drawImage(RMAP.cv,X_(-BOX.x),Z_(-BOX.z),BOX.x*2*s,BOX.z*2*s);
  if(s>.22){/* close in: sharper detail tiles for what's on screen */const x0=MV.cx-W/2/s,x1=MV.cx+W/2/s,z0=MV.cz-H/2/s,z1=MV.cz+H/2/s;
   for(let tz=Math.floor(z0/TW);tz<=Math.floor(z1/TW);tz++)for(let tx=Math.floor(x0/TW);tx<=Math.floor(x1/TW);tx++){if(Math.abs(tx*TW)>BOX.x+TW||Math.abs(tz*TW)>BOX.z+TW)continue;const T=needTile(tx,tz);x.imageSmoothingEnabled=s<TR*.5;if(T.cv&&T.y>0)x.drawImage(T.cv,0,0,TS,T.y,X_(tx*TW),Z_(tz*TW),TW*s,T.y*TR*s)}}
  /* paths */x.lineJoin='round';for(const T of TRAILS){const tr=T.kind==='route'?1:Math.min(2,T.tier||0);x.beginPath();T.pts.forEach((q,i)=>i?x.lineTo(X_(q[0]),Z_(q[1])):x.moveTo(X_(q[0]),Z_(q[1])));x.strokeStyle='rgba(40,26,12,.55)';x.lineWidth=[3.6,2.4,1.8][tr]*Math.max(1,Math.sqrt(MV.z)*.7);x.stroke();x.strokeStyle=T.kind==='route'?'#f4ecd8':['#f0d08a','#dcc08a','#c8b088'][tr];x.lineWidth=[2,1.2,.9][tr]*Math.max(1,Math.sqrt(MV.z)*.7);x.stroke()}
  const label=(t,px,pz,f,c)=>{x.font=f;x.textAlign='center';x.lineWidth=3;x.strokeStyle='rgba(0,0,0,.85)';x.strokeText(t,px,pz);x.fillStyle=c;x.fillText(t,px,pz)};
  for(const m of MINOR){if(!(m.kind==='homestead'||m.kind==='lookout'))continue;const px=X_(m.x),pz=Z_(m.z);if(px<-20||pz<-20||px>W+20||pz>H+20)continue;x.fillStyle='#000';x.fillRect(px-2.5,pz-2.5,5,5);x.fillStyle='#ffcf70';x.fillRect(px-1.5,pz-1.5,3,3);if(MV.z>=2.5&&(m.seen||Math.hypot(m.x-P.x,m.z-P.z)<600)){m.seen=1;label(m.n,px,pz-7,'15px "RSQuill8","RSSmall",monospace','#e8d8b0')}}
  for(const p of PLACES){if(p.x==null||(p.id==='perch'&&!RH.story.heardAlden))continue;const px=X_(p.x),pz=Z_(p.z);x.fillStyle='#000';x.fillRect(px-4,pz-4,8,8);x.fillStyle='#ffe890';x.fillRect(px-3,pz-3,6,6);label(p.n,px,pz-9,'21px "RSQuill","RS",monospace','#ffe890')}
  {const px=X_(0),pz=Z_(0);x.fillStyle='#000';x.fillRect(px-5,pz-5,10,10);x.fillStyle='#fff';x.fillRect(px-4,pz-4,8,8);label('Brackenford',px,pz-11,'24px "RSQuill","RS",monospace','#fff')}
  /* your traps (green = something caught) and lures */for(const t of RH.traps||[]){const px=X_(t.x),pz=Z_(t.z);x.fillStyle='#000';x.fillRect(px-3.5,pz-3.5,7,7);x.fillStyle=t.caught?'#40ff80':'#c89a50';x.fillRect(px-2.5,pz-2.5,5,5)}for(const l of LURES){const px=X_(l.x),pz=Z_(l.z);x.fillStyle='#000';x.beginPath();x.arc(px,pz,4.5,0,6.3);x.fill();x.fillStyle='#ff9040';x.beginPath();x.arc(px,pz,3.2,0,6.3);x.fill()}
  /* quest marker (gold) */if(window.QMARK){const q=window.QMARK,px=X_(q.x),pz=Z_(q.z),pu=Math.sin(performance.now()/300)*2;x.save();x.globalAlpha=.3;x.fillStyle='#ffd040';x.beginPath();x.arc(px,pz,13+pu,0,6.3);x.fill();x.globalAlpha=1;x.lineWidth=3;x.strokeStyle='#000';x.fillStyle='#ffd040';x.beginPath();x.moveTo(px,pz-10);x.lineTo(px+8,pz);x.lineTo(px,pz+10);x.lineTo(px-8,pz);x.closePath();x.stroke();x.fill();x.restore();label(q.n,px,pz-16,'20px "RSQuill","RS",monospace','#ffd040')}
  /* you */{const px=X_(P.x),pz=Z_(P.z);x.save();x.translate(px,pz);x.rotate(-P.yaw);x.fillStyle='#ff3b30';x.strokeStyle='#000';x.lineWidth=2;x.beginPath();x.moveTo(0,-11);x.lineTo(7,8);x.lineTo(0,3.5);x.lineTo(-7,8);x.closePath();x.stroke();x.fill();x.restore()}}
 function close(){if(!MV.el)return;MV.el.remove();MV.el=null;MV.cv=null;if(MOD==='map'){MOD=null;dirty();setHint();if(typeof vcSync==='function')vcSync();if(typeof relock==='function')relock()}}
 window.reachMap=reachMap=function(){if(!window.__cmW){window.__cmW=1;const _cm=closeModal;window.closeModal=closeModal=function(){if(MV.el){close();return}return _cm()}}if(MV.el){close();return}if(typeof vcOpen==='function'&&!MOD&&!INVOPEN)vcOpen();MOD='map';try{document.exitPointerLock()}catch(e){}
  const el=document.createElement('div');el.id='bigmap';el.innerHTML=`<div class="mapwin"><canvas></canvas><button aria-label="Close">✕</button></div>`;document.body.appendChild(el);MV.el=el;MV.cv=el.querySelector('canvas');
  MV.z=Math.max(MV.z,1);MV.cx=P.x;MV.cz=P.z;if(MV.z<1.5){MV.z=1;MV.cx=0;MV.cz=0}
  const fit=()=>{const r=MV.cv.getBoundingClientRect();MV.cv.width=Math.round(r.width);MV.cv.height=Math.round(r.height);draw()};fit();addEventListener('resize',fit);
  el.querySelector('button').onclick=e=>{e.stopPropagation();close()};el.addEventListener('mousedown',e=>{if(e.target===el)close()});
  MV.cv.addEventListener('wheel',e=>{e.preventDefault();const W=MV.cv.width,H=MV.cv.height,s=Math.min(W,H)/(BOX.x*2)*MV.z;const wx=MV.cx+(e.offsetX-W/2)/s,wz=MV.cz+(e.offsetY-H/2)/s;
   const nz=clamp(MV.z*Math.exp(-e.deltaY*.0018),1,24);const s2=Math.min(W,H)/(BOX.x*2)*nz;MV.cx=wx-(e.offsetX-W/2)/s2;MV.cz=wz-(e.offsetY-H/2)/s2;MV.z=nz;draw()},{passive:false});
  MV.cv.addEventListener('mousedown',e=>{MV.drag={x:e.clientX,y:e.clientY,cx:MV.cx,cz:MV.cz};e.preventDefault()});
  /* the teleport map (B): a click (not a drag) takes you there */
  if(window.__mapTP){const hint=document.createElement('div');hint.className='tphint';hint.textContent='Click anywhere on the map to teleport there · drag to move · scroll to zoom';hint.style.cssText='position:absolute;left:50%;top:14px;transform:translateX(-50%);background:rgba(0,0,0,.65);color:#ffe9a8;padding:6px 12px;border-radius:6px;font:14px system-ui,sans-serif;pointer-events:none;z-index:2';el.querySelector('.mapwin').appendChild(hint);MV.cv.style.cursor='crosshair';
   MV.cv.addEventListener('mouseup',e=>{const d0=MV.tpDown;if(!d0||Math.hypot(e.clientX-d0[0],e.clientY-d0[1])>6)return;const W=MV.cv.width,H=MV.cv.height,s=Math.min(W,H)/(BOX.x*2)*MV.z;const r=MV.cv.getBoundingClientRect(),ox=(e.clientX-r.left)*W/r.width,oy=(e.clientY-r.top)*H/r.height;
    const wx=clamp(Math.round(MV.cx+(ox-W/2)/s),-BOX.x+5,BOX.x-5),wz=clamp(Math.round(MV.cz+(oy-H/2)/s),-BOX.x+5,BOX.x-5);window.__mapTP=false;close();tpTo(wx,wz);msg(`Teleported to ${wx}, ${wz}.`,'#060')});
   MV.cv.addEventListener('mousedown',e=>{MV.tpDown=[e.clientX,e.clientY]})}
  addEventListener('mousemove',e=>{if(!MV.drag||!MV.el)return;const s=Math.min(MV.cv.width,MV.cv.height)/(BOX.x*2)*MV.z;MV.cx=MV.drag.cx-(e.clientX-MV.drag.x)/s;MV.cz=MV.drag.cz-(e.clientY-MV.drag.y)/s;draw()});
  addEventListener('mouseup',()=>{MV.drag=null});
  MV.cv.addEventListener('dblclick',e=>{MV.z=clamp(MV.z*2,1,24);draw()});
  const loop=()=>{if(!MV.el)return;draw();setTimeout(loop,250)};loop();dirty();setHint()};
 const st=document.createElement('style');st.textContent=`#bigmap{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.35);display:grid;place-items:center}
#bigmap .mapwin{position:relative;width:min(560px,80vw,72vh);height:min(560px,80vw,72vh);padding:6px;background:rgba(26,20,13,.95);border:1px solid #b8964e;border-radius:4px;box-shadow:0 0 0 1px #000,0 0 0 4px rgba(26,20,13,.9),0 0 0 5px #6a5634,0 12px 40px rgba(0,0,0,.7);box-sizing:border-box}
#bigmap canvas{display:block;width:100%;height:100%;border-radius:2px;cursor:grab;background:#22344a}#bigmap canvas:active{cursor:grabbing}
#bigmap button{position:absolute;right:4px;top:-1px;width:14px;height:14px;padding:0;border:0;background:none;color:#c8b088;font-size:11px;line-height:14px;cursor:pointer;z-index:2}#bigmap .mapwin button{top:-17px;right:-2px;font-size:13px;width:18px;height:18px;color:#e8d8b0;text-shadow:0 1px 2px #000}#bigmap button:hover{color:#fff}`;document.head.appendChild(st)}
/* /time <hour>: set the clock, e.g. /time 12 for midday, /time 23 for 11pm, /time 6.5 for half six */
{const _rc4=runCommand;window.runCommand=runCommand=function(t){const m=String(t).trim().toLowerCase().match(/^\/time\s+(\d{1,2})(?:[:.](\d{1,2}))?$/);if(!m)return _rc4(t);
  let h=+m[1],mi=m[2]!=null?(m[2].length===1&&String(t).includes('.')?+m[2]*6:+m[2]):0;if(h>24||mi>59){msg('Use /time 0–23, e.g. /time 12 or /time 18:30.','#a00');return}h=(h+mi/60)%24;
  const cN=((h-6)/24+1)%1;TIME0=Date.now()-((cN-.15+1)%1)*DAYSEC*1000;if(!SET.day){SET.day=true;if(typeof saveSet==='function')saveSet()}
  msg(`Time set to ${String(Math.floor(h)).padStart(2,'0')}:${String(Math.round((h%1)*60)).padStart(2,'0')}.`,'#060');if(typeof save==='function')try{save()}catch(e){}}}
