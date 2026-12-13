'use strict';
const LOOK={
 banker:{body:'#3a2a5a',arms:'#3a2a5a',legs:'#2a2a3a',tie:'#c02030',hair:'#8a8a8a',brow:'#555',boots:'#1a1a1a'},
 shop:{body:'#2a7a3a',legs:'#5a4a2a',hair:'#c0602a',beard:'#c0602a',apron:'#8a6a3a',belt:'#3a2a12'},
 cook:{body:'#f4f4f0',arms:'#f4f4f0',legs:'#d8d8d0',hat:'chef',hair:'#704020',apron:'#ffffff',wep:'#bbb',wt:'ladle',boots:'#555'},
 smith:{body:'#7a5030',arms:'#d8a070',legs:'#3a2a1a',hair:'#202020',beard:'#202020',beardL:-26,apron:'#4a3018',wep:'#666',wt:'hammer',brow:'#111'},
 captain:{body:'#9aa2aa',arms:'#9aa2aa',plate:1,legs:'#5a6068',plateLegs:1,tabard:'#9a1a1a',emb:'#e0c040',cape:'#9a1a1a',helm:'#a8b0b8',helmS:'full',plume:'#c02020',wep:'#c8d0d8',shield:'#9a1a1a',emb2:1,boots:'#3a3a40'},
 sage:{body:'#2a3a8a',arms:'#2a3a8a',legs:'#2a3a8a',robe:'#2a3a8a',robeTrim:'#e0c040',hair:'#e8e8e8',beard:'#f0f0f0',beardL:-22,hat:'wizard',hatC:'#2a3a8a',wep:'#80c0ff',wt:'staff'},
 priest:{body:'#e8e4d8',arms:'#e8e4d8',legs:'#e8e4d8',robe:'#e8e4d8',robeTrim:'#c8a040',holy:1,hair:'#8a6a4a',hairS:'short'},
 farmer:{body:'#4a6a9a',legs:'#4a6a9a',hat:'straw',hair:'#6a4a2a',beard:'#6a4a2a',wep:'#888',wt:'fork',boots:'#3a2a12'},
 guard:{body:'#8a8a90',arms:'#6a5a4a',chain:1,legs:'#4a3a2a',helm:'#9aa0a8',helmS:'med',wep:'#bbb',wt:'spear',shield:'#2a4a9a',emb:'#e0c040',belt:'#3a2a12'},
 knight:{body:'#c8d0d8',arms:'#c8d0d8',plate:1,legs:'#b0b8c0',plateLegs:1,cape:'#2a4a9a',helm:'#c8d0d8',helmS:'full',plume:'#2a4a9a',wep:'#e8e8f0',shield:'#2a4a9a',emb:'#e0c040'},
 paladin:{body:'#f0f0f0',arms:'#f0f0f0',plate:1,legs:'#e0e0e0',plateLegs:1,tabard:'#e0c040',cape:'#ffffff',helm:'#f0f0f0',helmS:'full',plume:'#e0c040',wep:'#e0c040',shield:'#f0f0f0',emb:'#e0c040'},
 hero:{body:'#4cb8cc',arms:'#4cb8cc',plate:1,legs:'#3a98ac',plateLegs:1,cape:'#8a1a8a',helm:'#4cb8cc',helmS:'med',hair:'#e0c040',wep:'#d02020',wt:'scim',shield:'#4cb8cc'}};
function folk(seed){const r=mkRng(seed*13+1),pick=a=>a[Math.floor(r()*a.length)],f=r()<.45,hair=pick(['#2a1a10','#6a4a2a','#c0802a','#e0c070','#8a8a8a','#3a2a20']),sk=pick(['#e8b890','#d8a070','#b07850','#8a5a3a','#f0c8a0']);
 const top=pick(['#8a3a3a','#3a6a8a','#5a8a3a','#8a7a3a','#6a3a7a','#c08040','#3a5a5a']);
 return f?{skin:sk,hair,hairS:'long',body:top,arms:top,legs:shade(top,-.3),robe:pick(['#7a3a5a','#5a5a8a','#8a6a3a','#3a6a5a']),boots:'#3a2a1a'}:{skin:sk,hair,hairS:r()<.3?'spiky':'short',beard:r()<.3?hair:null,body:top,arms:top,legs:pick(['#5a4a3a','#3a3a4a','#6a5a3a']),belt:'#3a2a12'}}
const MLOOK={
 goblin:{skin:'#6aa040',body:'#6a5030',arms:'#6aa040',legs:'#5a4020',ears:1,wep:'#8a7a6a',wt:'spear',sc:.8,brow:'#2a4a10',boots:'#3a2a12',belt:'#3a2a12'},
 skeleton:{skin:'#ece6d0',body:'#e8e2cc',arms:'#e8e2cc',legs:'#e8e2cc',hands:'#e8e2cc',skull:1,wep:'#8a7a6a',wt:'sword',shield:'#6a5030',shieldS:'round',boots:'#e8e2cc'},
 giant:{skin:'#d8a878',body:'#d8a878',arms:'#d8a878',legs:'#d8a878',belt:'#5a3a1a',apron:'#7a5030',beard:'#5a3a18',hair:'#5a3a18',hairS:'short',wep:'#7a5230',wt:'club',sc:1.6,boots:'#5a3a1a',brow:'#3a2010'},
 knight:{body:'#26262c',arms:'#26262c',plate:1,legs:'#1e1e24',plateLegs:1,cape:'#1a1a1e',helm:'#2a2a32',helmS:'full',plume:'#8a1010',wep:'#b8c0c8',shield:'#1a1a1e',emb:'#a01010',boots:'#111'},
 mummy:{skin:'#d8c8a0',body:'#cdbd95',arms:'#d8c8a0',legs:'#c8b890',hands:'#d8c8a0',glow:'#40ff60',boots:'#b8a880',brow:'#8a7a5a',belt:'#a89870'},
 golem:{skin:'#7a7470',body:'#6a6460',arms:'#7a7470',legs:'#625c58',hands:'#8a847e',glow:'#ffa030',sc:1.6,boots:'#4a4440',brow:'#3a3430',chain:1},
 imp:{skin:'#c03020',body:'#a02818',arms:'#c03020',legs:'#801810',hands:'#c03020',horns:1,tail:'#801810',glow:'#ffe040',sc:.7,wings:'#5a1010',claws:1,boots:'#3a0a0a'},
 troll:{skin:'#8aa8c0',body:'#6a7a8a',arms:'#8aa8c0',legs:'#5a6a7a',hands:'#8aa8c0',ears:1,brow:'#3a4a5a',glow:'#80e0ff',apron:'#5a4a3a',belt:'#3a2a1a',wep:'#9ab0c0',wt:'club',sc:1.75,boots:'#3a4a5a',beard:'#c8d8e8'},
 demon:{skin:'#b82a2a',body:'#a02020',arms:'#b82a2a',legs:'#801818',hands:'#b82a2a',horns:1,wings:'#5a1010',tail:'#801818',glow:'#ffe040',claws:1,sc:1.5,boots:'#3a0a0a'}};


/* ===================== 3D box models (units: px = 1/16.7 m) ===================== */
const PXU=.06;
/* ---- detailed low-poly item models (units: PXU pixels, grip at origin, business end toward -y) ---- */
const lit=(c,k)=>c.map(v=>Math.min(1,v*k));
function quadT(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
/* smoothed head pose (grazing/drinking): eases between up and down instead of snapping */
function GZ(m,want){m=realMob(m);const now=performance.now(),dt=Math.min(.2,(now-(m._gzT||now))/1000);m._gzT=now;m._gz=(m._gz||0)+(want-(m._gz||0))*Math.min(1,dt*3.5);return m._gz}
/* ===== natural tree parts: bent, tapering tubes (trunks, roots, branches) and lumpy cones (conifer tiers) ===== */
function tube(pts,rad,col,n,rng,jit=.12,cap=true,rot=0){const R=[];for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];const L=Math.hypot(dx,dy,dz)||1;dx/=L;dy/=L;dz/=L;
  /* side vectors around the axis (u × d = v keeps the faces facing out) */let rx=0,ry=0,rz=1;if(Math.abs(dz)>.9){rx=1;rz=0}let ux=ry*dz-rz*dy,uy=rz*dx-rx*dz,uz=rx*dy-ry*dx;{const l=Math.hypot(ux,uy,uz)||1;ux/=l;uy/=l;uz/=l}const vx=uy*dz-uz*dy,vy=uz*dx-ux*dz,vz=ux*dy-uy*dx;
  const ring=[];for(let k=0;k<n;k++){const an=k/n*TAU+rot+i*.35,r=rad[i]*(1+(rng()-.5)*jit*(i?1:.4));ring.push([pts[i][0]+(Math.cos(an)*ux+Math.sin(an)*vx)*r,pts[i][1]+(Math.cos(an)*uy+Math.sin(an)*vy)*r,pts[i][2]+(Math.cos(an)*uz+Math.sin(an)*vz)*r])}R.push(ring)}
 for(let i=0;i+1<R.length;i++)for(let k=0;k<n;k++){const k2=(k+1)%n,b0=R[i][k],b1=R[i][k2],t0=R[i+1][k],t1=R[i+1][k2],j=((k*7+i*3)%5-2)*.03;tri(b0,t1,b1,col,0,j);tri(b0,t0,t1,col,0,j)}
 if(cap){const e=R[R.length-1],c=pts[pts.length-1];for(let k=0;k<n;k++)tri(e[k],c,e[(k+1)%n],lit(col,1.06))}}
/* a bent limb: starts at p, heads off at (yaw, tilt from vertical), curving by `bend` and wandering a little */
function limbPts(p,len,yaw,tilt,bend,segs,rng,wob=.18){const P=[p.slice()];let x=p[0],y=p[1],z=p[2],t=tilt,yw=yaw;for(let i=0;i<segs;i++){t+=bend/segs+(rng()-.5)*wob;yw+=(rng()-.5)*wob*1.4;const L=len/segs;x+=Math.sin(t)*Math.cos(yw)*L;y+=Math.cos(t)*L;z+=Math.sin(t)*Math.sin(yw)*L;P.push([x,y,z])}return P}
const taper=(n,r0,r1,pw=1)=>Array.from({length:n},(_,i)=>r0+(r1-r0)*Math.pow(i/(n-1),pw));
/* a trunk with a flared, rooty foot and a gentle lean/curve; returns its points */
function trunk(h,r0,r1,col,rng,segs=6,lean=.12,roots=0,n=6){const yw=rng()*TAU,cv=(rng()-.5)*lean*2;const P=[[0,-.25,0]];for(let i=0;i<=segs;i++){const f=i/segs,off=Math.sin(f*Math.PI*.9)*cv*h*.5+f*f*lean*.4*h*(rng()<.5?1:.6);P.push([Math.cos(yw)*off,f*h,Math.sin(yw)*off])}
 /* the foot flares out into the ground instead of separate roots */const rad=P.map((q,i)=>i===0?r0*1.75:i===1?r0*1.4:i===2?r0*1.08:r0+(r1-r0)*Math.pow((i-1)/segs,.8));tube(P,rad,col,n,rng,.14,true,rng()*TAU);
return P}
/* an uneven conifer tier: drooping, ragged skirt with an off-centre tip */
function tier(x,y,z,r,h,n,col,rng,snow){const ax=(rng()-.5)*r*.18,az=(rng()-.5)*r*.18,apex=[x+ax,y+h,z+az],rim=[];for(let i=0;i<n;i++){const a=i/n*TAU+rng()*.35,rr=r*(.78+rng()*.4),dr=-(rng()*.35+.05)*h*.5;rim.push([x+Math.cos(a)*rr,y+dr,z+Math.sin(a)*rr])}
 /* underside goes clearly DOWN to the trunk (it used to rise to nearly the same slope as the lowest band of needles, and the two flickered) */const und=[x,y-h*.08,z];
 /* snowy top tier: the tip of each facet IS the snow (needles stop at the snow line), so the snow sits flush with no gap and nothing to flicker against */
 const S=.6,snowC=[.92,.95,1],at=q=>[apex[0]+(q[0]-apex[0])*S,apex[1]+(q[1]-apex[1])*S,apex[2]+(q[2]-apex[2])*S];
 for(let i=0;i<n;i++){const b0=rim[i],b1=rim[(i+1)%n],mid=[(b0[0]+b1[0])/2*.86+x*.14,y+h*.18,(b0[2]+b1[2])/2*.86+z*.14];/* each facet has a slight fold, so it isn't a perfect flat cone */
  const f0=((i*5)%3-1)*.07,f1=((i*3)%3-1)*.07;
  if(snow){const s0=at(b0),sm=at(mid),s1=at(b1);tri(b0,s0,sm,col,0,f0);tri(b0,sm,mid,col,0,f0);tri(s0,apex,sm,snowC);tri(mid,sm,s1,col,0,f1);tri(mid,s1,b1,col,0,f1);tri(sm,apex,s1,snowC)}
  else{tri(b0,apex,mid,col,0,f0);tri(mid,apex,b1,col,0,f1)}
  tri(b0,mid,b1,lit(col,.9));tri(b1,und,b0,lit(col,.62))}}
/* square-section frustum between two points in the x-y plane */
function bar(p0,p1,r0,r1,col,rz0,rz1){const dx=p1[0]-p0[0],dy=p1[1]-p0[1],L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;rz0=rz0??r0;rz1=rz1??r1;
 const ring=(p,r,rz)=>[[p[0]+nx*r,p[1]+ny*r,(p[2]||0)+rz],[p[0]-nx*r,p[1]-ny*r,(p[2]||0)+rz],[p[0]-nx*r,p[1]-ny*r,(p[2]||0)-rz],[p[0]+nx*r,p[1]+ny*r,(p[2]||0)-rz]];
 const A=ring(p0,r0,rz0),B=ring(p1,r1,rz1);for(let k=0;k<4;k++)quadT(A[k],A[(k+1)%4],B[(k+1)%4],B[k],k%2?lit(col,.82):col);quadT(A[0],A[3],A[2],A[1],lit(col,.7));quadT(B[0],B[1],B[2],B[3],lit(col,1.1))}
/* diamond-section blade from y0 down length L, optional curve */
function blade3(y0,L,w,t,col,curve=0,seg=5,tipK=.18){const E_=lit(col,1.28),F_=col,D_=lit(col,.78);let prev=null;const body=L*(1-tipK);
 for(let i=0;i<=seg;i++){const f=i/seg,y=y0-f*body,cx=curve*f*f*L,ww=w*(1-f*.18);const ring=[[cx-ww,y,0],[cx,y,t],[cx+ww,y,0],[cx,y,-t]];
  if(prev)for(let k=0;k<4;k++)quadT(prev[k],prev[(k+1)%4],ring[(k+1)%4],ring[k],k===0||k===3?F_:k===1?E_:D_);prev=ring}
 const tip=[curve*L*1.05,y0-L,0];for(let k=0;k<4;k++)tri(prev[k],prev[(k+1)%4],tip,k%2?E_:F_);
 quadT([-.12,y0-.2,t*.55],[.12,y0-.2,t*.55],[curve*.5*.25*L+.12,y0-body*.7,t*.6],[curve*.5*.25*L-.12,y0-body*.7,t*.6],D_)}
function grip(y0,y1,r,c1,c2){const n=5;for(let i=0;i<n;i++){const a=y0+(y1-y0)*i/n,b=y0+(y1-y0)*(i+1)/n;bar([0,a],[0,b],r*(i%2?.92:1.05),r*(i%2?.92:1.05),i%2?c2:c1)}}
function wep3(type,c){const C_=cc(c),W_=cc('#6a4424'),L_=cc('#3a2414'),G_=cc('#b89a4a');
 switch(type){
 case'sword':case'dagger':{const dg=type==='dagger',L=dg?8.5:15.5;grip(3.2,-1,.55,W_,L_);blob(0,4,0,.9,.9,.9,G_,3,.15);
  bar([-2.6,-1.4],[2.6,-1.4],.42,.42,G_,.75,.75);bar([2.6,-1.4],[3.4,-.7],.4,.2,G_);bar([-2.6,-1.4],[-3.4,-.7],.4,.2,G_);box(-.75,-2.1,-.55,.75,-1.6,.55,lit(G_,.85));
  blade3(-2.1,L,dg?.75:.85,.3,C_,0,5,dg?.3:.16);break}
 case'scim':{grip(3,-1,.55,W_,L_);blob(0,3.8,0,.8,.9,.8,G_,5,.2);bar([-1.6,-1.4],[1.8,-1.4],.42,.42,G_,.6,.6);blade3(-1.9,15,.9,.28,C_,.32,7,.14);break}
 case'axe':{bar([0,4],[0,-12.5],.58,.62,W_,.5,.55);box(-.7,-13.4,-.7,.7,-12.4,.7,L_);
  const t0=.75,t1=.12,P_=[[.4,-8.2],[3.2,-7.5],[4.8,-6.4],[5.3,-9.3],[4.8,-12.4],[3.2,-11.4],[.4,-10.6]],th=[t0,.4,t1,t1,t1,.4,t0];const S_=lit(C_,1.2),Dk=lit(C_,.8);
  for(let i=0;i<P_.length;i++){const a=P_[i],b=P_[(i+1)%P_.length],ta=th[i],tb=th[(i+1)%P_.length];quadT([a[0],a[1],ta],[b[0],b[1],tb],[b[0],b[1],-tb],[a[0],a[1],-ta],i>=2&&i<=3?S_:Dk)}
  for(const sd of[1,-1])for(let i=1;i<P_.length-1;i++){const A_=P_[0],B_=P_[i],C2=P_[i+1];tri([A_[0],A_[1],th[0]*sd],[B_[0],B_[1],th[i]*sd],[C2[0],C2[1],th[i+1]*sd],C_)}
  box(-1.6,-10.4,-.7,.4,-8.4,.7,Dk);break}
 case'pick':{bar([0,4],[0,-12],.55,.6,W_,.5,.55);box(-.9,-12.9,-.9,.9,-10.4,.9,lit(C_,.85));
  const arc=sd=>{let pr=[0,-11.6],r=.85;for(let i=1;i<=4;i++){const f=i/4,nx=sd*f*6.4,ny=-11.6+f*f*2.6,nr=.85*(1-f*.8);bar(pr,[nx,ny],r,nr,i===4?lit(C_,1.2):C_,r,nr);pr=[nx,ny];r=nr}};arc(1);arc(-1);break}
 case'hammer':{bar([0,3.5],[0,-8.5],.55,.6,W_,.5,.55);const H_=cc('#7a7e86');box(-2.6,-11.2,-1.5,2.6,-7.8,1.5,H_);bar([-2.6,-9.5],[-3.4,-9.5],1.5,1.3,lit(H_,1.15),1.4,1.2);bar([2.6,-9.5],[3.4,-9.5],1.5,1.3,lit(H_,1.15),1.4,1.2);box(-.7,-7.8,-.7,.7,-7,.7,L_);break}
 case'staff':{bar([0,12],[0,-14],.62,.5,W_,.62,.5);for(const y of[6,-4])box(-.8,y,-.8,.8,y+.8,.8,G_);for(let i=0;i<3;i++){const a=i/3*TAU;bar([0,-14],[Math.cos(a)*1.6,-17.4],.3,.18,G_,.3,.18)}blob(0,-16.8,0,1.4,1.4,1.4,C_,7,.25,1);break}
 case'spear':{bar([0,6],[0,-18],.45,.42,W_,.45,.42);box(-.65,-18.8,-.65,.65,-17.6,.65,lit(C_,.8));blade3(-18.6,5.5,.95,.3,C_,0,3,.35);break}
 case'club':{bar([0,3],[0,-6],.9,1.4,C_,.9,1.4);blob(0,-9.5,0,2.2,3.6,2.2,C_,9,.3);for(let i=0;i<5;i++){const a=i*1.3;blob(Math.cos(a)*1.9,-9-i*.8,Math.sin(a)*1.9,.5,.5,.5,lit(C_,.7),i+2,.2)}break}
 case'rod':{bar([0,3],[0,-3],.6,.55,cc('#c8a070'),.6,.55);box(-1,-1,-.5,.6,.6,1.3,cc('#555a60'));bar([0,-3],[0,-24],.4,.14,cc('#8a6a3a'),.4,.14);for(const y of[-9,-15,-20])box(-.35,y,-.35,.35,y+.4,.35,G_);break}
 case'net':{bar([0,3],[0,-8],.45,.45,W_,.45,.45);const R=3.4,cy_=-11.6;for(let i=0;i<10;i++){const a0=i/10*TAU,a1=(i+1)/10*TAU;bar([Math.cos(a0)*R,cy_+Math.sin(a0)*R],[Math.cos(a1)*R,cy_+Math.sin(a1)*R],.28,.28,cc('#7a5a30'))}const N_=cc('#d8d0b8');for(let k=-2;k<=2;k++){bar([k*1.3,cy_-Math.sqrt(R*R-k*k*1.69)],[k*1.3,cy_+Math.sqrt(R*R-k*k*1.69)],.09,.09,N_);bar([cy_*0-Math.sqrt(R*R-k*k*1.69),cy_+k*1.3],[Math.sqrt(R*R-k*k*1.69),cy_+k*1.3],.09,.09,N_)}break}
 case'ladle':box(-.4,-9,-.4,.4,3,.4,cc('#aaaaaa'));box(-1.5,-11,-1.5,1.5,-9,1.5,cc('#bbbbbb'));break;
 case'fork':box(-.45,-16,-.45,.45,6,.45,W_);box(-2,-16.5,-.3,2,-16,.3,cc('#888888'));for(const x of[-2,0,2])box(x-.3,-20,-.3,x+.3,-16,.3,cc('#888888'));break}}
/* non-weapon items as small 3D props (units: PXU, centred) */
const WTYPE={dagger:'dagger',sword:'sword',scim:'scim',axe:'axe',pick:'pick',hammer:'hammer',rod:'rod',harpoon:'spear',net:'net'};
function itemProp(id){const d=IT[id],C_=cc(d.c||'#999999'),ic=d.ic;
 switch(ic){
 case'log':{const B_=cc('#6a4a2a');X.push();X.r(2,Math.PI/2);cyl(0,-4.5,0,2.2,2.1,9,7,B_);cone(0,4.5,0,2.1,.01,7,cc('#d8b878'));X.r(2,Math.PI);cone(0,4.5,0,2.2,.01,7,cc('#c8a868'));X.pop();return 1}
 case'ore':blob(0,0,0,2.4,2,2.2,cc('#6a6660'),id.length,.35);for(let i=0;i<5;i++)blob(Math.cos(i*1.7)*1.8,Math.sin(i*2.3)*1.2,Math.sin(i*1.7)*1.8,.55,.55,.55,lit(C_,1.2),i+3,.2,id.startsWith('rune')?1:0);return 1;
 case'bar':{const t=1.3;quadT([-3,-1,t*1.4],[3,-1,t*1.4],[2.3,1,t],[-2.3,1,t],lit(C_,1.15));quadT([-3,-1,-t*1.4],[-2.3,1,-t],[2.3,1,-t],[3,-1,-t*1.4],lit(C_,.9));quadT([-2.3,1,t],[2.3,1,t],[2.3,1,-t],[-2.3,1,-t],lit(C_,1.25));quadT([-3,-1,t*1.4],[-2.3,1,t],[-2.3,1,-t],[-3,-1,-t*1.4],lit(C_,.8));quadT([3,-1,t*1.4],[3,-1,-t*1.4],[2.3,1,-t],[2.3,1,t],lit(C_,.8));return 1}
 case'gem':case'uncut':blob(0,0,0,1.7,2.1,1.7,ic==='gem'?lit(C_,1.2):lit(C_,.8),2,ic==='gem'?0:.35,ic==='gem'?1:0);return 1;
 case'bones':case'wyrmb':bar([-3,0],[3,0],.55,.55,cc('#eeeadc'));for(const x of[-3,3])for(const z of[-.7,.7])blob(x,0,z,.9,.9,.9,cc('#f4f0e4'),x+5,.15);return 1;
 case'fish':blob(0,0,0,3.2,1.4,1,C_,4,.12);tri([2.8,0,0],[4.8,1.6,0],[4.8,-1.6,0],lit(C_,.8));tri([-1,1.2,0],[1,2.4,0],[1.6,1.2,0],lit(C_,.85));blob(-2.3,.4,.8,.25,.25,.25,cc('#111111'),1,0);return 1;
 case'meat':case'burnt':blob(0,0,0,2.6,1.6,2,C_,6,.3);bar([1.8,0],[4,0],.35,.35,cc('#f0ead8'));blob(4.2,0,0,.6,.6,.6,cc('#f0ead8'),2,.1);return 1;
 case'bread':blob(0,0,0,3,1.5,1.9,cc('#c8913a'),8,.12);for(const x of[-1.4,0,1.4])box(x-.2,1.2,-1.2,x+.2,1.45,1.2,cc('#e8c890'));return 1;
 case'cake':cyl(0,-1.2,0,2.6,2.6,2.2,8,cc('#e8d0a0'));cyl(0,1,0,2.65,2.6,.5,8,cc('#fff0f0'));blob(0,1.8,0,.5,.5,.5,cc('#d02030'),1,.1);return 1;
 case'coins':for(let i=0;i<4;i++)cyl(Math.sin(i*2)*.5,-1.5+i*.55,Math.cos(i*2)*.5,1.5,1.5,.5,9,cc(i%2?'#f0c040':'#e0b030'));return 1}
 return 0}
