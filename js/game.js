'use strict';
/* ===================== Settings ===================== */
const OKEY='elderbrook3d_opts';
const SET={v:5,chat:false,xp:100,free:true,rd:innerWidth<700?10:18,fov:75,sens:1,ui:innerWidth<700?.82:1,day:true,snd:true,tr:true,cmin:false,col:true,view:1,inv:false};
try{const o=JSON.parse(localStorage.getItem(OKEY)||'{}');if(!o.v||o.v<4){o.xp=100}if(!o.v||o.v<5){o.col=true;o.chat=false;o.v=5}Object.assign(SET,o)}catch(e){}
const saveSet=()=>{try{localStorage.setItem(OKEY,JSON.stringify(SET))}catch(e){}};

/* ===================== Player ===================== */
const P={coins:0,x:.5,y:TH+1,z:12.5,vx:0,vy:0,vz:0,yaw:0,pitch:-.1,ground:0,hp:10,pp:1,energy:100,run:false,style:0,autoRet:true,target:null,act:null,cd:0,eatCd:0,stun:0,dead:0,swing:0,use:null,useId:null,pr:new Set(),quick:[],agi:0,say:null,sayT:0,walkPh:0,speed:0,inWater:0,lastHurt:0};
const XPS={};SK.forEach(s=>XPS[s.id]=0);
const LV={};const refreshLv=()=>{SK.forEach(s=>LV[s.id]=lvlFor(XPS[s.id]));/* legacy skill names read from the new skills */LV.attack=LV.strength=LV.defence=LV.ranged=LV.combat;LV.hitpoints=99;/* everyone has 99 hitpoints */LV.slayer=LV.hunting;LV.camping=LV.building;LV.cooking=LV.firemaking=LV.survival};refreshLv();const lv=s=>LV[s]||1;
let SEL=0,INV=new Array(40).fill(null),EQ={},BANK=[],MSGS=[],KILLS={},TICK=0;
const SLOTS=['head','body','legs','feet','weapon'];const WEAR={head:1,body:1,legs:1,feet:1};SLOTS.forEach(k=>EQ[k]=null);
let Q={cook:0,forge:0,wyrm:0,skel:0,chapel:0,qp:0};
let KEYS={},SHIFT=false;
const MOBS=[],FSPOTS=[],LOOT=[],ITEMS=[],FALLING=[],PARTS=[],RESP=[],PENDING=[],HS=[];
let MSGCB=null,XPCB=null,LVLCB=null,AREACB=null,DLGCB=null,DIRTY=1;const dirty=()=>DIRTY=1;
function msg(t,c='#000'){MSGS.unshift([t,c]);if(MSGS.length>100)MSGS.pop();if(MSGCB)MSGCB(t,c)}
function say(e,t,ms=3500){e.say=t;e.sayT=performance.now()+ms}
const dist3=(a,b)=>Math.hypot(a.x-b.x,(a.y||0)-(b.y||0),a.z-b.z),dist2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const eye=()=>({x:P.x,y:(P.vis??P.y)+(P.sit?Math.min(.95,P.roofEye||9):(P.eyeH||1.62)),z:P.z});
const fwd=()=>({x:-Math.sin(P.yaw)*Math.cos(P.pitch),y:Math.sin(P.pitch),z:-Math.cos(P.yaw)*Math.cos(P.pitch)});

/* ===================== Sound ===================== */
let AC=null;function snd(type){if(!SET.snd)return;try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime,g_=AC.createGain();g_.connect(AC.destination);
 const tone=(f,d,w='square',v=.05,f2)=>{const o=AC.createOscillator();o.type=w;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);const gg=AC.createGain();gg.gain.setValueAtTime(v,t);gg.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(gg);gg.connect(AC.destination);o.start(t);o.stop(t+d)};
 const noise=(d,v=.08,fq=800)=>{const b=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);const s=AC.createBufferSource();s.buffer=b;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=fq;const gg=AC.createGain();gg.gain.value=v;s.connect(f);f.connect(gg);gg.connect(AC.destination);s.start(t)};
 ({chop:()=>{noise(.12,.12,500);tone(140,.08,'triangle',.06,90)},mine:()=>{tone(1400,.07,'square',.03,900);noise(.06,.05,3000)},hit:()=>{noise(.1,.14,400);tone(110,.1,'sawtooth',.04,60)},miss:()=>tone(220,.06,'triangle',.03,180),
  level:()=>{[523,659,784,1046].forEach((f,i)=>{const o=AC.createOscillator(),gg=AC.createGain();o.type='square';o.frequency.value=f;gg.gain.setValueAtTime(0,t+i*.11);gg.gain.linearRampToValueAtTime(.05,t+i*.11+.01);gg.gain.exponentialRampToValueAtTime(.001,t+i*.11+.3);o.connect(gg);gg.connect(AC.destination);o.start(t+i*.11);o.stop(t+i*.11+.32)})},
  splash:()=>noise(.25,.08,1200),pick:()=>tone(880,.06,'triangle',.04,1320),eat:()=>{noise(.08,.06,1500);setTimeout(()=>{try{noise(.08,.06,1500)}catch(e){}},120)},dig:()=>noise(.09,.09,700),fire:()=>noise(.4,.05,2000),hurt:()=>tone(300,.15,'sawtooth',.05,120),step:()=>noise(.03,.025,500)})[type]()}catch(e){}}

/* ===================== Inventory ===================== */
const invFree=()=>INV.filter(s=>!s).length;
let invCount=id=>id==='coins'?P.coins:INV.reduce((a,s)=>a+(s&&s.id===id?s.q:0),0);
function freeSlot(){const nf=typeof NFIX!=='undefined'?NFIX:5;for(let i=10;i<INV.length;i++)if(!INV[i])return i;for(let i=nf;i<10;i++)if(!INV[i])return i;return-1}
function invAdd(id,q=1){if(id==='coins'){P.coins+=q;dirty();return 0}const d=IT[id];if(d.st){const i=INV.findIndex(s=>s&&s.id===id);if(i>=0){INV[i].q+=q;dirty();return 0}const e=freeSlot();if(e<0)return q;INV[e]={id,q};dirty();return 0}
 while(q>0){const e=freeSlot();if(e<0)break;INV[e]={id,q:1};q--}dirty();return q}
function invRemove(id,q=1){if(id==='coins'){if(P.coins<q)return false;P.coins-=q;dirty();return true}for(let i=0;i<INV.length&&q>0;i++){const s=INV[i];if(!s||s.id!==id)continue;const t=Math.min(q,s.q);s.q-=t;q-=t;if(s.q<=0)INV[i]=null}dirty();return q===0}
const canHold=id=>id==='coins'||invFree()>0||(IT[id].st&&invCount(id)>0);
function give(id,q=1){const l=invAdd(id,q);if(l>0){dropLoot(P.x,P.y,P.z,[{id,q:l}],900,3);msg('Your inventory is full, so it drops to the ground.','#800')}}
function bankAdd(id,q){const b=BANK.find(b=>b.id===id);if(b)b.q+=q;else BANK.push({id,q})}
const hasItem=id=>invCount(id)>0||SLOTS.some(k=>EQ[k]===id);
function dropLoot(x,y,z,items,life=900,delay=.4){for(const it_ of items){let q=it_.q;const n=Math.min(4,Math.max(1,Math.ceil(q/50)));for(let i=0;i<n;i++){const qq=i===n-1?q:Math.floor(q/n);q-=qq;if(qq<=0)continue;const a=rnd()*TAU,v=1.5+rnd()*1.5;ITEMS.push({id:it_.id,q:qq,x,y:y+.6,z,vx:Math.cos(a)*v,vy:3+rnd()*2,vz:Math.sin(a)*v,life,delay,rot:rnd()*TAU})}}}
function itemsFrame(dt){for(let i=ITEMS.length-1;i>=0;i--){const it_=ITEMS[i];it_.life-=dt;if(it_.life<=0){ITEMS.splice(i,1);continue}it_.delay-=dt;const dx=P.x-it_.x,dy=(P.y+.6)-it_.y,dz=P.z-it_.z,d=Math.hypot(dx,dy,dz);
 if(it_.delay<=0&&d<(it_.walk?1.25:2.6)&&!P.dead&&canHold(it_.id)){const k=Math.min(1,dt*10);it_.vx=lerp(it_.vx,dx/d*7,k);it_.vy=lerp(it_.vy,dy/d*7,k);it_.vz=lerp(it_.vz,dz/d*7,k);if(d<.8){invAdd(it_.id,it_.q);ITEMS.splice(i,1);snd('pick');pickPop(it_.id,it_.q);continue}}else{it_.vy-=20*dt;it_.vx*=1-dt*2;it_.vz*=1-dt*2}
 const ny=it_.y+it_.vy*dt;const ifl=floorAt(it_.x,it_.z,it_.y);if(it_.vy<0&&ny<=ifl){it_.y=ifl;it_.vy=0;it_.vx*=.6;it_.vz*=.6}else it_.y=ny;const nx=it_.x+it_.vx*dt,nz=it_.z+it_.vz*dt;if(!solidB(getB(Math.floor(nx),Math.floor(it_.y+.1),Math.floor(nz)))&&!(terrH(nx,nz)>it_.y+.3)){it_.x=nx;it_.z=nz}else{it_.vx=it_.vz=0}}}
let PICKCB=null;function pickPop(id,q){if(PICKCB)PICKCB(id,q)}

/* ===================== XP ===================== */
function addXP(s,amt,raw){if(s in SKMAP)s=SKMAP[s];if(!s||amt<=0||!(s in XPS))return;amt*=raw?1:SET.xp;const old=LV[s];XPS[s]=Math.min(200e6,XPS[s]+amt);LV[s]=lvlFor(XPS[s]);if(XPCB)XPCB(s,amt);
 if(LV[s]>old){const n=LV[s];if(s==='hitpoints')P.hp+=n-old;if(s==='prayer')P.pp+=n-old;msg(`Congratulations, you just advanced ${/^[AEIOU]/.test(SKN[s])?'an':'a'} ${SKN[s]} level${n-old>1?'s':''}! (${n})`,'#000080');if(LVLCB)LVLCB(s,n);snd('level');
  for(let i=0;i<60;i++){const a=rnd()*TAU,v=rnd()*.15+.05;part(P.x,P.y+1.8,P.z,Math.cos(a)*v,.12+rnd()*.12,Math.sin(a)*v,['#ffff40','#ff9020','#ffffff','#40e0ff'][i%4],70,.06,1)}}dirty()}
const combatLvl=()=>Math.floor(.25*(lv('defence')+lv('hitpoints')+Math.floor(lv('prayer')/2))+.325*(lv('attack')+lv('strength')));
const totalLvl=()=>SK.reduce((a,s)=>a+LV[s.id],0);
function part(x,y,z,vx,vy,vz,col,life,size=.08,emit=0,grav=.008){PARTS.push({x,y,z,vx,vy,vz,c:cc(col),life,max:life,s:size,e:emit,g:grav})}
function burst(x,y,z,col,n=10,sp=.08){for(let i=0;i<n;i++)part(x,y,z,(rnd()-.5)*sp,rnd()*sp*1.2,(rnd()-.5)*sp,col,30+rnd()*20,.06+rnd()*.05)}

/* ===================== Prayer ===================== */
const PRAYERS=[
 {n:'Stone Hide',lvl:1,d:.05,dr:.05,ic:'pward',c:'#8a9ab0',ds:'+5% Defence'},{n:'Bull\'s Might',lvl:4,s:.05,dr:.05,ic:'fist',c:'#c04040',ds:'+5% Strength'},{n:'Keen Eye',lvl:7,a:.05,dr:.05,ic:'peye',c:'#e0c040',ds:'+5% Attack'},
 {n:'Iron Hide',lvl:10,d:.1,dr:.1,ic:'pward',c:'#a8b0c0',ds:'+10% Defence'},{n:'Ox Strength',lvl:13,s:.1,dr:.1,ic:'fist',c:'#e04848',ds:'+10% Strength'},{n:'Hawk Eye',lvl:16,a:.1,dr:.1,ic:'peye',c:'#f0d050',ds:'+10% Attack'},
 {n:'Rapid Mending',lvl:22,heal:1,dr:.03,ic:'heart',c:'#e05050',ds:'Doubles hitpoint regeneration'},{n:'Keepsake',lvl:25,keep:1,dr:.04,ic:'pbag',c:'#8a6a3a',ds:'Keep 1 extra item on death'},
 {n:'Steel Hide',lvl:28,d:.15,dr:.2,ic:'pward',c:'#d0d8e8',ds:'+15% Defence'},{n:'Titan Strength',lvl:31,s:.15,dr:.2,ic:'fist',c:'#ff5050',ds:'+15% Strength'},{n:'Eagle Eye',lvl:34,a:.15,dr:.2,ic:'peye',c:'#fff070',ds:'+15% Attack'},
 {n:'Ward of Blades',lvl:43,prot:1,dr:.2,ic:'pward',c:'#40c0ff',ds:'Blocks melee from monsters (half from bosses)'},
 {n:'Valour',lvl:60,a:.15,s:.18,d:.2,dr:.4,ic:'phand',c:'#f0e0a0',ds:'+15% Att, +18% Str, +20% Def'},{n:'Devotion',lvl:70,a:.2,s:.23,d:.25,dr:.4,ic:'pstar',c:'#fff4b0',ds:'+20% Att, +23% Str, +25% Def'}];
function togglePrayer(i){const p=PRAYERS[i];if(P.pr.has(i)){P.pr.delete(i);dirty();return}if(lv('prayer')<p.lvl){msg(`You need a Prayer level of ${p.lvl} to use ${p.n}.`);return}if(P.pp<=0){msg('You need to recharge your Prayer at an altar.');return}
 for(const j of[...P.pr]){const q=PRAYERS[j];if((p.a&&q.a)||(p.s&&q.s)||(p.d&&q.d))P.pr.delete(j)}P.pr.add(i);P.quick=[...P.pr];dirty()}
function prayMods(){const m={a:0,s:0,d:0,prot:0,heal:0,keep:0};for(const i of P.pr){const p=PRAYERS[i];m.a=Math.max(m.a,p.a||0);m.s=Math.max(m.s,p.s||0);m.d=Math.max(m.d,p.d||0);if(p.prot)m.prot=1;if(p.heal)m.heal=1;if(p.keep)m.keep=1}return m}
function quickPray(){if(P.pr.size){P.pr.clear();dirty();return}if(!P.quick.length){msg('Open the Prayer tab to choose prayers; the orb toggles your last set.');return}P.quick.forEach(i=>{if(lv('prayer')>=PRAYERS[i].lvl&&P.pp>0)P.pr.add(i)});dirty()}

