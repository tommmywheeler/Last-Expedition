/* =====================================================================
   THE LAST EXPEDITION — gameplay pass
   1. MMO skills switched off (no XP, no levels, no level gates)
   2. one cooking rule: every raw meat and fish cooks into a cooked version
   3. developer panel (Ctrl/⌘+S)
   4. the market: traders behind the stalls
   5. the opening quest "The Lord's Coat": Edric (merchant) → Wren (hunter's shop) → Old Gil (farmer, at the gate)
      → hunt deer at the marked grounds → back to Edric
   ===================================================================== */
(function(){
const $q=s=>document.querySelector(s);

/* ---------- 1. no MMO skills ---------- */
const lockSkills=()=>{for(const s in LV){if(s==='hitpoints')continue;if(XPS[s]<XP[99])XPS[s]=XP[99];LV[s]=99}};
lockSkills();setInterval(lockSkills,2000);
{const _ax=addXP;window.addXP=addXP=function(s,amt,raw){if(s in SKMAP)s=SKMAP[s];if(s==='hitpoints')return _ax(s,amt,raw)}}
XPCB=null;LVLCB=null;
{const _m=msg;window.msg=msg=function(t,c){if(typeof t==='string')t=t.replace(/,?\s*(and\s+)?\+?[\d,]+\s+(?:[A-Z][a-z]+\s+)?XP\b/g,'').replace(/\s+([.,])/g,'$1').replace(/:\s*\./,'.');return _m(t,c)}}
{const st=document.createElement('style');st.textContent='#skorb,#lvl,#skp,#xpc{display:none!important}';document.head.appendChild(st)}
{const _st=setTab;window.setTab=setTab=function(t,c){if(t==='skills')return;return _st(t,c)}}
for(const k in NPCD)if(NPCD[k].opts)NPCD[k].opts=NPCD[k].opts.filter(o=>o!=='Pickpocket');

/* ---------- 2. cooking: any raw meat or fish, at a fire or from the inventory beside one ---------- */
for(const raw in MEATV)if(!COOK[raw])COOK[raw]={out:MEATV[raw],lvl:1,xp:0,stop:1,burnt:'burnt_meat'};
for(const raw in COOK)if(!MEATV[raw])MEATV[raw]=COOK[raw].out;
for(const raw in COOK){const d=IT[raw];if(d&&!/cook/i.test(d.ex||''))d.ex=(d.ex?d.ex+' ':'')+'Cook it over a fire.'}

/* ---------- quest state ---------- */
const Q1=(()=>{try{return Object.assign({s:0},JSON.parse(localStorage.getItem('tle_q1')||'{}'))}catch(e){return{s:0}}})();
const qSave=()=>{try{localStorage.setItem('tle_q1',JSON.stringify(Q1))}catch(e){}};
window.Q1=Q1;
const HIDES=2,PAY=150;
const GATES={N:{x:.5,z:-61,gil:[4.5,-53.5]},S:{x:.5,z:61,gil:[4.5,53.5]},E:{x:61,z:.5,gil:[53.5,4.5]},W:{x:-61,z:-15.5,gil:[-54.5,-13.5]}};
const GATEN={N:'north',S:'south',E:'east',W:'west'};

/* the deer grounds: the nearest stretch of good deer country outside town */
function findSite(){const hab=ANIM.deer.hab,ok=(x,z)=>{const c=colMix(x,z);return c&&hab.includes(c.b)&&c.h>SEA+1.5};
 for(const r of[320,380,440,520,620,740,880])for(let a=0;a<360;a+=15){const t=a*Math.PI/180,x=Math.round(Math.sin(t)*r),z=Math.round(-Math.cos(t)*r);
  let good=0;for(const[dx,dz]of[[0,0],[25,0],[-25,0],[0,25],[0,-25],[18,18],[-18,-18]])if(ok(x+dx,z+dz))good++;if(good>=6)return{x,z}}
 return{x:0,z:-400}}
function nearestGate(x,z){let best='N',bd=1e9;for(const k in GATES){const g=GATES[k],d=Math.hypot(g.x-x,g.z-z);if(d<bd){bd=d;best=k}}return best}
function ensureSite(){if(!Q1.site){Q1.site=findSite();Q1.gate=nearestGate(Q1.site.x,Q1.site.z);qSave()}return Q1.site}

/* ---------- 4. market traders and the quest characters ---------- */
const TR={
 edric:{n:'Edric Thorne',look:{seed:71,body:'#4a2a5a',robe:'#4a2a5a',hair:'#3a2a1e',beard:1}},
 wren:{n:'Wren Bell',look:{seed:83,body:'#3a5a3a',hairS:'long',hair:'#8a4a2a'}},
 gil:{n:'Old Gil Harrow',look:{seed:97,body:'#6a5a3a',hair:'#c8c0b0',beard:1}},
 tveg:{n:'Marla the grocer',look:{seed:12,body:'#5a6a3a',robe:'#5a6a3a',hairS:'long',hair:'#6a3a1e'},lines:['Turnips! Fresh this morning!','Apples from the south orchards — sweetest you\'ll find.','Cabbages, two a copper. Don\'t squeeze them.']},
 tbread:{n:'Hob the baker',look:{seed:23,body:'#c8b898',hair:'#3a2a1e'},lines:['Bread\'s still warm. Mind your fingers.','A loaf in your pack weighs nothing and saves a cold night.']},
 tcloth:{n:'Ines the weaver',look:{seed:34,body:'#6a2a6a',robe:'#6a2a6a',hairS:'long',hair:'#1e1612'},lines:['Wool from the high pastures. It keeps the wind out — for a while.','If you want warmer than wool, you\'ll need furs. Hunt them, or pay someone who does.']},
 tmeat:{n:'Brann the butcher',look:{seed:45,body:'#8a3a2a',hair:'#8a8a8a',beard:1},lines:['Venison\'s dear this month. Nobody\'s hunting.','Cook it properly. Raw meat\'ll do you no favours.']},
 tfish:{n:'Tilly Brack',look:{seed:56,body:'#2a5a7a',robe:'#2a5a7a',hairS:'long',hair:'#a85a2a'},lines:['Trout from the river, pike from the lake. Fresh as you\'ll get.','Any fish cooks up nicely over a fire.']},
 tpots:{n:'The potter',look:{seed:67,body:'#8a5a2a',hair:'#4a2a1a'},lines:['Mind the pots, mind the pots.','Every pot made right here in Brackenford.']},
 tcandle:{n:'The chandler',look:{seed:78,body:'#6a6a2a',hair:'#c8c0b0'},lines:['Tallow candles, beeswax for the gentry.','Long nights up north. Take a candle or two.']}};
const MKPOS={tveg:35,edric:55,tbread:125,tcloth:145,tmeat:305,tfish:325};
const QN={};/* quest NPC objects */
function placeTraders(){for(const k in TR){if(NPCS.some(n=>n.k===k))continue;const D=TR[k];NPCD[k]={n:D.n,opts:['Talk-to'],look:folkLook(D.look)};
  let x,z,yaw=0;if(MKPOS[k]!=null){const a=MKPOS[k]*Math.PI/180;x=Math.cos(a)*8.9;z=Math.sin(a)*8.9;yaw=Math.atan2(Math.cos(a),Math.sin(a))}
  else if(k==='tpots'){x=6.7;z=20;yaw=Math.PI/2}else if(k==='tcandle'){x=-5.7;z=20;yaw=-Math.PI/2}
  else if(k==='wren'){x=-12.5;z=8.4;yaw=Math.PI}
  else if(k==='gil'){ensureSite();const g=GATES[Q1.gate].gil;x=g[0];z=g[1];yaw=0}
  const n=addNpc(k,Math.floor(x),Math.floor(z),0);n.x=x;n.z=z;n.home.x=x;n.home.z=z;n.yaw=yaw;n.y=TH+1;QN[k]=n}}
/* talking to the market traders */
{const _na=npcAct;window.npcAct=npcAct=function(n,op){const D=TR[n.k];if(!D)return _na(n,op);if(dist2(n,P)>4.5){msg('You need to get closer.');return}n.talk=performance.now()+9000;
 if(n.k==='edric')return edricTalk(n);if(n.k==='wren')return wrenTalk(n);if(n.k==='gil')return gilTalk(n);
 const l=D.lines[ri(0,D.lines.length-1)];say(n,l);talk(D.n,l)}}

/* ---------- dialogue helper: a run of pages, each [speaker, text] or just text (the NPC) ---------- */
function seq(who,pages,done){const go=i=>{if(i>=pages.length){endDlg();if(done)done();return}const p=pages[i];
 if(typeof p==='function')return p(()=>go(i+1));
 const[sp,t]=Array.isArray(p)?p:[who,p];talk(sp,t,()=>go(i+1))};go(0)}

/* ---------- the opening quest ---------- */
const STEPS=['Speak to Edric Thorne at the market','Speak to Wren at Bell\'s Bow & Tool','Head out of town','Hunt deer at the marked grounds','Bring the deer hides to Edric Thorne'];
function stepText(){if(Q1.s===3)return`Hunt deer at the marked grounds and skin them for their hides (${Math.min(HIDES,invCount('deer_hide'))}/${HIDES})`;if(Q1.s===2)return`Leave by the ${GATEN[Q1.gate]||''} gate`.replace('  ',' ');return STEPS[Q1.s]||''}
function setStage(s){Q1.s=s;qSave();updTrack(true);dirty()}

function edricTalk(n){const E='Edric Thorne';
 if(Q1.s===0)return seq(E,[
  'Ah — a new face! And you\'ve the look of someone who knows one end of a bow from the other. Come, come — out of the wind.',
  'Edric Thorne. Furs, leathers, fine goods. If it\'s soft and it\'s worth something, it passes across this table sooner or later.',
  [ME,'You look like a man with a problem.'],
  'Ha! Is it that plain? Then I\'ll be honest with you, traveller. I\'m in a bind.',
  'Lord Aldous Venn — richest man between here and the Greyreach — has decided he wants a riding coat. Not just any coat. Deer-hide, soft as butter, cut and stitched by my own hand.',
  'He\'s paying three times what it\'s worth. Enough to keep this stall standing through the winter... and between us, it needs it.',
  'Trouble is, my huntsman — old Bram — put his back out hauling a stag across the ford last week. He can barely lift a mug, never mind a bow.',
  'And Lord Venn\'s man rides in to collect at the end of the month. If I\'ve no coat for him, he\'ll take his silver — and his good word — to the furriers in Frosthook.',
  [ME,'Why not buy the hides from the tannery?'],
  'Because what the tanners sell me is rubbish! Nicked, scraped thin, half of them taken from animals that died of old age in a ditch. Lord Venn would know. He knows everything that touches his skin.',
  'No. I need hides from clean kills. A good shot, a sharp knife, and someone who cares how the job\'s done.',
  done=>ask(E,'Two deer hides. That\'s all I ask. Bring them to me and I\'ll pay you handsomely — a hundred and fifty coins, and first word of any work that comes across this table.',[
   ['I\'ll do it.',()=>{endDlg();done()}],
   ['I\'m no huntsman.',()=>talk(E,'Nobody is, until they are. Every hunter in this valley started with a borrowed bow and a deer that ran faster than they did. Will you try?',()=>ask(E,'Will you try?',[['All right — I\'ll do it.',()=>{endDlg();done()}],['Not today.',()=>{endDlg();talk(E,'Think on it. I\'ll be here — I\'m always here.')}]]))]]),
  'Splendid! Splendid. You won\'t regret it.',
  'Now — you\'ll want proper kit and a little know-how before you go wandering into the woods. Go and see Wren at Bell\'s Bow & Tool — the stone shop on the west side of the square, by the forge.',
  'Tell her Edric sent you. She\'ll set you right — she\'s sharper than her uncle, though don\'t tell Orin I said so.'
 ],()=>{setStage(1);note('Edric Thorne, the fur merchant, needs two deer hides from clean kills for Lord Venn\'s riding coat. He\'ll pay 150 coins. First, Wren at Bell\'s Bow & Tool can kit you out.','story');msg('Quest started: The Lord\'s Coat','#800080');snd&&snd('level')});
 if(Q1.s===1)return talk(E,'Wren\'s at Bell\'s Bow & Tool, on the west side of the square. Go on — she\'ll be expecting you.');
 if(Q1.s===2||Q1.s===3){const h=invCount('deer_hide');if(h>=HIDES){setStage(4);return edricTalk(n)}return talk(E,h?`One hide — good, clean work. One more and Lord Venn has his coat.`:`Two deer hides, clean kills. Lord Venn\'s man won\'t wait forever — and neither will my creditors.`)}
 if(Q1.s===4){if(invCount('deer_hide')<HIDES){setStage(3);return edricTalk(n)}
  return seq(E,['Are those...? Let me see. Let me see!',
   'Clean. Not a nick in them. Whoever taught you to use a knife taught you well. These are beautiful — Lord Venn will have the finest coat north of the river.',
   done=>{invRemove('deer_hide',HIDES);P.coins=(P.coins||0)+PAY;if(typeof updCoins==='function')updCoins();msg(`Edric pays you ${PAY} coins.`,'#060');done()},
   'A hundred and fifty, as promised — and worth every copper.',
   'Now, I said I\'d pass on any work that came my way, and I keep my word. Hettie Marlow at the smokehouse — east side of the square — is forever short of hunters. She pays fair, and if you do right by her, she\'ll put your name to bigger people than me.',
   'And when you\'ve got furs to sell, you know where my table is.'],()=>{setStage(5);QMARKset();note('You brought Edric Thorne two deer hides and were paid 150 coins. Hettie Marlow at the smokehouse is looking for hunters.','story');
    msg('Quest complete: The Lord\'s Coat','#800080');if(typeof UI!=='undefined'&&UI.questDone)UI.questDone('The Lord\'s Coat',['150 coins','An introduction to Hettie Marlow']);try{snd('level')}catch(e){}})}
 return talk(E,['Lord Venn wore that coat to the harvest feast. Half the county\'s asked where he got it.','Furs, hides, leathers. Bring me something good and I\'ll pay you fairly for it.'][ri(0,1)])}

function wrenTalk(n){const W='Wren Bell';
 if(Q1.s<1)return talk(W,'Bows, arrows, knives and traps — if you\'re heading into the wilds, Bell\'s has what you need. Uncle Orin\'s inside.');
 if(Q1.s>1)return talk(W,['Trails first, then prints. Slow and downwind. You\'ll be fine.','Cook what you kill and keep yourself warm. That\'s most of hunting, honestly.'][ri(0,1)]);
 ensureSite();const dir=GATEN[Q1.gate];
 seq(W,[
  'Edric sent you? Ha — let me guess. Lord Venn\'s coat. He\'s told half the market about it already.',
  'Right then. Deer. They\'re skittish, they\'re quick, and they\'ll smell you long before you see them. But they\'re creatures of habit — and that\'s your way in.',
  'Animals walk the same paths, day after day. Game trails. Out in the wild you\'ll see them as worn lines through the grass and the undergrowth.',
  'When you find one, walk onto it and study it — look at the ground and use it. You\'ll learn what\'s been using it, and how recently. A deer trail is your best friend.',
  'Then there\'s footprints. Fresh ones are crisp and dark; older ones fade away to nothing. Find fresh prints, follow them, and they\'ll take you right to your animal.',
  'When you\'re close, crouch — Shift — and move slowly. Come at them from downwind if you can. A deer that hears you is a deer that\'s gone.',
  [ME,'And when I bring one down?'],
  'Walk up to it and use your knife. Skin it carefully — clean shots and careful cuts make good hides, and Edric will check every inch, believe me.',
  'Now, your kit. You\'ve five tools, always on your belt:',
  'One — your bow. Hold to draw, let go to loose. A full draw flies flat and hits hard. Two — the hammer: that\'s how you build a shelter.',
  'Three — the axe, for felling trees and splitting logs. Four — the knife, for skinning, butchering and whittling arrows. Five — the tinderbox, to light a fire.',
  'Everything else lives in your pack. Open it with Tab or E.',
  [ME,'Anything else?'],
  done=>{giveStarterClothes();done()},
  'Yes — you\'ll not get far dressed like that. Here: a wool cap, tunic, trousers and boots. Not much, but it\'ll keep the chill off. Four points of warmth, all told — I\'ve put them on you.',
  `The deer graze out past the ${dir} gate. Old Gil works the fields there — say hello on your way. He\'s been out in every kind of weather this valley has and he\'ll want to tell you all about it.`,
  'Good luck. And bring back what you borrow — Uncle Orin counts the arrows.'
 ],()=>{setStage(2);note(`Wren explained game trails, footprints and your tools, and gave you a set of wool clothing. Head out through the ${dir} gate.`,'story')})}

function giveStarterClothes(){for(const slot of['head','body','legs','feet']){const id='cl_wool_'+slot;if(EQ[slot]===id||invCount(id))continue;invAdd(id,1);const i=INV.findIndex(s=>s&&s.id===id);if(i>=0&&!EQ[slot])try{equip(i)}catch(e){}}
 if(typeof drawEquip==='function')drawEquip();dirty();msg('Wren gives you a wool cap, tunic, trousers and boots (+4 warmth).','#060')}

function gilTalk(n){const G='Old Gil Harrow';
 if(Q1.s<2)return talk(G,['Them cows won\'t milk themselves.','Weather\'s turning, mark my words. My knee\'s never wrong.'][ri(0,1)]);
 if(Q1.s>2)return talk(G,Q1.s===3?'The deer grounds are marked on your map. Mind the wolves, and keep warm.':'Back in one piece! Good. Not everyone is.');
 if(gilBusy)return;gilBusy=1;n.talk=performance.now()+60000;const site=ensureSite(),dir=compassWord(site.x,site.z);
 seq(G,[
  'Oi! You there — with the bow! Off hunting, are you? Hold up a moment.',
  'Word of advice from someone who\'s buried a few overconfident young things: respect the weather.',
  'Round here, it\'s kind. Go south and it\'s warmer still — wetlands, and jungle further on, where the heat\'ll have you sweating through your furs.',
  'But go north... every few miles it bites a little harder. Snow. Wind that cuts through wool like it isn\'t there. Up past the Marches, folk freeze in their sleep.',
  'Your clothes are your life out there. Keep an eye on your warmth. The further north you go, the better the furs you\'ll need — wool won\'t see you past the first snows.',
  'So hunt, trade, and get yourself better clothing before you push on. Hides from what you kill can be sewn into warmer gear, or sold for coin to buy it.',
  [ME,'And if the weather catches me out?'],
  'Then don\'t push through it — that\'s how they find you in spring. Build a shelter with that hammer of yours, and light a fire beside it.',
  'A roof, a fire and a full belly will see you through most nights. And cook your meat — raw meat barely fills you. Any fire will do.',
  `Now — deer, is it? There\'s good grazing ${dir} of here, at the edge of the trees. I see them most mornings.`,
  'I\'ve marked it on your map. Go on, then — and mind the wolves.'
 ],()=>{gilBusy=0;setStage(3);QMARKset();note(`Old Gil marked good deer grazing ${dir} of town on your map. Bring Edric two deer hides.`,'story');msg('The deer grounds are marked on your map (M).','#060')})}
let gilBusy=0;
function compassWord(x,z){const a=(Math.atan2(x,-z)*180/Math.PI+360)%360;return['north','north-east','east','south-east','south','south-west','west','north-west'][Math.round(a/45)%8]}

/* ---------- targets: compass, map and minimap marker ---------- */
function qTarget(){const n=k=>QN[k]&&{x:QN[k].x,z:QN[k].z};
 if(Q1.s===0){const a=55*Math.PI/180;return{n:'Edric Thorne',x:Math.cos(a)*6.3,z:Math.sin(a)*6.3,npc:'edric'}}
 if(Q1.s===1)return Object.assign({n:'Wren Bell',npc:'wren'},n('wren')||{x:-12.5,z:7.4});
 if(Q1.s===2){ensureSite();const g=QN.gil;return Object.assign({n:'Old Gil Harrow',npc:'gil'},g?{x:g.x,z:g.z}:{x:GATES[Q1.gate].gil[0],z:GATES[Q1.gate].gil[1]})}
 if(Q1.s===3){const s=ensureSite();return{n:'Deer grounds',x:s.x,z:s.z,broad:1}}
 if(Q1.s===4){const a=55*Math.PI/180;return{n:'Edric Thorne',x:Math.cos(a)*6.3,z:Math.sin(a)*6.3,npc:'edric'}}
 return null}
function QMARKset(){const t=qTarget();window.QMARK=t?{x:t.x,z:t.z,n:t.n}:null}
{const _ct=compassTarget;window.compassTarget=compassTarget=function(){const t=qTarget();if(t)return{n:t.n,x:t.x,z:t.z,broad:t.broad};return _ct()}}

/* ---------- the gold path ---------- */
const GP={pts:[],t:0,key:''};
const inTown=(x,z)=>Math.abs(x)<60&&Math.abs(z)<60;
function walk(x,z){const b=getB(x,TH+1,z),g=getB(x,TH,z),h=getB(x,TH+2,z);const air=v=>v===A||(BD[v]&&BD[v].cross);return air(b)&&air(h)&&!air(g)&&g!==WATER}
function bfs(sx,sz,tx,tz){const R=62,W=R*2+1,id=(x,z)=>(z+R)*W+(x+R);if(Math.abs(sx)>R||Math.abs(sz)>R||Math.abs(tx)>R||Math.abs(tz)>R)return null;
 const prev=new Int32Array(W*W).fill(-1),q=new Int32Array(W*W);let h=0,t=0;const s=id(sx,sz),goal=id(tx,tz);prev[s]=s;q[t++]=s;
 while(h<t){const c=q[h++];if(c===goal)break;const cx=c%W-R,cz=Math.floor(c/W)-R;for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+dx,nz=cz+dz;if(Math.abs(nx)>R||Math.abs(nz)>R)continue;const k=id(nx,nz);if(prev[k]>=0)continue;if(k!==goal&&!walk(nx,nz))continue;prev[k]=c;q[t++]=k}}
 if(prev[goal]<0)return null;const out=[];for(let c=goal;c!==s;c=prev[c])out.push([c%W-R+.5,Math.floor(c/W)-R+.5]);out.push([sx+.5,sz+.5]);return out.reverse()}
function smooth(p){/* drop corner cells so the line runs straight where it can */if(p.length<3)return p;const o=[p[0]];for(let i=1;i<p.length-1;i++){const a=p[i-1],b=p[i],c=p[i+1];if((b[0]-a[0])*(c[1]-b[1])!==(b[1]-a[1])*(c[0]-b[0]))o.push(b)}o.push(p[p.length-1]);return o}
function nearestWalk(x,z){x=Math.floor(x);z=Math.floor(z);if(walk(x,z))return[x,z];for(let r=1;r<5;r++)for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++)if(walk(x+dx,z+dz))return[x+dx,z+dz];return[x,z]}
function buildPath(){const T=qTarget();GP.pts=[];if(!T||Q1.s>=5)return;
 const d=Math.hypot(T.x-P.x,T.z-P.z);if(d<(T.broad?40:2.6))return;
 let poly=null;const pIn=inTown(P.x,P.z),tIn=inTown(T.x,T.z);
 if(pIn){let gx=T.x,gz=T.z;if(!tIn){const g=GATES[nearestGate(T.x,T.z)];gx=g.x>60?60:g.x<-60?-60:g.x;gz=g.z>60?60:g.z<-60?-60:g.z}
  const[sx,sz]=nearestWalk(P.x,P.z),[tx,tz]=tIn?nearestWalk(gx,gz):[Math.floor(gx),Math.floor(gz)];const p=bfs(sx,sz,tx,tz);if(p){poly=smooth(p);if(!tIn){const L=Math.hypot(T.x-gx,T.z-gz);poly.push([gx+(T.x-gx)/L*25,gz+(T.z-gz)/L*25])}}}
 if(!poly){/* out in the wild, or no route found: a straight run toward the target (or toward the nearest gate if the target is in town) */let tx=T.x,tz=T.z;if(tIn&&!pIn){const g=GATES[nearestGate(P.x,P.z)];tx=g.x;tz=g.z}const L=Math.hypot(tx-P.x,tz-P.z)||1;poly=[[P.x,P.z],[P.x+(tx-P.x)/L*Math.min(L,40),P.z+(tz-P.z)/L*Math.min(L,40)]]}
 /* sample every metre, up to 55 m ahead, stopping short of the target */
 const out=[];let acc=0,lim=55;for(let i=0;i<poly.length-1&&acc<lim;i++){const[a0,b0]=poly[i],[a1,b1]=poly[i+1],L=Math.hypot(a1-a0,b1-b0);for(let s=(i?0:2.6);s<L&&acc<lim;s+=1.1){const x=a0+(a1-a0)*s/L,z=b0+(b1-b0)*s/L;if(Math.hypot(x-T.x,z-T.z)<1.6)break;out.push([x,z]);acc+=1.1}}
 GP.pts=out}