function itemHasModel(id){const d=IT[id];return!!(WTYPE[d.ic]||{log:1,ore:1,bar:1,gem:1,uncut:1,bones:1,wyrmb:1,fish:1,meat:1,burnt:1,bread:1,cake:1,coins:1}[d.ic])}
function humanoid(o,x,y,z,yaw,ph,mv,sw,flash,pose){const k=PXU*(o.sc||1);X.reset();X.t(x,y,z);X.r(1,yaw);X.s(k,k,k);
 const F=c=>flash?[1,.35,.3]:cc(c),skin=o.skin||'#e0ac7e';const ls=Math.sin(ph)*.75*mv;
 for(const s of[-1,1]){X.push();X.t(s*2,12,0);X.r(0,pose==='sit'?1.4:ls*s);if(o.skull){box(-1,-12,-1,1,0,1,F(o.legs))}else{box(-2,-12,-2,2,0,2,F(o.legs));box(-2.15,-12.1,-2.4,2.15,-9,2.15,F(o.boots||'#3a2614'));if(o.plateLegs)box(-2.1,-7,-2.2,2.1,-5.6,-2,F(shade(o.legs,.3)))}X.pop()}
 if(o.robe)box(-4.6,1,-2.7,4.6,13,2.7,F(o.robe));if(o.robeTrim)box(-4.7,1,-2.8,4.7,2.2,2.8,F(o.robeTrim));
 if(o.skull){box(-.8,12,-.8,.8,24,.8,F(o.body));for(let yy=15;yy<23;yy+=2.4)box(-3.5,yy,-1.6,3.5,yy+1.1,1.6,F(o.body))}
 else{box(-4,12,-2,4,24,2,F(o.body));if(o.plate){box(-4.1,20,-2.15,4.1,21,2.15,F(shade(o.body,.25)));box(-4.1,15,-2.15,4.1,16,2.15,F(shade(o.body,.25)));box(-5,21,-2.6,5,24.6,2.6,F(shade(o.body,.12)))}
  if(o.chain)box(-4.1,13,-2.1,4.1,23,2.1,F(shade(o.body,-.1)));if(o.belt)box(-4.1,12.5,-2.15,4.1,14,2.15,F(o.belt));if(o.tabard)box(-2.5,8,-2.3,2.5,23.5,-2.05,F(o.tabard));if(o.emb&&o.tabard)box(-.6,16,-2.4,.6,21,-2.3,F(o.emb));
  if(o.apron)box(-3.5,6,-2.4,3.5,22,-2.05,F(o.apron));if(o.tie)box(-.6,16,-2.3,.6,23.5,-2.05,F(o.tie));if(o.holy){box(-.4,18,-2.4,.4,22,-2.2,F('#e8e8f0'));box(-1.4,20,-2.4,1.4,20.8,-2.2,F('#e8e8f0'))}}
 if(o.cape){X.push();X.t(0,23.5,2.1);X.r(0,.12+(mv?.3+Math.sin(ph*2)*.05:0));box(-4.2,-21,0,4.2,0,.8,F(o.cape));X.pop()}
 if(o.wings){const f=Math.sin(performance.now()/170)*.5;for(const s of[-1,1]){X.push();X.t(s*2,22,2);X.r(1,s*(.5+f));box(s>0?0:-14,-8,0,s>0?14:0,4,.6,F(o.wings));X.pop()}}
 if(o.tail){X.push();X.t(0,12,2);X.r(0,-.8+Math.sin(performance.now()/300)*.2);box(-.7,-.7,0,.7,.7,10,F(o.tail));X.t(0,0,10);X.r(0,1);box(-1.2,-1.2,0,1.2,1.2,2.5,F(o.tail));X.pop()}
 // head
 X.push();X.t(0,24,0);if(pose==='look')X.r(0,-.25);
 box(-4,0,-4,4,8,4,F(skin));
 if(o.skull){box(-3,3,-4.1,-1,5,-4,[.08,.06,.05],1);box(1,3,-4.1,3,5,-4,[.08,.06,.05],1);if(o.glow){box(-2.4,3.6,-4.2,-1.6,4.4,-4.1,cc(o.glow),1);box(1.6,3.6,-4.2,2.4,4.4,-4.1,cc(o.glow),1)}box(-2,.8,-4.1,2,1.6,-4,[.1,.08,.06],1)}
 else{const ey=o.glow?cc(o.glow):[1,1,1];box(-3,3.4,-4.08,-1,4.6,-4,ey,o.glow?1:0);box(1,3.4,-4.08,3,4.6,-4,ey,o.glow?1:0);if(!o.glow){box(-2,3.4,-4.12,-1,4.6,-4.05,[.1,.1,.18]);box(1,3.4,-4.12,2,4.6,-4.05,[.1,.1,.18])}box(-1.5,1.6,-4.08,1.5,2.2,-4,cc('#8a4a3a'));if(o.brow){box(-3.2,5,-4.1,-.8,5.6,-4,F(o.brow));box(.8,5,-4.1,3.2,5.6,-4,F(o.brow))}}
 if(o.beard)box(-4.1,(o.beardL?-2:-.5),-4.3,4.1,2.4,-2,F(o.beard));
 if(o.ears){box(-6,3,-.5,-4,6,.5,F(skin));box(4,3,-.5,6,6,.5,F(skin))}
 const hair=o.hair&&!o.helm&&!o.hat&&!o.hood;if(hair){box(-4.25,6.4,-4.25,4.25,8.4,4.25,F(o.hair));box(-4.25,o.hairS==='long'?-6:1.5,2.2,4.25,8.4,4.25,F(o.hair));box(-4.25,3,-4.25,-3.9,8.4,3,F(o.hair));box(3.9,3,-4.25,4.25,8.4,3,F(o.hair));if(o.hairS==='spiky')for(let i=-3;i<=3;i+=2)box(i-.7,8.4,-1,i+.7,10.4,1,F(o.hair))}
 if(o.hat==='chef'){box(-4.4,6.5,-4.4,4.4,8.5,4.4,[1,1,1]);box(-5,8.5,-5,5,13,5,[1,1,1])}
 if(o.hat==='straw'){box(-7,6.5,-7,7,7.4,7,F('#d8b860'));box(-4.4,7.4,-4.4,4.4,10.5,4.4,F('#e8c870'));box(-4.5,7.4,-4.5,4.5,8.4,4.5,F('#a03020'))}
 if(o.hat==='wizard'){const hc=F(o.hatC||'#3a3a8a');box(-6,6.5,-6,6,7.4,6,hc);box(-4.4,7.4,-4.4,4.4,10,4.4,hc);box(-3,10,-3,3,13,3,hc);box(-1.6,13,-1.6,1.6,16,1.6,hc);box(-.6,16,-.6,.6,18,.6,hc);box(-.8,9,-4.6,.8,10.6,-4.4,cc('#e0c040'),1)}
 if(o.hood){const hc=F(o.hood);box(-4.6,0,2,4.6,8.8,4.6,hc);box(-4.6,6.5,-4.6,4.6,8.8,4.6,hc);box(-4.6,0,-4.6,-3.8,8.8,4.6,hc);box(3.8,0,-4.6,4.6,8.8,4.6,hc)}
 if(o.helm){const hc=F(o.helm);if(o.helmS==='full'){box(-4.5,-.5,-4.5,4.5,8.6,4.5,hc);box(-3.2,3.4,-4.6,3.2,4.4,-4.5,[.05,.05,.05],1);box(-.5,.5,-4.6,.5,3.4,-4.5,[.05,.05,.05],1)}else{box(-4.5,5,-4.5,4.5,8.6,4.5,hc);box(-4.5,2,2,4.5,5,4.5,hc);box(-.5,1.6,-4.7,.5,5,-4.5,hc)}if(o.plume){box(-.6,8.6,-1,.6,12,1,F(o.plume));box(-.6,10,1,.6,12,5,F(o.plume))}}
 if(o.horns){X.push();X.t(-3,8,0);X.r(2,.5);box(-.8,0,-.8,.8,5,.8,cc('#e8e0c0'));X.pop();X.push();X.t(3,8,0);X.r(2,-.5);box(-.8,0,-.8,.8,5,.8,cc('#e8e0c0'));X.pop()}
 X.pop();
 // arms
 const armP=pose==='balance'?Math.PI/2:pose==='up'?Math.PI*.9:null;const aw=Math.sin(ph)*.6*mv;
 X.push();X.t(-6,23,0);X.r(2,armP!=null?-armP:0);X.r(0,armP!=null?0:-aw);box(-2,-12,-2,2,0,2,F(o.skull?o.body:o.arms||o.body));box(-2.05,-12.05,-2.05,2.05,-10,2.05,F(o.hands||skin));if(o.shield){X.t(-2.4,-7,0);if(o.shieldS==='round')box(-.8,-4,-4,0,4,4,F(o.shield));else{box(-.8,-5,-4,0,5,4,F(o.shield));if(o.emb)box(-.9,-3,-.6,-.8,3,.6,F(o.emb))}}X.pop();
 X.push();X.t(6,23,0);const swA=sw>0?Math.sin(Math.min(1,sw)*Math.PI)*2.2:0;X.r(2,armP!=null?armP:0);X.r(0,armP!=null?0:aw+swA+(o.wep&&!mv?.25:0));box(-2,-12,-2,2,0,2,F(o.skull?o.body:o.arms||o.body));box(-2.05,-12.05,-2.05,2.05,-10,2.05,F(o.hands||skin));if(o.claws)box(-1.5,-14,-1.5,1.5,-12,1.5,cc('#eeeeee'));
 if(o.held3&&typeof HELD3!=='undefined'){X.t(0,-11,0);X.r(0,Math.PI/2);HELD3[o.held3]()}else if(o.wep){X.t(0,-11,0);X.r(0,Math.PI/2);wep3(o.wt||'sword',o.wep)}X.pop()}
let PAL=null;
/* ===== better models for the plainest animals (bears, polar bear, boar, beaver, musk ox, wolverine).
   They keep the same colour keys (so recoloured cousins like the spectacled bear or peccary still work) and the same overall size. ===== */
/* ===== faceted (low-poly) building kit for animals: rings joined into angular tubes, like the trees and rocks ===== */
function lpTri(a,b,c,col,ctr,bel,jit){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const gx=(a[0]+b[0]+c[0])/3-ctr[0],gy=(a[1]+b[1]+c[1])/3-ctr[1],gz=(a[2]+b[2]+c[2])/3-ctr[2];
 if(nx*gx+ny*gy+nz*gz<0){const t=b;b=c;c=t;nx=-nx;ny=-ny;nz=-nz}const L=Math.hypot(nx,ny,nz)||1;tri(a,b,c,bel&&ny/L<-.5?bel:col,0,jit||0)}
/* ring across the z axis (bodies, heads, tails): centre [x,y,z], half-width rx, half-height ry */
const lpRZ=(c,rx,ry,n=6,ph=0)=>{const r=[];for(let i=0;i<n;i++){const a=i/n*TAU+ph;r.push([c[0]+Math.cos(a)*rx,c[1]+Math.sin(a)*ry,c[2]])}r.c=c;return r};
/* ring across the y axis (legs, necks): centre, half-width rx, half-depth rz */
const lpRY=(c,rx,rz,n=5,ph=0)=>{const r=[];for(let i=0;i<n;i++){const a=i/n*TAU+ph;r.push([c[0]+Math.cos(a)*rx,c[1],c[2]+Math.sin(a)*rz])}r.c=c;return r};
/* join rings into a tube; cols: one colour or one per segment; caps: point [x,y,z] or true (flat) at each end */
function lpLoft(R,cols,capA,capB,bel){const n=R[0].length;const col=i=>typeof cols==='function'?cols(i,0):Array.isArray(cols[0])?cols[Math.min(i,cols.length-1)]:cols;
 for(let s=0;s<R.length-1;s++){const A=R[s],B=R[s+1],ctr=[(A.c[0]+B.c[0])/2,(A.c[1]+B.c[1])/2,(A.c[2]+B.c[2])/2];for(let i=0;i<n;i++){const j=(i+1)%n,jt=((i*7+s*3)%3-1)*.045,cc_=typeof cols==='function'?cols(s,i):col(s);lpTri(A[i],A[j],B[j],cc_,ctr,bel,jt);lpTri(A[i],B[j],B[i],cc_,ctr,bel,jt)}}
 const cap=(Rg,p,c,inner)=>{if(!p)return;const tip=p===true?Rg.c:p;const ctr=inner.c;for(let i=0;i<n;i++)lpTri(Rg[i],Rg[(i+1)%n],tip,c,ctr,bel,0)};
 if(capA)cap(R[0],capA,col(0),R[1]||R[0]);if(capB)cap(R[R.length-1],capB,col(R.length-2),R[R.length-2]||R[0])}
/* a small pyramid (ears, tusks, horns tips): base ring + apex */
function lpCone(c,r,apex,col,n=4,ph=.4){const R=lpRY(c,r,r,n,ph);const ctr=[c[0],c[1]-.01,c[2]];for(let i=0;i<n;i++){lpTri(R[i],R[(i+1)%n],apex,col,[ (c[0]+apex[0])/2-0,(c[1]+apex[1])/2-.001,(c[2]+apex[2])/2],null,0)}for(let i=1;i<n-1;i++)lpTri(R[0],R[i],R[i+1],col,apex,null,0)}
/* bevelled ring: a box cross-section with its corners cut off (in between blocky and faceted) */
const lpRB=(c,w,h,b)=>{const r=[[w,h-b],[w-b,h],[-(w-b),h],[-w,h-b],[-w,-(h-b)],[-(w-b),-h],[w-b,-h],[w,-(h-b)]].map(([x,y])=>[c[0]+x,c[1]+y,c[2]]);r.c=c;return r};
/* a head built from bevelled rings: H=[[z,cy,w,h,bevel],...]. Returns half-width at any z so eyes can sit flush on the side */
function lpHead(H,cols,tip,bel){lpLoft(H.map(([z,y,w,h,b])=>lpRB([0,y,z],w,h,b)),cols,false,tip,bel);return z=>{for(let i=0;i<H.length-1;i++){const a=H[i],b_=H[i+1];if(z<=a[0]&&z>=b_[0]){const t=(a[0]-z)/(a[0]-b_[0]);return[a[2]+(b_[2]-a[2])*t,a[1]+(b_[1]-a[1])*t]}}return[H[0][2],H[0][1]]}}
/* an eye set flat into the side of the head: a small almond, with a tiny light glint */
function lpEye(s,x,y,z,sz,col){const X0=s*(x+.03),ctr=[X0-s,y,z];const p=[[X0,y+sz*.55,z+sz*.1],[X0,y+sz*.05,z-sz*.95],[X0,y-sz*.5,z-sz*.05],[X0,y,z+sz*.8]];lpTri(p[0],p[1],p[2],col,ctr);lpTri(p[0],p[2],p[3],col,ctr);
 const g=[X0+s*.02,y+sz*.22,z-sz*.3];lpTri(g,[g[0],g[1]+sz*.22,g[2]+sz*.16],[g[0],g[1],g[2]+sz*.3],[.85,.85,.8],ctr)}