/* ===================== Equipment ===================== */
function bonus(){const b={a:0,s:0,d:0,pb:0};SLOTS.forEach(k=>{const id=k==='weapon'?curWeapon():EQ[k];if(id){const e=IT[id].eq;b.a+=e.a;b.s+=e.s;b.d+=e.d;b.pb+=e.pb||0}});return b}
function equip(i){const s=INV[i];if(!s)return;const d=IT[s.id],e=d.eq;if(!e||(e.slot!=='weapon'&&!WEAR[e.slot])){msg('You can\'t wear that.');return}if(e.slot==='weapon'){if(i<10){SEL=i}else{const t=INV[SEL];INV[SEL]=s;INV[i]=t}msg(`You hold the ${d.n.toLowerCase()} — it's used while that hotbar slot is selected.`,'#333');dirty();return}for(const k in e.req)if(lv(k)<e.req[k]){msg(`You need ${/^[aeiou]/.test(k)?'an':'a'} ${SKN[k]} level of ${e.req[k]} to equip this.`);return}
 if(s.q>1)s.q--;else INV[i]=null;const old=EQ[e.slot];EQ[e.slot]=s.id;if(old)give(old);snd('pick');dirty()}
function unequip(slot){if(!EQ[slot])return;if(invFree()===0){msg('You don\'t have enough free inventory space to do that.');return}invAdd(EQ[slot]);EQ[slot]=null;dirty()}
/* auto-hold: switch the hotbar to the right item; if it's only in the backpack, swap it into the current slot */
function autoHold(test,score){const cur=INV[SEL];let bi=-1,bs=-1e9;for(let i=0;i<40;i++){const s=INV[i];if(!s)continue;const d=IT[s.id];if(!d||!test(d,s))continue;const sc=(score?score(d):0)+(i===SEL?.6:i<10?.3:0);if(sc>bs){bs=sc;bi=i}}if(bi<0)return false;if(bi===SEL)return true;if(cur&&test(IT[cur.id],cur)&&(!score||score(IT[cur.id])>=bs-.6))return true;
 if(bi<10)SEL=bi;else{const t=INV[SEL];INV[SEL]=INV[bi];INV[bi]=t}if(typeof dirty==='function')dirty();if(typeof ACTT==='function')ACTT(IT[INV[SEL].id].n);return true}
const holdTool=(type,skill)=>autoHold(d=>d.tool===type&&d.treq<=lv(skill),d=>d.treq);
function bestTool(type,skill){const s=INV[SEL];if(!s)return null;const d=IT[s.id];return d.tool===type&&d.treq<=lv(skill)?s.id:null}
function toolMsg(type,skill){const s=INV[SEL],d=s&&IT[s.id];if(d&&d.tool===type)return `You need level ${d.treq} ${SKN[skill]} to use that ${type==='pick'?'pickaxe':'axe'}.`;const has=INV.findIndex(x=>x&&IT[x.id].tool===type);return has>=0?`Hold your ${IT[INV[has].id].n.toLowerCase()} first (it's in slot ${has<10?(has+1)%10:'— move it to your hotbar with E'}).`:`You need to hold ${type==='pick'?'a pickaxe':'an axe'}.`}
function held(){const a=P.act;if(a&&a.k==='smith')return'hammer';const s=INV[SEL];return s?s.id:null}

/* ===================== Targeting ===================== */
const REACH=5;const OBJBLK={booth:BOOTH,furnace:FURNACE,anvil:ANVIL,range:RANGE,altar:ALTAR,stall:1};
function rayBox(o,d,b){let tmin=0,tmax=1e9;for(const[a,lo,hi]of[['x',b.x0,b.x1],['y',b.y0,b.y1],['z',b.z0,b.z1]]){const inv=1/(d[a]||1e-9);let t1=(lo-o[a])*inv,t2=(hi-o[a])*inv;if(t1>t2)[t1,t2]=[t2,t1];tmin=Math.max(tmin,t1);tmax=Math.min(tmax,t2);if(tmin>tmax)return null}return tmin}
const mobSizeOv={},MDLSZ={sheep:[.8,1.1],rabbit:[.45,.45],cat:[1,1.1],seal:[1.1,.7],lizard:[1.2,.45],snake:[1.3,.4],tortoise:[1.1,.8],whale:[1.1,.7]};
const mobSize=m=>{const A=typeof ANIM!=='undefined'&&ANIM[m.k];if(A)return(A.base?mobSize0({k:A.base}):(MDLSZ[A.mdl]||[1])[0])*(A.sc||1)*(m.grow||1);return mobSize0(m)};
const mobSize0=m=>({polar:1.3,moose:1.3,deer:.75,bear:1.1,boar:.9,crab:.8,frog:.6,mummy:1,golem:1.4,imp:.8,wisp:.8,chicken:.45,rat:.5,cow:.9,wolf:.7,spider:.9,scorpion:.8,giant:1.6,troll:1.7,demon:1.4,wyrm:3.2})[m.k]||1;
const mobH=m=>{const A=typeof ANIM!=='undefined'&&ANIM[m.k];if(A)return(A.base?mobH0({k:A.base}):(MDLSZ[A.mdl]||[1,1])[1])*(A.sc||1)*(m.grow||1);return mobH0(m)};
const mobH0=m=>({polar:1.8,moose:2.5,deer:1.5,bear:1.5,boar:1,crab:.6,frog:.6,mummy:1.9,golem:3,imp:1.3,wisp:1.8,chicken:.7,rat:.5,cow:1.4,wolf:.9,spider:.8,scorpion:.8,giant:3,troll:3.2,demon:2.7,goblin:1.4,wyrm:4.5})[m.k]||1.9;
function target(){const o=eye(),d=fwd();let best=null,bt=REACH+(SET.view===3?4:0);
 const hit=raycast(o.x,o.y,o.z,d.x,d.y,d.z,bt,b=>b!==WATER&&b!==BARRIER&&!(BD[b].cross&&b!==FIRE));let bl=hit?hit.t:1e9;
 const wat=raycast(o.x,o.y,o.z,d.x,d.y,d.z,bt,b=>b!==A&&!BD[b].cross);
 const cand=[];for(const m of MOBS)if(m.alive&&Math.abs(m.x-P.x)<12&&Math.abs(m.z-P.z)<12){const s=mobSize(m)/2;cand.push({e:m,type:'mob',b:{x0:m.x-s,x1:m.x+s,y0:m.y,y1:m.y+mobH(m),z0:m.z-s,z1:m.z+s}})}
 for(const n of NPCS)if(Math.abs(n.x-P.x)<12&&Math.abs(n.z-P.z)<12)cand.push({e:n,type:'npc',b:{x0:n.x-.35,x1:n.x+.35,y0:n.y,y1:n.y+1.9,z0:n.z-.35,z1:n.z+.35}});
 const pcx=Math.floor(P.x/CH),pcz=Math.floor(P.z/CH);for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const c=CHUNKS.get(ck(pcx+dx,pcz+dz));if(!c||!c.objs)continue;for(const o of c.objs){if(o.t==='fern'||o.t==='cairn'||o.t==='house'||o.t==='wall'||o.t==='tower'||o.t==='gate'||o.t==='pew'||o.t==='fountain'||o.t==='roof'||(o.t==='sign'&&!o.text)||o.t==='lamp'||o.t==='lantern'||o.t==='tent'||o.t==='hay'||o.t==='well'||o.t==='cart'||o.t==='campfire'||Math.abs(o.x-P.x)>9||Math.abs(o.z-P.z)>9)continue;const s_=o.sc||1;const b=o.t==='sign'?(o.hang?{x0:o.x-.5,x1:o.x+.5,y0:o.y-.5,y1:o.y+.5,z0:o.z-.5,z1:o.z+.5}:{x0:o.x-.5,x1:o.x+.5,y0:o.y+1,y1:o.y+1.6,z0:o.z-.5,z1:o.z+.5}):OBJBLK[o.t]?{x0:o.x-.55,x1:o.x+.55,y0:o.y,y1:o.y+(o.t==='stall'||o.t==='booth'?1.9:o.t==='furnace'?1.6:1.05),z0:o.z-.55,z1:o.z+.55}:o.t==='tree'?{x0:o.x-.5,x1:o.x+.5,y0:o.y,y1:o.y+(o.k==='yew'?5.5:4)*s_,z0:o.z-.5,z1:o.z+.5}:o.t==='rock'?{x0:o.x-.55,x1:o.x+.55,y0:o.y,y1:o.y+.95,z0:o.z-.55,z1:o.z+.55}:{x0:o.x-.35,x1:o.x+.35,y0:o.y,y1:o.y+.5,z0:o.z-.35,z1:o.z+.35};cand.push({e:o,type:'obj',c,b})}}
 for(const s of FSPOTS)if(Math.abs(s.x-P.x)<10&&Math.abs(s.z-P.z)<10)cand.push({e:s,type:'spot',b:{x0:s.x-.7,x1:s.x+.7,y0:s.y-.6,y1:s.y+.4,z0:s.z-.7,z1:s.z+.7}});if(typeof extraCand==='function')extraCand(cand);
 let et=1e9;for(const c of cand){const t=rayBox(o,d,c.b);if(t!=null&&t<et&&t<bt){et=t;best=c}}
 if(best&&et<bl)return Object.assign(best,{t:et});
 if(wat&&wat.b===WATER&&(!hit||wat.t<hit.t)){const sp=FSPOTS.find(s=>Math.hypot(s.x-(wat.x+.5),s.z-(wat.z+.5))<1.8);if(sp)return{type:'spot',e:sp,t:wat.t};return{type:'water',hit:wat,t:wat.t}}
 if(hit)return{type:'block',hit,t:hit.t};return null}
function blockName(b){const B_=BD[b];return B_.n}
const DROPOP=/^(Mine|Pickpocket|Smelt|Smith|Steal|Pray|Offer|Climb|Walk-across|Balance|Jump|Squeeze|Prospect|Swing|Vault)/;function opts(tg){return opts0(tg).filter(o=>o.a!=='Examine'&&o.a!=='Walk here'&&!DROPOP.test(o.a))}
function opts0(tg){const o=[];if(!tg){return[{a:'Walk here',t:'',fn:()=>{}}]}if(typeof EXTRA_OPTS!=='undefined'&&EXTRA_OPTS[tg.type])return EXTRA_OPTS[tg.type](tg);
 const use=P.use!=null&&INV[P.use]?INV[P.use]:null,un=use?`Use ${IT[use.id].n} ->`:null;
 if(tg.type==='mob'){const m=tg.e,nm=`${m.d.n}  (level-${m.d.lvl})`;if(use)o.push({a:un,t:nm,tc:'#ff0',fn:()=>msg('Nothing interesting happens.')});else o.push({a:'Attack',t:nm,tc:'#ff0',fn:()=>attack(m)});o.push({a:'Examine',t:m.d.n,tc:'#ff0',fn:()=>msg(m.d.boss?'A wyrm of ash and cinders. Its eyes burn.':`A level ${m.d.lvl} ${m.d.n.toLowerCase()}.`)})}
 else if(tg.type==='npc'){const n=tg.e;if(use)o.push({a:un,t:n.d.n,tc:'#ff0',fn:()=>msg('Nothing interesting happens.')});else{let ops=n.d.opts.slice();const pref=n.d.def||(n.d.pp?'Pickpocket':null);if(pref&&ops.includes(pref))ops=[pref,...ops.filter(x=>x!==pref)];ops.forEach(op=>o.push({a:op,t:n.d.n,tc:'#ff0',fn:()=>npcAct(n,op)}))}o.push({a:'Examine',t:n.d.n,tc:'#ff0',fn:()=>msg(n.d.pp?`Requires Thieving ${PICK[n.d.pp].lvl} to pickpocket.`:'A resident of Brackenford.')})}
 else if(tg.type==='obj'&&OBJBLK[tg.e.t]){const ob=tg.e;const b=ob.t==='stall'?{bakery:STALL_B,gem:STALL_G,fish:STALL_F}[ob.k]:OBJBLK[ob.t];if(ob.t==='stall'&&ob.dep)return[{a:'Examine',t:'Empty stall',tc:'#0ff',fn:()=>msg('The stall is empty. The owner will restock soon.')}];return opts({type:'block',hit:{x:Math.floor(ob.x),y:ob.y,z:Math.floor(ob.z),b,obj:ob,c:tg.c},t:tg.t})}
 else if(tg.type==='obj'&&tg.e.t==='sign'){const ob=tg.e;o.push({a:'Read',t:ob.text,tc:'#ff9040',fn:()=>msg(`The sign reads: "${ob.text}".`,'#333')})}
 else if(tg.type==='obj'){const ob=tg.e;if(ob.t==='tree'){const nm=TREES[ob.k]?TREES[ob.k].n:'Dead tree';if(ob.k==='dead')o.push({a:'Chop down',t:'Dead tree',tc:'#0ff',fn:()=>startAct('wc',{tree:ob,c:tg.c})});else o.push({a:'Chop down',t:nm,tc:'#0ff',fn:()=>startAct('wc',{tree:ob,c:tg.c})});o.push({a:'Examine',t:nm,tc:'#0ff',fn:()=>msg(ob.k==='dead'?'Long dead. Still burns, though.':`${nm}. Requires Woodcutting ${TREES[ob.k].lvl}. About ${ob.logs} logs left in it.`)})}
  else if(ob.t==='rock'){const nm=ob.dep?'Rocks':ROCKS[ob.k].n;if(!ob.dep&&!use)o.push({a:'Mine',t:nm,tc:'#0ff',fn:()=>startAct('mine',{rock:ob,c:tg.c})});o.push({a:'Examine',t:nm,tc:'#0ff',fn:()=>msg(ob.dep?'There is no ore currently available in this rock.':`This rock contains ${ob.k}. Requires Mining ${ROCKS[ob.k].lvl}.`)})}
  else if(ob.t==='stump')o.push({a:'Examine',t:'Tree stump',tc:'#0ff',fn:()=>msg('All that remains of a tree. It won\'t grow back.')})}
 else if(tg.type==='spot'){const s=tg.e;o.push({a:SPOTS[s.k].act,t:'Fishing spot',tc:'#0ff',fn:()=>startAct('fish',{spot:s})});o.push({a:'Examine',t:'Fishing spot',tc:'#0ff',fn:()=>msg(`I can ${SPOTS[s.k].act.toLowerCase()} for fish here.`)})}
 else if(tg.type==='water'){const h_=tg.hit;o.push({a:'Drink',t:'Water',tc:'#0ff',fn:()=>drinkWater(h_)});if(INV.some(s=>s&&skinN(s.id)>=0&&skinN(s.id)<SKINMAX))o.push({a:'Fill waterskin',t:'Water',tc:'#0ff',fn:()=>fillSkins(h_)})}
 else if(tg.type==='block'){const h=tg.hit,b=h.b,B_=BD[b],nm=blockName(b),T_={x:h.x,y:h.y,z:h.z,b,obj:h.obj,c:h.c};if(typeof blockExtra==='function')blockExtra(o,b,T_);
  if(use){o.push({a:un,t:nm,tc:'#0ff',fn:()=>useOnBlock(P.useId,T_)})}
  if(B_.log&&!use)o.push({a:'Chop down',t:nm,tc:'#0ff',fn:()=>startAct('wc',{b:T_})});
  if(B_.ore&&!use)o.push({a:'Mine',t:nm,tc:'#0ff',fn:()=>startAct('mine',{b:T_})});
  if(B_.act&&!use){const bone=INV.find(x=>x&&IT[x.id].bury),raw=INV.find(x=>x&&COOK[x.id]);if(b===ALTAR&&bone)o.push({a:'Offer '+IT[bone.id].n.toLowerCase()+' at',t:nm,tc:'#0ff',fn:()=>startAct('offer',{b:T_,bone:bone.id})});if((b===RANGE||b===FIRE)&&raw)o.push({a:'Cook '+IT[raw.id].n.toLowerCase()+' on',t:nm,tc:'#0ff',fn:()=>startAct('cook',{b:T_,raw:raw.id})});if(b===FURNACE&&invCount('gold_bar')&&invCount('amulet_mould'))o.push({a:'Make jewellery',t:nm,tc:'#0ff',fn:()=>UI.openJewel()});if(!(b===FIRE&&raw))o.push({a:B_.act,t:nm,tc:'#0ff',fn:()=>blockAct(T_,B_.act)});if(b===FURNACE&&!(invCount('gold_bar')&&invCount('amulet_mould')))o.push({a:'Make jewellery',t:nm,tc:'#0ff',fn:()=>UI.openJewel()})}
  o.push({a:'Examine',t:nm,tc:'#0ff',fn:()=>msg(examineB(b))})}
 if(use)o.push({a:'Cancel',t:'',fn:()=>{P.use=null;dirty()}});return o}