setInterval(()=>{try{if(Q1.s<5&&!(typeof P==='undefined'))buildPath()}catch(e){}},600);
{const _de=drawEntities;window.drawEntities=drawEntities=function(){const r=_de.apply(this,arguments);try{if(!GP.pts.length||DLG)return r;const t=performance.now()/1000;
 for(let i=0;i<GP.pts.length;i++){const[x,z]=GP.pts[i];let y;if(inTown(x,z))y=TH+1;else{const h=terrH(x,z);if(isNaN(h))continue;y=h}
  const k=.55+.45*Math.max(0,Math.sin(t*3.2-i*.45)),fade=Math.min(1,(GP.pts.length-i)/8);X.reset();X.t(x,y+.03,z);X.r(1,Math.PI/4);const s=.09+.03*k;box(-s,0,-s,s,.035,s,[1.15*k*fade+.1,.86*k*fade+.06,.22*k*fade],1)}}catch(e){}return r}}

/* ---------- current task (top left): whatever you're doing right now, in the order the compass follows —
   the opening quest, then your contract, then a side quest, then the story; the first one is the one the compass points to ---------- */
function storyTask(){if(typeof RH==='undefined'||!RH.story)return null;const S=RH.story,TF='Three Fingers Lookout';
 const killed=RH.legends&&RH.legends.whitemaw==='dead'||invCount('legend_whitemaw')||invCount('white_maw_pelt');
 if(S.home)return null;
 if(invCount('tomas_remains'))return S.done?'Bring Tomas home to the church in Brackenford':`Take what you found to Alden Rook at ${TF}`;
 if(S.stage===3&&!S.remains)return`Search the cleft past the White Maw's den, north-east of ${TF}`;
 if(killed&&!S.told)return`Tell Alden Rook at ${TF} that the White Maw is dead`;
 if(S.stage>=2)return`Hunt the White Maw in the glacier valleys north-east of ${TF}`;
 if(S.met)return`Talk to Alden Rook again at ${TF}`;
 if(S.heardAlden)return`Find Alden Rook at ${TF}`;
 return null}