/* ===== tapered blocks: boxes whose two ends are different sizes (between blocky and faceted) ===== */
function hexa(P,col,bel){const c=[0,0,0];for(const p of P){c[0]+=p[0]/8;c[1]+=p[1]/8;c[2]+=p[2]/8}for(const[a,b,d,e]of[[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]){lpTri(P[a],P[b],P[d],col,c,bel);lpTri(P[a],P[d],P[e],col,c,bel)}}
/* along z: back end centred (x,y0,z0) half-size w0×h0, front end (x,y1,z1) w1×h1 */
function tz(x,y0,z0,w0,h0,y1,z1,w1,h1,col,bel){hexa([[x-w0,y0-h0,z0],[x+w0,y0-h0,z0],[x+w0,y0+h0,z0],[x-w0,y0+h0,z0],[x-w1,y1-h1,z1],[x+w1,y1-h1,z1],[x+w1,y1+h1,z1],[x-w1,y1+h1,z1]],col,bel)}
/* along y: top end centred (x0,y0,z0) half-size w0×d0, bottom end (x1,y1,z1) w1×d1 */
function ty(x0,y0,z0,w0,d0,x1,y1,z1,w1,d1,col,bel){hexa([[x0-w0,y0,z0-d0],[x0+w0,y0,z0-d0],[x0+w0,y0,z0+d0],[x0-w0,y0,z0+d0],[x1-w1,y1,z1-d1],[x1+w1,y1,z1-d1],[x1+w1,y1,z1+d1],[x1-w1,y1,z1+d1]],col,bel)}
/* a flat eye on a face that looks forward (−z): a small dark block with a glint */
function eyeF(x,y,z,w,h,col){tz(x,y,z+.06,w,h,y,z-.04,w,h,col);tz(x-w*.35,y+h*.35,z-.05,w*.28,h*.28,y+h*.35,z-.09,w*.28,h*.28,[.9,.9,.85])}
/* a flat eye facing forward (−z): a small polygon (n sides) at local origin, pushed out by dz */
function eyeH(r,col,dz,n=6,ry,rot){const c=[0,0,-dz],P=[];for(let i=0;i<n;i++){const a=i/n*TAU+(rot??Math.PI/2);P.push([Math.cos(a)*r,Math.sin(a)*(ry||r),-dz])}for(let i=0;i<n;i++)lpTri(c,P[i],P[(i+1)%n],col,[0,0,1])}
window.EYEV=window.EYEV||16;
/* a jointed leg: rings from the hip down. The walk cycle (legR) gives the knee bend; the leg folds at ring ki (knee) and the
   foot tilts back the other way at ring ai (ankle/wrist), so a step lifts and folds the lower leg and plants the foot flat. */
function legLoft(R,cols,ki,ai){const L=(typeof LEGK!=='undefined')?LEGK:null,b=L?L.b:0,col=i=>Array.isArray(cols[0])?cols[Math.min(i,cols.length-1)]:cols;
 const seg=(a,z)=>{lpLoft(R.slice(a,z+1),R.slice(a,z).map((_,i)=>col(a+i)),false,z===R.length-1);for(const j of[ki,ai])if(j>=a&&j<=z){const r=R[j],c=r.c,k=1.12,up=r.map(q=>[c[0]+(q[0]-c[0])*k,q[1]+.55,c[2]+(q[2]-c[2])*k]),dn=r.map(q=>[c[0]+(q[0]-c[0])*k,q[1]-.55,c[2]+(q[2]-c[2])*k]);up.c=[c[0],c[1]+.55,c[2]];dn.c=[c[0],c[1]-.55,c[2]];lpLoft([up,dn],col(j-1),true,true)}};
 seg(0,ki);X.push();const ky=R[ki].c[1],kz=R[ki].c[2];X.t(0,ky,kz);X.r(0,b);X.t(0,-ky,-kz);seg(ki,ai);
 const ay=R[ai].c[1],az=R[ai].c[2];X.t(0,ay,az);X.r(0,-b*.7);X.t(0,-ay,-az);seg(ai,R.length-1);X.pop()}
/* shared kit for the low-poly animals: slightly irregular rings, jointed legs, option-6 square eyes */
const lpJ=(c,rx,ry,n,sd)=>{const r=lpRZ(c,rx,ry,n,-Math.PI/2);r.forEach((q,i)=>{const f=1+(((i*73+sd*37)%17)/17-.5)*.12;q[0]=c[0]+(q[0]-c[0])*f;q[1]=c[1]+(q[1]-c[1])*f});return r};
const lpJY=(c,rx,rz,n,sd)=>{const r=lpRY(c,rx,rz,n,.3);r.forEach((q,i)=>{const f=1+(((i*53+sd*29)%13)/13-.5)*.12;q[0]=c[0]+(q[0]-c[0])*f;q[2]=c[2]+(q[2]-c[2])*f});return r};
const lpBody=(B,col,cap,bel,n=9)=>lpLoft(B.map(([z,y,rx,ry],i)=>lpJ([0,y,z],rx,ry,n,i+20)),col,false,cap,bel);
/* leg spec: rings [[y,z,rx,rz],…] from inside the body down to the foot; ki = knee ring, ai = ankle ring */
function lpLegQ(m,x,z,h,sx,sz2,d,K,R,cols,ki,ai,sd){X.push();X.t(x,h-(window.__BOBL||0),z);legR(m,sx,sz2,d,K*.75,h);legLoft(R.map(([y,zz,rx,rz],i)=>lpJY([-sx*(i?0:.3),y,zz],rx,rz,7,sd+i)),cols,ki,ai);X.pop()}
function lpEye6(s,x,y,z,yaw,sc,col){X.push();X.t(s*x,y,z);X.r(1,s*yaw);X.s(sc,sc,sc);const Q=(w,h,c,dz,ox=0,oy=0)=>{X.push();X.t(ox,oy,0);eyeH(w*1.414,c,dz,4,h*1.414,Math.PI/4);X.pop()};Q(.36,.33,col||[.06,.045,.04],.03);Q(.1,.1,[.86,.84,.8],.05,-s*.13,.12);X.pop()}
/* a pointed ear: base ring → tip */
function lpEar(base,rx,rz,tip,col,n=4){lpLoft([lpRY(base,rx,rz,n,.785),lpRY([base[0]+(tip[0]-base[0])*.55,base[1]+(tip[1]-base[1])*.55,base[2]+(tip[2]-base[2])*.55],rx*.7,rz*.75,n,.785)],col,true,tip)}
/* the bear's face, as a recipe every animal follows: a big rounded skull; a short blunt muzzle in a contrasting colour;
   a dark nose block on the end; square eyes on the front of the face where muzzle meets skull; two-tone ears */
function lpFace(o){const s0=o.sc||1;if(window._HPon){const m=XF,pz=-(o.len||4.2)*.6*s0;window._HP=[m[9]+m[6]*pz,m[10]+m[7]*pz,m[11]+m[8]*pz]}X.push();X.s(s0,s0,s0);const w=o.w,h=o.h,L=o.len||4.2,mw=o.mw||w*.55,mh=o.mh||h*.5,ml=o.ml||2.2,my=o.my??-h*.25,sd=o.sd||400;
 lpLoft([lpJ([0,0,1],w*.85,h*.95,9,sd),lpJ([0,h*.15,-L*.25],w,h,9,sd+1),lpJ([0,h*.2,-L*.65],w*1.02,h*.97,9,sd+2),lpJ([0,h*.1,-L],w*.82,h*.8,9,sd+3)],o.col,false,[0,h*.08,-L-.45],o.bel);
 const z0=-L+.3;lpLoft([lpJ([0,my,z0],mw,mh,8,sd+4),lpJ([0,my-mh*.15,z0-ml*.7],mw*.86,mh*.85,8,sd+5),lpJ([0,my-mh*.25,z0-ml],mw*.66,mh*.66,8,sd+6)],o.mz,false,[0,my-mh*.2,z0-ml-.3],o.mzb||o.mz);
 const nz=z0-ml-.05,ny=my+mh*.2;lpLoft([lpJ([0,ny,nz+.3],mw*.5,mh*.32,6,sd+7),lpJ([0,ny-.05,nz-.25],mw*.4,mh*.26,6,sd+8)],o.nose||[.05,.04,.04],false,true);
 for(const s of[-1,1]){lpEye6(s,w*.6,h*.45,-L+.05+(o.eyeZ||0),.45,o.eyeS||.95);if(o.ear)o.ear(s,w,h,L)}
 X.pop()}
/* ear helpers: round (bears, beavers) and pointed (dogs, pigs, deer); each with a darker inside */
const earRound=(c1,c2,r=1.1)=>(s,w,h)=>{X.push();X.t(s*w*.72,h*1.02,-.9);X.r(2,s*-.35);lpLoft([lpJ([0,0,0],r,r,7,500),lpJ([0,0,-.45*r],r*.95,r*.95,7,501)],c1,true,true);lpLoft([lpJ([0,-.08,-.5*r],r*.55,r*.55,7,502),lpJ([0,-.08,-.55*r],r*.53,r*.53,7,503)],c2,true,true);X.pop()};
const earPoint=(c1,c2,tall=2,wd=.8,lean=.25)=>(s,w,h)=>{const b=[s*w*.55,h*.75,-1.2],t=[s*(w*.55+lean*tall),h*.75+tall,-1.05];lpEar(b,wd,wd*.5,t,c1);lpEar([b[0],b[1]+.15,b[2]-.18],wd*.55,wd*.22,[t[0]-s*.05,t[1]-.35,t[2]-.12],c2)};
function lpEyeRing(s,x,y,z,yaw,sc,col){X.push();X.t(s*x,y,z);X.r(1,s*yaw);X.s(sc,sc,sc);eyeH(.58*1.414,col,.015,4,.52*1.414,Math.PI/4);X.pop()}
/* the shared head: a bevelled box with a broad flat face, a boxy snout, a squared nose, square eyes on the face.
   Built forward (−z) from the neck join. o: w,h (half sizes), len, y, col, bel, top (colour of the back), sn:{w,h,len,y,col,jaw}, nose, eye:{x,y,s,col}, ear(s) */
function boxHead(o){const w=o.w,h=o.h,L=o.len,y=o.y||0,b=Math.min(w,h)*.32;
 lpLoft([lpRB([0,y-.05,1],w*.8,h*.95,b*.95),lpRB([0,y+.05,-L*.33],w,h,b),lpRB([0,y,-L],w*.93,h*.94,b*.9)],[o.top||o.col,o.col],false,true,o.bel);
 const sn=o.sn;if(sn){const z0=-L+.15,sy=sn.y??-h*.35;tz(0,sy,z0,sn.w,sn.h, sy-(sn.drop||.1),z0-sn.len,sn.w*(sn.taper||.7),sn.h*(sn.taper||.7),sn.col||o.col,o.bel);
  if(sn.jaw)tz(0,sy-sn.h*.95,z0-.1,sn.w*.85,sn.h*.35, sy-sn.h*.85,z0-sn.len*.9,sn.w*.55,sn.h*.25,sn.jaw);
  const nz=z0-sn.len,ny=sy-(sn.drop||.1)+sn.h*(sn.taper||.7)*.45;tz(0,ny,nz+.15,sn.w*.48,sn.h*.4, ny-.04,nz-.3,sn.w*.4,sn.h*.34,o.nose||[.05,.04,.04])}
 if(o.eye)for(const s of[-1,1])lpEye6(s,o.eye.x,y+o.eye.y,-L-.04,.05,o.eye.s||.9,o.eye.col);
 if(o.ear)for(const s of[-1,1])o.ear(s);
 if(o.extra)o.extra()}
/* a quadruped body + four jointed legs from a few numbers. q: h (hip height), fx,fz,hx,hz (leg positions), fr,hr (leg ring lists), body (rings), col…, sd */
function quadLegs(m,q,cols,K){for(const[sx,sz2,d,x,z,hind]of[[-1,-1,1,-q.fx,-q.fz,0],[1,-1,-1,q.fx,-q.fz,0],[-1,1,-1,-q.hx,q.hz,1],[1,1,1,q.hx,q.hz,1]])
  lpLegQ(m,x,z,q.h,sx,sz2,d,K||1.1,hind?q.hr:q.fr,cols,2,3,(q.sd||0)+(hind?10:20))}
/* standard leg rings: thick top buried in the body, knee/hock, slim shin, foot */
const legF=(h,t,sh,ft,fz=-.35)=>[[h*.5,0,t,t*1.3],[.5,0,t*.9,t*1.05],[-h*.45,-.1,sh*1.2,sh*1.35],[-h+.9,0,sh,sh*1.1],[-h+.3,fz*.8,ft,ft*1.4],[-h,fz,ft*.95,ft*1.35]];
const legH=(h,t,sh,ft,hock=1.5,fz=-.05)=>[[h*.5,.2,t*1.15,t*1.8],[.4,.5,t*1.05,t*1.4],[-h*.42,hock,sh*1.25,sh*1.45],[-h+.9,.3,sh,sh*1.1],[-h+.3,fz,ft,ft*1.4],[-h,fz-.05,ft*.95,ft*1.35]];
/* the real animal behind a drawing copy (the game draws from a fresh copy each frame) — per-animal randomness must live on the real one */
const realMob=m=>{const o=Object.getPrototypeOf(m);return o&&o!==Object.prototype&&o.k!==undefined?o:m};
const mobSeed=m=>{const o=realMob(m);return o.sd??(o.sd=Math.random()*997)};
/* the head moves on its own: nods with each stride and steadies against the body's rocking when walking;
   when standing it slowly looks around, tilts now and then, and shifts its weight */
function headMove(m,now){const sd=mobSeed(m),sp=m.spd||0,ph=m.ph||0,t=now/1000;
 if(sp>.1){const run=sp>(typeof MSPD!=='undefined'&&MSPD[realMob(m).k]||3)*1.15;X.r(1,Math.sin(ph)*(run?.04:.07));X.r(0,Math.sin(ph*2+.6)*(run?.12:.08)-Math.sin(ph*2)*(run?.06:.03));X.r(2,-Math.sin(ph)*.04)}
 else{const lookOn=Math.max(0,Math.sin(t*.13+sd*1.7)),look=Math.sin(t*.45+sd)*.55*lookOn;X.r(1,look+Math.sin(t*1.3+sd)*.025);X.r(0,Math.sin(t*.7+sd*.5)*.05+Math.max(0,Math.sin(t*.29+sd*2.3))*.08);X.r(2,Math.sin(t*.37+sd)*.1*Math.max(0,Math.sin(t*.21+sd)))}}
/* animals that only borrow a body (capybara on the boar, monkeys on the bear…) keep the old shape until they get their own */
const NEWB_SKIP=new Set(['howler','capuchin']);
function NEWB(m,now,F,mv,ls){const K0=(Object.getPrototypeOf(m)||{}).k,k=m.k,sd_=mobSeed(m);
 if(NEWB_SKIP.has(K0))return 0;
 const legs=(pts,h,w,col,hoof,K)=>{for(const[sx,sz2,d,x,z,ww]of pts){X.push();X.t(x,h,z);legR(m,sx,sz2,d,K||1,h);const W_=ww||w;box(-W_,-h*.55,-W_,W_,0,W_,col);box(-W_*.85,-h,-W_*.85,W_*.85,-h*.55,W_*.85,col);if(hoof)box(-W_*.95,-h,-W_*1.15,W_*.95,-h+Math.max(.8,h*.12),W_*.95,hoof);X.pop()}};
 const P4=(fx,fz,bx,bz)=>[[-1,-1,1,-fx,-fz],[1,-1,-1,fx,-fz],[-1,1,-1,-bx,bz],[1,1,1,bx,bz]];
 const grazing=GZ(m,(!(m.spd>.4)&&now-(m.drink||0)<400||!(m.spd>.4)&&Math.sin(now/650+sd_)>.6)?1:0);
 if(k==='deer'&&(K0==='guanaco'||K0==='vicuna')){const C=F('#9a5a30'),C2=F('#7a4222'),Fc=F('#2e1e14'),Pl=F('#f0e8dc'),Hf=[.08,.07,.06];X.s(.8,.8,.8);const h=11;
  /* camelids: long slim legs, a rounded body, a tall curved neck, a small box head with long ears */
  quadLegs(m,{h,fx:2,fz:5,hx:2,hz:5.2,fr:legF(h,1.3,.72,.62),hr:legH(h,1.5,.75,.62,1.4),sd:880},[C,C,C2,C2,Hf],1.1);
  lpBody([[-6.8,15,2.2,2.6],[-5.2,15,3,3.4],[-1.6,15.2,3,3.3],[2,15.4,2.9,3.2],[5,15.6,2.8,3],[6.8,15.6,2,2.2],[7.6,15.7,1,1]],C,[0,15.7,8],Pl);
  X.push();X.t(0,17.4,7.4);X.r(0,.6);lpLoft([lpJ([0,0,0],.7,.7,5,885),lpJ([0,-.6,2.2],.6,.6,5,886)],C2,true,true);X.pop();
  X.push();X.t(0,16.4,-6.4);headMove(m,now);X.r(0,-grazing*1.9);
  lpLoft([lpJ([0,-1,1],1.6,2.2,8,890),lpJ([0,2.6,-1.4],1.15,1.5,8,891),lpJ([0,6.6,-2],1.05,1.3,8,892),lpJ([0,8.2,-2.2],1.1,1.3,8,893)],C,false,false,Pl);/* tall neck */
  X.t(0,8.4,-2.4);X.r(0,grazing*1.2);
  boxHead({w:1.35,h:1.3,len:1.8,col:Fc,sn:{w:.95,h:.8,len:1.3,y:-.4,col:Fc,taper:.85},nose:[.05,.04,.04],eye:{x:.75,y:.3,s:.62},
   ear:s=>{lpLoft([lpJ([s*.75,1,-.3],.3,.22,6,894+s),lpJ([s*.95,2.6,-.1],.32,.2,6,896+s)],Fc,true,[s*1,3.1,0])}});
  X.pop();return 1}
 if(k==='boar'&&(K0==='capybara'||K0==='tapir'||K0==='anteater')){const c1=F('#4a3628'),c2=F('#3a2a1e'),c3=F('#2a1a10'),Hf=[.06,.05,.04],TP=K0==='tapir',AE=K0==='anteater';X.s(.85,.85,.85);const h=TP?8:AE?7.4:5.6;
  quadLegs(m,{h,fx:2.4,fz:4.4,hx:2.5,hz:4.8,fr:legF(h,1.6,.95,.9),hr:legH(h,1.8,1,.9,.9),sd:900},[c1,c1,c2,c2,AE?c3:Hf],1);
  const by=h+3.4;lpBody([[-7,by,2.6,3.2],[-4.6,by+.4,3.6,3.9],[-.6,by+.4,3.8,3.9],[3.4,by+.2,3.7,3.7],[5.8,by,3,3],[7.2,by,1.4,1.4]],c1,[0,by,7.8],c2);
  if(AE){/* anteater: a pale-edged black band from chest to shoulder, a huge bushy tail */lpLoft([lpJ([0,by+.2,-5.2],3.55,3.7,9,905),lpJ([0,by+.6,-2.4],3.75,3.85,9,906)],c3,false,false);
   X.push();X.t(0,by+1,7);X.r(0,.2);lpLoft([lpJ([0,0,0],1.2,2.4,6,907),lpJ([0,-.4,3],1,3.4,6,908),lpJ([0,-1,6],.6,2.8,6,909)],c2,true,[0,-1.4,7.4]);X.pop()}
  else tz(0,by+.6,7.4,.5,.4,by+.5,8,.35,.3,c2);
  if(TP)lpLoft([lpJ([0,by+.3,-.4],3.88,3.98,9,910),lpJ([0,by+.2,4.4],3.75,3.75,9,911)],F('#e8e4dc'),false,false);/* tapir's white saddle */
  X.push();X.t(0,by+.6,-7);headMove(m,now);X.r(0,-.25-grazing*.6);
  if(AE)boxHead({w:1.5,h:1.5,len:2,col:c1,sn:{w:.75,h:.7,len:5,y:-.5,col:c1,taper:.6,drop:.6},nose:c3,eye:{x:.85,y:.4,s:.55},ear:s=>tz(s*1.3,1.1,-.4,.35,.35,1.2,-.7,.25,.25,c1)});
  else if(TP)boxHead({w:2.3,h:2.4,len:2.8,col:c1,bel:c2,sn:{w:1.3,h:1.1,len:2.4,y:-.6,col:c1,taper:.75,drop:.6},nose:c3,eye:{x:1.25,y:.7,s:.65},ear:s=>{lpEar([s*1.6,2.1,-.8],.7,.35,[s*2,3.4,-.6],c1);tz(s*2,3.3,-.65,.3,.12,3.3,-.75,.25,.1,F('#e8e0d0'))}});
  else boxHead({w:2.5,h:2.6,len:3.4,col:c1,bel:c2,sn:{w:2,h:1.7,len:1.4,y:-.9,col:c2,taper:.92},nose:c3,eye:{x:1.4,y:.9,s:.7},ear:s=>earRound(c2,c3,.55)(s,2.5,2.6)});
  X.pop();return 1}
 if(k==='bear'||k==='polar'){const PB=k==='polar',SPEC=K0==='specbear',c1=F(PB?'#e8e4d6':'#6a4a2a'),c2=F(PB?'#d6d0c0':'#5a3c22'),c3=F(PB?'#cfc8b6':'#4a321c'),mz=SPEC?cc('#e8dcb8'):F(PB?'#efe9dc':'#c8a878'),inr=F(PB?'#9a9282':'#2e1e12'),Bk=[.05,.04,.04],sz=PB?1.35:1.3;X.s(sz,sz,sz);
  /* rings with a little irregularity, so the facets catch the light unevenly like a hand-made low-poly model */
  const J=(c,rx,ry,n,sd)=>{const r=lpRZ(c,rx,ry,n,-Math.PI/2);r.forEach((q,i)=>{const f=1+(((i*73+sd*37)%17)/17-.5)*.12;q[0]=c[0]+(q[0]-c[0])*f;q[1]=c[1]+(q[1]-c[1])*f});return r};
  const JY=(c,rx,rz,n,sd)=>{const r=lpRY(c,rx,rz,n,.3);r.forEach((q,i)=>{const f=1+(((i*53+sd*29)%13)/13-.5)*.12;q[0]=c[0]+(q[0]-c[0])*f;q[2]=c[2]+(q[2]-c[2])*f});return r};
  /* thick legs that start deep inside the body and flare into big paws */
  for(const[sx,sz2,d,x,z,hind]of[[-1,-1,1,-3.4,-5,0],[1,-1,-1,3.4,-5,0],[-1,1,-1,-3.5,4.6,1],[1,1,1,3.5,4.6,1]]){const h=PB?8.2:7.4;X.push();X.t(x,h-(window.__BOBL||0),z);legR(m,sx,sz2,d,1,h);
   legLoft(hind?[JY([-sx*.4,5,.3],2.9,3.8,7,1),JY([0,1,.6],3,3.4,7,2),JY([0,-3.6,.7],2.3,2.4,7,3),JY([0,-h+2,.1],2,2.1,7,4),JY([0,-h+.9,-.5],2.3,2.9,7,5),JY([0,-h,-.7],2.35,3,7,6)]
    :[JY([-sx*.4,5,0],2.5,3,7,7),JY([0,1,0],2.7,2.9,7,8),JY([0,-3.6,-.1],2.2,2.3,7,9),JY([0,-h+2,-.1],2,2.1,7,10),JY([0,-h+.9,-.6],2.3,2.8,7,11),JY([0,-h,-.8],2.35,2.95,7,12)],[c1,c1,c2,c2,c3],2,3);X.pop()}
  /* body: one rounded, faceted mass, highest at the shoulders */
  const BR=PB?[[-9.4,13.6,2.8,3],[-7.6,14,4.1,4.4],[-4.4,14.6,4.9,5.1],[-.8,14.6,5.1,5],[3,14.8,5,4.9],[6.4,14.8,4.4,4.4],[8.4,14.8,3,3.1]]:[[-9.2,13.2,2.8,3],[-7.6,13.7,4.3,4.6],[-4.4,14.6,5.2,5.5],[-.8,14.2,5.4,5.1],[3,13.8,5.3,4.9],[6.4,13.6,4.6,4.4],[8.4,13.6,3.2,3.2]];
  lpLoft(BR.map(([z,y,rx,ry],i)=>J([0,y-1.2,z],rx*1.12,ry,9,i+20)),c1,false,[0,PB?13.6:12.4,9.3],c2);
  /* head: broad and rounded, with a pale muzzle, dark nose, round ears and real eyes */
  X.push();X.t(0,PB?13:12.4,PB?-9.6:-8.8);headMove(m,now);X.s(1.1,1.1,1.1);X.r(0,(PB?-.02:-.14)-grazing*.55);if(PB)lpLoft([J([0,0,1],2.8,3.1,9,40),J([0,.2,-1.4],2.6,2.8,9,41),J([0,0,-2.8],2.5,2.6,9,42)],c1,false,false,c2),X.t(0,-.1,-2.6),X.s(.85,.85,.85);
  if(window._HPon){const m=XF;window._HP=[m[9]-m[6]*3,m[10]-m[7]*3,m[11]-m[8]*3]}
  lpLoft([J([0,0,1],2.9,3.1,9,30),J([0,.5,-1],3.4,3.3,9,31),J([0,.7,-2.8],3.5,3.2,9,32),J([0,.4,-4.2],2.8,2.6,9,33)],c1,false,[0,.3,-4.7],c2);
  lpLoft([J([0,-.6,-3.6],1.95,1.65,8,34),J([0,-.85,-5.4],1.65,1.35,8,35),J([0,-1.05,-6.5],1.2,1,8,36)],mz,false,[0,-1,-6.9]);/* muzzle */
  lpLoft([J([0,-.25,-6.1],.85,.5,6,37),J([0,-.35,-6.85],.62,.4,6,38)],Bk,false,true);/* nose */
  for(const s of[-1,1]){{const V=EYEV;X.push();
    if(V===1){X.t(s*1.7,1,-4.42);X.r(1,s*.4);if(SPEC)eyeH(.62,cc('#e8d8b0'),.01,8);eyeH(.3,[.06,.045,.04],.03,8,.34)}
    else if(V===2){X.t(s*1.7,1,-4.42);X.r(1,s*.4);if(SPEC)eyeH(.62,cc('#e8d8b0'),.01,8);eyeH(.32,[.06,.045,.04],.03,8,.36);eyeH(.08,[.85,.82,.78],.05,5)}
    else if(V===3){X.t(s*1.7,1,-4.42);X.r(1,s*.4);eyeH(.44,SPEC?cc('#e8d8b0'):F(PB?'#5a5048':'#2a1a0e'),.02,8,.4);eyeH(.24,[.04,.03,.03],.04,8,.27)}
    else if(V===4){X.t(s*1.75,1.05,-4.4);X.r(1,s*.4);eyeH(.62,SPEC?cc('#e8d8b0'):c3,.015,7,.52);eyeH(.27,[.05,.04,.03],.035,8,.3);eyeH(.07,[.8,.78,.74],.05,5)}
    else if(V>=11&&V<=16){X.t(s*1.7,1,-4.42);X.r(1,s*.4);const Q=(w,h,col,dz,ox=0,oy=0)=>{X.push();X.t(ox,oy,0);eyeH(w*1.414,col,dz,4,h*1.414,Math.PI/4);X.pop()},E=[.06,.045,.04],G=[.86,.84,.8];
     if(V===11)Q(.27,.27,E,.03);
     else if(V===12){Q(.28,.28,E,.03);Q(.08,.08,G,.05,-s*.09,.1)}
     else if(V===13){Q(.21,.32,E,.03);Q(.07,.09,G,.05,-s*.06,.13)}
     else if(V===14){Q(.42,.4,F(PB?'#5a5048':'#2a1a0e'),.02);Q(.24,.24,E,.04)}
     else if(V===15){Q(.55,.48,c3,.015);Q(.26,.26,E,.035);Q(.07,.07,G,.05,-s*.08,.09)}
     else{Q(.36,.33,E,.03);Q(.1,.1,G,.05,-s*.13,.12)}}
    else{X.t(s*1.95,1.3,-4.4);X.r(1,s*.45);if(SPEC)tz(0,0,.02,.62,.6,0,-.02,.62,.6,cc('#e8d8b0'));eyeF(0,0,-.03,.3,.34,Bk)}
    X.pop()}/* eyes: white with a dark pupil */
   X.push();X.t(s*2.5,3.3,-1.5);X.r(2,s*-.35);lpLoft([J([0,0,0],1.15,1.1,7,50),J([0,0,-.5],1.1,1.05,7,51)],c2,true,true);lpLoft([J([0,-.1,-.55],.62,.6,7,52),J([0,-.1,-.6],.6,.58,7,53)],inr,true,true);X.pop()}/* round ears, dark inside */
  X.pop();return 1}
 if(k==='wolf'&&K0!=='wolverine'){const FX=K0==='fox'||K0==='arcticfox'||K0==='andeanfox'||K0==='coati',C=F('#7a7a80'),C2=F('#8a8a90'),Lt=F('#d8d8dc'),Sk=F(K0==='fox'?'#2a1e18':K0==='arcticfox'?'#d8d2c8':'#5e5e64'),Bk=[.05,.04,.04];
  /* canids: wolf, red fox, arctic fox. A fox is lower and longer-tailed with big ears and dark socks */
  const h=K0==='manedwolf'?10:FX?6.2:7.2;X.t(0,h-8.2,0);/* body height follows leg length; legs hang from a fixed hip so feet meet the ground */
  for(const[sx,sz2,d,x,z,hind]of[[-1,-1,1,-1.7,-4.2,0],[1,-1,-1,1.7,-4.2,0],[-1,1,-1,-1.95,4.4,1],[1,1,1,1.95,4.4,1]])
   lpLegQ(m,x,z,8.2,sx,sz2,d,1.2,hind?[[4,.2,1.8,2.8],[.4,.5,1.7,2.2],[-h*.45,1.5,.8,.95],[-h+.9,.4,.55,.6],[-h+.3,-.1,.65,.95],[-h,-.15,.6,.9]]:[[4,0,1.3,1.9],[.6,0,1.2,1.5],[-h*.45,-.1,.75,.85],[-h+.9,0,.55,.6],[-h+.3,-.4,.65,.95],[-h,-.45,.6,.9]],FX?[C,C,C,Sk,Sk]:[C,C,C,C,Sk],2,3,hind?60:70);
  lpBody([[-7.8,12.2,2.2,2.6],[-6,11.7,3,3.6],[-2.8,11.8,2.9,3.2],[.8,12,2.5,2.5],[4,12.1,3,2.8],[6,12.2,2.6,2.4],[7.2,12.4,1.4,1.4]],C,[0,12.5,7.8],Lt);
  X.push();X.t(0,12.8,6.9);X.r(0,(FX?.3:.5)+Math.sin(now/280+sd_)*(mv?.12:.04));const tk=FX?1.25:1;lpLoft([lpJ([0,0,0],1.1,1.1,6,83),lpJ([0,-.5,2*tk],1.4*tk,1.4*tk,6,84),lpJ([0,-1.2,4.2*tk],1.5*tk,1.4*tk,6,85),lpJ([0,-1.6,5.8*tk],1*tk,1*tk,6,86)],[C,C2,Lt],false,[0,-1.7,6.6*tk]);X.pop();
  X.push();X.t(0,12.8,-7.2);headMove(m,now);X.r(0,-.12-grazing*1);
  lpLoft([lpJ([0,-.4,1.2],1.8,2.3,8,90),lpJ([0,.3,-.6],1.9,2.2,8,91)],C2,false,false);/* neck */
  if(window._HPon){const m=XF;window._HP=[m[9]-m[6]*2.4,m[10]-m[7]*2.4,m[11]-m[8]*2.4]}
  X.t(0,.5,-.6);{const W_=FX?1:1.12,Ln=FX?1:.95;X.s(W_,W_,Ln);
   lpLoft([lpRB([0,.45,1],1.8,1.75,.6),lpRB([0,.55,-.9],2.25,1.85,.7),lpRB([0,.5,-2.75],2.1,1.75,.6)],[C,C],false,true,Lt);/* a big bevelled box head with a broad flat face */
   tz(0,-.75,-2.5,1.7,.55, -.75,-2.8,1.62,.5,Lt);/* white cheeks across the lower face */
   tz(0,-.25,-2.7,1.1,.75, -.35,-4.9,.75,.52,C,Lt);tz(0,-1.05,-2.75,.92,.3, -.9,-4.7,.6,.2,Lt);/* boxy snout, white jaw */
   tz(0,.06,-4.75,.5,.3, .02,-5.2,.42,.26,Bk);/* nose */
   for(const s of[-1,1]){lpLoft([lpJ([s*1.9,-.55,-.4],.55,.8,5,910+s),lpJ([s*2.55,-.95,.7],.35,.5,5,912+s)],FX?Lt:C2,true,[s*3.05,-1.25,1.5]);/* cheek tufts */
    lpEye6(s,1.12,.95,-2.84,.05,.95,FX?[.12,.07,.02]:[.08,.06,.03]);
    lpEar([s*1.3,2.3,-1.2],1,.5,[s*1.75,FX?5:4.4,-.95],C2);lpEar([s*1.34,2.5,-1.42],.55,.16,[s*1.7,FX?4.4:3.9,-1.15],FX?Sk:F('#4a4a50'))}}

  X.pop();return 1}
 if(k==='deer'&&!(K0==='guanaco'||K0==='vicuna')){const C=F('#9a5a30'),C2=F('#7a4222'),Lg=F('#e8e0d0'),Pl=F('#f0e8dc'),An=F('#c8b090'),Hf=[.08,.07,.06],RD=K0==='reindeer',A_=ANIM[K0]||{};X.s(.8,.8,.8);const h=10.5;
  for(const[sx,sz2,d,x,z,hind]of[[-1,-1,1,-1.9,-4.6,0],[1,-1,-1,1.9,-4.6,0],[-1,1,-1,-1.9,4.8,1],[1,1,1,1.9,4.8,1]])
   lpLegQ(m,x,z,h,sx,sz2,d,1.1,hind?[[4,.2,1.6,2.7],[.3,.6,1.4,2.1],[-h*.42,1.7,.75,.9],[-h+.9,.3,.45,.5],[-h+.4,0,.55,.65],[-h,-.05,.5,.6]]:[[4,0,1.3,1.9],[.6,0,1.2,1.4],[-h*.44,-.1,.7,.8],[-h+.9,0,.45,.5],[-h+.4,-.3,.55,.65],[-h,-.35,.5,.6]],RD?[C,C,C2,Hf,Hf]:[C,C,Lg,Hf,Hf],2,3,hind?100:110);
  lpBody([[-7.2,14.6,1.8,2.4],[-5.8,14.4,2.7,3.4],[-2.6,14.5,2.6,3.1],[1,14.7,2.4,2.8],[4.4,14.9,2.7,3],[6.6,15,2.2,2.4],[7.6,15.2,1,1.2]],C,[0,15.2,8],Pl);
  if(RD)lpLoft([lpJ([0,13.6,-7.6],2.2,2.6,8,120),lpJ([0,13.2,-5.4],2.9,3,8,121)],Pl,true,true);/* reindeer's pale chest ruff */
  X.push();X.t(0,17,7.6);X.r(0,mv?.5:.15);lpLoft([lpJ([0,0,0],.7,.4,5,122),lpJ([0,.3,1.8],.6,.35,5,123)],Pl,true,true);X.pop();/* tail */
  X.push();X.t(0,15.6,-6.4);headMove(m,now);X.r(0,-grazing*1.5);
  lpLoft([lpJ([0,-.6,1],1.6,2.2,8,130),lpJ([0,1.6,-1.4],1.3,1.7,8,131),lpJ([0,3.4,-2.6],1.15,1.4,8,132)],[C,C],false,false,Pl);/* neck */
  X.t(0,3.6,-2.8);X.r(0,grazing*.7);
  if(window._HPon){const m=XF;window._HP=[m[9]-m[6]*2.4,m[10]-m[7]*2.4,m[11]-m[8]*2.4]}
  X.r(0,-.4);lpLoft([lpRB([0,-.1,.8],1.35,1.5,.5),lpRB([0,.3,-.7],1.65,1.6,.55),lpRB([0,.2,-2.2],1.5,1.45,.5)],C,false,true,Pl);/* bevelled box head, broad flat face */
  tz(0,-.45,-2.05,.98,.85, -.7,-4.5,.72,.6,C,Pl);tz(0,-.7,-4.45,.72,.6, -.75,-5.05,.62,.52,RD?Pl:C2,Pl);/* boxy snout, darker tip */
  tz(0,-.32,-4.9,.44,.26, -.36,-5.25,.38,.22,Hf);/* nose */
  tz(0,-.68,-4.2,.76,.63, -.7,-4.42,.74,.62,Pl);/* pale band behind the nose */tz(0,-1.25,-3.2,.6,.25, -1.25,-4.6,.5,.2,Pl);/* white chin */
  tz(0,-1.4,.2,.9,.7, -1,-1.2,.8,.6,Pl);/* white throat patch */
  for(const s of[-1,1]){lpEye6(s,.98,.62,-2.26,.12,.92);lpLoft([lpJ([s*1.2,.9,-.2],.55,.28,6,140),lpJ([s*2.3,1.7,.1],.62,.32,6,141)],C2,true,[s*3,2.2,.2]);lpLoft([lpJ([s*1.35,.95,-.5],.35,.1,6,142),lpJ([s*2.25,1.65,-.25],.38,.1,6,143)],Pl,true,[s*2.85,2.1,-.15])}

  for(const s of[-1,1]){
   if(A_.antler){X.push();X.t(s*.9,1.5,-.6);if(RD){X.r(2,s*-.25);X.r(0,.5);box(-.3,0,-.3,.3,6,.3,An);for(const[y,l]of[[1.6,2.6],[3.6,2.2],[5.4,1.6]]){X.push();X.t(0,y,0);X.r(0,-.9);box(-.25,0,-.25,.25,l,.25,An);X.pop()}X.t(0,6,0);X.r(0,-.6);box(-.3,0,-.3,.3,2.6,.3,An);X.pop()}
    else{X.r(2,s*-.45);X.r(0,.25);box(-.25,0,-.25,.25,4.6,.25,An);for(const[y,l,a]of[[1.4,1.8,-.9],[3,2,-.5],[4.4,1.6,.2]]){X.push();X.t(0,y,0);X.r(0,a);box(-.2,0,-.2,.2,l,.2,An);X.pop()}X.pop()}}}
  X.pop();return 1}
 if(k==='moose'){const C=F('#4a3020'),C2=F('#2e1e14'),Lg=F('#7a6a58'),An=F('#d8c8a8'),An2=F('#c4b290'),Hf=[.08,.07,.06];X.s(1.2,1.2,1.2);const h=13;
  for(const[sx,sz2,d,x,z,hind]of[[-1,-1,1,-2.3,-5,0],[1,-1,-1,2.3,-5,0],[-1,1,-1,-2.2,5.2,1],[1,1,1,2.2,5.2,1]])
   lpLegQ(m,x,z,h,sx,sz2,d,1.1,hind?[[5,.2,2,3.2],[.3,.6,1.8,2.5],[-h*.42,1.8,.9,1.05],[-h+1,.3,.6,.66],[-h+.4,0,.75,.9],[-h,-.05,.7,.85]]:[[5,0,1.7,2.4],[.6,0,1.5,1.8],[-h*.45,-.1,.9,1],[-h+1,0,.6,.66],[-h+.4,-.3,.75,.9],[-h,-.35,.7,.85]],[C,C,Lg,Lg,Hf],2,3,hind?150:160);
  lpBody([[-8,17.6,2.4,3],[-6.4,18,3.4,4.4],[-3,18.4,3.6,4.6],[.6,17.6,3.3,3.8],[4,17.4,3.2,3.6],[6.4,17.4,2.6,3],[7.6,17.4,1.2,1.4]],C,[0,17.4,8.2],C2);
  lpLoft([lpJ([0,22.4,-6.4],2,.8,6,170),lpJ([0,23.2,-3.6],2.8,1.3,6,171),lpJ([0,22,-.6],1.6,.5,6,172)],C2,true,true);/* hump */
  X.push();X.t(0,19,-8);headMove(m,now);X.r(0,.25-grazing*1.4);
  lpLoft([lpJ([0,0,1.4],2.3,2.9,8,173),lpJ([0,.2,-2],2,2.4,8,174),lpJ([0,.3,-4.2],2.1,2.3,8,175)],C,false,false,C2);/* neck */
  X.t(0,.3,-4.2);X.r(0,-.8+grazing*.7);
  boxHead({w:2.1,h:2.1,len:2.6,col:C,bel:C2,sn:{w:1.55,h:1.5,len:3.8,y:-.8,col:C,taper:.85,drop:.9},nose:C2,eye:{x:1.25,y:.6,s:.8},ear:s=>lpLoft([lpJ([s*1.8,1.6,-.4],.65,.32,6,183),lpJ([s*3,2.6,-.2],.62,.3,6,184)],C2,true,[s*3.6,3,0])});
  lpLoft([lpJ([0,-2.6,-2.2],.6,.5,5,181),lpJ([0,-5,-2.6],.5,.4,5,182)],C2,true,true);/* bell */
  for(const s of[-1,1]){
   X.push();X.t(s*1.6,1.8,-.6);X.r(2,s*-1.05);X.r(0,.2);box(-.35,0,-.35,.35,2.4,.35,An2);X.t(0,2.2,0);X.r(1,s*.25);box(-.28,0,-2.2,.28,2.8,1.8,An);for(let i=0;i<4;i++)box(-.22,2.6,-2+i*1.1,.22,3.6-(i%2)*.4,-1.55+i*1.1,An2);X.pop()}
  X.pop();return 1}
 if(k==='boar'&&K0!=='beaver'){const c1=F('#4a3628'),c2=F('#3a2a1e'),R=F('#2a1a10'),Dk=F('#5a3a2e'),Hf=[.06,.05,.04];X.s(.85,.85,.85);const h=7.4;
  for(const[sx,sz2,d,x,z,hind]of[[-1,-1,1,-2.4,-4.6,0],[1,-1,-1,2.4,-4.6,0],[-1,1,-1,-2.3,5,1],[1,1,1,2.3,5,1]])
   lpLegQ(m,x,z,h,sx,sz2,d,1,hind?[[4.5,.2,1.9,3],[.3,.5,1.6,2.1],[-h*.45,1.2,.85,.95],[-h+.9,.2,.6,.65],[-h+.3,0,.7,.85],[-h,-.05,.65,.8]]:[[4.5,0,1.8,2.4],[.5,0,1.5,1.7],[-h*.45,-.1,.85,.95],[-h+.9,0,.6,.65],[-h+.3,-.3,.7,.85],[-h,-.35,.65,.8]],[c1,c1,c2,Hf,Hf],2,3,hind?200:210);
  lpBody([[-7.4,12,2.6,3.4],[-4.4,12.6,3.7,4.6],[-.6,12,3.5,3.9],[3.4,11.2,3.3,3.4],[6,11,2.6,2.8],[7.4,11.1,1.3,1.5]],c1,[0,11.1,8],c2);
  lpLoft([lpJ([0,16,-7.4],.3,.4,5,230),lpJ([0,17.1,-4.6],.42,.8,5,231),lpJ([0,16.6,-1.2],.38,.7,5,232),lpJ([0,15.2,2.6],.3,.5,5,233),lpJ([0,13.8,5.6],.2,.3,5,234)],R,true,true);/* bristly crest */
  X.push();X.t(0,12.6,7.6);X.r(0,-.6+(mv?Math.sin(now/120)*.3:Math.sin(now/700)*.15));box(-.3,-4.5,0,.3,0,.6,c2);box(-.6,-5.6,-.2,.6,-4.5,.8,R);X.pop();/* tail */
  X.push();X.t(0,12.2,-7.4);headMove(m,now);X.r(0,-.2-grazing*.6);
  boxHead({w:2.6,h:2.6,len:3,col:c1,bel:c2,sn:{w:1.45,h:1.25,len:2.6,y:-.75,col:c2,taper:.88,drop:.4},nose:Dk,eye:{x:1.4,y:.8,s:.8},ear:s=>earPoint(c2,R,2,.85,.35)(s,2.6,2.6)});
  for(const s of[-1,1]){X.push();X.t(s*1.15,-1.75,-5.4);X.r(2,s*.35);X.r(0,.35);box(-.14,0,-.14,.14,1.1,.14,cc('#f0ead8'));X.t(0,1.1,0);X.r(0,.7);box(-.12,0,-.12,.12,.6,.12,cc('#f0ead8'));X.pop()}/* tusks */
  X.pop();return 1}
 if(k==='cow'&&K0==='muskox'){const C=F('#3a2a1e'),C2=F('#2a1e16'),Sd=F('#8a6e4e'),St=F('#c8b89a'),Hn=F('#d8ccb0'),Hf=[.06,.05,.04];const h=8;
  for(const[sx,sz2,d,x,z,hind]of[[-1,-1,1,-3.4,-5.4,0],[1,-1,-1,3.4,-5.4,0],[-1,1,-1,-3.4,5.6,1],[1,1,1,3.4,5.6,1]])
   lpLegQ(m,x,z,h,sx,sz2,d,.9,hind?[[5,.2,2.2,3],[.3,.4,1.9,2.2],[-h*.45,1,1.1,1.2],[-h+.9,.2,.9,.95],[-h+.3,0,1,1.15],[-h,-.05,.95,1.1]]:[[5,0,2,2.6],[.5,0,1.8,2],[-h*.45,-.1,1.1,1.2],[-h+.9,0,.9,.95],[-h+.3,-.3,1,1.15],[-h,-.35,.95,1.1]],[C,C,St,St,Hf],2,3,hind?240:250);
  X.t(0,-1.4,0);/* shorter legs: body sits lower */
  lpBody([[-9,15,3,3.6],[-6.6,16,5.4,5.6],[-2.6,16.4,6,6],[1.6,15.8,6,5.6],[5.6,15.4,5.4,5.2],[8,15.2,3.6,3.6],[9,15.2,1.4,1.4]],C,[0,15.2,9.6],C2);
  for(let i=0;i<9;i++){const z=-8+i*2,L=4.6+((i*5)%3)*.5;for(const sd of[-1,1])lpLoft([lpJY([sd*5.1,12.8,z],.6,1.35,5,260+i),lpJY([sd*5.6,12.8-L,z+.2],.45,1.15,5,280+i)],C2,false,[sd*5.6,12.8-L-.7,z+.3])}
  for(let i=0;i<4;i++){const x=-3+i*2;lpLoft([lpJY([x,12.2,-8.6],1.3,.6,5,290+i),lpJY([x,7.4,-8.8],1,.45,5,295+i)],C2,false,[x,6.6,-8.9])}/* long shaggy fringe hanging from the flanks and chest */
  lpLoft([lpJ([0,21,-4.4],3.4,1.2,8,266),lpJ([0,21.6,-1.6],3.6,1.2,8,267),lpJ([0,21,1.6],2.6,.8,8,268)],Sd,true,true);/* pale saddle over the hump */
  X.push();X.t(0,14.4,-9.4);headMove(m,now);X.r(0,-.4-grazing*.5);
  boxHead({w:2.8,h:2.8,len:3.2,col:C,bel:C2,sn:{w:1.65,h:1.35,len:1.8,y:-1.1,col:F('#4a3a30'),taper:.88},nose:F('#2a2018'),eye:{x:1.6,y:.3,s:.8}});
  lpLoft([lpJ([0,-3.4,-3.6],1.6,.8,6,274),lpJ([0,-6.2,-4],1.2,.6,6,275)],C2,true,true);/* beard */
  tz(0,3,-1.6,3.2,.7, 3,-3.4,3,.6,Hn);/* horn boss */
  for(const s of[-1,1]){X.push();X.t(s*3.2,2.8,-2.6);box(s>0?0:-1.2,-.7,-.6,s>0?1.2:0,.4,.6,Hn);X.t(s*1.2,-.2,0);X.r(2,s*.9);box(s>0?0:-.55,-2.6,-.5,s>0?.55:0,0,.5,Hn);X.t(0,-2.6,0);X.r(2,s*-1.6);box(s>0?0:-.4,-1.6,-.38,s>0?.4:0,0,.38,Hn);X.pop()}
  X.pop();return 1}
 if(k==='wolf'&&K0==='wolverine'){const C=F('#7a7a80'),C2=F('#8a8a90'),Sb=F('#d8d8dc'),Dk=F('#1e1612'),Bk=[.05,.04,.04];const h=4.8;
  for(const[sx,sz2,d,x,z,hind]of[[-1,-1,1,-2.6,-4.2,0],[1,-1,-1,2.6,-4.2,0],[-1,1,-1,-2.7,4.4,1],[1,1,1,2.7,4.4,1]])
   lpLegQ(m,x,z,h,sx,sz2,d,1.1,hind?[[3.4,.2,1.7,2.4],[.3,.4,1.5,1.8],[-h*.45,.8,1,1.1],[-h+.7,.2,.8,.85],[-h+.25,-.2,.95,1.3],[-h,-.3,.9,1.25]]:[[3.4,0,1.6,2.1],[.4,0,1.4,1.6],[-h*.45,-.1,1,1.1],[-h+.7,0,.8,.85],[-h+.25,-.4,.95,1.3],[-h,-.5,.9,1.25]],[Dk,Dk,Dk,Dk,Bk],2,3,hind?300:310);
  lpBody([[-6.6,8,2,2.2],[-4.6,8.2,3.6,3.4],[-.6,8.6,3.9,3.6],[3.4,8.6,3.8,3.4],[5.8,8.4,3,2.8],[7,8.4,1.4,1.4]],C,[0,8.4,7.6],Dk);
  lpLoft([lpJ([0,8.6,-5.6],3.75,1.6,8,320),lpJ([0,8.6,5.6],3.75,1.6,8,321)].map(r=>{r.forEach(q=>{q[0]*=1.06});return r}),Sb,false,false);/* pale band along each flank */
  lpLoft([lpJ([0,11.4,-4],2.6,.8,6,322),lpJ([0,11.8,0],3.1,1,6,323),lpJ([0,11.4,4],2.6,.8,6,324)],C2,true,true);
  X.push();X.t(0,9.4,7.2);X.r(0,.35+(mv?Math.sin(now/140)*.15:0));lpLoft([lpJ([0,0,0],1.1,1.1,6,325),lpJ([0,-.2,2.4],1.6,1.6,6,326),lpJ([0,-.4,4.4],1.2,1.2,6,327)],[C2,Dk],false,[0,-.5,5.2]);X.pop();
  X.push();X.t(0,8.8,-6.6);headMove(m,now);X.r(0,-.1-grazing*.6);
  boxHead({w:2.4,h:2.1,len:2.6,col:C,bel:Dk,sn:{w:1.25,h:1,len:1.3,y:-.55,col:Dk,taper:.85},nose:Bk,eye:{x:1.25,y:.5,s:.8},ear:s=>earRound(C,Dk,.75)(s,2.5,2.2)});
  tz(0,.6,-2.3,2.3,.9, .5,-2.65,2.15,.8,F('#2a2018'));/* dark mask */
  X.pop();return 1}
 if(k==='boar'&&K0==='beaver'){const c1=F('#4a3628'),c2=F('#3a2a1e'),T=F('#2a2018'),Bk=[.05,.04,.04];X.s(.85,.85,.85);const h=3;
  for(const[sx,sz2,d,x,z,hind]of[[-1,-1,1,-3,-3.4,0],[1,-1,-1,3,-3.4,0],[-1,1,-1,-3.2,3.8,1],[1,1,1,3.2,3.8,1]])
   lpLegQ(m,x,z,h,sx,sz2,d,.8,[[2.6,0,1.3,1.6],[.2,0,1.1,1.2],[-h*.5,0,.9,1],[-h+.4,0,.8,.85],[-h+.15,-.3,1,1.4],[-h,-.35,.95,1.35]],[c2,c2,c2,T,T],2,3,hind?350:360);
  lpBody([[-5.6,6,2.4,2.4],[-4,6.2,4.2,3.8],[-.4,6.4,4.8,4.2],[3.2,6.2,4.6,3.9],[5.4,5.8,3.4,2.9],[6.4,5.6,1.6,1.4]],c1,[0,5.6,6.8],c2);
  X.push();X.t(0,3.6,5.6);X.r(0,-.12+(mv?Math.sin(now/160)*.12:0));box(-2.8,-.6,0,2.8,.7,8.5,T);box(-2.1,-.65,8.5,2.1,.65,9.4,T);for(let i=0;i<3;i++)box(-2.85,.7,1.5+i*2.4,2.85,.78,2.4+i*2.4,F('#1e1812'));X.pop();/* flat scaly tail */
  X.push();X.t(0,7,-5.6);headMove(m,now);X.r(0,-grazing*.4);
  boxHead({w:2.5,h:2.2,len:2.6,col:c1,bel:c2,sn:{w:1.35,h:1.1,len:1.2,y:-.5,col:c2,taper:.85},nose:Bk,eye:{x:1.3,y:.55,s:.72},ear:s=>earRound(c2,T,.6)(s,2.6,2.3)});
  box(-.7,-2.1,-3.95,.7,-1.2,-3.7,F('#e07a1e'));/* orange teeth */
  X.pop();return 1}
 return 0}
function animal(m,now,flash){const k=PXU*(m.grow||1),F=c=>flash?[1,.35,.3]:cc(PAL&&PAL[c]||c),ph=m.ph,mv=m.spd?1:0,ls=Math.sin(ph)*.7*mv;X.reset();X.t(m.x,m.y,m.z);X.r(1,m.yaw);if(m.lie){X.t(0,.05,0);X.r(2,1.5);X.t(0,-.35*(m.k==='moose'?1.6:1),0)}
 if(m.k==='wisp'){const b=Math.sin(now/300+(m.sd??(m.sd=Math.random()*997)))*.25;X.t(0,1.2+b,0);X.s(k,k,k);const pulse=.8+.2*Math.sin(now/150);blob(0,0,0,4*pulse,4*pulse,4*pulse,flash?[1,.4,.4]:[.6,1,.95],7,.3,1);blob(0,0,0,6,6,6,[.25,.55,.6],3,.5,0);for(let i=0;i<3;i++){const a=now/400+i*2.1;box(Math.cos(a)*7-.5,Math.sin(a*1.3)*3-.5,Math.sin(a)*7-.5,Math.cos(a)*7+.5,Math.sin(a*1.3)*3+.5,Math.sin(a)*7+.5,[.8,1,1],1)}return}
 if(m.k==='wyrm'){X.s(k*2.8,k*2.8,k*2.8);const f=Math.sin(now/260)*.6,att=now-m.anim<600;
  for(const s of[-1,1]){X.push();X.t(s*5,10,-6);X.r(0,ls*s);box(-2,-10,-2,2,0,2,F('#3a100c'));X.pop();X.push();X.t(s*5,10,6);X.r(0,-ls*s);box(-2,-10,-2,2,0,2,F('#3a100c'));X.pop()}
  box(-6,8,-10,6,18,10,F('#5a1a14'));box(-4.5,7.5,-8,4.5,9,8,F('#8a3a1a'));for(let i=-8;i<=8;i+=4)box(-.8,18,i-1,.8,21,i+1,F('#2a0a08'));
  X.push();X.t(0,14,10);for(let i=0;i<5;i++){X.r(0,-.15+Math.sin(now/400+i)*.08);box(-3+i*.5,-2.5+i*.4,0,3-i*.5,2.5-i*.4,5,F('#4a1410'));X.t(0,0,5)}X.pop();
  for(const s of[-1,1]){X.push();X.t(s*5,17,-2);X.r(2,s*(.3+f));X.push();box(s>0?0:-22,-.5,-6,s>0?22:0,.5,6,F('#3a100c'));X.pop();X.t(s*20,0,0);X.r(2,s*.4*f);box(s>0?0:-14,-.4,-5,s>0?14:0,.4,8,F('#4a1612'));X.pop()}
  X.push();X.t(0,16,-10);X.r(0,att?-.3:.25);box(-2.5,-2,-7,2.5,3,0,F('#5a1a14'));X.t(0,1,-7);X.r(0,att?.2:-.2);box(-4,-2,-8,4,4,0,F('#5a1a14'));box(-3.6,-3.5,-7.5,3.6,-2,-.5,F('#3a100c'));box(-3,1.5,-8.1,-1.5,2.5,-7.9,[1,.75,.2],1);box(1.5,1.5,-8.1,3,2.5,-7.9,[1,.75,.2],1);box(-3,4,-3,-2,8,-1,cc('#e8e0c0'));box(2,4,-3,3,8,-1,cc('#e8e0c0'));X.pop();return}
 X.s(k,k,k);
 if(NEWB(m,now,F,mv,ls))return;
 if(m.k==='chicken'){const peck=!mv&&Math.sin(now/400+(m.sd??(m.sd=Math.random()*997))*3)>.7?1:0;for(const s of[-1,1]){X.push();X.t(s*1.5,4,0);X.r(0,ls*s);box(-.4,-4,-.4,.4,0,.4,F('#e0a020'));box(-1,-4,-1.6,1,-3.5,.6,F('#e0a020'));X.pop()}
  box(-3,4,-3,3,9,4,F('#f4f4f0'));box(-3.3,5,-2,-3,8.5,3,F('#e0dcd0'));box(3,5,-2,3.3,8.5,3,F('#e0dcd0'));X.push();X.t(0,8,-2.5);X.r(0,peck*.9);box(-1.6,0,-3,1.6,5,0,F('#f4f4f0'));box(-.8,2.4,-4.6,.8,3.4,-3,F('#e8a020'));box(-.5,.6,-3.4,.5,2.4,-3,F('#d02020'));box(-.6,5,-2.2,.6,6.2,-.6,F('#d02020'));box(-1.7,3.6,-3.1,-1.4,4.4,-2.4,[0,0,0]);box(1.4,3.6,-3.1,1.7,4.4,-2.4,[0,0,0]);X.pop();return}
 if(m.k==='cow'){for(const[sx,sz,d]of[[-1,-1,1],[1,-1,-1],[-1,1,-1],[1,1,1]]){X.push();X.t(sx*4,10,sz*6);legR(m,sx,sz,d,1,10);box(-2,-10,-2,2,0,2,F('#e8e4dc'));box(-2.05,-10.05,-2.05,2.05,-8.5,2.05,F('#3a3a3a'));X.pop()}
  box(-6,10,-8,6,20,9,F('#f0ece4'));const sp=hs(Math.round((m.sd??(m.sd=Math.random()*997))),Math.round((m.sd??(m.sd=Math.random()*997))*1.37));box(-6.05,13,-4+sp*4,-2,19,2+sp*4,F('#262626'));box(2,11,2,6.05,17,7,F('#262626'));box(-3,20.05,-2,2,20.1,4,F('#262626'));box(-2,9.5,2,2,10,5,F('#f0b8b8'));
  X.push();X.t(0,17,-8);box(-4,-4,-6,4,4,0,F('#f0ece4'));box(-3,-4.2,-6.5,3,-1,-5.9,F('#e8a0a0'));box(-3,0,-6.1,-1.6,1.4,-5.9,[0,0,0]);box(1.6,0,-6.1,3,1.4,-5.9,[0,0,0]);box(-6,2,-3,-4,3,-2,F('#e8e0c8'));box(4,2,-3,6,3,-2,F('#e8e0c8'));X.pop();X.push();X.t(0,19,9);X.r(0,.3+Math.sin(now/500)*.2);box(-.5,-9,0,.5,0,1,F('#e8e4dc'));X.pop();return}
 if(m.k==='bear'||m.k==='boar'||m.k==='polar'){const PB=m.k==='polar',B=m.k==='bear'||PB,c1=PB?'#e6e2d4':B?'#6a4a2a':'#4a3628',c2=PB?'#d4cebe':B?'#5a3a1e':'#3a2a1e',sz=PB?1.6:B?1.35:.85;X.s(sz,sz,sz);for(const[sx,sz2,d]of[[-1,-1,1],[1,-1,-1],[-1,1,-1],[1,1,1]]){X.push();X.t(sx*3.5,9,sz2*6);legR(m,sx,sz2,d,1,9);box(-1.8,-9,-1.8,1.8,0,1.8,F(c2));X.pop()}
  box(-5,8,-8,5,17,9,F(c1));if(!B){box(-.5,16.8,-7,.5,18.5,8,F('#2a1a10'))}else box(-5.3,13,-6,5.3,17.5,2,F(shade(c1,.1)));X.push();X.t(0,13,-8);X.r(0,GZ(m,(!(m.spd>.4)&&now-(m.drink||0)<400||!(m.spd>.4)&&Math.sin(now/600+(m.sd??(m.sd=Math.random()*997)))>.6)?1:0)*.4);box(-3.5,-3,-6,3.5,4,0,F(c1));box(-2,-3,-9,2,1,-6,F(B?'#8a6a4a':'#7a5a4a'));box(-1,-1,-9.2,1,.6,-8.9,[.05,.05,.05]);box(-3,1.5,-6.1,-1.6,2.6,-5.9,[.05,.05,.05]);box(1.6,1.5,-6.1,3,2.6,-5.9,[.05,.05,.05]);if(B){box(-3.5,4,-2,-1.5,6,0,F(c2));box(1.5,4,-2,3.5,6,0,F(c2))}else{box(-2.6,-2,-8.5,-2,1,-8,cc('#f0f0e0'));box(2,-2,-8.5,2.6,1,-8,cc('#f0f0e0'));box(-3,3,-2,-1.5,5,-1,F(c2));box(1.5,3,-2,3,5,-1,F(c2))}X.pop();return}
 if(m.k==='moose'||m.k==='deer'){const M=m.k==='moose',c1=M?'#4a3020':'#9a5a30',c2=M?'#2e1e14':'#7a4222',leg=M?14:11,s_=M?1.25:.8;X.s(s_,s_,s_);const graze=!mv&&now-m.anim<1500?.9:0;
  for(const[sx,sz2,d]of[[-1,-1,1],[1,-1,-1],[-1,1,-1],[1,1,1]]){X.push();X.t(sx*2.6,leg,sz2*6);legR(m,sx,sz2,d,1.1,leg);box(-1,-leg*.55,-1,1,0,1,F(c1));box(-.8,-leg,-.8,.8,-leg*.55,.8,F(M?c2:'#e8e0d0'));box(-.9,-leg-.1,-1,.9,-leg+.8,1,F('#1e1a16'));X.pop()}
  box(-3.4,leg,-7.5,3.4,leg+8,8,F(c1));if(M)box(-3.6,leg+5,-7,3.6,leg+10,0,F(c2));box(-2.6,leg+.5,6,2.6,leg+5,8.4,F(M?c2:'#f0e8dc'));
  X.push();X.t(0,leg+(M?8:7),-7);X.r(0,-.7+graze*1.6);box(-1.6,-1,-6,1.6,2.5,0,F(c1));X.t(0,1,-6);X.r(0,.7-graze*.4);box(-2,-1.5,-6,2,2,0,F(c1));box(-1.6,-3,-8,1.6,.5,-5.5,F(M?c2:c1));box(-1.2,-1.4,-8.2,1.2,-.4,-7.9,[.08,.06,.05]);box(-2.1,.6,-3,-1.9,1.3,-2.2,[0,0,0]);box(1.9,.6,-3,2.1,1.3,-2.2,[0,0,0]);
   for(const sd of[-1,1]){X.push();X.t(sd*1.6,2,-1);if(M){box(sd>0?0:-3,0,-.5,sd>0?3:0,.8,.5,F('#d8c8a8'));X.t(sd*3,.5,0);box(sd>0?0:-4.5,0,-2.5,sd>0?4.5:0,.7,2,F('#d8c8a8'));for(let i=0;i<4;i++)box(sd>0?4+i*.1:-4.4-i*.1,.6,-2.2+i*1.3,sd>0?4.6+i*.1:-4-i*.1,2.6,-1.6+i*1.3,F('#e0d0b0'))}else{X.r(2,sd*.3);box(-.3,0,-.3,.3,5,.3,F('#c8b090'));box(sd>0?0:-2,3,-.25,sd>0?2:0,3.5,.25,F('#c8b090'));box(-.25,4.5,-1.4,.25,5,.2,F('#c8b090'))}X.pop()}
   if(M)box(-.8,-4.5,-4.5,.8,-2.6,-3.4,F(c2));box(-2.8,2.2,-1,-1.6,3.8,-.2,F(c1));box(1.6,2.2,-1,2.8,3.8,-.2,F(c1));X.pop();
  X.push();X.t(0,leg+6,8);X.r(0,.5);box(-.8,-2,0,.8,0,1.6,F(M?c2:'#f4f0e8'));X.pop();return}
 if(m.k==='crab'){const c1='#c84a28';box(-5,1.5,-4,5,5,4,F(c1));box(-4,5,-3,4,6,3,F(shade(c1,.15)));for(let i=0;i<3;i++)for(const s_ of[-1,1]){X.push();X.t(s_*5,2.5,-2+i*2);X.r(2,s_*(.5+Math.sin(now/90+i)*(mv?.3:.05)));box(s_>0?0:-4,-.6,-.6,s_>0?4:0,.6,.6,F(shade(c1,-.15)));X.pop()}
  for(const s_ of[-1,1]){X.push();X.t(s_*3.5,4,-4);X.r(1,s_*-.3);box(-1,-1,-4,1,1,0,F(c1));box(-2,-1.5,-7,2,1.5,-4,F(c1));box(-2,-1.5,-8,-.3,1.5,-7,F(c1));X.pop()}box(-2.5,6,-3.5,-1.5,8,-2.5,F(c1));box(1.5,6,-3.5,2.5,8,-2.5,F(c1));box(-2.4,7.6,-3.6,-1.6,8.4,-3.4,[0,0,0]);box(1.6,7.6,-3.6,2.4,8.4,-3.4,[0,0,0]);return}
 if(m.k==='frog'){const hop=mv?Math.abs(Math.sin(ph*.8))*3:0;X.t(0,hop*PXU,0);box(-4,0,-4,4,5,5,F('#4a8a3a'));box(-3.5,.1,-4.5,3.5,2,4,F('#c8d890'));box(-3.5,4,-5,-1,6.5,-2.5,F('#4a8a3a'));box(1,4,-5,3.5,6.5,-2.5,F('#4a8a3a'));box(-2.8,5,-5.1,-1.6,6,-4.9,[0,0,0]);box(1.6,5,-5.1,2.8,6,-4.9,[0,0,0]);for(const s_ of[-1,1]){box(s_*4-1.5,0,2,s_*4+1.5,2.5,6,F('#3a7a2a'));box(s_*3-1,0,-4.5,s_*3+1,1,-2.5,F('#3a7a2a'))}return}
 if(m.k==='rat'){box(-2.5,1,-4,2.5,5,5,F('#6a625a'));box(-2,1.5,-7,2,4.5,-4,F('#6a625a'));box(-.6,2,-7.6,.6,3,-7,F('#d0a0a0'));box(-2,4,-6,-1,6,-5,F('#d0a0a0'));box(1,4,-6,2,6,-5,F('#d0a0a0'));box(-1.6,3.4,-7.1,-.8,4.2,-6.9,[0,0,0]);box(.8,3.4,-7.1,1.6,4.2,-6.9,[0,0,0]);X.push();X.t(0,2.5,5);X.r(1,Math.sin(now/200)*.4);box(-.4,-.4,0,.4,.4,8,F('#c09090'));X.pop();for(const[sx,sz]of[[-2,-3],[2,-3],[-2,3],[2,3]])box(sx-.6,0,sz-.6,sx+.6,1.4,sz+.6,F('#5a524a'));return}
 if(m.k==='wolf'){const att=now-m.anim<300?-2:0;for(const[sx,sz,d]of[[-1,-1,1],[1,-1,-1],[-1,1,-1],[1,1,1]]){X.push();X.t(sx*2,8,sz*5);legR(m,sx,sz,d,1.2,8);box(-1.2,-8,-1.2,1.2,0,1.2,F('#6a6a70'));X.pop()}
  box(-3,8,-6,3,14,7,F('#7a7a80'));box(-3.5,9,-7,3.5,15,-2,F('#8a8a90'));box(-2.5,7.8,-5,2.5,8.2,5,F('#d8d8dc'));X.push();X.t(0,12,-7+att);box(-3,-2,-5,3,4,0,F('#7a7a80'));box(-1.5,-2,-9,1.5,1,-5,F('#8a8a90'));box(-.8,0,-9.2,.8,1,-8.8,[.05,.05,.05]);box(-2.6,4,-2,-1,7,0,F('#5a5a60'));box(1,4,-2,2.6,7,0,F('#5a5a60'));box(-2.4,1.5,-5.1,-1,2.5,-4.9,[1,.82,.25],1);box(1,1.5,-5.1,2.4,2.5,-4.9,[1,.82,.25],1);X.pop();
  X.push();X.t(0,13,7);X.r(0,.9+Math.sin(now/250)*.2);box(-1,-1,0,1,1,7,F('#7a7a80'));X.pop();return}
 if(m.k==='spider'){for(let i=0;i<4;i++)for(const s of[-1,1]){X.push();X.t(s*2.5,5,-3+i*2);X.r(1,s*(-.7+i*.45));X.r(2,s*(.6+Math.sin(now/90+i+s)*(mv?.3:.08)));box(s>0?0:-9,-.5,-.5,s>0?9:0,.5,.5,F('#1a1418'));X.t(s*9,0,0);X.r(2,s*-1.6);box(s>0?0:-7,-.5,-.5,s>0?7:0,.5,.5,F('#1a1418'));X.pop()}
  box(-5,3,1,5,10,11,F('#2a2228'));box(-2,10,4,2,10.2,9,F('#8a1a1a'));box(-3,3,-5,3,8,1,F('#2a2228'));for(const[a,b]of[[-2,6],[-.5,6.5],[1,6],[-1.5,5],[1,5]])box(a,b,-5.1,a+.8,b+.8,-5,[1,.15,.1],1);box(-1.5,2.5,-6,-.5,4,-5,F('#4a4048'));box(.5,2.5,-6,1.5,4,-5,F('#4a4048'));return}
 if(m.k==='scorpion'){for(let i=0;i<3;i++)for(const s of[-1,1]){X.push();X.t(s*3,2,-2+i*2.5);X.r(2,s*(.5+Math.sin(now/80+i)*(mv?.3:0)));box(s>0?0:-5,-.5,-.5,s>0?5:0,.5,.5,F('#8a6a3a'));X.pop()}
  box(-3.5,1.5,-5,3.5,4.5,5,F('#b08850'));X.push();X.t(0,3,5);for(let i=0;i<4;i++){X.r(0,-.55);box(-1.2,-1.2,0,1.2,1.2,3,F('#a07840'));X.t(0,0,3)}X.r(0,-.6-(now-m.anim<350?.6:0));box(-.8,-.8,0,.8,.8,2.5,F('#c04020'));X.pop();
  for(const s of[-1,1]){X.push();X.t(s*3,3,-5);X.r(1,s*.4);box(-1,-1,-5,1,1,0,F('#a07840'));box(-1.8,-1.2,-8,1.8,1.2,-5,F('#a07840'));X.pop()}box(-1.5,4,-5.1,-.5,5,-4.9,[0,0,0]);box(.5,4,-5.1,1.5,5,-4.9,[0,0,0]);return}}
function drawMob(m,now){const flash=m.flash&&now-m.flash<160;const sw=m.wind>0?.12:now-m.anim<450?(now-m.anim)/450:0;if(MLOOK[m.k])humanoid(m.grow<1?Object.assign({},MLOOK[m.k],{sc:(MLOOK[m.k].sc||1)*m.grow}):MLOOK[m.k],m.x,m.y,m.z,m.yaw,m.ph,m.spd?1:0,sw,flash,m.k==='demon'?'':null);else animal(m,now,flash)}
function lookP(){const o={skin:'#e0ac7e',hair:'#5a3a1e',hairS:'short',body:'#3b5f99',arms:'#3b5f99',legs:'#6b4a2e',boots:'#3a2614',belt:'#3a2612'};const E=k=>EQ[k]&&IT[EQ[k]];
 if(E('body')){o.body=o.arms=IT[EQ.body].c;o.plate=IT[EQ.body].plate;o.belt=null}if(E('legs')){o.legs=IT[EQ.legs].c;o.plateLegs=EQ.legs.includes('plate')}
 if(E('head')){if(EQ.head==='leather_cowl')o.hood=IT.leather_cowl.c;else{o.helm=IT[EQ.head].c;o.helmS='med'}}
 if(E('shield'))o.shield=IT[EQ.shield].c;if(E('cape'))o.cape=IT[EQ.cape].c;if(E('hands'))o.hands=IT[EQ.hands].c;if(E('feet'))o.boots=IT[EQ.feet].c;if(EQ.neck==='holy_symbol')o.holy=1;
 const w=held();if(w){const d=IT[w];if(WTYPE[d.ic]){o.wep=d.ic==='net'||d.ic==='rod'?'#8a6a3a':(d.c||'#777777');o.wt=WTYPE[d.ic]}else o.hitem=w}
 if(P.act&&P.act.k==='fish'){o.wep='#8a6a3a';o.wt=P.act.spot.k==='harpoon'?'spear':'rod'}return o}

/* ===================== World objects (baked per chunk) ===================== */
const TC_={jungle:['#7a6a50','#2e5a1e','#3a6e24','#24501a'],palm:['#8a7050','#4a8a2a','#5a9a32','#3e7a24'],acacia:['#5a4030','#6a7a2a','#7a8a32','#5e6e26'],pine:['#5a3a24','#1e3a22','#24442a','#2a4a2e'],tree:['#6a4428','#3f8a2c','#4e9c36','#5fae42'],oak:['#5a3e24','#3e6e22','#4a7c28','#567f2a'],willow:['#6a5a3a','#7ab048','#8cc054','#9ad060'],maple:['#776050','#d06020','#e8902c','#c0401c'],yew:['#6a3424','#203c26','#284a30','#2f5a38'],magic:['#5a4030','#1e3a24','#24442a','#2a4e30'],dead:['#2a221c']};
/* small painted 3D emblems for signs (centred, ~0.6 units, faces +z) */
function emblem(k){const g=c=>cc(c);switch(k){
 case'coins':for(let i=0;i<3;i++){X.push();X.t(-.12+i*.12,-.12+i*.06,0);X.r(0,Math.PI/2);cyl(0,0,0,.13,.13,.05,8,g(i%2?'#f0c040':'#e0a828'));X.pop()}break;
 case'bag':blob(0,-.05,.03,.2,.22,.08,g('#b89a6a'),3,.15);box(-.06,.15,0,.06,.22,.06,g('#6a4a2a'));break;
 case'anvil':box(-.22,0,0,.18,.09,.07,g('#3a3a42'));tri([.18,0,.07],[.3,.08,.07],[.18,.09,.07],g('#3a3a42'));box(-.07,-.15,0,.07,0,.06,g('#2e2e34'));box(-.15,-.2,0,.15,-.15,.07,g('#3a3a42'));break;
 case'fish':blob(0,0,.03,.22,.1,.05,g('#6aa0c8'),4,.1);tri([.18,0,.05],[.32,.1,.05],[.32,-.1,.05],g('#4a80a8'));box(-.15,.02,.06,-.12,.05,.08,g('#111111'));break;
 case'star':{const c=g('#f0d040');for(let i=0;i<5;i++){const a=i/5*TAU-Math.PI/2,b=a+TAU/10,b2=a-TAU/10;tri([0,0,.04],[Math.cos(a)*.24,-Math.sin(a)*.24,.04],[Math.cos(b)*.1,-Math.sin(b)*.1,.04],c);tri([0,0,.04],[Math.cos(b2)*.1,-Math.sin(b2)*.1,.04],[Math.cos(a)*.24,-Math.sin(a)*.24,.04],lit(c,.85))}break}
 case'skull':blob(0,.03,.03,.17,.17,.06,g('#eae4d4'),2,.08);box(-.09,-.16,.02,.09,-.06,.07,g('#eae4d4'));box(-.1,.0,.08,-.03,.07,.09,g('#151010'));box(.03,.0,.08,.1,.07,.09,g('#151010'));break;
 case'tree':box(-.04,-.25,.02,.04,-.05,.06,g('#5a3a1e'));cone(0,-.08,.05,.2,.18,6,g('#3a8a3a'));cone(0,.06,.05,.15,.18,6,g('#4aa04a'));break;
 case'pick':X.push();X.s(.02,.02,.02);X.r(2,.6);X.t(0,6,0);wep3('pick','#8a8a92');X.pop();break;
 case'boot':box(-.08,-.05,.02,.06,.2,.07,g('#7a4a2a'));box(-.08,-.18,.02,.2,-.05,.07,g('#7a4a2a'));box(-.09,-.21,.02,.21,-.18,.07,g('#3a2a1a'));break;
 case'goblin':blob(0,0,.03,.17,.15,.06,g('#5a8a3a'),5,.1);tri([-.16,.05,.04],[-.3,.14,.04],[-.15,-.02,.04],g('#4a7a2a'));tri([.16,.05,.04],[.15,-.02,.04],[.3,.14,.04],g('#4a7a2a'));box(-.08,.02,.08,-.03,.06,.09,g('#e8d040'));box(.03,.02,.08,.08,.06,.09,g('#e8d040'));break;
 case'wheat':for(let i=-1;i<=1;i++){X.push();X.r(2,i*.25);box(-.015,-.25,.03,.015,.1,.05,g('#c8a040'));blob(0,.16,.04,.05,.1,.03,g('#e0c060'),i+4,.2);X.pop()}break;
 case'mug':cyl(-.02,-.18,.04,.13,.12,.32,8,g('#8a6a3a'));cyl(-.02,.12,.04,.135,.135,.06,8,g('#f4f0e0'));box(.11,-.1,.02,.2,.06,.06,g('#6a4a2a'));break;
 case'cross':box(-.04,-.24,.02,.04,.22,.06,g('#9a9a9a'));box(-.14,.04,.02,.14,.12,.06,g('#9a9a9a'));break;
 case'magic':blob(0,0,.04,.15,.15,.05,g('#b080ff'),6,.2,1);for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;tri([Math.cos(a)*.12,Math.sin(a)*.12,.05],[Math.cos(a)*.3,Math.sin(a)*.3,.05],[Math.cos(a+.3)*.14,Math.sin(a+.3)*.14,.05],g('#e0c8ff'))}break;
 default:box(-.15,-.15,.02,.15,.15,.06,g('#888888'))}}