const protectedAt=(x,z)=>{const s=inStruct(x,z);return !!s};
function examineB(b){const B_=BD[b];if(B_.ore)return`This rock contains ${B_.ore}. Requires Mining ${ROCKS[B_.ore].lvl}.`;if(B_.log)return`${B_.n}. Requires Woodcutting ${TREES[B_.log].lvl}.`;if(B_.stall)return`Requires Thieving ${STALLS[B_.stall].lvl}.`;if(b===DEPLETED)return'There is no ore currently available in this rock.';if(b===FLAG)return'An agility course marker. Leap across the pillars in order!';return({1:'Lush grass.',3:'Solid stone. A pickaxe will break it.',35:'Used with a hammer to smith metal bars.',34:'A roaring furnace. Smelt ore here.',36:'A hot cooking range.',37:'The bank booth.',38:'An altar. Recharge prayer, or offer bones.',57:'Hot! Cook raw food on it.'})[b]||B_.n+'.'}
function takeAll_unused(l){for(let i=l.items.length-1;i>=0;i--){const it_=l.items[i];if(!canHold(it_.id)){msg('Your inventory is full.');break}invAdd(it_.id,it_.q);l.items.splice(i,1)}snd('pick');if(!l.items.length)LOOT.splice(LOOT.indexOf(l),1);dirty()}

/* ===================== Actions ===================== */
function startAct(k,o){if(P.stun>0){msg('You\'re stunned!');return}P.target=null;const a=Object.assign({k,timer:1,ox:P.x,oz:P.z},o);
 if(k==='wc'){const t=TREES[o.tree.k]||{lvl:1,n:'Dead tree'};if(lv('woodcutting')<t.lvl){msg(`You need a Woodcutting level of ${t.lvl} to chop down this tree.`);return}holdTool('axe','woodcutting');if(!bestTool('axe','woodcutting')){msg(toolMsg('axe','woodcutting'));return;msg('You need an axe to chop down this tree.');return}msg('You swing your axe at the tree.','#333')}
 if(k==='mine'){const r=ROCKS[o.rock?o.rock.k:BD[o.b.b].ore];if(lv('mining')<r.lvl){msg(`You need a Mining level of ${r.lvl} to mine this rock.`);return}holdTool('pick','mining');if(!bestTool('pick','mining')){msg(toolMsg('pick','mining'));return}msg('You swing your pick at the rock.','#333')}
 if(k==='dig'&&o.stone)holdTool('pick','mining');if(k==='dig'&&o.stone&&!bestTool('pick','mining')){msg('You need a pickaxe to break stone.');return}
 if(k==='fish'){const s=SPOTS[o.spot.k],lo=Math.min(...s.fish.map(f=>FISH[f].lvl));if(lv('fishing')<lo){msg(`You need a Fishing level of ${lo} to fish here.`);return}autoHold((d,it)=>it.id===s.tool);if(!INV[SEL]||INV[SEL].id!==s.tool){msg(hasItem(s.tool)?`Hold your ${IT[s.tool].n.toLowerCase()} on the hotbar to fish here.`:`You need a ${IT[s.tool].n.toLowerCase()} to fish here.`);return}if(s.bait&&!invCount(s.bait)){msg('You don\'t have any feathers left to fish with.');return}msg(o.spot.k==='net'?'You cast out your net...':'You attempt to catch a fish.','#333');snd('splash')}
 if(k==='cook'){const c=COOK[o.raw];if(lv('cooking')<c.lvl){msg(`You need a Cooking level of ${c.lvl} to cook this.`);return}}
 if(k==='dig')a.timer=0;
 P.act=a;dirty()}
function stopAct(){P.act=null}
function useOnBlock(id,T_){if(!id||!invCount(id))return;const b=T_.b;if((b===RANGE||b===FIRE)&&COOK[id])return startAct('cook',{b:T_,raw:id});if(b===FURNACE){if(id==='gold_bar'||GEMS[id]||id==='amulet_mould')return UI.openJewel();if(IT[id].ic==='ore')return UI.openSmelt()}if(b===ANVIL&&id.endsWith('_bar')&&id!=='gold_bar')return UI.openSmith(id.replace('_bar',''));if(b===ALTAR&&IT[id].bury)return startAct('offer',{b:T_,bone:id});if(b===BOOTH)return UI.openBank();msg('Nothing interesting happens.')}
function blockAct(T_,act){switch(act){case'Bank':UI.openBank();break;case'Smelt':UI.openSmelt();break;case'Smith':UI.openSmith();break;case'Cook':{const s=INV.find(s=>s&&COOK[s.id]);if(!s){msg('You have nothing to cook.');return}startAct('cook',{b:T_,raw:s.id});break}
 case'Steal-from':{const S=STALLS[BD[T_.b].stall];if(lv('thieving')<S.lvl){msg(`You need a Thieving level of ${S.lvl} to steal from this stall.`);return}startAct('steal',{b:T_});break}
 case'Pray-at':{const mx=lv('prayer');if(P.pp>=mx){msg('You already have full prayer points.');return}P.pp=mx;msg('You recharge your Prayer points.','#333');burst(T_.x+.5,T_.y+1.1,T_.z+.5,'#fff0a0',20);dirty();break}}}
function inReach(a){if(a.tree||a.rock){const t=a.tree||a.rock;return Math.hypot(t.x-P.x,t.z-P.z)<REACH}if(a.b)return Math.hypot(a.b.x+.5-P.x,a.b.y+.5-(P.y+1),a.b.z+.5-P.z)<REACH+1;if(a.spot)return dist2(a.spot,P)<5.5;return true}
function treeBlocks(x,y,z){const L=getB(x,y,z),kind=BD[L].log;let by=y;while(BD[getB(x,by-1,z)].log===kind)by--;const logs=[],leaves=[];const LEAF=LEAF0+TREEK.indexOf(kind);const seen=new Set(),st=[[x,by,z]];
 while(st.length&&logs.length<60){const[a,b,c]=st.pop();const k=a+','+b+','+c;if(seen.has(k))continue;seen.add(k);if(getB(a,b,c)!==L)continue;logs.push([a,b,c]);for(const[dx,dy,dz]of[[1,0,0],[-1,0,0],[0,1,0],[0,0,1],[0,0,-1]])st.push([a+dx,b+dy,c+dz])}
 let top=by;for(const l of logs)top=Math.max(top,l[1]);for(let yy=by;yy<=top+4;yy++)for(let dz=-4;dz<=4;dz++)for(let dx=-4;dx<=4;dx++){if(getB(x+dx,yy,z+dz)===LEAF)leaves.push([x+dx,yy,z+dz])}return{root:[x,by,z],logs,leaves,kind}}