function curTasks(){const out=[];
 if(Q1.s<5)out.push({t:'The Lord\'s Coat',o:stepText()});
 if(typeof RH!=='undefined'){
  const c=RH.con;if(c&&EMP[c.emp]&&IT[c.item]){const have=Math.min(invCount(c.item),c.n),E=EMP[c.emp].n;
   out.push({t:`Contract · ${E}`,o:have>=c.n?`Take the ${IT[c.item].n.toLowerCase()} back to ${E} (${have}/${c.n})`:`${ANIM[c.sp]?ANIM[c.sp].n:'Animal'}: ${IT[c.item].n.toLowerCase()} ${have}/${c.n} · search ${zoneDir(c.zid)}`})}
  const sd=RH.side;if(sd&&RHNPC[sd.giver]&&IT[sd.item]){const have=Math.min(invCount(sd.item),sd.n),G=RHNPC[sd.giver].n;
   out.push({t:`Side quest · ${G}`,o:have>=sd.n?`Take it back to ${G} (${have}/${sd.n})`:`${IT[sd.item].n} ${have}/${sd.n}`})}
  const st=storyTask();if(st)out.push({t:'The Last Expedition',o:st});
  if(!out.length&&Q1.s>=5&&!RH.con&&!RH.done)out.push({t:'Find work',o:'Ask Hettie Marlow at the smokehouse, east side of the square, for a contract'})}
 return out}