/* ---- low-poly medieval buildings ----
   style: stone | tudor (stone ground floor, timber-framed plaster above) | timber | plaster | log | brick
   roof: gable | hip | thatch ; every surface is built once (no overlapping coplanar faces) */
const STONEC='#8e877a';
const HSTY={stone:{w:'#8e877a',lo:'#8e877a',tr:'#5a5248',st:'#76706a',in:'#b8ac92',rc:'#454a50'},tudor:{w:'#d2c6a8',lo:'#857e72',tr:'#3a2818',st:'#76706a',in:'#c4b89c',rc:'#7a3e2c'},
 timber:{w:'#cfc2a2',lo:'#cfc2a2',tr:'#3e2a1a',st:'#76706a',in:'#c4b89c',rc:'#6e4a32'},plaster:{w:'#c2ad84',lo:'#c2ad84',tr:'#5a3e24',st:'#76706a',in:'#c8bca0',rc:'#9a8456'},
 log:{w:'#5c3e24',lo:'#5c3e24',tr:'#3e2a1a',st:'#6c665e',in:'#7a5e40',rc:'#4a5040'},brick:{w:'#7e4434',lo:'#7e4434',tr:'#b4a88c',st:'#948c7a',in:'#c4b89c',rc:'#3e4650'}};
function Qn(a,b,c,d,col,n){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];const cx=uy*vz-uz*vy,cy=uz*vx-ux*vz,cz=ux*vy-uy*vx;if(cx*n[0]+cy*n[1]+cz*n[2]<0){tri(a,c,b,col);tri(a,d,c,col)}else{tri(a,b,c,col);tri(a,c,d,col)}}
function Tn(a,b,c,col,n){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];const cx=uy*vz-uz*vy,cy=uz*vx-ux*vz,cz=ux*vy-uy*vx;if(cx*n[0]+cy*n[1]+cz*n[2]<0)tri(a,c,b,col);else tri(a,b,c,col)}
function drawHouse(o){const pn=TRI_NOISE;TRI_NOISE=0;try{drawHouse_(o)}finally{TRI_NOISE=pn}}
function drawHouse_(o){X.reset();const st=HSTY[o.style]||HSTY.stone,y0=o.y,h=o.h,T=.34;const X0=o.x0,X1=o.x1+1,Z0=o.z0,Z1=o.z1+1;const R=mkRng(o.x0*73+o.z0*19+7);
 const WC=cc(o.wc||st.w),LO=cc(st.lo),TR=cc(st.tr),ST=cc(st.st),IN=cc(st.in);const band=o.style==='tudor'?Math.min(2.55,h*.48):o.style==='timber'||o.style==='plaster'?.0:h+1;
 const tallWin=o.spire||o.cath;const isDoor=(x,z)=>o.doors.some(d=>d[0]===x&&d[1]===z);
 /* floor */const FL=cc('#7a5a38');for(let x=X0;x<X1;x++)box(x,y0-.1,Z0+.01,x+1,y0,Z1-.01,x%2?FL:lit(FL,.9));
 const sides=[{k:'N',o:[X0,y0,Z0],U:[1,0,0],N:[0,0,-1],len:X1-X0,caps:1,cell:c=>[c-X0,c-X0+1],cells:[o.x0,o.x1],xz:c=>[c,o.z0]},
  {k:'S',o:[X0,y0,Z1],U:[1,0,0],N:[0,0,1],len:X1-X0,caps:1,cell:c=>[c-X0,c-X0+1],cells:[o.x0,o.x1],xz:c=>[c,o.z1]},
  {k:'W',o:[X0,y0,Z0+T],U:[0,0,1],N:[-1,0,0],len:Z1-Z0-2*T,cell:c=>[c-Z0-T,c-Z0-T+1],cells:[o.z0,o.z1],xz:c=>[o.x0,c]},
  {k:'E',o:[X1,y0,Z0+T],U:[0,0,1],N:[1,0,0],len:Z1-Z0-2*T,cell:c=>[c-Z0-T,c-Z0-T+1],cells:[o.z0,o.z1],xz:c=>[o.x1,c]}];
 for(const S of sides){const P_=(u,v,t)=>[S.o[0]+S.U[0]*u-S.N[0]*t,S.o[1]+v,S.o[2]+S.U[2]*u-S.N[2]*t];const NN=S.N,NI=[-S.N[0],0,-S.N[2]],UP=[0,1,0],DN=[0,-1,0],UU=S.U,UD=[-S.U[0],0,-S.U[2]];
  const sb=(u0,u1,v0,v1,t0,t1,col)=>{const a=P_(u0,v0,t0),b=P_(u1,v1,t1);box(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.min(a[2],b[2]),Math.max(a[0],b[0]),Math.max(a[1],b[1]),Math.max(a[2],b[2]),col)};
  /* openings */const ops=[];const n=S.cells[1]-S.cells[0]+1;
  for(let i=0;i<n;i++){const c=S.cells[0]+i,[cx,cz]=S.xz(c);let[u0,u1]=S.cell(c);const corner=i===0||i===n-1,door=isDoor(cx,cz),nearDoor=isDoor(...S.xz(c-1))||isDoor(...S.xz(c+1));
   if(door){const pv=ops[ops.length-1];if(pv&&pv.door&&Math.abs(pv.u1+.06-u0)<.01)pv.u1=u1-.06;else ops.push({u0:u0+.06,u1:u1-.06,v0:0,v1:2.3,door:1})}
   else if(!corner&&!nearDoor&&(o.panor||i%2===(n%2?0:1)||(n<=5&&i===Math.floor(n/2)))){const top=tallWin?h-1:o.panor?h-.45:Math.min(2.1,band<h?band-.3:2.1);const bot=tallWin?1.0:o.panor?.95:top-1.05;ops.push({u0:u0+(o.panor?.06:.2),u1:u1-(o.panor?.06:.2),v0:bot,v1:top,win:1})}
   if(o.style==='tudor'&&!door&&!corner&&i%2===(n%2?0:1)&&h-band>1.8)ops.push({u0:u0+.22,u1:u1-.22,v0:band+.55,v1:band+1.35,win:1,up:1})}
  /* wall faces: split into u-intervals and v-intervals around openings and the material band */
  const us=[0,S.len];for(const q of ops)us.push(q.u0,q.u1);us.sort((a,b)=>a-b);
  for(let k=0;k<us.length-1;k++){const a=us[k],b=us[k+1];if(b-a<1e-4)continue;let vs=[[0,h]];for(const q of ops)if(q.u0<=a+1e-4&&q.u1>=b-1e-4){const nv=[];for(const[v0,v1]of vs){if(q.v1<=v0||q.v0>=v1){nv.push([v0,v1]);continue}if(q.v0>v0)nv.push([v0,q.v0]);if(q.v1<v1)nv.push([q.v1,v1])}vs=nv}
   for(let[v0,v1]of vs){const parts=band>v0&&band<v1?[[v0,band],[band,v1]]:[[v0,v1]];for(const[p0,p1]of parts){const col=p1<=band+1e-4?LO:WC;Qn(P_(a,p0,0),P_(b,p0,0),P_(b,p1,0),P_(a,p1,0),col,NN);Qn(P_(a,p0,T),P_(b,p0,T),P_(b,p1,T),P_(a,p1,T),IN,NI)}}}
  for(const q of ops){const RV=lit(q.v1<=band+1e-4?LO:WC,.82);Qn(P_(q.u0,q.v0,0),P_(q.u0,q.v0,T),P_(q.u0,q.v1,T),P_(q.u0,q.v1,0),RV,UU);Qn(P_(q.u1,q.v0,0),P_(q.u1,q.v0,T),P_(q.u1,q.v1,T),P_(q.u1,q.v1,0),RV,UD);Qn(P_(q.u0,q.v1,0),P_(q.u1,q.v1,0),P_(q.u1,q.v1,T),P_(q.u0,q.v1,T),RV,DN);if(q.v0>0)Qn(P_(q.u0,q.v0,0),P_(q.u1,q.v0,0),P_(q.u1,q.v0,T),P_(q.u0,q.v0,T),RV,UP)}
  Qn(P_(0,h,0),P_(S.len,h,0),P_(S.len,h,T),P_(0,h,T),lit(WC,.9),UP);
  if(S.caps){Qn(P_(0,0,0),P_(0,0,T),P_(0,h,T),P_(0,h,0),WC,UD);Qn(P_(S.len,0,0),P_(S.len,0,T),P_(S.len,h,T),P_(S.len,h,0),WC,UU)}
  const free_=(u0,u1,v0,v1)=>ops.every(q=>u1<q.u0-.12||u0>q.u1+.12||v1<q.v0-.12||v0>q.v1+.12);
  const run=(a0,a1,v0,v1,t0,t1,col)=>{let segs=[[a0,a1]];for(const q of ops)if(v1>q.v0-.02&&v0<q.v1+.26){const nv=[];for(const[a,b]of segs){if(q.u1+.1<=a||q.u0-.1>=b){nv.push([a,b]);continue}if(q.u0-.1>a)nv.push([a,q.u0-.1]);if(q.u1+.1<b)nv.push([q.u1+.1,b])}segs=nv}for(const[a,b]of segs)if(b-a>.04)sb(a,b,v0,v1,t0,t1,col)};
  /* plinth (skips doors) */{const e0=S.caps?-.1:.0,e1=S.caps?S.len+.1:S.len;let segs=[[e0,e1]];for(const q of ops)if(q.door){const nv=[];for(const[a,b]of segs){if(q.u1<a||q.u0>b){nv.push([a,b]);continue}if(q.u0>a)nv.push([a,q.u0]);if(q.u1<b)nv.push([q.u1,b])}segs=nv}for(const[a,b]of segs)sb(a,b,-.45,.32,-.1,.06,ST);if(!S.caps)0}
  /* stone texture: coursed blocks on a grid, never overlapping */if(o.style==='stone'||(o.style==='tudor')){const vmax=o.style==='tudor'?band-.05:h-.05;let row=0;for(let v=.36;v+.34<=vmax;v+=.42,row++){let u=row%2?-.25:0;while(u<S.len){const w=.5+R()*.35,u0=Math.max(u,.05),u1=Math.min(u+w,S.len-.05);if(u1-u0>.2&&R()<.62&&free_(u0,u1,v,v+.36))sb(u0+.03,u1-.03,v+.03,v+.37,-.025,.03,lit(o.style==='tudor'?LO:WC,.84+R()*.28));u+=w}}}
  if(o.style==='brick'){for(let v=.5;v<h-.1;v+=.5)run(0,S.len,v,v+.035,-.012,.03,lit(WC,.78));}
  /* corner quoins */if(S.caps&&(o.style==='stone'||o.style==='brick'||o.style==='tudor')){const vmax=o.style==='tudor'?band:h;for(let v=.32,k=0;v<vmax-.1;v+=.4,k++){const w=k%2?.55:.32,q=lit(o.style==='brick'?ST:WC,1.12);sb(-.04,w,v,v+.36,-.05,.06,q);sb(S.len-w,S.len+.04,v,v+.36,-.05,.06,q)}}
  /* timber framing */if(o.style==='tudor'||o.style==='timber'||o.style==='plaster'){const vb=Math.max(band,.32);run(S.caps?-.04:0,S.caps?S.len+.04:S.len,h-.18,h,-.06,.04,TR);run(0,S.len,vb,vb+.16,-.06,.04,TR);
   const posts=[0,S.len];for(let u=1;u<S.len-.5;u+=1)posts.push(u);for(const u of posts){if(!free_(u-.08,u+.08,vb+.2,h-.2)&&u>0&&u<S.len)continue;sb(Math.max(u-.08,S.caps?-.04:0),Math.min(u+.08,S.caps?S.len+.04:S.len),vb+.16,h-.18,-.06,.04,TR)}
   if(o.style!=='plaster')for(let u=0;u<S.len-1.2;u+=1){if(!free_(u,u+1,vb,h))continue;const p0=P_(u+.1,vb+.2,-.045),p1=P_(u+.9,h-.22,-.045);const d=[p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2]];const ang=Math.atan2(d[1],Math.hypot(d[0],d[2]));X.push();X.t(p0[0],p0[1],p0[2]);X.r(1,Math.atan2(-S.U[2],S.U[0]));X.r(2,ang);box(0,-.06,-.03,Math.hypot(...d),.06,.03,TR);X.pop()}}
  /* logs */if(o.style==='log'){for(let v=0,k=0;v<h-.05;v+=.3,k++){const lc=k%2?WC:lit(WC,.88);let segs=[[S.caps?-.18:0,S.caps?S.len+.18:S.len]];for(const q of ops)if(v+.3>q.v0&&v<q.v1){const nv=[];for(const[a,b]of segs){if(q.u1<a||q.u0>b){nv.push([a,b]);continue}if(q.u0>a)nv.push([a,q.u0]);if(q.u1<b)nv.push([q.u1,b])}segs=nv}for(const[a,b]of segs)if(b-a>.05)sb(a,b,v+.02,v+.28,-.07,.02,lc)}}
  /* openings: frames, lintels, sills, shutters, leaded glass, doors */
  for(const q of ops){const lin=o.style==='stone'||o.style==='brick'||(o.style==='tudor'&&q.v1<=band)?ST:TR;
   if(q.door){sb(q.u0-.12,q.u1+.12,q.v1,q.v1+.24,-.07,.05,lit(lin,1.05));sb(q.u0-.1,q.u0,0,q.v1,-.06,.05,lin);sb(q.u1,q.u1+.1,0,q.v1,-.06,.05,lin);
    sb(q.u0-.15,q.u1+.15,-.2,.03,-.45,0,ST);/* open plank door against the reveal */const DW=Math.min(.9,(q.u1-q.u0)/2);const DC=cc('#5a3418');for(const[e,sg]of[[q.u0,1],[q.u1,-1]]){for(let k=0;k<3;k++)sb(sg>0?e+.02:e-.08,sg>0?e+.08:e-.02,.02,q.v1-.04,T+.02+k*DW/3,T+(k+1)*DW/3-.01,k%2?DC:lit(DC,1.12));for(const hy of[.4,q.v1-.5])sb(sg>0?e+.08:e-.1,sg>0?e+.1:e-.08,hy,hy+.08,T+.05,T+DW*.8,cc('#2a2a2a'))}
    if(o.spire){const m=(q.u0+q.u1)/2,A_=P_(q.u0-.12,q.v1+.24,-.07),B_=P_(q.u1+.12,q.v1+.24,-.07),C_=P_(m,q.v1+.75,-.07);Tn(A_,B_,C_,lit(ST,1.1),S.N)}continue}
   const m=(q.u0+q.u1)/2,vm=(q.v0+q.v1)/2;sb(q.u0-.1,q.u1+.1,q.v0-.1,q.v0,-.14,.06,lin);sb(q.u0-.08,q.u1+.08,q.v1,q.v1+.16,-.06,.05,lin);
   sb(q.u0,q.u0+.06,q.v0,q.v1,.04,.14,TR);sb(q.u1-.06,q.u1,q.v0,q.v1,.04,.14,TR);sb(q.u0,q.u1,q.v1-.06,q.v1,.04,.14,TR);sb(q.u0,q.u1,q.v0,q.v0+.06,.04,.14,TR);
   const LD=cc('#2a2a30');if(o.spire){const cols=['#34507a','#6e3030','#8a7034','#355a40'];const nr=4;for(let r=0;r<nr;r++){const v0=q.v0+.06+(q.v1-q.v0-.12)*r/nr,v1=q.v0+.06+(q.v1-q.v0-.12)*(r+1)/nr;sb(q.u0+.06,m-.015,v0,v1-.02,.11,.12,cc(cols[(r)%4]));sb(m+.015,q.u1-.06,v0,v1-.02,.11,.12,cc(cols[(r+2)%4]))}sb(m-.02,m+.02,q.v0,q.v1,.09,.13,LD);
     const A_=P_(q.u0-.1,q.v1+.16,-.06),B_=P_(q.u1+.1,q.v1+.16,-.06),C_=P_(m,q.v1+.6,-.06);Tn(A_,B_,C_,lit(ST,1.1),S.N)}
   else if(!o.panor){sb(m-.02,m+.02,q.v0,q.v1,.08,.12,LD);sb(q.u0,q.u1,vm-.02,vm+.02,.095,.12,LD);for(const f of[.25,.75]){sb(q.u0+(q.u1-q.u0)*f-.012,q.u0+(q.u1-q.u0)*f+.012,q.v0,q.v1,.09,.11,LD)}}
   if((o.style==='timber'||o.style==='plaster'||o.style==='log'||o.style==='tudor')&&!q.up&&!o.panor){const SH=cc(['#3a5a8a','#6a2a2a','#3a6a3a','#5a4a2a'][(o.x0*3+o.z0)&3]);const sw=(q.u1-q.u0)/2+.02;sb(q.u0-sw-.04,q.u0-.04,q.v0,q.v1,-.06,-.01,SH);sb(q.u1+.04,q.u1+sw+.04,q.v0,q.v1,-.06,-.01,SH);
    if(R()<.6){sb(q.u0-.04,q.u1+.04,q.v0-.32,q.v0-.1,-.3,-.06,cc('#6a4a2a'));for(let i=0;i<4;i++)blob(...P_(q.u0+.1+i*(q.u1-q.u0-.2)/3,q.v0-.04,-.18),.07,.06,.07,cc(['#e83a4a','#f0d040','#e8e8f0','#c060d0'][(i+o.x0)&3]),i,.2)}}}}
 drawRoof2(o,X0,X1,Z0,Z1,y0+h,st,T);if(o.cath)cathedral(o,X0,X1,Z0,Z1,y0,h,st,T)}
