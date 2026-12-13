/* ======================================================================
   ALIVE: the animals get on with their lives.
   - Places along the animal trails where they do things: a rubbing tree where bears scratch their backs,
     a mineral lick where deer, moose, goats and cattle stop to lick the ground, a scent post where wolves and
     foxes sniff. They look like ordinary parts of the world.
   - Grazers stop and stare at you before deciding whether to bolt.
   - An animal caught on a tree notices and finds another way round.
   - Eagles, owls and herons hunt: a dive at a fish, hare or small bird, and sometimes they catch it.
   - Black, brown and sun bears; grizzly mothers with cubs, who will not let you near.
   - More snakes in the rainforest (shy ones); eagles are tougher.
   - Huge flocks crossing the sky: geese in long V's by day, starlings wheeling at dusk.
   ====================================================================== */
/* ---------- species ---------- */
function addMammal(k,A,sigN){ANIM[k]=A;if(A.sig&&!IT[A.sig]){SIG[A.sig]=sigN;it(A.sig,{n:sigN,ic:'hide',c:A.c1||'#5a4030',img:null,v:Math.round(10+A.lv*A.lv*.09),wt:1,sig:1,ex:`From a ${A.n.toLowerCase()}. Proof for contracts; crafters and traders buy it too.`});NOIMG.add(A.sig)}
 const[lo,hi]=A.stat,lvl=Math.round((lo+hi)/2),S=SZ[A.sz||'m'];const drops=[[S.meat,1,1,1],[S.bone,1,1,1],[A.sig,1,1,1]];A.drops=drops;
 MON[k]={n:A.n,lvl,hp:hi,att:Math.round(lo*.9),str:Math.round(lo*.95),def:Math.round(lo*.8),ab:0,sb:Math.round(lo*.2),db:Math.round(lo*.1),spd:A.tm==='aggr'?4:5,agg:A.tm==='aggr'?1:0,resp:99,drops};
 if(A.sc)mobSizeOv[k]=A.sc;if(A.tm==='aggr'&&!MSPD[k])MSPD[k]=3.3;if(A.tm!=='aggr'&&!MSPD[k])MSPD[k]=3.4}
addMammal('blackbear',{n:'Black bear',zr:{4:4,3:4},lv:42,g:[1,1],tm:'defend',hab:[B_.FO,B_.AU,B_.TG,B_.PL,B_.RV],maxAlt:60,base:'bear',sc:1.0,pal:{'#6a4a2a':'#1c1916','#5a3a1e':'#121010'},stat:[30,52],sz:'l',sig:'black_bear_pelt',bear:1,fish:1},'Black bear pelt');
addMammal('brownbear',{n:'Brown bear',zr:{2:5,3:6},lv:56,g:[1,1],tm:'defend',hab:[B_.TG,B_.FO,B_.RV,B_.MR],base:'bear',sc:1.18,pal:{'#6a4a2a':'#7a5232','#5a3a1e':'#5c3c22'},stat:[42,70],sz:'l',sig:'brown_bear_pelt',bear:1,fish:1},'Brown bear pelt');
addMammal('sunbear',{n:'Sun bear',zr:{6:5},lv:30,g:[1,1],tm:'defend',hab:[B_.JU],base:'bear',sc:.72,pal:{'#6a4a2a':'#1a1612','#5a3a1e':'#2a2016'},stat:[20,40],sz:'m',sig:'sun_bear_pelt',bear:1},'Sun bear pelt');
Object.assign(POP_CAP,{blackbear:3,brownbear:2,sunbear:2,snake:10});
for(const k of['blackbear','brownbear','sunbear'])if(PREY.grizzly&&!PREY[k])PREY[k]=k==='sunbear'?[]:['deer','boar','beaver'];
if(window.SNDMAP){for(const[k,p]of[['blackbear',.85],['brownbear',.75],['sunbear',1.1]])SNDMAP[k]={c:[],st:'walk',sp:.8*p,sv:.9,run:'gallop',rp:.8*p,rv:.9,dr:.8*p,pt:.85*p,eat:'flesh',ep:.9*p,d:['breath',1.2*p],v:.8};SNDNAMES.blackbear='Black bear';SNDNAMES.brownbear='Brown bear';SNDNAMES.sunbear='Sun bear'}
/* grizzlies keep their distance unless crossed — except mothers */ANIM.grizzly.tm='defend';MON.grizzly.agg=0;
/* rainforest snakes: many more of them, and they slip away from people */ANIM.snake.tm='flee';ANIM.snake.zr={7:1,6:1};MON.snake.agg=0;
/* eagles are tougher birds */ANIM.eagle.lv=60;ANIM.eagle.stat=[44,70];Object.assign(MON.eagle,{lvl:57,hp:70,att:40,str:42,def:36});
/* grizzly mothers: a quarter come with one or two cubs at half size */
{const _eh=ecoHerd;window.ecoHerd=ecoHerd=function(k,n,x,z){const g=_eh(k,n,x,z);try{if(k==='grizzly'&&g.mem.length===1&&Math.random()<.25){const mum=g.mem[0];mum.mama=1;const nc=1+(Math.random()<.45?1:0);
  for(let i=0;i<nc;i++){const c=spawnMob('grizzly',mum.x-1.5-i,mum.z+1+i,{x,z,r:8},0,null,null);if(!c)continue;c.grow=c.szK=.5;c.cub=1;c.hp=Math.ceil(c.d.hp*.35);c.eco={g,role:'herd'};c.home={x:c.x,y:c.y,z:c.z};g.mem.push(c)}}}catch(e){}return g}}
/* ---------- action places along the animal trails ---------- */
const PROPS={list:null,grid:new Map(),G:32};
const PROPK={rub:{who:['grizzly','blackbear','brownbear','specbear','sunbear','polar'],bio:[B_.FO,B_.AU,B_.TG,B_.RV,B_.PL,B_.JU,B_.MR]},
 lick:{who:['deer','marshdeer','reindeer','moose','goat','hcattle','cow','horse','muskox','guanaco','vicuna','tapir','capybara'],bio:null},
 berry:{who:['grizzly','blackbear','brownbear','specbear','sunbear'],bio:[B_.FO,B_.AU,B_.TG,B_.PL,B_.JU,B_.MR,B_.RV,B_.HI]},
 scent:{who:['wolf','fox','arcticfox','andeanfox','manedwolf','wolverine','lynx','puma','jaguar'],bio:null}};
function props(){if(PROPS.list)return PROPS.list;if(!ATRAILS.length)return[];PROPS.list=[];const rng=mkRng(FIXSEED+4471);
 for(const T of ATRAILS){if(T.dead)continue;const P=T.pts;let acc=rng()*150;for(let i=0;i+1<P.length;i++){const[ax,az]=P[i],[bx,bz]=P[i+1],L=Math.hypot(bx-ax,bz-az);if(L<1)continue;acc+=L;if(acc<190)continue;acc=0;
   const t=rng(),x=ax+(bx-ax)*t,z=az+(bz-az)*t,ux=(bx-ax)/L,uz=(bz-az)/L,sd=rng()<.5?-1:1,ox=x-uz*sd*3.2,oz=z+ux*sd*3.2;const c=col(Math.floor(ox),Math.floor(oz));if(c.h<=SEA||(typeof nearTown==='function'&&nearTown(ox,oz,30)))continue;
   let k=null;const r=rng();if(PROPK.rub.bio.includes(c.b)&&!c.cold&&r<.4)k='rub';else if(r<.72)k='lick';else k='scent';if(c.cold&&k==='rub')k='scent';
   const p={k,x:ox,z:oz,y:c.h+1,tx:x,tz:z,b:c.b,cold:c.cold,id:PROPS.list.length,cool:0};PROPS.list.push(p);const key=Math.floor(ox/PROPS.G)*100003+Math.floor(oz/PROPS.G);(PROPS.grid.get(key)||PROPS.grid.set(key,[]).get(key)).push(p)}}
 /* berry bushes: little thickets a few steps off the trails wherever bears live — blueberries in the taiga, raspberries and
    brambles in the woods and meadows, bright fruit in the jungle */const rb=mkRng(FIXSEED+9133);
 for(const T of ATRAILS){if(T.dead)continue;const P=T.pts;let acc=rb()*120;for(let i=0;i+1<P.length;i++){const[ax,az]=P[i],[bx,bz]=P[i+1],L=Math.hypot(bx-ax,bz-az);if(L<1)continue;acc+=L;if(acc<130)continue;acc=0;
   const t=rb(),x=ax+(bx-ax)*t,z=az+(bz-az)*t,ux=(bx-ax)/L,uz=(bz-az)/L,sd=rb()<.5?-1:1,off=4+rb()*4,ox=x-uz*sd*off,oz=z+ux*sd*off;const c=col(Math.floor(ox),Math.floor(oz));
   if(c.h<=SEA||!PROPK.berry.bio.includes(c.b)||(c.cold&&c.b!==B_.TG)||(typeof nearTown==='function'&&nearTown(ox,oz,30))||rb()<.25)continue;
   const p={k:'berry',x:ox,z:oz,y:c.h+1,tx:x,tz:z,b:c.b,cold:c.cold,id:PROPS.list.length,cool:0};PROPS.list.push(p);const key=Math.floor(ox/PROPS.G)*100003+Math.floor(oz/PROPS.G);(PROPS.grid.get(key)||PROPS.grid.set(key,[]).get(key)).push(p)}}
 return PROPS.list}
