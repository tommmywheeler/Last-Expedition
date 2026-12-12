const DAYSEC=1800;/* one game day = 30 real minutes */
'use strict';
/* ================= Core utils ================= */
const $=s=>document.querySelector(s);
const W=400,H=400,TS=32,TAU=Math.PI*2;
let sd=20261210;function sr(){sd|=0;sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
function hs(x,y){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
function mkRng(seed){let s=seed|0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rnd=Math.random,ri=(a,b)=>a+Math.floor(rnd()*(b-a+1)),clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const cheb=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));
const fmt=n=>Math.floor(n).toLocaleString('en-GB');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function rgbOf(c){if(c[0]==='#'){const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255]}const m=c.match(/\d+/g);return[+m[0],+m[1],+m[2]]}
function shade(c,f){const[r,g_,b]=rgbOf(c),k=v=>Math.round(clamp(f>0?v+(255-v)*f:v*(1+f),0,255));return`rgb(${k(r)},${k(g_)},${k(b)})`}
function mixc(a,b,t){const A=rgbOf(a),B=rgbOf(b);return`rgb(${A.map((v,i)=>Math.round(lerp(v,B[i],t))).join(',')})`}
function noise(x,y,sc){const X=x/sc,Y=y/sc,x0=Math.floor(X),y0=Math.floor(Y),fx=X-x0,fy=Y-y0,s=t=>t*t*(3-2*t);return lerp(lerp(hs(x0,y0),hs(x0+1,y0),s(fx)),lerp(hs(x0,y0+1),hs(x0+1,y0+1),s(fx)),s(fy))}

/* ================= XP ================= */
const XP=[0,0];{let p=0;for(let l=1;l<99;l++){p+=Math.floor(l+300*Math.pow(2,l/7));XP[l+1]=Math.floor(p/4)}}
const lvlFor=x=>{let l=1;while(l<99&&x>=XP[l+1])l++;return l};

/* ================= Skills (grid order, 3 columns) ================= */
/* Rangehand skills (data-driven; old RuneScape skills map onto these via SKMAP) */
const SK=[
 {id:'combat',n:'Combat',ic:'sword',c:'#c0c0c8'},{id:'hunting',n:'Hunting',ic:'skull',c:'#d8d0c0'},{id:'tracking',n:'Tracking',ic:'boots',c:'#a88a5a'},
 {id:'survival',n:'Survival',ic:'fire',c:'#f08a1a'},{id:'building',n:'Building',ic:'tent',c:'#8a9a5a'},{id:'woodcutting',n:'Woodcutting',ic:'axe',c:'#8b8b8b'},
 {id:'fishing',n:'Fishing',ic:'fish',c:'#6a9ad0'},{id:'crafting',n:'Crafting',ic:'chisel',c:'#a0784a'}];
const SKMAP={attack:'combat',strength:'combat',defence:'combat',hitpoints:'combat',ranged:'combat',magic:null,prayer:null,slayer:'hunting',camping:'building',firemaking:'survival',cooking:'survival',mining:null,smithing:null,thieving:null,agility:null,runecrafting:null};
const SKN={};SK.forEach(s=>SKN[s.id]=s.n);