function cathedral(o,X0,X1,Z0,Z1,y0,h,st,T){const C=cc(o.wc||st.w),D=lit(C,.85),RC=cc(o.rc);
 /* buttresses between the tall windows on the long sides */for(let x=X0+2;x<X1-1;x+=2)for(const[z,sd]of[[Z0,-1],[Z1,1]]){const z0=sd<0?z-.75:z,z1=sd<0?z:z+.75;box(x-.22,y0-.3,Math.min(z0,z1),x+.22,y0+h*.55,Math.max(z0,z1),D);const z2=sd<0?z-.4:z,z3=sd<0?z:z+.4;box(x-.2,y0+h*.55,Math.min(z2,z3),x+.2,y0+h-.2,Math.max(z2,z3),D);Tn([x-.2,y0+h*.55,z+sd*.75],[x+.2,y0+h*.55,z+sd*.75],[x+.2,y0+h*.75,z+sd*.4],D,[0,1,sd])}
 /* triple lancet window on the entrance gable (replaces the rose window) */{const fx=X1+.04,cz=(Z0+Z1)/2,vb=y0+h+.4,GL=cc('#2a303a'),FR=lit(C,1.06),cols=['#34507a','#6e3030','#8a7034','#355a40'];
  for(const[dz,ht]of[[-1.5,3.0],[0,4.0],[1.5,3.0]]){const zc=cz+dz,w=.52;box(fx,vb-.12,zc-w-.12,fx+.08,vb+ht,zc+w+.12,FR);Tn([fx+.08,vb+ht,zc-w-.12],[fx+.08,vb+ht,zc+w+.12],[fx+.08,vb+ht+.75,zc],FR,[1,0,0]);
   box(fx+.08,vb,zc-w,fx+.1,vb+ht,zc+w,GL);Tn([fx+.1,vb+ht,zc-w],[fx+.1,vb+ht,zc+w],[fx+.1,vb+ht+.55,zc],GL,[1,0,0]);
   for(let r=0;r<4;r++){const v0=vb+.1+r*(ht-.2)/4,v1=v0+(ht-.2)/4-.05;box(fx+.1,v0,zc-w+.06,fx+.115,v1,zc+w-.06,cc(cols[(r+(dz>0?2:dz<0?1:0))%4]))}
   box(fx+.1,vb,zc-.02,fx+.125,vb+ht,zc+.02,cc('#1e1e22'))}
  box(fx,vb-.3,cz-2.3,fx+.16,vb-.12,cz+2.3,D);for(const dz of[-3.6,3.6])for(let k=0;k<2;k++){const zc=cz+dz+(dz<0?k*-1.1:k*1.1)*0,z2=zc+(dz<0?-k*1.1:k*1.1);box(fx,vb-.12,z2-.35,fx+.06,vb+1.6-k*.5,z2+.35,lit(D,.9));Tn([fx+.06,vb+1.6-k*.5,z2-.35],[fx+.06,vb+1.6-k*.5,z2+.35],[fx+.06,vb+2.0-k*.5,z2],lit(D,.9),[1,0,0])}}
 /* pinnacles on the buttresses */for(let x=X0+2;x<X1-1;x+=2)for(const[z,sd]of[[Z0,-1],[Z1,1]]){const zc=z+sd*.2;box(x-.13,y0+h-.2,zc-.13,x+.13,y0+h+.7,zc+.13,D);cone(x,y0+h+.7,zc,.2,.9,4,lit(D,.95),Math.PI/4)}
 /* crosses on the gable apexes */{const ry=y0+h+(Z1-Z0)*.5*.95;for(const gx of[X1+.05]){box(gx-.06,ry+.2,(Z0+Z1)/2-.06,gx+.06,ry+1.3,(Z0+Z1)/2+.06,cc('#8a7a4a'));box(gx-.06,ry+.8,(Z0+Z1)/2-.35,gx+.06,ry+.92,(Z0+Z1)/2+.35,cc('#8a7a4a'))}}
 /* great west tower with belfry and spire */const tx0=X0-.15,tx1=X0+6.15,tz0=(Z0+Z1)/2-3.15,tz1=(Z0+Z1)/2+3.15,TH_=h+9;box(tx0,y0-.4,tz0,tx1,y0+TH_,tz1,C);for(let v=1.5;v<TH_;v+=2)box(tx0-.05,y0+v,tz0-.05,tx1+.05,y0+v+.12,tz1+.05,D);
 for(const[a,b]of[[tz0-.06,1],[tz1+.06,-1]]){for(const xm of[tx0+1.2,tx1-1.2]){box(xm-.4,y0+TH_-3.2,Math.min(a,a+b*.02),xm+.4,y0+TH_-1,Math.max(a,a+b*.02),cc('#1e1a16'))}}for(const a of[tx0-.06,tx1+.06])for(const zm of[tz0+1.2,tz1-1.2])box(Math.min(a,a+.02),y0+TH_-3.2,zm-.4,Math.max(a,a+.02),y0+TH_-1,zm+.4,cc('#1e1a16'));
 for(let i=0;i<8;i++){const t=i/8;box(tx0+t*6.3-.02,y0+TH_,tz0-.08,tx0+t*6.3+.55,y0+TH_+.7,tz0+.3,C);box(tx0+t*6.3-.02,y0+TH_,tz1-.3,tx0+t*6.3+.55,y0+TH_+.7,tz1+.08,C);box(tx0-.08,y0+TH_,tz0+t*6.3-.02,tx0+.3,y0+TH_+.7,tz0+t*6.3+.55,C);box(tx1-.3,y0+TH_,tz0+t*6.3-.02,tx1+.08,y0+TH_+.7,tz0+t*6.3+.55,C)}
 for(const[cx,cz]of[[tx0,tz0],[tx1,tz0],[tx0,tz1],[tx1,tz1]]){const sx_=cx<(tx0+tx1)/2?-1:1,sz_=cz<(tz0+tz1)/2?-1:1;box(Math.min(cx,cx+sx_*.45),y0-.4,Math.min(cz,cz+sz_*.45),Math.max(cx,cx+sx_*.45),y0+TH_*.7,Math.max(cz,cz+sz_*.45),D);
  const px=cx-sx_*.05,pz=cz-sz_*.05;box(px-.2,y0+TH_+.7,pz-.2,px+.2,y0+TH_+1.6,pz+.2,C);cone(px,y0+TH_+1.6,pz,.28,1.5,4,D,Math.PI/4)}
 cone((tx0+tx1)/2,y0+TH_,(tz0+tz1)/2,3.6,7.5,4,RC,Math.PI/4);const sx=(tx0+tx1)/2,sz=(tz0+tz1)/2,sy=y0+TH_+7.5;box(sx-.06,sy,sz-.06,sx+.06,sy+1.2,sz+.06,cc('#9a844a'));box(sx-.4,sy+.75,sz-.06,sx+.4,sy+.87,sz+.06,cc('#9a844a'))}