let trackSig='';function updTrack(force){let el=$q('#qtrack');if(!el){el=document.createElement('div');el.id='qtrack';document.body.appendChild(el);
  const st=document.createElement('style');st.textContent=`#qtrack{position:fixed;left:12px;top:78px;z-index:20;pointer-events:none;max-width:340px;font:15px 'RSSmall','RS',sans-serif;color:#f0e4c8;text-shadow:1px 1px 0 #000,0 0 6px rgba(0,0,0,.6);transition:opacity .4s}
#qtrack .hd{font:12px 'RSSmall','RS',sans-serif;color:#c8b48a;letter-spacing:.5px;text-transform:uppercase;margin-bottom:3px}
#qtrack .tk{margin-bottom:7px}#qtrack .tk.sub{opacity:.78;font-size:14px}#qtrack .tk.sub b{font-size:15px;color:#e8c878}
#qtrack b{display:block;font:17px 'RS',sans-serif;color:#ffd040;margin-bottom:2px}#qtrack .dot{display:inline-block;width:7px;height:7px;background:#ffd040;transform:rotate(45deg);margin-right:7px;vertical-align:1px;box-shadow:0 0 0 1px #000}#qtrack .sub .dot{background:none;border:1px solid #e8c878;box-shadow:none;width:6px;height:6px}`;document.head.appendChild(st)}
 if(typeof DLG!=='undefined'&&DLG){el.style.opacity=0;trackSig='';return}
 const T=curTasks();const sig=JSON.stringify(T);if(sig===trackSig&&!force)return;trackSig=sig;
 if(!T.length){el.style.opacity=0;return}el.style.opacity=1;
 el.innerHTML=`<div class="hd">Current task</div>`+T.map((k,i)=>`<div class="tk${i?' sub':''}"><b>${esc(k.t)}</b><span class="dot"></span>${esc(k.o)}</div>`).join('')}