function actTick(){const a=P.act;if(!a)return;if(Math.hypot(P.x-a.ox,P.z-a.oz)>.9){stopAct();return}if(!inReach(a)){msg('You need to get closer.');stopAct();return}if(--a.timer>0)return;if(a.k==='camp'){campStep(a);return}P.swing=performance.now();
 if((a.k==='wc'&&!bestTool('axe','woodcutting'))||(a.k==='mine'&&!bestTool('pick','mining'))||(a.k==='fish'&&(!INV[SEL]||INV[SEL].id!==SPOTS[a.spot.k].tool))){msg('You stop — you\'re no longer holding the right tool.');return stopAct()}
 if(a.k==='wc'){const tr=a.tree;if(tr.t!=='tree')return stopAct();const dead=tr.k==='dead',t=dead?{log:'logs',xp:10,base:.6,lvl:1}:TREES[tr.k];if(!canHold(t.log)){msg('Your inventory is too full to hold any more logs.');return stopAct()}const ax=IT[bestTool('axe','woodcutting')];a.timer=2;snd('chop');tr.shake=performance.now();burst(tr.x,tr.y+1,tr.z,'#b08850',6);
  if(rnd()<clamp(t.base+.15+(lv('woodcutting')-t.lvl)*.012+ax.tp*.05,.15,.97)){invAdd(t.log);addXP('woodcutting',t.xp);msg(`You get some ${IT[t.log].n.toLowerCase()}.`,'#333');pickPop(t.log,1);if(tr.k==='palm'&&IT.coconut&&rnd()<.55){invAdd('coconut');msg('A coconut drops down with the logs.','#333')}tr.logs--;if(tr.logs<=0)fellTree(tr,a.c)}}
 else if(a.k==='mine'&&a.rock){const rk=a.rock;if(rk.dep)return stopAct();const r=ROCKS[rk.k];if(!canHold(r.ore)){msg('Your inventory is too full to hold any more ore.');return stopAct()}const pk=IT[bestTool('pick','mining')];a.timer=2;snd('mine');burst(rk.x,rk.y+.5,rk.z,r.c,8);
  if(rnd()<clamp(r.base+.15+(lv('mining')-r.lvl)*.013+pk.tp*.05,.1,.95)){invAdd(r.ore);addXP('mining',r.xp);pickPop(r.ore,1);msg(`You manage to mine some ${IT[r.ore].n.toLowerCase().replace(' ore','')}.`,'#333');if(rnd()<1/60){const gm=['uncut_sapphire','uncut_sapphire','uncut_emerald','uncut_ruby','uncut_diamond'][ri(0,4)];give(gm);msg('You found a gem: '+IT[gm].n+'!','#080')}rk.dep=1;a.c.odirty=1;RESP.push({k:'rock',o:rk,t:Math.ceil(r.resp*.7)});burst(rk.x,rk.y+.5,rk.z,r.c,16,.14);stopAct()}}
 else if(a.k==='mine'){const b=getB(a.b.x,a.b.y,a.b.z);if(!BD[b].ore)return stopAct();const r=ROCKS[BD[b].ore];if(!canHold(r.ore)){msg('Your inventory is too full to hold any more ore.');return stopAct()}const pk=IT[bestTool('pick','mining')];a.timer=2;snd('mine');burst(a.b.x+.5,a.b.y+.5,a.b.z+.5,blockColor(b),8);
  if(rnd()<clamp(r.base+.12+(lv('mining')-r.lvl)*.013+pk.tp*.05,.08,.95)){invAdd(r.ore);addXP('mining',r.xp);msg(`You manage to mine some ${IT[r.ore].n.toLowerCase().replace(' ore','')}.`,'#333');if(rnd()<1/60){const gm=['uncut_sapphire','uncut_sapphire','uncut_emerald','uncut_ruby','uncut_diamond'][ri(0,4)];give(gm);msg('You found a gem: '+IT[gm].n+'!','#080')}
   setB(a.b.x,a.b.y,a.b.z,DEPLETED);RESP.push({k:'ore',x:a.b.x,y:a.b.y,z:a.b.z,id:b,t:Math.ceil(r.resp*.7)});burst(a.b.x+.5,a.b.y+.5,a.b.z+.5,blockColor(b),18,.14);stopAct()}}
 else if(a.k==='dig'){const b=getB(a.b.x,a.b.y,a.b.z);if(!BD[b].dig)return stopAct();if(a.prog==null){a.prog=0;a.need=a.stone?Math.max(1,4-Math.floor((IT[bestTool('pick','mining')]||{tp:1}).tp/2)):1}a.prog++;snd(a.stone?'mine':'dig');burst(a.b.x+.5,a.b.y+.5,a.b.z+.5,blockColor(b),5);
  if(a.prog>=a.need){setB(a.b.x,a.b.y,a.b.z,A,1);const ab=getB(a.b.x,a.b.y+1,a.b.z);if(BD[ab].cross||ab===SNOW)setB(a.b.x,a.b.y+1,a.b.z,A,1);burst(a.b.x+.5,a.b.y+.5,a.b.z+.5,blockColor(b),16,.14);if(a.stone)addXP('mining',1);stopAct()}else a.timer=1}
 else if(a.k==='fish'){const s=a.spot,sp=SPOTS[s.k];if(!FSPOTS.includes(s))return stopAct();if(invFree()===0){msg('You can\'t carry any more fish.');return stopAct()}if(sp.bait&&!invCount(sp.bait)){msg('You don\'t have any feathers left.');return stopAct()}a.timer=3;burst(s.x,s.y,s.z,'#d8f0ff',5,.05);
  const el_=sp.fish.filter(f=>FISH[f].lvl<=lv('fishing')).reverse();for(const f of el_){const F=FISH[f];if(rnd()<clamp(.42+(lv('fishing')-F.lvl)*.012,.1,.9)){invAdd('raw_'+f);if(sp.bait)invRemove(sp.bait,1);addXP('fishing',F.xp);msg(`You catch ${f==='shrimp'?'some shrimps':f==='anchovies'?'some anchovies':'a '+f}.`,'#333');snd('splash');break}}}
 else if(a.k==='cook'){const c=COOK[a.raw];if(!invCount(a.raw))return stopAct();a.timer=2;invRemove(a.raw,1);const L=lv('cooking');let burn=L>=c.stop?0:clamp(.55*(c.stop-L)/(c.stop-c.lvl+1),0,.55);if(a.b.b===RANGE)burn*=.8;
  if(rnd()<burn){invAdd(c.burnt);msg(`You accidentally burn the ${IT[c.out].n.toLowerCase()}.`,'#800')}else{invAdd(c.out);addXP('cooking',c.xp);msg(`You cook ${IT[c.out].n.toLowerCase()}.`,'#333')}snd('fire');for(let i=0;i<4;i++)part(a.b.x+.5,a.b.y+1,a.b.z+.5,(rnd()-.5)*.02,.03,(rnd()-.5)*.02,'#e0e0e0',50,.12);if(!invCount(a.raw))stopAct()}
 else if(a.k==='fm'){const t=LOGFM[a.log];if(!invCount(a.log))return stopAct();a.timer=2;const p=a.spot;part(p.x+.5,p.y+.2,p.z+.5,0,.02,0,'#c0c0c0',30,.1);
  if(rnd()<clamp(.55+(lv('firemaking')-t.lvl)*.02,.15,.97)){invRemove(a.log,1);setB(p.x,p.y,p.z,FIRE);RESP.push({k:'fire',x:p.x,y:p.y,z:p.z,t:typeof fireTicks==='function'?fireTicks(a.log):ri(260,420),fire:1});addXP('firemaking',t.fm);msg('The fire catches and the logs begin to burn.','#333');snd('fire');stopAct()}}
 else if(a.k==='smelt'){const m=SMELT[a.m];if(a.n<=0)return stopAct();for(const o in m.ore)if(invCount(o)<m.ore[o]){msg(`You don't have the ores to make ${m.k} bars.`);return stopAct()}a.timer=2;for(const o in m.ore)invRemove(o,m.ore[o]);a.n--;if(m.fail&&rnd()<m.fail*.6){msg('The ore is too impure and you fail to refine it.','#800')}else{invAdd(m.k+'_bar');addXP('smithing',m.xp);msg(`You retrieve a bar of ${m.k}.`,'#333')}}
 else if(a.k==='smith'){const m=MET[a.m],p=PRODS[a.p];if(a.n<=0)return stopAct();if(invCount(m.k+'_bar')<p.bars){msg(`You don't have enough ${m.k} bars.`);return stopAct()}a.timer=2;invRemove(m.k+'_bar',p.bars);invAdd(m.k+'_'+p.t);addXP('smithing',m.bx*p.bars);a.n--;snd('mine');msg(`You hammer the ${m.k} and make ${p.n==='platelegs'?'some':'a'} ${p.n}.`,'#333')}
 else if(a.k==='leather'){const d=IT[a.id];if(a.n<=0)return stopAct();const mt=d.craft.mat||'cowhide',mc=d.craft.cnt||1;if(invCount(mt)<mc||!invCount('thread')||!invCount('needle')){msg(`You need a needle, thread and ${mc} ${IT[mt].n.toLowerCase()}.`);return stopAct()}a.timer=2;invRemove(mt,mc);invRemove('thread',1);invAdd(a.id);addXP('crafting',d.craft.xp);a.n--;msg(`You make ${d.n.toLowerCase()}.`,'#333')}
 else if(a.k==='cut'){if(!invCount('uncut_'+a.gem)||!invCount('chisel'))return stopAct();a.timer=2;invRemove('uncut_'+a.gem,1);invAdd(a.gem);addXP('crafting',GEMS[a.gem].xp);msg(`You cut the ${a.gem}.`,'#333')}
 else if(a.k==='jewel'){const[j_,n_,lvl,xp,gem]=JEWEL[a.j];if(a.n<=0||!invCount('gold_bar')||(gem&&!invCount(gem))||!invCount('amulet_mould'))return stopAct();a.timer=2;invRemove('gold_bar',1);if(gem)invRemove(gem,1);invAdd(j_);addXP('crafting',xp);a.n--;msg(`You make a ${n_.toLowerCase()}.`,'#333')}
 else if(a.k==='steal'){const b=a.b.obj?a.b.b:getB(a.b.x,a.b.y,a.b.z),S=STALLS[BD[b].stall];stopAct();if(!S||a.b.obj&&a.b.obj.dep)return;const guard=NPCS.find(n=>n.k==='guard'&&dist2(n,P)<7);if(guard&&rnd()<.1){say(guard,'Hey! Get your hands off there!');P.stun=4;hurtP(ri(1,3));msg('A guard catches you in the act!','#c00');return}
  let r=rnd(),it_=S.loot[0][0];for(const[id,c]of S.loot){if(r<c){it_=id;break}r-=c}if(!canHold(it_)){msg('You don\'t have enough inventory space.');return}invAdd(it_);pickPop(it_,1);addXP('thieving',S.xp);msg(`You steal ${IT[it_].n.toLowerCase()} from the stall.`,'#333');if(a.b.obj){a.b.obj.dep=1;a.b.c.odirty=1;RESP.push({k:'stall',o:a.b.obj,c:a.b.c,t:S.resp})}else{setB(a.b.x,a.b.y,a.b.z,CRATE);RESP.push({k:'block',x:a.b.x,y:a.b.y,z:a.b.z,id:b,t:S.resp})}}
 else if(a.k==='pp'){const n=a.npc,pp=PICK[n.d.pp];stopAct();if(lv('thieving')<pp.lvl){msg(`You need a Thieving level of ${pp.lvl} to pickpocket the ${pp.n}.`);return}
  if(rnd()<clamp(.6+(lv('thieving')-pp.lvl)*.012,.25,.95)){give('coins',pp.gp);for(const[id,c]of pp.extra||[])if(rnd()<c)give(id);addXP('thieving',pp.xp);msg(`You pick the ${pp.n}'s pocket.`,'#333');snd('pick')}
  else{say(n,'What do you think you\'re doing?');msg(`You fail to pick the ${pp.n}'s pocket.`,'#800');P.stun=4;hurtP(ri(1,pp.dmg));msg('You\'ve been stunned!','#800')}}
 else if(a.k==='offer'){if(!invCount(a.bone))return stopAct();a.timer=2;invRemove(a.bone,1);addXP('prayer',IT[a.bone].bury*3);msg('The gods are pleased with your offering.','#333');burst(a.b.x+.5,a.b.y+1.1,a.b.z+.5,'#fff0a0',12,.05)}}
function fellTree(tr,c){const key=Math.floor(tr.x)+','+Math.floor(tr.z);if(tr.main)RESP.push({k:'regrow',o:tr,c,t:180+ri(0,120)});else CHOPPED.add(key);FALLING.push({o:Object.assign({},tr),t0:performance.now(),dir:Math.atan2(tr.x-P.x,tr.z-P.z)});tr.t='stump';const lx=Math.floor(tr.x),lz=Math.floor(tr.z);if(getB(lx,tr.y+1,lz)===BARRIER)setB(lx,tr.y+1,lz,A);c.odirty=1;msg('Timber! The tree comes crashing down.','#333');snd('chop');setTimeout(()=>snd('dig'),700);stopAct()}
function useItemOnItem(a,b){const A_=INV[a],B_=INV[b];if(!A_||!B_)return;const ids=[A_.id,B_.id];
 if(ids.includes('tinderbox')){const log=ids.find(i=>LOGFM[i]);if(log)return lightFire(log)}
 if(ids.includes('needle')&&ids.some(x=>x==='cowhide'||x==='wolf_pelt'||x==='bear_fur'||x==='polar_fur'))return UI.openLeather();
 if(ids.includes('chisel')){const u=ids.find(i=>i.startsWith('uncut_'));if(u){const gm=u.slice(6);if(lv('crafting')<GEMS[gm].lvl){msg(`You need a Crafting level of ${GEMS[gm].lvl} to cut that.`);return}P.act={k:'cut',gem:gm,timer:1,ox:P.x,oz:P.z};return}}
 msg('Nothing interesting happens.')}
function lightFire(log){const t=LOGFM[log];if(lv('firemaking')<t.lvl){msg(`You need a Firemaking level of ${t.lvl} to burn ${IT[log].n.toLowerCase()}.`);return}
 const fx=Math.floor(P.x-Math.sin(P.yaw)*1.3),fz=Math.floor(P.z-Math.cos(P.yaw)*1.3),fy=Math.floor(P.y+.01);let y=fy;if(getB(fx,y,fz)!==A&&!BD[getB(fx,y,fz)].cross)y++;if(getB(fx,y,fz)!==A&&!BD[getB(fx,y,fz)].cross||!isSolid(getB(fx,y-1,fz))||protectedAt(fx,fz)&&Math.hypot(fx,fz)<12){msg('You can\'t light a fire here. Face some open ground.');return}
 P.act={k:'fm',log,timer:2,ox:P.x,oz:P.z,spot:{x:fx,y,z:fz}};msg('You attempt to light the logs.','#333')}
function bury(i){const s=INV[i];if(!s)return;if(s.q>1)s.q--;else INV[i]=null;addXP('prayer',IT[s.id].bury);msg('You bury the bones.','#333');snd('dig');P.swing=performance.now();dirty()}

/* ===================== Combat ===================== */
const STYLES=[{n:'Accurate',k:'acc',sk:'attack'},{n:'Aggressive',k:'agg',sk:'strength'},{n:'Defensive',k:'def',sk:'defence'},{n:'Controlled',k:'ctl',sk:'shared'}];
const hitC=(A_,D)=>A_>D?1-(D+2)/(2*(A_+1)):A_/(2*(D+1));
function attack(m){if(P.stun>0){msg('You\'re stunned!');return}if(!curWeapon())autoHold(d=>d.eq&&d.eq.slot==='weapon'&&Object.entries(d.eq.req).every(([k,v])=>lv(k)>=v),d=>(d.eq.a||0)+(d.eq.s||0));P.act=null;P.target=m;tryHit(m)}
/* Real-time combat: swings resolve instantly when the cooldown is ready (no tick lock), so you can strike and back off. */
/* Player swings: no lockout bar. You can swing every 0.2s; a swing's power recovers over the weapon's attack time (dagger ~0.45s, sword ~0.6s). */
const atkCD=()=>pStats().spd*.15;
const swingCharge=()=>clamp((performance.now()/1000-(P.lastSwing||0))/atkCD(),0,1);
function tryHit(m,auto){const now=performance.now()/1000;if(!m||!m.alive||P.dead||P.stun>0||P.blocking)return false;if(now-(P.lastSwing||0)<.2)return false;if(auto&&swingCharge()<1)return false;const d=Math.hypot(m.x-P.x,m.z-P.z);if(d>meleeRange(m)+.6||Math.abs(m.y-P.y)>2.8)return false;const ch=Math.max(.3,swingCharge());P.lastSwing=now;playerAttack(m,ch);return true}
function combatFrame(dt){const t=P.target;if(t){if(!t.alive||!MOBS.includes(t)||Math.hypot(t.x-P.x,t.z-P.z)>18)P.target=null;else if(P.autoSwing!==false&&MDOWN_())tryHit(t,1)}}
const MDOWN_=()=>typeof MDOWN!=='undefined'&&MDOWN;
/* ===== Opponent combat profiles =====
   atkSpd  seconds between attacks      wind   telegraph time before a hit lands
   str     damage multiplier            acc    accuracy multiplier
   run     movement speed multiplier    turn   turn speed (radians / second) - slow turners can be circled
   reach   reach multiplier (base reach grows with body size)   kbRes  knockback resistance 0..1
   style   swipe | jab | slam (hits all around, heavy knockback) | lunge (leaps in) | charge (runs at you from range) | combo (several quick hits) */
const ARCH={
 quick:   {atkSpd:.85,wind:.22,str:.7, acc:1.1, run:1.15,turn:11,reach:1,  kbRes:0,  style:'jab'},
 balanced:{atkSpd:1.25,wind:.38,str:1,  acc:1,   run:1,   turn:7, reach:1,  kbRes:.1, style:'swipe'},
 heavy:   {atkSpd:2.2,wind:.75,str:1.55,acc:.9,  run:.85, turn:3.2,reach:1.35,kbRes:.6,style:'slam'},
 lunger:  {atkSpd:1.5,wind:.45,str:1.1, acc:1,   run:1.2, turn:9, reach:1,  kbRes:.1, style:'lunge'},
 charger: {atkSpd:2.6,wind:.5, str:1.35,acc:.95, run:1.05,turn:4, reach:1,  kbRes:.3, style:'charge'},
 combo:   {atkSpd:1.8,wind:.32,str:.6, acc:1.05, run:1,   turn:8, reach:1.05,kbRes:.2,style:'combo',hits:3}};
const CSET={moose:['charger',{str:1.35,run:1}],deer:['quick',{str:.4,acc:.7}],chicken:['quick',{str:.5,acc:.8}],cow:['heavy',{str:.7,atkSpd:2.4,run:.8}],rat:['quick',{}],goblin:['quick',{atkSpd:.95}],skeleton:['balanced',{}],
 giant:['heavy',{reach:1.5}],knight:['combo',{hits:2,str:.85,atkSpd:1.5}],demon:['combo',{hits:3,str:.75,reach:1.2,turn:6}],wolf:['lunger',{run:1.3}],spider:['lunger',{atkSpd:1.1,wind:.3,str:.85}],
 scorpion:['combo',{hits:2,atkSpd:1.4}],troll:['heavy',{}],bear:['heavy',{run:1.05,atkSpd:1.9,turn:4.5}],polar:['heavy',{run:1.15,atkSpd:1.7,turn:4.5,str:1.25}],boar:['charger',{}],crab:['heavy',{turn:2,run:.7,str:1.2}],frog:['lunger',{atkSpd:1.8}],
 mummy:['balanced',{run:.75,str:1.2,atkSpd:1.6,turn:5}],golem:['heavy',{run:.7,atkSpd:2.6,str:1.8,turn:2.4,kbRes:.9}],imp:['quick',{atkSpd:.7,run:1.25}],wisp:['quick',{acc:1.3,str:.6}],wyrm:['heavy',{reach:1.6,str:1.2,kbRes:1}]};