function drawRoof2(o,X0,X1,Z0,Z1,yT,st,T){const RC=cc(o.rc||st.rc),thatch=o.roof==='thatch',hip=o.roof==='hip';const ov=thatch?.5:.38,og=thatch?.45:.32,th=thatch?.34:.13,slope=thatch?1.05:.95;
 const alongX=(X1-X0)>=(Z1-Z0),hw=(alongX?Z1-Z0:X1-X0)/2,mid=alongX?(Z0+Z1)/2:(X0+X1)/2,A0=(alongX?X0:Z0)-(hip?ov:og),A1=(alongX?X1:Z1)+(hip?ov:og),E=hw+ov;
 const yU=w=>yT+(hw-Math.abs(w))*slope;const Pt=(a,w,y)=>alongX?[a,y,mid+w]:[mid+w,y,a];const UPv=[0,1,0],DNv=[0,-1,0];const U2=lit(RC,thatch?.55:.42),EDGE=thatch?lit(RC,.72):cc('#3a2618');
 const wv=sd=>alongX?[0,0,sd]:[sd,0,0],av=sd=>alongX?[sd,0,0]:[0,0,sd];
 if(!hip){const rows=Math.max(4,Math.round(E*2.2));
  for(const sd of[1,-1]){for(let r=0;r<rows;r++){const w0=sd*E*(1-r/rows),w1=sd*E*(1-(r+1)/rows);const c=thatch?lit(RC,r%2?1:.92):r%2?RC:lit(RC,.88);Qn(Pt(A0,w0,yU(w0)+th),Pt(A1,w0,yU(w0)+th),Pt(A1,w1,yU(w1)+th),Pt(A0,w1,yU(w1)+th),c,UPv)}
   Qn(Pt(A0,sd*E,yU(E)),Pt(A1,sd*E,yU(E)),Pt(A1,0,yU(0)),Pt(A0,0,yU(0)),U2,DNv);Qn(Pt(A0,sd*E,yU(E)),Pt(A1,sd*E,yU(E)),Pt(A1,sd*E,yU(E)+th),Pt(A0,sd*E,yU(E)+th),EDGE,wv(sd));
   for(const[a,ad]of[[A0,-1],[A1,1]])Qn(Pt(a,sd*E,yU(E)),Pt(a,0,yU(0)),Pt(a,0,yU(0)+th),Pt(a,sd*E,yU(E)+th),EDGE,av(ad))}
  /* gable walls: plaster/stone triangles with thickness, plus framing */
  const GW=cc(o.style==='tudor'||o.style==='timber'?st.w:o.wc||st.w),GI=cc(st.in);for(const[a,ad]of[[alongX?X0:Z0,-1],[alongX?X1:Z1,1]]){const ai=a-ad*T;Tn(Pt(a,-hw,yT),Pt(a,hw,yT),Pt(a,0,yU(0)),GW,av(ad));Tn(Pt(ai,-hw,yT),Pt(ai,hw,yT),Pt(ai,0,yU(0)),GI,av(-ad));
   if(o.style==='tudor'||o.style==='timber'||o.style==='plaster'){const TRc=cc(st.tr),ao=a+ad*.05;const bx=(w0,w1,y0_,y1_)=>{const p=Pt(ao,w0,y0_),q=Pt(a-ad*.04,w1,y1_);box(Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.min(p[2],q[2]),Math.max(p[0],q[0]),Math.max(p[1],q[1]),Math.max(p[2],q[2]),TRc)};bx(-.08,.08,yT,yU(0)-.05);const cy_=yT+hw*slope*.45;bx(-(hw-(cy_-yT)/slope)+.05,hw-(cy_-yT)/slope-.05,cy_,cy_+.14);bx(-hw,hw,yT-.02,yT+.14)}
   if(o.style==='log'){const LC=cc(st.w);for(let y=yT+.05;y<yU(0)-.2;y+=.3){const w=hw-(y+.28-yT)/slope;if(w<.15)break;const p=Pt(a+ad*.06,-w,y),q=Pt(a-ad*.02,w,y+.26);box(Math.min(p[0],q[0]),y,Math.min(p[2],q[2]),Math.max(p[0],q[0]),y+.26,Math.max(p[2],q[2]),lit(LC,((y*10|0)%2)?1:.88))}}
   if(o.style==='stone'||o.style==='brick'){const vc=a+ad*.04,p=Pt(vc,-.18,yU(0)-1.2),q=Pt(a-ad*.02,.18,yU(0)-.75);box(Math.min(p[0],q[0]),p[1],Math.min(p[2],q[2]),Math.max(p[0],q[0]),q[1],Math.max(p[2],q[2]),cc('#2a2620'))}}}
 else{/* hip roof */const ex0=X0-ov,ex1=X1+ov,ez0=Z0-ov,ez1=Z1+ov,yE=yT-ov*slope,yR=yT+hw*slope;const r0=alongX?[X0+hw,yR,mid]:[mid,yR,Z0+hw],r1=alongX?[X1-hw,yR,mid]:[mid,yR,Z1-hw];
  const c00=[ex0,yE,ez0],c10=[ex1,yE,ez0],c11=[ex1,yE,ez1],c01=[ex0,yE,ez1];const up=(p,k)=>[p[0],p[1]+k,p[2]];
  const faces=alongX?[[c00,c10,r1,r0,[0,0,-1]],[c11,c01,r0,r1,[0,0,1]],[c01,c00,r0,null,[-1,0,0]],[c10,c11,r1,null,[1,0,0]]]:[[c00,c01,r0,r1,[-1,0,0]],[c11,c10,r1,r0,[1,0,0]],[c10,c00,r0,null,[0,0,-1]],[c01,c11,r1,null,[0,0,1]]];
  for(const[a,b,c,d,n]of faces){const nu=[n[0],1,n[2]];if(d){Qn(up(a,th),up(b,th),up(c,th),up(d,th),RC,nu);Qn(a,b,c,d,U2,[-n[0],-1,-n[2]])}else{Tn(up(a,th),up(b,th),up(c,th),lit(RC,.94),nu);Tn(a,b,c,U2,[-n[0],-1,-n[2]])}Qn(a,b,up(b,th),up(a,th),EDGE,n)}
  /* shingle course lines */for(let k=1;k<5;k++){const f=k/5,y=lerp(yE,yR,f)+th+.012;const ix0=lerp(ex0,alongX?X0+hw:mid,f),ix1=lerp(ex1,alongX?X1-hw:mid,f),iz0=lerp(ez0,alongX?mid:Z0+hw,f),iz1=lerp(ez1,alongX?mid:Z1-hw,f);const LC=lit(RC,.8);box(ix0,y-.02,iz0-.02,ix1,y+.01,iz0+.02,LC);box(ix0,y-.02,iz1-.02,ix1,y+.01,iz1+.02,LC);box(ix0-.02,y-.02,iz0,ix0+.02,y+.01,iz1,LC);box(ix1-.02,y-.02,iz0,ix1+.02,y+.01,iz1,LC)}}
 /* ridge cap */{const ra0=hip?(alongX?X0+hw:Z0+hw):A0,ra1=hip?(alongX?X1-hw:Z1-hw):A1,yr=yU(0)+th;const p=Pt(ra0-.05,-.14,yr-.06),q=Pt(ra1+.05,.14,yr+(thatch?.16:.1));box(Math.min(p[0],q[0]),p[1],Math.min(p[2],q[2]),Math.max(p[0],q[0]),q[1],Math.max(p[2],q[2]),thatch?lit(RC,.8):cc('#4a3a30'))}
 /* chimneys */const ch=o.chim??1;for(let i=0;i<ch;i++){const fa=i?.22:.78,a=lerp(alongX?X0:Z0,alongX?X1:Z1,fa),w=hw*.35,base=Pt(a,w,yT-.3),top=yU(w)+th+(thatch?1.1:.85);const CC=cc(o.style==='brick'?'#8a3a2a':'#8a847a');const cx=base[0],cz=base[2];box(cx-.3,yT-.3,cz-.3,cx+.3,top,cz+.3,CC);box(cx-.36,top-.14,cz-.36,cx+.36,top,cz+.36,lit(CC,.8));box(cx-.12,top,cz-.12,cx+.12,top+.22,cz+.12,cc('#5a3a2a'))}
 /* chapel belfry + spire */if(o.spire){const a=lerp(alongX?X0:Z0,alongX?X1:Z1,.8),b=Pt(a,0,yU(0)+th-.1),S_=cc('#b8b0a0');box(b[0]-.55,b[1],b[2]-.55,b[0]+.55,b[1]+1.3,b[2]+.55,S_);box(b[0]-.6,b[1]+1.25,b[2]-.6,b[0]+.6,b[1]+1.4,b[2]+.6,lit(S_,.85));box(b[0]-.56,b[1]+.45,b[2]-.2,b[0]+.56,b[1]+1.05,b[2]+.2,cc('#2a2622'));box(b[0]-.2,b[1]+.45,b[2]-.56,b[0]+.2,b[1]+1.05,b[2]+.56,cc('#2a2622'));
  cone(b[0],b[1]+1.4,b[2],.82,2.6,4,RC,Math.PI/4);box(b[0]-.035,b[1]+3.95,b[2]-.035,b[0]+.035,b[1]+4.7,b[2]+.035,cc('#e0c040'));box(b[0]-.2,b[1]+4.4,b[2]-.035,b[0]+.2,b[1]+4.47,b[2]+.035,cc('#e0c040'))}}