setInterval(()=>{try{updTrack();if(Q1.s===3&&invCount('deer_hide')>=HIDES){setStage(4);QMARKset();msg('You have both deer hides. Take them back to Edric Thorne at the market.','#060')}}catch(e){}},500);

/* ---------- people call out to you ---------- */
let callT=0;setInterval(()=>{try{if(typeof DLG==='undefined'||DLG||(typeof MOD!=='undefined'&&MOD))return;const now=performance.now();
 const E=QN.edric;if(E&&(Q1.s===0||Q1.s===4)&&Math.hypot(E.x-P.x,E.z-P.z)<14&&now-callT>16000){callT=now;say(E,Q1.s===0?'Traveller! A moment of your time — over here!':'Is that my hides? Come here, come here!')}
 const G=QN.gil;if(G&&Q1.s===2&&!gilBusy&&Math.hypot(G.x-P.x,G.z-P.z)<8){G.talk=now+60000;gilTalk(G)}}catch(e){}},300);

/* ---------- deer are plentiful at the marked grounds while you need them ---------- */
{const _sf=speciesFor;window.speciesFor=speciesFor=function(c,zid,x,z){const out=_sf(c,zid,x,z);if(Q1.s===3)for(const e of out)if(e[0]==='deer')e[1]*=8;return out}}
let deerT=0;setInterval(()=>{try{if(Q1.s!==3)return;const s=ensureSite(),d=Math.hypot(P.x-s.x,P.z-s.z);if(d>300)return;const now=performance.now();if(now-deerT<20000)return;
 const near=MOBS.filter(m=>m.alive&&m.k==='deer'&&Math.hypot(m.x-P.x,m.z-P.z)<140).length;if(near>=3)return;
 for(let tries=0;tries<12;tries++){const a=Math.atan2(s.x-P.x,s.z-P.z)+(Math.random()-.5)*2.2,r=55+Math.random()*30,x=Math.round(P.x+Math.sin(a)*r),z=Math.round(P.z+Math.cos(a)*r);const c=col(x,z);
  if(!c||!ANIM.deer.hab.includes(c.b)||c.h<=SEA+1)continue;if(typeof ecoOK==='function'&&!ecoOK(x,z))continue;ecoHerd('deer',ri(2,4),x,z);deerT=now;return}}catch(e){}},2500);