function prof(m){if(m.cs)return m.cs;const[a,o]=CSET[m.k]||['balanced',{}];const c=Object.assign({},ARCH[a],o||{},m.d.cs||{});if(m.d.boss)c.kbRes=1;if(typeof ANIM!=='undefined'&&ANIM[m.k]&&c.atkSpd)c.atkSpd*=.6;/* wild animals strike again quickly */return m.cs=c}
const reachOf=m=>(1.25+mobSize(m)*.55)*prof(m).reach;
function mFacing(m){const dx=P.x-m.x,dz=P.z-m.z,L=Math.hypot(dx,dz)||1;return(-Math.sin(m.yaw)*dx-Math.cos(m.yaw)*dz)/L}
function turnTo(m,ty,rate,dt){let dy=ty-m.yaw;while(dy>Math.PI)dy-=TAU;while(dy<-Math.PI)dy+=TAU;const st=rate*dt;m.yaw+=Math.abs(dy)<st?dy:Math.sign(dy)*st}
function strike(m,o){const cs=prof(m),dd=Math.hypot(P.x-m.x,P.z-m.z),dy=Math.abs(P.y-m.y);m.anim=performance.now();
 if(cs.style==='slam'){for(let i=0;i<14;i++){const a=i/14*TAU;part(m.x+Math.cos(a)*reachOf(m)*.7,m.y+.1,m.z+Math.sin(a)*reachOf(m)*.7,Math.cos(a)*.04,.02,Math.sin(a)*.04,'#9a8a70',24,.16,0,-.002)}if(dd<reachOf(m)+2)P.kick=performance.now()}
 if(dd<=reachOf(m)+.3&&dy<2.6&&(cs.style==='slam'||mFacing(m)>.2))monAttack(m,o);else splat(P,0)}
function pStats(){const st=STYLES[P.style].k,b=bonus(),pm=prayMods();const eA=Math.floor(lv('attack')*(1+pm.a))+(st==='acc'?3:st==='ctl'?1:0)+8,eS=Math.floor(lv('strength')*(1+pm.s))+(st==='agg'?3:st==='ctl'?1:0)+8,eD=Math.floor(lv('defence')*(1+pm.d))+(st==='def'?3:st==='ctl'?1:0)+8;
 return{A:eA*(b.a+64),max:Math.floor(.5+eS*(b.s+64)/640),D:eD*(b.d+64),spd:curWeapon()?IT[curWeapon()].eq.spd:4}}
function curWeapon(){const s=INV[SEL];if(s&&IT[s.id].eq&&IT[s.id].eq.slot==='weapon'&&Object.entries(IT[s.id].eq.req).every(([k,v])=>lv(k)>=v))return s.id;return null}
const mMax=d=>Math.floor(.5+(d.str+8)*(d.sb+64)/640);
function splat(e,dmg){HS.push({e,dmg,t:performance.now(),ox:(rnd()-.5)*.4});e.hb=performance.now()+6000}
let HURTLOG={why:'',n:0,t:0};function hurtP(d,why){if(d>0&&performance.now()-(P.lastHurt||0)<450)d=0;d=Math.min(d,P.hp);P.hp-=d;splat(P,d);if(d>0){P.lastHurt=performance.now();snd('hurt');/* always say why you were hurt (merged so it doesn't spam) */const w=why||'unknown cause',now=performance.now();if(w===HURTLOG.why&&now-HURTLOG.t<4000){HURTLOG.n+=d}else{HURTLOG={why:w,n:d,t:now}}if(now-(HURTLOG.shown||0)>1500||HURTLOG.lw!==w){msg(`You lose ${HURTLOG.n} health — ${w}.`,'#d03030');HURTLOG.shown=now;HURTLOG.lw=w;HURTLOG.n=0}}if(P.hp<=0)die();dirty()}
function meleeRange(m){return 1.6+mobSize(m)/2}
function playerAttack(m,ch=1){const s=pStats();P.swing=performance.now();const D=(m.d.def+9)*(m.d.db+64);const hc=(.5+.5*hitC(s.A,D))*(.6+.4*ch);let dmg=rnd()<hc?Math.max(1,Math.round(ri(Math.max(1,Math.ceil(s.max*.45)),Math.max(1,s.max))*(.25+.75*ch*ch))):0;const crit=dmg>0&&!P.ground&&P.vy<-.5;if(crit){dmg=Math.ceil(dmg*1.5);for(let i=0;i<14;i++)part(m.x+(rnd()-.5)*.6,m.y+mobH(m)*.7,m.z+(rnd()-.5)*.6,(rnd()-.5)*.06,rnd()*.05,(rnd()-.5)*.06,'#ffe680',26,.07,1,-.001);}dmg=Math.min(dmg,m.hp);m.hp-=dmg;splat(m,dmg);m.tgt=1;m.flash=performance.now();
 const sz=Math.max(.6,mobSize(m)),run=P.running?1.5:1;const cs=prof(m),kb=(dmg>0?7.5:3.5)*run*(.35+.65*ch)/Math.sqrt(sz)*(1-cs.kbRes);const dx=m.x-P.x,dz=m.z-P.z,L=Math.hypot(dx,dz)||1;if(kb>.5){m.kvx=dx/L*kb;m.kvz=dz/L*kb;if(m.ground!==0&&kb>2.5){m.vy=dmg>0?5.2:3.2;m.ground=0}}const stg=(dmg>0?.55:.25)*(1-cs.kbRes*.7)*ch;if(stg>.12){m.stag=Math.max(m.stag||0,stg);if(cs.style!=='slam'||ch>=1){m.wind=0;m.combo=0}}P.kick=performance.now();
 if(dmg>0){snd('hit');const st=STYLES[P.style];if(st.sk==='shared')['attack','strength','defence'].forEach(k=>addXP(k,dmg*1.33));else addXP(st.sk,dmg*4);addXP('hitpoints',dmg*1.33);burst(m.x,m.y+mobH(m)*.6,m.z,m.k==='skeleton'?'#eeeeee':'#a01010',8,.1)}else snd('miss');
 if(m.hp<=0)killM(m)}
function killM(m){m.alive=0;m.resp=m.boss?600:m.respawn?m.d.resp*3:1e9;m.tgt=0;if(m.id&&!m.respawn)KILLED.add(m.id);if(!m.boss&&!m.respawn)setTimeout(()=>{const i=MOBS.indexOf(m);if(i>=0&&!m.alive)MOBS.splice(i,1)},50);slayerKill(m);if(P.target===m)P.target=null;KILLS[m.k]=(KILLS[m.k]||0)+1;for(let i=0;i<20;i++)part(m.x+(rnd()-.5)*mobSize(m),m.y+rnd()*mobH(m),m.z+(rnd()-.5)*mobSize(m),(rnd()-.5)*.03,.02+rnd()*.03,(rnd()-.5)*.03,'#c8c8c8',40,.14,0,-.001);
 const items=[];for(const[id,a,b,ch]of m.d.drops)if(rnd()<ch){items.push({id,q:ri(a,b)});if(IT[id].v>=5000)msg(`Valuable drop: ${IT[id].n}!`,'#c00')}if(items.length&&!(typeof carcassFor==='function'&&carcassFor(m,items)))dropLoot(m.x,m.y+.3,m.z,items,600);
 if(m.k==='skeleton'&&Q.wyrm===1){Q.skel=Math.min(10,Q.skel+1);msg(`Skeletons slain for Captain Hale: ${Q.skel}/10`,'#800080');if(Q.skel>=10)msg('That\'s enough skeletons. Return to Captain Hale.','#800080')}
 if(m.k==='wyrm'){msg('The Ash Wyrm collapses into a heap of cinders!','#c00');if(Q.wyrm===3){Q.wyrm=4;msg('Return to Captain Hale with the news.','#800080')}}dirty()}
function monAttack(m,o){o=o||{};const cs=prof(m),s=pStats();m.anim=performance.now();const A_=(m.d.att+9)*(m.d.ab+64)*cs.acc;const hc=clamp(.35+.55*hitC(A_,s.D)*cs.acc,.05,.97);const MX=Math.max(1,Math.round(mMax(m.d)*cs.str));let dmg=rnd()<hc?ri(Math.max(1,Math.ceil(MX*.35)),MX):0;
 if(m.k==='wyrm'&&rnd()<.25){dmg=ri(4,mMax(m.d));msg('The Ash Wyrm breathes a gout of burning ash!','#c00');for(let i=0;i<40;i++){const t=rnd();part(lerp(m.x,P.x,t),lerp(m.y+3,P.y+1.2,t),lerp(m.z,P.z,t),(rnd()-.5)*.05,(rnd()-.5)*.05,(rnd()-.5)*.05,i%2?'#f8a030':'#e8401a',30,.18,1,0)}}
 if(prayMods().prot)dmg=m.d.boss?Math.floor(dmg*.5):0;
 let kbk=cs.style==='slam'?7:cs.style==='charge'?9:4.5;if(m.d.boss)kbk=8;kbk*=o.kb||1;
 if(P.blocking&&dmg>=0){const dx=m.x-P.x,dz=m.z-P.z,L=Math.hypot(dx,dz)||1,face=(-Math.sin(P.yaw)*dx-Math.cos(P.yaw)*dz)/L;if(face>.25){const parry=performance.now()-(P.blockT||0)<320&&cs.style!=='slam'&&!m.d.boss;
  for(let i=0;i<10;i++)part(P.x+dx/L*.6,P.y+1.2,P.z+dz/L*.6,(rnd()-.5)*.08,rnd()*.06,(rnd()-.5)*.08,parry?'#fff2a0':'#e0e8ff',18,.06,1,-.002);
  if(parry){dmg=0;m.stag=1.1;m.wind=0;m.combo=0;m.chg=0;const k=6*(1-cs.kbRes);m.kvx=dx/L*k;m.kvz=dz/L*k;msg('Parried!','#060')}else{dmg=Math.floor(dmg*(cs.style==='slam'||cs.style==='charge'?.5:.25))}kbk*=parry?0:.45;P.blockHit=performance.now();snd('miss')}}
 if(P.autoRet&&!P.target&&!P.act)P.target=m;hurtP(dmg,`${m.d.n} attacked you`);if(kbk>0&&(dmg>0||P.blocking)){const dx=P.x-m.x,dz=P.z-m.z,L=Math.hypot(dx,dz)||1;P.kx=(P.kx||0)+dx/L*kbk;P.kz=(P.kz||0)+dz/L*kbk;if(P.ground&&kbk>5)P.vy=Math.max(P.vy||0,4)}}
function die(){if(P.dead)return;P.dead=1;msg('Oh dear, you are dead!','#c00');const keepN=3+(prayMods().keep?1:0);P.pr.clear();
 const slots=INV.map((s,i)=>({s,i})).filter(o=>o.s).sort((a,b)=>IT[b.s.id].v-IT[a.s.id].v);const keep=new Set(slots.slice(0,keepN).map(o=>o.i));const lost=[];
 INV.forEach((s,i)=>{if(s&&!keep.has(i)){lost.push(s);INV[i]=null}});if(lost.length)dropLoot(P.x,P.y,P.z,lost,1200,2)
 MOBS.forEach(m=>m.tgt=0);P.target=null;P.act=null;if(UI.fade)UI.fade(1);
 setTimeout(()=>{P.x=.5;P.z=12.5;P.y=TH+1;P.vx=P.vy=P.vz=0;P.hp=lv('hitpoints');P.pp=lv('prayer');P.energy=100;P.dead=0;P.stun=0;if(UI.fade)UI.fade(0);msg(`You wake up in Brackenford. Your lost items lie scattered where you fell (20 minutes).`,'#800');dirty()},1300);dirty()}
function eat(i){const s=INV[i],d=IT[s.id];if(P.eatCd>0)return;if(s.q>1)s.q--;else INV[i]=null;P.eatCd=3;P.cd=Math.max(P.cd,2);P.hp=Math.min(lv('hitpoints'),P.hp+d.heal);P.food=Math.min(20,(P.food??20)+Math.max(2,d.heal*1.4));if(typeof updBars==='function')updBars();msg(`You eat the ${d.n.toLowerCase()}.`,'#333');snd('eat');dirty()}

