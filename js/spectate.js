/* ======================================================================
   SPECTATE + DEV MARKERS
   - /animals opens a list of the animals around you; click one to follow it
     with the camera. Move the mouse to circle it, scroll to zoom,
     ← / → for the next of the same kind, W or Esc to come back.
   - H shows the hidden workings of the world: drinking spots, rubbing trees,
     mineral licks, scent posts, bird roosts, fishing spots, bridges,
     animal crossings, herd hotspots, and what each nearby animal is doing.
   ====================================================================== */
const SPEC={m:null,back:null,d:7,ui:null};
const specName=m=>(m.d&&m.d.n)||(ANIM[m.k]&&ANIM[m.k].n)||m.k;
function specGroup(m){if(typeof ECO==='undefined')return null;for(const g of ECO.groups)if(g.mem&&g.mem.includes(m))return g;return null}
function specDoing(m){const now=performance.now();if(!m.alive)return'dead';
 if(m._act){const k=m._act.p.k;return m._act.ph==='go'?{rub:'heading for a rubbing tree',lick:'heading for a mineral lick',scent:'heading for a scent post',berry:'heading for a berry bush'}[k]:{rub:'scratching its back on a tree',lick:'licking minerals',scent:'sniffing a scent post',berry:'eating berries'}[k]}
 if(m.flyer){const st=m.fl&&m.fl.st;if(m.fl&&m.fl.hunt)return'hunting ('+(m.fl.hunt.ph||'stalking')+')';return st==='perch'?'perched':st==='soar'?'soaring':'flying'}
 if(m.fish)return'swimming';if(m._eat)return now<m._eat.walk?'grazing (moving on)':'eating grass';if(now-(m.drink||-1e9)<400)return'drinking';if(m.tgt)return m.tgt===P?'attacking you':'attacking';if((m.fleeT||0)>now)return'fleeing';if(m._stare)return'watching you';
 const g=specGroup(m);if(g&&g.beh==='drink'&&g.state!=='hunt')return'going to drink';if(g&&(g.state==='travel'||g.state==='graze')&&g.beh){if(g.beh==='trail')return'travelling (on a trail)';if(g.beh==='roam')return'wandering';if(g.beh==='rest')return'resting'}if(m.mama)return'guarding her cubs';if(g&&g.state)return{graze:'grazing',travel:'travelling',feed:'feeding on a kill',hunt:'hunting',fight:'fighting',rest:'resting'}[g.state]||g.state;return(m.spd||0)>.3?'walking':'resting'}
function specList(){return MOBS.filter(m=>m.alive&&(ANIM[m.k]||m.flyer||m.fish))}

