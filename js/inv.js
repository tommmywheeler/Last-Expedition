/* ================= inventory window (loaded after ui.js) =================
   equipment row (head, body, legs, feet, quiver + arrows) · 5×4 loot bag · three log stacks · hotbar row.
   Slots 1–6 hold the fixed tools. Hover an item and press 1–0 to swap it into that hotbar slot. */
(function(){
const css=`
#invwin .iw{width:auto!important;min-width:0!important;background:rgba(22,18,13,.96)!important;border:1px solid #6a5634!important;border-radius:8px!important;box-shadow:0 8px 30px rgba(0,0,0,.6)!important;padding:0!important}
#invwin header{font:16px 'RSB','RS',sans-serif!important;color:#f0e0b8!important;background:none!important;border-bottom:1px solid rgba(200,160,90,.25)!important;padding:8px 12px!important;display:flex;align-items:center;gap:10px}
#invwin header{display:flex!important}#invwin header small{display:none}#invwin header .coins{margin-left:auto;font:13px 'RS',sans-serif;color:#ffd880;display:flex;align-items:center;gap:4px}#invwin header .coins img{width:18px;height:18px}
#invwin header button{margin-left:8px}
#invwin .iwb2{padding:10px 12px 12px;display:grid;grid-template-columns:auto auto;grid-template-areas:'eq lg' 'bag lg' 'hb hb';gap:12px 18px;align-items:start}
#invwin h4{font:12px 'RS',sans-serif;color:#b8a070;margin:0 0 5px;letter-spacing:.04em;text-transform:uppercase}
#invwin .eqrow,#invwin .bag,#invwin .logs,#invwin .hbr{display:grid;gap:4px}
#invwin .eqrow{grid-template-columns:repeat(5,44px) 14px 44px}
#invwin .bag{grid-template-columns:repeat(5,44px)}
#invwin .logs{grid-template-columns:44px}
#invwin .hbr{grid-template-columns:repeat(5,44px) 10px repeat(5,44px)}
#invwin .ws,#invwin .eqs,#invwin .st{width:44px!important;height:44px!important;box-sizing:border-box;border-radius:5px!important;background:rgba(60,48,32,.55)!important;border:1px solid rgba(160,130,80,.35)!important;position:relative;display:flex;align-items:center;justify-content:center}
#invwin .ws img,#invwin .eqs img,#invwin .st img{width:38px;height:38px;image-rendering:pixelated}
#invwin .eqs span,#invwin .st span.e{font:10px 'RS',sans-serif;color:#8a7a5a;text-transform:capitalize}
#invwin .q,#invwin .st b{position:absolute;right:3px;bottom:1px;font:11px 'RSB','RS',sans-serif;color:#fff;text-shadow:1px 1px 0 #000}
#invwin .fx{background:rgba(80,62,38,.7)!important;border-color:rgba(200,160,90,.5)!important}
#invwin .fx::after{content:'';position:absolute;left:3px;top:3px;width:5px;height:5px;border-radius:1px;background:#c8a050;opacity:.6}
#invwin .ws.sel{box-shadow:inset 0 0 0 2px #f0e0b8!important}
#invwin .st.empty img{opacity:.25;filter:grayscale(1)}
#invwin .side{display:flex;gap:14px}
#invwin .stats{font:12px 'RS',sans-serif;color:#c8b48a;margin-top:8px;line-height:17px}#invwin .stats b{color:#ffd890;float:right;margin-left:12px}
#invwin .vh,#invwin .ws:hover,#invwin .st:hover,#invwin .eqs:hover{border-color:#e8c878!important}
#ctx{position:fixed!important;left:50%!important;top:50%!important;transform:translate(-50%,-50%);min-width:290px;background:rgba(22,18,13,.97)!important;border:1px solid #8a7040!important;border-radius:8px!important;box-shadow:0 10px 34px rgba(0,0,0,.65)!important;padding:8px!important;font:19px 'RS',sans-serif!important}
#ctx .h,#ctx>div:first-child:not(.o){font:18px 'RSB','RS',sans-serif!important;color:#e8c878!important;background:none!important;border-bottom:1px solid rgba(200,160,90,.25)!important;padding:4px 8px 7px!important;margin-bottom:4px}
#ctx .o{padding:10px 14px!important;border-radius:5px;color:#f0e4c8!important;background:none!important}
#ctx .o .kn{display:inline-block;width:24px;font-style:normal;font-size:15px;color:#a08858!important}
#ctx .o.on,#ctx .o:hover,#ctx .o.vh{background:rgba(200,160,90,.18)!important;color:#fff!important}
#hb .hs .aq{position:absolute;left:3px;bottom:1px;font:10px 'RSB','RS',sans-serif;color:#ffe0a0;text-shadow:1px 1px 0 #000}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const iw=$('#invwin .iw');
iw.innerHTML=`<header><span class="tt">Inventory</span><button aria-label="Close">✕</button></header>
<div class="iwb2">
 <div style="grid-area:bag"><h4>Loot Bag</h4><div class="bag" id="iwbag"></div></div>
 <div style="grid-area:eq"><h4>Equipment</h4><div class="eqrow" id="iweq2"></div></div>
 <div style="grid-area:lg" class="lgq"><div class="logs" id="iwlogs"></div><div class="r3"><div class="eqs cps" id="iwcoin" title="Coin pouch"><img src="icons/loot/coin-pouch.png" alt=""><b></b></div><div class="qv" id="iwqv"></div></div><div class="stats" id="iwst2"></div></div>
 <div style="grid-area:hb"><div class="hbr" id="iwhb2"></div></div>
</div>`;
iw.querySelector('header button').onclick=()=>toggleInv(0);
const LOGIDS=['logs','mature_logs','hardwood_logs'];
let HOVI=null;
function cellHTML(id,q,extra=''){return itemCell(id,q,extra)}
function grid(el,a,b){el.innerHTML=INV.slice(a,b).map((s,j)=>{const i=a+j;return`<div class="ws${i<NFIX?' fx':''}${i===SEL&&i<10?' sel':''}" data-i="${i}">${i<10?`<span class="k">${i+1}</span>`:''}${s?cellHTML(s.id,s.q):''}</div>`}).join('');
 el.querySelectorAll('[data-i]').forEach(c=>bindSlot(c,+c.dataset.i))}
/* the real hotbar stays put while the pack is open and works like any other slot */
function bindSlot(c,i){
  c.onmousedown=e=>{if(e.button!==0)return;e.preventDefault();if(i<NFIX&&!CUR){if(INV[i])msg(`${IT[INV[i].id].n} stays in slot ${i+1}.`);return}if(i<NFIX&&CUR){msg('Slots 1–5 are for your tools.');return}if(CUR&&IT[CUR.id]&&STORE[canon(CUR.id)]!=null){invAdd(CUR.id,CUR.q);CUR=null;drawCur();dirty();return}slotClick(i,e)};
  c.oncontextmenu=e=>{e.preventDefault();if(INV[i])invMenu(e,i)};c.onmousemove=e=>{HOVI=i;slotTip(e,i)};c.onmouseleave=()=>{if(HOVI===i)HOVI=null;tip.style.display='none'}}
window.bindHB=function(){const hb=$('#hb');if(!hb)return;[...hb.children].forEach((c,i)=>{if(i>=10)return;if(INVOPEN)bindSlot(c,i);else{c.onmousedown=null;c.oncontextmenu=null;c.onmousemove=null;c.onmouseleave=null}})};
function storeOps(id){const o=[],n=IT[id].n,op=(a,fn)=>o.push({a,t:n,tc:'#ff9040',fn});
 if(typeof rhInvOps==='function')rhInvOps({id,q:STORE[id]},-1,op);if(LOGFM[id]&&invCount('tinderbox'))op('Light a fire',()=>lightFire(id));
 for(const q of[1,10])op(`Drop ${q}`,()=>{const k=Math.min(q,STORE[id]);if(!k)return;invRemove(id,k);throwItem(id,k)});return o}
function stack(el,ids,label){el.innerHTML=ids.map(id=>{const q=STORE[id]||0;return`<div class="st${q?'':' empty'}" data-s="${id}" title="${esc(IT[id].n)}"><img src="${itemURL(id)}" alt="">${q?`<b>${q>9999?Math.round(q/1000)+'k':q}</b>`:''}</div>`}).join('');
 el.querySelectorAll('[data-s]').forEach(c=>{const id=c.dataset.s;c.onmousedown=e=>{if(e.button!==0)return;e.preventDefault();if(CUR&&canon(CUR.id)===id){invAdd(CUR.id,CUR.q);CUR=null;drawCur();dirty()}else if(STORE[id])showMenu(e.clientX,e.clientY,storeOps(id))};
  c.oncontextmenu=e=>{e.preventDefault();if(STORE[id])showMenu(e.clientX,e.clientY,storeOps(id))};c.onmousemove=e=>showTip(e,`${esc(IT[id].n)} × ${STORE[id]||0}<br><small>${esc(IT[id].ex||'')}</small>`);c.onmouseleave=()=>tip.style.display='none'})}
const EQS=['head','body','legs','feet'];
function eqRow(el){const arrows=STORE.arrow+STORE.arrow_fine+STORE.arrow_poison;const lab=k=>k[0].toUpperCase()+k.slice(1);
 el.innerHTML=EQS.map(k=>`<div class="eqc"><div class="eqs" data-e="${k}" title="${EQ[k]?esc(IT[EQ[k]].n):lab(k)}">${EQ[k]?`<img src="${itemURL(EQ[k])}" alt="">`:`<img class="ph" src="icons/clothing/${{head:'wool-cap',body:'wool-tunic',legs:'wool-trousers',feet:'wool-boots'}[k]}.png" alt="">`}</div></div>`).join('');
 const qv=$('#iwqv');qv.innerHTML=`<div class="eqs qs" data-e="quiver" title="${EQ.quiver?esc(IT[EQ.quiver].n):'Quiver'}">${EQ.quiver?`<img src="${itemURL(EQ.quiver)}" alt="">`:'<img class="ph" src="icons/tools/arrows.png" alt="">'}<b data-arrows="1">${arrows}</b></div>`;
 const all=[...el.querySelectorAll('.eqs'),...qv.querySelectorAll('.eqs')];el=qv.parentNode.parentNode.parentNode;
 all.forEach(c=>{const k=c.dataset.e;c.onmousedown=e=>{e.preventDefault();if(CUR){const d=IT[CUR.id];if(d.eq&&d.eq.slot===k){const one={id:CUR.id,q:1};CUR.q--;const tmp=INV.findIndex((x,j)=>!x&&j>=6);if(tmp<0){CUR.q++;msg('Your bag is full.');return}INV[tmp]=one;equip(tmp);if(CUR.q<=0)CUR=null;drawCur()}else msg('That doesn\'t go there.')}else if(EQ[k])unequip(k)};
  c.onmousemove=e=>{const id=EQ[k];if(id){showTip(e,`${esc(IT[id].n)}<br>${IT[id].warm?`Warmth +${IT[id].warm}`:esc(IT[id].ex||'')}`)}else showTip(e,lab(k))};c.onmouseleave=()=>tip.style.display='none'});
 const a=qv.querySelector('[data-arrows]').parentNode;a.onmousemove=e=>showTip(e,`Arrows: ${STORE.arrow} plain${STORE.arrow_fine?` · ${STORE.arrow_fine} fine`:''}${STORE.arrow_poison?` · ${STORE.arrow_poison} poison`:''}<br><small>Fired automatically, best first. Whittle more from logs with your knife.</small>`);a.onmouseleave=()=>tip.style.display='none'}
let sig2='';
window.drawInvWin=function(){const sig=invSig()+JSON.stringify(EQ)+JSON.stringify(STORE)+SEL+P.coins;if(sig===sig2)return;sig2=sig;
 grid($('#iwbag'),10,30);grid($('#iwhb2'),0,10);{const h=$('#iwhb2');const sp=document.createElement('div');h.insertBefore(sp,h.children[NFIX])}
 stack($('#iwlogs'),LOGIDS);eqRow($('#iweq2'));bindHB();
 
 $('#iwst2').innerHTML='';{const r=$('#iweq2');let w=r.querySelector('.warm');if(!w){w=document.createElement('div');w.className='warm';r.appendChild(w)}w.textContent='+'+insulation();w.title='Clothing warmth'}{const c=$('#iwcoin');c.querySelector('b').textContent=fmt(P.coins||0);c.onmousemove=e=>showTip(e,`Coin pouch<br><small>${fmt(P.coins||0)} coins</small>`);c.onmouseleave=()=>tip.style.display='none'}};
const _ti=toggleInv;window.toggleInv=function(v){sig2='';const r=_ti(v);setTimeout(bindHB,0);return r};
/* hover an item, press 1–0: swap it with that hotbar slot */
addEventListener('keydown',e=>{if(!INVOPEN||HOVI==null)return;const tg=e.target;if(tg&&tg.tagName==='INPUT')return;const n='1234567890'.indexOf(e.key);if(n<0)return;e.preventDefault();e.stopImmediatePropagation();
 if(n<NFIX){msg('Slots 1–5 hold your tools. Use 6–0.');return}if(HOVI<NFIX){msg('That tool stays where it is.');return}if(HOVI===n)return;const t=INV[n];INV[n]=INV[HOVI];INV[HOVI]=t;dirty()},true);
/* hotbar: arrows badge on the bow, tool slots can't be dragged away */
const _dh=drawHotbar;window.drawHotbar=function(){_dh();const b=INV[0];const el=$('#hb').children[0];if(el&&b&&b.id==='bow'){let s=el.querySelector('.aq');if(!s){s=document.createElement('span');s.className='aq';el.appendChild(s)}s.textContent=STORE.arrow+STORE.arrow_fine+STORE.arrow_poison}};
/* bow uses arrows from the quiver stacks, best first (invCount/invRemove already read the stacks) */
})();
{const _dh2=drawHotbar;window.drawHotbar=function(){_dh2();if(INVOPEN&&window.bindHB)bindHB()}}