/* ===================== Mobs ===================== */
/* steep ground straight from the height field (works before a chunk is meshed); checks a small neighbourhood */
function colSteep(x,z){const X=Math.floor(x),Z=Math.floor(z),h=(a,b)=>col(a,b).h;for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const cx=X+dx,cz=Z+dz,gx=(h(cx+1,cz)-h(cx-1,cz))/2,gz=(h(cx,cz+1)-h(cx,cz-1))/2;if(Math.hypot(gx,gz)>.8)return true}return false}
function spawnMob(k,x,z,area,boss,ck_,id,respawn){if(FANTASY.has(k)||!MON[k])return null;if(!MON[k].aq&&!(typeof ANIM!=='undefined'&&ANIM[k]&&(ANIM[k].aq||ANIM[k].climb))&&typeof steepAt==='function'&&(steepAt(x,z)||colSteep(x,z)))return null;const y=topY(Math.floor(x),Math.floor(z))+1;if(y<=1)return null;const m={id,respawn,grow:1,k,d:MON[k],x,y,z,vy:0,yaw:rnd()*TAU,home:{x,y,z},area:area||{x,z,r:7},hp:MON[k].hp,alive:1,resp:0,cd:0,tgt:0,anim:0,hb:0,boss,ck:ck_,wx:x,wz:z,wt:0,ph:rnd()*9,spd:0,kx:0,kz:0};MOBS.push(m);return m}
const MSPD={polar:2.7,moose:3.2,deer:4,bear:2.4,boar:3,crab:1.6,frog:2,mummy:2,golem:1.8,imp:3.2,wisp:2.5,chicken:1.4,cow:1.2,rat:2,goblin:2.4,skeleton:2.3,giant:2,knight:2.4,demon:2.6,wolf:3.6,spider:3,scorpion:2.4,troll:2.4,wyrm:2.2};
function mobFrame(m,dt){if(!m.alive)return;if(m.aq){aqFrame(m,dt);return}const d=Math.hypot(P.x-m.x,P.z-m.z);if(d>(m.eco?130:70))return;const cs=prof(m);let tx=null,tz=null,sp=(MSPD[m.k]||2)*cs.run;{const A_=typeof ANIM!=='undefined'&&ANIM[m.k];if(A_&&A_.bear)sp*=m.tgt||m.fleeT>performance.now()?1.9:.55;/* bears amble, then charge */}
 if(m.tgt){if(P.dead||(!m.eco&&Math.hypot(m.x-m.home.x,m.z-m.home.z)>26)||d>(m.eco?30:24)){m.tgt=0;m.chg=0}else if(m.stag>0||m.chg>0){}else if(d>reachOf(m)*.8&&!(m.wind>0)&&!(m.combo>0)){tx=P.x;tz=P.z;sp*=1.1}else{turnTo(m,Math.atan2(-(P.x-m.x),-(P.z-m.z)),cs.turn,dt)}}
 else if(m.eco){const r=ecoMove(m,dt,d);if(r){tx=r[0];tz=r[1];sp*=r[2]}}
 else{if(m.d.agg&&!P.dead&&d<7&&Math.abs(P.y-m.y)<4&&combatLvl()<=m.d.lvl*2&&!inStruct(Math.floor(P.x),Math.floor(P.z))?.kind?.match(/town/)){m.tgt=1;m.cd=1}
  m.wt-=dt;if(m.wt<=0){m.wt=2+rnd()*5;if(rnd()<.6){const a=rnd()*TAU,r=rnd()*(m.area.r||6);m.wx=m.home.x+Math.cos(a)*r;m.wz=m.home.z+Math.sin(a)*r}else{m.wx=m.x;m.wz=m.z}}
  if(Math.hypot(m.wx-m.x,m.wz-m.z)>.3){tx=m.wx;tz=m.wz;sp*=.45}}
 if(m.stag>0)m.stag-=dt;if(m.cdT>0)m.cdT-=dt;
 if(m.tgt&&!P.dead&&m.alive){const dd=Math.hypot(P.x-m.x,P.z-m.z),dy=Math.abs(P.y-m.y);
  if(m.wind>0){m.wind-=dt;turnTo(m,Math.atan2(-(P.x-m.x),-(P.z-m.z)),cs.turn*.6,dt);
   if(cs.style==='lunge'&&m.wind<.16&&!m.lunged&&!(m.stag>0)){m.lunged=1;const L=dd||1,v=Math.min(8,(dd-.6)*5+2);m.kvx=(P.x-m.x)/L*v;m.kvz=(P.z-m.z)/L*v;m.vy=3.5;m.ground=0}
   if(m.wind<=0){m.cdT=cs.atkSpd;m.lunged=0;if(cs.style==='combo')m.combo=(cs.hits||3)-1,m.ct=.2;strike(m)}}
  else if(m.combo>0){m.ct-=dt;if(m.ct<=0){m.combo--;m.ct=.2;strike(m)}}
  else if(m.chg>0){m.chg-=dt;const v=sp*2.3*dt;moveEnt(m,m.cdx*v,m.cdz*v,mobSize(m)*.4,Math.min(mobH(m),2.5));m.spd=sp*2.3;m.ph+=dt*sp*7;if(rnd()<.4)part(m.x,m.y+.1,m.z,(rnd()-.5)*.03,.02,(rnd()-.5)*.03,'#a08a68',20,.12,0,-.001);
   if(dd<=reachOf(m)+.2){m.chg=0;m.cdT=cs.atkSpd;strike(m,{kb:1.3})}else if(m.chg<=0){m.stag=.9;m.cdT=cs.atkSpd}}
  else if(m.pre>0){m.pre-=dt;turnTo(m,Math.atan2(-(P.x-m.x),-(P.z-m.z)),cs.turn*2,dt);if(m.pre<=0){const L=dd||1;m.cdx=(P.x-m.x)/L;m.cdz=(P.z-m.z)/L;m.chg=Math.min(1.4,dd/(sp*2.3)+.35)}}
  else if(!(m.cdT>0)&&!(m.stag>0)){if(cs.style==='charge'&&dd>3&&dd<11&&dy<2){m.pre=cs.wind;m.windS=performance.now()}else if(dd<=reachOf(m)&&dy<2.5&&mFacing(m)>.55){m.wind=cs.wind;m.windS=performance.now()}}}
 if(m.grow<(m.szK||1)&&!m.cub)m.grow=Math.min(m.szK||1,m.grow+dt/90);m.spd=0;if(tx!=null){const dx=tx-m.x,dz=tz-m.z,L=Math.hypot(dx,dz);if(L>.05){turnTo(m,Math.atan2(-dx,-dz),cs.turn,dt);const s=Math.min(L,sp*dt),nx=m.x+dx/L*s,nz=m.z+dz/L*s;moveEnt(m,nx-m.x,nz-m.z,mobSize(m)*.4,Math.min(mobH(m),2.5));m.spd=sp}}
 if(m.kvx||m.kvz){moveEnt(m,m.kvx*dt,m.kvz*dt,mobSize(m)*.4,Math.min(mobH(m),2.5),1);const f=Math.exp(-(m.ground?9:2.2)*dt);m.kvx*=f;m.kvz*=f;if(Math.hypot(m.kvx,m.kvz)<.05)m.kvx=m.kvz=0}
 {const fl=floorAt(m.x,m.z,m.y);
  if(m.ground&&m.vy<=0){if(fl>=m.y-1.1&&fl<=m.y+1.1)m.y=fl;else m.ground=0;m.vy=0}
  if(!m.ground||m.vy>0){m.vy-=22*dt;const ny=m.y+m.vy*dt;const f2=floorAt(m.x,m.z,Math.max(m.y,ny));if(m.vy<=0&&ny<=f2){m.y=f2;m.vy=0;m.ground=1}else if(m.vy>0&&solidB(getB(Math.floor(m.x),Math.floor(ny+Math.min(mobH(m),2)),Math.floor(m.z)))){m.vy=0}else{m.y=ny;m.ground=0}}}
 m.ry=m.ry==null||Math.abs(m.ry-m.y)>2.5?m.y:m.ry+(m.y-m.ry)*Math.min(1,dt*(m.ground?18:40));
 if(m.k==='wyrm'||m.k==='demon'){if(m.y<m.home.y-1)m.y=m.home.y}
 if(m.spd)m.ph+=dt*m.spd*3.2}
function moveEnt(m,dx,dz,r,h,noStep){const fx=Math.floor,y=m.y;const free=(x,z,yy)=>{for(let a=-1;a<=1;a+=2)for(let b=-1;b<=1;b+=2){const bx=fx(x+a*r),bz=fx(z+b*r);for(let k=0;k<Math.ceil(h);k++)if(solidB(getB(bx,fx(yy+.05)+k,bz)))return false}return true};const slope=(x,z)=>{if(!noStep&&typeof steepAt==='function'&&steepAt(x,z)&&(Math.floor(x)!==Math.floor(m.x)||Math.floor(z)!==Math.floor(m.z))&&!(steepAt(m.x,m.z)&&terrH(x,z)<m.y-.1))return false;const t=terrH(x,z);if(isNaN(t))return true;const run=Math.hypot(dx,dz);if(t<=m.y+.02)return noStep||!m.ground||m.y-t<=.9*run+.04;/* no walking off cliffs */return!m.ground?t<=m.y+.05:t-m.y<=.85*run+.03};
 if(free(m.x+dx,m.z,y)){if(slope(m.x+dx,m.z))m.x+=dx;else if(noStep)m.kvx=0}else if(!noStep&&m.ground&&free(m.x+dx,m.z,y+1)&&free(m.x,m.z,y+1)){m.x+=dx;m.y=Math.floor(m.y+1.01)}else if(noStep)m.kvx=-(m.kvx||0)*.3
 if(free(m.x,m.z+dz,m.y)){if(slope(m.x,m.z+dz))m.z+=dz;else if(noStep)m.kvz=0}else if(!noStep&&m.ground&&free(m.x,m.z+dz,m.y+1)&&free(m.x,m.z,m.y+1)){m.z+=dz;m.y=Math.floor(m.y+1.01)}else if(noStep)m.kvz=-(m.kvz||0)*.3}
/* ===================== Wildlife ecosystem =====================
   A director spawns small living scenes out of sight, ahead of the player:
   bear families travelling, bears fishing on river banks, wolf packs hunting moose, grazing deer and moose.
   Animals hunt, flee, eat and move on; nothing respawns. Groups far behind the player fade away. */
const ECO={groups:[],t:0,id:0},CARC=[];
const ECO_BIO={polar:[BIO.SN,BIO.MO],bearfam:[BIO.FO,BIO.AU,BIO.SN,BIO.HI,BIO.SW],bearfish:[BIO.FO,BIO.AU,BIO.SN,BIO.HI,BIO.SW,BIO.PL],wolfhunt:[BIO.FO,BIO.SN,BIO.HI,BIO.PL,BIO.AU],moose:[BIO.FO,BIO.SW,BIO.SN],deer:[BIO.PL,BIO.FO,BIO.AU],wolves:[BIO.FO,BIO.SN,BIO.HI]};
const ECO_KINDS={polar:['polar'],bearfam:['bear'],bearfish:['bear'],wolfhunt:['wolf','moose'],moose:['moose'],deer:['deer'],wolves:['wolf']};
function ecoOK(x,z){const c=col(x,z);if(c.h<=SEA||Math.max(Math.abs(x),Math.abs(z))<75||inStruct(x,z))return null;return c}
function findShore(x,z,R){for(let i=0;i<70;i++){const a=rnd()*TAU,r=rnd()*R,px=Math.round(x+Math.cos(a)*r),pz=Math.round(z+Math.sin(a)*r);const c=col(px,pz);if(c.h<SEA||c.h>SEA+2)continue;for(const[dx,dz]of[[2,0],[-2,0],[0,2],[0,-2]]){if(col(px+dx,pz+dz).h<SEA)return{x:px+.5,z:pz+.5,wx:px+dx+.5,wz:pz+dz+.5}}}return null}
function ecoSpawn(kind,x,z,extra){const g={id:++ECO.id,kind,mem:[],state:'travel',t:0,wp:null,prey:null,carc:null};const mk=(k,ox,oz,role)=>{const m=spawnMob(k,x+ox,z+oz,{x,z,r:8},0,null,null);if(!m)return null;m.eco={g,role};m.home={x:m.x,y:m.y,z:m.z};g.mem.push(m);return m};
 if(kind==='bearfam'){mk('bear',0,0,'lead');const n=ri(1,2);for(let i=0;i<n;i++){const c=mk('bear',-1.5-i,1+i,'cub');if(c){c.grow=.48;c.cub=1;c.hp=Math.ceil(c.d.hp*.35)}}}
 else if(kind==='bearfish'){mk('bear',0,0,'lead');g.state='fish';g.shore=extra;g.t=25+rnd()*25}
 else if(kind==='wolfhunt'){const n=ri(3,4);for(let i=0;i<n;i++)mk('wolf',(rnd()-.5)*3,(rnd()-.5)*3,i?'pack':'lead');const a=rnd()*TAU;const pm=spawnMob('moose',x+Math.cos(a)*22,z+Math.sin(a)*22,{x,z,r:8},0,null,null);if(pm){const pg={id:++ECO.id,kind:'moose',mem:[pm],state:'flee',t:0,wp:null};pm.eco={g:pg,role:'lead'};ECO.groups.push(pg);g.prey=pm;g.state='hunt';pg.hunter=g}}
 else if(kind==='moose'){const n=ri(1,2);for(let i=0;i<n;i++)mk('moose',i*3,(rnd()-.5)*3,i?'herd':'lead');g.state='graze';g.t=15+rnd()*20}
 else if(kind==='deer'){const n=ri(2,4);for(let i=0;i<n;i++)mk('deer',(rnd()-.5)*5,(rnd()-.5)*5,i?'herd':'lead');g.state='graze';g.t=12+rnd()*20}
 else if(kind==='polar'){mk('polar',0,0,'lead');g.state='travel'}
 else if(kind==='wolves'){const n=ri(2,3);for(let i=0;i<n;i++)mk('wolf',(rnd()-.5)*3,(rnd()-.5)*3,i?'pack':'lead')}
 if(g.mem.length)ECO.groups.push(g);return g}
function ecoDirector(){ECO.t++;
 for(let i=ECO.groups.length-1;i>=0;i--){const g=ECO.groups[i];g.mem=g.mem.filter(m=>m.alive||m.tgt);const far=g.mem.every(m=>Math.hypot(m.x-P.x,m.z-P.z)>150&&!m.tgt);if(!g.mem.length||far){for(const m of g.mem){const k=MOBS.indexOf(m);if(k>=0)MOBS.splice(k,1)}ECO.groups.splice(i,1)}}
 for(let i=CARC.length-1;i>=0;i--)if(performance.now()-CARC[i].t>120000)CARC.splice(i,1);
 const live=ECO.groups.filter(g=>g.kind!=='moose'||!g.hunter).length;if(live>=2||rnd()>.2||Math.max(Math.abs(P.x),Math.abs(P.z))<70)return;
 const a=P.yaw+(rnd()-.5)*2.4,r=50+rnd()*28,x=Math.round(P.x-Math.sin(a)*r),z=Math.round(P.z-Math.cos(a)*r);
 const c=ecoOK(x,z);if(!c)return;let opts_=Object.keys(ECO_BIO).filter(k=>ECO_BIO[k].includes(c.b));if(!opts_.length)return;
 const task=SLAY&&SLAY.left>0?opts_.filter(k=>ECO_KINDS[k].includes(SLAY.k)):[];let kind=task.length&&rnd()<.45?task[ri(0,task.length-1)]:opts_[ri(0,opts_.length-1)];if(kind==='polar'&&rnd()>(SLAY&&SLAY.k==='polar'?.5:.15))return;
 if(kind==='bearfish'){const sh=findShore(x,z,30);if(!sh)kind='bearfam';else{ecoSpawn('bearfish',sh.x,sh.z,sh);return}}ecoSpawn(kind,x,z)}