/* ---------- 3. developer panel (Ctrl/⌘+S) ---------- */
let DP=null;
window.toggleDevPanel=function(){if(DP){DP.remove();DP=null;return}try{document.exitPointerLock()}catch(e){}
 DP=document.createElement('div');DP.id='devpanel';
 const animals=Object.keys(ANIM).filter(k=>!ANIM[k].legend).sort().map(k=>`<option value="${k}">${ANIM[k].n}</option>`).join('');
 const B=(id,t)=>`<button data-a="${id}">${t}</button>`;
 DP.innerHTML=`<div class="dpw"><div class="dph">Developer panel <span>Ctrl/⌘+S to close</span><button data-a="close" class="x">✕</button></div>
 <div class="dps"><h4>Views</h4>${B('dev','Dev mode (animal labels, trails)')}${B('tp','Teleport map')}${B('obs','Observer mode (animals ignore you)')}${B('tags','Show animals around you')}${B('heat','Escape heatmap')}${B('trails','Game-trail overlay')}${B('perf','Performance meter')}${B('spec','Spectator mode (Ctrl/⌘+D)')}</div>
 <div class="dps"><h4>Spawn</h4><select id="dpsp">${animals}</select> size <input id="dpsz" type="number" min="0.4" max="3" step="0.1" value="1">${B('spawn','Spawn')}</div>
 <div class="dps"><h4>World</h4>${B('t6','Dawn')}${B('t12','Midday')}${B('t18','Dusk')}${B('t0','Midnight')}<br>Weather level <select id="dpwx"><option value="">natural</option>${[1,2,3,4,5,6,7,8,9,10].map(i=>`<option>${i}</option>`).join('')}</select>${B('wx','Set')}</div>
 <div class="dps"><h4>Player</h4>${B('kit','Give full kit')}${B('heal','Heal, feed and warm')}${B('home','Teleport to Brackenford')}${B('site','Teleport to deer grounds')}</div>
 <div class="dps"><h4>Opening quest</h4><span id="dpq"></span><br>${B('qnext','Skip to next step')}${B('qreset','Restart quest')}${B('qdone','Mark complete')}</div>
 <div class="dps"><h4>Tools</h4>${B('cmd','Command console (/)')}<label><input type="checkbox" id="dpkeys" ${window.DEVON?'checked':''}> Dev keys (H, Shift+H, B, L, K, I, /)</label></div></div>`;
 document.body.appendChild(DP);
 if(!$q('#dpcss')){const st=document.createElement('style');st.id='dpcss';st.textContent=`#devpanel{position:fixed;inset:0;z-index:90;display:grid;place-items:center;background:rgba(0,0,0,.35)}
#devpanel .dpw{width:min(560px,92vw);max-height:86vh;overflow:auto;background:rgba(26,20,13,.97);border:1px solid #b8964e;border-radius:6px;box-shadow:0 0 0 4px rgba(26,20,13,.9),0 0 0 5px #6a5634,0 12px 40px rgba(0,0,0,.7);padding:12px 16px;color:#f0e4c8;font:14px system-ui,sans-serif}
#devpanel .dph{font:20px 'RSB','RS',sans-serif;color:#ffd040;margin-bottom:6px;position:relative}#devpanel .dph span{font:12px system-ui;color:#a8946a;margin-left:8px}#devpanel .x{position:absolute;right:0;top:0;background:none;border:0;color:#e8d8b0;font-size:16px;padding:2px 6px}
#devpanel h4{margin:10px 0 6px;color:#e8c878;font:15px 'RS',sans-serif;border-bottom:1px solid #4a3a22;padding-bottom:3px}
#devpanel button{background:#3a2c1a;color:#f0e4c8;border:1px solid #7a6234;border-radius:4px;padding:5px 9px;margin:0 6px 6px 0;font:13px system-ui;cursor:pointer}#devpanel button:hover{background:#5a4426}#devpanel button.on{background:#6a5a1a;border-color:#ffd040}
#devpanel select,#devpanel input[type=number]{background:#1a140c;color:#f0e4c8;border:1px solid #7a6234;border-radius:4px;padding:4px;margin:0 6px 6px 0}#devpanel label{display:inline-flex;gap:6px;align-items:center;cursor:pointer}`;document.head.appendChild(st)}
 const sync=()=>{const on={spec:window.SPEC,obs:P.invis,tags:P.tags,heat:typeof HEAT!=='undefined'&&HEAT.show,trails:window.__trailX,perf:window.PERFON,dev:typeof DEVM!=='undefined'&&DEVM.on};DP.querySelectorAll('button[data-a]').forEach(b=>b.classList.toggle('on',!!on[b.dataset.a]));DP.querySelector('#dpq').textContent=Q1.s>=5?'Complete.':`Step ${Q1.s+1} of 5 — ${stepText()}`};sync();
 DP.addEventListener('mousedown',e=>{e.stopPropagation();if(e.target===DP)toggleDevPanel()});DP.addEventListener('keydown',e=>e.stopPropagation());
 DP.querySelector('#dpkeys').onchange=e=>{window.DEVON=e.target.checked;try{localStorage.setItem('tle_devkeys',window.DEVON?'1':'0')}catch(_){}};
 DP.addEventListener('click',e=>{const a=e.target.dataset&&e.target.dataset.a;if(!a)return;const rc=c=>{try{runCommand(c)}catch(_){}};
  switch(a){case'close':return toggleDevPanel();
   case'spec':toggleSpec();break;case'dev':devToggle();break;case'tp':toggleDevPanel();window.__mapTP=true;openMap();return;
   case'obs':P.invis=!P.invis;if(P.invis)for(const m of MOBS)if(m.tgt)m.tgt=0;msg(P.invis?'Observer mode on.':'Observer mode off.');break;
   case'tags':P.tags=!P.tags;break;case'heat':if(typeof HEAT!=='undefined')HEAT.show=!HEAT.show;break;case'trails':window.__trailX=!window.__trailX;break;
   case'perf':rc('/perf');break;
   case'spawn':rc(`/spawn ${DP.querySelector('#dpsp').value} ${DP.querySelector('#dpsz').value||1}`);break;
   case't6':rc('/time 6');break;case't12':rc('/time 12');break;case't18':rc('/time 18');break;case't0':rc('/time 0');break;
   case'wx':{const v=DP.querySelector('#dpwx').value;WX.Lf=v?+v:null;msg(v?`Weather forced to level ${v}.`:'Weather back to natural.');break}
   case'kit':rc('/kit');break;case'heal':P.hp=lv('hitpoints');P.food=20;P.water=20;WX.warm=100;dirty();break;
   case'home':tpTo(.5,12.5);break;case'site':{const s=ensureSite();tpTo(s.x,s.z);break}
   case'qnext':{if(Q1.s===0)Q1.s=1;else if(Q1.s===1){giveStarterClothes();Q1.s=2}else if(Q1.s===2){Q1.s=3;QMARKset()}else if(Q1.s===3){invAdd('deer_hide',Math.max(0,HIDES-invCount('deer_hide')));Q1.s=4}else if(Q1.s===4)Q1.s=5;setStage(Q1.s);QMARKset();break}
   case'qreset':Q1.s=0;gilBusy=0;setStage(0);QMARKset();break;case'qdone':setStage(5);QMARKset();break;
   case'cmd':toggleDevPanel();openCmd('/');return}
  sync()})};