function propNear(x,z,R){props();const G=PROPS.G,cx=Math.floor(x/G),cz=Math.floor(z/G);let best=null,bd=R;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=PROPS.grid.get((cx+a)*100003+cz+b);if(!L)continue;for(const p of L){const d=Math.hypot(p.x-x,p.z-z);if(d<bd){bd=d;best=p}}}return best}
{const _gc=genChunk;window.genChunk=genChunk=function(cx,cz){const c=_gc(cx,cz);try{props();const x0=cx*CH,z0=cz*CH;for(const p of PROPS.list){if(p.x<x0||p.x>=x0+CH||p.z<z0||p.z>=z0+CH)continue;c.objs=c.objs||[];
   if(p.k==='rub'){const k=p.b===B_.TG?'pine':'oak';c.objs.push({t:'tree',k,x:p.x,y:p.y,z:p.z,v:p.id*31+7,sc:.85,rub:1,a:Math.atan2(p.tx-p.x,p.tz-p.z),b:p.b,cold:p.cold})}
   else c.objs.push({t:'prop',k:p.k,x:p.x,y:p.y,z:p.z,a:p.id*1.7,v:p.id,cold:p.cold,b:p.b})}}catch(e){console.error(e)}return c}}
{const _do=drawObj;window.drawObj=drawObj=function(o){if(o.t!=='prop')return _do(o);const rng=mkRng(o.v*313+5);X.reset();X.t(o.x,o.y,o.z);X.r(1,o.a||0);
  if(o.k==='rubmark'){/* a bear's rubbing tree: on the trail side the bark is worn clean off in a tall patch, polished smooth and pale, the
     edges torn and peeling; hair snagged in the splinters; claw scores up above; the ground at the foot trampled bare */
   const R=o.r||.3,W=cc('#cdb48c'),W2=cc('#b89a72'),Dk=cc('#6e5236'),Hair=[cc('#5a4028'),cc('#6e5034'),cc('#3e2c1c')],Bk=cc('#4a3a2a');
   /* the worn patch, wrapped round the trunk in narrow staves */const n=13,span=1.7;for(let i=0;i<n;i++){const f=i/(n-1),th=(f-.5)*span,edge=Math.abs(f-.5)*2;const y0=.3+rng()*.12+edge*edge*.35,y1=1.75+rng()*.2-edge*edge*.45;
    X.push();X.r(1,th);const rr=R+.012;box(-R*span/n*.55,y0,rr-.05,R*span/n*.55,y1,rr+.012+(1-edge)*.012,edge>.75?W2:W);
    /* torn bark lip along the edge */if(edge>.8){box(-R*span/n*.55,y0-.06,rr+.01,R*span/n*.55,y1+.06,rr+.06,Dk)}X.pop()}
   /* peeling strips hanging from the top edge */for(let i=0;i<4;i++){const th=(rng()-.5)*span*.9;X.push();X.r(1,th);X.t(0,1.75+rng()*.1,R+.05);X.r(0,.25+rng()*.3);box(-.035,-.42-rng()*.25,0,.035,0,.018,Bk);X.pop()}
   /* hair caught in the splinters */for(let i=0;i<14;i++){const th=(rng()-.5)*span*.85,y=.55+rng()*1.1;X.push();X.r(1,th);X.t(0,y,R+.035);const H=Hair[i%3];box(-.015,-.05,0,.015,.02,.03,H);box(-.006,-.1,.005,.006,-.04,.028,H);X.pop()}
   /* claw scores higher up: four parallel grooves, raking down and across */for(let set=0;set<2;set++){const th0=(rng()-.5)*.8,y0=2.05+set*.45+rng()*.2;for(let c=0;c<4;c++)for(let k=0;k<7;k++){X.push();X.r(1,th0+c*.075+k*.018);box(-.012,y0-k*.06,R-.01,.012,y0-k*.06+.07,R+.022,c%2?Dk:cc('#d8c4a0'));X.pop()}}
   /* the foot of the tree: trampled bare, bark chips, a few prints */blob(0,.02,R+.6,.95,.05,.7,cc(o.cold?'#c8ccd0':'#6a5440'),rng()*1e4,.25);for(let i=0;i<9;i++){const a=(rng()-.5)*1.8,r=R+.2+rng()*.8;X.push();X.r(1,a);X.t(0,.06,r);X.r(1,rng()*3);box(-.05,0,-.02,.05,.025,.03,i%2?W2:Bk);X.pop()}
   for(let i=0;i<3;i++){X.push();X.r(1,(rng()-.5)*1.2);X.t(0,.055,R+.7+rng()*.4);box(-.09,0,-.11,.09,.012,.09,cc('#4a3a2c'));for(let t=0;t<5;t++)box(-.09+t*.042,0,-.2,-.07+t*.042,.012,-.15,cc('#4a3a2c'));X.pop()}}
  else if(o.k==='lick'){/* a mineral lick: a scraped patch of churned grey mud following the lie of the ground, crusted with salt in small
     cracked flakes and rust-stained seeps, a lumpy salt-crusted boulder with white bloom running down it, hoofprints all round */
   X.reset();X.t(o.x,o.y,o.z);const gy=(dx,dz)=>{let t=0;for(const[a,b]of[[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]]){try{t+=col(Math.floor(o.x+dx+a),Math.floor(o.z+dz+b)).h+1}catch(e){t+=o.y}}return t/4-o.y};
   const at=(dx,dz,f)=>{X.push();X.t(dx,gy(dx,dz),dz);f();X.pop()};
   const Mud=cc(o.cold?'#9a9a96':'#8e7a60'),Mud2=cc(o.cold?'#aaaaa6':'#7c6850'),Salt=[cc('#ece6d8'),cc('#ddd4c2'),cc('#cfc6b2')],Rust=cc('#a8683a'),Rk=cc('#8c867a'),Rk2=cc('#a29c90'),D=cc('#3e3226');
   for(let i=0;i<11;i++){const a=rng()*TAU,r=Math.sqrt(rng())*1.25,dx=Math.cos(a)*r,dz=Math.sin(a)*r*.85;at(dx,dz,()=>{X.r(1,rng()*3);const w=.45+rng()*.35,d=.35+rng()*.3;box(-w,-.06,-d,w,.015,d,i%3?Mud:Mud2)})}
   for(let i=0;i<26;i++){const a=rng()*TAU,r=Math.sqrt(rng())*1.2,dx=Math.cos(a)*r,dz=Math.sin(a)*r*.85,w=.05+rng()*.1;at(dx,dz,()=>{X.r(1,rng()*3);box(-w,.02,-w*.7,w,.045,w*.7,Salt[i%3])})}
   for(let i=0;i<3;i++){const a=rng()*TAU,r=.4+rng()*.7,dx=Math.cos(a)*r,dz=Math.sin(a)*r;at(dx,dz,()=>{X.r(1,rng()*3);box(-.22,.02,-.035,.22,.04,.035,Rust)})}
   const bx=.5,bz=-.2;at(bx,bz,()=>{blob(0,.2,0,.55,.4,.46,Rk,rng()*1e4,.3);blob(.12,.5,-.04,.36,.2,.3,Rk2,rng()*1e4,.25);blob(-.06,.64,.04,.28,.07,.24,Salt[0],rng()*1e4,.2);
    for(let i=0;i<5;i++){const a=rng()*TAU;X.push();X.r(1,-a);X.t(0,.25,.4);box(-.035,0,-.015,.035,.18+rng()*.15,.02,Salt[i%3]);X.pop()}});
   at(-.65,.45,()=>{blob(0,.08,0,.26,.15,.22,Rk2,rng()*1e4,.25);blob(0,.2,0,.17,.04,.15,Salt[1],rng()*1e4,.2)});
   for(let i=0;i<16;i++){const a=rng()*TAU,r=1.15+rng()*.6,dx=Math.cos(a)*r,dz=Math.sin(a)*r*.85;at(dx,dz,()=>{X.r(1,rng()*TAU);box(-.06,.01,-.07,-.01,.025,.06,D);box(.01,.01,-.07,.06,.025,.06,D)})}}
  else if(o.k==='berry'){/* a low, spreading thicket, heavy with fruit */const lf=o.b===B_.TG?cc('#3e5a34'):o.b===B_.JU?cc('#2e6a2a'):o.b===B_.AU?cc('#6a6a2a'):cc('#3f6a30'),lf2=lit(lf,1.12),B=cc(BERRYC(o)),B2=lit(B,1.25);
   const n=4+Math.floor(rng()*3);for(let i=0;i<n;i++){const a=i/n*TAU+rng(),r=.35+rng()*.5;blob(Math.cos(a)*r,.35+rng()*.2,Math.sin(a)*r,.5+rng()*.25,.38+rng()*.2,.5+rng()*.25,i%2?lf:lf2,rng()*1e4,.35)}
   for(let i=0;i<70;i++){const a=rng()*TAU,r=.25+rng()*1.0,y=.25+rng()*.7,s_=.032+rng()*.022;box(Math.cos(a)*r-s_,y-s_,Math.sin(a)*r-s_,Math.cos(a)*r+s_,y+s_,Math.sin(a)*r+s_,i%3?B:B2)}}
  else if(o.k==='scent'){/* an old stump by the trail, darker at the base where it's been marked */const S=cc('#6a5038');blob(0,.35,0,.42,.38,.4,S,rng()*1e4,.25);blob(0,.72,0,.36,.06,.34,cc('#b09068'),rng()*1e4,.15);blob(.1,.08,.1,.6,.1,.55,cc('#4a4030'),rng()*1e4,.3);if(o.cold)blob(0,.76,0,.34,.06,.32,cc('#eef2f4'),rng()*1e4,.2)}}}