function newWp(g,lead,dist){for(let i=0;i<12;i++){const a=rnd()*TAU,r=dist*(.6+rnd()*.6),x=lead.x+Math.cos(a)*r,z=lead.z+Math.sin(a)*r;if(ecoOK(Math.round(x),Math.round(z)))return{x,z}}return{x:lead.x,z:lead.z}}
function ecoMove(m,dt,dp){if(m.calm){if(m.tgt&&m.hp<m.d.hp)m.calm=0;else return null}const g=m.eco.g,lead=g.mem.find(q=>q.alive)||m,isLead=m===lead,now=performance.now();m.home={x:m.x,y:m.y,z:m.z};
 /* everyone notices the player; how they react depends on the species' temperament */const TM=(typeof ANIM!=='undefined'&&ANIM[m.k]&&ANIM[m.k].tm)||'';const busy=(g.state==='hunt'&&g.prey&&g.prey.alive)||g.state==='feed';
 if(m.fleeT>now&&!m.tgt){const fx=m.panX??P.x,fz=m.panZ??P.z,L=Math.hypot(m.x-fx,m.z-fz)||1;return[m.x+(m.x-fx)/L*9,m.z+(m.z-fz)/L*9,1.6]}
 if(!P.dead&&dp<(TM==='flee'?16:10)*(EQ.head==='shadowstalker_hood'?.55:1)){if(TM==='flee'||m.fleeT>performance.now()){const L=dp||1;return[m.x-(P.x-m.x)/L*7,m.z-(P.z-m.z)/L*7,1.5]}if(TM==='aggr'&&!m.cub&&!busy&&dp<(m.k.startsWith('lg_')?22:9)){m.tgt=1;return null}if(TM==='defend'&&dp<3.2&&rnd()<.02){m.tgt=1;return null}if(m.k==='bear'&&!m.cub&&g.mem.some(q=>q.cub)&&dp<7){m.tgt=1;return null}if(m.k==='wolf'&&g.state!=='hunt'&&g.state!=='feed'&&dp<8&&combatLvl()<=m.d.lvl*3){m.tgt=1;return null}}
 if(isLead)g.t-=dt;
 if(g.state==='hunt'){const pr=g.prey;if(!pr||!pr.alive){g.state='travel';g.wp=null;return null}const d=Math.hypot(pr.x-m.x,pr.z-m.z);
  if(d<mobSize(pr)*.8+1.6){m.yaw=Math.atan2(-(pr.x-m.x),-(pr.z-m.z));m.biteT=(m.biteT||0)-dt;if(m.biteT<=0){m.biteT=.9+rnd()*.6;m.anim=now;pr.hp-=Math.max(1,Math.round(ri(1,4)*(m.szK||1)));pr.flash=now;burst(pr.x,pr.y+mobH(pr)*.6,pr.z,'#a01010',5,.08);
    if(rnd()<.35){m.hp-=Math.max(1,Math.round(ri(2,7)*(pr.szK||1)));m.flash=now;m.kvx=(m.x-pr.x)/(d||1)*6;m.kvz=(m.z-pr.z)/(d||1)*6;if(m.hp<=0){m.alive=0;CARC.push({k:m.k,x:m.x,y:m.y,z:m.z,yaw:m.yaw,t:now,d:m.d,grow:m.szK||1,home:m.home,ph:0,spd:0,lie:1})}}
    if(pr.hp<=0){pr.alive=0;const ci=MOBS.indexOf(pr);if(ci>=0)MOBS.splice(ci,1);g.carc={k:pr.k,x:pr.x,y:pr.y,z:pr.z,yaw:pr.yaw,t:now,d:pr.d,grow:pr.cub?(pr.grow||.5):(pr.szK||1),cub:pr.cub,home:pr.home,ph:0,spd:0,lie:1};CARC.push(g.carc);g.state='feed';g.t=40+rnd()*30}}return[pr.x,pr.z,0]}
  const off=g.mem.indexOf(m)*1.7;const a=Math.atan2(pr.z-m.z,pr.x-m.x)+(g.mem.indexOf(m)%2?.5:-.5);return[pr.x-Math.cos(a)*off*.3,pr.z-Math.sin(a)*off*.3,1.3]}
 if(g.state==='flee'){const h=g.hunter;if(!h||!h.mem.some(q=>q.alive)){g.state='graze';g.t=10;return null}let cx=0,cz=0,n=0;for(const q of h.mem)if(q.alive){cx+=q.x;cz+=q.z;n++}cx/=n;cz/=n;const dx=m.x-cx,dz=m.z-cz,L=Math.hypot(dx,dz)||1;if(L>55){g.state='graze';g.t=20;h.state='travel';h.wp=null;return null}g.t+=dt;const tired=g.t>12?.9:1.4;
  let tx=m.x+dx/L*8,tz=m.z+dz/L*8;if(!ecoOK(Math.round(tx),Math.round(tz))){tx=m.x-dz/L*8;tz=m.z+dx/L*8}return[tx,tz,tired]}
 if(g.state==='feed'){const cc_=g.carc;if(!cc_||g.t<=0){g.state='travel';g.wp=null;return null}const a=g.mem.indexOf(m)/g.mem.length*TAU;const tx=cc_.x+Math.cos(a)*1.6,tz=cc_.z+Math.sin(a)*1.6;if(Math.hypot(tx-m.x,tz-m.z)<.4){m.yaw=Math.atan2(-(cc_.x-m.x),-(cc_.z-m.z));if(rnd()<dt*.8)m.anim=now;return null}return[tx,tz,.7]}
 if(g.state==='fish'){const sh=g.shore;if(!sh||g.t<=0){g.state='travel';g.wp=null;return null}if(Math.hypot(sh.x-m.x,sh.z-m.z)>.6)return[sh.x,sh.z,.6];m.yaw=Math.atan2(-(sh.wx-m.x),-(sh.wz-m.z));if(rnd()<dt*.35){m.anim=now;for(let i=0;i<8;i++)part(sh.wx,SEA+.1,sh.wz,(rnd()-.5)*.06,.05+rnd()*.04,(rnd()-.5)*.06,'#9ad0f0',22,.06,1,-.002);if(rnd()<.35){part(sh.wx,SEA+.6,sh.wz,(m.x-sh.wx)*.03,.08,(m.z-sh.wz)*.03,'#e8885a',30,.16,1,-.003)}}return null}
 if(g.state==='graze'){if(g.t<=0&&isLead){g.state='travel';g.wp=newWp(g,lead,30);g.t=0}if(m.wt===undefined||(m.wt-=dt)<=0){m.wt=3+rnd()*6;const a=rnd()*TAU;m.wx=lead.x+Math.cos(a)*3;m.wz=lead.z+Math.sin(a)*3;if(rnd()<.5)m.anim=now}if(Math.hypot(m.wx-m.x,m.wz-m.z)>.4)return[m.wx,m.wz,.35];return null}
 /* travel: the leader walks to a waypoint, the rest follow in file */
 if(isLead){if(!g.wp||Math.hypot(g.wp.x-m.x,g.wp.z-m.z)<2){if(g.wp&&(g.kind==='moose'||g.kind==='deer')){g.state='graze';g.t=15+rnd()*25;g.wp=null;return null}if(g.wp&&g.kind==='bearfam'&&rnd()<.5){const sh=findShore(m.x,m.z,35);if(sh){g.state='fish';g.shore=sh;g.t=25+rnd()*20;return null}}g.wp=newWp(g,m,g.kind==='wolves'||g.kind==='wolfhunt'?60:45)}return[g.wp.x,g.wp.z,.6]}
 const i=g.mem.indexOf(m),bx=lead.x+Math.sin(lead.yaw)*(1.8+i*1.3)+(i%2?.8:-.8),bz=lead.z+Math.cos(lead.yaw)*(1.8+i*1.3);if(Math.hypot(bx-m.x,bz-m.z)<.6)return null;return[bx,bz,Math.hypot(bx-m.x,bz-m.z)>4?(m.cub?1.25:.9):.6]}
function mobTick(m){if(!m.alive){if(--m.resp<=0){m.alive=1;m.hp=m.d.hp;m.x=m.home.x;m.y=m.home.y;m.z=m.home.z;m.tgt=0}return}if(m.cd>0)m.cd--;
}

/* ===================== NPCs ===================== */
const NPCD={
 banker:{n:'Banker',opts:['Talk-to','Bank'],def:'Bank',look:LOOK.banker},shop:{n:'Shopkeeper Wynn',opts:['Talk-to','Trade'],def:'Trade',look:LOOK.shop},cook:{n:'Cook Marta',opts:['Talk-to'],look:LOOK.cook},smith:{n:'Doran the Smith',opts:['Talk-to'],look:LOOK.smith},
 captain:{n:'Captain Hale',opts:['Talk-to'],look:LOOK.captain},sage:{n:'Old Sage Ilsa',opts:['Talk-to','Trade'],def:'Talk-to',look:LOOK.sage},priest:{n:'Brother Aldous',opts:['Talk-to'],look:LOOK.priest},
 slayer:{n:'Slayer Master Kaela',opts:['Get-task','Talk-to'],def:'Get-task',look:{body:'#3a2a2a',arms:'#3a2a2a',legs:'#2a2020',cape:'#6a1010',hood:'#2a1a1a',skin:'#c89070',wep:'#c8d0d8',wt:'scim',boots:'#1a1010',belt:'#6a4a20'}},
 man:{n:'Man',opts:['Talk-to','Pickpocket'],pp:'man'},woman:{n:'Woman',opts:['Talk-to','Pickpocket'],pp:'man'},farmer:{n:'Farmer',opts:['Talk-to','Pickpocket'],pp:'farmer',look:LOOK.farmer},
 guard:{n:'Guard',opts:['Talk-to','Pickpocket'],pp:'guard',look:LOOK.guard},knight:{n:'Knight of Brackenford',opts:['Talk-to','Pickpocket'],pp:'knight',look:LOOK.knight},paladin:{n:'Paladin',opts:['Talk-to','Pickpocket'],pp:'paladin',look:LOOK.paladin},hero:{n:'Hero',opts:['Talk-to','Pickpocket'],pp:'hero',look:LOOK.hero}};
const NPCS=[];
/* only named townsfolk call out now and then; ordinary men, women, farmers and guards stay quiet */
const KEYNPC={shop:['Fine wares, fair prices!','Need a new axe? I\'ve the best in town.'],banker:['Your gold is safe with us.'],smith:['Bring me bars and I\'ll show you smithing.'],cook:['Mind the range, it\'s hot.'],priest:['Peace be with you, traveller.','The bells ring for all of Brackenford.'],slayer:['The wilds are full of beasts. Looking for work?'],sage:['Every skill has its secrets.'],captain:['Keep your blade sharp.']};
function addNpc(k,x,z,r){const d=NPCD[k];const n={k,d,x:x+.5,y:TH+1,z:z+.5,home:{x:x+.5,z:z+.5},r:r||0,yaw:rnd()*TAU,say:null,sayT:0,look:d.look||folk(Math.round(x*31+z*7+k.length)),wx:x+.5,wz:z+.5,wt:rnd()*4,spd:0,ph:0};if(k==='woman'){n.look=folk(Math.round(x*31+z*7+101));n.look.robe=n.look.robe||'#7a3a5a';n.look.hairS='long'}NPCS.push(n);return n}
[['banker',-15,-15],['banker',-13,-15],['banker',-11,-15],['shop',13,-14],['cook',13,14],['smith',-13,14],['priest',-43,3],['sage',-4,-4],['slayer',24,8],['captain',0,-24],['knight',3,-25,3],['guard',-6,-9,4],['guard',6,9,4],['guard',0,-30,3],['man',3,3,7],['woman',-3,4,7],['man',-5,-3,7],['woman',5,-4,7],['man',12,2,6],['woman',-12,-2,6],['farmer',88,84,4],['farmer',96,90,4],['paladin',0,-40,5],['paladin',40,0,5],['hero',-34,-24,4],['guard',-3,-57,0],['guard',3,-57,0],['guard',-3,57,0],['guard',3,57,0],['guard',57,-3,0],['guard',57,3,0],['guard',-57,-19,0],['guard',-57,-13,0],['guard',-58,-40,8],['guard',40,-58,8],['guard',58,40,8],['guard',-40,58,8]].forEach(([k,x,z,r])=>addNpc(k,x,z,r));
/* townsfolk at home */[[33,-34],[-41,-31],[32,37],[34,38],[-39,35],[-9,43],[9,43],[-9,-45],[9,-45],[43,-11],[43,10],[-23,47],[23,-47],[-27,-17],[-9,27],[10,27],[23,-17],[-27,15]].forEach(([x,z],i)=>addNpc(i%2?'woman':'man',x,z,1.2));
function npcFrame(n,dt){if(Math.hypot(P.x-n.x,P.z-n.z)>60)return;n.spd=0;if(n.talk&&performance.now()<n.talk){n.yaw=Math.atan2(-(P.x-n.x),-(P.z-n.z));return}if(!n.r)return;n.wt-=dt;if(n.wt<=0){n.wt=3+rnd()*6;const a=rnd()*TAU,r=rnd()*n.r;n.wx=n.home.x+Math.cos(a)*r;n.wz=n.home.z+Math.sin(a)*r}
 const dx=n.wx-n.x,dz=n.wz-n.z,L=Math.hypot(dx,dz);if(L>.2){n.yaw=Math.atan2(-dx,-dz);const s=Math.min(L,1.2*dt);const nx=n.x+dx/L*s,nz=n.z+dz/L*s;const nf=floorAt(nx,nz,n.y);if(nf-n.y<=.85*Math.hypot(nx-n.x,nz-n.z)+.03&&!solidB(getB(Math.floor(nx),Math.floor(nf+.1),Math.floor(nz)))&&!solidB(getB(Math.floor(nx),Math.floor(nf+1.1),Math.floor(nz)))&&Math.abs(nf-n.y)<.6){n.x=nx;n.z=nz;n.y=nf;n.spd=1.2;n.ph+=dt*4}else n.wt=0}
 if(KEYNPC[n.k]&&rnd()<.0005&&dist2(n,P)<10&&!(n.sayT>performance.now()-20000))say(n,KEYNPC[n.k][ri(0,KEYNPC[n.k].length-1)])}
function npcAct(n,op){if(dist2(n,P)>4.5){msg('You need to get closer.');return}n.talk=performance.now()+8000;if(op==='Bank')return UI.openBank();if(op==='Trade')return n.k==='sage'?UI.openCapes():UI.openShop();if(op==='Get-task')return slayerTalk(n);if(op==='Pickpocket'){if(P.stun>0){msg('You\'re stunned!');return}P.act={k:'pp',npc:n,timer:1,ox:P.x,oz:P.z};P.swing=performance.now();return}
 const k=n.k;
 if(k==='banker')return ask('Banker','Good day, how may I help you?',[['I\'d like to access my bank account, please.',UI.openBank],['What is this place?',()=>talk('Banker','The Bank of Brackenford. Anything you leave with us is kept safe, no matter what happens to you out there.')]]);
 if(k==='shop')return ask('Shopkeeper Wynn','Can I help you at all?',[['Yes please. What are you selling?',UI.openShop],['Any tips for a newcomer?',()=>talk('Shopkeeper Wynn','Chop trees with an axe, burn logs with a tinderbox, catch shrimps at the Mirror Lake docks and cook them on the range. Mine ore at Ironvale Quarry with a pickaxe — ore glints deep underground!')],['No thanks.',endDlg]]);
 if(k==='sage')return ask('Old Sage Ilsa','The old ways of skill are many. What would you know?',[['How big is the world?',()=>talk('Old Sage Ilsa','It goes on forever, they say. Forests, snowfields, deserts, swamps... Rarer still are the Ashen Wastes and the glowing Enchanted Groves, where magic trees grow.')],['Where can I train Agility?',()=>talk('Old Sage Ilsa','East of the square stands a course of pillars. Leap from the blue-and-gold start marker across each platform in order to the end marker.')],['Where is the best ore?',()=>talk('Old Sage Ilsa','Copper and tin lie near the surface. Dig deeper for iron, coal, gold and mithril. Adamantite and runite hide in the deepest stone — or in the Ashen Wastes.')],['Do you sell anything?',UI.openCapes],['Goodbye.',endDlg]]);
 if(k==='slayer')return slayerTalk(n);if(k==='priest')return chapelQuest();if(k==='cook')return cookQuest();if(k==='smith')return smithQuest();if(k==='captain')return wyrmQuest();
 const lines={guard:'Move along, citizen.',knight:'For Brackenford!',paladin:'The light watches over this road.',hero:'I\'ve walked to the frozen north and back. Twice.',farmer:'Them cows won\'t milk themselves.'};say(n,lines[k]||CHAT[ri(0,CHAT.length-1)]);talk(n.d.n,lines[k]||'Hello there, adventurer! Lovely day in Brackenford.')}