/* ---------- the menu ---------- */
function animalsMenu(){if(SPEC.ui){closeAnimals();return}
 if(MOD&&MOD!=='animals')closeModal();MOD='animals';try{document.exitPointerLock()}catch(e){}
 const el=document.createElement('div');el.id='animenu';SPEC.ui=el;
 el.innerHTML=`<div class="aw"><div class="ah"><b>Animals nearby</b><input placeholder="Search…" aria-label="Search animals"><button aria-label="Close">✕</button></div><div class="al"></div><small>Click an animal to watch it. Mouse to circle · scroll to zoom · ← → next one · W or Esc to stop</small></div>`;
 document.body.appendChild(el);const inp=el.querySelector('input'),L=el.querySelector('.al');
 el.querySelector('button').onclick=closeAnimals;el.addEventListener('mousedown',e=>{if(e.target===el)closeAnimals();e.stopPropagation()});
 const from=SPEC.back||P;
 const draw=()=>{const q=inp.value.trim().toLowerCase();const by={};for(const m of specList()){const n=specName(m);if(q&&!n.toLowerCase().includes(q))continue;const d=Math.hypot(m.x-from.x,m.z-from.z);const k=n;(by[k]=by[k]||{n,ms:[],kind:m.flyer?'Birds':m.fish?'Fish':(ANIM[m.k]&&(ANIM[m.k].legend||ANIM[m.k].boss))?'Legendary':(ANIM[m.k]&&/hunt|aggr|defend/.test(ANIM[m.k].tm||''))?'Predators & bears':'Grazers & small animals'}).ms.push([m,d])}
  const groups={};for(const k in by){const o=by[k];o.ms.sort((a,b)=>a[1]-b[1]);(groups[o.kind]=groups[o.kind]||[]).push(o)}
  const order=['Legendary','Predators & bears','Grazers & small animals','Birds','Fish'];L.innerHTML='';let any=0;
  for(const gk of order){const G=groups[gk];if(!G)continue;G.sort((a,b)=>a.ms[0][1]-b.ms[0][1]);const h=document.createElement('h4');h.textContent=gk;L.appendChild(h);const row=document.createElement('div');row.className='ag';L.appendChild(row);
   for(const o of G){any=1;const b=document.createElement('button');const m=o.ms[0][0];b.innerHTML=`<span>${esc(o.n)}${o.ms.length>1?` <i>×${o.ms.length}</i>`:''}</span><em>${Math.round(o.ms[0][1])} m · ${esc(specDoing(m))}</em>`;b.onclick=()=>{closeAnimals(1);specStart(m)};row.appendChild(b)}}
  if(!any)L.innerHTML=`<p class="ae">${q?'No animals by that name nearby.':'No animals nearby right now. Try somewhere wilder.'}</p>`};
 inp.oninput=draw;draw();setTimeout(()=>inp.focus(),20);
 inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')closeAnimals();if(e.key==='Enter'){const b=L.querySelector('.ag button');if(b)b.click()}})}
function closeAnimals(keep){if(!SPEC.ui)return;SPEC.ui.remove();SPEC.ui=null;if(MOD==='animals'){MOD=null;dirty();setHint();if(typeof vcSync==='function')vcSync();if(typeof relock==='function')relock()}}
{const _cm=closeModal;window.closeModal=closeModal=function(){if(SPEC.ui){closeAnimals();return}return _cm()}}
{const st=document.createElement('style');st.textContent=`
#animenu{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;font:14px system-ui,sans-serif}
#animenu .aw{background:#1b1a17;color:#eee;border:1px solid #4a4436;border-radius:10px;width:min(760px,92vw);max-height:82vh;display:flex;flex-direction:column;box-shadow:0 10px 40px rgba(0,0,0,.6)}
#animenu .ah{display:flex;gap:10px;align-items:center;padding:12px 14px;border-bottom:1px solid #3a3529}
#animenu .ah b{font:18px 'RSQuill8',serif;flex:none}#animenu .ah input{flex:1;background:#0f0e0c;border:1px solid #4a4436;color:#eee;border-radius:6px;padding:6px 9px;font:inherit}
#animenu .ah button{background:none;border:0;color:#bbb;font-size:18px;cursor:pointer}
#animenu .al{overflow:auto;padding:4px 14px 10px}#animenu h4{margin:12px 0 6px;color:#d9b45a;font-weight:600;font-size:12px;letter-spacing:.06em;text-transform:uppercase}
#animenu .ag{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px}
#animenu .ag button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;background:#26241f;border:1px solid #3a3529;color:#eee;border-radius:7px;padding:8px 10px;cursor:pointer;font:inherit}
#animenu .ag button:hover{background:#34302a;border-color:#d9b45a}#animenu .ag i{color:#999;font-style:normal;font-size:12px}#animenu .ag em{color:#9a9;font-style:normal;font-size:12px}
#animenu small{padding:8px 14px 12px;color:#888}#animenu .ae{color:#999;padding:14px 0}
#specbar{position:fixed;left:50%;bottom:118px;transform:translateX(-50%);z-index:30;background:rgba(0,0,0,.55);color:#fff;padding:7px 14px;border-radius:8px;font:14px system-ui,sans-serif;text-align:center;pointer-events:none;white-space:nowrap}
#specbar b{font:17px 'RSQuill8',serif;font-weight:normal}#specbar small{display:block;color:#bbb;font-size:11px;margin-top:2px}`;document.head.appendChild(st)}

/* ---------- following an animal ---------- */
function specStart(m){if(!m||!m.alive)return;if(!SPEC.back){SPEC.back={x:P.x,y:P.y,z:P.z,yaw:P.yaw,pitch:P.pitch,fly:P.fly,invis:P.invis,view:SET.view};SPEC.d=7;P.pitch=-.25}
 SPEC.m=m;P.invis=true;for(const q of MOBS)if(q.alive&&q.tgt===P){q.tgt=0;q.fleeT=0}SET.view=1;
 let b=document.getElementById('specbar');if(!b){b=document.createElement('div');b.id='specbar';document.body.appendChild(b)}b.style.display='block';specBar();setTimeout(()=>{try{relock()}catch(e){}},30)}
function specStop(){if(!SPEC.back)return;const B=SPEC.back;SPEC.back=null;SPEC.m=null;P.x=B.x;P.y=B.y;P.z=B.z;P.yaw=B.yaw;P.pitch=B.pitch;P.fly=B.fly;P.invis=B.invis;SET.view=B.view;P.vx=P.vy=P.vz=0;P.vis=undefined;
 const b=document.getElementById('specbar');if(b)b.style.display='none';msg('You stop watching.','#333')}
function specNext(dir){const m=SPEC.m;if(!m)return;const n=specName(m);const L=specList().filter(q=>specName(q)===n).sort((a,b)=>Math.hypot(a.x-SPEC.back.x,a.z-SPEC.back.z)-Math.hypot(b.x-SPEC.back.x,b.z-SPEC.back.z));if(L.length<2)return msg(`That's the only ${n.toLowerCase()} nearby.`,'#a40');const i=L.indexOf(m);SPEC.m=L[(i+dir+L.length)%L.length];specBar()}
function specBar(){const b=document.getElementById('specbar');const m=SPEC.m;if(!b||!m)return;const extra=m.mama?' (mother)':m.cub?' (cub)':'';
 const sk=m.cub?(m.grow||.5):(m.szK||m.grow||1),ln=typeof trophyLen==='function'?trophyLen(m.k,sk):null;b.innerHTML=`<b>${esc(specName(m))}${extra}</b> · ${sk.toFixed(2)}×${ln?' ('+ln.toFixed(2)+' m)':''}${m.d&&m.d.lvl?` · level ${m.d.lvl}`:''} · ${esc(specDoing(m))} · ${Math.round(Math.hypot(m.x-SPEC.back.x,m.z-SPEC.back.z))} m from you${m.thirst!=null?` <small style="display:inline;margin:0 0 0 6px">💧 ${Math.round(m.thirst)}%  🍖 ${Math.round(m.hunger)}%</small>`:''}<small>Mouse to circle · scroll to zoom · ← → next ${esc(specName(m).toLowerCase())} · /animals to pick another · W or Esc to stop</small>`}
setInterval(()=>{if(SPEC.m)specBar()},300);
{const _ph=physics;window.physics=physics=function(dt){if(!SPEC.back)return _ph(dt);let m=SPEC.m;
  if(!m||!m.alive||!MOBS.includes(m)){const n=m?specName(m):null;const L=specList().filter(q=>specName(q)===n);if(L.length){const s=SPEC.m;SPEC.m=m=L.sort((a,b)=>Math.hypot(a.x-s.x,a.z-s.z)-Math.hypot(b.x-s.x,b.z-s.z))[0];msg(`The ${n.toLowerCase()} is gone. Watching another one.`,'#a40')}else{specStop();msg(`The ${n?n.toLowerCase():'animal'} is gone.`,'#a40');return}}
  const sz=Math.max(.6,mobSize(m)),ty=(m.y||0)+mobH(m)*.6,d=SPEC.d*Math.max(.7,sz*.8);const f=fwd();let cx=m.x-f.x*d,cy=ty-f.y*d,cz=m.z-f.z*d;
  let gh=-1e9;try{const c=col(Math.floor(cx),Math.floor(cz));gh=Math.max(c.h,c.h<SEA?SEA:c.h)+1.4}catch(e){}if(cy<gh)cy=gh;
  const eh=P.eyeH||1.62;P.x=cx;P.z=cz;P.y=cy-eh;P.vis=P.y;P.vx=P.vy=P.vz=0;P.fly=1;P.ground=0;P.speed=0}}
{const _dh=drawHand;window.drawHand=drawHand=function(){if(SPEC.back)return;return _dh.apply(this,arguments)}}
{const _uh=updHover;window.updHover=updHover=function(){if(SPEC.back){const h=$('#hover'),a=$('#act');if(h)h.innerHTML='';if(a)a.innerHTML='';return}return _uh.apply(this,arguments)}}
{const _pr=primary;window.primary=primary=function(){if(SPEC.back)return;return _pr.apply(this,arguments)}}
{const _hp=hurtP;window.hurtP=hurtP=function(){if(SPEC.back)return;return _hp.apply(this,arguments)}}
addEventListener('keydown',e=>{if(!SPEC.back)return;const tg=e.target;if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'))return;const k=e.key;
 if(k==='ArrowLeft'||k==='['){e.preventDefault();e.stopImmediatePropagation();specNext(-1);return}if(k==='ArrowRight'||k===']'){e.preventDefault();e.stopImmediatePropagation();specNext(1);return}
 if(/^[wasdWASD ]$/.test(k)||k==='Escape'){if(k!=='Escape'){e.preventDefault();e.stopImmediatePropagation()}specStop();for(const q in KEYS)KEYS[q]=false}},true);
addEventListener('wheel',e=>{if(!SPEC.back||MOD)return;e.stopImmediatePropagation();SPEC.d=Math.max(2.5,Math.min(40,SPEC.d*(e.deltaY>0?1.12:1/1.12)))},{capture:true,passive:true});
{const _rc=runCommand;window.runCommand=runCommand=function(t){const c=String(t).trim().toLowerCase();if(c==='/animals'||c==='/animal'||c==='/spectate'){setTimeout(animalsMenu,30);return}return _rc(t)}}

/* ---------- H: developer markers ---------- */
const DEVM={on:false,cv:null,x:null,cache:new WeakMap()};
const DEVS=[['travelling','#9fd8ff'],['wandering','#c8f0a0'],['resting','#b0b0b0'],['going to drink','#3aa0ff'],['drinking','#3aa0ff'],['eating grass','#e0c060'],['eating berries','#e0304a'],['heading for a berry','#e0304a'],['grazing','#e0c060'],['hunting','#ff9050'],['feeding','#ff9050']];
const DEVK={drink:['#3aa0ff','Drinking spot'],rub:['#c8874a','Rubbing tree'],lick:['#f2f2f2','Mineral lick'],scent:['#c070ff','Scent post'],berry:['#e0304a','Berry bush'],roost:['#ffd23a','Bird roost'],fish:['#30e0d0','Fishing spot'],bridge:['#ff8a30','Bridge'],ford:['#60ff70','Animal crossing'],hot:['#ff4060','Herd hotspot'],mob:['#ffffff','Animal']};
function devY(o,x,z){let y=DEVM.cache.get(o);if(y==null){try{const c=col(Math.floor(x),Math.floor(z));y=Math.max(c.h,SEA)+1}catch(e){y=SEA+1}DEVM.cache.set(o,y)}return y}
function devItems(){const out=[];const add=(o,k,x,z,y,lab)=>out.push({o,k,x,z,y,lab});
 try{for(const s of drinkSpots())add(s,'drink',s.x,s.z)}catch(e){}
 try{for(const p of props())add(p,p.k,p.x,p.z,p.y)}catch(e){}
 try{for(const r of roosts())add(r,'roost',r.x,r.z,r.y,'Bird roost ('+r.t+')')}catch(e){}
 try{for(const s of FSPOTS2)add(s,'fish',s.x,s.z,s.y+.3,s.big?'Whirlpool (big fish)':'Bubbles (fish)')}catch(e){}
 try{for(const C of crossings()){const x=C.bx!=null?(C.ax+C.bx)/2:C.ax,z=C.bz!=null?(C.az+C.bz)/2:C.az;add(C,'bridge',x,z,null,({stone:'Stone bridge',timber:'Timber bridge',plank:'Plank footbridge',rope:'Rope bridge',ford:'Rock crossing'}[C.type]||'Bridge'))}}catch(e){}
 try{if(!CARVE.ready)buildCarve();for(const F of CARVE.flist||[])add(F,'ford',(F.a[0]+F.b[0])/2,(F.a[1]+F.b[1])/2,null,'Animal crossing ('+F.n+' m)')}catch(e){}
 try{for(const h of HOTSPOTS)add(h,'hot',h.x,h.z)}catch(e){}
 return out}
function devToggle(){DEVM.on=!DEVM.on;if(DEVM.on){DEVM.list=null;if(!DEVM.cv){const c=document.createElement('canvas');c.id='devmk';c.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:25';document.body.appendChild(c);DEVM.cv=c;DEVM.x=c.getContext('2d')}DEVM.cv.style.display='block';DEVM.trail=window.__trailX;window.__trailX=true;msg('Developer mode on (H to hide): drinking spots, rubbing trees, mineral licks, scent posts, roosts, fishing spots, bridges, animal crossings, hotspots, game trails and what each animal is doing.','#060')}
 else{if(DEVM.cv)DEVM.cv.style.display='none';window.__trailX=DEVM.trail;msg('Developer markers off.','#333')}}
addEventListener('keydown',e=>{const tg=e.target;if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'))return;if((e.key==='h'||e.key==='H')&&!e.repeat&&!MOD&&!e.ctrlKey&&!e.metaKey){devToggle()}},true);
function devProj(x,y,z,W,H){const V=VP;const w=V[3]*x+V[7]*y+V[11]*z+V[15];if(w<.15)return null;const sx=(V[0]*x+V[4]*y+V[8]*z+V[12])/w,sy=(V[1]*x+V[5]*y+V[9]*z+V[13])/w;if(sx<-1.2||sx>1.2||sy<-1.2||sy>1.2)return null;return[(sx*.5+.5)*W,(.5-sy*.5)*H,w]}
(function devLoop(){requestAnimationFrame(devLoop);if(!DEVM.on||!DEVM.cv||typeof VP==='undefined'||!VP)return;const c=DEVM.cv,dpr=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;if(c.width!==Math.round(W*dpr)){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr)}
 /* hacker view: RuneScape small font, terminal-green on near-black tags, thin wires, faint scanlines */
 const x=DEVM.x;x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);x.imageSmoothingEnabled=false;const now=performance.now();if(!DEVM.list||now-(DEVM.lt||0)>4000){DEVM.list=devItems();DEVM.lt=now}
 const cx=CAM?CAM.x:P.x,cz=CAM?CAM.z:P.z,R=220,LAB=120;x.font="15px 'RSSmall','RS',monospace";x.textAlign='left';x.textBaseline='middle';
 const RECTS=[];const tag=(t,px,py,col_)=>{const w=Math.ceil(x.measureText(t).width),h=14,lx=Math.round(px-w/2);const ly=Math.round(py-h/2);x.lineWidth=3;x.lineJoin='round';x.strokeStyle='rgba(0,0,0,.85)';x.strokeText(t,lx,ly+h/2+.5);x.fillStyle=col_;x.fillText(t,lx,ly+h/2+.5);return{lx,ly,w,h}};
 const mark=(k,X,Y,Z,lab,d)=>{const pr=devProj(X,Y,Z,W,H);if(!pr)return;const[px,py]=pr;const col_=DEVK[k][0];const top=devProj(X,Y+3,Z,W,H);const ay=top?top[1]:py;
   if(top){x.strokeStyle=col_;x.globalAlpha=.45;x.lineWidth=1;x.setLineDash([2,3]);x.beginPath();x.moveTo(px,py);x.lineTo(px,ay);x.stroke();x.setLineDash([]);x.globalAlpha=1}
   const s=Math.max(3,Math.min(6,700/pr[2]));x.strokeStyle=col_;x.lineWidth=1;x.strokeRect(Math.round(px-s)+.5,Math.round(ay-s)+.5,s*2,s*2);x.fillStyle=col_;x.fillRect(Math.round(px)-1,Math.round(ay)-1,2,2);
   if(d<LAB)tag((lab||DEVK[k][1])+' '+Math.round(d)+' m',px,ay-s-9,'#ffffff')};
 /* trails as lines on the ground: main trails green, water branches blue */try{const TR=160,seen=new Set(),gy=(X,Z)=>{/* the ground itself, not treetops */let t;try{t=col(Math.floor(X),Math.floor(Z)).h}catch(e){t=SEA}return Math.max(SEA,t)+.3};const cxx=Math.floor(cx/ATC),czz=Math.floor(cz/ATC),rr=Math.ceil(TR/ATC);x.lineWidth=1.5;
   for(let a=-rr;a<=rr;a++)for(let b2=-rr;b2<=rr;b2++){const G=ATGRID.get((cxx+a)*100003+czz+b2);if(!G)continue;for(const sg of G){if(seen.has(sg))continue;seen.add(sg);const[ax,az,bx,bz,U]=sg;if(U.dead)continue;if(Math.hypot((ax+bx)/2-cx,(az+bz)/2-cz)>TR)continue;
    const L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(L/4));let prev=null;x.strokeStyle=U.branch?'rgba(80,170,255,.8)':'rgba(125,255,154,.75)';x.beginPath();
    for(let i=0;i<=n;i++){const X=ax+(bx-ax)*i/n,Z=az+(bz-az)*i/n;const p=devProj(X,gy(X,Z),Z,W,H);if(p){if(prev)x.lineTo(p[0],p[1]);else x.moveTo(p[0],p[1])}prev=p}x.stroke()}}}catch(e){}
 for(const it of DEVM.list){const d=Math.hypot(it.x-cx,it.z-cz);if(d>R)continue;const y=it.y!=null?it.y:devY(it.o,it.x,it.z);mark(it.k,it.x,y,it.z,it.lab,d)}
 /* carcasses: a dark-red square on each body, with what it is and how big */try{for(const c_ of CARC){const d=Math.hypot(c_.x-cx,c_.z-cz);if(d>R)continue;const pr=devProj(c_.x,(c_.y||0)+.4,c_.z,W,H);if(!pr)continue;const s2=Math.max(3,Math.min(6,700/pr[2]));x.strokeStyle='#ffffff';x.lineWidth=1.5;x.strokeRect(Math.round(pr[0]-s2)+.5,Math.round(pr[1]-s2)+.5,s2*2,s2*2);{const dd=Math.max(2,Math.round(s2*.8));x.fillStyle='#d03838';x.fillRect(Math.round(pr[0]-dd/2),Math.round(pr[1]-dd/2),dd,dd)}
   if(d<LAB){const A_=ANIM[c_.k];const ln=typeof trophyLen==='function'?trophyLen(c_.k,c_.grow||1):null;tag((A_?A_.n:c_.k)+' carcass'+(ln?'  '+ln.toFixed(2)+' m':'')+'  '+Math.round(d)+' m',pr[0],pr[1]-s2-9,'#ffffff')}}}catch(e){}
 for(const m of MOBS){if(!m.alive)continue;const d=Math.hypot(m.x-cx,m.z-cz);if(d>(m.fish?18:120))continue;let h=1.5;try{h=mobH(m)}catch(e){}const pr=devProj(m.x,(m.y||0)+h+.6,m.z,W,H);if(!pr)continue;
  const dg=specDoing(m),sk=m.cub?(m.grow||.5):(m.szK||m.grow||1),ln=typeof trophyLen==='function'?trophyLen(m.k,sk):null;
  const t=specName(m)+(m.mama?' (mother)':m.cub?' (cub)':'')+(ln?'  '+ln.toFixed(2)+' m':'')+(m.d&&m.d.lvl?'  lv '+m.d.lvl:'')+'  ',act=dg,acol=m.tgt?'#ff6a6a':(m.fleeT||0)>now?'#ffd25a':DEVS.find(e=>dg.startsWith(e[0]))?.[1]||'#7dff9a';
  /* white label; a white square on the animal, with a dot inside in the colour of what it's doing */const b=tag(t+act,pr[0],pr[1],'#ffffff');{const pb=devProj(m.x,(m.y||0)+h*.55,m.z,W,H);if(pb){const s2=Math.max(3,Math.min(6,600/pb[2]));x.strokeStyle='#ffffff';x.lineWidth=1.5;x.strokeRect(Math.round(pb[0]-s2)+.5,Math.round(pb[1]-s2)+.5,s2*2,s2*2);const dd=Math.max(2,Math.round(s2*.8));x.fillStyle=acol;x.fillRect(Math.round(pb[0]-dd/2),Math.round(pb[1]-dd/2),dd,dd)}}
  if(m.thirst!=null&&d<60){/* water on top, hunger underneath, same width, centred under the label */const w=Math.min(80,b.w-4),o=b.lx+(b.w-w)/2;[[m.thirst,'#3aa0ff'],[m.hunger,'#e0a040']].forEach(([v,cl],i)=>{const yy=b.ly+b.h+2+i*5;x.fillStyle='rgba(0,0,0,.7)';x.fillRect(o,yy,w,3);x.fillStyle=v<35?'#ff5050':cl;x.fillRect(o,yy,w*v/100,3)})}}
 /* faint scanlines and a corner tag */x.globalAlpha=.035;x.fillStyle='#7dff9a';for(let y=0;y<H;y+=3)x.fillRect(0,y,W,1);x.globalAlpha=1;
 const blink=Math.floor(now/500)%2?'_':' ';x.lineWidth=3;x.strokeStyle='rgba(0,0,0,.85)';x.strokeText('> dev mode [H]'+blink,12,38.5);x.fillStyle='#7dff9a';x.fillText('> dev mode [H]'+blink,12,38.5)})();