/* ---------- behaviour layered over each animal's own movement ---------- */
const STARE=new Set(['deer','marshdeer','reindeer','moose','goat','guanaco','vicuna','horse','muskox','hare','viscacha','capybara','tapir']);
function propUse(m,now){const A=ANIM[m.k];if(!A||m.cub||m.fish||m.flyer||m._act||m.tgt||(m.fleeT||0)>now||now<(m._actCool||0))return;const p=propNear(m.x,m.z,9);if(!p||now<p.cool)return;
 if(!PROPK[p.k].who.includes(m.k))return;if(Math.random()>.35){m._actCool=now+20000;return}
 m._act={p,ph:'go',until:now+(p.k==='rub'?11000+Math.random()*7000:p.k==='lick'?15000+Math.random()*15000:5000+Math.random()*4000),t0:now};p.cool=now+40000}
{const _mf=mobFrame;window.mobFrame=mobFrame=function(m,dt){const ox=m.x,oz=m.z;_mf(m,dt);if(!m.alive||m.fish||m.flyer)return;const now=performance.now();
  /* doing something at a place on the trail */const a=m._act;if(a){if(m.tgt||(m.fleeT||0)>now||now>a.until+20000){m._act=null;m._actCool=now+120000;return}const p=a.p;
   let sx=p.x,sz=p.z;if(p.k==='rub'){const dx=p.tx-p.x,dz=p.tz-p.z,l=Math.hypot(dx,dz)||1;sx=p.x+dx/l*(.75+mobSize(m)*.35);sz=p.z+dz/l*(.75+mobSize(m)*.35)}else if(p.k==='scent'){sx=p.x+.9;sz=p.z+.4}else if(p.k==='berry'){const dx=p.tx-p.x,dz=p.tz-p.z,l=Math.hypot(dx,dz)||1;sx=p.x+dx/l*(1.1+mobSize(m)*.4);sz=p.z+dz/l*(1.1+mobSize(m)*.4)}
   if(a.ph==='go'){const dx=sx-m.x,dz=sz-m.z,L=Math.hypot(dx,dz);if(L<.25){a.ph='do';a.until=now+(a.until-a.t0)}else{const s=Math.min(L,dt*1.4);m.x=ox+dx/L*s;m.z=oz+dz/L*s;m.yaw=Math.atan2(-dx,-dz);m.spd=1.4}}
   if(a.ph==='do'){m.x=sx;m.z=sz;m.spd=0;if(now>a.until){m._act=null;m._actCool=now+180000+Math.random()*120000;return}
    if(p.k==='rub'){/* back to the bark: sway side to side, up on the hind legs now and then */const yaw=Math.atan2(-(sx-p.x),-(sz-p.z));const t=now/420;m.yaw=yaw+Math.sin(t)*.22;m.x+=Math.cos(yaw)*Math.sin(t)*.12;m.z-=Math.sin(yaw)*Math.sin(t)*.12;m.rear=Math.max(0,Math.sin(now/2600))*.5;
     if(Math.random()<dt*.6)try{part(p.x,p.y+1+Math.random(),p.z,(Math.random()-.5)*.03,.02,(Math.random()-.5)*.03,[.55,.42,.3],2)}catch(e){}}
    else{/* head down: licking the crust, nose to the stump, or stripping the berries */m.drink=now;if(p.k==='berry'){m.hunger=Math.min(100,(m.hunger??50)+dt*9);if(m.hunger>=100)a.until=Math.min(a.until,now+2000);if(Math.random()<dt*.8)try{part(p.x+(Math.random()-.5)*.8,p.y+.6+Math.random()*.4,p.z+(Math.random()-.5)*.8,(Math.random()-.5)*.02,.015,(Math.random()-.5)*.02,BERRYC(p),2)}catch(e){}}m.yaw=Math.atan2(-(p.x-sx),-(p.z-sz))+(p.k==='lick'?Math.sin(now/3000)*.6:0)}}
   return}m.rear=0;
  /* stop and stare: a grazer that hears you looks up and watches before deciding */if(STARE.has(m.k)&&!P.invis&&!m.tgt&&!((m.fleeT||0)>now)){const d=Math.hypot(P.x-m.x,P.z-m.z);
   if(d<42&&d>16&&!P.crouch){if(!m._stare&&now>(m._stareCool||0)&&Math.random()<dt*.8){m._stare=now+2500+Math.random()*4000;m._stareCool=now+25000}}
   if(m._stare&&now<m._stare){m.x=ox;m.z=oz;m.spd=0;const ty=Math.atan2(-(P.x-m.x),-(P.z-m.z));let dy=((ty-m.yaw+Math.PI*3)%TAU)-Math.PI;m.yaw+=dy*Math.min(1,dt*3);m.drink=0;return}if(m._stare&&now>=m._stare)m._stare=0}
  /* stuck: judged over a few seconds, not a frame — an animal that means to be going somewhere but has covered under a metre
     in 2.5 s (sliding along a trunk, wedged against a rock, pacing a bank) is stuck. It picks the clearest way out that still
     heads roughly where it wanted to go; if that keeps failing it gives up on that goal and, as a last resort, hops clear. */
  unstick(m,ox,oz,dt,now);
  /* grizzly mothers with cubs: come too close and she charges */if(m.mama&&!P.invis&&!P.dead){const cubs=m.eco&&m.eco.g.mem.some(c=>c.cub&&c.alive);const d=Math.hypot(P.x-m.x,P.z-m.z);if(cubs&&d<24&&!m.tgt){m.tgt=1;m.cd=1;try{animalSound(m,'alarm')}catch(e){};msg('A mother grizzly — she\'s coming for you!','#c00')}if(m.tgt&&d>60){m.tgt=0}}}}