/* ===================== Dialogue & quests ===================== */
let DLG=null;function talk(who,text,next){DLG={who,text,next};if(DLGCB)DLGCB()}function ask(who,text,opts_){DLG={who,text,opts:opts_};if(DLGCB)DLGCB()}function endDlg(){DLG=null;if(DLGCB)DLGCB()}function dlgNext(){if(!DLG||DLG.opts)return;const n=DLG.next;DLG=null;if(n)n();if(DLGCB)DLGCB()}
const ME='You';
function reward(qid,title,lines,fn){fn();Q.qp+=QUESTS.find(q=>q.id===qid).qp;msg(`Congratulations, you've completed a quest: ${title}`,'#800080');UI.questDone(title,lines);snd('level');for(let i=0;i<80;i++){const a=rnd()*TAU,v=rnd()*.15;part(P.x,P.y+2,P.z,Math.cos(a)*v,.15+rnd()*.15,Math.sin(a)*v,['#ffff40','#ff40ff','#40ffff','#ffffff'][i%4],90,.07,1)}dirty()}
function cookQuest(){const N='Cook Marta';
 if(Q.cook===0)return ask(N,'Oh, what a disaster! The Mayor\'s feast is tonight and my fish order never arrived!',[['Can I help?',()=>talk(N,'Would you? Bring me 5 cooked shrimps. Net them at the Mirror Lake docks, west along the south road, then cook them on my range.',()=>{Q.cook=1;msg('Quest started: The Cook\'s Predicament','#800080');dirty()})],['Sounds like your problem.',()=>talk(N,'Hmph!')]]);
 if(Q.cook===1){if(invCount('shrimp')>=5)return talk(ME,'I have your 5 cooked shrimps right here.',()=>{invRemove('shrimp',5);talk(N,'Wonderful! The feast is saved!',()=>{Q.cook=2;reward('cook','The Cook\'s Predicament',['1 Quest Point','2,500 Cooking XP','1,000 Fishing XP','500 coins','5 bread'],()=>{addXP('cooking',2500,1);addXP('fishing',1000,1);give('coins',500);give('bread',5)})})});return talk(N,`I need 5 cooked shrimps — you have ${invCount('shrimp')}.`)}
 return talk(N,'Thank you again! The Mayor hasn\'t stopped talking about the shrimp.')}
function smithQuest(){const N='Doran the Smith';
 if(Q.forge===0)return ask(N,'*CLANG* Eh? Oh, hello. Looking for work?',[['Yes, I\'d like to learn smithing.',()=>talk(N,'Prove yourself. Smelt iron and forge me an iron med helm. And bring 5 coal for my forge — dig for it in the hills, or visit Ironvale Quarry.',()=>{Q.forge=1;msg('Quest started: Forge of Brackenford','#800080');dirty()})],['How does smithing work?',()=>talk(N,'Smelt ore into bars at my furnace, then use the anvil with a hammer. Bronze needs copper and tin. Steel needs iron and 2 coal.')],['No thanks.',endDlg]]);
 if(Q.forge===1){if(invCount('iron_med_helm')>=1&&invCount('coal')>=5)return talk(ME,'Here\'s the iron med helm and 5 coal.',()=>{invRemove('iron_med_helm',1);invRemove('coal',5);talk(N,'Solid work! Take these.',()=>{Q.forge=2;reward('forge','Forge of Brackenford',['1 Quest Point','4,000 Smithing XP','2,000 Mining XP','Steel pickaxe','Amulet mould','1,500 coins'],()=>{addXP('smithing',4000,1);addXP('mining',2000,1);give('steel_pickaxe');give('amulet_mould');give('coins',1500)})})});return talk(N,`I need an iron med helm (${invCount('iron_med_helm')}/1) and 5 coal (${invCount('coal')}/5).`)}
 return talk(N,'Good to see you, smith. My anvils are yours.')}
function chapelQuest(){const N='Brother Aldous';
 if(Q.chapel===0)return ask(N,'Bless you, traveller. The restless dead trouble our prayers.',[['How can I help?',()=>talk(N,'Bring me 10 bones and 3 big bones, so we may lay them to rest.',()=>{Q.chapel=1;msg('Quest started: Rest for the Restless','#800080');dirty()})],['What is Prayer?',()=>talk(N,'Bury bones to train Prayer, or offer them at our altar for triple the favour. Prayers drain points; recharge at the altar.')],['Farewell.',endDlg]]);
 if(Q.chapel===1){if(invCount('bones')>=10&&invCount('big_bones')>=3)return talk(ME,'I\'ve brought the bones.',()=>{invRemove('bones',10);invRemove('big_bones',3);talk(N,'May they rest at last. Take this holy symbol.',()=>{Q.chapel=2;reward('chapel','Rest for the Restless',['1 Quest Point','3,000 Slayer XP','Holy symbol'],()=>{addXP('slayer',3000,1);give('holy_symbol')})})});return talk(N,`I still need 10 bones (${invCount('bones')}) and 3 big bones (${invCount('big_bones')}).`)}
 return talk(N,'The dead rest easier now. Thank you.')}
function wyrmQuest(){const N='Captain Hale';return talk(N,'The wilds are no place for the unprepared. Pack food, water and warm clothes before you leave the walls.');
 if(Q.wyrm===0){if(Q.qp<2)return talk(N,'You\'re green, citizen. Help the townsfolk first — the cook, the smith, or Brother Aldous.');return ask(N,'Something stirs in the Ashen Wastes. The dead walk in the Old Graveyard.',[['What can I do?',()=>talk(N,'Slay 10 skeletons in the Old Graveyard and report back. Check your world map (M) for the way.',()=>{Q.wyrm=1;Q.skel=0;msg('Quest started: Shadow over the Wastes','#800080');dirty()})],['Not my concern.',endDlg]])}
 if(Q.wyrm===1){if(Q.skel>=10)return talk(N,'Then it\'s true — the Ash Wyrm has woken.',()=>talk(N,'Its lair is a ring of lava deep in the Ashen Wastes. It\'s marked on your world map. Bring food and the best armour you can forge.',()=>{Q.wyrm=3;dirty()}));return talk(N,`You've slain ${Q.skel} of 10 skeletons.`)}
 if(Q.wyrm===3)return talk(N,'The Ash Wyrm still lives. Check your world map for its lair.');
 if(Q.wyrm===4)return talk(ME,'The Ash Wyrm is dead.',()=>talk(N,'You\'ve saved Brackenford. Take this amulet, cut from one of its fangs.',()=>{Q.wyrm=5;reward('wyrm','Shadow over the Wastes',['2 Quest Points','Wyrmfang amulet','10,000 Attack, Strength & Defence XP','10,000 coins'],()=>{give('wyrm_amulet');['attack','strength','defence'].forEach(k=>addXP(k,10000,1));give('coins',10000)})}));
 return talk(N,'Brackenford owes you everything, hero.')}
const QUESTS=[
 {id:'cook',n:'The Cook\'s Predicament',qp:1,st:()=>Q.cook===0?0:Q.cook===1?1:2,log:()=>Q.cook===0?['Talk to Cook Marta in the kitchen, south-east of the square.']:Q.cook===1?['Cook Marta needs 5 cooked shrimps.',`I have ${invCount('shrimp')}.`]:['QUEST COMPLETE!']},
 {id:'forge',n:'Forge of Brackenford',qp:1,st:()=>Q.forge===0?0:Q.forge===1?1:2,log:()=>Q.forge===0?['Talk to Doran the Smith in the forge, south-west of the square.','Requires: Smithing 18.']:Q.forge===1?['Doran wants an iron med helm and 5 coal.']:['QUEST COMPLETE!']},
 {id:'chapel',n:'Rest for the Restless',qp:1,st:()=>Q.chapel===0?0:Q.chapel===1?1:2,log:()=>Q.chapel===0?['Talk to Brother Aldous in the chapel, west of the square.']:Q.chapel===1?['Bring 10 bones and 3 big bones.','Hill giants drop big bones.']:['QUEST COMPLETE!']},
 {id:'wyrm',n:'Shadow over the Wastes',qp:2,st:()=>Q.wyrm===0?0:Q.wyrm<5?1:2,log:()=>Q.wyrm===0?['Talk to Captain Hale, north of the square.','Requires: 2 quest points.']:Q.wyrm===1?[`Slay 10 skeletons in the Old Graveyard: ${Q.skel}/10.`]:Q.wyrm===3?['Kill the Ash Wyrm. Its lair is marked on the world map.']:Q.wyrm===4?['Report to Captain Hale.']:['QUEST COMPLETE!']}];
{const wi=QUESTS.findIndex(q=>q.id==='wyrm');if(wi>=0)QUESTS.splice(wi,1)}
const UI={};

/* ===================== Slayer ===================== */
let SLAY=null;
function slayerTalk(n){const N='Slayer Master Kaela';
 if(SLAY&&SLAY.left>0)return ask(N,`You're still hunting ${SLAY.left} ${MON[SLAY.k].n.toLowerCase()}${SLAY.left>1?'s':''}. Look in: ${SLAY.where}.`,[['Can I have a different task? (500 coins)',()=>{if(invCount('coins')<500){talk(N,'Come back with 500 coins.');return}invRemove('coins',500);newTask()}],['Where do I find them?',()=>talk(N,`${MON[SLAY.k].n}s roam the ${SLAY.where}. Open your world map (M) to find those lands.`)],['I\'ll get back to it.',endDlg]]);
 return ask(N,'Monsters overrun the wilds. Want a Slayer assignment?',[['Yes, give me a task.',newTask],['What is Slayer?',()=>talk(N,'I assign you a creature and a number to slay. Each kill earns Slayer XP; finish the task for a big bonus. Creatures live in their own lands — you\'ll need to travel.')],['Not now.',endDlg]])}
/* Slayer tasks are small hunts for creatures that are genuinely hard to find - few kills, big rewards */
/* Slayer ladder: real animals only, harder and rarer as you level. [min,max,where,slayer level] */
const STASK={rat:[3,5,'Around farms, barns and the town walls',1],chicken:[3,5,'The farms east of town',1],deer:[2,4,'Plains and forests — herds bolt when you come close',5],boar:[2,4,'Plains and autumn woods',12],
 wolf:[3,5,'Forests, highlands and snowfields — packs roam far and hunt moose',22],bear:[2,4,'Forests and snowfields — often fishing on river banks, sometimes with cubs (leave the cubs!)',32],
 moose:[2,3,'Forests, swamps and snowfields — listen for wolves, they hunt them',42],polar:[2,3,'Only the far frozen north and high mountains. Very rare — pack furs, food and logs for a long expedition',55]};
function newTask(){const L=lv('slayer');let pool=Object.keys(STASK).filter(k=>MON[k]&&STASK[k][3]<=L);if(!pool.length)pool=['rat'];pool.sort((a,b)=>STASK[b][3]-STASK[a][3]);const top=pool.slice(0,3);const k=rnd()<.7?top[0]:top[ri(0,top.length-1)];const [a,b2,where]=STASK[k];const n=ri(a,b2);
 SLAY={k,left:n,total:n,where};const nm=MON[k].n.toLowerCase();msg(`Slayer task: hunt ${n} ${nm}${n>1?'s':''}. ${where}.`,'#800080');talk('Slayer Master Kaela',`Your task: hunt down ${n} ${nm}${n>1?'s':''}. ${where}. Prepare properly before you head out — the wilds don't forgive the careless. The pay is worth it.`);dirty()}
function slayerKill(m){if(!SLAY||SLAY.left<=0||m.k!==SLAY.k||m.cub)return;SLAY.left--;addXP('slayer',m.d.hp*12);msg(`Slayer: ${SLAY.total-SLAY.left}/${SLAY.total} ${MON[SLAY.k].n.toLowerCase()}s.`,'#800080');if(SLAY.left<=0){const b=SLAY.total*(m.d.hp*40+m.d.lvl*60);addXP('slayer',b);addXP('hitpoints',b*.2);give('coins',SLAY.total*(m.d.lvl*60+200));if(rnd()<.5)give(['uncut_sapphire','uncut_emerald','uncut_ruby','uncut_diamond'][Math.min(3,Math.floor(m.d.lvl/20))],1);msg(`You've completed your Slayer task! Return to Kaela for another.`,'#800080');snd('level')}dirty()}
/* ===================== Breeding ===================== */
function breedTick(){if(MOBS.length>420)return;for(const m of MOBS){if(!m.alive||m.boss||m.grow<1||Math.hypot(m.x-P.x,m.z-P.z)>80)continue;if(rnd()>.04)continue;let n=0;for(const o of MOBS)if(o.alive&&o.k===m.k&&Math.hypot(o.x-m.x,o.z-m.z)<10)n++;if(n>=2&&n<4&&crowdOK(m.k,m.x,m.z)){const b=spawnMob(m.k,m.x+(rnd()-.5)*2,m.z+(rnd()-.5)*2,m.area,0,m.ck,null);if(b){b.grow=.45;b.home={x:m.home.x,y:m.home.y,z:m.home.z};for(let i=0;i<8;i++)part(b.x,b.y+.8,b.z,(rnd()-.5)*.03,.04,(rnd()-.5)*.03,'#ff80b0',40,.06,1,.001)}}}}
/* ===================== Home teleport ===================== */
let TELE=null;function homeTele(){if(P.dead)return;if(TELE){msg('You are already teleporting.');return}TELE={t0:performance.now(),x:P.x,z:P.z};P.act=null;P.target=null;msg('You begin casting Home Teleport...','#333');snd('level')}
function teleFrame(){if(!TELE)return;const t=(performance.now()-TELE.t0)/1000;if(Math.hypot(P.x-TELE.x,P.z-TELE.z)>.6){TELE=null;msg('Your teleport was interrupted.','#800');return}
 for(let i=0;i<3;i++){const a=t*6+i*2.1,r=.9-t*.2;part(P.x+Math.cos(a)*r,P.y+t*.6,P.z+Math.sin(a)*r,0,.02,0,i%2?'#80c0ff':'#ffffff',30,.06,1,0)}
 if(t>3){TELE=null;for(let i=0;i<40;i++)part(P.x,P.y+1,P.z,(rnd()-.5)*.15,rnd()*.15,(rnd()-.5)*.15,'#a0d0ff',40,.07,1);P.x=.5;P.z=12.5;P.y=TH+1;P.vx=P.vy=P.vz=0;P.yaw=0;msg('You arrive home in Brackenford.','#333');for(let i=0;i<40;i++)part(P.x,P.y+1,P.z,(rnd()-.5)*.15,rnd()*.15,(rnd()-.5)*.15,'#a0d0ff',40,.07,1)}}