function drawObj(o){const rng=mkRng(Math.round(o.x*131+o.z*977));X.reset();X.t(o.x,o.y,o.z);if(o.t==='cairn'){const C=cc('#7e786e');box(-.42,-.1,-.36,.38,.32,.4,lit(C,.92));box(-.3,.32,-.26,.28,.6,.3,C);box(-.2,.6,-.18,.17,.84,.2,lit(C,1.06));box(-.11,.84,-.1,.1,1.02,.11,lit(C,.95));if(o.pole){box(-.04,.9,-.04,.04,2.4,.04,cc('#5a3a22'));box(-.05,2.1,-.05,.05,2.4,.05,cc('#a83a2a'))}return}
 if(o.t==='trap'){const W=cc('#6a4a2a');box(-.35,0,-.02,.35,.05,.02,W);box(-.02,0,-.35,.02,.05,.35,W);box(-.03,0,-.03,.03,.45,.03,W);if(o.caught)box(-.2,.02,-.12,.2,.2,.14,cc(o.caught));return}
 if(o.fall!=null){X.r(1,o.dir);X.r(0,o.fall*1.5)}if(!{wall:1,tower:1,gate:1,pew:1,fountain:1,house:1,fence:1,booth:1,range:1,altar:1,stall:1,well:1,anvil:1,sign:1,roof:1,lantern:1}[o.t])X.r(1,rng()*TAU);const C2=h=>cc(h);
 if(o.t==='tree'){const k=o.k,c=TC_[k],s=o.sc||1;X.s(s,s,s);const tr=C2(c[0]);
  if(k==='tree'){/* broadleaf: curving trunk forking into two or three boughs, each carrying a clump of leaves */const T=trunk(2.1,.2,.12,tr,rng,5,.14,3);const top=T[T.length-1];const nb=2+(rng()<.5?1:0);
   for(let b=0;b<nb;b++){const a=b/nb*TAU+rng()*.8,Q=limbPts(top,1+rng()*.4,a,.55+rng()*.25,-.35,3,rng);tube(Q,taper(Q.length,.1,.04),tr,5,rng);const e=Q[Q.length-1];blob(e[0],e[1]+.15,e[2],.85+rng()*.3,.85+rng()*.25,.85+rng()*.3,C2(c[1+b%3]),rng()*1e4,.3)}
   blob(top[0],top[1]+.75,top[2],1.2,1.1,1.2,C2(c[1]),rng()*1e4,.3);blob(top[0]+(rng()-.5)*.8,top[1]+1.5,top[2]+(rng()-.5)*.8,.8,.75,.8,C2(c[3]),rng()*1e4,.3)}
  else if(k==='oak'){/* broad, gnarled: thick rooty trunk, heavy crooked limbs spreading wide, a lumpy wide crown */const T=trunk(1.9,.36,.24,tr,rng,5,.1,5,7);const top=T[T.length-1];
   for(let b=0;b<4;b++){const a=b/4*TAU+rng()*.7,Q=limbPts([top[0],top[1]-.35-rng()*.3,top[2]],1.5+rng()*.5,a,.95+rng()*.3,-.55,4,rng,.22);tube(Q,taper(Q.length,.16,.05),tr,5,rng);const e=Q[Q.length-1];
    blob(e[0],e[1]+.2,e[2],1.15+rng()*.3,.95+rng()*.2,1.15+rng()*.3,C2(c[1+b%3]),rng()*1e4,.32);if(rng()<.6)blob(e[0]*.6+top[0]*.4,e[1]+.75,e[2]*.6+top[2]*.4,.8,.55,.8,C2(c[1+(b+1)%3]),rng()*1e4,.32)}
   blob(top[0],top[1]+.95,top[2],1.55,1.1,1.55,C2(c[2]),rng()*1e4,.3);blob(top[0]+(rng()-.5)*.6,top[1]+1.75,top[2]+(rng()-.5)*.6,1.05,.8,1.05,C2(c[3]),rng()*1e4,.3)}
  else if(k==='willow'){/* leaning trunk, arching crown, curtains of drooping fronds */const T=trunk(2.4,.25,.15,tr,rng,5,.22,3);const top=T[T.length-1];blob(top[0],top[1]+.45,top[2],1.7,.85,1.7,C2(c[1]),rng()*1e4,.28);blob(top[0]+.2,top[1]+.9,top[2],1.1,.55,1.1,C2(c[3]),rng()*1e4,.28);
   for(let i=0;i<20;i++){const a=i/20*TAU+rng()*.25,r=1.2+rng()*.45,l=1.3+rng()*1.4;const p0=[top[0]+Math.cos(a)*r,top[1]+.35,top[2]+Math.sin(a)*r];const Q=[p0,[p0[0]+Math.cos(a)*.25,p0[1]-l*.45,p0[2]+Math.sin(a)*.25],[p0[0]+Math.cos(a)*.3,p0[1]-l,p0[2]+Math.sin(a)*.3]];tube(Q,[.07,.05,.02],C2(c[1+i%3]),3,rng,.1,false)}}
  else if(k==='maple'){/* upright trunk, rising boughs, a rounded crown in a few warm clumps */const T=trunk(2.5,.22,.13,tr,rng,5,.1,3);const top=T[T.length-1];for(let b=0;b<3;b++){const a=b/3*TAU+rng()*.6,Q=limbPts([top[0],top[1]-.4,top[2]],1.1+rng()*.3,a,.5,-.3,3,rng);tube(Q,taper(Q.length,.09,.04),tr,5,rng);const e=Q[Q.length-1];blob(e[0],e[1]+.35,e[2],.95,.85,.95,C2(c[1+b%3]),rng()*1e4,.3)}
   blob(top[0],top[1]+.75,top[2],1.3,1.1,1.3,C2(c[1]),rng()*1e4,.3);blob(top[0],top[1]+1.45,top[2],.8,.6,.8,C2(c[2]),rng()*1e4,.3)}
  else if(k==='yew'){/* dark, dense, many-tiered; short stout trunk */const T=trunk(1.4,.27,.2,tr,rng,3,.06,4,6);const tp=T[T.length-1];const L=[[.9,1.95,2.1],[1.95,1.6,1.9],[2.9,1.25,1.7],[3.8,.85,1.45],[4.6,.5,1.1]];L.forEach(([y,r,h],i)=>tier(tp[0]*(y/4.6),y,tp[2]*(y/4.6),r*(.92+rng()*.16),h,8,C2(c[1+i%3]),rng,o.snow&&i===L.length-1))}
  else if(k==='magic'){cyl(0,0,0,.18,.12,1.6,6,tr,.12);cyl(.19,1.55,0,.12,.09,1.6,6,tr,-.15);blob(0,3.4,0,1.2,1,1.2,C2(c[1]),rng()*1e4);blob(.6,3.8,.3,.7,.6,.7,C2(c[2]),rng()*1e4);blob(-.5,3.6,-.3,.7,.6,.7,C2(c[3]),rng()*1e4);for(let i=0;i<7;i++){const a=rng()*TAU,r=.9+rng()*.5;blob(Math.cos(a)*r,3+rng()*1.3,Math.sin(a)*r,.09,.16,.09,[.8,1,1],rng()*1e4,.2,1)}}
  else if(k==='jungle'){/* rainforest giant: wedge buttresses, a tall sinuous trunk, a few big limbs breaking out high up into broad flat-topped
     leaf masses at different heights; ferny epiphytes on the trunk and lianas hanging in loops */const big=rng()<.65,H=big?6.4+rng()*1.6:4.2+rng()*1.2;const trD=lit(tr,.82),trL=lit(tr,1.1);
   if(big){/* buttress roots: ridges that run down from the trunk and splay out, sinking into the soil */const nr=4+Math.floor(rng()*2),r0=rng()*TAU;for(let i=0;i<nr;i++){const a=r0+i/nr*TAU+(rng()-.5)*.4,ca=Math.cos(a),sa=Math.sin(a),top=1.3+rng()*.7,out=.95+rng()*.45;
     const Q=[[ca*.2,top,sa*.2],[ca*.42,top*.55,sa*.42],[ca*(out*.7),top*.18,sa*(out*.7)],[ca*out,-.05,sa*out],[ca*(out+.25),-.35,sa*(out+.25)]];tube(Q,[.13,.17,.15,.1,.05],i%2?tr:trD,5,rng,.12,false)}}
   const T=trunk(H,big?.34:.24,big?.17:.12,tr,rng,7,.16,0,7);const top=T[T.length-1];const ends=[];
   const nb=big?4+Math.floor(rng()*2):3;for(let b=0;b<nb;b++){const a=b/nb*TAU+rng()*.8,q=T[Math.max(4,T.length-1-Math.floor(rng()*2))],Q=limbPts([q[0],q[1]-rng()*.3,q[2]],(big?1.7:1.2)+rng()*.7,a,.85+rng()*.35,-.45,4,rng,.2);tube(Q,taper(Q.length,big?.15:.11,.05),tr,5,rng);ends.push(Q[Q.length-1])}
   for(const[e,i]of ends.map((e,i)=>[e,i])){/* a broad, flat-topped leaf mass with a darker underside */const r=(big?1.5:1.15)+rng()*.5;blob(e[0],e[1]+.1,e[2],r,.42+rng()*.15,r*.9,C2(c[1+i%3]),rng()*1e4,.3);blob(e[0]+(rng()-.5)*.6,e[1]+.42,e[2]+(rng()-.5)*.6,r*.68,.3,r*.62,C2(c[1+(i+1)%3]),rng()*1e4,.3);blob(e[0],e[1]-.18,e[2],r*.82,.16,r*.75,lit(C2(c[3]),.7),rng()*1e4,.25)}
   blob(top[0],top[1]+.55,top[2],big?1.6:1.2,.55,big?1.6:1.2,C2(c[2]),rng()*1e4,.3);
   /* ferns and bromeliads clinging to the trunk */for(let i=0;i<(big?4:2);i++){const q=T[2+Math.floor(rng()*(T.length-4))],a=rng()*TAU;blob(q[0]+Math.cos(a)*.3,q[1],q[2]+Math.sin(a)*.3,.32,.2,.32,C2(i%2?'#4a8a2a':'#5a9a3a'),rng()*1e4,.35)}
   /* lianas: hanging in loops from the limbs, some reaching the ground */for(let i=0;i<(big?5:3);i++){const e=ends[i%ends.length],a=rng()*TAU,r=rng()*.8,p0=[e[0]+Math.cos(a)*r,e[1]-.1,e[2]+Math.sin(a)*r],down=rng()<.5,l=down?p0[1]+.1:1.2+rng()*2.2;
     const Q=[];for(let j=0;j<=5;j++){const f=j/5;Q.push([p0[0]+Math.sin(f*2.4+i)*.18,p0[1]-l*f,p0[2]+Math.cos(f*2+i)*.18])}tube(Q,taper(Q.length,.035,.025),C2('#4a5a2a'),3,rng,.1,false)}}
  else if(k==='palm'){/* coconut palm: a ringed trunk curving up out of a slight lean, a crown of arching feathery fronds, a clutch of coconuts */const lean=.25+rng()*.3,yw=rng()*TAU,h=4.6+rng()*1.4,N=8,P=[];
   for(let i=0;i<=N;i++){const f=i/N,off=Math.sin(f*Math.PI*.5)*lean*h*.55;P.push([Math.cos(yw)*off,f*h,Math.sin(yw)*off])}P.unshift([0,-.25,0]);
   for(let i=0;i+1<P.length;i++){const r0=.2-i*.009,r1=.2-(i+1)*.009;tube([P[i],P[i+1]],[r0*(i===0?1.3:1),r1],lit(tr,i%2?1.06:.86),6,rng,.06,false)}
   const t=P[P.length-1];X.push();X.t(t[0],t[1],t[2]);blob(0,-.05,0,.3,.28,.3,C2('#6a6a2a'),rng()*1e4,.25);
   for(let i=0;i<4;i++){const a=i/4*TAU+rng();blob(Math.cos(a)*.22,-.32,Math.sin(a)*.22,.14,.15,.14,C2(i%2?'#6a5a2a':'#7a6a30'),rng()*1e4,.2)}
   const nf=11+Math.floor(rng()*3);for(let i=0;i<nf;i++){const a=i/nf*TAU+rng()*.3,up=i%3===0,len=2.1+rng()*.6;const S=limbPts([0,0,0],len,a,up?.75:1.15+rng()*.2,up?1.0:1.35,5,rng,.08);const col_=C2(c[1+i%3]),col2=lit(col_,.85);
    for(let j=0;j+1<S.length;j++){const p0=S[j],p1=S[j+1],dx=p1[0]-p0[0],dz=p1[2]-p0[2],L=Math.hypot(dx,dz)||1,sx=-dz/L,sz=dx/L,w=(.55-.07*j)*(j===0?.6:1),dr=.22+.04*j;
     for(const sd of[-1,1]){const tip=[p0[0]+sx*w*sd+dx*.4,p0[1]-dr,p0[2]+sz*w*sd+dz*.4];tri(p0,p1,tip,sd>0?col_:col2);tri(p1,p0,tip,sd>0?col2:col_)}}}
   X.pop()}
  else if(k==='acacia'){if(h3(Math.floor(o.x),515,Math.floor(o.z))<.14){/* baobab: a huge bottle trunk with stubby crooked branches and sparse tufts */const T=[[0,-.25,0],[0,.6,0],[0,1.6,0],[.05,2.5,0],[.08,3.1,.02]];tube(T,[.95,1.0,.92,.62,.38],lit(tr,1.25),9,rng,.1,true);
     for(let b=0;b<6;b++){const a=b/6*TAU+rng()*.5,Q=limbPts([.05,3,0],.9+rng()*.6,a,.7+rng()*.5,-.3,3,rng,.35);tube(Q,taper(Q.length,.16,.05),lit(tr,1.2),5,rng);const e=Q[Q.length-1];if(rng()<.75)blob(e[0],e[1]+.15,e[2],.5,.3,.5,C2(c[1+b%3]),rng()*1e4,.35)}}
   else{/* umbrella thorn: a short trunk forking low into a few long limbs that reach out almost sideways, and a flat, layered parasol of foliage */const T=trunk(1.1+rng()*.4,.17,.12,tr,rng,3,.2,0,6);const top=T[T.length-1],nb=3+Math.floor(rng()*2),ends=[];
    for(let b=0;b<nb;b++){const a=b/nb*TAU+rng()*.6,Q=limbPts(top,1.8+rng()*.8,a,.55+rng()*.25,.55,4,rng,.18);tube(Q,taper(Q.length,.11,.04),tr,5,rng);ends.push(Q[Q.length-1]);
     /* a side twig or two */const m=Q[2];const Q2=limbPts(m,.8+rng()*.4,a+(rng()<.5?.9:-.9),1.0,.3,2,rng,.2);tube(Q2,taper(Q2.length,.05,.02),tr,4,rng);ends.push(Q2[Q2.length-1])}
    const cy=Math.max(...ends.map(e=>e[1]))+.12;for(let i=0;i<ends.length;i++){const e=ends[i],r=.95+rng()*.45;blob(e[0],cy-rng()*.15,e[2],r,.2,r*.9,C2(c[1+i%3]),rng()*1e4,.3);blob(e[0],cy-.22,e[2],r*.85,.08,r*.8,lit(C2(c[3]),.68),rng()*1e4,.25)}
    blob(top[0]*.5,cy+.08,top[2]*.5,1.3,.18,1.25,C2(c[2]),rng()*1e4,.3)}}
  else if(k==='pine'){/* tall northern spruce: a slightly crooked trunk with ragged, drooping tiers that thin out towards the top. With a lookout built in it, the crown above the deck is cut away so you can see out */const PL=o.plat?5.15:99;const T=trunk(o.plat?PL+.35:6.5,.25,.08,tr,rng,7,.05,4,6);
   const L=[[1.3,1.75,1.5],[2.15,1.55,1.45],[2.95,1.35,1.35],[3.7,1.12,1.25],[4.4,.92,1.15],[5.05,.7,1.05],[5.65,.48,.95],[6.15,.28,.8]].filter(([y,r,h])=>y+h<=PL-.05);
   L.forEach(([y,r,h],i)=>{const f=y/6.5,q=T[Math.min(T.length-1,Math.round(f*(T.length-2))+1)];tier(q[0],y+(rng()-.5)*.12,q[2],r*(.9+rng()*.2),h,8,C2(c[1+i%3]),rng,o.snow&&i===L.length-1)})}
  else if(k==='dead'){/* bare, twisted snag */const T=trunk(2.6,.2,.07,tr,rng,5,.25,3,5);for(let i=0;i<4;i++){const q=T[2+Math.min(3,i)];const Q=limbPts(q,.9+rng()*.5,i*1.7+rng(),.9+rng()*.4,-.25+rng()*.4,3,rng,.3);tube(Q,taper(Q.length,.07,.02),tr,4,rng)}}

  return}
 if(o.t==='fern'){for(let i=0;i<7;i++){X.push();X.r(1,i/7*TAU+o.v);X.r(0,-.75-(i%2)*.2);box(-.07,0,0,.07,.02,.9+(i%3)*.2,cc(['#2e6a22','#3a7a2a','#28581e'][i%3]));X.pop()}return}
 if(o.t==='stump'){const c=TC_[o.k]||TC_.tree;cyl(0,0,0,.3,.27,.42,7,cc(c[0]));cyl(0,.42,0,.24,.0,.01,7,cc('#c8a070'));for(let i=0;i<3;i++)blob((rng()-.5)*.8,.05,(rng()-.5)*.8,.12,.05,.12,cc('#4a3a2a'),rng()*1e4);return}
 if(o.t==='rock'){const R=ROCKS[o.k],base=o.k==='rune'||o.k==='adamant'||o.k==='mithril'?[.36,.35,.38]:[.47,.45,.42];blob(0,.38,0,.55,.42,.5,base,rng()*1e4,.35);blob(.3,.22,.25,.3,.22,.3,base.map(v=>v*.9),rng()*1e4,.3);blob(-.28,.2,-.2,.28,.2,.26,base.map(v=>v*1.05),rng()*1e4,.3);
  if(!o.dep){const oc=cc(R.c),glow=o.k==='rune'||o.k==='gold'||o.k==='mithril'||o.k==='adamant';for(let i=0;i<6;i++){const a=rng()*TAU,r=.32+rng()*.12,y=.3+rng()*.4;X.push();X.t(Math.cos(a)*r,y,Math.sin(a)*r);X.r(2,-Math.cos(a)*.9);X.r(0,Math.sin(a)*.9);if(o.k==='coal')blob(0,0,0,.12,.1,.12,[.08,.08,.09],rng()*1e4,.4);else cone(0,-.06,0,.06+rng()*.04,.18+rng()*.14,5,oc,rng(),.1);X.pop()}if(glow)for(let i=0;i<3;i++){const a=rng()*TAU;blob(Math.cos(a)*.35,.55+rng()*.2,Math.sin(a)*.35,.04,.04,.04,oc.map(v=>Math.min(1,v*1.4)),rng()*1e4,.1,1)}}return}
 if(o.t==='sign'){if(o.inv&&!o.hang)return;X.reset();X.t(o.x,o.y,o.z);const W=cc('#7a5634'),D=cc('#4a3020'),B=cc('#a07a4a');
  if(o.hang){const ex=-(o.nx||0)*.78,ez=-(o.nz||0)*.78;box(Math.min(ex,0)-.04,.6,Math.min(ez,0)-.04,Math.max(ex,0)+.04,.68,Math.max(ez,0)+.04,D);X.r(1,o.nz?Math.PI/2:0);
   box(-.36,-.36,-.05,.36,.32,.05,B);box(-.4,.3,-.07,.4,.36,.07,D);box(-.4,-.4,-.07,.4,-.34,.07,D);box(-.3,.36,-.01,-.27,.62,.01,cc('#333333'));box(.27,.36,-.01,.3,.62,.01,cc('#333333'));
   for(const sd of[1,-1]){X.push();X.t(0,-.02,.07*sd);X.s(.8,.8,sd);emblem(o.icon);X.pop()}return}
  X.r(1,Math.atan2(o.nx||0,o.nz||1));cyl(0,0,0,.08,.07,1.75,6,D);cone(0,1.75,0,.1,.12,6,D);
  X.push();X.t(0,1.3,0);X.r(1,.12);box(-.55,-.2,-.05,.45,.2,.05,B);tri([.45,-.2,.05],[.72,0,.05],[.45,.2,.05],B);tri([.45,-.2,-.05],[.45,.2,-.05],[.72,0,-.05],B);box(-.58,-.24,-.065,.5,-.19,.065,D);box(-.58,.19,-.065,.5,.24,.065,D);
  for(const sd of[1,-1]){X.push();X.t(-.08,0,.06*sd);X.s(.62,.62,sd);emblem(o.icon);X.pop()}X.pop();return}
 if(o.t==='house'){drawHouse(o);return}
 if(o.t==='lookplat'){/* a proper lookout: plank deck on joists, braces to the trunk, posts and two rails all round */const pn=TRI_NOISE;TRI_NOISE=0;const Wd=cc('#8a6440'),Wl=cc('#9e7650'),Dk=cc('#5a3c24'),Bm=cc('#4a3020');const T=o.py-o.y+1,E=1.48;
  /* deck boards with thin gaps */for(let i=0;i<10;i++){const z0=-E+i*.296;box(-E,T-.1,z0+.01,E,T,z0+.285,i%2?Wd:Wl)}
  /* rim beams and joists */box(-E-.05,T-.26,-E-.05,E+.05,T-.1,-E+.07,Bm);box(-E-.05,T-.26,E-.07,E+.05,T-.1,E+.05,Bm);box(-E-.05,T-.26,-E,-E+.07,T-.1,E,Bm);box(E-.07,T-.26,-E,E+.05,T-.1,E,Bm);for(const x of[-.75,0,.75])box(x-.05,T-.24,-E,x+.05,T-.1,E,Dk);
  /* diagonal braces down to the trunk */const tr=.45;for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const L=E-.15,steps=8;for(let k=0;k<steps;k++){const t0=k/steps,t1=(k+1)/steps,r0=tr+(L-tr)*t0,r1=tr+(L-tr)*t1,y0=T-2.2+(2.0)*t0,y1=T-2.2+2.0*t1;const x0=dx*r0,z0=dz*r0,x1=dx*r1,z1=dz*r1;box(Math.min(x0,x1)-.06,Math.min(y0,y1),Math.min(z0,z1)-.06,Math.max(x0,x1)+.06,Math.max(y0,y1)+.04,Math.max(z0,z1)+.06,Dk)}}
  /* posts and rails */for(const x of[-E+.06,0,E-.06])for(const z of[-E+.06,0,E-.06]){if(x===0&&z===0)continue;box(x-.06,T,z-.06,x+.06,T+1.1,z+.06,Bm)}
  for(const y of[T+.55,T+1.04]){const h=y===T+1.04?.07:.04;box(-E,y,-E,E,y+h,-E+.08,Wd);box(-E,y,E-.08,E,y+h,E,Wd);box(-E,y,-E,-E+.08,y+h,E,Wd);box(E-.08,y,-E,E,y+h,E,Wd)}
  TRI_NOISE=pn;return}
 /* ---- lookout furniture and the fallen climber ---- */
 if(o.t==='bed'||o.t==='table'||o.t==='stool'||o.t==='stove'||o.t==='shelf'||o.t==='rug'||o.t==='skeleton'||o.t==='finder'){const pn=TRI_NOISE;TRI_NOISE=0;X.r(1,o.r||0);const Wd=cc('#6a4a2c'),Wl=cc('#8a6440'),Wk=cc('#3e2a18');
  if(o.t==='bed'){for(const[x,z]of[[-.42,-.92],[.42,-.92],[-.42,.92],[.42,.92]])box(x-.05,0,z-.05,x+.05,.42,z+.05,Wk);box(-.46,.26,-.96,.46,.36,.96,Wd);box(-.42,.36,-.9,.42,.5,.9,cc('#d8cfb8'));box(-.44,.48,-.3,.44,.56,.92,cc(o.c||'#7a3a2a'));box(-.34,.5,-.88,.34,.62,-.56,cc('#ece4d0'));box(-.46,.36,-.98,.46,.82,-.9,Wd)}
  else if(o.t==='table'){for(const[x,z]of[[-.36,-.36],[.36,-.36],[-.36,.36],[.36,.36]])box(x-.04,0,z-.04,x+.04,.72,z+.04,Wk);box(-.44,.72,-.44,.44,.8,.44,Wl);box(-.08,.8,-.1,.08,.95,.06,cc('#c8c0b0'));box(.12,.8,.1,.3,.83,.3,cc('#d8d0b8'))}
  else if(o.t==='stool'){for(const[x,z]of[[-.15,-.15],[.15,-.15],[-.15,.15],[.15,.15]])box(x-.03,0,z-.03,x+.03,.45,z+.03,Wk);box(-.2,.45,-.2,.2,.51,.2,Wl)}
  else if(o.t==='stove'){const I=cc('#2a2826');box(-.36,0,-.32,.36,.7,.32,I);box(-.38,.7,-.34,.38,.76,.34,lit(I,1.2));box(-.2,.12,.32,.2,.42,.34,[1,.55,.22],1);cyl(0,.76,-.1,.08,.08,2.2,6,I)}
  else if(o.t==='shelf'){box(-.5,0,-.14,.5,1.6,-.1,Wd);for(const y of[.5,1,1.5])box(-.5,y,-.14,.5,y+.04,.14,Wl);box(-.4,1.04,-.08,-.2,1.3,.08,cc('#5a3a2a'));box(-.15,1.04,-.06,.02,1.24,.08,cc('#3a4a5a'));box(.1,.54,-.1,.42,.7,.1,cc('#8a7a5a'));box(.2,1.54,-.06,.3,1.74,.06,cc('#c0a060'))}
  else if(o.t==='finder'){/* fire-finder: a round map on a pedestal with a brass sighting ring */cyl(0,0,0,.09,.07,.95,6,Wk);box(-.32,0,-.32,.32,.06,.32,Wk);cyl(0,.95,0,.46,.46,.05,14,Wl);cyl(0,1,0,.42,.42,.01,14,cc('#d8ccaa'));cyl(0,1.01,0,.43,.4,.035,14,cc('#b8943a'));box(-.02,1.01,-.4,.02,1.18,-.36,cc('#b8943a'));box(-.02,1.01,.36,.02,1.18,.4,cc('#b8943a'));box(-.01,1.12,-.38,.01,1.14,.38,cc('#2a2a2a'))}
  else if(o.t==='rug'){box(-1,.005,-1.3,1,.03,1.3,cc('#6a3a2a'));box(-.8,.03,-1.1,.8,.035,1.1,cc('#8a5a3a'))}
  else{/* skeleton, sprawled face up among the rocks, with a broken pack and pole */const bar=(p0,p1,r,_r,c)=>{const dx=p1[0]-p0[0],dz=p1[2]-p0[2],L=Math.hypot(dx,dz)||1;X.push();X.t(p0[0],p0[1],p0[2]);X.r(1,Math.atan2(dx,dz));box(-r,-r,0,r,r,L,c);X.pop()};const Bn=cc('#d8d2c0'),Bd=lit(Bn,.8);box(-.13,.02,-.95,.13,.24,-.68,Bn);box(-.07,.02,-.7,.07,.1,.1,Bd);for(let i=0;i<5;i++){const z=-.58+i*.12;box(-.22,.03,z,.22,.08,z+.04,Bn)}box(-.2,.03,.08,.2,.14,.28,Bn);
   bar([-.1,.06,.25],[-.26,.06,.98],.045,.04,Bn);bar([.1,.06,.25],[.32,.06,.92],.045,.04,Bn);bar([-.2,.08,-.55],[-.62,.06,-.2],.035,.03,Bn);bar([.2,.08,-.55],[.55,.06,-.9],.035,.03,Bn);
   box(.55,.02,-.25,1.05,.32,.15,cc('#4a3a28'));box(.6,.32,-.2,1,.4,.1,cc('#3a2a1a'));bar([-.9,.04,.6],[.2,.04,1.5],.03,.03,cc('#6a5030'));box(-.62,.02,-1.12,-.32,.12,-.88,cc('#3a3028'))}
  TRI_NOISE=pn;return}
 if(o.t==='wall'){const pn=TRI_NOISE;TRI_NOISE=0;const R_=mkRng(Math.round(o.x*31+o.z*17));const C=lit(cc(STONEC),.96+o.c*.02),MC=lit(C,.78),D=lit(C,.84),DK=cc('#24201c');const hw=.5,H=4.6;X.r(1,o.nx?Math.PI/2:0);const out=o.nx||o.nz,u=Math.floor(o.nx?o.z:o.x);
  const OF=[0,0,out],FZ=z=>out*z;/* z measured outward from wall centre */
  const blk=(u0,u1,v0,v1,z0,z1,col)=>{const a=Math.min(FZ(z0),FZ(z1)),b=Math.max(FZ(z0),FZ(z1));box(u0,v0,a,u1,v1,b,col)};
  const vB=o.g?4:-.4;
  /* core with mortar-coloured faces */box(-hw,vB,-hw,hw,H,hw,MC);
  if(!o.g){/* battered plinth */blk(-hw,hw,-.4,.55,hw,hw+.2,D);Qn([-hw,.55,FZ(hw+.2)],[hw,.55,FZ(hw+.2)],[hw,.85,FZ(hw)],[-hw,.85,FZ(hw)],lit(D,1.05),[0,.6,out*.8]);
   /* coursed ashlar on the outer face, staggered by world position so cells join up */let k=0;for(let v=.85;v<H-1.05;v+=.52,k++){const st=(k+u)&1;const cuts=st?[-hw,0,hw]:[-hw,-.25,.25,hw];for(let i=0;i<cuts.length-1;i++){const c=lit(C,.9+R_()*.2);blk(cuts[i]+.025,cuts[i+1]-.025,v+.025,v+.5,hw,hw+.035,c)}}
}/* inner face left plain (it's mostly seen in shadow) — saves a third of the wall's geometry */
  else{let k=0;for(let v=4.05;v<H-1.05+.6;v+=.45,k++){if(v+.4>H-.9)break;const st=(k+u)&1;const cuts=st?[-hw,0,hw]:[-hw,-.25,.25,hw];for(let i=0;i<cuts.length-1;i++)blk(cuts[i]+.025,cuts[i+1]-.025,v+.025,v+.42,hw,hw+.035,lit(C,.9+R_()*.2))}}
  /* string course */blk(-hw,hw,H-1.05,H-.9,hw,hw+.09,D);
  /* machicolation corbels carrying the overhanging parapet */for(const c0 of[-.4,.1]){blk(c0,c0+.3,H-.9,H-.35,hw,hw+.2,D);Qn([c0,H-.9,FZ(hw+.2)],[c0+.3,H-.9,FZ(hw+.2)],[c0+.3,H-1.1,FZ(hw)],[c0,H-1.1,FZ(hw)],lit(D,.9),[0,-.7,out*.7])}
  blk(-hw,hw,H-.35,H+.06,hw-.05,hw+.24,C);
  /* wall-walk */box(-hw,H,-hw+.02,hw,H+.06,hw-.05,lit(cc('#6e665a'),.95+R_()*.1));
  /* merlons (alternate cells) with arrow slits, low embrasure sill between */const mer=(u&1)===0;
  if(mer){blk(-hw,hw,H+.06,H+1.05,hw-.3,hw+.24,C);blk(-hw-.0,hw,H+1.05,H+1.14,hw-.34,hw+.28,D);blk(-.05,.05,H+.3,H+.85,hw+.24,hw+.25,DK)}else blk(-hw,hw,H+.06,H+.32,hw-.3,hw+.24,C);
  /* inner parapet */blk(-hw,hw,H+.06,H+.42,-hw,-hw+.16,D);
  TRI_NOISE=pn;return}
 if(o.t==='tower'){const pn=TRI_NOISE;TRI_NOISE=0;const C=cc(STONEC),D=lit(C,.84);const r=o.r,H=o.h-.4,n=10;cyl(0,-.4,0,r+.15,r,1,n,D);cyl(0,.6,0,r,r*.94,H-.6,n,C);for(let v=1.2;v<H-.6;v+=1.6)cyl(0,v,0,r*.97+.02,r*.97+.02,.08,n,lit(C,.88));cyl(0,H,0,r+.3,r+.3,.35,n,D);for(let i=0;i<n;i++){const a=(i+.5)/n*TAU;X.push();X.r(1,-a);box(r*.9,H-.55,-.14,r+.26,H,.14,D);X.pop()}cyl(0,-.4,0,r+.35,r+.05,1.4,n,lit(D,.95));
  for(let i=0;i<n;i++){if(i%2)continue;const a=(i+.5)/n*TAU;X.push();X.r(1,-a);box(r-.15,H+.35,-.45,r+.3,H+1.05,.45,C);X.pop()}
  for(let i=0;i<4;i++){const a=i/4*TAU+.4;X.push();X.r(1,-a);box(r-.02,H*.55,-.12,r+.02,H*.55+.6,.12,cc('#1e1a16'));X.pop()}
  cone(0,H+.35,0,r*.92,o.h>8?3.2:2.4,n,cc('#3c3f44'));box(-.04,H+.35+(o.h>8?3.2:2.4),-.04,.04,H+1+(o.h>8?3.2:2.4),.04,cc('#3a3a3a'));X.push();X.t(0,H+.8+(o.h>8?3.2:2.4),0);box(0,-.12,-.02,.55,.18,.02,cc(o.h>8?'#7a2a24':'#2a3e6a'));X.pop();TRI_NOISE=pn;return}
 if(o.t==='gate'){const pn=TRI_NOISE;TRI_NOISE=0;X.r(1,o.ax?0:Math.PI/2);const C=cc('#9a9488'),W=cc('#4a3420'),I=cc('#2a2a2e');
  /* arch: stepped voussoirs under the walkway */for(let i=0;i<7;i++){const a0=i/7*Math.PI,a1=(i+1)/7*Math.PI,r=2.5,cx=0,cy=2.6;const p0=[cx-Math.cos(a0)*r,cy+Math.sin(a0)*1.35],p1=[cx-Math.cos(a1)*r,cy+Math.sin(a1)*1.35];box(Math.min(p0[0],p1[0]),Math.min(p0[1],p1[1]),-.62,Math.max(p0[0],p1[0]),4,.62,i%2?C:lit(C,1.08))}
  for(let x=-2.2;x<=2.2;x+=.55)box(x-.05,3.3,-.04,x+.05,4.1,.04,I);box(-2.4,3.3,-.06,2.4,3.4,.06,I);box(-2.4,3.75,-.06,2.4,3.82,.06,I);
  for(const s_ of[-1,1]){X.push();X.t(s_*2.45,0,.3);box(-.05,0,-.05,.05,3.3,.05,I);X.pop()}
  box(-.5,4.6,-.65,.5,5.6,-.55,cc('#2a4a9a'));box(-.35,4.9,-.66,.35,5.4,-.64,cc('#e0c040'));TRI_NOISE=pn;return}
 if(o.t==='pew'){const W=cc('#6a4426'),D=cc('#4a2e18');box(-.45,.42,-.22,.45,.5,.22,W);box(-.45,.5,.16,.45,1.05,.22,W);for(const x of[-.4,.4]){box(x-.04,0,-.2,x+.04,.45,.2,D)}return}
 if(o.t==='fountain'){const pn=TRI_NOISE;TRI_NOISE=0;const S1=cc('#b0aa9c'),S2=cc('#8e887c'),W=cc('#4a8ac0'),W2=cc('#7ab8e0'),Rr=2.75;
  for(let i=0;i<8;i++){const a=i/8*TAU,w=2*Rr*Math.tan(Math.PI/8)+.02;X.push();X.r(1,a);box(-w/2,-.05,Rr-.32,w/2,.62,Rr,S2);box(-w/2-.03,.62,Rr-.38,w/2+.03,.74,Rr+.05,S1);X.pop()}
  X.reset();X.t(o.x,o.y,o.z);cyl(0,-.02,0,Rr-.3,Rr-.3,.06,16,lit(S2,.7));cyl(0,.38,0,Rr-.31,Rr-.31,.02,16,W);
  cyl(0,0,0,.55,.42,.5,8,S2);cyl(0,.5,0,.32,.28,1.2,8,S1);cone(0,1.55,0,1.05,-.45,10,S2);cyl(0,1.55,0,1.05,1.05,.12,10,S1);cyl(0,1.62,0,.95,.95,.02,10,W2);
  cyl(0,1.7,0,.16,.12,.55,6,S1);blob(0,2.35,0,.2,.2,.2,S1,3,.1);
  for(let i=0;i<6;i++){const a=i/6*TAU;X.push();X.r(1,a);tri([.9,1.6,0],[1.25,1.1,-.06],[1.25,1.1,.06],W2);tri([1.25,1.1,-.06],[1.45,.42,0],[1.25,1.1,.06],W2);X.pop()}
  TRI_NOISE=pn;return}
 if(o.t==='roof'){X.reset();const C_=cc(o.col),D_=C_.map(v=>v*.82),ov=.55;const x0=o.x0-ov,x1=o.x1+ov,z0=o.z0-ov,z1=o.z1+ov,y=o.y-.05;const alongX=(x1-x0)>=(z1-z0);const span=alongX?(z1-z0):(x1-x0),hh=span*.42,mid=alongX?(z0+z1)/2:(x0+x1)/2;
  const rows=Math.max(3,Math.round(span));for(let i=0;i<rows;i++){const t0=i/rows,t1=(i+1)/rows,col_=i%2?C_:D_;
   if(alongX){const za=lerp(z0,mid,t0),zb=lerp(z0,mid,t1),ya=y+hh*t0,yb=y+hh*t1,zc=lerp(z1,mid,t0),zd_=lerp(z1,mid,t1);tri([x0,ya,za],[x1,yb,zb],[x1,ya,za],col_);tri([x0,ya,za],[x0,yb,zb],[x1,yb,zb],col_);tri([x0,ya,zc],[x1,ya,zc],[x1,yb,zd_],col_.map(v=>v*.9));tri([x0,ya,zc],[x1,yb,zd_],[x0,yb,zd_],col_.map(v=>v*.9))}
   else{const xa=lerp(x0,mid,t0),xb=lerp(x0,mid,t1),ya=y+hh*t0,yb=y+hh*t1,xc=lerp(x1,mid,t0),xd=lerp(x1,mid,t1);tri([xa,ya,z0],[xb,yb,z1],[xb,yb,z0],col_);tri([xa,ya,z0],[xa,ya,z1],[xb,yb,z1],col_);tri([xc,ya,z0],[xd,yb,z0],[xd,yb,z1],col_.map(v=>v*.9));tri([xc,ya,z0],[xd,yb,z1],[xc,ya,z1],col_.map(v=>v*.9))}}
  const W_=cc('#c8b898'),gx0=o.x0,gx1=o.x1,gz0=o.z0,gz1=o.z1;if(alongX){for(const xx of[gx0,gx1]){tri([xx,y,gz0],[xx,y+(gz1-gz0)*.42*(gz1-gz0)/span,mid],[xx,y,gz1],W_)}box(x0,y+hh-.08,mid-.12,x1,y+hh+.1,mid+.12,cc('#4a3020'))}else{for(const zz of[gz0,gz1]){tri([gx0,y,zz],[mid,y+hh*(gx1-gx0)/span,zz],[gx1,y,zz],W_)}box(mid-.12,y+hh-.08,z0,mid+.12,y+hh+.1,z1,cc('#4a3020'))}
  box(x0,y-.12,z0,x1,y,z0+.12,cc('#4a3020'));box(x0,y-.12,z1-.12,x1,y,z1,cc('#4a3020'));box(x0,y-.12,z0,x0+.12,y,z1,cc('#4a3020'));box(x1-.12,y-.12,z0,x1,y,z1,cc('#4a3020'));
  const cx_=lerp(x0,x1,.75),cz_=lerp(z0,z1,.3);box(cx_-.35,y+hh*.4,cz_-.35,cx_+.35,y+hh+.9,cz_+.35,cc('#7a6a60'));box(cx_-.4,y+hh+.8,cz_-.4,cx_+.4,y+hh+1,cz_+.4,cc('#5a4a40'));return}
 if(o.t==='lantern'){X.reset();X.t(o.x,o.y,o.z);box(-.02,.2,-.02,.02,.95,.02,cc('#222222'));box(-.16,-.05,-.16,.16,.22,.16,cc('#2a2a2a'));box(-.12,0,-.12,.12,.18,.12,[1,.85,.5],1);return}
 if(o.t==='lamp'){cyl(0,0,0,.08,.06,2.3,6,cc('#2a2a30'));box(-.2,2.25,-.2,.2,2.3,.2,cc('#2a2a30'));box(-.17,2.3,-.17,.17,2.65,.17,[1,.86,.5],1);cone(0,2.65,0,.26,.22,4,cc('#2a2a30'),.78);box(-.22,0,-.22,.22,.12,.22,cc('#3a3a40'));return}
 if(o.t==='booth'){box(-.5,0,-.4,.5,1,.4,cc('#6a4022'));box(-.55,1,-.45,.55,1.08,.45,cc('#8a5a32'));box(-.5,1.08,-.06,-.44,1.9,.06,cc('#c8a040'));box(.44,1.08,-.06,.5,1.9,.06,cc('#c8a040'));box(-.5,1.85,-.08,.5,1.95,.08,cc('#c8a040'));box(-.2,1.08,-.2,.2,1.12,.2,cc('#e0c060'));return}
 if(o.t==='furnace'){X.r(1,-(Math.round(o.x*7)%4)*Math.PI/2);blob(0,.75,0,.62,.8,.62,[.42,.4,.38],7,.18);box(-.28,.12,-.66,.28,.72,-.4,[1,.55,.15],1);box(-.32,.68,-.68,.32,.76,-.4,cc('#3a3632'));cyl(.15,1.3,.15,.18,.15,1.2,6,cc('#55504a'));return}
 if(o.t==='anvil'){cyl(0,0,0,.3,.26,.45,7,cc('#5a3a1e'));box(-.18,.45,-.12,.18,.62,.12,cc('#2e2e34'));box(-.42,.62,-.2,.38,.82,.2,cc('#3a3a42'));tri([.38,.62,-.2],[.62,.8,0],[.38,.82,-.2],cc('#3a3a42'));tri([.38,.62,.2],[.38,.82,.2],[.62,.8,0],cc('#3a3a42'));tri([.38,.82,-.2],[.62,.8,0],[.38,.82,.2],cc('#4a4a52'));box(-.4,.82,-.18,.36,.84,.18,cc('#8a8a96'));return}
 if(o.t==='range'){box(-.48,0,-.42,.48,.85,.42,cc('#2a2a2e'));box(-.5,.85,-.45,.5,.92,.45,cc('#3a3a40'));box(-.3,.2,-.43,.3,.55,-.42,[1,.45,.12],1);for(const[a,b]of[[-.22,-.15],[.2,.15]]){cyl(a,.92,b,.16,.16,.02,8,[1,.35,.1]);}cyl(.2,.94,.15,.14,.17,.25,8,cc('#7a7a80'));cyl(-.3,.92,.25,.05,.05,.8,5,cc('#3a3a40'));return}
 if(o.t==='altar'){box(-.6,0,-.45,.6,.9,.45,cc('#d8d0c0'));box(-.68,.9,-.5,.68,1,.5,cc('#ece4d4'));box(-.4,.1,-.47,.4,.88,-.45,cc('#6a2a8a'));box(-.06,.3,-.48,.06,.8,-.46,cc('#e0c040'));box(-.22,.58,-.48,.22,.66,-.46,cc('#e0c040'));for(const a of[-.5,.5]){cyl(a,1,.25,.05,.05,.3,5,cc('#f0e8d0'));box(a-.025,1.3,.225,a+.025,1.4,.275,[1,.8,.3],1)}return}
 if(o.t==='mstall'){/* a market stall: customer side faces −z (toward the square) */X.r(1,o.r||0);const W=cc('#6a4426'),W2=cc('#8a5c34'),aw=cc({furs:'#7a3a22',veg:'#3a6a2a',bread:'#a8742a',cloth:'#5a2a6a',meat:'#8a2a22',fish:'#2a5a8a',pots:'#8a5a2a',candles:'#6a6a2a'}[o.k]||'#7a3a22'),cream=cc('#e8dcc0');
  for(const[a,b]of[[-.82,-.48],[.82,-.48],[-.82,.48],[.82,.48]])box(a-.05,0,b-.05,a+.05,b<0?1.85:2.15,b+.05,W);
  box(-.9,.72,-.55,.9,.84,.55,W2);box(-.86,.1,-.5,.86,.72,-.44,W);box(-.86,.1,.44,.86,.72,.5,W);box(-.86,.06,-.5,.86,.14,.5,W);/* counter and sides */
  for(let i=0;i<7;i++){const xa=-1+i*2/7,xb=xa+2/7,c=i%2?cream:aw;tri([xa,1.85,-.7],[xb,1.85,-.7],[xb,2.2,.6],c);tri([xa,1.85,-.7],[xb,2.2,.6],[xa,2.2,.6],c);box(xa,1.72,-.72,xb,1.86,-.68,c)}/* striped awning with a scalloped front */
  const G=(x,z,w,h,d,c)=>box(x-w,.84,z-d,x+w,.84+h,z+d,c);
  if(o.k==='furs'){for(const[x,c]of[[-.55,'#7a5a3a'],[0,'#9a6a40'],[.55,'#5a3e26']]){box(x-.24,.84,-.42,x+.24,.9,.38,cc(c));box(x-.22,.3,-.58,x+.22,.86,-.52,cc(c))}box(-.85,1.5,.42,.85,1.55,.47,W);for(const x of[-.5,0,.5])box(x-.22,.95,.44,x+.22,1.5,.48,cc(x?'#8a6a48':'#c8b090'))}
  else if(o.k==='veg'){for(const[x,c]of[[-.55,'#b83a2a'],[0,'#3a8a3a'],[.55,'#d8822a']]){G(x,0,.24,.16,.3,cc('#7a5a34'));for(let j=0;j<6;j++)blob(x-.14+(j%3)*.14,1.06,-.12+Math.floor(j/3)*.22,.07,.07,.07,cc(c),j+3,.2)}}
  else if(o.k==='bread'){for(let j=0;j<9;j++)blob(-.6+(j%5)*.3,.92,-.2+Math.floor(j/5)*.32,.13,.08,.09,cc(j%3?'#c8904a':'#a8743a'),j,.15)}
  else if(o.k==='cloth'){for(let j=0;j<6;j++){X.push();X.t(-.62+j*.25,.95,0);X.r(0,Math.PI/2);cyl(0,-.35,0,.1,.1,.7,6,cc(['#8a2a2a','#2a4a8a','#c8a83a','#3a6a3a','#6a2a6a','#e0d8c8'][j]));X.pop()}}
  else if(o.k==='meat'){box(-.85,1.55,-.05,.85,1.6,.05,W);for(const x of[-.55,-.15,.25,.6]){box(x-.01,1.25,-.01,x+.01,1.55,.01,cc('#2a2a2a'));blob(x,1.12,0,.13,.2,.11,cc('#9a4a3a'),Math.round(x*10)+9,.2)}G(0,-.1,.5,.08,.25,cc('#b85a4a'))}
  else if(o.k==='fish'){G(0,0,.8,.06,.4,cc('#e8eef2'));for(let j=0;j<8;j++)box(-.65+(j%4)*.34,.92,-.25+Math.floor(j/4)*.3,-.45+(j%4)*.34,.98,-.15+Math.floor(j/4)*.3,cc(j%2?'#9aa8b4':'#7a8a98'))}
  else if(o.k==='pots'){for(let j=0;j<5;j++)cyl(-.6+j*.3,.84,0,.1,.13,.22+(j%2)*.1,7,cc(j%2?'#a8643a':'#8a5a3a'))}
  else if(o.k==='candles'){for(let j=0;j<10;j++)cyl(-.65+(j%5)*.32,.84,-.15+Math.floor(j/5)*.3,.04,.04,.18+(j%3)*.06,5,cc('#ece4cc'))}
  return}
 if(o.t==='barrel'){cyl(0,0,0,.34,.38,.45,8,cc('#7a5030'));cyl(0,.45,0,.38,.34,.45,8,cc('#7a5030'));for(const y of[.12,.45,.78])cyl(0,y,0,.39,.39,.05,8,cc('#3a3634'));cyl(0,.9,0,.34,0,.01,8,cc('#6a4426'));return}
 if(o.t==='crate'){X.r(1,(o.x*3+o.z)%1.2);box(-.36,0,-.36,.36,.68,.36,cc('#9a7448'));for(const y of[.04,.62])box(-.38,y,-.38,.38,y+.06,.38,cc('#6a4a2a'));box(-.38,0,-.38,-.32,.68,.38,cc('#6a4a2a'));box(.32,0,-.38,.38,.68,.38,cc('#6a4a2a'));return}
 if(o.t==='banner'){const C=cc(o.c||'#8a2a22');box(-.05,0,-.05,.05,3.4,.05,cc('#4a3020'));box(-.55,3.2,-.04,.55,3.28,.04,cc('#4a3020'));box(-.5,1.9,-.03,.5,3.2,.03,C);tri([-.5,1.9,0],[.5,1.9,0],[0,1.6,0],C);tri([.5,1.9,0],[-.5,1.9,0],[0,1.6,0],C);box(-.18,2.4,-.04,.18,2.76,.04,cc('#e8c860'));return}
 if(o.t==='stall'){const S=STALLS[o.k],aw=cc(S.aw);for(const[a,b]of[[-.7,-.45],[.7,-.45],[-.7,.45],[.7,.45]])cyl(a,0,b,.05,.05,1.9,5,cc('#5a3a1e'));box(-.75,.7,-.5,.75,.9,.5,cc('#7a5030'));const goods=o.dep?[]:o.k==='bakery'?['#c8913a','#e8c890','#c8913a','#fff0f0']:o.k==='fish'?['#e8785a','#6a7aa0','#c8402a','#8aa0b8']:['#3050d8','#30a858','#d82838','#d8ecff'];goods.forEach((c,i)=>blob(-.5+i*.33,1,(i%2)*.2-.1,.12,.08,.12,cc(c),i+3,.3,o.k==='gem'?1:0));
  for(let i=0;i<6;i++){const xa=-.85+i*.283,xb=xa+.283,c=i%2?[.95,.95,.92]:aw;tri([xa,1.9,-.6],[xb,1.9,-.6],[xb,2.15,.55],c);tri([xa,1.9,-.6],[xb,2.15,.55],[xa,2.15,.55],c);tri([xa,1.9,-.6],[xb,1.75,-.62],[xb,1.9,-.6],c);tri([xa,1.9,-.6],[xa,1.75,-.62],[xb,1.75,-.62],c)}return}
 if(o.t==='tent'){const C_=cc(o.c||'#7a5a3a');const h=1.8,w=1.2,dd=1.3;tri([-w,0,-dd],[0,h,-dd],[0,h,dd],C_);tri([-w,0,-dd],[0,h,dd],[-w,0,dd],C_);tri([w,0,-dd],[0,h,dd],[0,h,-dd],C_.map(v=>v*.85));tri([w,0,-dd],[w,0,dd],[0,h,dd],C_.map(v=>v*.85));tri([-w,0,dd],[0,h,dd],[w,0,dd],C_.map(v=>v*.7));tri([-.4,0,dd+.01],[0,1,dd+.01],[.4,0,dd+.01],[.1,.07,.05]);cyl(0,h-.1,-dd,.04,.04,.5,4,cc('#4a3020'));return}
 if(o.t==='campfire'){for(let i=0;i<8;i++){const a=i/8*TAU;blob(Math.cos(a)*.45,.08,Math.sin(a)*.45,.12,.1,.12,cc('#6a645a'),i)}for(let i=0;i<4;i++){X.push();X.r(1,i*.8);box(-.4,.05,-.05,.4,.15,.05,cc('#4a2a10'));X.pop()}cone(0,.1,0,.25,.6,5,[1,.55,.1],0);cone(0,.1,0,.14,.45,5,[1,.9,.4],1);return}
 if(o.t==='fence'){const W=cc('#8a6236'),D=cc('#6a4626');if(o.ax)X.r(1,Math.PI/2);bar([0,0,0],[0,1.05,0],.07,.06,D,.07,.06);box(-.03,.35,-.52,.03,.47,.52,W);box(-.03,.72,-.52,.03,.84,.52,W);return}
 if(o.t==='hay'){cyl(0,0,0,.48,.48,.9,8,cc('#d8b040'));cyl(0,.9,0,.48,0,.01,8,cc('#e8c860'));box(-.5,.4,-.5,.5,.46,.5,cc('#8a6020'));return}
 if(o.t==='well'){cyl(0,0,0,.55,.55,.7,8,cc('#8a8680'));cyl(0,.7,0,.42,0,.01,8,[.1,.2,.35]);for(const a of[-.5,.5])box(a-.05,.7,-.05,a+.05,1.7,.05,cc('#5a3a1e'));box(-.6,1.65,-.06,.6,1.72,.06,cc('#5a3a1e'));tri([-.7,1.7,-.5],[0,2.1,-.5],[.7,1.7,-.5],cc('#8a3a2a'));tri([-.7,1.7,.5],[.7,1.7,.5],[0,2.1,.5],cc('#8a3a2a'));tri([-.7,1.7,-.5],[-.7,1.7,.5],[0,2.1,.5],cc('#a84a30'));tri([-.7,1.7,-.5],[0,2.1,.5],[0,2.1,-.5],cc('#a84a30'));tri([.7,1.7,-.5],[0,2.1,-.5],[0,2.1,.5],cc('#8a3a2a'));tri([.7,1.7,-.5],[0,2.1,.5],[.7,1.7,.5],cc('#8a3a2a'));return}
 if(o.t==='cart'){box(-.6,.25,-.4,.6,.7,.4,cc('#6a4a2a'));for(const a of[-.45,.45])for(const b of[-.42,.42]){X.push();X.t(a,.22,b);X.r(2,Math.PI/2);cyl(0,-.04,0,.22,.22,.08,8,cc('#3a3a3a'));X.pop()}for(let i=0;i<4;i++)blob(-.35+i*.24,.75,0,.14,.1,.14,cc(['#d07a3a','#8a4630','#151515','#dcdcd0'][i]),i+9);return}}
function drawItem3(it_,now){const d=IT[it_.id];const b=Math.sin(now/300+it_.x*3)*.05;X.reset();X.t(it_.x,it_.y+.22+b,it_.z);X.r(1,now/700+it_.x);const w=WTYPE[d.ic];if(w){X.r(2,Math.PI/2);X.t(0,-.05,0);const k=.026;X.s(k,k,k);X.t(0,4,0);wep3(w,w==='net'||w==='rod'?'#8a6a3a':(d.c||'#777777'))}else{const k=.045;X.s(k,k,k);itemProp(it_.id)}}
function drawItem(it_,now,cr){if(itemHasModel(it_.id))return;const b=Math.sin(now/300+it_.x*3)*.06;sprite(it_.id,it_.x,it_.y+.08+b,it_.z,.45,cr[0],cr[1])}