setInterval(()=>{try{const now=performance.now();for(const m of MOBS){if(!m.alive||Math.abs(m.x-P.x)+Math.abs(m.z-P.z)>150)continue;propUse(m,now)}}catch(e){}},700);
/* the sounds: licking sounds like grazing; sniffing is quiet */{const _d=doing;window.doing=doing=function(m,now){if(m._act&&m._act.ph==='do'){const S=spFor(m);if(m._act.p.k==='lick'||m._act.p.k==='berry')return['graze',(S&&S.ep)||1,.5];return null}if(m._stare&&now<m._stare)return null;if(m._eat&&now>m._eat.walk){const S=spFor(m);return['graze',(S&&S.ep)||1,.45]}return _d(m,now)}}
/* a bear rearing against a tree */{const _dm=drawMob;window.drawMob=drawMob=function(m,now){if(!m.rear)return _dm(m,now);const r=m.rear;const _xr=X.r;let first=true;X.r=function(ax,an){_xr.call(X,ax,an);if(first&&ax===1){first=false;_xr.call(X,0,r);X.t(0,r*.6,0)}};try{return _dm(m,now)}finally{X.r=_xr}}}
/* ---------- hunting from the air ---------- */
const HUNTB={eagle:{prey:k=>k==='hare'||k==='viscacha'||k==='rat'||k==='songbird'||(k.startsWith('f_')&&!/shark|tuna|whale|sturg|cod|halibut|marlin/.test(k)),R:110,ok:.45,night:0},
 blackcrown:{prey:k=>k==='hare'||k==='songbird'||k.startsWith('f_'),R:70,ok:.5,night:0},owl:{prey:k=>k==='hare'||k==='rat'||k==='viscacha',R:45,ok:.5,night:1},
 heron:{prey:k=>k.startsWith('f_')&&!['f_tuna','f_swordfish','f_shark','f_pike'].includes(k),R:22,ok:.55,night:0,low:1},jabiru:{prey:k=>k.startsWith('f_')&&!['f_tuna','f_swordfish','f_shark','f_pike','f_salmon'].includes(k),R:22,ok:.5,low:1},
 gull:{prey:k=>k==='f_mackerel'||k==='f_anchovies',R:30,ok:.4,low:1}};
function huntTick(dt){const now=performance.now();let h=12;try{h=hourNow()}catch(e){}const night=h<5||h>21;
 for(const f of FLOCKS){const H=HUNTB[f.k];if(!H)continue;const b=f.mem[0];if(!b||!b.alive)continue;const F=b.fl;
  if(!F.hunt){if(Math.hypot(b.x-P.x,b.z-P.z)>170||now<(f.huntCool||0)||(H.night&&!night)||(!H.night&&night&&H.night!==undefined&&H.night===1))continue;if(Math.random()>dt/(f.hungry?4:9))continue;f.huntCool=now+16000+Math.random()*10000;
   let best=null,bd=H.R;for(const m of MOBS){if(!m.alive||m===b||m.flyer&&m.fl&&m.fl.st!=='perch'||!H.prey(m.k))continue;const d=Math.hypot(m.x-b.x,m.z-b.z);if(d<bd){if(m.fish){const W=waterCol(m.x,m.z);if(!W||m.y<W.top-1.4)continue}bd=d;best=m}}
   if(best){F.hunt={prey:best,ph:'dive',t0:now};F.st='fly';F.soarT=0}continue}
  const hu=F.hunt,pr=hu.prey;if(hu.ph==='dive'){if(!pr.alive||now-hu.t0>14000){hu.ph='up';hu.t0=now;continue}const ty=pr.fish?(waterCol(pr.x,pr.z)||{top:pr.y}).top-.1:pr.y+.3;const dx=pr.x-b.x,dy=ty-b.y,dz=pr.z-b.z,L=Math.hypot(dx,dy,dz);
   const sp=(H.low?9:20)*dt;if(L<1.1){/* the strike */const win=Math.random()<H.ok;try{if(pr.fish){splash(pr.x,ty,pr.z)}else animalSound(pr,'die')}catch(e){}
    if(win){pr.alive=0;const i=MOBS.indexOf(pr);if(i>=0)MOBS.splice(i,1);hu.carry=pr.k}else if(!pr.fish){pr.fleeT=now+9000;pr.panX=b.x;pr.panZ=b.z}hu.ph='up';hu.t0=now}
   else{b.x+=dx/L*Math.min(L,sp);b.y+=dy/L*Math.min(L,sp);b.z+=dz/L*Math.min(L,sp);b.yaw=Math.atan2(-dx,-dz);F.vx=dx/L*sp/dt;F.vy=dy/L*sp/dt;F.vz=dz/L*sp/dt;b.spd=sp/dt;b.ph+=dt*(H.low?14:4)}}
  else if(hu.ph==='up'){if(now-hu.t0>3500){F.hunt=null;continue}b.y+=dt*4;b.ph+=dt*14}}}
function splash(x,y,z){try{burst(x,y,z,'#d8e8f0',8,.06)}catch(e){}try{playAt('splash',1,.7,x,z,40)}catch(e){}}
{const _bt=birdTick;window.birdTick=birdTick=function(dt){const hunting=[];for(const f of FLOCKS){const b=f.mem[0];if(b&&b.fl&&b.fl.hunt)hunting.push([b,b.x,b.y,b.z,b.fl.st])}_bt(dt);for(const[b,x,y,z,st]of hunting){if(b.fl&&b.fl.hunt){b.x=x;b.y=y;b.z=z;b.fl.st='fly';b.fl.rest=0}}try{huntTick(dt)}catch(e){}
  /* a bird may only sit where there is a perch: one caught "sitting" in mid-air (after a hunt, a scare or a reload) takes off again */
  for(const f of FLOCKS){const T=BTYPES[BSTY[f.k]];if(!T)continue;for(const b of f.mem){const F=b.fl;if(!F||F.st!=='perch'||F.hunt)continue;let ok=false;for(const r of f.route){if(!r)continue;const t=perchAt(r,b,T);if(Math.hypot(t.x-b.x,t.y-b.y,t.z-b.z)<1){ok=true;break}}if(!ok){F.st='fly';F.rest=0;F.soarT=0}}}}}
/* the bird finishing a hunt flies on to a perch rather than hanging where it climbed to */{const _ht=huntTick;window.huntTick=huntTick=function(dt){const was=[];for(const f of FLOCKS){const b=f.mem[0];if(b&&b.fl&&b.fl.hunt)was.push(b)}_ht(dt);for(const b of was)if(!b.fl.hunt){b.fl.st='fly';b.fl.rest=0;b.fl.soarT=0}}}
/* ---------- great flocks across the sky (scenery: far overhead, not hunted) ---------- */
const SKY=[];
function skySpawn(){let h=12;try{h=hourNow()}catch(e){}const c=col(Math.floor(P.x),Math.floor(P.z));if(c.b===BIO.JU)return;const dusk=h>17.5&&h<20.5,day=h>7&&h<17.5;if(!dusk&&!day)return;
 const a=Math.random()*TAU,dir=a+Math.PI+(Math.random()-.5)*.8,R=260;const k=dusk&&!c.cold&&Math.random()<.7?'star':'geese';
 const n=k==='star'?90+Math.floor(Math.random()*70):14+Math.floor(Math.random()*14);const f={k,x:P.x+Math.cos(a)*R,z:P.z+Math.sin(a)*R,y:SEA+(k==='star'?55:85)+Math.random()*20,dir,sp:k==='star'?7:11,b:[],t0:performance.now(),honk:0};
 for(let i=0;i<n;i++){if(k==='geese'){const row=Math.ceil(i/2),side=i===0?0:(i%2?1:-1);f.b.push({ox:-row*2.2*(.85+Math.random()*.3)-(Math.random()<.15?2+Math.random()*3:0),oz:side*row*1.6*(.75+Math.random()*.5)+(Math.random()-.5)*1.2,oy:(Math.random()-.5)*1.8,ph:Math.random()*6,s:Math.random()*6})}else f.b.push({ox:(Math.random()-.5)*30,oz:(Math.random()-.5)*30,oy:(Math.random()-.5)*10,ph:Math.random()*6,s:Math.random()*6})}SKY.push(f)}