/* the dev-mode perf meter is off unless you turn it on */
try{if(localStorage.getItem('eb_perf')!=='1'){window.PERFON=false}}catch(e){}

/* hold the trapping/lure tip cards back until you've left town on the hunt */
{const HELD=[];const _ss=showStudy;window.showStudy=showStudy=function(){if(Q1.s<3&&/^(Trapping|Lures)$/.test(arguments[0])){HELD.push([...arguments]);return}return _ss.apply(this,arguments)};
 setInterval(()=>{if(Q1.s>=3&&HELD.length&&!(typeof DLG!=='undefined'&&DLG)&&Math.hypot(P.x,P.z)>90){const a=HELD.shift();_ss.apply(null,a)}},4000)}
/* ---------- boot: once the world and townsfolk are ready ---------- */
(function qBoot(){const L=$q('#load');if(!L||L.style.display!=='none'||!NPCS.length||typeof RH==='undefined'){setTimeout(qBoot,400);return}
 try{placeTraders();QMARKset();updTrack(true);
  /* the settings screen lists the developer panel instead of the dev keys */
 }catch(e){console.error(e)}})();
})();

/* ---------- 4. spectator mode (Ctrl/⌘+D): dev view + invisible + click-the-map teleport + the / command console ---------- */
window.SPEC=false;
{const st=document.createElement('style');st.textContent=`#specb{position:fixed;left:50%;top:94px;transform:translateX(-50%);z-index:21;pointer-events:none;font:16px 'RSQuill',serif;color:#ffd040;text-shadow:0 1px 2px #000,0 0 6px rgba(0,0,0,.7);display:none;text-align:center}#specb small{display:block;white-space:nowrap;font:12px system-ui;color:#e8d8b0}body.spec #invisb{display:none!important}`;document.head.appendChild(st);
 const b=document.createElement('div');b.id='specb';b.innerHTML='Spectator mode<small>Invisible · M map: click to teleport · / for commands · Ctrl/⌘+D to leave</small>';document.body.appendChild(b);
 window.toggleSpec=function(){const on=window.SPEC=!window.SPEC;
  if(typeof DEVM!=='undefined'&&DEVM.on!==on)try{devToggle()}catch(e){}
  P.invis=on;if(on)for(const m of MOBS)if(m.alive){m.tgt=0;m.fleeT=0;m.watch=0;m.spooked=0}
  document.body.classList.toggle('spec',on);b.style.display=on?'block':'none';
  msg(on?'Spectator mode on — type /animals or /watch grizzly.':'Spectator mode off.',on?'#060':'#333');try{dirty()}catch(e){}};
 const _om=openMap;window.openMap=openMap=function(){if(window.SPEC)window.__mapTP=true;return _om.apply(this,arguments)}}
