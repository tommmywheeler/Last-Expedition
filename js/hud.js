/* ================= Rangehand HUD (loaded last) =================
   compact NESW bar with X/Z/elevation, brass compass by the minimap, hearts/hunger/water above the hotbar,
   small environment panel, settings button top-left, pause screen with tabs */
(function(){
const css=`
#xp,#skorb,#skp,#xpc,#sbars,#mw .orb,#pouch,#tasks{display:none!important}
#mw{top:8px!important;right:8px!important}
#tlset{position:fixed;left:10px;top:10px;z-index:30;width:30px;height:30px;border-radius:6px;background:rgba(24,19,14,.82);border:1px solid #6a5634;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.5)}
#tlset img{width:18px;height:18px;image-rendering:pixelated;opacity:.85}
#tlset:hover{border-color:#b8964e}
#cmpw{position:fixed;top:12px;z-index:21;width:92px;height:92px;pointer-events:none;filter:drop-shadow(0 3px 5px rgba(0,0,0,.55))}
#cmpw img,#cmpw canvas{position:absolute;inset:0;width:92px;height:92px;image-rendering:pixelated}
#cmpw small{position:absolute;left:-30px;right:-30px;top:94px;text-align:center;font:12px 'RS',sans-serif;color:#e8d8b0;text-shadow:1px 1px 0 #000;white-space:nowrap}
#compass{width:300px!important;height:20px!important;top:8px!important;border-radius:4px!important;background:rgba(20,16,12,.72)!important;border:1px solid #5a4a30!important;box-shadow:none!important;overflow:hidden}
#nesw{position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:20;pointer-events:none;display:flex;align-items:center;gap:8px}
#nesw .bar{position:relative;width:260px;height:20px;border-radius:4px;background:rgba(20,16,12,.74);border:1px solid #5a4a30;overflow:hidden}
#nesw .bar span{position:absolute;top:2px;transform:translateX(-50%);font:12px 'RS',sans-serif;color:#cdbd98;text-shadow:1px 1px 0 #000}
#nesw .bar span.c{color:#f2e4c0;font-family:'RSB','RS',sans-serif}
#nesw .bar i{position:absolute;top:0;bottom:0;left:50%;width:1px;background:#c9a24e;opacity:.8}
#nesw .bar b{position:absolute;top:13px;width:5px;height:5px;margin-left:-2.5px;background:#d04030;transform:rotate(45deg);box-shadow:0 0 0 1px #000}
#nesw .co{font:12px 'RS',sans-serif;color:#d8c8a0;text-shadow:1px 1px 0 #000;background:rgba(20,16,12,.74);border:1px solid #5a4a30;border-radius:4px;padding:2px 7px;white-space:nowrap}
#vit{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(66px * var(--ui));z-index:19;display:flex;align-items:center;gap:14px;pointer-events:none}
#vit .g{display:flex;gap:1px}#vit img{width:17px;height:17px;image-rendering:pixelated}
#vit .h img{width:18px;height:18px}
#vit .low img{animation:vlow 1s steps(2) infinite}@keyframes vlow{50%{transform:translateY(-2px)}}
#wx{left:8px!important;bottom:8px!important;padding:5px 9px!important;min-width:0!important;width:auto!important;transform:none!important;background:rgba(20,16,12,.78)!important;border:1px solid #5a4a30!important;border-radius:5px!important;box-shadow:none!important}
#wx .wx2{font:12px 'RS',sans-serif;color:#d8c8a0;line-height:15px}
#wx .wx2 b{font:15px 'RSB','RS',sans-serif;margin-right:5px}
#wx .wx2 small{display:block;color:#b8a888;font-size:11px}
#hb .hs .k{color:rgba(255,255,255,.5)!important;text-shadow:none!important}#hb .hs .k,#invwin .ws .k{color:rgba(255,255,255,.5)!important}
#hb .hs:nth-child(5){margin-right:9px}
#hb .hs:nth-child(6){margin-left:3px}
#hb .hs:nth-child(-n+5){background-color:rgba(48,38,26,.86)}
#pausew{background:none!important;cursor:default!important}#pausew.withp{background:rgba(10,8,6,.35)!important}#pausew>div{min-width:520px}#pausew .ph{font:20px 'RSQuill',serif;color:#ffd890;margin:4px 0 8px;font-weight:400}
#pausew .ptabs{display:flex;gap:6px;justify-content:center;margin:14px 0 10px}
#pausew .ptabs button{font:14px 'RS',sans-serif;color:#e8dcc0;background:rgba(40,32,22,.9);border:1px solid #6a5634;border-radius:4px;padding:5px 14px;cursor:pointer}
#pausew .ptabs button.on{border-color:#d8b060;color:#ffe8b0}
#pausew .pbody{background:rgba(24,19,14,.92);border:1px solid #5a4a30;border-radius:6px;padding:12px 16px;max-height:56vh;overflow:auto;text-align:left;font:14px 'RS',sans-serif;color:#e8dcc0;cursor:default}
#pausew .pbody table{width:100%;border-collapse:collapse}#pausew .pbody td{padding:3px 6px;border-bottom:1px solid rgba(255,255,255,.06)}
#pausew .pbody td:last-child{text-align:right;color:#ffd890}
#pausew .pbody kbd{font:12px 'RSB','RS',sans-serif;background:#3a2e20;border:1px solid #7a6440;border-radius:3px;padding:0 5px;color:#ffe8b0}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

/* --- settings button top-left --- */
const tl=document.createElement('div');tl.id='tlset';tl.title='Settings (Esc)';tl.innerHTML=`<img src="${iconURL('gear','#e8d8b0')}" alt="">`;document.body.appendChild(tl);
tl.addEventListener('mousedown',e=>{e.stopPropagation();e.preventDefault();setPause(1);pauseTab('settings')});

/* --- brass compass beside the minimap: red needle = north, or the contract region while the compass (slot 1) is held --- */
const cw=document.createElement('div');cw.id='cmpw';cw.innerHTML=`<img src="icons/compass.png" alt=""><canvas width="92" height="92"></canvas><small></small>`;document.body.appendChild(cw);
const ncv=cw.querySelector('canvas'),ng=ncv.getContext('2d'),nlab=cw.querySelector('small');let nAng=0,nVel=0;
function placeCmp(){const m=$('#mini');if(!m)return;const r=m.getBoundingClientRect();cw.style.left=(r.left-22)+'px';cw.style.top=(r.top-14)+'px'}
function holdingCompass(){const s=INV[SEL];return s&&s.id==='compass'}
function drawNeedle(dt){const h=-P.yaw;/* facing angle, radians clockwise from north */let target=0,lab='';const T=holdingCompass()&&typeof compassTarget==='function'?compassTarget():null;
 if(T){const ang=Math.atan2(T.x-P.x,-(T.z-P.z));target=ang-h;const d=Math.hypot(T.x-P.x,T.z-P.z);lab=`${T.n}${d<200?' · close':''}`}else target=-h;
 /* damped swing like a real needle */let diff=((target-nAng)%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI;nVel+=diff*dt*38;nVel*=Math.pow(.02,dt);nAng+=nVel*dt;
 ng.clearRect(0,0,92,92);ng.save();ng.translate(46,46);ng.rotate(nAng);ng.imageSmoothingEnabled=false;
 /* pixel needle: red north half, dark tail, brass pin */const px=(x,y,w,hh,c)=>{ng.fillStyle=c;ng.fillRect(x,y,w,hh)};
 ng.beginPath();ng.moveTo(0,-30);ng.lineTo(4,0);ng.lineTo(-4,0);ng.closePath();ng.fillStyle='#c62a1e';ng.fill();ng.strokeStyle='#3a0a06';ng.lineWidth=1.2;ng.stroke();
 ng.beginPath();ng.moveTo(0,-30);ng.lineTo(1.4,-6);ng.lineTo(-.6,-6);ng.closePath();ng.fillStyle='#ee5a3e';ng.fill();
 ng.beginPath();ng.moveTo(0,22);ng.lineTo(3.4,0);ng.lineTo(-3.4,0);ng.closePath();ng.fillStyle='#3a3630';ng.fill();ng.strokeStyle='#121010';ng.stroke();
 ng.beginPath();ng.arc(0,0,4.2,0,Math.PI*2);ng.fillStyle='#c89a48';ng.fill();ng.strokeStyle='#3a2810';ng.stroke();px(-1,-1,2,2,'#f2d890');ng.restore();
 if(nlab.textContent!==lab)nlab.textContent=lab}

/* --- compact NESW bar with coordinates and elevation --- */
const nw=document.createElement('div');nw.id='nesw';nw.innerHTML=`<div class="bar"></div><div class="co"></div>`;document.body.appendChild(nw);const nbar=nw.querySelector('.bar'),nco=nw.querySelector('.co');
const PTS=[['N',0],['NE',45],['E',90],['SE',135],['S',180],['SW',225],['W',270],['NW',315]];let nSig='';
window.updCompass=function(){const el=$('#compass');if(el)el.style.display='none';const h=((-P.yaw*180/Math.PI)%360+360)%360;let html='';
 for(const[n,a]of PTS){let rel=((a-h+540)%360)-180;if(Math.abs(rel)>118)continue;html+=`<span class="${n.length===1?'c':''}" style="left:${50+rel/2.5}%">${n}</span>`}
 for(let a=15;a<360;a+=15){if(a%45===0)continue;let rel=((a-h+540)%360)-180;if(Math.abs(rel)>118)continue;html+=`<span style="left:${50+rel/2.5}%;opacity:.35">·</span>`}
 const T=typeof compassTarget==='function'?compassTarget():null;if(T){const ang=(Math.atan2(T.x-P.x,-(T.z-P.z))*180/Math.PI+360)%360;const rel=((ang-h+540)%360)-180;if(Math.abs(rel)<118)html+=`<b style="left:${50+rel/2.5}%"></b>`}
 html+='<i></i>';if(html!==nSig){nSig=html;nbar.innerHTML=html}
 const co=`X: ${Math.round(P.x)}   Z: ${Math.round(P.z)}   E: ${Math.round(P.y-SEA)}m`;if(nco.textContent!==co)nco.textContent=co};

/* --- hearts, hunger and water above the hotbar --- */
const HIC={};function heartIcon(st){if(HIC[st])return HIC[st];const c=document.createElement('canvas');c.width=c.height=9;const g=c.getContext('2d');
 const M=['.XX...XX.','XRRX.XRRX','XRWRXRRRX','XRRRRRRRX','XRRRRRRRX','.XRRRRRX.','..XRRRX..','...XRX...','....X....'];
 M.forEach((row,y)=>[...row].forEach((ch,x)=>{if(ch==='.')return;let col=ch==='X'?'#1a0806':ch==='W'?(st==='empty'?'#4a2a26':'#ffb0a0'):'#c8281c';if(ch!=='X'){if(st==='empty')col='#3a1e1a';else if(st==='half'&&x>4)col='#3a1e1a'}g.fillStyle=col;g.fillRect(x,y,1,1)}));return HIC[st]=c.toDataURL()}
const vit=document.createElement('div');vit.id='vit';document.body.appendChild(vit);let vSig='';
const SI=(k,s)=>`icons/status/${s}-${k}.png`;
function updVit(){const mx=lv('hitpoints'),hp=Math.max(0,P.hp),f=P.food??20,w=P.water??20;const hs=Math.round(hp/mx*20),fs=Math.round(f/20*10),ws=Math.round(w/20*10),pct=Math.max(0,Math.min(100,Math.round(hp/mx*100)));const sig=pct+'|'+fs+'|'+ws;if(sig===vSig)return;vSig=sig;
 const row=(n,tot,k)=>{let h='';for(let i=0;i<tot;i++){const v=n-i*2;h+=`<img src="${SI(k,v>=2?'full':v===1?'half':'empty')}" alt="">`}return h};
 vit.innerHTML=`<div class="g f${fs<=3?' low':''}" title="Hunger">${fs<=3?'<img class="warn" src="icons/status/low-hunger-warning.png" alt="">':''}${row(fs,5,'food')}</div><div class="g h hpn${pct<=30?' low':''}" title="Health"><img src="icons/status/full-heart.png" alt=""><span>${pct}/100</span></div><div class="g w${ws<=3?' low':''}" title="Water">${row(ws,5,'water')}${ws<=3?'<img class="warn" src="icons/status/low-water-warning.png" alt="">':''}</div>`}
window.updBars=function(){updVit()};

/* --- small environment panel: temperature, weather, time, biome --- */
let wSig='';window.updWx=function(){const el=$('#wx');if(!el)return;const t=WX.temp,tc=t<COMFORT?'#8ac0f0':t>30?'#f08a50':'#f0e4c8';
 const hr=hourNow(),hh=Math.floor(hr),mm=Math.floor((hr-hh)*60/10)*10;const time=`${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}`;
 const c=col(Math.floor(P.x),Math.floor(P.z));const bio=WX.town?'Brackenford':(typeof ZNAME!=='undefined'&&c.main&&ZNAME[c.zone])||BIONAME[c.b]||'';
 const sky=skyWords(),lvl=WX.L10?` (${WX.L10})`:(WX.cond==='storm'||WX.cond==='blizzard')&&WX.lv?` (level ${WX.lv})`:'';
 const sig=[Math.round(t),sky,lvl,time,bio].join('|');if(sig===wSig)return;wSig=sig;
 const ti=t<COMFORT?'cold':t>26?'hot':'mild';const sev=(WX.cond==='storm'||WX.cond==='blizzard')&&(WX.lv||0)>=3;
 el.innerHTML=`<div class="wx3"><div><img src="icons/status/${ti}-temperature.png" alt=""><b style="color:${tc}">${fmtT(t)}</b></div><div><img src="icons/weather/${wxIcon()}.png" alt=""><span>${sky}${lvl}</span>${sev?'<img class="sv" src="icons/status/severe-weather-warning.png" alt="" title="Severe weather">':''}</div><div><img src="icons/status/clock.png" alt=""><span>${time}</span></div><div><img src="icons/biome/${biomeIcon(c)}.png" alt=""><span>${bio}</span></div></div>`};
function wxIcon(){const c=WX.cond,lv=WX.lv||0,s=WX.sev||0,z=zoneOf(Math.floor(P.x),Math.floor(P.z)).id;
 if(c==='storm')return z>=6?'torrential-rain':lv>=3?'thunderstorm':'rainstorm';if(c==='blizzard')return lv>=3?'blizzard':'snowstorm';if(c==='snow')return s>.6?'heavy-snow':'light-snow';
 if(c==='rain')return z>=7&&s>.6?'torrential-rain':s<.45?'drizzle':'rain';if(c==='fog')return 'fog';if((WX.wind||0)>34)return 'strong-wind';if((WX.wind||0)>20)return 'light-wind';
 if(c==='cloudy')return (WX.cov||0)>.6?'overcast':'partly-cloudy';return 'clear-sun'}
window.biomeIcon=biomeIcon;function biomeIcon(c){const z=c.Z||4,b=c.b;if(b===BIO.JU)return 'rainforest';if(b===BIO.SW||b===BIO.RV)return 'wetlands';if(b===BIO.OC||b===BIO.BE)return z>=6?'tropical-island':z<=2?'arctic-coast':'plains';
 if(b===BIO.SN)return 'arctic-coast';if(b===BIO.TG)return 'boreal-forest';if(b===BIO.MO)return z>=5?'southern-highlands':'northern-mountains';if(b===BIO.HI)return z>=5?'southern-highlands':'northern-mountains';
 if(b===BIO.FO||b===BIO.AU)return z<=2?'boreal-forest':'temperate-forest';if(b===BIO.SV)return 'southern-highlands';return 'plains'}

/* --- pause screen with tabs (Esc) --- */
let PT='resume';
/* Esc just freezes the game: no overlay, no dimming, the HUD stays as it is (good for screenshots). The gear opens Settings, with the controls listed underneath. */
window.pauseTab=function(t){PT=t;const el=$('#pausew');if(!el)return;const box=el.firstElementChild;
 if(t!=='settings'){box.innerHTML='';el.classList.remove('withp');return}el.classList.add('withp');
 const ctl=`<table>${[['Move','W A S D'],['Sprint','double-tap W'],['Crouch','Shift'],['Jump','Space'],['Interact / use','R or left-click'],['Other actions','G, T, Y (shown in the prompt)'],['Zoom (spyglass)','Hold F'],['Observer mode (animals ignore you)','L'],['Show animals around you','K'],['Inventory','E'],['Hotbar','1 – 0, mouse wheel'],['World map','M or N'],['Teleport map (click to go)','B'],['Music on/off','Shift+M'],['Pause','Esc'],['Commands','/']].map(([a,k])=>`<tr><td>${a}</td><td><kbd>${k}</kbd></td></tr>`).join('')}</table>`;
 box.innerHTML=`<div class="pbody"><div id="optp"></div><h3 class="ph">Controls</h3>${ctl}</div>`;
 box.querySelector('.pbody').addEventListener('mousedown',e=>e.stopPropagation());if(typeof renderOpts==='function')renderOpts()};
const _sp=setPause;window.setPause=function(v){_sp(v);if(v)pauseTab(PT==='settings'?'settings':'resume')};
/* settings modal now lives in the pause screen */
const _st=setTab;window.setTab=function(t,c){if(t==='opts'){setPause(1);pauseTab('settings');return}return _st(t,c)};

/* --- view distance: one-time bump for older saves --- */
try{if(!localStorage.getItem('rh_rd14')){localStorage.setItem('rh_rd14','1');if(SET.rd<14){SET.rd=14;if(typeof saveSet==='function')saveSet()}}}catch(_){}

/* --- sprint: double-tap W (no stamina); Tab opens the inventory --- */
let lastW=0;addEventListener('keydown',e=>{const tg=e.target;if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'))return;
 if(e.code==='KeyW'&&!e.repeat){const n=performance.now();if(n-lastW<300)P.run=1;lastW=n}
 if(e.key==='Tab'){e.preventDefault();if(!PAUSED&&!P.dead)toggleInv()}},true);
addEventListener('keyup',e=>{if(e.code==='KeyW')P.run=0},true);addEventListener('blur',()=>{P.run=0});
/* --- frame hook --- */
let last=performance.now();(function loop(){const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;try{updVit();invDock();updCoins()}catch(e){}requestAnimationFrame(loop)})();
setInterval(()=>{try{updCompass();updWx()}catch(e){}},120);
})();
/* ================= interaction prompts: every action at once, each with its own key ================= */
(function(){
const css=`#act{top:calc(50% + 28px)!important;font:19px 'RS',sans-serif!important;color:#f0e4c8!important;text-shadow:1px 1px 0 #000!important}
#act .nm{display:block;font:21px 'RSB','RS',sans-serif;color:#ffe8b0;margin-bottom:4px}
#act .ac{display:inline-flex;align-items:center;gap:5px;margin:0 7px;background:rgba(20,16,12,.62);border:1px solid rgba(200,160,90,.35);border-radius:6px;padding:4px 11px 4px 5px}
#act .ac kbd{font:15px 'RSB','RS',sans-serif;color:#1a140c;background:#e8c878;border-radius:3px;padding:0 5px;min-width:9px;text-align:center}
#act small{display:none!important}
#dlg{left:0!important;bottom:auto!important;top:0!important;width:auto!important;max-width:340px;min-width:200px;max-height:none!important;background:rgba(24,19,14,.95)!important;border:1px solid #8a7040!important;border-radius:8px!important;box-shadow:0 6px 20px rgba(0,0,0,.6)!important;color:#f0e4c8!important;padding:9px 12px!important;text-align:left!important;z-index:25!important;zoom:1!important;pointer-events:auto}
#dlg::after{content:'';position:absolute;left:var(--tail,50%);bottom:-8px;margin-left:-8px;border:8px solid transparent;border-bottom:0;border-top-color:#8a7040}
#dlg h4{color:#e8c878!important;font:13px 'RSB','RS',sans-serif!important;margin:0 0 4px!important}
#dlg p{font:14px/19px 'RS',sans-serif!important;color:#f0e4c8!important;max-width:none!important;margin:0!important}
#dlg .cont{display:block!important;margin-top:7px!important;padding:0!important;color:#b8a070!important;font:12px 'RS',sans-serif!important;background:none!important}
#dlg .cont::before{content:'R';font:11px 'RSB','RS',sans-serif;color:#1a140c;background:#e8c878;border-radius:3px;padding:0 5px;margin-right:6px}
#dlg .op{display:block!important;margin:5px 0 0!important;padding:4px 8px!important;border-radius:5px;color:#f0e4c8!important;background:rgba(200,160,90,.1)!important;width:auto!important;font:13px 'RS',sans-serif}
#dlg .op:hover,#dlg .op.vh{background:rgba(200,160,90,.28)!important;color:#fff!important}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const KEYS=['R','G','T','Y'];
window.updHover=function(){const ac=$('#act');if(!ac)return;if(CTX||MOD||INVOPEN||PAUSED||DLG){ac.innerHTML='';return}const o=TGT?opts(TGT):[];
 if((!TGT||!o.length)&&P.look&&P.pitch<-.5){ac.innerHTML=`<span class="nm">Lookout</span><span class="ac"><kbd>R</kbd>Go down</span>`;return}
 if(!TGT||!o.length){const ha=inCombat()?null:heldAct();ac.innerHTML=ha?`<span class="ac"><kbd>R</kbd>${esc(ha.a)} ${esc(ha.t||'')}</span>`:'';return}
 const nm=o[0].t||'';ac.innerHTML=`<span class="nm">${esc(nm)}</span>`+o.slice(0,4).map((q,i)=>`<span class="ac"><kbd>${KEYS[i]}</kbd>${esc(q.a)}</span>`).join('')};
/* E = first action (also left-click), R = second, F = third, G = fourth */
window.keyAction=function(i){if(DLG){if(i===0&&!DLG.opts){dlgNext();return true}return false}if(P.look&&i===0&&P.pitch<-.5&&(!TGT||!opts(TGT).length||TGT.type==='block')){climbDown();return true}if(!TGT)return false;const o=opts(TGT);if(!o[i])return false;o[i].fn();return true};
/* R = main action (or use what's in your hand), F / G / T = the others; E is only the inventory */
window.rKeyAction=function(e){if(e.repeat)return !!(TGT&&opts(TGT)[0]);if(keyAction(0))return true;if(!DLG&&!MOD&&!inCombat()){const ha=heldAct();if(ha){ha.fn();return true}}return false};
addEventListener('keydown',e=>{const tg=e.target;if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'))return;if(e.key==='e'||e.key==='E'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&!PAUSED&&!MOD&&!DLG)toggleInv()}},true);
addEventListener('keydown',e=>{const tg=e.target;if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'))return;if(PAUSED||INVOPEN||MOD||CTX||e.repeat)return;
 const k=e.key.toLowerCase();if(k==='g'&&keyAction(1)){e.preventDefault();e.stopImmediatePropagation()}else if(k==='t'&&keyAction(2)){e.preventDefault();e.stopImmediatePropagation()}else if(k==='y'&&keyAction(3)){e.preventDefault();e.stopImmediatePropagation()}},true);
/* NPC speech appears above the speaker's head */
const dl=$('#dlg');function placeDlg(){if(!DLG||dl.style.display==='none')return;let best=null,bd=1e9;for(const n of NPCS){if(!n.d||n.d.n!==DLG.who)continue;const d=Math.hypot(n.x-P.x,n.z-P.z);if(d<bd){bd=d;best=n}}
 const r=dl.getBoundingClientRect();let x=innerWidth/2,y=innerHeight*.62,tail='50%';
 if(best&&bd<14){const p=proj(best.x,(best.ry??best.y)+2.25,best.z);if(p){const s=SET.ui||1;x=p[0]*s;y=p[1]*s}}
 const L=Math.max(8,Math.min(innerWidth-r.width-8,x-r.width/2)),T=Math.max(8,y-r.height-14);tail=Math.max(14,Math.min(r.width-14,x-L))+'px';
 dl.style.transform=`translate(${L}px,${T}px)`;dl.style.setProperty('--tail',tail)}
(function lp(){try{placeDlg()}catch(e){}requestAnimationFrame(lp)})();
})();
/* ================= skin: antique-gold frames, matching the reference ================= */
(function(){const G='#b8964e',GD='#6a5634',BG='rgba(24,19,13,.86)';
const css=`
#nesw{flex-direction:column;gap:3px;top:10px}
#nesw .bar{width:356px;height:26px;background:${BG};border:1px solid ${G};border-radius:3px;box-shadow:0 0 0 1px #000,inset 0 0 0 1px rgba(0,0,0,.6),0 3px 8px rgba(0,0,0,.45);overflow:visible}
#nesw .bar span{top:5px;font:13px 'RSB','RS',sans-serif;color:#e0cfa4;letter-spacing:.04em}
#nesw .bar span.c{color:#fff2cc}
#nesw .bar i{display:none}
#nesw::before{content:'';position:absolute;left:50%;top:-4px;margin-left:-5px;border:5px solid transparent;border-top:7px solid #e8c070;filter:drop-shadow(0 1px 0 #000);z-index:2}#nesw{position:fixed}
#nesw .bar{overflow:hidden}#nesw{overflow:visible}
#nesw .co{background:none;border:0;padding:0;font:14px 'RS',sans-serif;color:#efe2c4;text-shadow:1px 1px 0 #000,0 0 4px #000;white-space:pre;word-spacing:3px}
#mini{width:150px!important;height:150px!important;border:3px solid #1a140c!important;box-shadow:0 0 0 2px ${G},0 0 0 3px #000,0 4px 10px rgba(0,0,0,.55),inset 0 0 14px rgba(0,0,0,.7)!important}
#cmpw{width:62px;height:62px;z-index:22}#cmpw img,#cmpw canvas{width:62px;height:62px}#cmpw small{top:150px;left:-10px;right:-110px;text-align:center}
#tlset{background:${BG};border:1px solid ${G};box-shadow:0 0 0 1px #000}
#cross{width:22px!important;height:22px!important;margin:-11px 0 0 -11px!important;background:url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20width%3D%2722%27%20height%3D%2722%27%3E%3Cg%20stroke-linecap%3D%27square%27%3E%3Cpath%20d%3D%27M11%202v6M11%2014v6M2%2011h6M14%2011h6%27%20stroke%3D%27black%27%20stroke-opacity%3D%27.55%27%20stroke-width%3D%273.4%27/%3E%3Cpath%20d%3D%27M11%202v6M11%2014v6M2%2011h6M14%2011h6%27%20stroke%3D%27white%27%20stroke-width%3D%271.6%27/%3E%3C/g%3E%3C/svg%3E") no-repeat center!important;opacity:1!important}
#cross *,#cross::before,#cross::after{display:none!important}
#wx{left:12px!important;bottom:12px!important;padding:7px 12px 6px 9px!important;background:${BG}!important;border:1px solid ${G}!important;border-radius:4px!important;box-shadow:0 0 0 1px #000,0 3px 8px rgba(0,0,0,.45)!important}
#wx .wx3>div{display:flex;align-items:center;gap:7px;font:14px 'RS',sans-serif;color:#efe2c4;line-height:24px;white-space:nowrap}
#wx .wx3 img{width:22px;height:22px;image-rendering:pixelated}#wx .wx3 b{font:15px 'RSB','RS',sans-serif}#wx .wx3 img.sv{width:18px;height:18px;margin-left:2px}
#wx .wx3 small{display:block;font:11px 'RS',sans-serif;color:#b8a680;margin-top:1px}
#vit{bottom:calc(84px * var(--ui));gap:22px}
#vit img{width:22px!important;height:22px!important;image-rendering:pixelated;margin:0 -1px}
#vit .h img{width:22px!important;height:22px!important}
#vit img.warn{width:20px!important;height:20px!important;margin:0 3px}
#hotbar{background:${BG}!important;border:1px solid ${G}!important;border-radius:4px!important;box-shadow:0 0 0 1px #000,0 4px 10px rgba(0,0,0,.5)!important;padding:4px!important}
#hb{gap:3px!important}
#hb .hs{width:54px!important;height:54px!important;background:rgba(40,32,22,.88)!important;border:1px solid ${GD}!important;border-radius:3px!important;box-shadow:inset 0 0 6px rgba(0,0,0,.6)!important}
#hb .hs:nth-child(-n+5){background:rgba(46,37,25,.9)!important}
#hb .hs.on{border-color:#e8c070!important;box-shadow:0 0 0 1px #e8c070,inset 0 0 8px rgba(232,192,112,.25)!important}
#hb .hs img{width:42px!important;height:42px!important;image-rendering:pixelated}
#hb .hs .k{position:absolute;left:4px;top:2px;font:12px 'RS',sans-serif!important;color:rgba(255,255,255,.55)!important}
#hb .hs:nth-child(5){margin-right:12px!important;position:relative}
#hb .hs:nth-child(5)::after{content:'';position:absolute;right:-8px;top:4px;bottom:4px;width:2px;background:linear-gradient(${G},${GD});border-radius:1px}
#invwin .iw{background:rgba(26,20,13,.95)!important;border:1px solid ${G}!important;border-radius:4px!important;box-shadow:0 0 0 1px #000,0 0 0 4px rgba(26,20,13,.9),0 0 0 5px ${GD},0 12px 40px rgba(0,0,0,.7)!important;padding:4px 18px 16px!important}
#invwin header{justify-content:center;position:relative;border-bottom:1px solid rgba(184,150,78,.45)!important;padding:10px 0 12px!important;margin-bottom:6px}
#invwin header .tt{font:30px 'Quill',serif;letter-spacing:.12em;color:#f0dfb4;text-transform:uppercase;text-shadow:0 2px 0 #000}
#invwin header .coins{position:absolute;left:0;top:16px;margin:0}#invwin header button{position:absolute;right:-6px;top:10px}
#invwin .iwb2{grid-template-columns:auto auto;grid-template-areas:'bag eq' 'bag lg' 'hb hb';gap:10px 28px;padding:6px 0 0}
#invwin h4{font:17px 'Quill',serif;text-transform:none;letter-spacing:0;color:#efe2c4;margin:0 0 8px}
#invwin .bag{grid-template-columns:repeat(5,52px);gap:7px}
#invwin .ws,#invwin .eqs,#invwin .st{width:52px!important;height:52px!important;background:rgba(34,27,18,.9)!important;border:1px solid ${GD}!important;border-radius:3px!important;box-shadow:inset 0 0 6px rgba(0,0,0,.6)}
#invwin .ws img,#invwin .eqs img,#invwin .st img{width:42px;height:42px}
#invwin .fx{background:rgba(42,34,22,.92)!important}#invwin .fx::after{display:none}
#invwin .ws .k{position:absolute;left:4px;top:2px;font:12px 'RS',sans-serif;color:rgba(255,255,255,.55)}
#invwin .eqrow{grid-template-columns:repeat(4,52px);gap:12px}
#invwin .eqc{display:flex;flex-direction:column;align-items:center;gap:4px}#invwin .eqc i{font:13px 'Quill',serif;font-style:normal;color:#d8c8a0}
#invwin [style*="grid-area:eq"]{border-left:1px solid rgba(184,150,78,.35);padding-left:24px;padding-bottom:12px;border-bottom:1px solid rgba(184,150,78,.35)}
#invwin .lgq{display:flex;gap:20px;border-left:1px solid rgba(184,150,78,.35);padding-left:24px}
#invwin .lgq .qv{border-left:1px solid rgba(184,150,78,.35);padding-left:20px}
#invwin .logs{grid-template-columns:repeat(3,52px);gap:6px}
#invwin .qs b{position:absolute;right:3px;bottom:1px;font:11px 'RSB','RS',sans-serif;color:#fff;text-shadow:1px 1px 0 #000}
#invwin .stats{margin-top:8px;font:12px 'RS',sans-serif;color:#b8a680}
#invwin .hbr{grid-template-columns:repeat(5,52px) 12px repeat(5,52px);gap:6px;border-top:1px solid rgba(184,150,78,.35);padding-top:14px;margin-top:4px}
#invwin .hbr>div:not(.ws){background:linear-gradient(${G},${GD});width:2px;margin:6px auto}
#invwin .ws.sel{box-shadow:0 0 0 1px #e8c070!important;border-color:#e8c070!important}
`;const st=document.createElement('style');st.textContent=css;document.head.appendChild(st)})();

/* ===== no separate compass: the NESW bar is the compass (yellow marker = destination) · coins by the minimap · inventory docks on the hotbar ===== */
(function(){const css=`
#cmpw{display:none!important}
#nesw .bar b{background:#f4d24a!important;width:7px!important;height:7px!important;margin-left:-3.5px!important;top:auto!important;bottom:3px;box-shadow:0 0 0 1px #000,0 0 6px rgba(244,210,74,.8)!important}
#nesw,#nesw .bar span,#nesw .co,#wx .wx3>div,#wx .wx3 b,#wx .wx3 small,#act,#act .nm,#dlg h4,#dlg p,#dlg .op,#dlg .cont,#ctx,#ctx .o,#ctx .hd,#pausew .ptabs button,#pausew .pbody,#invwin h4,#invwin .eqc i,#invwin .stats,#invwin header .tt,#coinbox,#feed div{font-family:'RSQuill',serif!important;font-weight:400!important}
#nesw .bar span{font-size:15px!important;top:3px!important}#nesw .co{font-size:15px!important}
#wx .wx3>div{font-size:16px!important}#wx .wx3 b{font-size:17px!important}#wx .wx3 small{font-size:13px!important}
#invwin header .tt{font-size:30px!important;letter-spacing:.06em!important;text-transform:none!important}
#invwin h4{font-size:18px!important}#invwin .eqc i{font-size:15px!important}
#coinbox{position:fixed;z-index:21;display:flex;align-items:center;gap:6px;padding:3px 10px 3px 6px;background:rgba(24,19,13,.86);border:1px solid #b8964e;border-radius:4px;box-shadow:0 0 0 1px #000;color:#ffe2a0;font-size:16px;pointer-events:none}
#coinbox img{width:26px;height:26px;image-rendering:auto}
#invwin{background:none!important;display:none}#invwin.open{display:block!important}
#invwin .iw{transition:none!important;animation:none!important;position:fixed!important;left:50%!important;top:auto!important;right:auto!important;margin:0!important;transform-origin:bottom center;width:max-content!important;max-width:none!important;height:auto!important;max-height:none!important}
body.invopen #hotbar{visibility:hidden}
`;const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const cb=document.createElement('div');cb.id='coinbox';cb.innerHTML='<img alt=""><span></span>';document.body.appendChild(cb);let cS='';
window.updCoins=function(){const m=$('#mini');if(!m)return;const r=m.getBoundingClientRect();cb.style.right=(innerWidth-r.right+2)+'px';cb.style.top=(r.bottom+10)+'px';const v=P.coins||0;if(cS!==v){cS=v;cb.querySelector('img').src='icons/loot/coin-pouch.png';cb.querySelector('span').textContent=fmt(v)}};
let hbR=null;window.invDock=function(){const hb=$('#hotbar'),vit=$('#vit'),iw=$('#invwin .iw');if(!hb||!iw)return;
 if(!INVOPEN){vit.style.bottom='';return}
 /* the pack grows out of the hotbar: its own hotbar row lands exactly on the real one */
 const row=$('#iwhb2'),hbs=$('#hb');if(!row||!hbs)return;{const W=Math.round(hb.getBoundingClientRect().width);if(W&&iw.style.width!==W+'px')iw.style.setProperty('width',W+'px','important')}const R0=hbs.getBoundingClientRect(),R1=row.getBoundingClientRect();if(!R0.width)return;
 const ml=parseFloat(iw.style.marginLeft)||0,bt=parseFloat(iw.style.bottom)||0;const dx=(R0.left+R0.width/2)-(R1.left+R1.width/2),dy=R1.bottom-R0.bottom;
 if(iw.style.transform!=='translateX(-50%)')iw.style.transform='translateX(-50%)';if(Math.abs(dy)>.5)iw.style.bottom=(bt+dy)+'px';
 const r=iw.getBoundingClientRect();vit.style.bottom=(innerHeight-r.top+8)+'px'}})();

/* Quill 8 for coordinates and the bottom-left panel; no chatter for routine actions */
(function(){const st=document.createElement('style');st.textContent=`@font-face{font-family:'RSQuill8';src:url('fonts/RuneScape-Quill-8.otf') format('opentype');font-display:block}
#nesw .co,#wx .wx3>div,#wx .wx3 b,#wx .wx3 span,#coinbox{font-family:'RSQuill8',serif!important;font-size:16px!important}#wx .wx3 b{font-size:17px!important}`;document.head.appendChild(st);
 const _cb=MSGCB;MSGCB=(t,c)=>{if(['#c00','#a00','#a40','#800','#060','#0a0'].includes(c))_cb(t,c)/* study notes show only in the small panel */}})();

/* inventory opens like a drawer rising out of the hotbar */
(function(){const st=document.createElement('style');st.textContent=`@keyframes invRise{from{clip-path:inset(100% 0 0 0 round 4px);opacity:.2}to{clip-path:inset(0 0 0 0 round 4px);opacity:1}}
#invwin.open .iw{animation:invRise .26s cubic-bezier(.2,.8,.25,1) both!important}
#vit{transition:bottom .26s cubic-bezier(.2,.8,.25,1)}`;document.head.appendChild(st)})();
/* ===== HUD layout: coordinates top-left, settings top-right beside the minimap, thin compass bar with the biome under it ===== */
(function(){const st=document.createElement('style');st.textContent=`
#nesw .co{display:none!important}
#nesw .bar{width:300px!important;height:20px!important}#nesw .bar span{top:50%!important;transform:translate(-50%,-46%)!important;font-size:13px!important;line-height:1!important}
#nesw .bar b{bottom:2px!important;width:6px!important;height:6px!important;margin-left:-3px!important}
#tlco{position:fixed;left:12px;top:10px;z-index:21;pointer-events:none;font:16px 'RSQuill8','RS',monospace;color:#efe2c4;text-shadow:1px 1px 0 #000,0 0 4px #000;white-space:pre;word-spacing:2px}
#nbio{position:fixed;left:50%;transform:translateX(-50%);top:37px;z-index:20;pointer-events:none;display:flex;align-items:center;gap:7px;font:21px 'RSQuill8','RS',monospace;color:#efe2c4;text-shadow:1px 1px 0 #000,0 0 4px #000;white-space:nowrap}
#nbio img{width:26px;height:26px;image-rendering:pixelated;filter:drop-shadow(1px 1px 0 #000)}
#tlset{left:auto!important;right:6px!important;top:6px!important;z-index:40!important}
#wx .wx3>div:nth-child(4),#wx .wx3>div:nth-child(3){display:none!important}#tlco{line-height:22px}
`;document.head.appendChild(st);
const co=document.createElement('div');co.id='tlco';document.body.appendChild(co);const nb=document.createElement('div');nb.id='nbio';nb.innerHTML='<img alt=""><span></span>';document.body.appendChild(nb);
let lastC='',lastB='';(function tick(){try{const hh=hourNow(),tm=`${String(Math.floor(hh)).padStart(2,'0')}:${String(Math.floor((hh%1)*6)*10).padStart(2,'0')}`;const c=`${tm}|${(Math.max(0,Math.round(P.y-SEA))*10).toLocaleString('en-GB')} m|X ${Math.round(P.x)}  Z ${Math.round(P.z)}`;if(c!==lastC){lastC=c;const[t1,t2,t3]=c.split('|');co.innerHTML=`<span>${t1}</span><span>${t2}</span><span class="cz">${t3}</span>`}
 const cc=col(Math.floor(P.x),Math.floor(P.z));const bn=WX.town?'Brackenford':(typeof ZNAME!=='undefined'&&cc.main&&ZNAME[cc.zone])||BIONAME[cc.b]||'';const ic=window.biomeIcon?window.biomeIcon(cc):'';const k=bn+'|'+ic;if(k!==lastB){lastB=k;nb.querySelector('span').textContent=bn;if(ic)nb.querySelector('img').src=`icons/biome/${ic}.png`}
 }catch(e){}setTimeout(tick,200)})()})();

/* ===== fall damage: only real drops hurt. Counted from the highest point of the fall; landing in water is safe ===== */
{const FD={top:null,lx:0,lz:0};window.__FD=FD;const _ph=physics;window.physics=physics=function(dt){_ph(dt);if(P.dead)return;
 if(Math.hypot(P.x-FD.lx,P.z-FD.lz)>4||P.fly||P.raft||P.inWater||P.sit)FD.top=null;FD.lx=P.x;FD.lz=P.z;
 if(!P.ground){FD.top=FD.top==null?P.y:Math.max(FD.top,P.y);return}
 if(FD.top!=null){const h=FD.top-P.y;FD.top=null;/* only big falls hurt */if(h>14){const mx=lv('hitpoints');const dmg=Math.round(mx*Math.min(1.2,(h-14)*.03));if(dmg>0){hurtP(dmg,`You fell ${Math.round(h*10)} m`);msg(h>26?'You hit the ground hard. Something cracked.':'You land badly and jar your legs.','#a00');if(typeof shake==='function')shake(.4)}}}}}

/* inventory: no slot labels (faint placeholders show what goes where), close button in the corner, a stats section, bigger text; the coin pouch lives in here now */
(function(){const st=document.createElement('style');st.textContent=`
#coinbox{display:none!important}
#invwin header .tt{display:none!important}#invwin header{border-bottom:0!important;padding:0!important;height:0;position:relative}
#invwin header button{position:absolute!important;right:6px;top:6px;margin:0!important;z-index:2;width:28px;height:28px;font-size:17px}
#invwin h4{display:none!important}#invwin .eqc i{display:none!important}
#invwin .iwb2{padding:22px 18px 14px!important}
#invwin img.ph{opacity:.16!important;filter:grayscale(1) brightness(1.6)}
#invwin .st.empty img{opacity:.16!important;filter:grayscale(1) brightness(1.6)!important}
#invwin .lgq{flex-wrap:wrap;row-gap:12px}
#invwin .lgq .stats{flex-basis:100%;margin:0!important;padding-top:12px;border-top:1px solid rgba(184,150,78,.35);font:17px 'RSQuill8','RS',monospace!important;color:#e8dcc0!important;line-height:26px}
#invwin .stats div{display:flex;align-items:center;gap:8px}#invwin .stats span{flex:1}#invwin .stats b{float:none!important;color:#ffd890;font-weight:400}
#invwin .stats .cp img{width:24px;height:24px;margin-left:-2px}
#invwin .hbr{grid-template-columns:repeat(5,54px) 9px repeat(5,54px)!important;gap:3px!important;justify-content:center}
#invwin .hbr .ws{width:54px!important;height:54px!important}#invwin .hbr .ws img{width:42px;height:42px}
#invwin .q,#invwin .st b,#invwin .qs b{font-size:13px!important}
`;document.head.appendChild(st)})();

/* the pack is exactly as wide as the hotbar */
(function(){const st=document.createElement('style');st.textContent=`
#invwin .iw{box-sizing:border-box!important;overflow:hidden}
#invwin .iwb2{padding:24px 4px 4px!important;column-gap:14px!important;grid-template-columns:auto 1fr!important;justify-content:stretch}
#invwin [style*="grid-area:bag"]{padding-left:10px}
#invwin .bag{grid-template-columns:repeat(5,50px)!important;gap:4px!important}
#invwin .bag .ws,#invwin .eqs,#invwin .st{width:50px!important;height:50px!important}
#invwin .eqrow{grid-template-columns:repeat(4,50px)!important;gap:6px!important}
#invwin [style*="grid-area:eq"]{padding-left:14px!important;padding-right:10px}
#invwin .lgq{padding-left:14px!important;padding-right:10px;gap:12px!important}
#invwin .lgq .qv{padding-left:12px!important}
#invwin .logs{grid-template-columns:repeat(3,50px)!important;gap:6px!important}
#invwin .lgq .stats{font-size:16px!important;line-height:24px}
#invwin .hbr{padding:10px 0 0!important;margin:0!important}
`;document.head.appendChild(st)})();
/* inventory slots match the hotbar exactly (54px, 3px gaps); bag on the left, equipment / logs + quiver / stats stacked on the right */
(function(){const st=document.createElement('style');st.textContent=`
#invwin .iwb2{grid-template-columns:auto auto!important;justify-content:space-between!important;column-gap:0!important;row-gap:10px!important;padding:30px 4px 4px!important;grid-template-areas:'bag eq' 'bag lg' 'hb hb'!important}
#invwin [style*="grid-area:bag"]{padding-left:12px!important}
#invwin .bag{grid-template-columns:repeat(5,54px)!important;gap:3px!important}
#invwin .bag .ws,#invwin .eqs,#invwin .st,#invwin .hbr .ws{width:54px!important;height:54px!important}
#invwin .ws img,#invwin .eqs img,#invwin .st img{width:42px!important;height:42px!important}
#invwin [style*="grid-area:eq"]{border-left:1px solid rgba(184,150,78,.35)!important;border-bottom:0!important;padding:0 12px 0 16px!important}
#invwin .eqrow{grid-template-columns:repeat(4,54px)!important;gap:3px!important}
#invwin .lgq{border-left:1px solid rgba(184,150,78,.35)!important;padding:0 12px 0 16px!important;gap:3px!important;column-gap:9px!important}
#invwin .logs{grid-template-columns:repeat(3,54px)!important;gap:3px!important}
#invwin .lgq .qv{border-left:0!important;padding-left:0!important}
#invwin .lgq .stats{border-top:1px solid rgba(184,150,78,.35);padding-top:9px!important;font-size:16px!important;line-height:24px!important}
#invwin .hbr{border-top:1px solid rgba(184,150,78,.35);padding-top:8px!important}
`;document.head.appendChild(st)})();
(function(){const st=document.createElement('style');st.textContent=`#invwin .iw{padding:0!important}#invwin .iwb2{margin:0!important}`;document.head.appendChild(st)})();

/* tracking notes: studying prints, sign or a game trail shows what you can tell, just under the crosshair */
(function(){const st=document.createElement('style');st.textContent=`#study{position:fixed;left:50%;top:calc(50% + 120px);transform:translateX(-50%);z-index:25;pointer-events:none;max-width:440px;background:rgba(24,19,13,.9);border:1px solid #b8964e;border-radius:6px;box-shadow:0 0 0 1px #000,0 6px 18px rgba(0,0,0,.5);padding:9px 14px 10px;color:#efe2c4;font:17px 'RSQuill8','RS',monospace;line-height:22px;text-align:center;opacity:0;transition:opacity .3s}#study b{display:block;font:20px 'RSQuill','RS',serif;color:#ffd890;margin-bottom:3px;font-weight:400}#study.on{opacity:1}`;document.head.appendChild(st);
 const el=document.createElement('div');el.id='study';document.body.appendChild(el);let tm=0;
 window.showStudy=function(title,text){el.innerHTML=`<b>${esc(title)}</b>${esc(text)}`;el.classList.add('on');clearTimeout(tm);tm=setTimeout(()=>el.classList.remove('on'),7000)};
 const _ex=examineClue;window.examineClue=examineClue=function(c){_ex(c);showStudy(c.type==='print'?'Footprints':(CLUEK[c.type]||'Animal sign'),clueText(c))}})();

/* same 3–4px gaps as the hotbar all round; coin pouch is a slot under the logs with the quiver beside it */
(function(){const st=document.createElement('style');st.textContent=`
#invwin .iw{padding:4px!important;background:${'rgba(24,19,13,.96)'}!important;border:1px solid #b8964e!important;border-radius:4px!important;box-shadow:0 0 0 1px #000,0 4px 10px rgba(0,0,0,.5)!important;overflow:visible!important}
#invwin .iwb2{padding:0!important;row-gap:3px!important;column-gap:9px!important;justify-content:start!important}
#invwin [style*="grid-area:bag"]{padding:0!important}
#invwin [style*="grid-area:eq"],#invwin .lgq{padding:0 0 0 9px!important;border-left:1px solid rgba(184,150,78,.45)!important}
#invwin .lgq{display:flex!important;flex-direction:column!important;gap:3px!important}
#invwin .r3{display:flex;gap:3px}#invwin .cps b{position:absolute;right:3px;bottom:1px;font:13px 'RSB','RS',sans-serif;color:#ffe2a0;text-shadow:1px 1px 0 #000}#invwin .cps img{width:40px!important;height:40px!important;image-rendering:auto!important}
#invwin .lgq .stats{border-top:0!important;padding:2px 0 0!important;font-size:15px!important;line-height:20px!important;flex-basis:auto!important}
#invwin .hbr{border-top:1px solid rgba(184,150,78,.45)!important;padding-top:4px!important;margin-top:1px!important}
#invwin header{height:0!important}#invwin header button{position:absolute!important;right:-11px!important;top:-11px!important;width:22px!important;height:22px!important;border-radius:50%!important;background:rgba(24,19,13,.96)!important;border:1px solid #b8964e!important;font-size:12px!important;line-height:18px!important;padding:0!important;color:#efe2c4!important;z-index:5}
`;document.head.appendChild(st)})();

/* the lookout's rail holds you in: you can't walk or fall off the deck (use Climb down) */
{const _ph2=physics;window.physics=physics=function(dt){_ph2(dt);const L=P.look;if(!L||P.dead)return;/* let go if you've teleported, are flying, or are clearly off the deck */if(P.fly||Math.hypot(P.x-L.x,P.z-L.z)>3.5||P.y<L.py-1||P.y>L.py+6){P.look=null;return}const lim=1.2;const dx=P.x-L.x,dz=P.z-L.z;if(Math.abs(dx)>lim)P.x=L.x+Math.sign(dx)*lim;if(Math.abs(dz)>lim)P.z=L.z+Math.sign(dz)*lim;if(P.y<L.py+1){P.y=L.py+1.02;P.vy=Math.max(0,P.vy);P.ground=1}}}

/* warmth sits beside the clothing; a divider under the logs; a small close cross in the panel's top-right corner */
(function(){const st=document.createElement('style');st.textContent=`
#invwin .lgq .stats{display:none!important}
#invwin .eqrow{grid-template-columns:repeat(4,54px) auto!important;align-items:end}
#invwin .eqrow .warm{font:17px 'RSQuill8','RS',monospace;color:#ffd890;padding:0 2px 4px 8px;white-space:nowrap}
#invwin .logs{padding-bottom:6px;margin-bottom:3px;border-bottom:1px solid rgba(184,150,78,.45)}
#invwin header button{position:absolute!important;right:6px!important;top:3px!important;width:auto!important;height:auto!important;border:0!important;border-radius:0!important;background:none!important;font-size:13px!important;line-height:1!important;padding:2px!important;color:#c8b48a!important;box-shadow:none!important}
#invwin header button:hover{color:#fff!important}
`;document.head.appendChild(st)})();

(function(){const st=document.createElement('style');st.textContent=`#tlco{white-space:nowrap!important;font-size:13px!important;line-height:1!important;display:flex;gap:10px;top:12px!important;left:12px!important}#tlco .cz{opacity:.5}`;document.head.appendChild(st)})();

/* the biome name already shows under the compass: no pop-up text on entering a new area */
AREACB=null;{const e=document.getElementById('area');if(e)e.style.display='none'}
/* wild animals come only from the population system now; chunks keep only bosses and farm stock */
{const _pp=procPending;window.procPending=procPending=function(){for(let i=PENDING.length-1;i>=0;i--){const p=PENDING[i];if(p.boss)continue;const k=(typeof OLDMAP!=='undefined'&&typeof OLDMAP[p.k]==='string'&&ANIM[OLDMAP[p.k]])?OLDMAP[p.k]:p.k;if(ANIM[k]&&!ANIM[k].farm)PENDING.splice(i,1)}return _pp()}}
/* ===== inventory: one clean grid that mirrors the hotbar — same slot size, same gaps, the divider in the same place, the same margin all round ===== */
(function(){const G='#b8964e',GD='#6a5634',st=document.createElement('style');st.textContent=`
#invwin .iw{padding:0!important;overflow:visible!important}
#invwin .iw header{position:absolute!important;inset:0 0 auto auto!important;height:auto!important;padding:0!important;border:0!important;background:none!important;z-index:2}
#invwin .iw header .tt{display:none!important}
#invwin .iw header button{position:absolute!important;right:4px!important;top:-1px!important;width:14px!important;height:14px!important;padding:0!important;font-size:11px!important;line-height:14px!important;background:none!important;border:0!important;color:#c8b088!important;cursor:pointer}
#invwin .iwb2{position:relative!important;display:grid!important;grid-template-columns:282px 15px 282px!important;grid-template-rows:auto auto!important;grid-template-areas:'bag dv side' 'hb hb hb'!important;column-gap:0!important;row-gap:0!important;padding:12px!important;margin:0!important;justify-content:center!important}
#invwin .iwb2 h4{display:none!important}
#invwin [style*="grid-area:bag"]{grid-area:bag!important;padding:0!important;margin:0!important;border:0!important}
#invwin .iwb2>.dvl{grid-area:dv;justify-self:center;align-self:stretch!important;width:2px;margin:4px 0;border-radius:1px;background:linear-gradient(${G},${GD})}
#invwin .rside{grid-area:side;display:flex;flex-direction:column;gap:14px}
#invwin .rside>div{border:0!important;padding:0!important;margin:0!important}
#invwin .bag{grid-template-columns:repeat(5,54px)!important;gap:3px!important}
#invwin .eqrow{display:grid!important;grid-template-columns:repeat(5,54px)!important;gap:3px!important;align-items:center}
#invwin .eqrow .warm{justify-self:center;font:18px 'RSQuill8','RS',monospace!important;color:#e8c878!important;margin:0!important;padding:0!important}
#invwin .lgq{display:flex!important;flex-direction:column!important;gap:14px!important;border:0!important;padding:0!important;margin:0!important}
#invwin .logs{display:grid!important;grid-template-columns:repeat(3,54px)!important;gap:3px!important;border:0!important;padding:0!important;margin:0!important}
#invwin .r3{display:grid!important;grid-template-columns:repeat(2,54px)!important;gap:3px!important;border:0!important;padding:0!important;margin:0!important}
#invwin .r3 .qv{width:54px!important;height:54px!important;border:0!important;padding:0!important;margin:0!important}
#invwin .lgq .stats{display:none!important}
#invwin [style*="grid-area:hb"]{grid-area:hb!important;margin-top:12px!important;padding-top:12px!important;border-top:1px solid rgba(184,150,78,.35)!important}
#invwin .hbr{border-top:0!important;padding:0!important;margin:0!important}
`;document.head.appendChild(st);
 /* put equipment and logs/coins in one right-hand column */
 const b=$('#invwin .iwb2');if(b&&!b.querySelector('.rside')){const eq=b.querySelector('[style*="grid-area:eq"]'),lg=b.querySelector('.lgq'),r=document.createElement('div');r.className='rside';b.insertBefore(r,lg);eq.removeAttribute('style');lg.removeAttribute('style');r.appendChild(eq);r.appendChild(lg);const d=document.createElement('div');d.className='dvl';b.appendChild(d)}})();
/* the bottom of the screen fades to a warm brown, so the weather and temperature sit on it with no box of their own */
(function(){const st=document.createElement('style');st.textContent=`
#botfade{position:fixed;left:0;right:0;bottom:0;height:170px;pointer-events:none;z-index:1;background:linear-gradient(to top,rgba(38,26,14,.82) 0%,rgba(38,26,14,.55) 35%,rgba(38,26,14,.2) 70%,rgba(38,26,14,0) 100%)}
#topfade{position:fixed;left:0;right:0;top:0;height:130px;pointer-events:none;z-index:1;background:linear-gradient(to bottom,rgba(38,26,14,.78) 0%,rgba(38,26,14,.45) 40%,rgba(38,26,14,0) 100%)}
#study{white-space:pre-line;top:min(calc(50% + 135px),calc(100% - 250px))!important}
#wx{background:none!important;border:0!important;box-shadow:none!important;left:14px!important;bottom:14px!important;z-index:20!important}
#hotbar,#vit{z-index:20!important}
#wx *,#wx{outline:0!important}#wx *{background:none!important;border:0!important;box-shadow:none!important}#wx::before,#wx::after,#wx *::before,#wx *::after{display:none!important}
#wx .wx3>div,#wx .wx3 small{text-shadow:0 1px 2px rgba(0,0,0,.9),0 0 4px rgba(0,0,0,.6)}
`;document.head.appendChild(st);const d=document.createElement('div');d.id='botfade';const t=document.createElement('div');t.id='topfade';const cv=document.querySelector('canvas');if(cv){cv.after(d);cv.after(t)}else{document.body.prepend(d);document.body.prepend(t)}})();
/* L: observer mode — animals can't see, hear or smell you, so you can watch them go about their business */
(function(){const st=document.createElement('style');st.textContent=`#invisb{position:fixed;left:50%;top:94px;transform:translateX(-50%);z-index:21;pointer-events:none;font:16px 'RSQuill',serif;color:#9fe0ff;text-shadow:0 1px 2px #000,0 0 6px rgba(0,0,0,.7);display:none}`;document.head.appendChild(st);
 const b=document.createElement('div');b.id='invisb';b.textContent='Observing — animals can’t sense you (L)';document.body.appendChild(b);
 addEventListener('keydown',e=>{const tg=e.target;if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'))return;if((e.key==='l'||e.key==='L')&&!e.repeat&&!MOD&&!DLG){P.invis=!P.invis;if(P.invis)for(const m of MOBS)if(m.alive&&ANIM[m.k]){m.tgt=0;m.fleeT=0;m.watch=0;m.spooked=0}dirty()}},true);
 const _em=ecoMove;window.ecoMove=ecoMove=function(m,dt,dp){if(P.invis){if(m.tgt)m.tgt=0;return _em(m,dt,1e6)}return _em(m,dt,dp)};
 const _mf=mobFrame;window.mobFrame=mobFrame=function(m,dt){if(P.invis&&m.alive&&ANIM[m.k]&&m.tgt)m.tgt=0;return _mf(m,dt)};
 if(typeof hurtP==='function'){const _hp=hurtP;window.hurtP=hurtP=function(d,why){if(P.invis&&d>0&&/bear|wolf|jaguar|puma|lynx|wolverine|anaconda|caiman|grizzly|animal|night/i.test(String(why||'')))return;return _hp(d,why)}}})();
/* K: name tags on every animal within 300, seen through trees, with distance */
addEventListener('keydown',e=>{const tg=e.target;if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'))return;if((e.key==='k'||e.key==='K')&&!e.repeat&&!MOD&&!DLG){P.tags=!P.tags;msg(P.tags?'Animal tags on: every animal within 300 m is marked (K to hide).':'Animal tags off.','#060');dirty()}},true);

/* longer view distance: 18 chunks by default (was 14); the slider goes to 32 */
try{if(!localStorage.getItem('rh_rd18')){localStorage.setItem('rh_rd18','1');if(SET.rd<18){SET.rd=18;if(typeof saveSet==='function')saveSet()}}}catch(_){}

/* health as a number: a heart and 72/100 */
(function(){const st=document.createElement('style');st.textContent=`#vit .hpn{display:flex!important;align-items:center;gap:8px;font:30px 'RSQuill8','RS',monospace;margin:0 26px!important;color:#efe2c4;text-shadow:1px 1px 0 #000,0 0 4px #000;padding:0 8px;white-space:nowrap}#vit .hpn img{width:28px;height:28px;image-rendering:pixelated;filter:drop-shadow(1px 1px 0 #000)}#vit .hpn.low span{color:#ff8a7a}`;document.head.appendChild(st)})();

/* study notes: plain text with a shadow, like the other popups — no box */
(function(){const st=document.createElement('style');st.textContent=`#study{background:none!important;border:0!important;box-shadow:none!important;padding:0!important;max-width:520px!important;font:17px 'RSQuill8','RS',monospace!important;line-height:22px!important;color:#efe2c4!important;text-shadow:1px 1px 0 #000,0 0 4px #000,0 0 8px rgba(0,0,0,.6)!important}#study b{font:19px 'RSQuill8','RS',monospace!important;color:#ffd890!important;text-shadow:1px 1px 0 #000,0 0 4px #000!important;margin-bottom:2px}`;document.head.appendChild(st)})();
/* ===================== birds in flight =====================
   Flocks and lone birds live around you. Each follows its own flight path: a chain of perches (tree tops, crags, rocks, water's edges)
   it flies between, landing and resting at each before moving on. Raptors circle high on thermals and drop to a tall tree now and then;
   waders and ducks keep to the water's edge; gulls work the coasts. Walk up on a perched bird and it takes off. */
const BIRDS=[];const BTYPES={
 song:{n:'songbird',c:['#6a4a30','#8a6a40','#4a3a30'],b:'#e0b040',sz:.34,spd:9,flock:[3,7],alt:[2,6],rest:[3,10],hop:[15,45]},
 crow:{n:'raven',c:['#1a1a20','#22222a'],b:'#111',sz:.55,spd:10,flock:[1,3],alt:[4,12],rest:[6,18],hop:[40,110]},
 raptor:{n:'eagle',c:['#4a3020','#5a3a24'],h:'#e8e0d0',b:'#e0b030',sz:1.05,spd:12,flock:[1,1],alt:[30,60],rest:[15,40],hop:[80,200],soar:1},
 parrot:{n:'macaw',c:['#d02020','#2050d0','#20a040'],w:'#e0c020',b:'#eee',sz:.55,spd:10,flock:[2,4],alt:[3,8],rest:[5,14],hop:[25,70]},
 duck:{n:'duck',c:['#6a5a40','#3a5a30'],h:'#2a6a3a',b:'#e0a030',sz:.5,spd:11,flock:[2,5],alt:[2,6],rest:[8,20],hop:[40,120],water:1},
 heron:{n:'heron',c:['#a0a8b0','#8a929a'],h:'#e8e8ea',b:'#e0b040',sz:.55,spd:7,flock:[1,1],alt:[3,8],rest:[15,40],hop:[50,140],water:1,legs:1},
 owl:{n:'owl',c:['#e8e4dc'],h:'#f2f2f0',b:'#2a2826',sz:.6,spd:8,flock:[1,1],alt:[4,10],rest:[20,50],hop:[60,160]},
 gull:{n:'gull',c:['#e8eaec','#d8dce0'],w:'#8a929a',b:'#e0b040',sz:.58,spd:10,flock:[2,5],alt:[4,14],rest:[6,16],hop:[40,120],coast:1}};
const TREETOP={pine:6.9,yew:5.6,oak:4.6,tree:4.2,maple:4.4,willow:3.9,acacia:3.6,jungle:7.6,palm:5.4,magic:4.6,dead:2.9};
function birdTypesHere(x,z){const c=col(Math.round(x),Math.round(z)),zid=zoneOf(x,z).id,T=[['song',5],['crow',2],['raptor',.7]];
 if([BIO.JU].includes(c.b)||zid>=6)T.push(['parrot',4]);if([BIO.SW,BIO.MR].includes(c.b)||DRINK&&drinkNear(x,z,120))T.push(['duck',2.5],['heron',1.2]);if(c.h<SEA+6&&!!(function(){for(let a=0;a<6;a++)if(col(Math.round(x+Math.cos(a)*60),Math.round(z+Math.sin(a)*60)).b===BIO.OC)return 1})())T.push(['gull',4]);return T}
/* somewhere to land near (x,z): a tree top, a rock, or the water's edge */
function perchNear(x,z,R,t){const T=BTYPES[t];if(T.water||T.coast){const d=drinkNear(x+(Math.random()-.5)*R,z+(Math.random()-.5)*R,R);if(d)return{x:d.wx*.4+d.x*.6,y:Math.max(SEA,col(Math.round(d.x),Math.round(d.z)).h)+1.02,z:d.z*.6+d.wz*.4,g:1}}
 const cands=[];const cx=Math.floor(x/CH),cz=Math.floor(z/CH),n=Math.ceil(R/CH);for(let i=0;i<14;i++){const c=CHUNKS.get(ck(cx+Math.round((Math.random()*2-1)*n),cz+Math.round((Math.random()*2-1)*n)));if(!c||!c.objs)continue;for(let k=0;k<3;k++){const o=c.objs[Math.floor(Math.random()*c.objs.length)];if(!o||o.cut)continue;
   if(o.t==='tree'){const top=TREETOP[o.k]||4;if(o.plat)continue;const h=top*(o.sc||1);cands.push({x:o.x+(Math.random()-.5)*.6*(o.sc||1),y:o.y+h*(t==='raptor'?1:.82+Math.random()*.18),z:o.z+(Math.random()-.5)*.6*(o.sc||1),big:o.giant||o.sc>1.6})}
   else if(o.t==='rock')cands.push({x:o.x,y:o.y+.85,z:o.z})}}
 const L=t==='raptor'?cands.filter(c=>c.big||c.y>12):cands;if(L.length)return L[Math.floor(Math.random()*L.length)];
 const gx=x+(Math.random()-.5)*R,gz=z+(Math.random()-.5)*R,c=col(Math.round(gx),Math.round(gz));if(c.h<SEA)return null;return{x:gx,y:c.h+1.02,z:gz,g:1}}
function spawnFlock(){const a=Math.random()*TAU,r=70+Math.random()*120,x=P.x+Math.cos(a)*r,z=P.z+Math.sin(a)*r;const L=birdTypesHere(x,z);let tot=0;for(const e of L)tot+=e[1];let q=Math.random()*tot,t='song';for(const e of L){q-=e[1];if(q<=0){t=e[0];break}}
 const T=BTYPES[t],p=perchNear(x,z,50,t);if(!p)return;const n=T.flock[0]+Math.floor(Math.random()*(T.flock[1]-T.flock[0]+1)),f={t,mem:[],route:[p],ri:0};
 /* a flight path: a chain of perches the flock works along, then back */for(let i=0;i<3+Math.floor(Math.random()*3);i++){const l=f.route[f.route.length-1],h=T.hop[0]+Math.random()*(T.hop[1]-T.hop[0]),aa=Math.random()*TAU,q=perchNear(l.x+Math.cos(aa)*h,l.z+Math.sin(aa)*h,40,t);if(q)f.route.push(q)}
 const cv=T.c[Math.floor(Math.random()*T.c.length)];for(let i=0;i<n;i++)f.mem.push({f,x:p.x+(Math.random()-.5)*2,y:p.y+(T.soar?40:6),z:p.z+(Math.random()-.5)*2,vx:0,vy:0,vz:0,yaw:0,st:'fly',tx:p.x,ty:p.y,tz:p.z,ox:(Math.random()-.5)*(n>1?2.4:0),oz:(Math.random()-.5)*(n>1?2.4:0),rest:0,ph:Math.random()*6,col:t==='parrot'?T.c[i%T.c.length]:cv,sz:T.sz*(.85+Math.random()*.3),circ:Math.random()*TAU});
 BIRDS.push(f)}
function birdTick(dt){if(PAUSED)return;const now=performance.now();let n=0;for(const f of BIRDS)n+=f.mem.length;if(n<22&&Math.random()<dt*.6)spawnFlock();
 for(let fi=BIRDS.length-1;fi>=0;fi--){const f=BIRDS[fi],T=BTYPES[f.t];if(f.mem.every(b=>Math.hypot(b.x-P.x,b.z-P.z)>320)){BIRDS.splice(fi,1);continue}
  const leadP=f.route[f.ri];let allRest=true;
  for(const b of f.mem){const dP=Math.hypot(b.x-P.x,b.y-(P.y+1),b.z-P.z);
   if(b.st==='perch'){/* startled by you (unless you're observing) */if(!P.invis&&dP<(T.sz>.8?16:9)){f.alarm=now}b.rest-=dt;b.ph+=dt*2;if(b.rest>0&&(f.alarm||0)<now-50){continue}
    b.st='fly';const nx=(f.ri+1)%f.route.length;if(b===f.mem[0]||(f.alarm||0)>=now-50){f.ri=nx}}
   allRest=false;const tgt=f.route[f.ri];if(!tgt)continue;
   let tx=tgt.x+b.ox,tz=tgt.z+b.oz,ty=tgt.y;const dh=Math.hypot(tx-b.x,tz-b.z);
   if(T.soar&&b.soarT>0){/* ride a thermal: wide circles, high up */b.soarT-=dt;b.circ+=dt*.35;tx=b.cx+Math.cos(b.circ)*28;tz=b.cz+Math.sin(b.circ)*28;ty=b.cy}
   else if(T.soar&&dh>30&&!b.soarT&&Math.random()<dt*.05){b.soarT=15+Math.random()*25;b.cx=b.x;b.cz=b.z;b.cy=Math.max(b.y,col(Math.round(b.x),Math.round(b.z)).h+T.alt[0]+Math.random()*(T.alt[1]-T.alt[0]))}
   else{/* cruise height above the ground on the way, dropping in to land */const gh=Math.max(SEA,col(Math.round(b.x),Math.round(b.z)).h)+1;const cruise=gh+T.alt[0]+(T.alt[1]-T.alt[0])*.5;ty=dh>12?Math.max(cruise,ty+2):ty;if(b.soarT<=0)b.soarT=0}
   const dx=tx-b.x,dy=ty-b.y,dz=tz-b.z,L=Math.hypot(dx,dy,dz)||1,sp=T.spd*(dh<8?.55:1);
   b.vx+=(dx/L*sp-b.vx)*Math.min(1,dt*2.2);b.vy+=(dy/L*sp*.8-b.vy)*Math.min(1,dt*2.2);b.vz+=(dz/L*sp-b.vz)*Math.min(1,dt*2.2);b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
   const hs=Math.hypot(b.vx,b.vz);if(hs>.3)b.yaw=Math.atan2(-b.vx,-b.vz);b.ph+=dt*(T.soar&&b.soarT>0?3:dh<8?22:15);
   if(!(T.soar&&b.soarT>0)&&Math.hypot(tx-b.x,ty-b.y,tz-b.z)<.5){b.st='perch';b.x=tx;b.y=ty;b.z=tz;b.vx=b.vy=b.vz=0;b.rest=T.rest[0]+Math.random()*(T.rest[1]-T.rest[0])}}}}
function drawBird(b){const T=BTYPES[b.f.t],fly=b.st!=='perch',C=cc(b.col),W=cc(T.w||b.col),H=cc(T.h||b.col),B=cc(T.b),s=b.sz;X.reset();X.t(b.x,b.y,b.z);X.r(1,b.yaw);
 if(fly)X.r(0,Math.max(-.5,Math.min(.5,-(b.vy||0)*.06)));X.s(s,s,s);
 if(T.legs&&!fly){box(-.08,-1.4,-.05,-.02,0,.05,B);box(.02,-1.4,-.05,.08,0,.05,B)}else if(!fly){box(-.12,-.25,-.05,-.04,0,.05,B);box(.04,-.25,-.05,.12,0,.05,B)}
 box(-.32,0,-.55,.32,.48,.6,C);/* body */box(-.24,.34,-1,.24,.78,-.46,H);/* head */box(-.08,.48,-1.35,.08,.62,-.98,B);/* beak */box(-.26,.1,.55,.26,.26,1.15,C);/* tail */
 if(T.legs){X.push();X.t(0,.5,-.6);box(-.1,0,-.5,.1,.5,0,H);X.pop()}
 const fl=fly?Math.sin(b.ph)*(b.f.t==='raptor'&&b.soarT>0?.12:.9):-.15,span=T.sz>.8?1.15:.95;for(const sd of[-1,1]){X.push();X.t(sd*.3,.38,0);X.r(2,sd*(fly?fl:1.35));box(sd>0?0:-span,-.05,-.4,sd>0?span:0,.06,.4,W);X.pop()}}
{let last=performance.now();const de=drawEntities;window.drawEntities=drawEntities=function(t){de(t);const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;try{birdTick(dt)}catch(e){}
  for(const f of BIRDS)for(const b of f.mem){const dx=b.x-CAM.x,dz=b.z-CAM.z;if(dx*dx+dz*dz<150*150)drawBird(b)}}}
/* ======================================================================
   BIRDS, PROPER: real animals (labelled, huntable, with drops) that fly a map-wide network of roosts.
   Roosts are places birds like to rest — a crag, a dead snag, a lone standing stone, a rock at the water's edge,
   a sea stack on the coast — each built into the world. Flight lines join every roost to its neighbours;
   a flock works along those lines from roost to roost, resting at each, and the roost type decides which birds use it.
   ====================================================================== */
/* the old ambient flocks are retired */window.spawnFlock=spawnFlock=function(){};BIRDS.length=0;
/* --- species --- */
const BSTY={songbird:'song',raven:'crow',eagle:'raptor',condor:'raptor',owl:'owl',macaw:'parrot',toucan:'parrot',duck:'duck',heron:'heron',jabiru:'heron',gull:'gull'};
function addBird(k,A,sigId,sigN){ANIM[k]=Object.assign({hab:[],g:[1,1],tm:'flee',sz:'s',base:'chicken'},A,{flyer:1});if(sigId&&!IT[sigId])it(sigId,{n:sigN,ic:'feather',c:A.c1||'#888',v:Math.round(8+A.lv*A.lv*.08),wt:.3,sig:1,st:1,ex:`From a ${A.n.toLowerCase()}. Fletchers and traders buy them.`});
 A=ANIM[k];A.sig=sigId;const[lo,hi]=A.stat;const drops=[['small_meat',1,1,1],['bones',1,1,1],[sigId,1,1,1]];A.drops=drops;MON[k]=Object.assign({},MON[k]||{},{n:A.n,lvl:Math.round((lo+hi)/2),hp:hi,att:1,str:1,def:Math.round(lo*.5),ab:0,sb:0,db:0,spd:5,agg:0,resp:99,drops})}
addBird('songbird',{n:'Song thrush',zr:{2:1,3:1,4:1,5:2,6:2},lv:3,stat:[1,3],c1:'#7a5a38'},'bird_feathers','Small feathers');
addBird('raven',{n:'Raven',zr:{1:2,2:2,3:2,4:2,5:3},lv:9,stat:[3,7],c1:'#1a1a20'},'raven_feathers','Raven feathers');
addBird('duck',{n:'Mallard',zr:{2:2,3:2,4:2,5:3,6:3},lv:7,stat:[2,6],c1:'#3a6a3a'},'duck_feathers','Duck feathers');
addBird('heron',{n:'Grey heron',zr:{3:3,4:3,5:3},lv:14,stat:[4,10],c1:'#9aa2aa'},'heron_plumes','Heron plumes');
addBird('gull',{n:'Herring gull',zr:{1:2,2:2,3:2,4:2,5:2,6:2,7:2},lv:6,stat:[2,5],c1:'#e8eaec'},'gull_feathers','Gull feathers');
for(const k of['eagle','condor','owl','macaw','toucan','jabiru'])if(ANIM[k])ANIM[k].flyer=1;
/* flying birds aren't spawned as walkers any more */{const _sf=speciesFor;window.speciesFor=speciesFor=function(c,zid,x,z){return _sf(c,zid,x,z).filter(e=>!ANIM[e[0]]||!ANIM[e[0]].flyer)}}
for(const m of MOBS)if(m.alive&&ANIM[m.k]&&ANIM[m.k].flyer&&!m.flyer)m.alive=0;
/* --- the roost network --- */
const ROOST={list:null,grid:new Map(),RC:330};
function roostType(x,z){const c=col(x,z);if(c.h<SEA+1)return null;if(typeof inStruct==='function'&&inStruct(x,z))return null;
 for(let a=0;a<8;a++){const q=col(Math.round(x+Math.cos(a*.785)*45),Math.round(z+Math.sin(a*.785)*45));if(q.b===BIO.OC)return'sea'}
 if(drinkNear(x,z,130))return'shore';if(c.h-SEA>62||c.b===BIO.MO||c.b===BIO.HI)return'crag';if([BIO.FO,BIO.TG,BIO.AU,BIO.JU,BIO.SW].includes(c.b))return'snag';return'stone'}
function roosts(){if(ROOST.list)return ROOST.list;if(!ATRAILS.length)return[];ROOST.list=[];const RC=ROOST.RC,L=Math.floor(4800/RC);
 for(let gz=-L;gz<L;gz++)for(let gx=-L;gx<L;gx++){const h=(i)=>h3(gx*13+i,907,gz*7);if(h(0)<.12)continue;let r=null;
  for(let i=0;i<6&&!r;i++){let x=Math.floor(gx*RC+40+h(i+1)*(RC-80)),z=Math.floor(gz*RC+40+h(i+11)*(RC-80));let t=roostType(x,z);if(!t)continue;
   if(t==='shore'){/* along the bank from the animals' drinking place, not on top of it */const d=drinkNear(x,z,130);const nx=d.nx||0,nz=d.nz||0,tx=-nz,tz=nx;let px=Math.round(d.wx*.35+d.x*.65),pz=Math.round(d.wz*.35+d.z*.65);if(nx||nz){for(const side of[1,-1]){let ok=false;for(const r of[14,18,22,11]){const qx=Math.round(d.x+tx*side*r),qz=Math.round(d.z+tz*side*r);const c0=col(qx,qz);if(c0.h<SEA)continue;let wet=false;for(let k=1;k<=4;k++)if(col(Math.round(qx-nx*k),Math.round(qz-nz*k)).h<SEA){wet=true;break}if(!wet)continue;if(drinkNear(qx,qz,9))continue;px=qx;pz=qz;ok=true;break}if(ok)break}}x=px;z=pz}if(t==='sea'){/* out onto the shore edge facing the sea */for(let a=0;a<8;a++){const qx=Math.round(x+Math.cos(a*.785)*45),qz=Math.round(z+Math.sin(a*.785)*45);if(col(qx,qz).b===BIO.OC){for(let f=1;f>.2;f-=.08){const px=Math.round(x+(qx-x)*f),pz=Math.round(z+(qz-z)*f);if(col(px,pz).h>=SEA){x=px;z=pz;break}}break}}}
   r={x:x+.5,z:z+.5,t,y:Math.max(SEA,col(x,z).h)+1,id:ROOST.list.length,nb:[]}}
  if(r){ROOST.list.push(r);ROOST.grid.set(Math.floor(r.x/RC)*100003+Math.floor(r.z/RC),r)}}
 /* flight lines: each roost to its 3 nearest neighbours */for(const r of ROOST.list){const n=ROOST.list.filter(q=>q!==r).map(q=>[q,Math.hypot(q.x-r.x,q.z-r.z)]).filter(e=>e[1]<900).sort((a,b)=>a[1]-b[1]).slice(0,3);for(const[q]of n){if(!r.nb.includes(q))r.nb.push(q);if(!q.nb.includes(r))q.nb.push(r)}}
 return ROOST.list}
function roostsNear(x,z,R){roosts();const out=[],RC=ROOST.RC,n=Math.ceil(R/RC)+1,cx=Math.floor(x/RC),cz=Math.floor(z/RC);for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++){const r=ROOST.grid.get((cx+a)*100003+cz+b);if(r&&Math.hypot(r.x-x,r.z-z)<R)out.push(r)}return out}
/* where a bird sits on a roost */const RTOP={crag:3.3,snag:6.2,stone:2.65,shore:.05,sea:2.4};
/* --- roost objects in the world (one per roost, added when its chunk is generated) --- */
{const _gc=genChunk;window.genChunk=genChunk=function(cx,cz){const c=_gc(cx,cz);try{const L=roosts();if(L.length){const RC=ROOST.RC,x0=cx*CH,z0=cz*CH;const r=ROOST.grid.get(Math.floor((x0+8)/RC)*100003+Math.floor((z0+8)/RC));
   if(r&&r.x>=x0&&r.x<x0+CH&&r.z>=z0&&r.z<z0+CH&&r.t!=='shore'){c.objs=c.objs||[];c.objs.push({t:'roost',k:r.t,x:r.x,y:r.y-1,z:r.z,v:r.id})}}}catch(e){}return c}}
{const _do=drawObj;window.drawObj=drawObj=function(o){if(o.t!=='roost')return _do(o);const rng=mkRng(o.v*977+13);X.reset();X.t(o.x,o.y,o.z);X.r(1,rng()*TAU);const G=[.93,.92,.86];
  if(o.k==='crag'||o.k==='sea'){const S=o.k==='sea'?cc('#6a6a6e'):cc('#7a746a'),S2=lit(S,.85);blob(0,1,0,1.6,1.3,1.4,S,rng()*1e4,.35);blob(.4,2.2,.2,1.1,1.1,1,S2,rng()*1e4,.35);blob(-.2,3,-.1,.7,.6,.65,S,rng()*1e4,.3);/* white streaks where birds sit */blob(-.1,3.35,0,.45,.12,.4,G,rng()*1e4,.2);blob(.5,2.6,.6,.25,.5,.08,G,rng()*1e4,.3);blob(-.6,2.4,-.5,.2,.45,.08,G,rng()*1e4,.3);if(o.k==='sea')blob(.3,.2,.4,1.9,.4,1.7,lit(S,.7),rng()*1e4,.3)}
  else if(o.k==='snag'){/* a tall dead tree, bleached and broken, branches bare for perching */const T=cc('#8a7a66');const Pt=trunk(6,.32,.12,T,rng,6,.08,0,6);for(let i=0;i<5;i++){const q=Pt[3+Math.min(3,i)];const Q=limbPts(q,1+rng()*.7,i*1.3+rng(),1.1+rng()*.4,-.2,3,rng,.2);tube(Q,taper(Q.length,.08,.03),T,4,rng)}blob(0,6.05,0,.28,.1,.28,G,rng()*1e4,.2)}
  else{/* a lone standing stone, lichened, with a worn top */X.s(1.5,1.5,1.5);const S=cc('#8a8478');blob(0,.7,0,.55,.95,.5,S,rng()*1e4,.25);blob(0,1.55,0,.4,.25,.36,lit(S,1.05),rng()*1e4,.2);blob(.15,1.2,.25,.2,.2,.05,cc('#9aa04a'),rng()*1e4,.3);blob(0,1.78,0,.22,.06,.2,G,rng()*1e4,.2)}}}
/* --- flocks --- */
const FLOCKS=[];
const RFIT={crag:['eagle','condor','owl','raven'],snag:['songbird','raven','macaw','toucan','owl'],stone:['songbird','raven'],shore:['duck','heron','jabiru'],sea:['gull']};
function spawnBirdFlock(fk,fr){const L=fr?[fr]:roostsNear(P.x,P.z,300).filter(r=>{const d=Math.hypot(r.x-P.x,r.z-P.z);return d>90});if(!L.length)return;const r=L[Math.floor(Math.random()*L.length)],zid=zoneOf(r.x,r.z).id;
 const ks=fk?[fk]:RFIT[r.t].filter(k=>ANIM[k]&&ANIM[k].zr&&ANIM[k].zr[zid]);if(!ks.length)return;const w=ks.map(k=>1/((ANIM[k].zr||{})[zid]||3));let q=Math.random()*w.reduce((a,b)=>a+b,0),k=ks[0];for(let i=0;i<ks.length;i++){q-=w[i];if(q<=0){k=ks[i];break}}
 if(!fk&&FLOCKS.some(f=>f.k===k&&BSTY[k]==='raptor'))return;const T=BTYPES[BSTY[k]];const n=T.flock[0]+Math.floor(Math.random()*(T.flock[1]-T.flock[0]+1));
 /* its flight path: a walk along the roost network (only roosts that suit it), out and back */const route=[r];let cur=r;for(let i=0;i<5;i++){const nx=cur.nb.filter(q=>RFIT[q.t].includes(k)&&!route.includes(q));const any=nx.length?nx:cur.nb.filter(q=>!route.includes(q));if(!any.length)break;cur=any[Math.floor(Math.random()*any.length)];route.push(cur)}
 const f={k,mem:[],route,ri:0,dir:1,alarm:0};const A=ANIM[k],cv=T.c[Math.floor(Math.random()*T.c.length)];
 for(let i=0;i<n;i++){const top=RTOP[r.t];const m={k,d:MON[k],x:r.x+(Math.random()-.5)*2,y:r.y+top+(T.soar?30:0),z:r.z+(Math.random()-.5)*2,hp:MON[k].hp,alive:1,yaw:Math.random()*TAU,grow:1,szK:1,flyer:1,home:{x:r.x,y:r.y,z:r.z},ph:Math.random()*6,spd:0,
   fl:{f,st:T.soar?'fly':'perch',vx:0,vy:0,vz:0,rest:Math.random()*8,ox:(Math.random()-.5)*(n>1?2.2:0),oz:(Math.random()-.5)*(n>1?2.2:0),col:k==='macaw'?T.c[i%T.c.length]:cv,sz:T.sz*(.85+Math.random()*.3),circ:Math.random()*TAU,soarT:0}};
  MOBS.push(m);f.mem.push(m)}FLOCKS.push(f)}
function perchAt(r,b,T){const top=RTOP[r.t]||1,s=r.t==='shore'?1.6:r.t==='snag'?1.2:.7;return{x:r.x+b.fl.ox*s,y:r.y+top,z:r.z+b.fl.oz*s}}
window.birdTick=birdTick=function(dt){if(PAUSED)return;const now=performance.now();let n=0;for(const f of FLOCKS)n+=f.mem.filter(m=>m.alive).length;if(n<24&&Math.random()<dt*.5)spawnBirdFlock();
 for(let fi=FLOCKS.length-1;fi>=0;fi--){const f=FLOCKS[fi],T=BTYPES[BSTY[f.k]];f.mem=f.mem.filter(m=>m.alive);
  if(!f.mem.length||f.mem.every(b=>Math.hypot(b.x-P.x,b.z-P.z)>360)){for(const m of f.mem){m.alive=0;const i=MOBS.indexOf(m);if(i>=0)MOBS.splice(i,1)}FLOCKS.splice(fi,1);continue}
  /* the flock moves as one loose bundle: where its flying birds are, on average */let fc=null,fn=0;for(const b of f.mem)if(b.fl.st!=='perch'){fc=fc||{x:0,y:0,z:0};fc.x+=b.x;fc.y+=b.y;fc.z+=b.z;fn++}if(fc){fc.x/=fn;fc.y/=fn;fc.z/=fn}
  const lead=f.mem[0];
  for(const b of f.mem){const F=b.fl;const dP=Math.hypot(b.x-P.x,b.y-(P.y+1),b.z-P.z);if((b.fleeT||0)>now||(b.flash&&now-b.flash<400))f.alarm=now;
   if(F.st==='perch'){if(!P.invis&&dP<(T.sz>.8?18:10))f.alarm=now;F.rest-=dt;b.spd=0;
    /* only the lead decides when the flock moves on; the rest go with it, each a beat apart */if(b!==lead&&now-f.alarm>60){if(lead.fl.st==='perch'||lead.fl.ri0===f.ri){if(F.rest<=0)F.rest=2+Math.random()*4;continue}if(F.rest>.9)F.rest=Math.random()*.9;if(F.rest>0)continue}
    else if(F.rest>0&&now-f.alarm>60)continue;
    F.st='fly';F.w=F.w||[Math.random()*6,Math.random()*6,Math.random()*6,.6+Math.random()*.6,.5+Math.random()*.6,.6+Math.random()*.6];if(b===lead){lead.fl.ri0=f.ri}if(b===lead||now-f.alarm<=60&&b===lead){/* on along the flight path (turn back at the ends) */let ni=f.ri+f.dir;if(ni<0||ni>=f.route.length){f.dir=-f.dir;ni=f.ri+f.dir}f.ri=Math.max(0,Math.min(f.route.length-1,ni))}}
   const r=f.route[f.ri];if(!r)continue;const tp=perchAt(r,b,T);let tx=tp.x,tz=tp.z,ty=tp.y;const dh=Math.hypot(tx-b.x,tz-b.z);
   if(T.soar&&F.soarT>0){F.soarT-=dt;F.circ+=dt*.33;tx=F.cx+Math.cos(F.circ)*30;tz=F.cz+Math.sin(F.circ)*30;ty=F.cy}
   else if(T.soar&&dh>40&&Math.random()<dt*.04){F.soarT=14+Math.random()*24;F.cx=b.x;F.cz=b.z;F.cy=Math.max(SEA,col(Math.round(b.x),Math.round(b.z)).h)+T.alt[0]+Math.random()*(T.alt[1]-T.alt[0])}
   else{const gh=Math.max(SEA,col(Math.round(b.x),Math.round(b.z)).h)+1,cruise=gh+T.alt[0]+(T.alt[1]-T.alt[0])*.6;if(dh>14)ty=Math.max(cruise,ty+3)}
   let sk=1,bun=null;if(dh>8&&fc&&fn>1&&F.w&&!(T.soar&&F.soarT>0)){/* en route the flock flies as a loose, shifting bundle: the whole cloud heads for the roost,
     and each bird keeps drifting about its own place in the cloud (ahead, behind, above, to the side), never a tidy line */const R=1.3+Math.sqrt(fn)*.75,t=now/1000,w=F.w;
    const gx=tx-fc.x,gy=ty-fc.y,gz=tz-fc.z,gl_=Math.hypot(gx,gy,gz)||1;bun={x:fc.x+gx/gl_*1.2+Math.sin(t*w[3]+w[0])*R,y:fc.y+gy/gl_*1.2+Math.sin(t*w[4]+w[1])*R*.55,z:fc.z+gz/gl_*1.2+Math.cos(t*w[5]+w[2])*R,ux:gx/gl_,uy:gy/gl_,uz:gz/gl_};
    for(const o of f.mem){if(o===b||o.fl.st==='perch')continue;const ex=b.x-o.x,ey=b.y-o.y,ez=b.z-o.z,e=Math.hypot(ex,ey,ez);if(e<1.1&&e>.01){F.vx+=ex/e*dt*4;F.vy+=ey/e*dt*2;F.vz+=ez/e*dt*4}}}
   const dx=tx-b.x,dy=ty-b.y,dz=tz-b.z,L=Math.hypot(dx,dy,dz)||1,sp=T.spd*sk*(dh<10?.5:1)*(now-f.alarm<3000?1.35:1);
   if(bun){const k=1.3,wx=bun.ux*sp+(bun.x-b.x)*k,wy=bun.uy*sp*.8+(bun.y-b.y)*k,wz=bun.uz*sp+(bun.z-b.z)*k;F.vx+=(wx-F.vx)*Math.min(1,dt*2.5);F.vy+=(wy-F.vy)*Math.min(1,dt*2.5);F.vz+=(wz-F.vz)*Math.min(1,dt*2.5)}else{F.vx+=(dx/L*sp-F.vx)*Math.min(1,dt*2);F.vy+=(dy/L*sp*.8-F.vy)*Math.min(1,dt*2);F.vz+=(dz/L*sp-F.vz)*Math.min(1,dt*2);}b.x+=F.vx*dt;b.y+=F.vy*dt;b.z+=F.vz*dt;{/* never through the ground: keep clear of the land below and just ahead (only coming right down onto a perch may it get low) */const gr=(x,z)=>Math.max(SEA,col(Math.floor(x),Math.floor(z)).h)+1;const near=dh<3.5;const clr=near?.15:dh<10?1.2:2.5;let fl=gr(b.x,b.z);if(!near)for(const k of[.8,1.6])fl=Math.max(fl,gr(b.x+F.vx*k,b.z+F.vz*k));fl+=clr;if(near)fl=Math.min(fl,ty);if(b.y<fl){b.y+=(fl-b.y)*Math.min(1,dt*8);if(b.y<fl-clr+.2)b.y=fl-clr+.2;if(F.vy<0)F.vy=0;F.vy+=2*dt}}b.spd=Math.hypot(F.vx,F.vz);
   if(b.spd>.3)b.yaw=Math.atan2(-F.vx,-F.vz);b.ph+=dt*(T.soar&&F.soarT>0?2:dh<10?20:13);
   if(!(T.soar&&F.soarT>0)&&Math.hypot(tx-b.x,ty-b.y,tz-b.z)<.45){F.st='perch';b.x=tx;b.y=ty;b.z=tz;F.vx=F.vy=F.vz=0;F.rest=T.rest[0]+Math.random()*(T.rest[1]-T.rest[0]);if(r.t!=='shore')b.yaw=Math.random()*TAU}}}};
/* flying birds are moved by the flight code, not walked */{const _mf=mobFrame;window.mobFrame=mobFrame=function(m,dt){if(m.flyer)return;return _mf(m,dt)}}
/* --- better bird models: each kind has its own shape --- */
window.drawBird=drawBird=function(b){const F=b.fl||b,k=b.k||'songbird',sty=BSTY[k]||F.f&&F.f.t||'song',T=BTYPES[sty]||BTYPES.song,fly=F.st!=='perch'&&!b.lie,flash=b.flash&&performance.now()-b.flash<160;
 const pc=c=>flash?[1,.35,.3]:cc(c);const C=pc(F.col||T.c[0]),W=pc(T.w||F.col||T.c[0]),H=pc(T.h||F.col||T.c[0]),B=pc(T.b),s=(F.sz||T.sz)*(b.grow||1);
 X.reset();X.t(b.x,b.y,b.z);X.r(1,b.yaw||0);if(b.lie){X.t(0,.12*s,0);X.r(2,1.45)}else if(fly)X.r(0,Math.max(-.45,Math.min(.45,-(F.vy||0)*.05)));X.s(s,s,s);
 const ph=b.ph||0,soar=F.soarT>0;
 const wing=(sd,span,chord,inner,droop)=>{/* two-part wing: inner and outer flap with a lag, primaries splay at the tip */const a1=fly?Math.sin(ph)*(soar?.08:.75):-1.3,a2=fly?Math.sin(ph-.7)*(soar?.12:.6):.15;X.push();X.t(sd*.3,.42,.05);X.r(2,sd*(a1+(droop||0)));
  box(sd>0?0:-span*inner,-.05,-chord*.5,sd>0?span*inner:0,.07,chord*.5,W);X.t(sd*span*inner,0,0);X.r(2,sd*a2);box(sd>0?0:-span*(1-inner),-.04,-chord*.42,sd>0?span*(1-inner):0,.05,chord*.38,W);
  if(sty==='raptor'||sty==='crow'){for(let i=0;i<4;i++){const z=-chord*.35+i*chord*.2;box(sd>0?span*(1-inner):-span*(1-inner)-.32,-.03,z-.05,sd>0?span*(1-inner)+.32:-span*(1-inner),.03,z+.05,W)}}
  if(sty==='gull'){box(sd>0?span*(1-inner)-.35:-span*(1-inner),-.045,-chord*.42,sd>0?span*(1-inner):-span*(1-inner)+.35,.055,chord*.38,pc('#1a1a1a'))}X.pop()};
 const legs=(L,th)=>{if(fly&&sty!=='heron')return;for(const sd of[-1,1])box(sd*.12-th,-L,-.04,sd*.12+th,.05,.04,B)};
 if(sty==='heron'){/* long legs, S-necked, dagger bill */if(!fly)legs(1.6,.035);else{box(-.03,-.05,.6,.03,.05,1.8,B)}box(-.26,.05,-.5,.26,.5,.55,C);box(-.2,.12,.5,.2,.3,.95,C);X.push();X.t(0,.45,-.45);X.r(0,fly?1.2:-.35);box(-.08,0,-.08,.08,.9,.08,H);X.t(0,.85,0);X.r(0,fly?-1.2:.5);box(-.11,-.04,-.3,.11,.2,.1,H);box(-.04,.02,-.95,.04,.1,-.3,B);box(-.12,.1,-.05,.12,.14,.25,pc('#1a1a1a'));X.pop();wing(1,1.25,1,.48);wing(-1,1.25,1,.48);return}
 if(sty==='duck'){legs(.25,.04);box(-.34,0,-.55,.34,.42,.62,C);box(-.26,.14,.6,.26,.32,.85,C);box(-.2,.38,-.95,.2,.72,-.45,H);box(-.14,.42,-1.3,.14,.52,-.92,B);box(-.36,.12,-.2,.36,.22,.3,pc('#eaeaea'));wing(1,1,.7,.5);wing(-1,1,.7,.5);return}
 if(sty==='owl'){legs(.2,.05);box(-.36,0,-.45,.36,.75,.45,C);box(-.3,.7,-.42,.3,1.15,.32,H);box(-.2,.85,-.46,-.06,.99,-.4,pc('#e8c040'));box(.06,.85,-.46,.2,.99,-.4,pc('#e8c040'));box(-.04,.72,-.5,.04,.86,-.4,B);box(-.22,.05,.4,.22,.25,.7,C);wing(1,1.3,.9,.5);wing(-1,1.3,.9,.5);return}
 /* general bird: body, head, bill, tail sized by kind */const tl=sty==='parrot'?1.7:sty==='crow'?.75:sty==='raptor'?.75:.55,bl=sty==='raptor'?.28:sty==='crow'?.4:sty==='parrot'?.3:.26;
 legs(.28,.035);box(-.3,0,-.55,.3,.48,.55,C);box(-.22,.3,-.95,.22,.72,-.45,H);/* bill */if(sty==='raptor'){box(-.06,.42,-1.18,.06,.58,-.92,B);box(-.05,.32,-1.22,.05,.46,-1.12,B)}else if(sty==='parrot'){box(-.09,.36,-1.2,.09,.6,-.92,B)}else box(-.05,.47,-.95-bl,.05,.57,-.92,B);
 box(-.12,.56,-.9,-.04,.63,-.86,pc('#111'));box(.04,.56,-.9,.12,.63,-.86,pc('#111'));/* eyes */
 box(-.2,.12,.5,.2,.26,.5+tl,sty==='parrot'?pc(T.w):C);if(sty==='raptor'&&k==='condor')box(-.28,.62,-.48,.28,.78,-.36,pc('#f0f0ee'));
 const span=sty==='raptor'?(k==='condor'?1.7:1.35):sty==='gull'?1.25:sty==='crow'?1.05:.85,ch=sty==='raptor'?1:.75;wing(1,span,ch,.45);wing(-1,span,ch,.45)};
{const _dm=drawMob;window.drawMob=drawMob=function(m,now){if(m.flyer){drawBird(m);return}return _dm(m,now)}}
{const _an=animal;window.animal=animal=function(m,now,flash){if(ANIM[m.k]&&ANIM[m.k].flyer&&m.lie){drawBird(Object.assign({},m,{fl:{col:(BTYPES[BSTY[m.k]]||BTYPES.song).c[0],st:'perch'}}));return}return _an(m,now,flash)}}
/* ======================================================================
   FISH: real fish swimming in the water — different kinds in lakes, rivers and the sea.
   Shoals spawn around the player in whatever water is near, swim the water they're in (never out of it),
   dart off when you come close or splash in, and can be shot, speared or struck. Each one is labelled and drops its raw fish.
   ====================================================================== */
const FSP={/* water: river / lake / sea.  sh: shape.  L: length in blocks.  n: shoal size.  w: rarity weight */
 trout:{n:'Brown trout',wat:'river',L:.55,sh:'trout',top:'#6a5a3a',bel:'#e8d8a8',fin:'#8a6a4a',spot:'#2a1a10',sp2:'#c03a2a',school:[1,3],w:5,lv:[8,16],cold:1},
 salmon:{n:'Atlantic salmon',wat:'river',L:.85,sh:'trout',top:'#4a5a6a',bel:'#e8e4dc',fin:'#5a6470',spot:'#1a1a24',school:[2,4],w:3,lv:[18,30]},
 grayling:{n:'Grayling',wat:'river',L:.45,sh:'grayling',top:'#5a6070',bel:'#d8d8d0',fin:'#7a4a6a',spot:'#2a2a30',school:[2,5],w:3,lv:[6,12]},
 perch:{n:'Perch',wat:'lake',L:.35,sh:'perch',top:'#5a7a3a',bel:'#e8e0b0',fin:'#d04a2a',bar:'#2a3a1a',school:[4,8],w:6,lv:[3,8]},
 pike:{n:'Northern pike',wat:'lake',L:1.05,sh:'pike',top:'#3a5a2a',bel:'#e0dcb0',fin:'#6a7a3a',spot:'#c8d090',school:[1,1],w:2,lv:[20,34]},
 carp:{n:'Common carp',wat:'lake',L:.7,sh:'carp',top:'#6a5a2a',bel:'#e0c070',fin:'#8a6a3a',school:[2,4],w:4,lv:[10,18],warm:1},
 trout_l:{n:'Lake trout',wat:'lake',L:.7,sh:'trout',top:'#4a5a4a',bel:'#e0e0d0',fin:'#8a5a3a',spot:'#e8e8d8',school:[1,2],w:3,lv:[14,24],cold:1},
 mackerel:{n:'Mackerel',wat:'sea',L:.4,sh:'mackerel',top:'#2a6a6a',bel:'#e8eef0',fin:'#3a5a5a',bar:'#102a2a',school:[8,14],w:6,lv:[3,7]},
 cod:{n:'Atlantic cod',wat:'sea',L:.85,sh:'cod',top:'#7a7a4a',bel:'#e8e4d0',fin:'#6a6a40',spot:'#4a4a2a',school:[2,4],w:4,lv:[12,22],cold:1},
 tuna:{n:'Bluefin tuna',wat:'sea',L:1.8,sh:'tuna',top:'#1a2a5a',bel:'#d8dce4',fin:'#e8c030',school:[3,5],w:2,lv:[35,50],deep:1},
 swordfish:{n:'Swordfish',wat:'sea',L:2.2,sh:'sword',top:'#3a3a5a',bel:'#c8ccd4',fin:'#2a2a40',school:[1,1],w:1,lv:[45,60],deep:1},
 shark:{n:'Blue shark',wat:'sea',L:2.6,sh:'shark',top:'#3a5a8a',bel:'#e8eaee',fin:'#2a4a78',school:[1,1],w:.6,lv:[60,80],deep:1,aggr:1},
 anchovies:{n:'Anchovy',wat:'sea',L:.18,sh:'mackerel',top:'#5a7a8a',bel:'#e8eef0',fin:'#8aa0b0',school:[12,20],w:4,lv:[1,3],warm:1}};
for(const k in FSP){const F=FSP[k],fk=k==='trout_l'?'trout':k;
 if(!FISH[fk]){const lv=F.lv[1];FISH[fk]={n:F.n,lvl:lv,xp:20+lv*2,ck:Math.max(1,lv-5),ckxp:40+lv*2,heal:Math.max(3,Math.round(F.L*8)),stop:Math.min(99,30+lv),c:F.top,v:Math.round(5+F.L*F.L*40)};const f=FISH[fk];
  it('raw_'+fk,{n:'Raw '+f.n.toLowerCase(),ic:'fish',c:F.bel===undefined?f.c:F.top,v:Math.round(f.v*.7),ex:'I should try cooking this.'});it(fk,{n:f.n,ic:'fish',c:shade(F.top,-.38),v:f.v,heal:f.heal,ex:'Some nicely cooked fish.'});COOK['raw_'+fk]={out:fk,lvl:f.ck,xp:f.ckxp,stop:f.stop,burnt:'burnt_fish'}}
 const hp=Math.max(1,Math.round(F.L*F.L*6+F.lv[0]*.3));
 ANIM['f_'+k]=Object.assign({n:F.n,zr:{},lv:F.lv[1],g:[1,1],tm:F.aggr?'aggr':'flee',hab:[],sz:'s',base:'chicken',sc:Math.max(.25,F.L*.7),stat:F.lv,aq:1,fishy:1});
 const drops=[['raw_'+fk,1,F.school[1]>8?1:1,1]];if(F.L>1.5)drops.push(['raw_'+fk,1,2,1]);if(k==='shark')drops.push(['shark_tooth',1,2,.6]);
 MON['f_'+k]={n:F.n,lvl:Math.round((F.lv[0]+F.lv[1])/2),hp,att:F.aggr?40:1,str:F.aggr?40:1,def:Math.round(F.lv[0]*.4),ab:0,sb:0,db:0,spd:3,agg:F.aggr?1:0,resp:99,drops}}
if(!IT.shark_tooth)it('shark_tooth',{n:'Shark tooth',ic:'bones',c:'#f0ece0',v:60,st:1,sig:1,ex:'Serrated and still sharp.'});
/* keep fish out of the land/whale spawning */{const _sf=speciesFor;window.speciesFor=speciesFor=function(c,zid,x,z){return _sf(c,zid,x,z).filter(e=>!(ANIM[e[0]]&&ANIM[e[0]].fishy))}}
/* --- what water is this, and how deep --- */
function waterCol(x,z){x=Math.floor(x);z=Math.floor(z);if(!CHUNKS.get(ck(Math.floor(x/CH),Math.floor(z/CH))))return null;const c=col(x,z);let y=c.h+1;if(getB(x,y,z)!==WATER)return null;while(y<HY-1&&getB(x,y+1,z)===WATER)y++;
 const top=y+1,floor=c.h+1;if(getB(x,top,z)===ICE)return null;const wat=c.b===BIO.OC?'sea':fishWater(x,z);return{wat,floor,top,depth:top-floor,c}}
/* river or lake: a river is a narrow channel (water runs out to the side within a few blocks), a lake is wide every way */
const WKC2=new Map();function fishWater(x,z){const key=(x>>2)*100003+(z>>2);let v=WKC2.get(key);if(v)return v;const wet=(a,b)=>{const q=col(a,b);return q.h<SEA||q.str};let mn=1e9;
 for(const[dx,dz]of[[1,0],[0,1],[1,1],[1,-1]]){let n=1;for(const sg of[-1,1])for(let i=1;i<=22;i++){if(!wet(x+dx*i*sg,z+dz*i*sg))break;n++}mn=Math.min(mn,n*(dx&&dz?1.41:1))}
 v=mn<16?'river':'lake';if(WKC2.size>20000)WKC2.clear();WKC2.set(key,v);return v}
const SHOALS=[];
function fishFor(W){const ks=Object.keys(FSP).filter(k=>{const F=FSP[k];if(F.wat!==W.wat)return false;if(F.deep&&W.depth<6)return false;if(F.cold&&!W.c.cold&&W.c.Tl>14)return false;if(F.warm&&W.c.cold)return false;return true});if(!ks.length)return null;
 let q=Math.random()*ks.reduce((a,k)=>a+FSP[k].w,0);for(const k of ks){q-=FSP[k].w;if(q<=0)return k}return ks[0]}
function spawnShoal(){for(let tries=0;tries<10;tries++){const a=Math.random()*TAU,r=14+Math.random()*50,x=P.x+Math.cos(a)*r,z=P.z+Math.sin(a)*r;const W=waterCol(x,z);if(!W||W.depth<1)continue;
  if(W.wat==='sea'&&W.depth<2)continue;const k=fishFor(W);if(!k)continue;const F=FSP[k];if(F.L>1.2&&W.depth<3)continue;if(F.aggr&&SHOALS.some(s=>s.k==='shark'))continue;
  const n=F.school[0]+Math.floor(Math.random()*(F.school[1]-F.school[0]+1)),S={k,wat:W.wat,mem:[],home:{x,z},t:{x,z,y:W.floor+W.depth*.5},retT:0};
  for(let i=0;i<n;i++){const m={k:'f_'+k,d:MON['f_'+k],x:x+(Math.random()-.5)*1.5,y:W.floor+.3+Math.random()*Math.max(.1,W.depth-.9),z:z+(Math.random()-.5)*1.5,hp:MON['f_'+k].hp,alive:1,yaw:Math.random()*TAU,fish:1,aq:1,grow:.8+Math.random()*.4,ph:Math.random()*6,spd:0,home:{x,y:W.floor,z},
    fs:{S,ox:(Math.random()-.5)*(n>1?Math.min(3,n*.35):0),oy:(Math.random()-.5)*.5,oz:(Math.random()-.5)*(n>1?Math.min(3,n*.35):0),vx:0,vy:0,vz:0}};MOBS.push(m);S.mem.push(m)}
  SHOALS.push(S);return}}
function inWaterAt(x,y,z){return getB(Math.floor(x),Math.floor(y),Math.floor(z))===WATER}
function fishTick(dt){if(PAUSED)return;const now=performance.now();let n=0;for(const s of SHOALS)n+=s.mem.length;/* fewer fish about: a handful of shoals, not a crowd */if(SHOALS.length<5&&n<22&&Math.random()<dt*.6)spawnShoal();
 for(let si=SHOALS.length-1;si>=0;si--){const S=SHOALS[si],F=FSP[S.k];S.mem=S.mem.filter(m=>m.alive);
  if(!S.mem.length||Math.hypot(S.mem[0].x-P.x,S.mem[0].z-P.z)>100){for(const m of S.mem){m.alive=0;const i=MOBS.indexOf(m);if(i>=0)MOBS.splice(i,1)}SHOALS.splice(si,1);continue}
  const lead=S.mem[0];let scared=0;for(const m of S.mem){const dP=Math.hypot(m.x-P.x,m.z-P.z);if((m.fleeT||0)>now||(!P.invis&&(dP<(P.inWater?6:3.2)||(P.crouch?0:dP<4.5&&!P.invis))))scared=1}
  if(scared&&!F.aggr){S.flee=now+2500;const a=Math.atan2(lead.z-P.z,lead.x-P.x);S.t=null;for(let i=0;i<8&&!S.t;i++){const b=a+(Math.random()-.5)*1.6,r=6+Math.random()*6,x=lead.x+Math.cos(b)*r,z=lead.z+Math.sin(b)*r,W=waterCol(x,z);if(W&&W.depth>=1)S.t={x,z,y:W.floor+W.depth*.5}}}
  /* a shark that notices a swimmer comes for them */if(F.aggr&&P.inWater&&!P.invis&&Math.hypot(lead.x-P.x,lead.z-P.z)<22){S.t={x:P.x,z:P.z,y:P.y+.6};if(Math.hypot(lead.x-P.x,lead.y-P.y-.6,lead.z-P.z)<1.6&&now-(S.bite||0)>1400){S.bite=now;hurtP(8+Math.floor(Math.random()*8),'a shark');msg('The shark bites!','#c00')}}
  else{S.retT-=dt;if(!S.t||S.retT<=0||Math.hypot(S.t.x-lead.x,S.t.z-lead.z)<1){S.retT=4+Math.random()*7;for(let i=0;i<8;i++){const R=S.wat==='river'?4:F.L>1.2?20:10,x=S.home.x+(Math.random()-.5)*R*2,z=S.home.z+(Math.random()-.5)*R*2,W=waterCol(x,z);if(W&&W.depth>=(F.L>1.2?2:1)){S.t={x,z,y:W.floor+.3+Math.random()*Math.max(.1,W.depth-.9)};break}}}}
  if(!S.t)continue;const fast=(S.flee||0)>now,base=(F.L>1.2?2.6:1.4)*(fast?3.2:1)*(S.wat==='river'&&!fast?.6:1);
  for(const m of S.mem){const f=m.fs;let tx=S.t.x+f.ox,tz=S.t.z+f.oz,ty=S.t.y+f.oy;const dx=tx-m.x,dy=ty-m.y,dz=tz-m.z,L=Math.hypot(dx,dy,dz);const sp=L<.3?0:base*Math.min(1,L);
   f.vx+=((L?dx/L:0)*sp-f.vx)*Math.min(1,dt*3);f.vy+=((L?dy/L:0)*sp*.5-f.vy)*Math.min(1,dt*3);f.vz+=((L?dz/L:0)*sp-f.vz)*Math.min(1,dt*3);
   const nx=m.x+f.vx*dt,ny=m.y+f.vy*dt,nz=m.z+f.vz*dt;if(inWaterAt(nx,ny,nz)&&inWaterAt(nx,ny+.15,nz)){m.x=nx;m.y=ny;m.z=nz}else if(inWaterAt(m.x,ny,m.z))m.y=ny;else{f.vx*=-.3;f.vz*=-.3;f.vy=0;if(m===lead)S.retT=0}
   m.spd=Math.hypot(f.vx,f.vz);if(m.spd>.08){const ty_=Math.atan2(-f.vx,-f.vz);let d=((ty_-m.yaw+Math.PI*3)%TAU)-Math.PI;m.yaw+=d*Math.min(1,dt*6)}m.ph+=dt*(3+m.spd*(F.L<.5?14:7))}}}
/* fish move by the shoal code */{const _mf=mobFrame;window.mobFrame=mobFrame=function(m,dt){if(m.fish)return;return _mf(m,dt)}}
/* a fish that's killed floats up, belly up, and its catch can be picked out of the water */
{const _cf=carcassFor;window.carcassFor=carcassFor=function(m,items){if(m.fish){const W=waterCol(m.x,m.z);const y=W?W.top-.1:m.y;
  if(Math.hypot(m.x-P.x,m.z-P.z)<14){for(const i of items){if(invFree()>0||invCount(i.id))invAdd(i.id,i.q);else dropLoot(m.x,y,m.z,[i],900)}msg(`You pull the ${FSP[m.k.slice(2)].n.toLowerCase()} out of the water.`,'#333');dirty()}
  else dropLoot(m.x,y,m.z,items,900);FLOATS.push({x:m.x,y,z:m.z,yaw:m.yaw,k:m.k,grow:m.grow,t:performance.now()});return true}return _cf(m,items)}}
const FLOATS=[];
/* --- fish models: a body in segments that bends as it swims, shaped and coloured per kind --- */
const FPROF={trout:[.5,.85,1,.95,.75,.5,.3],grayling:[.5,.85,1,.9,.7,.45,.28],perch:[.6,1,1.05,.9,.65,.42,.26],pike:[.42,.6,.7,.72,.7,.55,.32],carp:[.65,1,1.15,1.1,.85,.55,.3],
 mackerel:[.45,.8,.9,.85,.62,.36,.18],cod:[.62,.95,1,.9,.7,.45,.28],tuna:[.55,.95,1.1,1,.7,.32,.14],sword:[.5,.9,1,.9,.65,.35,.15],shark:[.45,.75,.85,.8,.6,.38,.2]};
const FHW={trout:.2,grayling:.2,perch:.27,pike:.13,carp:.3,mackerel:.17,cod:.2,tuna:.25,sword:.2,shark:.18};
function drawFish(m,dead){const sp=m.k.slice(2),F=FSP[sp];if(!F)return;const fl=m.flash&&performance.now()-m.flash<160;const pc=c=>fl?[1,.35,.3]:cc(c);
 const T=pc(F.top),B=pc(F.bel),Fi=pc(F.fin),Sp=F.spot&&pc(F.spot),Br=F.bar&&pc(F.bar),Ey=pc('#101010');const prof=FPROF[F.sh],H=FHW[F.sh],wd=H*.55,N=prof.length,sL=1/N;
 const s=F.L*(m.grow||1);X.reset();X.t(m.x,m.y,m.z);X.r(1,m.yaw||0);if(dead){X.r(2,Math.PI)}X.s(s,s,s);X.t(0,0,-.5);
 const ph=m.ph||0,amp=dead?0:(.12+Math.min(.25,(m.spd||0)*.08));
 /* head extras */if(F.sh==='sword')box(-.012,-.01,-.55,.012,.02,0,pc('#2a2a36'));if(F.sh==='pike'){box(-wd*.5,-H*.2,-.1,wd*.5,H*.12,0,T)}
 for(let i=0;i<N;i++){const h=prof[i]*H,w=prof[i]*wd,top=h*.55,bot=-h*.45;box(-w,0,0,w,top,sL,T);box(-w*.9,bot,0,w*.9,0,sL,B);
  if(i===0){box(-w-.004,top*.35,sL*.25,-w+.01,top*.75,sL*.55,Ey);box(w-.01,top*.35,sL*.25,w+.004,top*.75,sL*.55,Ey);if(F.sh==='cod')box(-.006,bot-.05,sL*.3,.006,bot,sL*.4,Fi)}
  if(Sp&&i>0&&i<N-1){const r=mkRng(i*31+sp.length);for(let j=0;j<2;j++){const yy=top*(.15+r()*.6),zz=sL*(.15+r()*.6);box(-w-.006,yy,zz,-w+.004,yy+.025,zz+.03,j&&F.sp2?pc(F.sp2):Sp);box(w-.004,yy,zz,w+.006,yy+.025,zz+.03,Sp)}}
  if(Br&&i>0&&i<N-1){box(-w-.005,top*.2,sL*.4,w+.005,top*1.02,sL*.62,Br)}
  /* side stripe on salmon-type fish */if(F.sh==='trout'&&F.sp2&&i>0&&i<N-1)box(-w-.004,-h*.02,0,w+.004,h*.08,sL,pc(F.sp2));
  /* dorsal fin */if(i===2){const dh=F.sh==='grayling'?H*1.1:F.sh==='shark'?H*1.15:F.sh==='sword'||F.sh==='tuna'?H*.9:F.sh==='pike'?0:H*.55;if(dh)tri([0,top,0],[0,top+dh,sL*.4],[0,top,sL*(F.sh==='grayling'?2.4:1.2)],Fi)}
  if(F.sh==='pike'&&i===N-2)tri([0,top,0],[0,top+H*.45,sL*.7],[0,top,sL],Fi);
  /* pectoral fins */if(i===1){for(const sd of[-1,1])tri([sd*w,bot*.4,sL*.3],[sd*(w+H*(F.sh==='shark'?1.1:.45)),bot*.9,sL*1.2],[sd*w,bot*.5,sL],Fi)}
  if(F.sh==='tuna'&&i>=N-3)for(const yy of[top+.01,bot-.03])box(-.008,yy,sL*.3,.008,yy+.02,sL*.6,pc(F.fin));
  X.t(0,0,sL);if(i>=1)X.r(1,Math.sin(ph-i*.9)*amp*(i/N)*1.6)}
 /* tail fin */const tH=H*(F.sh==='tuna'||F.sh==='sword'?1.5:F.sh==='shark'?1.4:1)*(F.sh==='mackerel'?1.1:1);if(F.sh==='shark'){tri([0,0,0],[0,tH*1.1,.2],[0,tH*.2,.05],Fi);tri([0,0,0],[0,-tH*.5,.12],[0,-tH*.1,.03],Fi)}
 else{tri([0,0,0],[0,tH*.7,.16],[0,.0,.07],Fi);tri([0,0,0],[0,-tH*.7,.16],[0,0,.07],Fi)}}
{const _dm=drawMob;window.drawMob=drawMob=function(m,now){if(m.fish){drawFish(m);return}return _dm(m,now)}}
{const _an=animal;window.animal=animal=function(m,now,flash){if(m.fish||(ANIM[m.k]&&ANIM[m.k].fishy)){drawFish(m,1);return}return _an(m,now,flash)}}
{const _de=drawEntities;window.drawEntities=drawEntities=function(){const r=_de.apply(this,arguments);try{const now=performance.now();fishTick(Math.min(.1,(now-(window.__fT||now))/1000));window.__fT=now;
  for(let i=FLOATS.length-1;i>=0;i--){const f=FLOATS[i];if(now-f.t>40000){FLOATS.splice(i,1);continue}drawFish(Object.assign({ph:0,spd:0},f,{y:f.y+Math.sin(now/700+f.x)*.03}),1)}}catch(e){console.error(e)}return r}}
/* ======================================================================
   BRIDGES & CROSSINGS: every place a trail meets a river is found, and what gets built there depends on where it is.
     stone  — near Brackenford and the towns: cobbled deck, stone parapets, arches between piers, lanterns at each end
     timber — the main routes out in the middle country: plank deck on log piles, posts and a double handrail
     plank  — side trails in the middle country: a narrow plank footbridge, a single rail
     rope   — the southern jungle: planks slung between tall posts on sagging rope rails
     ford   — the cold north: no bridge at all, a line of flat stones across the shallows with boulders along it
   ====================================================================== */
const CROSS={list:null,grid:new Map(),C:64};
const TOWNS=()=>[{x:0,z:0,r:1100}].concat(PLACES.filter(p=>p.id!=='perch'&&p.x!=null).map(p=>({x:p.x,z:p.z,r:420})));
function bridgeCell(x,z){const c=col(x,z);return c.h<SEA&&(c.b===BIO.RV||c.flow)&&onTrail(x,z,1)}
function crossings(){if(CROSS.list)return CROSS.list;if(!TRAILS.length)return[];CROSS.list=[];const towns=TOWNS();
 for(const T of TRAILS){let cur=null,prev=null;const pts=T.pts,end=()=>{if(cur&&cur.cells.length&&cur.river)CROSS.list.push(cur);cur=null};
  for(let i=0;i+1<pts.length;i++){const[ax,az]=pts[i],[bx,bz]=pts[i+1],L=Math.hypot(bx-ax,bz-az);for(let s=0;s<L;s+=.5){const x=Math.round(ax+(bx-ax)*s/L),z=Math.round(az+(bz-az)*s/L);if(prev&&prev[0]===x&&prev[1]===z)continue;prev=[x,z];const c=col(x,z);
   if(c.h<SEA){if(!cur)cur={cells:[],river:0,T};cur.cells.push([x+.5,z+.5]);if(c.b===BIO.RV||c.flow)cur.river++}else end()}}end()}
 CROSS.list=CROSS.list.filter(C=>C.cells.length<60);
 for(const C of CROSS.list){const a=C.cells[0],b=C.cells[C.cells.length-1];let L=Math.hypot(b[0]-a[0],b[1]-a[1]);let dx_=b[0]-a[0],dz_=b[1]-a[1];if(L<2){/* a short crossing: take the trail's own heading there */let bd=1e9;const P=C.T.pts;for(let i=0;i+1<P.length;i++){const d=Math.hypot((P[i][0]+P[i+1][0])/2-a[0],(P[i][1]+P[i+1][1])/2-a[1]);if(d<bd){bd=d;dx_=P[i+1][0]-P[i][0];dz_=P[i+1][1]-P[i][1]}}}const ul=Math.hypot(dx_,dz_)||1,ux=dx_/ul,uz=dz_/ul;if(L<.5)L=.5;
  const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,fz=Math.min(1,Math.abs(mz)/4600),T=C.T;C.w=(T.kind==='route'?1.1:Math.max(.75,T.w0*(1-fz*.55)))+.8;
  Object.assign(C,{ax:a[0]-ux*.5,az:a[1]-uz*.5,L:L+1,ux,uz,x:mx,z:mz,id:CROSS.list.indexOf(C)});const cc_=col(Math.round(mx),Math.round(mz));
  C.type=towns.some(t=>Math.hypot(t.x-mx,t.z-mz)<t.r)?'stone':(mz<-3250||cc_.cold)?'ford':mz>2450?'rope':T.kind==='main'||T.w0>=1.5?'timber':'plank';
  /* how high are the banks? A river at the bottom of a gorge gets a bridge at the height of the lower bank top,
     spanning the whole drop, instead of a deck down at the water that the trail has to scramble down to */
  {const R=window.__rawCol||col,hAt=t=>Math.max(SEA,R(Math.floor(C.ax+ux*t),Math.floor(C.az+uz*t)).h);let hA=SEA,hB=SEA;for(let t=0;t>=-9;t--)hA=Math.max(hA,hAt(t));for(let t=C.L;t<=C.L+9;t++)hB=Math.max(hB,hAt(t));
   let D=Math.min(hA,hB);D=D-SEA<=2?SEA+1:Math.min(D,SEA+16);C.D=D;C.hA=hA;C.hB=hB;C.high=D>SEA+1;let t0=0,t1=C.L;if(C.high){while(t0>-10&&hAt(t0-1)<D)t0--;while(t1<C.L+10&&hAt(t1+1)<D)t1++}C.t0=t0-.5;C.t1=t1+.5;
   if(C.high&&C.type==='ford')C.type='plank';if(C.high&&C.type==='plank'&&C.t1-C.t0>12)C.type='timber';
   /* jungle crossings are rope bridges; shallow, low crossings away from town are forded on stones */
   const town=towns.some(t=>Math.hypot(t.x-mx,t.z-mz)<t.r);let jung=0,deep=0;for(let t=-3;t<=C.L+3;t+=1.5){const q=R(Math.floor(C.ax+ux*t),Math.floor(C.az+uz*t));if(q.b===BIO.JU)jung++;deep=Math.max(deep,SEA-q.h)}C.depth=deep;
   if(!town&&(jung>=2||mz>2300))C.type='rope';else if(!town&&!C.high&&deep<=3&&C.type!=='stone')C.type='ford'}
  const g0x=Math.floor((Math.min(C.ax+ux*C.t0,C.ax+ux*C.t1)-6)/CROSS.C),g1x=Math.floor((Math.max(C.ax+ux*C.t0,C.ax+ux*C.t1)+6)/CROSS.C),g0z=Math.floor((Math.min(C.az+uz*C.t0,C.az+uz*C.t1)-6)/CROSS.C),g1z=Math.floor((Math.max(C.az+uz*C.t0,C.az+uz*C.t1)+6)/CROSS.C);
  for(let gx=g0x;gx<=g1x;gx++)for(let gz=g0z;gz<=g1z;gz++){const k=gx*100003+gz;(CROSS.grid.get(k)||CROSS.grid.set(k,[]).get(k)).push(C)}
  C.decor=null}
 return CROSS.list}
function crossAt(x,z){crossings();const L=CROSS.grid.get(Math.floor(x/CROSS.C)*100003+Math.floor(z/CROSS.C));if(!L)return null;let best=null,bd=1e9;
 for(const C of L){const px=x-C.ax,pz=z-C.az,t=px*C.ux+pz*C.uz,d=Math.abs(-px*C.uz+pz*C.ux);if(t<C.t0-3||t>C.t1+3)continue;if(d<bd){bd=d;best=C}}return best&&bd<best.w+3?{C:best,t:(x-best.ax)*best.ux+(z-best.az)*best.uz,d:bd}:null}
/* the pieces of each crossing, in world space: positions along (t) and across (s) the crossing */
function crossDecor(C){const out=[],a=Math.atan2(-C.ux,-C.uz),P_=(t,s)=>({x:C.ax+C.ux*t-C.uz*s,z:C.az+C.uz*t+C.ux*s}),rng=mkRng(C.id*7919+31),hw=C.w+.62,DY=C.D+1,T0=C.t0,T1=C.t1,H=C.D-SEA;
 const put=(k,t,s,o)=>{const p=P_(t,s);out.push(Object.assign({t:'brg',k,x:p.x,y:DY,z:p.z,a,v:C.id*100+out.length},o||{}))};
 const bank=(t,s)=>{const p=P_(t,s);return col(Math.floor(p.x),Math.floor(p.z)).h+1};
 /* supports along the span: closer together the taller the bridge */const sp=C.type==='stone'?(H>6?4:5):C.type==='timber'?4:5;const piers=[];for(let t=T0+sp*.5+.5;t<T1-1.5;t+=sp)piers.push(t);C.piers=piers;
 if(C.type==='stone'){for(const sd of[-1,1]){for(let t=T0-1;t<T1+1;t+=1)put('para',t+.5,sd*hw,{s:1.02});for(const t of[T0-1.6,T1+1.6]){const p=P_(t,sd*(hw+.1));out.push({t:'lamp',x:p.x,y:Math.max(DY,bank(t,sd*(hw+.1))),z:p.z})}}
  const ends=[T0-.1,...piers.flatMap(t=>[t-.5,t+.5]),T1+.1];for(let i=0;i+1<ends.length;i+=2){const s=ends[i+1]-ends[i];if(s>=1.2)put('arch',(ends[i]+ends[i+1])/2,0,{s,w:hw*2,y:C.D})}}
 else if(C.type==='timber'||C.type==='plank'){const step=C.type==='timber'?2:2.5;for(const sd of[-1,1])for(let t=T0-.5;t<T1+.5;t+=step)put('rail',t+step/2,sd*hw,{s:step,two:C.type==='timber'});
  if(C.type==='timber')for(const t of[T0-1.1,T1+1.1])for(const sd of[-1,1]){const p=P_(t,sd*(hw+.1));out.push({t:'brg',k:'post',x:p.x,y:bank(t,sd*(hw+.1)),z:p.z,a,v:C.id*100+out.length,h:1.6})}
  /* a tall bridge stands on trestles: log bents with cross-bracing down to the water */if(H>2)for(const t of piers)put('trestle',t,0,{w:C.w*2,hh:H+1.5,y:C.D})}
 else if(C.type==='rope'){for(const sd of[-1,1]){put('rope',(T0+T1)/2,sd*hw,{s:T1-T0+2.6});for(const t of[T0-1.3,T1+1.3]){const p=P_(t,sd*hw),b=bank(t,sd*hw);out.push({t:'brg',k:'post',x:p.x,y:Math.min(DY,b),z:p.z,a,v:C.id*100+out.length,h:2.4+(DY-Math.min(DY,b)),lash:1})}}}
 else if(C.type==='ford'){for(let t=-.3;t<C.L+.3;t+=.75+rng()*.5)for(const sd of[-1,1])if(rng()<.8)put('boulder',t,sd*(C.w+.35+rng()*.7),{y:SEA+.6+rng()*.3,s:.45+rng()*.6,snow:col(Math.round(C.x),Math.round(C.z)).cold})}
 return out}
/* build them into the world as chunks are made */
{const _gc=genChunk;window.genChunk=genChunk=function(cx,cz){const c=_gc(cx,cz);try{if(!crossings().length)return c;const x0=cx*CH,z0=cz*CH,d=c.d,I=(lx,y,lz)=>(y*CH+lz)*CH+lx;
  const near=CROSS.grid.get(Math.floor((x0+8)/CROSS.C)*100003+Math.floor((z0+8)/CROSS.C));if(!near)return c;
  for(let lz=0;lz<CH;lz++)for(let lx=0;lx<CH;lx++){const x=x0+lx,z=z0+lz,q=col(x,z);const hit=crossAt(x+.5,z+.5);if(!hit)continue;const C=hit.C,h=Math.max(1,q.h),D=C.D;if(q.h>=D)continue;
   if((C.high||(C.type!=='ford'&&!(hit.d<=C.w)))&&q.h<SEA)for(let y=h+1;y<=SEA+1;y++){const b=d[I(lx,y,lz)];if(b===LOG0||b===PLANKS)d[I(lx,y,lz)]=y<=SEA?WATER:A}/* the old low deck goes */
   const inSpan=hit.t>=C.t0-.3&&hit.t<=C.t1+.3,deck=inSpan&&(C.type==='ford'?bridgeCell(x,z):hit.d<=C.w);
   if(deck){for(let y=h+1;y<=SEA+1;y++){const b=d[I(lx,y,lz)];if(b===LOG0||b===PLANKS)d[I(lx,y,lz)]=y<=SEA?WATER:A}
    const fill=(blk)=>{for(let y=h+1;y<D;y++)d[I(lx,y,lz)]=blk},pier=C.piers&&C.piers.some(p=>Math.abs(hit.t-p)<.5);
    if(C.type==='stone'){d[I(lx,D,lz)]=COBBLE;if(pier)fill(BRICK)}
    else if(C.type==='ford'){d[I(lx,SEA+1,lz)]=A;const r=h3(x,333,z);for(let y=h+1;y<=SEA;y++)d[I(lx,y,lz)]=y===SEA?(r<.45?COBBLE:r<.8?STONE:GRAVEL):STONE}
    else{d[I(lx,D,lz)]=PLANKS;if(C.type!=='rope'&&pier&&hit.d>C.w-1.3)fill(LOG0)}
    for(let y=D+1;y<=D+3;y++)if(d[I(lx,y,lz)]!==A&&!BD[d[I(lx,y,lz)]].solid)d[I(lx,y,lz)]=A}
   else if(C.type!=='ford'&&inSpan&&hit.d<C.w+1.6&&q.h<D+1){/* railing side: an invisible stop so you can't walk off the edge */d[I(lx,D+1,lz)]=BARRIER;d[I(lx,D+2,lz)]=BARRIER}}
  c.objs=c.objs||[];for(const C of near){if(!C.decor)C.decor=crossDecor(C)}for(const C of near)for(const o of C.decor)if(o.x>=x0&&o.x<x0+CH&&o.z>=z0&&o.z<z0+CH)c.objs.push(Object.assign({},o))}catch(e){console.error(e)}return c}}
/* the bridge pieces */
{const _do=drawObj;window.drawObj=drawObj=function(o){if(o.t!=='brg')return _do(o);const rng=mkRng(o.v*131+7);X.reset();X.t(o.x,o.y,o.z);X.r(1,o.a||0);
  const ST=cc('#8e877a'),ST2=cc('#a39c8e'),ST3=cc('#6e685e'),WD=cc('#7a5a3a'),WD2=cc('#5e4428'),RP=cc('#b89a68');
  if(o.k==='para'){const s=o.s/2;box(-.2,0,-s,.2,.78,s,lit(ST,.92+rng()*.12));box(-.27,.78,-s-.01,.27,.95,s+.01,ST2);/* mortar line */box(-.205,.38,-s,.205,.42,s,ST3)}
  else if(o.k==='arch'){/* a stone arch ring beneath the deck, faced both sides, with the spandrel walls above it */const r=o.s/2,yc=o.y-r*.95,W=o.w/2;X.t(0,0,0);const N=9;
   for(let i=0;i<=N;i++){const th=Math.PI*i/N,z=-Math.cos(th)*r,y=yc+Math.sin(th)*r;box(-W,y-.02,z-.28,W,y+.34,z+.28,i%2?ST:ST2)}
   for(let i=0;i<6;i++){const z0=-r+i*o.s/6,z1=z0+o.s/6,zm=(z0+z1)/2,yb=yc+Math.sqrt(Math.max(0,r*r-zm*zm))+.3;if(o.y>yb)for(const sd of[-1,1])box(sd>0?W-.2:-W,yb,z0,sd>0?W:-W+.2,o.y,z1,lit(ST,.95))}}
  else if(o.k==='trestle'){/* a log bent under the deck: two raked legs, a cap beam, and X-bracing */const W=o.w/2+.1,hh=o.hh;box(-W-.1,-.32,-.18,W+.1,-.02,.18,WD);for(const sd of[-1,1]){X.push();X.t(sd*W,-.3,0);X.r(2,sd*.08);box(-.14,-hh,-.14,.14,0,.14,WD2);X.pop()}
   const n=Math.max(1,Math.floor(hh/2.4));for(let i=0;i<n;i++){const y0=-.4-i*2.4,y1=y0-2.2;for(const sd of[-1,1]){X.push();X.t(0,(y0+y1)/2,0);X.r(2,sd*Math.atan2(y0-y1,W*2));box(-Math.hypot(W*2,y0-y1)/2,-.06,-.07,Math.hypot(W*2,y0-y1)/2,.06,.07,WD);X.pop()}box(-W,y1-.08,-.08,W,y1+.08,.08,WD2)}}
  else if(o.k==='rail'){const s=o.s/2;box(-.09,-.02,-s-.09,.09,1.08,-s+.09,WD2);box(-.06,.92,-s,.06,1.04,s,WD);if(o.two)box(-.05,.48,-s,.05,.58,s,WD);else{/* a diagonal brace */X.push();X.t(0,.5,0);X.r(0,Math.atan2(.8,o.s));box(-.04,-.05,-s*1.05,.04,.05,s*1.05,WD2);X.pop()}}
  else if(o.k==='post'){const h=o.h||1.6;box(-.13,-1.5,-.13,.13,h,.13,WD2);box(-.15,h-.05,-.15,.15,h+.08,.15,WD);if(o.lash){box(-.16,h-.55,-.16,.16,h-.4,.16,RP);box(-.16,h-1.25,-.16,.16,h-1.12,.16,RP)}}
  else if(o.k==='rope'){/* sagging rope handrail, with ties down to the deck every so often */const s=o.s/2,N=12,pts=[];for(let i=0;i<=N;i++){const t=i/N,z=-s+t*o.s,sag=.55*(1-(2*t-1)**2);pts.push([0,1.25-sag,z])}tube(pts,taper(pts.length,.045,.045),RP,4,rng);
   for(let i=1;i<N;i++){if(i%2)continue;const p=pts[i];box(-.02,0,p[2]-.02,.02,p[1],p[2]+.02,RP)}const p2=pts.map(p=>[p[0],p[1]-.45-.1*Math.sin(p[2]),p[2]]).slice(1,-1);tube(p2,taper(p2.length,.03,.03),lit(RP,.9),4,rng)}
  else if(o.k==='stepstone'){const s=o.s,B=lit(cc('#b8b2a4'),.95+rng()*.2);blob(0,.35,0,s,.42,s*.85,B,rng()*1e4,.22);blob(0,.74,0,s*.82,.08,s*.7,lit(B,1.12),rng()*1e4,.15);blob(0,.05,0,s*1.15,.2,s,lit(B,.7),rng()*1e4,.3)}
  else if(o.k==='boulder'){const s=o.s,B=lit(cc('#7e7a72'),.85+rng()*.3);blob(0,0,0,s,s*.55,s*.85,B,rng()*1e4,.3);if(rng()<.4)blob(s*.4,s*.3,.1,s*.45,s*.35,s*.4,lit(B,1.1),rng()*1e4,.3);if(o.snow)blob(0,s*.4,0,s*.75,s*.18,s*.62,cc('#eef2f4'),rng()*1e4,.2);else if(rng()<.5)blob(.1,s*.42,.1,s*.5,s*.1,s*.4,cc('#6a7a3a'),rng()*1e4,.3)}}}
/* ======================================================================
   FISHING, REWORKED: a casting rod and fishing spots you can see on the water.
   Bubbles rise 5–10 m out from the bank: cast into them for ordinary fish. Big swirling whirlpools sit 30–50 m out
   (take a raft) and hold the big fish, which fight. Hold the mouse (or R) to wind up a cast, let go to throw;
   wait for the float to dip, strike, and reel. The old fixed fishing spots are gone.
   ====================================================================== */
if(!IT.fishing_rod)it('fishing_rod',{n:'Fishing rod',ic:'rod',c:'#8a6a3a',v:40,ex:'A casting rod with a reel. Hold to wind up a cast, release to throw. Cast into bubbles or a whirlpool.'});
HELD3.fishing_rod=function(){X.r(0,-.4);const W=cc('#7a5a34'),Wd=cc('#3a2a16'),C=cc('#c8b080'),M=cc('#7c8288'),Ml=cc('#b0b4ba');const bend=ROD.st==='fight'?(ROD.hold?.5:.25):ROD.st==='bite'?.15:0;
 bar([0,5],[0,-3],.75,.7,C,.75,.7);box(-.8,-3.4,-.8,.8,-2.8,.8,Wd);/* reel */box(.7,-1.6,-1.4,2.6,1.4,1.4,M);box(2.6,-.3,-.3,3.6,.3,.3,Ml);box(.6,-1.8,-1.6,.9,1.6,1.6,Ml);
 const pts=[[0,-3]];for(let i=1;i<=6;i++){const t=i/6;pts.push([-bend*t*t*14,-3-t*30])}for(let i=0;i<6;i++)bar(pts[i],pts[i+1],.5-i*.06,.44-i*.06,i<2?W:lit(W,1.1),.5-i*.06,.44-i*.06);
 for(const i of[2,4,6]){const p=pts[i];box(p[0]-.5,p[1]-.2,-.2,p[0]+.5,p[1]+.2,.2,Ml)}};
const ROD={st:'idle'},FSPOTS2=[];
function rodHeld(){const s=INV[SEL];return!!(s&&s.id==='fishing_rod')}
/* --- where the fish gather --- */
function wetAt(x,z){const q=col(Math.floor(x),Math.floor(z));return q.h<SEA||(q.str&&q.str>q.h)}
function shoreDist(x,z,max){for(let r=1;r<=max;r+=r<12?1:2)for(let i=0;i<16;i++){const a=i/16*TAU;if(!wetAt(x+Math.cos(a)*r,z+Math.sin(a)*r))return r}return max+1}
const SPOTFISH={river:{s:[['trout',5],['grayling',4],['salmon',2]]},lake:{s:[['perch',6],['carp',3],['trout_l',2],['pike',1]],b:[['pike',4],['carp',3],['trout_l',3]]},sea:{s:[['mackerel',6],['cod',3],['anchovies',3]],b:[['tuna',4],['cod',3],['swordfish',2],['shark',1]]}};
function trySpot(){const big=Math.random()<.35,a=Math.random()*TAU,r=big?30+Math.random()*80:10+Math.random()*60,x=P.x+Math.cos(a)*r,z=P.z+Math.sin(a)*r;const W=waterCol(x,z);if(!W)return;
 const pool=SPOTFISH[W.wat][big?'b':'s'];if(!pool)return;if(FSPOTS2.some(s=>Math.hypot(s.x-x,s.z-z)<(big?40:9)))return;const d=shoreDist(x,z,big?54:12);
 if(big?(d<28||d>52||W.depth<4):(W.wat==='river'?d<2:d<4.5)||d>11)return;if(!big&&W.depth<1)return;
 FSPOTS2.push({x,z,y:W.top-.08,big,wat:W.wat,pool,left:big?2+Math.floor(Math.random()*3):3+Math.floor(Math.random()*4),r:big?2.6+Math.random()*.9:1.3,born:performance.now(),seed:Math.random()*100})}
function pickFish(pool){let q=Math.random()*pool.reduce((a,e)=>a+e[1],0);for(const e of pool){q-=e[1];if(q<=0)return e[0]}return pool[0][0]}
/* --- casting --- */
function rodTip(){const f=fwd(),sy=Math.sin(P.yaw),cy=Math.cos(P.yaw);return{x:CAM.x+f.x*1.5+cy*.42,y:CAM.y+f.y*1.5+.6,z:CAM.z+f.z*1.5-sy*.42}}
function rodDown(){if(P.dead||MOD||INVOPEN||DLG)return;if(ROD.st==='idle'){ROD.st='charge';ROD.t0=performance.now();return}
 if(ROD.st==='bite'){ROD.st='hooked';hookFish();return}if(ROD.st==='fight'){ROD.hold=1;return}if(ROD.st==='fly'||ROD.st==='float'){ROD.st='reel';return}}
function rodUp(){if(ROD.st==='charge'){const ch=Math.min(1,(performance.now()-ROD.t0)/1100);const t=rodTip(),f=fwd(),hh=Math.hypot(f.x,f.z)||1,sp=7+ch*15;
  Object.assign(ROD,{st:'fly',bx:t.x,by:t.y,bz:t.z,vx:f.x/hh*sp,vz:f.z/hh*sp,vy:3.5+Math.max(0,f.y)*6+ch*2.5,spot:null});snd('pick');return}if(ROD.st==='fight')ROD.hold=0}
function hookFish(){const s=ROD.spot;if(!s){ROD.st='reel';return}const k=ROD.fv&&ROD.fv.st!=='flee'?ROD.fv.k:pickFish(s.pool),F=FSP[k];ROD.fk=k;ROD.kg=Math.max(.05,F.L*F.L*F.L*9*(.6+Math.random()*.9));
 if(F.L>=.7||s.big){Object.assign(ROD,{st:'fight',prog:.15,ten:0,run:0,runT:performance.now()+1200+Math.random()*1500,hold:1});msg(`Fish on — it's a big one! Hold to reel; ease off when it runs.`,'#048')}else landFish()}
function landFish(){if(ROD.fv)ROD.fv=null;const k=ROD.fk,F=FSP[k],fk=k==='trout_l'?'trout':k,FI=FISH[fk],s=ROD.spot;const ch=Math.max(.3,Math.min(.97,.62+(lv('fishing')-(FI?FI.lvl:1))*.02));
 if(Math.random()<ch||ROD.st==='fight'){if(invFree()>0||invCount('raw_'+fk))invAdd('raw_'+fk,1);else dropLoot(P.x,P.y,P.z,[{id:'raw_'+fk,q:1}],900);addXP('fishing',FI?FI.xp:20);
  const kg=ROD.kg<1?Math.round(ROD.kg*1000)+' g':ROD.kg.toFixed(1)+' kg';msg(`You land a ${kg} ${F.n.toLowerCase()}.`,'#060');snd('splash');if(s){s.left--;if(s.left<=0){s.fade=performance.now();msg(s.big?'The whirlpool settles and the water goes still.':'The bubbles stop — the shoal has moved on.','#555')}}dirty()}
 else msg('It slips the hook and is gone.','#a40');ROD.st='reel'}
addEventListener('mousedown',e=>{if(e.button!==0||!rodHeld()||!document.pointerLockElement||INVOPEN||MOD||CTX||PAUSED||DLG)return;rodDown();e.stopImmediatePropagation();e.preventDefault()},true);
addEventListener('mouseup',e=>{if(e.button!==0||!rodHeld())return;rodUp();e.stopImmediatePropagation()},true);
addEventListener('keydown',e=>{if(e.target&&e.target.tagName==='INPUT')return;if((e.key==='r'||e.key==='R')&&rodHeld()&&!MOD&&!INVOPEN&&!DLG){if(!e.repeat)rodDown();e.stopImmediatePropagation();e.preventDefault()}},true);
addEventListener('keyup',e=>{if((e.key==='r'||e.key==='R')&&rodHeld()){rodUp();e.stopImmediatePropagation()}},true);
/* fight bar */const FBAR=document.createElement('div');FBAR.id='fishbar';FBAR.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:150px;width:260px;display:none;text-align:center;font:600 15px Georgia,serif;color:#f4ead8;text-shadow:0 1px 3px #000;pointer-events:none;z-index:30';
FBAR.innerHTML='<div id="fbT">Reel it in</div><div style="height:8px;margin-top:6px;background:rgba(0,0,0,.45);border:1px solid rgba(255,240,210,.5)"><div id="fbP" style="height:100%;width:0;background:#e8d8a8"></div></div><div style="height:4px;margin-top:3px;background:rgba(0,0,0,.35)"><div id="fbX" style="height:100%;width:0;background:#c84a2a"></div></div>';document.body.appendChild(FBAR);
function rodTick(dt){const now=performance.now();if(!rodHeld()&&ROD.st!=='idle'){ROD.st='idle';FBAR.style.display='none';return}FSPOTS.length=0;
 for(let i=FSPOTS2.length-1;i>=0;i--){const s=FSPOTS2[i];if(Math.hypot(s.x-P.x,s.z-P.z)>170||(s.fade&&now-s.fade>4000))FSPOTS2.splice(i,1)}
 /* a quarter as many as before */if(FSPOTS2.filter(s=>!s.big).length<2||FSPOTS2.filter(s=>s.big).length<1)if(Math.random()<.35)trySpot();
 if(ROD.st==='fly'){ROD.vy-=14*dt;ROD.bx+=ROD.vx*dt;ROD.by+=ROD.vy*dt;ROD.bz+=ROD.vz*dt;const W=waterCol(ROD.bx,ROD.bz),g=Math.max(SEA,col(Math.floor(ROD.bx),Math.floor(ROD.bz)).h)+1;
  if(W&&ROD.by<=W.top-.05){ROD.by=W.top-.05;ROD.st='float';snd('splash');burst(ROD.bx,ROD.by,ROD.bz,'#d8e8f0',6,.05);ROD.spot=FSPOTS2.find(s=>!s.fade&&Math.hypot(s.x-ROD.bx,s.z-ROD.bz)<s.r+.6)||null;ROD.biteT=now+(ROD.spot?(ROD.spot.big?5000+Math.random()*9000:2500+Math.random()*6000):1e12)}
  else if(!W&&ROD.by<=g){ROD.by=g;ROD.st='reel';msg('Your line lands on the bank.','#555')}}
 else if(ROD.st==='float'){if(Math.hypot(ROD.bx-P.x,ROD.bz-P.z)>34){ROD.st='reel';msg('Your line pulls tight and you wind it in.','#555')}else if(now>ROD.biteT&&ROD.spot){ROD.st='bite';ROD.biteEnd=now+(ROD.spot.big?950:1300);snd('splash');burst(ROD.bx,ROD.by,ROD.bz,'#e8f0f4',8,.06);msg('The float dips — strike!','#048')}}
 else if(ROD.st==='bite'){if(now>ROD.biteEnd){ROD.st='float';ROD.biteT=now+3000+Math.random()*6000;msg('It took the bait and swam off.','#a40');if(ROD.fv)ROD.fv.st='flee'}}
 else if(ROD.st==='fight'){const F=FSP[ROD.fk],str=Math.min(1.6,.5+ROD.kg/25);if(now>ROD.runT){ROD.run=!ROD.run;ROD.runT=now+(ROD.run?700+Math.random()*900:1200+Math.random()*1800)}
  if(ROD.hold){if(ROD.run){ROD.ten+=dt*1.2*str;ROD.prog-=dt*.05}else{ROD.prog+=dt*(.32/str);ROD.ten=Math.max(0,ROD.ten-dt*.6)}}else{ROD.ten=Math.max(0,ROD.ten-dt*1.4);ROD.prog-=dt*(ROD.run?.22:.08)*str}
  /* the float gets pulled about */const a=now/400;ROD.bx+=Math.cos(a)*dt*(ROD.run?2:.6);ROD.bz+=Math.sin(a*1.3)*dt*(ROD.run?2:.6);
  FBAR.style.display='block';$('#fbT').textContent=ROD.run?'It runs! Ease off…':'Reel it in';$('#fbP').style.width=Math.max(0,Math.min(1,ROD.prog))*100+'%';$('#fbX').style.width=Math.min(1,ROD.ten)*100+'%';
  if(ROD.ten>=1){FBAR.style.display='none';msg('Snap! The line breaks and it\'s gone.','#a00');ROD.st='idle'}else if(ROD.prog<=0){FBAR.style.display='none';msg('It shakes free and is gone.','#a40');ROD.st='reel'}else if(ROD.prog>=1){FBAR.style.display='none';landFish()}}
 if(ROD.st==='reel'){const t=rodTip();const dx=t.x-ROD.bx,dy=t.y-ROD.by,dz=t.z-ROD.bz,L=Math.hypot(dx,dy,dz);if(L<1.2||ROD.bx==null){ROD.st='idle'}else{const sp=Math.min(L,dt*18);ROD.bx+=dx/L*sp;ROD.by+=dy/L*sp;ROD.bz+=dz/L*sp;const W=waterCol(ROD.bx,ROD.bz);if(W&&ROD.by<W.top-.05)ROD.by=W.top-.05}}
 if(ROD.st!=='fight')FBAR.style.display='none'}
/* --- drawing: the spots, the float and the line --- */
function drawSpots(now){const t=now/1000;for(const s of FSPOTS2){if(Math.hypot(s.x-CAM.x,s.z-CAM.z)>130)continue;const fade=s.fade?Math.max(0,1-(now-s.fade)/4000):Math.min(1,(now-s.born)/2500);if(fade<=0)continue;
  const W_=[.86,.92,.95],F_=[.70,.80,.86];
  if(!s.big){/* bubbles breaking the surface, with rings spreading out */for(let i=0;i<9;i++){const p=(t*.8+i*.37+s.seed)%1,a=i*2.4+s.seed,r=.15+((i*.53)%1)*s.r*.75;if(Math.random()>fade)continue;X.reset();X.t(s.x+Math.cos(a)*r,s.y-.18+p*.24,s.z+Math.sin(a)*r);const z=.05+.07*(1-p);box(-z,-z,-z,z,z,z,W_)}
   for(let j=0;j<2;j++){const p=(t*.45+j*.5+s.seed)%1,R=.3+p*s.r*1.2;if(p>fade)continue;X.reset();X.t(s.x,s.y+.02,s.z);for(let i=0;i<14;i++){const a=i/14*TAU;X.push();X.t(Math.cos(a)*R,0,Math.sin(a)*R);X.r(1,-a);box(-.03,0,-R*.23,.03,.02,R*.23,F_);X.pop()}}}
  else{/* a whirlpool: foam arms spiralling in, a darker eye, bubbles boiling up */X.reset();X.t(s.x,s.y,s.z);X.r(1,-t*1.3);
   for(let arm=0;arm<4;arm++)for(let i=0;i<16;i++){const u=i/16,ang=arm*Math.PI/2+u*4.2,r=s.r*(1-u)+.35,w=.09+.14*(1-u);if(Math.random()>fade&&i%2)continue;X.push();X.t(Math.cos(ang)*r,.03-u*.12,Math.sin(ang)*r);X.r(1,-ang);box(-w,0,-.32,w,.035,.32,u<.5?W_:F_);X.pop()}
   X.reset();X.t(s.x,s.y-.16,s.z);box(-.55,0,-.55,.55,.02,.55,[.10,.20,.26]);for(let i=0;i<7;i++){const p=(t*1.1+i*.29+s.seed)%1,a=i*1.9+t;X.reset();X.t(s.x+Math.cos(a)*.6,s.y-.2+p*.3,s.z+Math.sin(a)*.6);const z=.07+.08*(1-p);box(-z,-z,-z,z,z,z,W_)}}}}
function drawLine(now){if(ROD.st==='idle'||ROD.st==='charge'||ROD.bx==null)return;const t=rodTip(),b={x:ROD.bx,y:ROD.by+(ROD.st==='bite'?-.12*Math.abs(Math.sin(now/60)):ROD.st==='fight'?-.15:Math.sin(now/500)*.02),z:ROD.bz};
 X.reset();const tight=ROD.st==='fight'||ROD.st==='reel'||ROD.st==='hooked';const N=10,pts=[];const L=Math.hypot(b.x-t.x,b.z-t.z);for(let i=0;i<=N;i++){const u=i/N,sag=tight?0:Math.min(1.2,L*.05)*Math.sin(u*Math.PI);pts.push([t.x+(b.x-t.x)*u,t.y+(b.y-t.y)*u-sag,t.z+(b.z-t.z)*u])}
 for(let i=0;i<N;i++){const a=pts[i],c=pts[i+1],dx=c[0]-a[0],dy=c[1]-a[1],dz=c[2]-a[2],l=Math.hypot(dx,dy,dz);X.reset();X.t((a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2);X.r(1,Math.atan2(dx,dz));X.r(0,-Math.atan2(dy,Math.hypot(dx,dz)));box(-.008,-.008,-l/2,.008,.008,l/2,[.92,.92,.88])}
 /* the float: red over white */X.reset();X.t(b.x,b.y,b.z);box(-.07,-.06,-.07,.07,.05,.07,[.95,.95,.92]);box(-.06,.05,-.06,.06,.15,.06,[.85,.18,.12]);box(-.012,.15,-.012,.012,.26,.012,[.2,.2,.2])}
{const _de=drawEntities;window.drawEntities=drawEntities=function(){const r=_de.apply(this,arguments);try{const now=performance.now();const dt=Math.min(.1,(now-(window.__rT||now))/1000);window.__rT=now;rodTick(dt);baitFish(dt,now);drawLine(now)}catch(e){console.error(e)}return r}}
/* /kit includes the rod */{const _rc=runCommand;window.runCommand=runCommand=function(t){const r=_rc(t);if(String(t).trim().toLowerCase()==='/kit'){if(!invCount('fishing_rod'))giveHeld('fishing_rod',1);else{const i=INV.findIndex(q=>q&&q.id==='fishing_rod');if(i>=10){const s=INV[i];INV[i]=null;giveHeld(s.id,0)}}dirty()}return r}}
/* /teleport bridge [stone|timber|plank|rope|ford] — to a random river crossing, on the bank facing across */
{const _rc=runCommand;window.runCommand=runCommand=function(t){const c=String(t).trim().toLowerCase().split(/\s+/);if(!((c[0]==='/teleport'||c[0]==='/tp')&&c[1]==='bridge'))return _rc(t);
 const all=crossings();const L=c[2]?all.filter(C=>C.type===c[2]):all;if(!L.length)return msg(c[2]?`No ${c[2]} crossings. Types: stone, timber, plank, rope, ford.`:'No crossings found yet.','#a40');
 const C=L[Math.floor(Math.random()*L.length)];const x=Math.round(C.ax-C.ux*5),z=Math.round(C.az-C.uz*5);_rc(`/tp ${x} ${z}`);
 const nm={stone:'Stone bridge',timber:'Timber bridge',plank:'Plank footbridge',rope:'Rope bridge',ford:'Rock crossing'}[C.type];setTimeout(()=>{P.yaw=Math.atan2(-C.ux,-C.uz);P.pitch=-.1},60);
 msg(`${nm} — crossing ${all.indexOf(C)+1} of ${all.length}.`,'#060')}}

/* see-through effects drawn after the water: the fishing spots */
function drawFX(){try{EN=0;drawSpots(performance.now());if(!EN)return;gl.useProgram(PE.p);gl.uniform1f(PE.u.uHand,0);gl.bindVertexArray(EVAO);gl.bindBuffer(gl.ARRAY_BUFFER,EVBO);gl.bufferSubData(gl.ARRAY_BUFFER,0,EBUF.subarray(0,EN*9));
 gl.uniform1f(PE.u.uGhost,3);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,EN);gl.depthMask(true);gl.disable(gl.BLEND);gl.uniform1f(PE.u.uGhost,0);EN=0}catch(e){console.error(e)}}
/* a fish comes to the bait: it shows up nearby, circles, closes in and noses at the float before it takes it */
function baitFish(dt,now){const st=ROD.st;if(!(st==='float'||st==='bite'||st==='fight'||st==='hooked')||!ROD.spot){if(ROD.fv&&ROD.fv.st!=='flee')ROD.fv.st='flee'}
 if((st==='float')&&ROD.spot&&!ROD.fv){const a=Math.random()*TAU,r=3+Math.random()*2;ROD.fv={k:pickFish(ROD.spot.pool),x:ROD.bx+Math.cos(a)*r,y:ROD.by-1,z:ROD.bz+Math.sin(a)*r,yaw:0,ph:0,spd:1,ang:a,st:'circle',grow:.85+Math.random()*.4}}
 const f=ROD.fv;if(!f)return;const F=FSP[f.k];if(!F){ROD.fv=null;return}let tx,ty,tz,sp=1.2;const sd=Math.max(.35,F.L*.45);
 if(f.st==='flee'){const a=f.ang;tx=f.x+Math.cos(a)*5;tz=f.z+Math.sin(a)*5;ty=f.y-.3;sp=4;f.fl=(f.fl||0)+dt;if(f.fl>2.5){ROD.fv=null;return}}
 else if(st==='float'){const left=(ROD.biteT-now)/1000;if(left>2.2){f.ang+=dt*.6;const r=1.6+Math.sin(now/900)*.5;tx=ROD.bx+Math.cos(f.ang)*r;tz=ROD.bz+Math.sin(f.ang)*r;ty=ROD.by-.7}else{tx=ROD.bx-Math.cos(f.ang)*sd;tz=ROD.bz-Math.sin(f.ang)*sd;ty=ROD.by-.28;sp=1.6}}
 else{tx=ROD.bx-Math.cos(f.ang)*sd*.6;tz=ROD.bz-Math.sin(f.ang)*sd*.6;ty=ROD.by-.25;sp=st==='fight'?4:2.5}
 const W=waterCol(tx,tz);if(W)ty=Math.max(W.floor+.25,Math.min(ty,W.top-.2));const dx=tx-f.x,dy=ty-f.y,dz=tz-f.z,L=Math.hypot(dx,dy,dz);if(L>.02){const m=Math.min(L,sp*dt);f.x+=dx/L*m;f.y+=dy/L*m;f.z+=dz/L*m;f.yaw+=((((Math.atan2(-dx,-dz)-f.yaw)+Math.PI*3)%TAU)-Math.PI)*Math.min(1,dt*5)}
 f.spd=L>.1?sp*.5:.3;f.ph+=dt*(4+f.spd*8);drawFish({k:'f_'+f.k,x:f.x,y:f.y,z:f.z,yaw:f.yaw,ph:f.ph,spd:f.spd,grow:f.grow})}
/* ======================================================================
   TRAIL CUTTINGS: where a trail runs into a rock step or cliff, the ground along it is cut down into a ramp
   (never steeper than about one block in two), with sloping sides, so the path climbs through a notch instead of
   hitting a wall. Gentle trails are untouched; it only ever cuts, never builds up, and never below the waterline.
   ====================================================================== */
const CARVE={ready:0,grid:new Map(),G:8,n:0,ford:new Set(),fords:0};
{const _col=col;window.col=col=function(x,z){const c=_col(x,z);if(c._cv||!CARVE.ready)return c;c._cv=1;if(c.h<SEA&&CARVE.ford.has(x*65536+z)){c.h=Math.max(c.h,SEA-1);c.ford=1;return c}if(c.h<=SEA)return c;
  /* approaches to a raised bridge: the ground meets the deck — cut down to it, or built up into a ramp, for the last few metres */let fl=-1e9;
  {const hit=crossAt(x+.5,z+.5);if(hit&&hit.C.high&&hit.d<=hit.C.w+1.5){const C=hit.C,o=hit.t<C.t0?C.t0-hit.t:hit.t>C.t1?hit.t-C.t1:0;if(o>0&&o<10)fl=Math.round(C.D-Math.max(0,o-1)*.55-Math.max(0,hit.d-C.w)*.8)}}
  const L=CARVE.grid.get(Math.floor(x/CARVE.G)*100003+Math.floor(z/CARVE.G));let tg=1e9;
  if(L)for(const s of L){const d=Math.hypot(x+.5-s.x,z+.5-s.z);if(d>s.w+14)continue;const t=s.p+Math.max(0,d-s.w-.3)*.5;if(t<tg)tg=t}
  if(fl>-1e9)tg=Math.max(tg,fl);const prot=nearTown(x,z,24)||(typeof inStruct==='function'&&inStruct(x,z));
  if(!prot){if(tg<c.h-.5){const nh=Math.max(SEA+1,Math.floor(tg+.5));if(nh<c.h){c.h0=c.h;c.h=nh;CARVE.n++}}if(fl>c.h&&fl-c.h<6){c.h0=c.h0??c.h;c.h=fl}}return c};
 window.__rawCol=_col}
/* Tideglass Key: put the island town out in open, shallow-ish sea a little off the coast (checked against the finished terrain) */
function placeKey(){const p=PLACES.find(q=>q.id==='tideglass'),S=p&&STRUCTS.find(s=>s.isle);if(!p||!S||p._keyed)return;p._keyed=1;const keep=STRUCTS.filter(s=>s!==S);const all=STRUCTS.slice();STRUCTS.length=0;STRUCTS.push(...keep);CI.clear();
 const ir=mkRng(FIXSEED+913);let best=null,bs=-1e9;for(let k=0;k<6000;k++){const x=Math.round((ir()-.5)*7000),z=Math.round(p.tz+(ir()-.5)*1600);const c=col(x,z);if(c.b!==BIO.OC||c.h>SEA-3||c.h<SEA-40)continue;
  let land=1e9;for(let a=0;a<16&&land>60;a++)for(let r=60;r<=340;r+=20){const q=col(Math.round(x+Math.cos(a/16*TAU)*r),Math.round(z+Math.sin(a/16*TAU)*r));if(q.h>=SEA){land=Math.min(land,r);break}}
  if(land<110||land>340)continue;const sc=-Math.abs(z-p.tz)*.004-Math.abs(land-180)*.01-Math.abs(c.h-(SEA-10))*.03+ir()*.5;if(sc>bs){bs=sc;best={x,z}}}
 STRUCTS.length=0;STRUCTS.push(...all);if(best){p.x=S.x=best.x;p.z=S.z=best.z;p.y=S.y=SEA+3}CI.clear()}
function buildCarve(){if(CARVE.ready||!TRAILS.length)return;placeKey();const raw=window.__rawCol,k=.55;crossings();const deckH=(x,z,h)=>{const hit=crossAt(x,z);return hit&&hit.d<=hit.C.w+.5&&hit.t>=hit.C.t0-.5&&hit.t<=hit.C.t1+.5&&hit.C.high?hit.C.D:h};
 for(const T of TRAILS){if(T.kind==='route')continue;/* the mountain climbing routes are left as they are */const pts=T.pts,S=[];for(let i=0;i+1<pts.length;i++){const[ax,az]=pts[i],[bx,bz]=pts[i+1],L=Math.hypot(bx-ax,bz-az);for(let s=0;s<L;s+=1){const x=ax+(bx-ax)*s/L,z=az+(bz-az)*s/L;S.push({x,z,h:deckH(x,z,Math.max(SEA,raw(Math.floor(x),Math.floor(z)).h))})}}
  if(S.length<2)continue;const p=S.map(s=>s.h);for(let i=1;i<p.length;i++)p[i]=Math.min(p[i],p[i-1]+k);for(let i=p.length-2;i>=0;i--)p[i]=Math.min(p[i],p[i+1]+k);
  const fz=z=>Math.min(1,Math.abs(z)/4600);
  for(let i=0;i<S.length;i++){if(S[i].h-p[i]<1.2||S[i].h-p[i]>5.5)continue;/* only small steps are cut; a deep trench looks wrong, so big drops are left as they are *//* only where the trail actually needs cutting */const s=S[i],w=(T.kind==='route'?1.1:Math.max(.75,T.w0*(1-fz(s.z)*.55)))+.8,o={x:s.x,z:s.z,p:p[i],w};
   const g0x=Math.floor((s.x-w-15)/CARVE.G),g1x=Math.floor((s.x+w+15)/CARVE.G),g0z=Math.floor((s.z-w-15)/CARVE.G),g1z=Math.floor((s.z+w+15)/CARVE.G);
   for(let gx=g0x;gx<=g1x;gx++)for(let gz=g0z;gz<=g1z;gz++){const key=gx*100003+gz;(CARVE.grid.get(key)||CARVE.grid.set(key,[]).get(key)).push(o)}}}
 /* animal paths across rivers: a line of stones laid across the shallows where a vein meets a river */
 try{loadVeins();const addS=(x,z,p,w)=>{const o={x,z,p,w};const g0x=Math.floor((x-w-15)/CARVE.G),g1x=Math.floor((x+w+15)/CARVE.G),g0z=Math.floor((z-w-15)/CARVE.G),g1z=Math.floor((z+w+15)/CARVE.G);for(let gx=g0x;gx<=g1x;gx++)for(let gz=g0z;gz<=g1z;gz++){const key=gx*100003+gz;(CARVE.grid.get(key)||CARVE.grid.set(key,[]).get(key)).push(o)}};
  for(const T of ATRAILS){const P=T.pts,C=[];let prev=null;for(let i=0;i+1<P.length;i++){const[ax,az]=P[i],[bx,bz]=P[i+1],L=Math.hypot(bx-ax,bz-az);for(let s_=0;s_<L;s_+=.7){const x=Math.floor(ax+(bx-ax)*s_/L),z=Math.floor(az+(bz-az)*s_/L);if(prev&&prev[0]===x&&prev[1]===z)continue;prev=[x,z];C.push([x,z,raw(x,z).h<SEA])}}
   for(let i=0;i<C.length;){if(!C[i][2]){i++;continue}let j=i;while(j<C.length&&C[j][2])j++;const run=C.slice(i,j);
    if(run.length<=30&&i>0&&j<C.length&&!nearTown(run[0][0],run[0][1],0)){CARVE.fords++;const m=run[run.length>>1];(CARVE.flist=CARVE.flist||[]).push({x:m[0]+.5,z:m[1]+.5,a:run[0],b:run[run.length-1],n:run.length});
     {const FC=CARVE.fordC=CARVE.fordC||new Set();let pv=null;for(const[x,z]of run){if(pv&&pv[0]!==x&&pv[1]!==z)FC.add(x*65536+pv[1]);/* no diagonal steps: fill the corner */FC.add(x*65536+z);pv=[x,z]}}
     for(const[x,z]of run)for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(Math.abs(dx)+Math.abs(dz)>1)continue;const X_=x+dx,Z_=z+dz,q=raw(X_,Z_);if(q.h<SEA&&!crossAt(X_+.5,Z_+.5))CARVE.ford.add(X_*65536+Z_)}
     /* the banks either side are cut into an easy slope down to the stones, following the path */
     for(const[dir,k0]of[[-1,i-1],[1,j]]){for(let n=0;n<16;n++){const k=k0+dir*n;if(k<0||k>=C.length||C[k][2])break;const[x,z]=C[k],need=SEA+.3+(n+1)*.42;if(raw(x,z).h>need+.6)addS(x+.5,z+.5,need,1.6)}}}
    i=j}}}catch(e){console.error(e)}
 CARVE.ready=1;/* forget heights worked out before the cuttings were known */CI.clear()}
{const _gc=genChunk;window.genChunk=genChunk=function(cx,cz){if(!CARVE.ready)buildCarve();return _gc(cx,cz)}}

{const _gc=genChunk;window.genChunk=genChunk=function(cx,cz){const c=_gc(cx,cz);try{if(!CARVE.ford.size)return c;const x0=cx*CH,z0=cz*CH,d=c.d,I=(lx,y,lz)=>(y*CH+lz)*CH+lx;
  for(let lz=0;lz<CH;lz++)for(let lx=0;lx<CH;lx++){const x=x0+lx,z=z0+lz;if(!CARVE.ford.has(x*65536+z))continue;const r=h3(x,331,z);
   /* a shallow, stony riffle: the river keeps running over it, ankle deep (frozen rivers stay frozen) */const iced=d[I(lx,SEA,lz)]===ICE;if(!iced)d[I(lx,SEA,lz)]=WATER;d[I(lx,SEA-1,lz)]=r<.4?GRAVEL:r<.75?STONE:COBBLE;
   c.objs=c.objs||[];const onPath=CARVE.fordC&&CARVE.fordC.has(x*65536+z);
   if(iced)continue;if(onPath){/* a big stepping stone on every step of the path: solid underfoot, its top just clear of the water; the river runs round and between them */d[I(lx,SEA,lz)]=BARRIER;c.objs.push({t:'brg',k:'stepstone',x:x+.5+(h3(x,345,z)-.5)*.12,y:SEA+.33,z:z+.5+(h3(x,347,z)-.5)*.12,a:h3(x,349,z)*6,v:x*7+z*13,s:.6+h3(x,351,z)*.18})}
   else if(!onPath&&h3(x,337,z)<.22){const s_=.28+h3(x,339,z)*.4;c.objs.push({t:'brg',k:'boulder',x:x+.5,y:SEA+.35,z:z+.5,a:h3(x,341,z)*6,v:x*7+z*13,s:s_,snow:col(x,z).cold})}}}catch(e){console.error(e)}return c}}

/* towns: the paths and animal trails leave them alone */
function townList(){return[{x:0,z:0,r:175}].concat(PLACES.filter(p=>p.id!=='perch'&&p.x!=null).map(p=>({x:p.x,z:p.z,r:95})))}
function nearTown(x,z,m){for(const t of townList())if(Math.hypot(x-t.x,z-t.z)<t.r+(m||0))return true;return false}
/* animal trails go round the towns: where a trail would pass through, it follows the edge of town instead */
{const _lv=loadVeins;window.loadVeins=loadVeins=function(){const V=window.__VEINS;if(V&&!V._tw&&typeof PLACES!=='undefined'&&PLACES.some(p=>p.x!=null)){V._tw=1;const TW=townList().map(t=>Object.assign({},t,{r:t.r+20}));
  V.T=V.T.map(pts=>{/* densify */const D=[];for(let i=0;i+1<pts.length;i++){const[a,b]=pts[i],[c,d]=pts[i+1],L=Math.hypot(c-a,d-b),n=Math.max(1,Math.ceil(L/3));for(let k=0;k<n;k++)D.push([a+(c-a)*k/n,b+(d-b)*k/n])}D.push(pts[pts.length-1]);
   let P=D;for(const t of TW){const inside=q=>Math.hypot(q[0]-t.x,q[1]-t.z)<t.r;if(!P.some(inside))continue;const out=[];let i=0;
    while(i<P.length){if(!inside(P[i])){out.push(P[i]);i++;continue}let j=i;while(j<P.length&&inside(P[j]))j++;if(i===0||j>=P.length){i=j;continue}/* a trail that ends inside town just stops at its edge */
     const a0=Math.atan2((P[Math.max(0,i-1)][1])-t.z,(P[Math.max(0,i-1)][0])-t.x),a1=Math.atan2((P[Math.min(P.length-1,j)][1])-t.z,(P[Math.min(P.length-1,j)][0])-t.x);let da=a1-a0;while(da>Math.PI)da-=TAU;while(da<-Math.PI)da+=TAU;
     const n=Math.max(2,Math.ceil(Math.abs(da)*t.r/4));for(let k=0;k<=n;k++){const a=a0+da*k/n,w=Math.sin(k/n*Math.PI*3)*3;out.push([t.x+Math.cos(a)*(t.r+w),t.z+Math.sin(a)*(t.r+w)])}i=j}P=out}
   if(P===D)return pts;/* thin back out */const R=[P[0]];for(let i=1;i<P.length-1;i++)if(Math.hypot(P[i][0]-R[R.length-1][0],P[i][1]-R[R.length-1][1])>=6)R.push(P[i]);R.push(P[P.length-1]);return R.map(q=>[Math.round(q[0]),Math.round(q[1])])});
  V.H=V.H.filter(h=>!TW.some(t=>Math.hypot(h[0]-t.x,h[1]-t.z)<t.r));/* if the trails were already built from the old lines, build them again */if(VEINS_ON){VEINS_ON=false;ATRAILS.length=0;ATGRID.clear();HOTSPOTS.length=0}}return _lv()}}

/* /teleport crossing — to a random place where an animal path crosses water on stones */
{const _rc=runCommand;window.runCommand=runCommand=function(t){const c=String(t).trim().toLowerCase().split(/\s+/);if(!((c[0]==='/teleport'||c[0]==='/tp')&&(c[1]==='crossing'||c[1]==='ford'||c[1]==='animal')))return _rc(t);
 if(!CARVE.ready)buildCarve();const L=CARVE.flist||[];if(!L.length)return msg('No animal crossings found.','#a40');const F=L[Math.floor(Math.random()*L.length)];
 const dx=F.b[0]-F.a[0],dz=F.b[1]-F.a[1],l=Math.hypot(dx,dz)||1;const x=Math.round(F.a[0]-dx/l*4),z=Math.round(F.a[1]-dz/l*4);_rc(`/tp ${x} ${z}`);setTimeout(()=>{P.yaw=Math.atan2(-dx,-dz);P.pitch=-.15},60);
 msg(`Animal crossing ${L.indexOf(F)+1} of ${L.length} — ${F.n} m of stones across the water.`,'#060')}}
/* ======================================================================
   ANIMAL SOUNDS: every animal has its own voice, synthesised (no recordings) — five takes per species, so the same
   animal never sounds quite the same twice. They call now and then when you're near, sound the alarm when they bolt,
   cry out when hit and when they die. Sounds come from where the animal is (left/right) and fade with distance.
   ====================================================================== */
const ASND={cache:new Map(),busy:0,SR:22050};
function aRender(dur,fn){const c=new OfflineAudioContext(1,Math.ceil(dur*ASND.SR),ASND.SR);const out=c.createGain();out.gain.value=.9;out.connect(c.destination);fn(c,out);return c.startRendering()}
/* one voiced syllable: an oscillator with a pitch contour, vibrato/FM, a filter and an envelope */
function syl(c,dst,o){const t0=o.t||0,d=o.d,os=c.createOscillator();os.type=o.w||'sawtooth';const F=o.f;os.frequency.setValueAtTime(F[0][1],t0);for(const[k,v]of F.slice(1))os.frequency.linearRampToValueAtTime(Math.max(20,v),t0+k*d);
 if(o.vib){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=o.vib[0];lg.gain.value=o.vib[1];l.connect(lg);lg.connect(os.frequency);l.start(t0);l.stop(t0+d+.05)}
 if(o.fm){const m=c.createOscillator(),mg=c.createGain();m.frequency.value=F[0][1]*o.fm[0];mg.gain.value=F[0][1]*o.fm[1];m.connect(mg);mg.connect(os.frequency);m.start(t0);m.stop(t0+d+.05)}
 let n=os;for(const fl of(o.filt?(Array.isArray(o.filt[0])?o.filt:[o.filt]):[])){const b=c.createBiquadFilter();b.type=fl[0];b.frequency.value=fl[1];b.Q.value=fl[2]||1;n.connect(b);n=b}
 const g=c.createGain(),pk=o.g||.3,a=o.a||.08;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(pk,t0+a*d);if(o.trem){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=o.trem[0];lg.gain.value=pk*o.trem[1];l.connect(lg);lg.connect(g.gain);l.start(t0);l.stop(t0+d)}
 g.gain.setValueAtTime(pk,t0+d*(o.h||.6));g.gain.exponentialRampToValueAtTime(.001,t0+d);n.connect(g);g.connect(dst);os.start(t0);os.stop(t0+d+.02)}
/* a breath of noise through a filter */
function aNz(c,dst,o){const d=o.d,t0=o.t||0,b=c.createBuffer(1,Math.ceil(d*ASND.SR)+1,ASND.SR),a=b.getChannelData(0);let lp=0;for(let i=0;i<a.length;i++){const w=Math.random()*2-1;lp=o.brown?lp*.96+w*.04:w;a[i]=o.brown?lp*6:w}
 const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type=o.ft||'bandpass';f.frequency.setValueAtTime(o.f||1000,t0);if(o.f2)f.frequency.linearRampToValueAtTime(o.f2,t0+d);f.Q.value=o.q||1;
 const g=c.createGain(),pk=o.g||.2;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(pk,t0+(o.a||.1)*d);g.gain.setValueAtTime(pk,t0+d*(o.h||.5));g.gain.exponentialRampToValueAtTime(.001,t0+d);s.connect(f);f.connect(g);g.connect(dst);s.start(t0)}
/* the voices. p = pitch scale, r = random for this take */
const VOX={
 roar(c,o,p,r){const d=1+r()*.8,f=85*p;syl(c,o,{d,w:'sawtooth',f:[[0,f*.8],[.3,f*1.25],[1,f*.7]],vib:[7+r()*4,f*.08],filt:[['lowpass',700*p,1.5]],g:.5,a:.2});aNz(c,o,{d,f:400*p,q:.7,g:.35,a:.25,brown:1});syl(c,o,{d,w:'square',f:[[0,f*.5],[1,f*.4]],filt:['lowpass',300,1],g:.2,a:.3})},
 growl(c,o,p,r){const d=.7+r()*.6,f=70*p;syl(c,o,{d,w:'sawtooth',f:[[0,f],[1,f*.9]],trem:[18+r()*10,.7],filt:['lowpass',500*p,2],g:.45,a:.15});aNz(c,o,{d,f:300*p,g:.25,brown:1,a:.2})},
 scream(c,o,p,r){const d=.9+r()*.6,f=620*p;syl(c,o,{d,w:'sawtooth',f:[[0,f*.7],[.15,f*1.2],[1,f*.55]],vib:[9,f*.04],filt:[['bandpass',1400*p,1.2]],g:.4,a:.08});aNz(c,o,{d,f:2200*p,q:1.5,g:.12})},
 howl(c,o,p,r){if(r()<.3){/* yips */const n=3+Math.floor(r()*4);for(let i=0;i<n;i++)syl(c,o,{t:i*.17,d:.13,w:'triangle',f:[[0,900*p],[1,600*p]],filt:['bandpass',1200*p,2],g:.35});return}
  const d=1.8+r()*1.4,f=(330+r()*120)*p;syl(c,o,{d,w:'sine',f:[[0,f*.8],[.2,f*1.25],[.7,f*1.2],[1,f*.75]],vib:[5,f*.015],g:.45,a:.25,h:.7});syl(c,o,{d,w:'triangle',f:[[0,f*1.6],[.2,f*2.5],[.7,f*2.4],[1,f*1.5]],g:.08,a:.3})},
 bark(c,o,p,r){const n=1+Math.floor(r()*3);for(let i=0;i<n;i++){const t=i*(.32+r()*.15);syl(c,o,{t,d:.16+r()*.08,w:'sawtooth',f:[[0,800*p],[.4,950*p],[1,480*p]],filt:[['bandpass',1300*p,1.5]],g:.4,a:.05,h:.3});aNz(c,o,{t,d:.12,f:1800*p,g:.12})}},
 scream2(c,o,p,r){/* fox scream */const d=.5+r()*.4;syl(c,o,{d,w:'sawtooth',f:[[0,700*p],[.3,1300*p],[1,600*p]],filt:['bandpass',1600*p,2],g:.35,vib:[25,40]});aNz(c,o,{d,f:2500*p,g:.1})},
 bleat(c,o,p,r){const n=r()<.4?2:1;for(let i=0;i<n;i++){const d=.45+r()*.35,f=(320+r()*80)*p;syl(c,o,{t:i*(d+.12),d,w:'sawtooth',f:[[0,f],[.3,f*1.08],[1,f*.85]],trem:[8+r()*4,.65],filt:[['bandpass',1100*p,2.5],['lowpass',2500,1]],g:.4,a:.1})}},
 moo(c,o,p,r){const d=1.2+r()*.8,f=(105+r()*25)*p;syl(c,o,{d,w:'sawtooth',f:[[0,f*.85],[.25,f*1.15],[.8,f*1.05],[1,f*.8]],filt:[['lowpass',650*p,3],['peaking',900,2]],vib:[4,2],g:.5,a:.25});aNz(c,o,{d:.3,t:d-.25,f:500,g:.08})},
 low(c,o,p,r){/* moose / musk ox: long nasal moan or grunts */if(r()<.5){const n=2+Math.floor(r()*3);for(let i=0;i<n;i++)syl(c,o,{t:i*.55,d:.35,w:'sawtooth',f:[[0,90*p],[1,70*p]],filt:['lowpass',420,2],g:.45,a:.1});return}
  const d=1.4+r()*1.2;syl(c,o,{d,w:'sawtooth',f:[[0,140*p],[.3,190*p],[1,110*p]],filt:[['bandpass',500*p,2.5]],vib:[5,4],g:.5,a:.3})},
 deer(c,o,p,r){const k=r();if(k<.4){/* snort / alarm blow */aNz(c,o,{d:.35,f:900,f2:500,q:.8,g:.35,a:.05});return}if(k<.7){/* bark */syl(c,o,{d:.2,w:'sawtooth',f:[[0,500*p],[1,350*p]],filt:['bandpass',900,1.5],g:.4,a:.04,h:.3});aNz(c,o,{d:.18,f:1500,g:.15});return}
  /* bleat / bugle */const d=.6+r()*.8;syl(c,o,{d,w:'sine',f:[[0,700*p],[.3,1400*p],[.8,1300*p],[1,600*p]],vib:[6,20],g:.35,a:.2});syl(c,o,{d,w:'sawtooth',f:[[0,350*p],[1,300*p]],filt:['lowpass',800,1],g:.12})},
 neigh(c,o,p,r){if(r()<.35){aNz(c,o,{d:.5,f:700,q:.6,g:.35,a:.05,brown:0});return}/* snort */const d=1.1+r()*.5,f=850*p;syl(c,o,{d,w:'sawtooth',f:[[0,f*.8],[.1,f*1.3],[1,f*.4]],vib:[16+r()*6,f*.08],filt:[['bandpass',1400*p,1.5]],g:.4,a:.06});syl(c,o,{d,w:'square',f:[[0,f*.4],[1,f*.2]],vib:[16,30],filt:['lowpass',800,1],g:.12})},
 grunt(c,o,p,r){const n=2+Math.floor(r()*5);for(let i=0;i<n;i++){const t=i*(.18+r()*.12);syl(c,o,{t,d:.14+r()*.08,w:'sawtooth',f:[[0,110*p],[1,85*p]],filt:['lowpass',600*p,3],g:.45,a:.1,h:.3});aNz(c,o,{t,d:.12,f:500*p,g:.2,brown:1})}},
 squeal(c,o,p,r){const d=.4+r()*.3;syl(c,o,{d,w:'sawtooth',f:[[0,900*p],[.4,1400*p],[1,800*p]],filt:['bandpass',1800*p,2],g:.35,vib:[30,60]})},
 squeak(c,o,p,r){const n=1+Math.floor(r()*4);for(let i=0;i<n;i++)syl(c,o,{t:i*(.09+r()*.08),d:.05+r()*.05,w:'sine',f:[[0,(2600+r()*1600)*p],[1,(1800+r()*1200)*p]],g:.3,a:.1})},
 hiss(c,o,p,r){const d=.7+r()*.7;aNz(c,o,{d,ft:'highpass',f:2500*p,q:.5,g:.35,a:.15,h:.7})},
 cat(c,o,p,r){if(r()<.4){aNz(c,o,{d:.6,ft:'highpass',f:2000,g:.3,a:.05});return}const d=.6+r()*.5,f=180*p;syl(c,o,{d,w:'sawtooth',f:[[0,f],[.5,f*1.3],[1,f*.8]],trem:[22,.6],filt:['lowpass',900*p,2],g:.4,a:.15});aNz(c,o,{d,f:600,g:.15,brown:1})},
 howler(c,o,p,r){const d=1.8+r()*1.2,f=140*p;syl(c,o,{d,w:'sawtooth',f:[[0,f],[.5,f*1.15],[1,f*.9]],trem:[3+r()*2,.6],filt:[['bandpass',500,1.2]],g:.5,a:.2});aNz(c,o,{d,f:450,g:.3,brown:1,a:.2})},
 chitter(c,o,p,r){const n=3+Math.floor(r()*6);for(let i=0;i<n;i++)syl(c,o,{t:i*(.07+r()*.06),d:.06+r()*.05,w:'square',f:[[0,(1400+r()*900)*p],[1,(1100+r()*600)*p]],filt:['bandpass',2200,2],g:.22,a:.15})},
 whistle(c,o,p,r){const n=2+Math.floor(r()*4);for(let i=0;i<n;i++)syl(c,o,{t:i*.13,d:.11,w:'sine',f:[[0,1800*p],[.5,2200*p],[1,1700*p]],g:.3,a:.1})},
 seal(c,o,p,r){const n=1+Math.floor(r()*3);for(let i=0;i<n;i++)syl(c,o,{t:i*.4,d:.3,w:'sawtooth',f:[[0,300*p],[.5,380*p],[1,250*p]],filt:['bandpass',700,2],g:.4,a:.1})},
 whale(c,o,p,r){const d=2.5+r()*2,f=(55+r()*30)*p;syl(c,o,{d,w:'sine',f:[[0,f],[.4,f*1.6],[1,f*.8]],vib:[2,3],g:.6,a:.3,h:.6});syl(c,o,{d,w:'triangle',f:[[0,f*2],[.4,f*3.1],[1,f*1.6]],g:.12,a:.35})},
 orca(c,o,p,r){const d=.6+r()*.8;syl(c,o,{d,w:'sine',f:[[0,1200*p],[.3,2400*p],[.6,1600*p],[1,2800*p]],g:.35,a:.1});if(r()<.5)for(let i=0;i<6;i++)aNz(c,o,{t:d+i*.04,d:.02,f:4000,g:.2})},
 song(c,o,p,r){const n=4+Math.floor(r()*8);let t=0;for(let i=0;i<n;i++){const f=(2200+r()*2600)*p,d=.05+r()*.09;syl(c,o,{t,d,w:'sine',f:[[0,f],[1,f*(.7+r()*.6)]],g:.22,a:.15,vib:r()<.3?[40,200]:null});t+=d+r()*.04}},
 caw(c,o,p,r){const n=1+Math.floor(r()*3);for(let i=0;i<n;i++){const t=i*(.38+r()*.1);syl(c,o,{t,d:.26,w:'sawtooth',f:[[0,480*p],[.3,560*p],[1,380*p]],filt:[['bandpass',1200*p,1.5]],g:.4,a:.05,fm:[1.5,.4]});aNz(c,o,{t,d:.22,f:1600,g:.15})}},
 raptor(c,o,p,r){const d=.6+r()*.5,f=2100*p;syl(c,o,{d,w:'sawtooth',f:[[0,f],[.15,f*1.08],[1,f*.62]],filt:[['bandpass',f,3]],g:.3,a:.04,vib:[30,f*.02]});if(r()<.5)syl(c,o,{t:d+.1,d:d*.7,w:'sawtooth',f:[[0,f*.95],[1,f*.6]],filt:['bandpass',f,3],g:.25,a:.04})},
 condor(c,o,p,r){aNz(c,o,{d:.6+r()*.4,f:1500,q:.6,g:.3});if(r()<.5)syl(c,o,{d:.4,w:'sawtooth',f:[[0,250],[1,180]],filt:['lowpass',600,1],g:.2})},
 hoot(c,o,p,r){const n=1+Math.floor(r()*3);for(let i=0;i<n;i++)syl(c,o,{t:i*(.55+r()*.15),d:.35+r()*.15,w:'sine',f:[[0,360*p],[.3,390*p],[1,330*p]],g:.45,a:.3,h:.5})},
 quack(c,o,p,r){const n=2+Math.floor(r()*4);for(let i=0;i<n;i++)syl(c,o,{t:i*(.22-i*.015),d:.15,w:'sawtooth',f:[[0,330*p],[1,260*p]],filt:[['bandpass',1000*p,4],['lowpass',2000,1]],g:.4,a:.05,trem:[60,.3]})},
 gull(c,o,p,r){const n=2+Math.floor(r()*5);for(let i=0;i<n;i++){const f=(1300-i*60)*p;syl(c,o,{t:i*.23,d:i===0?.45:.17,w:'sawtooth',f:[[0,f*.8],[.3,f],[1,f*.7]],filt:['bandpass',f*1.3,2],g:.3,a:.1})}},
 squawk(c,o,p,r){const n=1+Math.floor(r()*3);for(let i=0;i<n;i++){const t=i*.32;syl(c,o,{t,d:.25,w:'square',f:[[0,900*p],[.5,1100*p],[1,700*p]],filt:['bandpass',1800*p,1.2],g:.35,a:.04,fm:[2.1,.8]});aNz(c,o,{t,d:.22,f:2600,g:.15})}},
 croak(c,o,p,r){syl(c,o,{d:.4+r()*.3,w:'sawtooth',f:[[0,160*p],[1,120*p]],trem:[35,.8],filt:['bandpass',700,1.5],g:.45,a:.05})},
 cluck(c,o,p,r){const n=2+Math.floor(r()*5);for(let i=0;i<n;i++)syl(c,o,{t:i*(.12+r()*.1),d:.08,w:'sawtooth',f:[[0,380*p],[1,280*p]],filt:['bandpass',900*p,2],g:.35,a:.1});if(r()<.25)syl(c,o,{t:n*.2,d:.45,w:'sawtooth',f:[[0,500*p],[.6,750*p],[1,520*p]],filt:['bandpass',1300*p,2],g:.3})},
 drum(c,o,p,r){/* grouse drumming: low thumps speeding up */let t=0,gap=.5;for(let i=0;i<10;i++){syl(c,o,{t,d:.12,w:'sine',f:[[0,70],[1,55]],g:.45,a:.1});t+=gap;gap*=.78}},
 click(c,o,p,r){const n=3+Math.floor(r()*5);for(let i=0;i<n;i++)aNz(c,o,{t:i*(.05+r()*.06),d:.02,ft:'highpass',f:3000,g:.25,a:.2})},
 splash(c,o,p,r){aNz(c,o,{d:.4+r()*.3,f:1200*p,f2:500,q:.5,g:.35,a:.03})},
 croc(c,o,p,r){syl(c,o,{d:1+r()*.6,w:'sawtooth',f:[[0,45*p],[1,40*p]],trem:[14,.8],filt:['lowpass',250,2],g:.55,a:.2});aNz(c,o,{d:.8,f:200,g:.25,brown:1})}};
/* who sounds like what (voice, pitch) */
const AVOX={grizzly:['roar',.9],oldgrizzly:['roar',.75],specbear:['roar',1.15],polar:['roar',.85],whitemaw:['roar',.7],bear:['roar',1],jaguar:['cat',.8],puma:['scream',1],ocelot:['cat',1.4],lynx:['cat',1.2],wolverine:['growl',1.4],
 wolf:['howl',1],longtooth:['howl',.85],manedwolf:['bark',.7],fox:['bark',1],arcticfox:['bark',1.15],andeanfox:['bark',1.05],
 sheep:['bleat',1],goat:['bleat',.85],guanaco:['whistle',.8],vicuna:['whistle',1.05],cow:['moo',1],hcattle:['moo',.9],muskox:['low',.8],moose:['low',1],
 deer:['deer',1],marshdeer:['deer',.95],reindeer:['grunt',.9],horse:['neigh',1],boar:['grunt',1],peccary:['grunt',1.3],tapir:['whistle',1.3],capybara:['click',1],
 hare:['squeak',1],viscacha:['squeak',.9],beaver:['grunt',1.8],coati:['chitter',1],howler:['howler',1],capuchin:['chitter',1.2],anteater:['grunt',1.4],
 snake:['hiss',1],anaconda:['hiss',.8],rivercoil:['hiss',.7],caiman:['croc',1],seal:['seal',1],whale:['whale',1],orca:['orca',1],
 eagle:['raptor',1],condor:['condor',1],owl:['hoot',1],macaw:['squawk',1],toucan:['squawk',1.2],jabiru:['croak',1],pheasant:['cluck',1.2],grouse:['drum',1],ptarmigan:['croak',1.6],blackcrown:['raptor',.85],
 songbird:['song',1],raven:['caw',1],duck:['quack',1],heron:['croak',.9],gull:['gull',1],chicken:['cluck',1],rat:['squeak',1.2],crab:['click',1],scorpion:['click',1.3]};
function voiceFor(k){if(AVOX[k])return AVOX[k];if(k.startsWith('f_'))return['splash',1];const A=ANIM[k];if(A&&A.base==='chicken')return['cluck',1];return['grunt',1]}
const VDUR={roar:2.4,growl:1.6,scream:1.8,howl:3.4,bark:1.4,scream2:1,bleat:1.9,moo:2.2,low:2.8,deer:1.6,neigh:1.8,grunt:1.6,squeal:.8,squeak:.8,hiss:1.5,cat:1.3,howler:3.2,chitter:1.2,whistle:1,seal:1.4,whale:5,orca:2,song:1.8,caw:1.4,raptor:1.8,condor:1.2,hoot:2.2,quack:1.4,gull:1.8,squawk:1.2,croak:.9,cluck:1.6,drum:3,click:.8,splash:.9,croc:1.8};
/* every take brought to the same loudness, so a quiet howl and a loud roar both carry */function aNorm(b){const a=b.getChannelData(0);let pk=0;for(const x of a)pk=Math.max(pk,Math.abs(x));if(pk>0){const k=.85/pk;for(let i=0;i<a.length;i++)a[i]*=k}return b}
function aBuf(k,v,kind){const key=k+'|'+v+'|'+kind;const c=ASND.cache.get(key);if(c)return c==='p'?null:c;ASND.cache.set(key,'p');const[vo,pm]=voiceFor(k),sz=(ANIM[k]&&ANIM[k].sc)||1;
 let p=pm*(kind==='hurt'?1.25:kind==='die'?.8:kind==='alarm'?1.1:1);const r=mkRng((k.length*977+v*131+(kind==='idle'?0:kind.length*7))|0);
 const voice=kind==='hurt'&&!['splash','click','hiss','song'].includes(vo)?(['roar','growl','cat','croc','moo','low'].includes(vo)?'growl':['bark','howl','scream'].includes(vo)?'scream2':['grunt','neigh','deer','bleat'].includes(vo)?'squeal':vo):vo;
 aRender(VDUR[voice]+(voice==='song'?1:.4),(c,o)=>VOX[voice](c,o,p*(.92+r()*.16),r)).then(b=>{aNorm(b);ASND.cache.set(key,b)}).catch(()=>ASND.cache.delete(key));return null}
/* play: positioned left/right and faded with distance */
function animalSound(m,kind){try{if(!SET.snd||!m||!ANIM[m.k]&&!m.fish)return;if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state!=='running')return;const k=m.k,[vo]=voiceFor(k);
 const R=vo==='whale'?260:vo==='howl'||vo==='roar'||vo==='howler'||vo==='raptor'?120:m.fish?25:70,dx=m.x-P.x,dz=m.z-P.z,dy=(m.y||0)-P.y,d=Math.hypot(dx,dy,dz);if(d>R)return;
 if(ASND.busy>=5&&kind==='idle')return;const v=Math.floor(Math.random()*(kind==='idle'?5:2)),b=aBuf(k,v,kind==='idle'?'idle':kind);if(!b)return;
 const s=AC.createBufferSource();s.buffer=b;s.playbackRate.value=Math.min(1.25,Math.max(.75,1/Math.pow(m.grow||1,.35)));const g=AC.createGain(),f=1-d/R;g.gain.value=Math.min(.9,(kind==='idle'?.55:.8)*f*f*(vo==='whale'?1.2:1));
 const pn=AC.createStereoPanner?AC.createStereoPanner():null;const rel=Math.atan2(dx,dz)-Math.atan2(-Math.sin(P.yaw),-Math.cos(P.yaw));if(pn){pn.pan.value=Math.max(-1,Math.min(1,-Math.sin(rel)*.85));s.connect(g);g.connect(pn);pn.connect(AC.destination)}else{s.connect(g);g.connect(AC.destination)}
 ASND.busy++;s.onended=()=>ASND.busy--;s.start()}catch(e){}}
/* when they call: now and then while you're near; when they bolt; when they're hit */
function soundTick(){const now=performance.now();if(!SET.snd)return;for(const m of MOBS){if(!m.alive||m.lie)continue;const A=ANIM[m.k];if(!A&&!m.fish)continue;const d=Math.abs(m.x-P.x)+Math.abs(m.z-P.z);if(d>300)continue;
  if(m.fleeT&&m.fleeT>now&&m._sFl!==m.fleeT){m._sFl=m.fleeT;if(Math.random()<.6)animalSound(m,'alarm')}
  if(m.flash&&m._sHit!==m.flash&&now-m.flash<300){m._sHit=m.flash;if(m.hp>0)animalSound(m,'hurt')}
  if(m.fish)continue;/* fish only splash when they're hit or die */if(!m._sT){m._sT=now+3000+Math.random()*20000;continue}
  if(now>m._sT){const[vo]=voiceFor(m.k);const base=vo==='song'?7:vo==='whale'?25:['howl','roar','raptor','hoot'].includes(vo)?40:['grunt','cluck','chitter','squeak','click'].includes(vo)?14:24;
   m._sT=now+(base*(.6+Math.random()*.9))*1000;if(vo==='howl'&&DAY>.6&&Math.random()<.6)continue;/* wolves howl mostly at night */if(vo==='hoot'&&DAY>.5&&Math.random()<.7)continue;if(vo==='song'&&DAY<.3&&Math.random()<.8)continue;animalSound(m,'idle')}}}
{const _k=killM;window.killM=killM=function(m){try{if(m&&(ANIM[m.k]||m.fish))animalSound(m,'die')}catch(e){}return _k(m)}}
setInterval(()=>{try{soundTick()}catch(e){}},250);
/* warm the cache a little: renders the nearby species' takes in the background so the first call isn't silent */
setInterval(()=>{try{if(!SET.snd||typeof OfflineAudioContext==='undefined')return;let n=0;for(const m of MOBS){if(!m.alive||(!ANIM[m.k]&&!m.fish)||Math.abs(m.x-P.x)+Math.abs(m.z-P.z)>200)continue;for(let v=0;v<5&&n<3;v++)if(!ASND.cache.has(m.k+'|'+v+'|idle')){aBuf(m.k,v,'idle');n++}for(const kd of['hurt','die','alarm'])for(let v=0;v<2&&n<4;v++)if(!ASND.cache.has(m.k+'|'+v+'|'+kd)){aBuf(m.k,v,kd);n++}if(n>=3)break}}catch(e){}},700);
/* no trees standing in a footpath or on an animal trail (animals were getting caught on them) */
{const _gc=genChunk;window.genChunk=genChunk=function(cx,cz){const c=_gc(cx,cz);try{if(c.objs&&c.objs.length){if(typeof loadVeins==='function')loadVeins();c.objs=c.objs.filter(o=>{if(o.t!=='tree'&&o.t!=='bush')return true;const x=Math.floor(o.x),z=Math.floor(o.z);
  if(onTrail(x,z,1)||onTrail(x+1,z,1)||onTrail(x-1,z,1)||onTrail(x,z+1,1)||onTrail(x,z-1,1))return false;if(trailNear(o.x,o.z,2.8))return false;return true})}}catch(e){console.error(e)}return c}}