let SKYT=performance.now()+60000;
function skyDraw(now,dt){if(now>SKYT){SKYT=now+(100+Math.random()*160)*1000;if(SKY.length<2)skySpawn()}
 for(let i=SKY.length-1;i>=0;i--){const f=SKY[i];f.x+=Math.cos(f.dir)*f.sp*dt;f.z+=Math.sin(f.dir)*f.sp*dt;const d=Math.hypot(f.x-P.x,f.z-P.z);if(d>420||now-f.t0>180000){SKY.splice(i,1);continue}
  if(f.k==='geese'&&!f.honk&&d<120){f.honk=1;try{playAt('geese',1.05,.35,f.x,f.z,200)}catch(e){}}
  const cd=Math.cos(f.dir),sd=Math.sin(f.dir),C=f.k==='geese'?[.22,.2,.18]:[.08,.08,.1],t=now/1000;
  for(const b of f.b){let ox=b.ox,oz=b.oz,oy=b.oy;if(f.k==='star'){/* the cloud folds and turns */const w=t*.6+b.s;ox+=Math.sin(w)*8+Math.sin(t*.23+b.s*.3)*12;oz+=Math.cos(w*1.3)*8;oy+=Math.sin(w*.7)*5}else{/* geese drift in and out of the V */ox+=Math.sin(t*.37+b.ph)*.9+Math.sin(t*.11+b.s)*.6;oz+=Math.cos(t*.29+b.ph*1.7)*.8;oy+=Math.sin(t*.45+b.s)*.5}
   const x=f.x+ox*cd-oz*sd,z=f.z+ox*sd+oz*cd,y=f.y+oy;X.reset();X.t(x,y,z);X.r(1,-f.dir+Math.PI/2);const s=f.k==='geese'?1:.45,fl=Math.sin(t*(f.k==='geese'?5:12)+b.ph)*.6;X.s(s,s,s);
   box(-.08,-.06,-.35,.08,.06,.35,C);for(const sg of[-1,1]){X.push();X.r(2,sg*fl);box(sg>0?0:-.75,-.02,-.12,sg>0?.75:0,.02,.12,C);X.pop()}if(f.k==='geese'){box(-.04,0,-.7,.04,.06,-.35,C)}}}}
{const _de=drawEntities;window.drawEntities=drawEntities=function(){const r=_de.apply(this,arguments);try{const now=performance.now();const dt=Math.min(.1,(now-(window.__skT||now))/1000);window.__skT=now;skyDraw(now,dt)}catch(e){console.error(e)}return r}}
/* ---------- wood: the real chop for each axe swing and each plank going in; the whole crash when a tree comes down ---------- */
{const _snd=snd;window.snd=snd=function(t){if(t==='chop'){try{if(SET.snd&&AC&&AC.state==='running'){const b=clip('chop');if(b){const s=AC.createBufferSource();s.buffer=b;s.playbackRate.value=.92+Math.random()*.16;const g=AC.createGain();g.gain.value=.32;s.connect(g);g.connect(AC.destination);s.start();return}}}catch(e){}}return _snd(t)}}
{const _ft=fellTree;window.fellTree=fellTree=function(tr,c){const r=_ft(tr,c);try{if(SET.snd&&AC&&AC.state==='running'){const b=clip('treefall');if(b){const s=AC.createBufferSource();s.buffer=b;const g=AC.createGain();g.gain.value=.4;s.connect(g);g.connect(AC.destination);s.start()}}}catch(e){}return r}}
setTimeout(()=>{try{if(audCtx()){clip('chop');clip('treefall')}}catch(e){}},5000);

/* ---------- drinking holes: where animals come to drink on frozen water, a small patch stays open ---------- */
{const _gc=genChunk;window.genChunk=genChunk=function(cx,cz){const c=_gc(cx,cz);try{if(typeof drinkSpots!=='function'||!drinkSpots().length)return c;const x0=cx*CH,z0=cz*CH,d=c.d,I=(lx,y,lz)=>(y*CH+lz)*CH+lx;
  const g0x=Math.floor((x0-8)/40),g1x=Math.floor((x0+CH+8)/40),g0z=Math.floor((z0-8)/40),g1z=Math.floor((z0+CH+8)/40);
  for(let gx=g0x;gx<=g1x;gx++)for(let gz=g0z;gz<=g1z;gz++){for(const s of (typeof spotsIn==='function'?spotsIn(gx,gz):[DRINK.grid.get(gx*100003+gz)].filter(Boolean))){
   /* centre the hole between the bank and the water point, so the drinker stands right at its edge */const hx=s.wx*.75+s.x*.25,hz=s.wz*.75+s.z*.25,R=2.7+h3(Math.floor(s.wx),517,Math.floor(s.wz))*1.2;
   for(let z=Math.floor(hz-R-1);z<=hz+R+1;z++)for(let x=Math.floor(hx-R-1);x<=hx+R+1;x++){const lx=x-x0,lz=z-z0;if(lx<0||lz<0||lx>=CH||lz>=CH)continue;
    const a=Math.atan2(z+.5-hz,x+.5-hx),rr=R*(.82+.18*Math.sin(a*3+s.wx)+.1*Math.cos(a*5+s.wz));if(Math.hypot(x+.5-hx,z+.5-hz)>rr)continue;const k=I(lx,SEA,lz);if(d[k]===ICE)d[k]=WATER}}}}catch(e){console.error(e)}return c}}

/* ---------- needs: every animal gets thirsty and hungry, and does something about it ----------
   thirst runs down over ~3 minutes; when it's low the herd walks to the nearest drinking spot (rangehand ecoMove).
   hunger runs down over ~4 minutes: grazers stop and crop the grass; predators go looking for prey further afield;
   eating a kill fills them back up. */
const CARNI=new Set(Object.keys(typeof PREY!=='undefined'?PREY:{}));
function needsOf(m){const A=ANIM[m.k];return A&&!m.flyer&&!m.fish&&!A.aq&&!A.legend}
{const _mf=mobFrame;window.mobFrame=mobFrame=function(m,dt){const ox=m.x,oz=m.z;_mf(m,dt);if(!m.alive||!needsOf(m))return;const now=performance.now();
  if(m.thirst==null){m.thirst=30+Math.random()*70;m.hunger=30+Math.random()*70}
  m.thirst=Math.max(0,m.thirst-dt*100/(480+(m.k.length%5)*40));m.hunger=Math.max(0,m.hunger-dt*100/(230+(m.k.length%7)*15));
  const g=m.eco&&m.eco.g;if(g&&g.state==='feed')m.hunger=Math.min(100,m.hunger+dt*9);
  if(CARNI.has(m.k)&&!['grizzly','blackbear','brownbear','sunbear','specbear','boar'].includes(m.k))return;
  /* grazing: head down, cropping the grass, a few steps between mouthfuls */
  const e=m._eat;if(e){if(m.tgt||(m.fleeT||0)>now||m._act||(g&&(g.beh==='drink'||g.state==='flee'||g.state==='fight'))||now>e.until||m.hunger>=99){m._eat=null;m._eatCool=now+(m.hunger>60?40000:8000)+Math.random()*20000;return}
   if(now>e.step){e.step=now+2500+Math.random()*3500;e.walk=now+700}
   if(now<e.walk){/* a slow step to the next tuft */}else{m.x=ox;m.z=oz;m.spd=0;m.drink=now}m.hunger=Math.min(100,m.hunger+dt*8);return}
  if(m.cub||m.tgt||m._act||(m.fleeT||0)>now||now<(m._eatCool||0))return;if(g&&(g.beh==='drink'||g.tw&&g.tw.mode&&g.tw.mode.startsWith('drink')||g.state==='hunt'||g.state==='flee'||g.state==='fight'))return;
  const p=m.hunger<45?dt/3:dt/40;if(Math.random()<p){let ok=true;try{const c=col(Math.floor(m.x),Math.floor(m.z));ok=c.h>=SEA}catch(e){}if(ok)m._eat={until:now+8000+Math.random()*12000,step:0,walk:0}}}}
/* a hungry predator looks much further for something to hunt */
setInterval(()=>{if(typeof P==='undefined'||PAUSED)return;const now=performance.now();
 for(const g of ECO.groups){if(!(g.state==='travel'||g.state==='graze')||g.hunter||(g.nextAct||0)>now)continue;const L=g.mem.find(q=>q.alive&&!q.cub);if(!L||!PREY[L.k])continue;const hu=L.hunger??100;if(hu>85)continue;
  /* hungry: goes looking far afield. Not starving but not full: whatever it happens to see on its way (even on the way to drink) */
  if(Math.abs(L.x-P.x)>180||Math.abs(L.z-P.z)>180)continue;const pl=PREY[L.k];let best=null,bd=hu<45?160:65;if(hu>=45&&Math.random()>.75)continue;
  for(const m of MOBS){if(!m.alive||!pl.includes(m.k)||m.tgt||!m.eco||m.eco.g===g)continue;const pg=m.eco.g;if(pg.hunter||pg.state==='fight')continue;const d=Math.hypot(m.x-L.x,m.z-L.z);if(d<bd){bd=d;best=m}}
  g.nextAct=now+(hu<45?15000:6000);if(!best)continue;const pg=best.eco.g;g.state='hunt';g.prey=best;g.huntT=0;g.beh=null;g.dpath=null;g.dk=null;g.sip=0;pg.state='flee';pg.hunter=g;pg.t=0;pg.beh=null;for(const q of g.mem)q.calm=0;for(const q of pg.mem)q.calm=0}},2000);
/* the birds of prey and fishers get hungry too: a hungry one hunts far more often */
setInterval(()=>{for(const f of FLOCKS){if(!HUNTB[f.k])continue;f.food=(f.food??Math.random()*100)-2*100/150;const b=f.mem[0];if(b&&b.fl&&b.fl.hunt&&b.fl.hunt.carry){f.food=100}f.hungry=f.food<40}},2000);