/* ================= Icon drawers (32×32) ================= */
function P_(c,col,pts,o=1){c.fillStyle=col;c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fill();if(o){c.strokeStyle='rgba(20,14,8,.7)';c.lineWidth=o===1?1:o;c.stroke()}}
function ln(c,col,w,a,b,d,e){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke()}
function el(c,col,x,y,rx,ry,r=0,o=1){c.fillStyle=col;c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),r,0,TAU);c.fill();if(o){c.strokeStyle='rgba(20,14,8,.7)';c.lineWidth=1;c.stroke()}}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function bone(c,a,b,d,e){ln(c,'#3a3428',5,a,b,d,e);ln(c,'#ece6d0',3,a,b,d,e);el(c,'#ece6d0',a,b,2.6,2.6);el(c,'#ece6d0',d,e,2.6,2.6)}
const IC={
 log(c,k){c.save();c.translate(16,17);c.rotate(-.55);c.fillStyle=k;c.fillRect(-12,-5,21,10);c.strokeStyle='#000';c.strokeRect(-12,-5,21,10);c.fillStyle=shade(k,-.35);c.fillRect(-9,-2,12,1.5);c.fillRect(-6,2,9,1.2);el(c,shade(k,.5),9,0,3.5,5);c.strokeStyle=shade(k,-.2);c.beginPath();c.ellipse(9,0,1.5,2.4,0,0,TAU);c.stroke();c.restore()},
 ore(c,k){el(c,'#6d665c',16,18,11,8);el(c,'#837b70',13,15,5,3,0,0);c.fillStyle=k;[[10,15],[17,13],[20,19],[12,20],[16,17],[22,15]].forEach(([a,b])=>c.fillRect(a,b,3,3))},
 bar(c,k){P_(c,k,[4,24,28,24,24,12,8,12]);P_(c,shade(k,.35),[8,12,24,12,23,15,9,15])},
 fish(c,k){el(c,k,14,16,10,5.5,-.25);P_(c,shade(k,-.25),[22,13,30,7,29,20]);el(c,shade(k,.3),12,14,5,1.5,-.25,0);c.fillStyle='#000';c.fillRect(7,14,2,2)},
 meat(c,k){ln(c,'#3a3428',5,18,19,27,23);ln(c,'#eee',3,18,19,27,23);el(c,'#eee',27,23,2.4,2.4);el(c,k,13,14,9,7,.6)},
 bones(c){bone(c,7,24,25,9);bone(c,7,9,25,24)},
 coins(c,k,q=1){const n=q>=10000?6:q>=1000?5:q>=100?4:q>=25?3:q>=5?2:1;for(let i=0;i<n;i++){const x=n>3&&i>=3?20:13,y=25-(i%3)*4;el(c,'#b08a10',x,y+1,8,3.2);el(c,'#f0c832',x,y,8,3.2)}},
 dagger(c,k){ln(c,'#000',5,10,23,22,11);ln(c,k,3,10,23,22,11);ln(c,'#e8e8e8',1,12,20,21,12);ln(c,'#6a4a2a',4,6,27,10,23);ln(c,'#444',3,7,19,14,26)},
 sword(c,k){ln(c,'#000',5,9,23,26,6);ln(c,k,3,9,23,26,6);ln(c,'#eee',1,11,20,25,7);ln(c,'#6a4a2a',4,4,28,9,23);ln(c,'#444',3,5,18,14,27)},
 scim(c,k){c.lineCap='round';c.strokeStyle='#000';c.lineWidth=5;c.beginPath();c.moveTo(9,23);c.quadraticCurveTo(14,8,27,5);c.stroke();c.strokeStyle=k;c.lineWidth=3;c.stroke();ln(c,'#6a4a2a',4,4,28,9,23);ln(c,'#444',3,5,19,13,27)},
 axe(c,k){ln(c,'#3a2612',5,7,27,22,8);ln(c,'#8a5a2b',3,7,27,22,8);P_(c,k,[17,6,27,3,29,13,22,15])},
 pick(c,k){ln(c,'#3a2612',5,10,28,20,8);ln(c,'#8a5a2b',3,10,28,20,8);c.strokeStyle='#000';c.lineWidth=5;c.beginPath();c.moveTo(6,12);c.quadraticCurveTo(18,1,30,10);c.stroke();c.strokeStyle=k;c.lineWidth=3;c.stroke()},
 helm(c,k){c.fillStyle=k;c.beginPath();c.arc(16,18,10,Math.PI,0);c.lineTo(26,24);c.lineTo(21,24);c.lineTo(21,20);c.lineTo(11,20);c.lineTo(11,24);c.lineTo(6,24);c.closePath();c.fill();c.strokeStyle='#000';c.stroke();c.fillStyle=shade(k,.35);c.fillRect(13,10,3,6)},
 cowl(c,k){P_(c,k,[6,26,5,14,10,6,22,6,27,14,26,26,21,26,21,15,11,15,11,26]);el(c,'#e0ac7e',16,20,5,5,0,0)},
 shield(c,k){P_(c,k,[6,6,26,6,26,20,16,28,6,20]);P_(c,shade(k,-.25),[10,9,22,9,22,19,16,24,10,19]);el(c,shade(k,.3),16,15,2.5,2.5)},
 legs(c,k){P_(c,k,[8,5,24,5,25,28,18,28,16,13,14,28,7,28]);c.fillStyle=shade(k,.3);c.fillRect(9,6,14,3)},
 body(c,k){P_(c,k,[9,5,23,5,29,10,27,20,23,17,23,28,9,28,9,17,5,20,3,10]);c.fillStyle=shade(k,.3);c.fillRect(12,8,8,2);c.fillStyle=shade(k,-.25);c.fillRect(15,10,2,16)},
 gloves(c,k){P_(c,k,[6,10,12,6,16,8,18,20,10,24,6,20]);P_(c,k,[16,10,22,6,26,8,28,20,20,24,16,20]);c.fillStyle=shade(k,-.3);c.fillRect(8,18,8,2);c.fillRect(18,18,8,2)},
 boots(c,k){P_(c,k,[6,6,13,6,13,20,18,22,18,27,4,27,6,20]);P_(c,shade(k,-.15),[18,8,25,8,25,22,30,24,30,28,16,28,18,22])},
 tinder(c){P_(c,'#6a4a2a',[6,12,26,12,26,24,6,24]);P_(c,'#8a6a3a',[6,12,26,12,24,9,8,9]);c.fillStyle='#aaa';c.fillRect(14,15,5,5)},
 net(c){c.strokeStyle='#d8d0b0';c.lineWidth=1;c.beginPath();c.ellipse(16,14,10,8,0,0,TAU);c.stroke();for(let i=-8;i<=8;i+=4){c.beginPath();c.moveTo(16+i,7);c.lineTo(16+i*.6,22);c.stroke();c.beginPath();c.moveTo(7,14+i*.6);c.lineTo(25,14+i*.6);c.stroke()}ln(c,'#8a5a2b',3,16,22,16,30)},
 rod(c){ln(c,'#7a5a2a',2,5,28,28,4);el(c,'#444',10,23,3,3);c.strokeStyle='#ddd';c.lineWidth=.8;c.beginPath();c.moveTo(28,4);c.lineTo(28,20);c.stroke()},
 lpot(c){P_(c,'#7a5a2a',[6,10,26,10,26,26,6,26]);c.strokeStyle='#3a2a12';for(let i=10;i<26;i+=4){c.beginPath();c.moveTo(i,10);c.lineTo(i,26);c.stroke()}c.beginPath();c.moveTo(6,18);c.lineTo(26,18);c.stroke()},
 harpoon(c){ln(c,'#7a5a2a',3,5,28,24,8);P_(c,'#aaa',[22,4,29,3,28,10]);ln(c,'#aaa',2,22,10,26,12)},
 feather(c){el(c,'#f4f4f4',17,14,5,11,.6);ln(c,'#aaa',1,8,26,24,4)},
 hide(c){P_(c,'#7a4a22',[6,8,14,5,24,7,27,15,25,26,14,27,6,22,4,15]);el(c,'#f0e8d8',12,14,4,3,0,0);el(c,'#f0e8d8',20,20,3,4,0,0)},
 bread(c){el(c,'#c8913a',16,18,12,7);el(c,'#e4b060',16,16,9,4,0,0);ln(c,'#8a5a1a',1,10,15,13,19);ln(c,'#8a5a1a',1,16,14,19,19)},
 cake(c){P_(c,'#e8c890',[5,16,27,16,27,26,5,26]);P_(c,'#fff0f0',[5,16,27,16,24,11,8,11]);el(c,'#d02030',16,11,2.5,2.5)},
 amulet(c,k){c.strokeStyle='#e0c040';c.lineWidth=1.5;c.beginPath();c.moveTo(7,4);c.quadraticCurveTo(16,26,25,4);c.stroke();el(c,k,16,22,5,6);el(c,'#fff',14,20,1.5,1.5,0,0)},
 holy(c){c.strokeStyle='#ddd';c.lineWidth=1.2;c.beginPath();c.moveTo(8,3);c.quadraticCurveTo(16,18,24,3);c.stroke();P_(c,'#e8e8f0',[14,12,18,12,18,17,23,17,23,21,18,21,18,29,14,29,14,21,9,21,9,17,14,17])},
 hammer(c){ln(c,'#3a2612',5,10,28,19,10);ln(c,'#8a5a2b',3,10,28,19,10);P_(c,'#777',[12,6,26,10,24,16,10,12])},
 burnt(c){el(c,'#222',15,17,11,6,-.2);el(c,'#3a2a1a',13,15,5,2,-.2,0)},
 heart(c,k){c.fillStyle=k;c.beginPath();c.moveTo(16,27);c.bezierCurveTo(2,16,6,4,16,11);c.bezierCurveTo(26,4,30,16,16,27);c.fill();c.strokeStyle='#000';c.stroke();el(c,'#ff9a9a',11,12,2,2,0,0)},
 bow(c,k='#6a4a2a'){const pts=[[8,4],[13,7],[16,12],[17,16],[16,20],[13,25],[8,28]];for(let i=0;i<pts.length-1;i++)ln(c,k,3,pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1]);ln(c,'#e8e0c8',1,8,4,8,28);ln(c,'#c8b080',1.5,4,16,22,16);P_(c,'#9a9aa0',[22,13,27,16,22,19])},
 tent(c,k='#8a9a5a'){P_(c,shade(k,-.2),[3,27,16,5,29,27]);P_(c,k,[8,27,16,9,24,27]);P_(c,'#2a2016',[14,27,16,17,18,27]);ln(c,'#5a3a1e',2,16,3,16,8)},
 fire(c){P_(c,'#d8401a',[8,28,6,16,11,19,12,6,17,14,20,4,24,16,26,13,25,28]);P_(c,'#f8c030',[11,28,11,20,14,22,16,13,19,21,21,18,22,28])},
 pot(c){el(c,'#444',16,20,11,8);P_(c,'#555',[5,16,27,16,25,26,7,26]);P_(c,'#fff',[9,4,23,4,24,11,8,11]);el(c,'#fff',16,6,7,4,0,0)},
 anvil(c){P_(c,'#4a4a52',[3,10,29,10,26,15,20,15,22,22,26,26,6,26,10,22,12,15,6,15]);c.fillStyle='#7a7a86';c.fillRect(4,10,24,2)},
 fist(c,k){P_(c,k,[6,26,6,16,10,8,18,6,24,8,26,14,22,18,14,16,14,26]);el(c,shade(k,.3),18,10,4,2,0,0)},
 agil(c,k){el(c,k,19,6,3.5,3.5);ln(c,k,3,18,10,14,18);ln(c,k,3,14,18,22,22);ln(c,k,3,22,22,24,28);ln(c,k,3,14,18,8,24);ln(c,k,3,8,24,4,22);ln(c,k,3,17,12,24,14);ln(c,k,3,17,12,10,12)},
 mask(c,k){P_(c,'#222',[3,12,29,12,27,20,20,21,16,17,12,21,5,20]);el(c,'#fff',10,16,2.5,1.6,0,0);el(c,'#fff',22,16,2.5,1.6,0,0);P_(c,k,[6,8,26,8,29,12,3,12])},
 chisel(c){ln(c,'#3a2612',5,6,26,14,18);ln(c,'#8a5a2b',3,6,26,14,18);P_(c,'#9aa',[13,17,24,6,27,9,16,20])},
 needle(c){ln(c,'#aaa',1.6,6,26,26,6);el(c,'#fff',24,8,1.2,1.2,0,0)},
 thread(c){el(c,'#e8e0d0',16,16,9,10);c.strokeStyle='#b8b0a0';for(let i=-6;i<=6;i+=3){c.beginPath();c.moveTo(9,16+i);c.lineTo(23,16+i);c.stroke()}},
 mould(c){P_(c,'#8a7a5a',[5,6,27,6,27,26,5,26]);el(c,'#4a3a2a',16,18,5,6,0,0);ln(c,'#4a3a2a',1.5,10,8,16,13);ln(c,'#4a3a2a',1.5,22,8,16,13)},
 gem(c,k){P_(c,k,[8,12,12,7,20,7,24,12,16,26]);P_(c,shade(k,.35),[12,7,20,7,18,12,14,12]);P_(c,shade(k,-.2),[16,26,24,12,18,12])},
 uncut(c,k){P_(c,shade(k,-.15),[7,16,10,8,18,6,25,11,24,21,15,25,8,22]);el(c,shade(k,.3),13,12,3,2,0,0)},
 cape(c,k){P_(c,k,[9,4,23,4,27,28,5,28]);P_(c,shade(k,-.25),[16,6,23,4,27,28,18,28]);c.fillStyle='#e0c040';c.fillRect(9,4,14,2)},
 pstar(c,k){c.fillStyle=k;c.beginPath();for(let i=0;i<10;i++){const r=i%2?5:13,a=i*Math.PI/5-Math.PI/2;c.lineTo(16+Math.cos(a)*r,16+Math.sin(a)*r)}c.closePath();c.fill();c.strokeStyle='#5a4a10';c.stroke()},
 peye(c,k){el(c,k,16,16,12,7);el(c,'#fff',16,16,5,5,0,0);el(c,'#222',16,16,2.5,2.5,0,0)},
 pward(c,k){P_(c,k,[6,6,26,6,26,18,16,28,6,18]);ln(c,'#fff',2.2,10,10,22,22);ln(c,'#fff',2.2,22,10,10,22)},
 phand(c,k){P_(c,k,[9,28,9,14,12,8,14,14,15,5,18,5,19,14,21,7,24,9,23,18,25,14,27,16,24,24,20,28])},
 pbag(c,k){P_(c,k,[8,12,24,12,27,28,5,28]);P_(c,shade(k,-.2),[11,6,21,6,24,12,8,12]);el(c,'#fff',16,20,3,3,0,0)},
 stats(c){[[5,12],[12,6],[19,16]].forEach(([x,y])=>P_(c,'#e0c040',[x,28,x,y,x+6,y,x+6,28]))},
 scroll(c){P_(c,'#e8d8a8',[7,5,25,5,25,27,7,27]);el(c,'#c8b888',7,16,2,11);el(c,'#c8b888',25,16,2,11);c.fillStyle='#8a6a3a';for(let y=9;y<25;y+=4)c.fillRect(10,y,12,1.5)},
 bag(c){P_(c,'#8a6a3a',[8,12,24,12,27,28,5,28]);P_(c,'#6a4a22',[11,6,21,6,24,12,8,12]);ln(c,'#3a2a12',2,10,12,22,12)},
 gear(c){c.fillStyle='#aaa';for(let i=0;i<8;i++){c.save();c.translate(16,16);c.rotate(i*Math.PI/4);c.fillRect(-2.5,-13,5,6);c.restore()}el(c,'#aaa',16,16,9,9);el(c,'#4a4033',16,16,4,4)},
 globe(c){el(c,'#2a5a9a',16,16,12,12);P_(c,'#4a8a3a',[8,10,14,8,16,14,12,18,9,16],0);P_(c,'#4a8a3a',[18,16,24,14,25,20,20,25,17,22],0)},
 wyrmb(c){bone(c,6,26,26,8);el(c,'#c0402a',16,17,4,4)},
 skull(c,k){el(c,k,16,13,10,9);P_(c,k,[10,18,22,18,21,27,11,27]);el(c,'#222',12,14,3,3.4,0,0);el(c,'#222',20,14,3,3.4,0,0);P_(c,'#222',[15,18,17,18,16,21],0);c.fillStyle='#222';for(let x=12;x<21;x+=2.5)c.fillRect(x,23,1,4)},
 home(c){P_(c,'#c8a060',[6,16,16,6,26,16,26,28,6,28]);P_(c,'#a03020',[3,17,16,4,29,17,26,17,16,8,6,17]);c.fillStyle='#5a3a1e';c.fillRect(13,20,6,8);c.fillStyle='#bfe0ff';c.fillRect(8,19,4,4);c.fillRect(20,19,4,4)}
};
const icCache={};
function iconURL(ic,col,q){const key=ic+col+(ic==='coins'?(q>=10000?6:q>=1000?5:q>=100?4:q>=25?3:q>=5?2:1):'');if(icCache[key])return icCache[key];const c=document.createElement('canvas');c.width=c.height=32;IC[ic](c.getContext('2d'),col,q);return icCache[key]=c.toDataURL()}
const icImgs={};function iconImg(id){if(icImgs[id])return icImgs[id];const d=IT[id];const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');IC[d.ic](g,d.c,d.st?50:1);if(d.img){const im=new Image();im.onload=()=>{g.clearRect(0,0,32,32);g.imageSmoothingEnabled=false;g.drawImage(im,0,0,32,32);if(typeof spDirty!=='undefined')spDirty=true;if(typeof ICONVER!=='undefined')ICONVER++};im.src=d.img}return icImgs[id]=c}
let ICONVER=0;
const itemURL=(id,q=1)=>IT[id]&&IT[id].img?IT[id].img:iconURL(IT[id].ic,IT[id].c,q);

/* ================= Items ================= */
const IT={};function it(id,o){o.id=id;o.v=o.v||1;if(o.eq){o.eq=Object.assign({a:0,s:0,d:0,req:{}},o.eq)}IT[id]=o}
it('coins',{n:'Coins',ic:'coins',st:1,v:1,ex:'Lovely money!'});
it('bones',{n:'Bones',ic:'bones',v:20,bury:5,ex:'Bones are for burying.'});
it('big_bones',{n:'Big bones',ic:'bones',v:90,bury:15,ex:'Ew, it\'s a pile of big bones.'});
it('wyrm_bones',{n:'Wyrm bones',ic:'wyrmb',c:'#c0402a',v:1500,bury:80,ex:'Still warm, somehow.'});
it('feather',{n:'Feather',ic:'feather',st:1,v:3,ex:'Used for fly fishing.'});
it('cowhide',{n:'Cowhide',ic:'hide',v:45,ex:'Soft leather, ready for a needle and thread.'});
it('hammer',{n:'Hammer',ic:'hammer',v:13,ex:'Good for hitting things.'});
it('tinderbox',{n:'Toolbox',ic:'tinder',v:2,ex:'Flint, steel and kindling: everything you need to get a fire going anywhere.'});
it('small_net',{n:'Small fishing net',ic:'net',v:5,ex:'Useful for catching small fish.'});
it('fly_rod',{n:'Fly fishing rod',ic:'rod',v:5,ex:'Useful for fly fishing.'});
it('lobster_pot',{n:'Lobster pot',ic:'lpot',v:25,ex:'Useful for catching lobsters.'});
it('harpoon',{n:'Harpoon',ic:'harpoon',v:60,ex:'Useful for catching really big fish.'});
it('needle',{n:'Needle',ic:'needle',v:1,ex:'Used with thread to make leather armour.'});
it('thread',{n:'Thread',ic:'thread',st:1,v:2,ex:'Used with a needle.'});
it('chisel',{n:'Chisel',ic:'chisel',v:5,ex:'Good for cutting gems.'});
it('amulet_mould',{n:'Amulet mould',ic:'mould',v:5,ex:'Used with gold bars at a furnace.'});
it('bread',{n:'Bread',ic:'bread',v:12,heal:5,ex:'Nice crusty bread.'});
it('cake',{n:'Cake',ic:'cake',v:30,heal:7,ex:'A plain sponge cake.'});
it('burnt_fish',{n:'Burnt fish',ic:'burnt',v:1,ex:'Oops!'});
it('burnt_meat',{n:'Burnt meat',ic:'burnt',v:1,ex:'Oh dear, it\'s totally burnt!'});
it('amulet_str',{n:'Amulet of strength',ic:'amulet',c:'#c0303a',v:2000,eq:{slot:'neck',s:10},ex:'An enchanted ruby amulet.'});
it('wyrm_amulet',{n:'Wyrmfang amulet',ic:'amulet',c:'#f06020',v:50000,eq:{slot:'neck',a:12,s:12,d:12},ex:'A fang of the Ash Wyrm, set in gold.'});
it('holy_symbol',{n:'Holy symbol',ic:'holy',c:'#e8e8f0',v:300,eq:{slot:'neck',d:3,pb:1},ex:'Your prayers drain more slowly while you wear it.'});
it('dragon_scimitar',{n:'Dragon scimitar',ic:'scim',c:'#d02020',v:100000,eq:{slot:'weapon',a:67,s:66,spd:4,req:{attack:60}},ex:'A vicious, curved sword.'});
const LOGS=[['logs','Logs','#8a5a2b',5],['oak_logs','Oak logs','#b08850',25],['willow_logs','Willow logs','#7a8a4a',15],['maple_logs','Maple logs','#c06a30',45],['yew_logs','Yew logs','#6b3a2a',220],['magic_logs','Ancient pine logs','#7a5a3a',800]];
LOGS.forEach(([id,n,c,v])=>it(id,{n,ic:'log',c,v,ex:'Logs cut from a tree.'}));
it('mature_logs',{n:'Mature logs',ic:'log',c:'#a07848',v:30,img:'icons/tools/mature-logs.png',ex:'Sturdy wood from mature trees. Burns longer and builds stronger shelters.'});it('hardwood_logs',{n:'Hardwood logs',ic:'log',c:'#5a3422',v:120,img:'icons/tools/hardwood-logs.png',ex:'Rare, dense hardwood. The longest-burning fuel and the toughest timber.'});IT.logs.img='icons/tools/logs.png';
const ORES=[['copper_ore','Copper ore','#c6773a',5],['tin_ore','Tin ore','#cfcfc4',5],['iron_ore','Iron ore','#8a4a32',25],['coal','Coal','#1c1c1c',45],['gold_ore','Gold ore','#e8c040',150],['mithril_ore','Mithril ore','#4a5aa8',160],['adamantite_ore','Adamantite ore','#4c8a58',450],['runite_ore','Runite ore','#4fc0d0',3200]];
ORES.forEach(([id,n,c,v])=>it(id,{n,ic:'ore',c,v,ex:'This needs refining.'}));
it('gold_bar',{n:'Gold bar',ic:'bar',c:'#e8c040',v:300,ex:'Shiny. Use it at a furnace with an amulet mould.'});
const FISH={
 shrimp:{n:'Shrimps',lvl:1,xp:10,ck:1,ckxp:30,heal:3,stop:34,c:'#e8907a',v:6},
 anchovies:{n:'Anchovies',lvl:15,xp:40,ck:1,ckxp:30,heal:2,stop:34,c:'#8aa0b8',v:8},
 trout:{n:'Trout',lvl:20,xp:50,ck:15,ckxp:70,heal:7,stop:50,c:'#c89070',v:20},
 salmon:{n:'Salmon',lvl:30,xp:70,ck:25,ckxp:90,heal:9,stop:58,c:'#e8785a',v:40},
 tuna:{n:'Tuna',lvl:35,xp:80,ck:30,ckxp:100,heal:10,stop:63,c:'#6a7aa0',v:60},
 lobster:{n:'Lobster',lvl:40,xp:90,ck:40,ckxp:120,heal:12,stop:74,c:'#c8402a',v:150},
 swordfish:{n:'Swordfish',lvl:50,xp:100,ck:45,ckxp:140,heal:14,stop:86,c:'#5a7ab8',v:250},
 shark:{n:'Shark',lvl:76,xp:110,ck:80,ckxp:210,heal:20,stop:99,c:'#7d8a90',v:800}};
const COOK={};
for(const k in FISH){const f=FISH[k];it('raw_'+k,{n:'Raw '+f.n.toLowerCase(),ic:'fish',c:f.c,v:Math.round(f.v*.7),ex:'I should try cooking this.'});it(k,{n:f.n,ic:'fish',c:shade(f.c,-.38),v:f.v,heal:f.heal,ex:'Some nicely cooked fish.'});COOK['raw_'+k]={out:k,lvl:f.ck,xp:f.ckxp,stop:f.stop,burnt:'burnt_fish'}}
it('raw_chicken',{n:'Raw chicken',ic:'meat',c:'#f0b8a8',v:3,ex:'I need to cook this first.'});
it('raw_beef',{n:'Raw beef',ic:'meat',c:'#d05a50',v:3,ex:'I need to cook this first.'});
it('raw_rat',{n:'Raw rat meat',ic:'meat',c:'#b07068',v:2,ex:'I need to cook this first.'});
it('cooked_chicken',{n:'Cooked chicken',ic:'meat',c:'#b8763a',v:5,heal:3,ex:'Mmm, this looks tasty.'});
it('cooked_meat',{n:'Cooked meat',ic:'meat',c:'#8a4a2a',v:4,heal:3,ex:'Mmm, this looks tasty.'});
COOK.raw_chicken={out:'cooked_chicken',lvl:1,xp:30,stop:34,burnt:'burnt_meat'};
COOK.raw_beef={out:'cooked_meat',lvl:1,xp:30,stop:34,burnt:'burnt_meat'};
COOK.raw_rat={out:'cooked_meat',lvl:1,xp:30,stop:34,burnt:'burnt_meat'};
const MET=[
 {k:'bronze',n:'Bronze',c:'#b07440',sm:1,bv:10,ore:{copper_ore:1,tin_ore:1},sx:6.2,bx:12.5,p:1},
 {k:'iron',n:'Iron',c:'#77706a',sm:15,bv:35,ore:{iron_ore:1},sx:12.5,bx:25,p:1.4,fail:.5},
 {k:'steel',n:'Steel',c:'#a8b0b8',sm:30,bv:120,ore:{iron_ore:1,coal:2},sx:17.5,bx:37.5,p:2},
 {k:'mithril',n:'Mithril',c:'#4d5fb0',sm:50,bv:380,ore:{mithril_ore:1,coal:4},sx:30,bx:50,p:2.9},
 {k:'adamant',n:'Adamant',c:'#4f8a5a',sm:70,bv:900,ore:{adamantite_ore:1,coal:6},sx:37.5,bx:62.5,p:3.9},
 {k:'rune',n:'Rune',c:'#4cb8cc',sm:85,bv:5500,ore:{runite_ore:1,coal:8},sx:50,bx:75,p:5.4}];
const SMELT=MET.map(m=>({k:m.k,n:m.n,lvl:m.sm,ore:m.ore,xp:m.sx,fail:m.fail})).concat([{k:'gold',n:'Gold',lvl:40,ore:{gold_ore:1},xp:22.5}]);
SMELT.sort((a,b)=>a.lvl-b.lvl);
const PRODS=[
 {t:'dagger',n:'dagger',bars:1,off:0,ic:'dagger',slot:'weapon',a:5,s:4,spd:4},
 {t:'axe',n:'axe',bars:1,off:1,ic:'axe',slot:'weapon',a:3,s:4,tool:'axe'},
 {t:'med_helm',n:'med helm',bars:1,off:3,ic:'helm',slot:'head',d:3},
 {t:'sword',n:'sword',bars:1,off:4,ic:'sword',slot:'weapon',a:7,s:6,spd:4},
 {t:'scimitar',n:'scimitar',bars:2,off:5,ic:'scim',slot:'weapon',a:9,s:8,spd:4},
 {t:'pickaxe',n:'pickaxe',bars:2,off:5,ic:'pick',slot:'weapon',a:3,s:4,tool:'pick'},
 {t:'sq_shield',n:'sq shield',bars:2,off:8,ic:'shield',slot:'shield',d:7},
 {t:'platelegs',n:'platelegs',bars:3,off:16,ic:'legs',slot:'legs',d:11},
 {t:'platebody',n:'platebody',bars:5,off:18,ic:'body',slot:'body',d:17}];
const TREQ=[1,1,6,21,31,41],AREQ=[1,1,5,20,30,40];
MET.forEach((m,ti)=>{
 it(m.k+'_bar',{n:m.n+' bar',ic:'bar',c:m.c,v:m.bv,ex:`It's a bar of ${m.k}.`});
 PRODS.filter(p=>p.slot==='weapon').forEach(p=>{const r=x=>Math.round((x||0)*m.p);
  const o={n:m.n+' '+p.n,ic:p.ic,c:m.c,v:Math.round(m.bv*p.bars*1.4),ex:`A ${m.k} ${p.n}.`,tier:ti,plate:p.t==='platebody',
   eq:{slot:p.slot,a:r(p.a),s:r(p.s),d:r(p.d),spd:p.spd||5,req:p.slot==='weapon'?{attack:AREQ[ti]}:{defence:AREQ[ti]}}};
  if(p.tool){o.tool=p.tool;o.tp=ti+1;o.treq=TREQ[ti]}
  it(m.k+'_'+p.t,o)})});
/* Crafting */
const LEATHER=[['leather_boots','Leather boots','boots','feet',7,16.25,{d:1}],['leather_cowl','Leather cowl','cowl','head',9,18.5,{d:2}],['leather_body','Leather body','body','body',14,25,{d:8}],['leather_chaps','Leather chaps','legs','legs',18,27,{d:4}]];
/* fur clothing: [id,name,icon,slot,lvl,xp,stats,material,count,warmth,colour] */
LEATHER.push(['fur_hat','Wolf-fur hat','cowl','head',10,30,{d:1},'wolf_pelt',1,5,'#8a8278'],['fur_boots','Fur-lined boots','boots','feet',16,38,{d:1},'wolf_pelt',1,4,'#6a5a48'],
 ['wolf_cloak','Wolf-fur jerkin','body','body',20,60,{d:2},'wolf_pelt',2,7,'#7a7268'],['bear_coat','Bearskin coat','body','body',30,110,{d:7},'bear_fur',2,12,'#5a3e26'],['bear_trousers','Bearskin trousers','legs','legs',34,90,{d:4},'bear_fur',1,7,'#5a3e26'],
 ['polar_hood','Polar-fur hood','cowl','head',52,160,{d:3},'polar_fur',1,9,'#e2ddd0'],['polar_coat','Polar-fur coat','body','body',55,260,{d:10},'polar_fur',2,20,'#e2ddd0']);
const LWARM={leather_gloves:1,leather_boots:2,leather_cowl:2,leather_vambraces:1,leather_body:4,leather_chaps:3};
LEATHER.forEach(([id,n,ic,slot,lvl,xp,st,mat,cnt,warm,col])=>it(id,{n,ic,c:col||(id==='leather_vambraces'?'#6a4a2a':'#8a5a30'),v:Math.round(30+lvl*(mat?9:4)),eq:Object.assign({slot},st),warm:warm||LWARM[id]||0,ex:mat?`Warm clothing sewn from ${mat.replace('_',' ')}. Warmth +${warm}.`:'Made from cowhide.',craft:{lvl,xp,mat:mat||'cowhide',cnt:cnt||1}}));
it('wolf_pelt',{n:'Wolf pelt',ic:'hide',c:'#8a8278',v:60,ex:'A thick grey pelt. Sew it into warm clothing.'});
it('bear_fur',{n:'Bear fur',ic:'hide',c:'#5a3e26',v:220,ex:'Heavy brown fur — makes a coat that keeps out the worst cold.'});
it('polar_fur',{n:'Polar bear fur',ic:'hide',c:'#e8e4d8',v:1500,ex:'The warmest fur there is. Very rare.'});
it('wool_hat',{n:'Wool hat',ic:'cowl',c:'#6a5a4a',v:40,eq:{slot:'head'},warm:2,ex:'A simple knitted hat. Warmth +2.'});
it('wool_cloak',{n:'Wool coat',ic:'body',c:'#5a4a3a',v:150,eq:{slot:'body',d:1},warm:4,ex:'A heavy wool travelling coat. Warmth +4.'});
it('wool_trousers',{n:'Wool trousers',ic:'legs',c:'#4a4036',v:90,eq:{slot:'legs'},warm:2,ex:'Thick woollen trousers. Warmth +2.'});
const GEMS={sapphire:{lvl:20,xp:50,c:'#3050d8',v:250},emerald:{lvl:27,xp:67.5,c:'#30a858',v:500},ruby:{lvl:34,xp:85,c:'#d82838',v:1000},diamond:{lvl:43,xp:107.5,c:'#d8ecff',v:2000}};
for(const k in GEMS){const G_=GEMS[k];it('uncut_'+k,{n:'Uncut '+k,ic:'uncut',c:G_.c,v:Math.round(G_.v*.5),ex:'An uncut '+k+'. A chisel would help.'});it(k,{n:k[0].toUpperCase()+k.slice(1),ic:'gem',c:G_.c,v:G_.v,ex:'A beautifully cut '+k+'.'})}
const JEWEL=[['gold_amulet','Gold amulet',8,30,null,'#e8c040',{a:1,s:1,d:1}],['sapphire_amulet','Sapphire amulet',24,65,'sapphire','#3050d8',{a:5,d:3}],['emerald_amulet','Emerald amulet',31,70,'emerald','#30a858',{a:6,s:3,d:4}],['ruby_amulet','Ruby amulet',50,85,'ruby','#d82838',{s:9,a:2}],['diamond_amulet','Diamond amulet',70,100,'diamond','#d8ecff',{a:10,s:10,d:10}]];
JEWEL.forEach(([id,n,lvl,xp,gem,c,st])=>it(id,{n,ic:'amulet',c,v:400+lvl*60,eq:Object.assign({slot:'neck'},st),ex:'A finely crafted amulet.'}));
[].forEach(s=>it('cape_'+s.id,{n:s.n+' cape',ic:'cape',c:s.c,v:99000,eq:{slot:'cape',d:9,req:{[s.id]:99}},ex:`The cape worn by masters of ${s.n.toLowerCase()}.`}));

/* ================= World definitions ================= */
const TREES={
 tree:{n:'Tree',lvl:1,xp:25,log:'logs',fm:40,base:.5,dep:1,resp:25},
 jungle:{n:'Mahogany tree',lvl:30,xp:68,log:'hardwood_logs',fm:90,base:.3,dep:.1,resp:20},palm:{n:'Palm tree',lvl:1,xp:25,log:'logs',fm:40,base:.5,dep:.5,resp:20},acacia:{n:'Acacia',lvl:15,xp:37.5,log:'logs',fm:60,base:.36,dep:.15,resp:15},pine:{n:'Pine tree',lvl:20,xp:45,log:'logs',fm:60,base:.36,dep:.15,resp:15},
 oak:{n:'Oak tree',lvl:15,xp:37.5,log:'mature_logs',fm:60,base:.36,dep:.15,resp:15},
 willow:{n:'Willow tree',lvl:30,xp:67.5,log:'mature_logs',fm:90,base:.32,dep:.12,resp:15},
 maple:{n:'Maple tree',lvl:45,xp:100,log:'mature_logs',fm:135,base:.26,dep:.12,resp:35},
 yew:{n:'Yew tree',lvl:60,xp:175,log:'hardwood_logs',fm:202.5,base:.18,dep:.1,resp:60},
 magic:{n:'Ancient pine',lvl:75,xp:250,log:'hardwood_logs',fm:303.8,base:.12,dep:.08,resp:120}};
const LOGFM={};for(const k in TREES)LOGFM[TREES[k].log]=TREES[k];
const ROCKS={
 copper:{n:'Copper rocks',lvl:1,xp:17.5,ore:'copper_ore',c:'#d07a3a',resp:5,base:.5},
 tin:{n:'Tin rocks',lvl:1,xp:17.5,ore:'tin_ore',c:'#dcdcd0',resp:5,base:.5},
 iron:{n:'Iron rocks',lvl:15,xp:35,ore:'iron_ore',c:'#9a4a30',resp:9,base:.45},
 coal:{n:'Coal rocks',lvl:30,xp:50,ore:'coal',c:'#151515',resp:30,base:.32},
 gold:{n:'Gold rocks',lvl:40,xp:65,ore:'gold_ore',c:'#f0c838',resp:60,base:.28},
 mithril:{n:'Mithril rocks',lvl:55,xp:80,ore:'mithril_ore',c:'#5060c8',resp:70,base:.22},
 adamant:{n:'Adamantite rocks',lvl:70,xp:95,ore:'adamantite_ore',c:'#50a860',resp:140,base:.16},
 rune:{n:'Runite rocks',lvl:85,xp:125,ore:'runite_ore',c:'#50d8e8',resp:250,base:.1}};
const SPOTS={
 net:{act:'Net',tool:'small_net',fish:['shrimp','anchovies']},
 rod:{act:'Lure',tool:'fly_rod',bait:'feather',fish:['trout','salmon']},
 cage:{act:'Cage',tool:'lobster_pot',fish:['lobster']},
 harpoon:{act:'Harpoon',tool:'harpoon',fish:['tuna','swordfish','shark']}};
const STALLS={
 bakery:{n:'Baker\'s stall',lvl:5,xp:16,loot:[['bread',.6],['cake',.4]],resp:5,aw:'#c03030'},
 fish:{n:'Fish stall',lvl:42,xp:42,loot:[['raw_salmon',.5],['raw_tuna',.35],['raw_lobster',.15]],resp:10,aw:'#3060c0'},
 gem:{n:'Gem stall',lvl:75,xp:160,loot:[['uncut_sapphire',.6],['uncut_emerald',.25],['uncut_ruby',.12],['uncut_diamond',.03]],resp:60,aw:'#7030a0'}};
const MON={
 chicken:{n:'Chicken',lvl:1,hp:3,att:1,str:1,def:1,ab:0,sb:0,db:-20,spd:4,resp:18,drops:[['bones',1,1,1],['raw_chicken',1,1,1],['feather',5,15,1]]},
 cow:{n:'Cow',lvl:2,hp:8,att:1,str:1,def:1,ab:0,sb:0,db:-15,spd:4,resp:22,drops:[['bones',1,1,1],['raw_beef',1,1,1],['cowhide',1,1,1]]},
 rat:{n:'Rat',lvl:3,hp:5,att:2,str:3,def:2,ab:0,sb:0,db:0,spd:4,resp:18,drops:[['bones',1,1,1],['raw_rat',1,1,1]]},
 goblin:{n:'Goblin',lvl:5,hp:5,att:1,str:1,def:1,ab:0,sb:0,db:-15,spd:4,resp:20,drops:[['bones',1,1,1],['coins',1,25,.6],['bronze_dagger',1,1,1/14],['bronze_med_helm',1,1,1/18],['bronze_sq_shield',1,1,1/25],['copper_ore',1,1,1/12],['tin_ore',1,1,1/12],['thread',2,6,1/10]]},
 skeleton:{n:'Skeleton',lvl:22,hp:29,att:17,str:17,def:17,ab:0,sb:0,db:0,spd:4,agg:1,resp:25,drops:[['bones',1,1,1],['coins',10,90,.5],['iron_sword',1,1,1/16],['iron_scimitar',1,1,1/24],['iron_med_helm',1,1,1/16],['steel_dagger',1,1,1/30],['iron_ore',1,1,1/10],['coal',1,2,1/12],['uncut_sapphire',1,1,1/40]]},
 giant:{n:'Hill giant',lvl:28,hp:35,att:18,str:22,def:26,ab:18,sb:16,db:0,spd:5,resp:25,drops:[['big_bones',1,1,1],['coins',20,160,.6],['iron_platelegs',1,1,1/20],['steel_med_helm',1,1,1/24],['steel_scimitar',1,1,1/40],['coal',1,3,1/8],['mithril_ore',1,1,1/30],['amulet_str',1,1,1/90],['uncut_emerald',1,1,1/50]]},
 knight:{n:'Outlaw',lvl:33,hp:42,att:25,str:25,def:25,ab:10,sb:10,db:40,spd:4,agg:1,resp:30,drops:[['bones',1,1,1],['coins',30,200,.55],['steel_platelegs',1,1,1/24],['steel_sq_shield',1,1,1/24],['mithril_dagger',1,1,1/40],['mithril_bar',1,1,1/30],['iron_bar',1,2,1/10],['uncut_ruby',1,1,1/60]]},
 demon:{n:'Lesser demon',lvl:82,hp:79,att:68,str:70,def:71,ab:0,sb:0,db:10,spd:4,agg:1,resp:40,drops:[['coins',60,600,.75],['adamant_scimitar',1,1,1/30],['adamant_med_helm',1,1,1/24],['mithril_platelegs',1,1,1/20],['rune_med_helm',1,1,1/70],['rune_dagger',1,1,1/50],['adamantite_ore',1,2,1/12],['swordfish',1,2,1/10],['uncut_diamond',1,1,1/60]]},
 wolf:{n:'Wolf',lvl:14,hp:18,att:12,str:12,def:10,ab:0,sb:0,db:0,spd:3,agg:1,resp:25,drops:[['bones',1,1,1],['wolf_pelt',1,1,.85],['raw_beef',1,1,.3],['coins',2,20,.3]]},
 spider:{n:'Giant spider',lvl:9,hp:10,att:8,str:8,def:6,ab:0,sb:0,db:0,spd:4,resp:20,drops:[['thread',2,6,.7],['coins',1,15,.4]]},
 scorpion:{n:'Scorpion',lvl:14,hp:17,att:12,str:12,def:14,ab:0,sb:0,db:20,spd:4,agg:1,resp:25,drops:[['coins',5,40,.5],['gold_ore',1,1,1/6],['uncut_sapphire',1,1,1/40]]},
 troll:{n:'Ice troll',lvl:60,hp:70,att:55,str:55,def:50,ab:20,sb:20,db:20,spd:4,agg:1,resp:35,drops:[['big_bones',1,1,1],['coins',40,400,.7],['mithril_platelegs',1,1,1/24],['adamant_sq_shield',1,1,1/40],['raw_shark',1,2,1/8],['uncut_emerald',1,1,1/30],['uncut_ruby',1,1,1/50]]},
 bear:{n:'Grizzly bear',lvl:21,hp:27,att:17,str:20,def:15,ab:0,sb:5,db:0,spd:4,agg:0,resp:30,drops:[['bones',1,1,1],['bear_fur',1,1,1],['raw_beef',1,2,1],['coins',5,40,.3]]},
 boar:{n:'Wild boar',lvl:11,hp:14,att:9,str:11,def:8,ab:0,sb:0,db:0,spd:4,agg:0,resp:25,drops:[['bones',1,1,1],['raw_beef',1,1,1],['cowhide',1,1,.3]]},
 crab:{n:'Shore crab',lvl:13,hp:20,att:8,str:9,def:16,ab:0,sb:0,db:30,spd:4,agg:1,resp:25,drops:[['coins',3,30,.4],['raw_lobster',1,1,.15],['uncut_sapphire',1,1,1/50]]},
 polar:{n:'Polar bear',lvl:68,hp:96,att:52,str:58,def:44,ab:0,sb:16,db:4,spd:4,agg:1,resp:99,drops:[['polar_fur',1,2,1],['big_bones',1,1,1],['raw_beef',2,4,1],['coins',80,300,.6]]},
 moose:{n:'Moose',lvl:34,hp:46,att:24,str:30,def:22,ab:0,sb:10,db:0,spd:5,agg:0,resp:60,drops:[['big_bones',1,1,1],['raw_beef',2,4,1],['cowhide',1,2,1],['coins',10,60,.4]]},
 deer:{n:'Red deer',lvl:7,hp:10,att:3,str:3,def:3,ab:0,sb:0,db:0,spd:4,agg:0,resp:40,drops:[['bones',1,1,1],['raw_beef',1,2,1],['cowhide',1,1,.4]]},
 frog:{n:'Giant frog',lvl:8,hp:12,att:7,str:8,def:5,ab:0,sb:0,db:0,spd:4,agg:0,resp:20,drops:[['bones',1,1,1],['raw_chicken',1,1,.5]]},
 mummy:{n:'Mummy',lvl:38,hp:48,att:30,str:30,def:30,ab:10,sb:10,db:10,spd:4,agg:1,resp:30,drops:[['bones',1,1,1],['coins',20,250,.6],['gold_bar',1,2,1/8],['uncut_ruby',1,1,1/30],['thread',5,15,.3]]},
 golem:{n:'Rock golem',lvl:48,hp:60,att:38,str:42,def:55,ab:0,sb:10,db:60,spd:5,agg:0,resp:35,drops:[['coins',30,300,.5],['iron_ore',2,5,.5],['coal',2,6,.5],['mithril_ore',1,3,1/5],['uncut_emerald',1,1,1/20]]},
 imp:{n:'Fire imp',lvl:52,hp:45,att:48,str:40,def:40,ab:20,sb:10,db:10,spd:3,agg:1,resp:30,drops:[['coins',40,350,.7],['adamant_dagger',1,1,1/30],['adamantite_ore',1,1,1/10],['uncut_ruby',1,1,1/25]]},
 wisp:{n:'Will-o\'-wisp',lvl:30,hp:30,att:28,str:24,def:30,ab:30,sb:0,db:30,spd:4,agg:0,resp:30,drops:[['coins',30,200,.6],['magic_logs',1,2,1/6],['uncut_diamond',1,1,1/60],['uncut_emerald',1,1,1/30]]},
 wyrm:{n:'Ash Wyrm',lvl:186,hp:300,att:150,str:130,def:110,ab:60,sb:40,db:50,spd:5,agg:1,boss:1,resp:150,drops:[['wyrm_bones',1,1,1],['coins',2000,9000,1],['rune_platebody',1,1,1/6],['rune_platelegs',1,1,1/5],['rune_scimitar',1,1,1/5],['rune_sq_shield',1,1,1/6],['runite_ore',2,5,1/3],['shark',3,6,1/2],['uncut_diamond',1,3,1/3],['dragon_scimitar',1,1,1/12]]}};
/* NPC looks. opts: list of options. pp: pickpocket profile key */
const PICK={
 man:{lvl:1,xp:8,gp:3,dmg:1,n:'man'},farmer:{lvl:10,xp:14.5,gp:9,dmg:1,n:'farmer',extra:[['raw_beef',.2]]},
 guard:{lvl:40,xp:46.8,gp:30,dmg:2,n:'guard'},knight:{lvl:55,xp:84.3,gp:50,dmg:3,n:'knight'},
 paladin:{lvl:70,xp:151.8,gp:80,dmg:3,n:'paladin',extra:[['uncut_sapphire',.05]]},hero:{lvl:80,xp:273,gp:250,dmg:4,n:'hero',extra:[['uncut_ruby',.04],['uncut_diamond',.015]]}};
const CHAT=['Nice weather today.','Have you seen the Cook? She looks frantic.','Beware the Ashen Wastes!','I heard a roar from the north last night.','Lovely day for fishing.','Mind your purse around here...','The smith is always banging away.','Buying bread from the stall again.','Wish I could swing on that rope course.'];

for(const k in IT)IT[k].st=1;

/* realism pass: no fictional creatures anywhere in the world */
const FANTASY=new Set(['goblin','skeleton','giant','demon','troll','mummy','golem','imp','wisp','wyrm','spider','frog']);
it('waterskin',{n:'Waterskin (empty)',ic:'pbag',c:'#7a5a38',v:30,ex:'A leather waterskin. Fill it at a stream or lake.'});
for(let k=1;k<=4;k++)it('waterskin'+k,{n:`Waterskin (${k}/4)`,ic:'pbag',c:'#6a4a2e',v:30,ex:'A leather waterskin with fresh water in it.'});