/* ---------- birds are never spawned as walkers ----------
   /watch and the scavengers used to make a golden eagle (or condor, owl…) the way they make a fox: a ground animal,
   which drew as a bird squatting on the ground that could never take off. Birds now always come as a proper flock on a roost. */
function birdRoostFor(k,x,z,R){const fit=r=>RFIT[r.t]&&RFIT[r.t].includes(k);let best=null,bd=1e9;for(const r of roostsNear(x,z,R||500)){if(!fit(r))continue;const d=Math.hypot(r.x-x,r.z-z);if(d<bd){bd=d;best=r}}return best}
function spawnBirdAt(k,x,z,R){const r=birdRoostFor(k,x,z,R);if(!r)return null;const n0=FLOCKS.length;spawnBirdFlock(k,r);return FLOCKS.length>n0?FLOCKS[FLOCKS.length-1]:null}
{const _eh=ecoHerd;window.ecoHerd=ecoHerd=function(k,n,x,z){if(ANIM[k]&&ANIM[k].flyer&&typeof BSTY!=='undefined'&&BSTY[k]){const f=spawnBirdAt(k,x,z,400);return f?{mem:[],kind:k,state:'travel',bird:f}:null}return _eh(k,n,x,z)}}
setInterval(()=>{for(let i=MOBS.length-1;i>=0;i--){const m=MOBS[i];if(m.alive&&!m.flyer&&!m.lie&&ANIM[m.k]&&ANIM[m.k].flyer){m.alive=0;MOBS.splice(i,1)}}},1000);
/* /watch eagle (or any bird): to one of its roosts, with the bird there */
{const _rc=runCommand;window.runCommand=runCommand=function(t){const c=String(t).trim().toLowerCase();if(!c.startsWith('/watch'))return _rc(t);const k=typeof findAnimal==='function'&&findAnimal(c.slice(6));const A=k&&ANIM[k];if(!A||!A.flyer||!BSTY[k])return _rc(t);
  let r=null;const zs=Object.keys(A.zr||{}).map(Number);for(const q of roosts()){if(!RFIT[q.t]||!RFIT[q.t].includes(k))continue;if(zs.length&&!zs.includes(zoneOf(Math.floor(q.x),Math.floor(q.z)).id))continue;if(!r||Math.hypot(q.x-P.x,q.z-P.z)<Math.hypot(r.x-P.x,r.z-P.z))r=q}
  if(!r){msg(`Couldn't find anywhere a ${A.n.toLowerCase()} roosts.`,'#a00');return}
  const a=Math.random()*6.28,x=Math.round(r.x+Math.cos(a)*28),z=Math.round(r.z+Math.sin(a)*28);P.raft=null;P.fly=0;P.look=null;P.x=x+.5;P.z=z+.5;try{P.y=floorAt(P.x,P.z,250)+.05}catch(e){P.y=col(x,z).h+1}P.vx=P.vy=P.vz=0;P.yaw=Math.atan2(-(r.x-P.x),-(r.z-P.z));P.pitch=.15;
  setTimeout(()=>{for(const f of FLOCKS)if(f.k===k&&f.route[0]===r)return;const f=spawnBirdFlock(k,r);const F=FLOCKS[FLOCKS.length-1];if(F&&F.k===k)for(const b of F.mem){b.fl.st='perch';const t=perchAt(r,b,BTYPES[BSTY[k]]);b.x=t.x;b.y=t.y;b.z=t.z;b.fl.rest=20+Math.random()*20}},1500);
  msg(`Watching: ${A.n}. Its roost is the ${r.t==='crag'?'rocky crag':r.t==='snag'?'dead tree':r.t==='shore'?'shore':r.t==='sea'?'sea stack':'boulder'} ahead — it'll take off and hunt from there. Crouch to get closer.`,'#060')}}

/* ---------- the way to water goes along the trails ----------
   each drinking spot sits on an animal trail. A thirsty herd finds the trail it's on (or the nearest one), walks along it to
   the closest drinking spot on that trail, then steps off to the bank. Only with no trail about does it cut across country. */
function spotTrail(s){if(s.T!==undefined)return s.T;/* (spots made from a trail point already know it) */s.T=null;const n=trailNear(s.x,s.z,14);if(n){const P_=n.T.pts;let j=0,bd=1e9;for(let i=0;i<P_.length;i++){const d=Math.hypot(P_[i][0]-n.x,P_[i][1]-n.z);if(d<bd){bd=d;j=i}}s.T=n.T;s.j=j}return s.T}
/* the trail network as a graph: each trail knows where it meets other trails (junctions within a few metres, and its ends) */
function nearIdx(T,x,z){const P_=T.pts;let j=0,bd=1e9;for(let i=0;i<P_.length;i++){const d=(P_[i][0]-x)**2+(P_[i][1]-z)**2;if(d<bd){bd=d;j=i}}return j}
function tCum(T){if(T.cum)return T.cum;const c=[0];for(let i=1;i<T.pts.length;i++)c.push(c[i-1]+Math.hypot(T.pts[i][0]-T.pts[i-1][0],T.pts[i][1]-T.pts[i-1][1]));return T.cum=c}
function tLinks(T){if(T.links)return T.links;const L=[],seen=new Map(),P_=T.pts;
 for(let i=0;i<P_.length;i+=(i===0||i>=P_.length-4?1:3)){const[x,z]=P_[i],end=i===0||i===P_.length-1,R=end?30:5,cx=Math.floor(x/ATC),cz=Math.floor(z/ATC),rr=Math.ceil(R/ATC);
  for(let a=-rr;a<=rr;a++)for(let b=-rr;b<=rr;b++){const G=ATGRID.get((cx+a)*100003+cz+b);if(!G)continue;for(const[ax,az,bx,bz,U]of G){if(U===T||U.kind==='road')continue;const ex=bx-ax,ez=bz-az,l2=ex*ex+ez*ez||1;let t=((x-ax)*ex+(z-az)*ez)/l2;t=t<0?0:t>1?1:t;const d=Math.hypot(x-ax-ex*t,z-az-ez*t);if(d>R)continue;
   const key=U,prev=seen.get(key);/* one link per trail per stretch */if(prev&&Math.abs(prev.at-i)<20&&prev.d<=d)continue;const lk={at:i,U,ux:ax+ex*t,uz:az+ez*t,d};if(prev&&Math.abs(prev.at-i)<20){Object.assign(prev,lk)}else{seen.set(key,lk);L.push(lk)}}}}
 for(const l of L)l.uj=nearIdx(l.U,l.ux,l.uz);return T.links=L}
function tSpots(T){if(T.spots)return T.spots;T.spots=[];for(const s of drinkSpots()){if(Math.abs(s.x-T.pts[0][0])>3000)continue;if(spotTrail(s)===T)T.spots.push(s)}return T.spots}
/* a thirsty animal finds the nearest trail, then follows the trails — through junctions — until it reaches a drinking place.
   It never strikes out across country for water (that's where they got stuck); only the short walk onto the trail is direct. */
/* the way onto the trails: the nearest bit of trail you can walk straight to over dry, gentle ground — never across water or ice */
function walkable(x0,z0,x1,z1,lim){lim=lim||1.3;const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.ceil(L/1.2));let prev=null;for(let k=0;k<=n;k++){const x=x0+(x1-x0)*k/n,z=z0+(z1-z0)*k/n;let c;try{c=col(Math.floor(x),Math.floor(z))}catch(e){return false}if(c.h<SEA&&!c.ford)return false;if(prev!=null&&Math.abs(c.h-prev)>lim)return false;prev=c.h}return true}
function joinTrail(m,R,main){const x=m.x,z=m.z,cx=Math.floor(x/ATC),cz=Math.floor(z/ATC),rr=Math.ceil(R/ATC),cand=[];
 for(let a=-rr;a<=rr;a++)for(let b=-rr;b<=rr;b++){const G=ATGRID.get((cx+a)*100003+cz+b);if(!G)continue;for(const[ax,az,bx,bz,T]of G){if(T.kind==='road'||T.dead||main&&T.branch)continue;const ex=bx-ax,ez=bz-az,l2=ex*ex+ez*ez||1;let t=((x-ax)*ex+(z-az)*ez)/l2;t=t<0?0:t>1?1:t;const px=ax+ex*t,pz=az+ez*t,d=Math.hypot(x-px,z-pz);if(d<=R)cand.push({d,T,x:px,z:pz})}}
 cand.sort((a,b)=>a.d-b.d);let tries=0;for(const c of cand){if(c.d<2.5)return c;if(++tries>14)break;if(walkable(x,z,c.x,c.z))return c}return null}
function drinkRoute(x,z,R){const spots=drinkSpots();if(!spots.length)return null;const n=joinTrail({x,z},120);
 if(!n)return null;
 const T0=n.T,j0=nearIdx(T0,n.x,n.z);
 /* Dijkstra over (trail, entry index) */const best=new Map(),Q=[{T:T0,j:j0,c:0,par:null}];best.set(T0,0);let goal=null,gc=1e9,seen=0;
 while(Q.length&&seen<160){Q.sort((a,b)=>a.c-b.c);const q=Q.shift();if(q.c>=gc)break;seen++;const cum=tCum(q.T);
  for(const s of tSpots(q.T)){const c=q.c+Math.abs(cum[s.j]-cum[q.j]);if(c<gc){gc=c;goal={q,s}}}
  for(const l of tLinks(q.T)){const c=q.c+Math.abs(cum[l.at]-cum[q.j])+l.d;if(c>1600||c>=gc)continue;if(best.has(l.U)&&best.get(l.U)<=c)continue;best.set(l.U,c);Q.push({T:l.U,j:l.uj,c,par:q,at:l.at})}}
 if(!goal)return null;
 /* walk the chain back into a list of points */const legs=[];let q=goal.q,to=goal.s.j;while(q){legs.unshift([q.T,q.j,to]);to=q.at;q=q.par}
 const path=[[n.x,n.z]];for(const[T,a,b]of legs){const st=b>=a?1:-1;for(let i=a;i!==b;i+=st)path.push([T.pts[i][0],T.pts[i][1]]);path.push([T.pts[b][0],T.pts[b][1]])}
 return{s:goal.s,path}}

/* ---------- ice: land animals may walk out onto frozen water, a touch slower than on land ---------- */
function iceAt(x,z){try{return getB(Math.floor(x),SEA,Math.floor(z))===ICE}catch(e){return false}}
{const _mf=mobFrame;window.mobFrame=mobFrame=function(m,dt){const ox=m.x,oz=m.z;_mf(m,dt);if(!m.alive||m.flyer||m.fish||!ANIM[m.k])return;
  if((m.x!==ox||m.z!==oz)&&iceAt(m.x,m.z)){const k=(m.fleeT||0)>performance.now()||m.tgt?1:.85;m.x=ox+(m.x-ox)*k;m.z=oz+(m.z-oz)*k;m.spd=(m.spd||0)*k;if(m.y<SEA+1)m.y=SEA+1}}}

/* ---------- hunts that go nowhere are called off ----------
   a hunter that hasn't gained on its prey or landed a bite for 10 seconds (prey across water, round a rock, stuck in place) gives up,
   and so does one whose prey has taken to the water. */
{const _mf=mobFrame;window.mobFrame=mobFrame=function(m,dt){_mf(m,dt);const g=m.eco&&m.eco.g;if(!g||g.state!=='hunt'||!m.alive)return;const lead=g.mem.find(q=>q.alive);if(lead!==m)return;const pr=g.prey,now=performance.now();
  const stop=()=>{g.state='travel';g.wp=null;g.huntT=0;g.nextAct=now+30000;if(pr&&pr.eco){const pg=pr.eco.g;if(pg.hunter===g)pg.hunter=null;if(pg.state==='flee'){pg.state='graze';pg.t=10}}g.prey=null;g._hd=null};
  if(!pr||!pr.alive){g._hd=null;return}const d=Math.hypot(pr.x-m.x,pr.z-m.z);
  if(g._hd==null||g._hp!==pr){g._hd=d;g._ht=now;g._hp=pr;g._hh=pr.hp;return}if(d<g._hd-1.2){g._hd=d;g._ht=now}if(pr.hp<g._hh){g._hh=pr.hp;g._ht=now}
  let wet=false;try{const c=col(Math.floor(pr.x),Math.floor(pr.z));wet=c.h<SEA&&!c.ford&&!iceAt(pr.x,pr.z)}catch(e){}
  if(wet||now-g._ht>10000)stop()}}

function BERRYC(p){return p.b===B_.TG?'#3a3f9a':p.b===B_.JU?(p.v%2?'#e06a1a':'#8a2a8a'):p.b===B_.HI||p.b===B_.PL?'#7a1a3a':'#c4202e'}
/* a hungry bear goes looking for a berry thicket nearby */
{const _mf=mobFrame;window.mobFrame=mobFrame=function(m,dt){_mf(m,dt);if(!m.alive||!PROPK.berry.who.includes(m.k)||m._act||m.tgt||m.cub&&!m.mumAct)return;const now=performance.now();if((m.hunger??100)>55||(m.fleeT||0)>now||now<(m._berryCool||0))return;
  m._berryCool=now+8000;const g=m.eco&&m.eco.g;if(g&&(g.state==='hunt'||g.state==='feed'||g.state==='fight'||g.beh==='drink'))return;props();
  const G=PROPS.G,cx=Math.floor(m.x/G),cz=Math.floor(m.z/G);let best=null,bd=46;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const L=PROPS.grid.get((cx+a)*100003+cz+b);if(!L)continue;for(const p of L){if(p.k!=='berry'||now<p.cool)continue;const d=Math.hypot(p.x-m.x,p.z-m.z);if(d<bd){bd=d;best=p}}}
  if(best){m._act={p:best,ph:'go',until:now+22000+Math.random()*14000,t0:now};best.cool=now+60000;m._eat=null}}}

function wantsMove(m,now){if(now-(m._tw||0)<600&&!(m.fleeT>now))return false;if((m.fleeT||0)>now)return true;if(m._eat||m._stare&&now<m._stare||now-(m.drink||-1e9)<1500)return false;const a=m._act;if(a)return a.ph==='go';
 const g=m.eco&&m.eco.g;if(m.tgt)return Math.hypot(P.x-m.x,P.z-m.z)>2.5;if(!g)return false;if(g.state==='hunt'&&g.prey)return Math.hypot(g.prey.x-m.x,g.prey.z-m.z)>2.5;if(g.paus>0)return false;
 const lead=g.mem.find(q=>q.alive);if(lead!==m)/* a follower is only stuck if it has fallen well behind */return Math.hypot(lead.x-m.x,lead.z-m.z)>8;
 const w=g.beh==='drink'&&g.dpath&&g.dpath[g.dpi]?{x:g.dpath[g.dpi][0],z:g.dpath[g.dpi][1]}:g.beh==='drink'&&g.dk?g.dk:g.beh==='roam'?g.rw:g.wp;return!!w&&Math.hypot(w.x-m.x,w.z-m.z)>2.5}
function freeAt(m,x,z,h0){let c;try{c=col(Math.floor(x),Math.floor(z))}catch(e){return false}if(c.h<SEA&&!c.ford&&!iceAt(x,z))return false;if(Math.abs(Math.max(c.h,SEA)-h0)>1.6)return false;const r=mobSize(m)*.35+.25;try{for(const t of trunksNear(x,z))if(Math.hypot(t.x-x,t.z-z)<t.r+r)return false}catch(e){}return true}
function unstick(m,ox,oz,dt,now){if(m.flyer||m.fish||!ANIM[m.k]||ANIM[m.k].aq)return;
 if(m._det){const D=m._det;if(now>D.until){m._det=null}else{const s=dt*Math.max(1.6,Math.min(4,(m.spd||1.5)));const nx=m.x+Math.sin(D.a)*s,nz=m.z+Math.cos(D.a)*s;let h0=SEA;try{h0=Math.max(SEA,col(Math.floor(m.x),Math.floor(m.z)).h)}catch(e){}if(freeAt(m,nx,nz,h0)){m.x=nx;m.z=nz;m.yaw=Math.atan2(-Math.sin(D.a),-Math.cos(D.a));m.spd=Math.max(m.spd||0,1.4)}else D.until=0}}
 const W=m._sw;if(!W||now-W.t>2500){if(W&&wantsMove(m,now)&&!m._det&&Math.hypot(m.x-W.x,m.z-W.z)<1){
   m._stkN=(now-(m._stkT||0)<25000?(m._stkN||0):0)+1;m._stkT=now;const g=m.eco&&m.eco.g;
   /* where it was trying to get to */let goal=null;if((m.fleeT||0)>now){const fx=m.panX??P.x,fz=m.panZ??P.z;goal=Math.atan2(m.x-fx,m.z-fz)}else if(m._act)goal=Math.atan2(m._act.p.x-m.x,m._act.p.z-m.z);else if(g&&g.state==='hunt'&&g.prey)goal=Math.atan2(g.prey.x-m.x,g.prey.z-m.z);else if(g&&g.beh==='drink'&&g.dpath&&g.dpath[g.dpi])goal=Math.atan2(g.dpath[g.dpi][0]-m.x,g.dpath[g.dpi][1]-m.z);else if(g&&g.wp)goal=Math.atan2(g.wp.x-m.x,g.wp.z-m.z);else goal=Math.atan2(-Math.sin(m.yaw),-Math.cos(m.yaw));
   let h0=SEA;try{h0=Math.max(SEA,col(Math.floor(m.x),Math.floor(m.z)).h)}catch(e){}let best=null,bs=-1e9;
   for(let k=0;k<12;k++){const a=k/12*Math.PI*2;let ok=0;for(const r of[1,2,3.2,4.5]){if(freeAt(m,m.x+Math.sin(a)*r,m.z+Math.cos(a)*r,h0))ok++;else break}if(!ok)continue;const dd=Math.abs(((a-goal+Math.PI*3)%(Math.PI*2))-Math.PI);const sc=ok*1.2-dd*(m._stkN>2?.4:1.1)+Math.random()*.3;if(sc>bs){bs=sc;best=a}}
   if(best!=null)m._det={a:best,until:now+1400+m._stkN*500};
   if(m._stkN>=3){/* this goal isn't working: drop it */m._act=null;m._eat=null;if(g){g.wp=null;g.tr=null;if(m===g.mem.find(q=>q.alive)&&g.beh==='drink'&&g.dpath&&g.dpi<g.dpath.length-1){g.dpi++}}}
   if(m._stkN>=6){/* truly hemmed in: hop to the nearest clear ground */for(let r=1.2;r<6;r+=.8){let done=false;for(let k=0;k<10&&!done;k++){const a=Math.random()*Math.PI*2,x=m.x+Math.sin(a)*r,z=m.z+Math.cos(a)*r;if(freeAt(m,x,z,h0)||freeAt(m,x,z,h0+3)||freeAt(m,x,z,h0-3)){m.x=x;m.z=z;try{m.y=Math.max(SEA,col(Math.floor(x),Math.floor(z)).h)+1}catch(e){}done=true}}if(done)break}m._stkN=0}}
  m._sw={x:m.x,z:m.z,t:now}}}

/* ---------- the bears' rubbing tree, drawn whole ----------
   One old tree, its trunk built face by face so the rubbed patch is part of the bark itself: on the trail side, from knee
   to shoulder height of a standing bear, the bark is worn away to smooth, pale, polished wood that darkens and frays at
   its edges; above it, claw scores; at the foot, flared roots and trampled bare ground. The crown suits where it grows. */
{const _do=drawObj;window.drawObj=drawObj=function(o){if(o.t!=='tree'||!o.rub)return _do(o);const rng=mkRng(o.v*13+5);X.reset();X.t(o.x,o.y,o.z);X.r(1,o.a||0);
  const pine=o.k==='pine',N=14,H=pine?5.2:3.6+rng()*.6,R0=.44,R1=pine?.2:.3,lean=(rng()-.5)*.12;
  const bark=[cc(pine?'#4a3626':'#4e3b2a'),cc(pine?'#3e2e20':'#433324'),cc(pine?'#56402c':'#5a4532')],pol=cc('#cdb38c'),pol2=cc('#b89a72'),fray=cc('#7a5c3e');
  const rAt=y=>R0+(R1-R0)*Math.min(1,y/H)+(y<.5?(.5-y)*.35:0),off=y=>lean*y*y/H;
  const lo=.32+rng()*.08,hi=1.75+rng()*.15,W=.95;/* the rubbed band: heights and how far round the trunk it goes */
  const ys=[0,.2,.45,.75,1.05,1.35,1.65,1.95,2.3,2.7,3.1,3.6,4.2,4.8,5.2].filter(y=>y<=H);if(ys[ys.length-1]<H)ys.push(H);
  for(let k=0;k+1<ys.length;k++){const y0=ys[k],y1=ys[k+1];for(let i=0;i<N;i++){const a0=i/N*TAU,a1=(i+1)/N*TAU,am=(a0+a1)/2;let d=Math.abs(((am+Math.PI*3)%(Math.PI*2))-Math.PI);/* 0 = facing the trail (+z) */
    const wob=h=>.012*Math.sin(h*9+i*2.1);const p=(a,y)=>{const r=rAt(y)+wob(y)*(1-Math.min(1,Math.abs(y-(lo+hi)/2)));return[Math.sin(a)*r+off(y),y,Math.cos(a)*r]};
    const ym=(y0+y1)/2,inBand=ym>lo&&ym<hi&&d<W,edge=inBand&&(d>W-.28||ym<lo+.18||ym>hi-.2);
    const c=inBand?(edge?fray:(d<.35?pol:pol2)):bark[(i+k*3)%3];
    /* the worn wood sits a touch below the bark around it */const sink=inBand&&!edge?.97:1;const q=(a,y)=>{const v=p(a,y);return[v[0]*(inBand&&!edge?sink:1)+(inBand&&!edge?off(y)*(1-sink):0),v[1],v[2]*sink]};
    tri(q(a0,y0),q(a1,y0),q(a1,y1),c);tri(q(a0,y0),q(a1,y1),q(a0,y1),c)}}
  /* flared roots */for(let i=0;i<6;i++){const a=i/6*TAU+rng()*.4;X.push();X.r(1,a);X.t(0,.12,R0*.8);X.r(0,.9);box(-.09,-.05,0,.09,.12,.55+rng()*.25,bark[i%3]);X.pop()}
  /* frayed bark curling off the top edge of the patch, and hair caught in it */for(let i=0;i<5;i++){const a=(rng()-.5)*W*1.8,r=rAt(hi)+.03;X.push();X.r(1,a);X.t(0,hi+.02,r);X.r(0,.35+rng()*.3);box(-.03,-.3-rng()*.2,0,.03,0,.015,bark[1]);X.pop()}
  for(let i=0;i<8;i++){const a=(rng()-.5)*W*1.7,y=lo+.2+rng()*(hi-lo-.4),r=rAt(y)*.98+.01;X.push();X.r(1,a);X.t(0,y,r);box(-.012,-.06,0,.012,.03,.02,cc(rng()<.5?'#3a2a1c':'#6a5034'));X.pop()}
  /* claw scores above: four parallel grooves raked down */{const a0=(rng()-.5)*.5,y0=hi+.35+rng()*.25;for(let c=0;c<4;c++)for(let k=0;k<6;k++){const a=a0+c*.11+k*.025,y=y0-k*.075,r=rAt(y)+.004;X.push();X.r(1,a);X.t(0,y,r);box(-.014,0,-.012,.014,.085,.008,cc(c%2?'#2c2016':'#d8c4a0'));X.pop()}}
  /* trampled ground at its foot */blob(0,.02,R0+.7,1,.04,.75,cc(o.cold?'#c8ccd0':'#6a5440'),rng()*1e4,.25);for(let i=0;i<7;i++){X.push();X.r(1,(rng()-.5)*1.6);X.t(0,.05,R0+.25+rng()*.9);X.r(1,rng()*3);box(-.05,0,-.02,.05,.022,.03,i%2?pol2:bark[0]);X.pop()}
  /* the crown */const top=[off(H),H,0];
  if(pine){for(let i=0;i<6;i++){const y=H-.4-i*.75,r=.5+i*.32;cyl(top[0],y,0,r,.05,1.1,9,cc(i%2?'#2f4a2c':'#36552f'))}cyl(top[0],H-.2,0,.35,.02,1.2,8,cc('#36552f'))}
  else{const lf=o.b===B_.JU?[cc('#2e6a2a'),cc('#357a30')]:o.b===B_.AU?[cc('#8a6a2a'),cc('#9a5a2a')]:[cc('#3f6a30'),cc('#4a7a38')];
   for(let i=0;i<5;i++){const a=i/5*TAU+rng(),L=.9+rng()*.7;tube([[top[0],H-.3,0],[top[0]+Math.sin(a)*L*.6,H+.3,Math.cos(a)*L*.6],[top[0]+Math.sin(a)*L,H+.55+rng()*.4,Math.cos(a)*L]],.09,bark[1],5,rng)}
   for(let i=0;i<8;i++){const a=rng()*TAU,r=rng()*1.4;blob(top[0]+Math.sin(a)*r,H+.9+rng()*.9,Math.cos(a)*r,1.1+rng()*.5,.75+rng()*.3,1.1+rng()*.5,lf[i%2],rng()*1e4,.3)}}}}
