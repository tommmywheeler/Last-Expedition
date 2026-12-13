/* ======================================================================
   PATHS & WATER — the animal trail network made walkable, and proper drinking places.
   1. Grading: the ground along every animal trail is smoothed so there are no steps or sudden drops on it
      (a 9 m rolling average of the ground, cut or filled at most 4 blocks, blended out over a couple of metres each side).
   2. Ponds: small ponds dug beside the trails where the ground is low and level, so lowland trails have water.
   3. Drinking places: every pond, lake and river stretch near the trails is found. Each body of water gets drinking places
      (1 for a pond, up to 6 round a big lake, spread round different sides), only where the bank is low, level and open,
      with room along the shore for 1–6 animals to stand side by side at the water's edge. Each is joined to the nearest
      trail by a short branch path that you can see.
   4. Animals spawn on or by a trail, not out in the wilds.
   All of it is worked out a piece at a time as the land around you is generated, so nothing is computed far away.
   ====================================================================== */
const PW={grad:new Map(),segDone:new Set(),segGrid:new Map(),ponds:new Map(),pondList:[],bodyCell:new Map(),bodies:[],trailDone:new Set(),ready:false,modc:new Map()};
const PK=(x,z)=>(x+32768)*65536+(z+32768);
const _pcol=col;
/* the ground before any of this (but after the footpath cuttings) */
function baseCol(x,z){return _pcol(x,z)}
function pwInit(){if(PW.ready)return;if(typeof loadVeins==='function')loadVeins();if(!ATRAILS.length)return;const carve=()=>{if(typeof CARVE==='undefined'||typeof buildCarve!=='function')return;if(CARVE.ready){/* already laid out against the unbaked trails: start again */CARVE.ready=0;CARVE.grid.clear();CARVE.ford.clear();CARVE.fordC=new Set();CARVE.flist=[];CARVE.fords=0;CARVE.n=0}buildCarve();try{for(const[k,c]of[...CHUNKS])unloadChunk(k,c)}catch(e){}};PW.ready=true;DRINK.list=[];DRINK.grid.clear();PW.n0=ATRAILS.length;
 /* stepping stones and cuttings are laid AFTER the baked trails load, so rerouted and added trails get their crossings too */
 if(pwLoadBake()){carve();return}
 carve();for(const T of ATRAILS)pwIndexTrail(T)}
/* ======================================================================
   BAKED PATHS — all the heavy lifting above (re-routing round hills and lakes, levelling every trail, surveying every lake,
   placing springs and ponds) gives the same answer every time for this world, so it's worked out once ahead of time and
   shipped in js/paths_bake.js. In play, the land beside a trail is just stamped from those numbers as it's made: no
   searching, no flood fills, no stutter. (If the world ever changes, the bake no longer matches and it's all worked out live.)
   ====================================================================== */
const PB_VER='pb15';
function pbSig(){try{return(typeof planSig==='function'?planSig():'')+'|'+PB_VER+'|'+ATRAILS.length}catch(e){return null}}
const b64e=u8=>{let s='';for(let i=0;i<u8.length;i+=8192)s+=String.fromCharCode.apply(null,u8.subarray(i,i+8192));return btoa(s)};
const b64d=str=>{const s=atob(str),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u};
function rleEnc(dq){const out=[];for(let i=0;i<dq.length;){const v=dq[i];let n=1;while(i+n<dq.length&&dq[i+n]===v&&n<255)n++;out.push(v&255,n);i+=n}return b64e(Uint8Array.from(out))}
function rleDec(str,len){const u=b64d(str),dq=new Int8Array(len);let k=0;for(let i=0;i<u.length;i+=2){const v=(u[i]<<24)>>24;for(let n=0;n<u[i+1];n++)dq[k++]=v}return dq}
function bakedDQ(T){if(T._dq)return T._dq;if(T._dqs){T._dq=rleDec(T._dqs[0],T._dqs[1]);T._dqs=null;return T._dq}return null}
window.pwBake=function(){pwInit();/* work out everything, everywhere */let guard=0;
 for(let q=0;q<ATRAILS.length&&guard<200000;q++,guard++){const T=ATRAILS[q];for(let i=0;i+1<T.pts.length;i++)gradeSeg(T,i);gradeTrail(T)}
 /* tidy, re-level what changed (which can re-route and leave new ends), and tidy again until it settles */for(let it=0;it<5;it++){const n0=ATRAILS.length,st=tidyTrails();for(let q=n0;q<ATRAILS.length;q++){const T=ATRAILS[q];if(!T._graded&&!T.dead){for(let i=0;i+1<T.pts.length;i++)gradeSeg(T,i);gradeTrail(T)}}if(!st.joined&&!st.trimmed&&!st.removed&&ATRAILS.length===n0)break}
 finalPrune();
 fillGaps();
 for(let q=0;q<ATRAILS.length;q++)processTrail(ATRAILS[q]);
 throughBranches();
 detourBodies();
 for(let q=0;q<ATRAILS.length;q++){const T=ATRAILS[q];if(!T._graded){for(let i=0;i+1<T.pts.length;i++)gradeSeg(T,i);gradeTrail(T)}}
 /* last: no main trail through a pond or spring (no new ponds from here on) */PW.noPonds=1;for(let k=0;k<3;k++){if(!detourBodies())break;for(let q=0;q<ATRAILS.length;q++){const T=ATRAILS[q];if(!T._graded){for(let i=0;i+1<T.pts.length;i++)gradeSeg(T,i);gradeTrail(T)}}}PW.noPonds=0;
 const r2=v=>Math.round(v*100)/100,rp=a=>a.map(q=>[r2(q[0]),r2(q[1])]);const T0=PW.n0;
 const trails=ATRAILS.map((T,i)=>{const o={};if(T.dead)return{dead:1};if(i>=T0||T._pmod){o.pts=rp(T.pts);o.kind=T.kind;if(T.branch)o.branch=1;o.par=T._par??null}if(T._dq)o.dq=[rleEnc(T._dq),T._dq.length];return o});
 const spots=(DRINK.list||[]).map(s=>({x:r2(s.x),z:r2(s.z),wx:r2(s.wx),wz:r2(s.wz),nx:r2(s.nx||0),nz:r2(s.nz||0),slots:rp(s.slots||[]),cap:s.cap,T:s.T?s.T.id:-1,j:s.j,sp:s.spring?s.spring.id:-1}));
 const springs=SPRL.map(p=>({x:r2(p.x),z:r2(p.z),R:r2(p.R),seed:r2(p.seed),h:p.h,b:p.b,cold:p.cold?1:0,slots:rp(p.slots||[])}));
 const ponds=PW.pondList.map(p=>({x:r2(p.x),z:r2(p.z),R:r2(p.R),seed:r2(p.seed)}));
 return{sig:(typeof planSig==='function'?planSig():'')+'|'+PB_VER+'|'+T0,n0:T0,trails,spots,springs,ponds}};
function pwLoadBake(){const B=window.__PB;if(!B)return false;const sig=(typeof planSig==='function'?planSig():'')+'|'+PB_VER+'|'+ATRAILS.length;if(B.sig!==sig){console.warn('paths bake out of date — working paths out live');return false}
 try{const n0=ATRAILS.length;B.trails.forEach((o,i)=>{let T=ATRAILS[i];if(o.dead){if(i>=n0){T={pts:[[0,0],[0,0]],kind:'prey',id:i};ATRAILS.push(T)}T.dead=1;return}if(i>=n0){const par=o.par!=null?ATRAILS[o.par]:null;T={pts:o.pts,kind:o.kind||'prey',zid:par?par.zid:0,id:i,spk:null,sz:'m',sp:par?par.sp:null};if(o.branch)T.branch=1;ATRAILS.push(T)}else if(o.pts){T.pts=o.pts}
   T._graded=1;T._rr=T._wr=9;if(o.dq)T._dqs=o.dq;PW.trailDone.add(T)});
  ATGRID.clear();PW.segGrid.clear();for(const T of ATRAILS)indexTrailGrid(T);
  for(const p of B.ponds){PW.pondList.push(p);for(let gx=Math.floor((p.x-p.R-6)/32);gx<=Math.floor((p.x+p.R+6)/32);gx++)for(let gz=Math.floor((p.z-p.R-6)/32);gz<=Math.floor((p.z+p.R+6)/32);gz++){const k=gx*100003+gz;let L_=PW.ponds.get(k);if(!L_)PW.ponds.set(k,L_=[]);L_.push(p)}}
  B.springs.forEach((p,i)=>{p.id=i;p.cold=!!p.cold;SPRL.push(p);for(let gx=Math.floor((p.x-4)/32);gx<=Math.floor((p.x+4)/32);gx++)for(let gz=Math.floor((p.z-4)/32);gz<=Math.floor((p.z+4)/32);gz++){const k=gx*100003+gz;let L_=SPR.get(k);if(!L_)SPR.set(k,L_=[]);L_.push(p)}});
  for(const o of B.spots){const s={x:o.x,z:o.z,wx:o.wx,wz:o.wz,nx:o.nx,nz:o.nz,slots:o.slots,cap:o.cap,T:ATRAILS[o.T]||null,j:o.j};if(o.sp>=0)s.spring=SPRL[o.sp];addSpot(s)}
  PW.baked=true;PW.modc.clear();return true}catch(e){console.error('paths bake failed',e);return false}}
function pwIndexTrail(T){if(T.dead)return;const P_=T.pts;for(let i=0;i+1<P_.length;i++){const[ax,az]=P_[i],[bx,bz]=P_[i+1];const seen=new Set();const L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(L/16));for(let t=0;t<=n;t++){const k=Math.floor((ax+(bx-ax)*t/n)/32)*100003+Math.floor((az+(bz-az)*t/n)/32);if(seen.has(k))continue;seen.add(k);let L_=PW.segGrid.get(k);if(!L_)PW.segGrid.set(k,L_=[]);L_.push([T,i])}}}

/* ---------- 1 + 2: grading and ponds ---------- */
/* the whole trail at once: its ground profile is smoothed, then no stretch is allowed steeper than about 1 in 2.2 —
   where the hill is steeper the trail is cut into it and banked up below, like a real path across a slope, with the sides
   eased out to match (wider the deeper the cut). Water crossings, bridges and towns are left as they are. */
const GRADE_MAX=.34,GRADE_CAP=6;
function gradeTrail(T){if(T._graded||T.dead)return;T._graded=1;const P_=T.pts,S=[];
 for(let i=0;i+1<P_.length;i++){const[ax,az]=P_[i],[bx,bz]=P_[i+1];const L=Math.hypot(bx-ax,bz-az);for(let t=0;t<L;t+=1){const x=ax+(bx-ax)*t/L,z=az+(bz-az)*t/L;const c=baseCol(Math.floor(x),Math.floor(z));S.push({x,z,h:c.h,wet:c.h<SEA||!!c.ford,ford:!!c.ford})}}
 {const[x,z]=P_[P_.length-1];const c=baseCol(Math.floor(x),Math.floor(z));S.push({x,z,h:c.h,wet:c.h<SEA||!!c.ford,ford:!!c.ford})}
 if(S.length<3)return;
 /* a lake in the way (more open water than a few stepping stones can cross)? go round it — or, if there's no way round, the trail ends at the shore */
 if((T._wr||0)<2){const runs=[];let st=-1;for(let k=0;k<=S.length;k++){const w=k<S.length&&S[k].h<SEA&&!S[k].ford;if(w&&st<0)st=k;if(!w&&st>=0){if(k-st>12)runs.push([Math.max(0,st-3),Math.min(S.length-1,k+2)]);st=-1}}
  if(runs.length){T._wr=(T._wr||0)+1;if(rerouteTrail(T,S,runs,T._wr>=2)){T._graded=0;return gradeTrail(T)}}}
 for(let k=0;k<S.length;k++){if(S[k].wet)for(let q=Math.max(0,k-1);q<=Math.min(S.length-1,k+1);q++)S[q].fix=1}
 for(let k=0;k<S.length;k+=4){if(typeof nearTown==='function'&&nearTown(S[k].x,S[k].z,22))for(let q=Math.max(0,k-4);q<=Math.min(S.length-1,k+4);q++)S[q].fix=1}
 /* smooth (9 m), then relax until no step is too steep: cut a little off the high side, build a little up on the low */
 const W=4,p=S.map((s,k)=>{if(s.fix)return Math.max(SEA,s.h);let a=0,n=0;for(let q=k-W;q<=k+W;q++){const o=S[Math.max(0,Math.min(S.length-1,q))];a+=Math.max(SEA,o.h);n++}return a/n});
 /* slope limit, exactly: the lowest profile under the ground that is never steeper than the limit (a cutting) and the highest
    one over it (an embankment); halfway between the two is never steeper either, and mostly cutting (an embankment across a dip reads as a strange ridge), with just a little building up */
 {const n=p.length,lo=p.slice(),hi=p.slice();for(let k=1;k<n;k++){lo[k]=Math.min(lo[k],lo[k-1]+GRADE_MAX);hi[k]=Math.max(hi[k],hi[k-1]-GRADE_MAX)}for(let k=n-2;k>=0;k--){lo[k]=Math.min(lo[k],lo[k+1]+GRADE_MAX);hi[k]=Math.max(hi[k],hi[k+1]-GRADE_MAX)}for(let k=0;k<n;k++)p[k]=lo[k]*.82+hi[k]*.18}
 {let bad=0,capd=0;for(let k=1;k<p.length;k++)if(Math.abs(p[k]-p[k-1])>GRADE_MAX+.05)bad++;for(let k=0;k<p.length;k++)if(!S[k].fix&&Math.abs(p[k]-Math.max(SEA,S[k].h))>GRADE_CAP)capd++;T._gs={bad,capd,n:p.length}}
 /* too steep to grade (it would take more than a 24-block cutting)? then that stretch of trail is re-routed round the hill */
 if(T._gs.capd&&(T._rr||0)<3){T._rr=(T._rr||0)+1;const runs=[];let st=-1;for(let k=0;k<=S.length;k++){const over=k<S.length&&!S[k].fix&&Math.abs(p[k]-Math.max(SEA,S[k].h))>GRADE_CAP;if(over&&st<0)st=k;if(!over&&st>=0){runs.push([st,k-1]);st=-1}}
  if(runs.length&&rerouteTrail(T,S,runs,T._rr>=3)){T._graded=0;return gradeTrail(T)}}
 /* the result is kept as one small number per metre (how far to cut or fill), which is all a baked world needs */
 T._dq=new Int8Array(S.length);
 for(let k=0;k<S.length;k++){const s=S[k];if(s.fix){T._dq[k]=127;continue}const dp=Math.max(-GRADE_CAP,Math.min(2,p[k]-Math.max(SEA,s.h)));T._dq[k]=Math.round(dp*4);stampSample(s.x,s.z,s.h,dp)}}
function stampSample(sx,sz,sh,dp){const tgt=Math.max(SEA,sh)+dp;const wB=Math.min(10,Math.max(1.8,Math.abs(dp)*1.8)),R=2.2+wB,Ri=Math.ceil(R);
 for(let dz=-Ri;dz<=Ri;dz++)for(let dx=-Ri;dx<=Ri;dx++){const cx=Math.floor(sx)+dx,cz=Math.floor(sz)+dz,d=Math.hypot(cx+.5-sx,cz+.5-sz);if(d>R)continue;const key=PK(cx,cz),o=PW.grad.get(key);if(o&&o.d<=d)continue;
  const bc=baseCol(cx,cz);if(bc.h<SEA||bc.ford)continue;try{if(typeof propNear==='function'&&propNear(cx+.5,cz+.5,2.6))continue}catch(e){}const f=d<=2.2?1:1-(d-2.2)/wB;const nh=Math.round(bc.h+(tgt-bc.h)*f*f*(3-2*f));if(nh===bc.h&&!o)continue;PW.grad.set(key,{d,h:nh});PW.modc.delete(key)}}
/* baked worlds: stamp just one stretch of trail, from the stored numbers, when the land beside it is made */
function stampSeg(T,i){const dq=bakedDQ(T);if(!dq||!T.pts[i+1])return;if(!T._off){T._off=[0];for(let q=0;q+1<T.pts.length;q++){const L=Math.hypot(T.pts[q+1][0]-T.pts[q][0],T.pts[q+1][1]-T.pts[q][1]);T._off.push(T._off[q]+Math.ceil(L))}}
 const[ax,az]=T.pts[i],[bx,bz]=T.pts[i+1];const L=Math.hypot(bx-ax,bz-az);let k=T._off[i];for(let t=0;t<L;t+=1,k++){const v=dq[k];if(v===127||v===undefined)continue;const x=ax+(bx-ax)*t/L,z=az+(bz-az)*t/L;stampSample(x,z,baseCol(Math.floor(x),Math.floor(z)).h,v/4)}}
function gradeStats(T){return T._gs}
/* A* over a 2 m grid round the steep stretch: walking up or down hill costs more the steeper it is, cliffs and water are out */
function slopePath(ax,az,bx,bz,pad){const G=2,x0=Math.min(ax,bx)-pad,z0=Math.min(az,bz)-pad,W=Math.ceil((Math.abs(bx-ax)+pad*2)/G)+1,H=Math.ceil((Math.abs(bz-az)+pad*2)/G)+1;if(W*H>90000)return null;
 const hh=new Float32Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const c=baseCol(Math.floor(x0+i*G),Math.floor(z0+j*G));hh[j*W+i]=c.h<SEA&&!c.ford?-1e9:c.h}
 const id=(i,j)=>j*W+i,si=Math.round((ax-x0)/G),sj=Math.round((az-z0)/G),ti=Math.round((bx-x0)/G),tj=Math.round((bz-z0)/G);const g=new Float32Array(W*H).fill(1e30),from=new Int32Array(W*H).fill(-1),done=new Uint8Array(W*H);
 const heap=[];const push=(k,f)=>{heap.push([f,k]);let i=heap.length-1;while(i>0){const p_=(i-1)>>1;if(heap[p_][0]<=heap[i][0])break;[heap[p_],heap[i]]=[heap[i],heap[p_]];i=p_}};const pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){const a=2*i+1,b=a+1;let m=i;if(a<heap.length&&heap[a][0]<heap[m][0])m=a;if(b<heap.length&&heap[b][0]<heap[m][0])m=b;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return t};
 const s0=id(si,sj),t0=id(ti,tj);g[s0]=0;push(s0,0);let it=0;
 while(heap.length&&it++<60000){const[,k]=pop();if(done[k])continue;done[k]=1;if(k===t0)break;const i=k%W,j=(k-i)/W;
  for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const ni=i+di,nj=j+dj;if(ni<0||nj<0||ni>=W||nj>=H)continue;const nk=id(ni,nj);if(done[nk]||hh[nk]<-1e8)continue;const L=Math.hypot(di,dj)*G,rate=Math.abs(hh[nk]-hh[k])/L;if(rate>.6)continue;
   const c=g[k]+L*(1+Math.max(0,rate-.2)*20);if(c<g[nk]){g[nk]=c;from[nk]=k;push(nk,c+Math.hypot(ni-ti,nj-tj)*G)}}}
 if(from[t0]<0)return null;const out=[];for(let k=t0;k>=0;k=from[k]){const i=k%W,j=(k-i)/W;out.push([x0+i*G,z0+j*G]);if(k===s0)break}out.reverse();
 const simp=[out[0]];for(let k=3;k<out.length-1;k+=3)simp.push(out[k]);simp.push(out[out.length-1]);return simp}
function unindexTrail(T){for(const[k,L]of ATGRID){if(L.some(e=>e[4]===T))ATGRID.set(k,L.filter(e=>e[4]!==T))}for(const[k,L]of PW.segGrid){if(L.some(e=>e[0]===T))PW.segGrid.set(k,L.filter(e=>e[0]!==T))}}
function indexTrailGrid(T){if(T.dead)return;const P_=T.pts;for(let i=0;i+1<P_.length;i++){const[ax,az]=P_[i],[bx,bz]=P_[i+1];const L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(L/(ATC/2)));const seen=new Set();for(let t=0;t<=n;t++){const cx=Math.floor((ax+(bx-ax)*t/n)/ATC),cz2=Math.floor((az+(bz-az)*t/n)/ATC),kc=cx*100003+cz2;if(seen.has(kc))continue;seen.add(kc);let Lc=ATGRID.get(kc);if(!Lc)ATGRID.set(kc,Lc=[]);Lc.push([ax,az,bx,bz,T])}}pwIndexTrail(T)}
function rerouteTrail(T,S,runs,noPath){/* map sample runs back to point indices along the trail, with a margin either side */const cum=[0];for(let i=1;i<T.pts.length;i++)cum.push(cum[i-1]+Math.hypot(T.pts[i][0]-T.pts[i-1][0],T.pts[i][1]-T.pts[i-1][1]));
 const idxAt=d=>{let i=0;while(i<cum.length-1&&cum[i+1]<d)i++;return i};let pts=T.pts.slice(),changed=false;
 for(const[a,b]of runs.slice().reverse()){const ia=Math.max(0,idxAt(a)-1),ib=Math.min(pts.length-1,idxAt(b)+2);if(ib-ia<1)continue;const A=pts[ia],B=pts[ib];let path=noPath?null:slopePath(A[0],A[1],B[0],B[1],70);if(!noPath&&(!path||path.length<2))path=slopePath(A[0],A[1],B[0],B[1],140);
  if(!path||path.length<2){/* no way round: the trail simply ends either side of the cliff (the far part becomes its own trail) */const rest=pts.slice(ib);if(rest.length>=2){const U={pts:rest,kind:T.kind,zid:T.zid,id:ATRAILS.length,spk:T.spk,sz:T.sz,sp:T.sp,_par:T.id};ATRAILS.push(U);indexTrailGrid(U)}pts=pts.slice(0,ia+1);changed=true;continue}
  pts=pts.slice(0,ia).concat(path).concat(pts.slice(ib+1));changed=true}
 if(pts.length<2)pts=T.pts.slice(0,2);
 if(!changed)return false;unindexTrail(T);T.pts=pts;T._pmod=1;T.cum=null;T.spots2=null;for(const U of ATRAILS)U.links=null;indexTrailGrid(T);
 for(const c of CHUNKS.values())c.tdecV=0;return true}
function gradeSeg(T,i){const key=T.id*100000+i;if(PW.segDone.has(key))return;PW.segDone.add(key);if(PW.baked){stampSeg(T,i);return}gradeTrail(T);if(!T.pts[i+1])return;const P_=T.pts;const[ax,az]=P_[i],[bx,bz]=P_[i+1];const L=Math.hypot(bx-ax,bz-az);if(L<.5)return;const ux=(bx-ax)/L,uz=(bz-az)/L;
 /* a pond beside the trail? only on low, level ground with no water about already */
 const r1=PW.baked||PW.noPonds?1:h3(T.id*13+i,811,3);if(r1<.3){const side=h3(T.id*13+i,812,3)<.5?-1:1,off=15+h3(T.id*13+i,813,3)*9,t=L*(.3+.4*h3(T.id*13+i,814,3));const cx=ax+ux*t-uz*side*off,cz=az+uz*t+ux*side*off,R=4.2+h3(T.id*13+i,815,3)*3.2;
  let ok=true,lo=1e9,hi=-1e9;for(let a=0;a<12&&ok;a++)for(const r of[0,R*.6,R+3,R+7]){const c=baseCol(Math.floor(cx+Math.cos(a*.5236)*r),Math.floor(cz+Math.sin(a*.5236)*r));if(c.h<SEA||c.ford||c.h>SEA+3){ok=false;break}lo=Math.min(lo,c.h);hi=Math.max(hi,c.h)}
  if(ok&&hi-lo<=2&&!(typeof nearTown==='function'&&nearTown(cx,cz,45))){for(let a=0;a<8&&ok;a++)for(const r of[16,28]){const c=baseCol(Math.floor(cx+Math.cos(a*.785)*r),Math.floor(cz+Math.sin(a*.785)*r));if(c.h<SEA){ok=false;break}}
   if(ok&&!PW.pondList.some(p=>Math.hypot(p.x-cx,p.z-cz)<60)){const p={x:cx,z:cz,R,seed:r1*100};PW.pondList.push(p);if(typeof pwRegen==='function')setTimeout(()=>pwRegen(cx-R-6,cz-R-6,cx+R+6,cz+R+6),0);for(let gx=Math.floor((cx-R-6)/32);gx<=Math.floor((cx+R+6)/32);gx++)for(let gz=Math.floor((cz-R-6)/32);gz<=Math.floor((cz+R+6)/32);gz++){const k=gx*100003+gz;let L_=PW.ponds.get(k);if(!L_)PW.ponds.set(k,L_=[]);L_.push(p)}PW.modc.clear()}}}}
function pondH(x,z,h){const L_=PW.ponds.get(Math.floor(x/32)*100003+Math.floor(z/32));if(!L_)return null;for(const p of L_){const dx=x+.5-p.x,dz=z+.5-p.z,d=Math.hypot(dx,dz);const a=Math.atan2(dz,dx),rr=p.R*(1+.16*Math.sin(a*3+p.seed)+.08*Math.cos(a*5+p.seed));if(d<rr)return d<rr*.55?SEA-2:SEA-1;if(d<rr+5)return Math.min(h,SEA+Math.floor((d-rr)/1.6))}return null}
window.col=col=function(x,z){const c=_pcol(x,z);if(!PW.ready)return c;const k=PK(x,z);const m=PW.modc.get(k);if(m)return m;let h=c.h;const g=PW.grad.get(k);if(g){h=g.h;/* levelling a trail never digs dry ground down into the water (that flooded stretches of shoreline trail) */if(c.h>=SEA&&h<SEA)h=SEA}const ph=pondH(x,z,h);if(ph!=null)h=ph;else{const sh=springH(x,z,h);if(sh!=null)h=sh}if(h===c.h)return c;const o=Object.assign({},c,{h});if(ph!=null&&ph<SEA){o.pond=1}PW.modc.set(k,o);if(PW.modc.size>700000)PW.modc.clear();return o};
const HSDONE=new Set();
function flattenHotspot(h){/* where several trails meet: a broad, level clearing, eased out into the land round it */const key=Math.round(h.x)+','+Math.round(h.z);if(HSDONE.has(key))return;HSDONE.add(key);
 let sum=0,n=0;for(let dz=-9;dz<=9;dz+=3)for(let dx=-9;dx<=9;dx+=3){const c=baseCol(Math.floor(h.x+dx),Math.floor(h.z+dz));if(c.h<SEA)continue;sum+=c.h;n++}if(!n)return;const tgt=Math.round(sum/n);
 for(let dz=-20;dz<=20;dz++)for(let dx=-20;dx<=20;dx++){const cx=Math.floor(h.x)+dx,cz=Math.floor(h.z)+dz,d=Math.hypot(dx,dz);if(d>20)continue;const bc=baseCol(cx,cz);if(bc.h<SEA||bc.ford)continue;if(Math.abs(tgt-bc.h)>8)continue;
  const f=d<=9?1:1-(d-9)/11,ff=f*f*(3-2*f),nh=Math.round(bc.h+(tgt-bc.h)*ff);const k=PK(cx,cz);PW.grad.set(k,{d:-1+d/30,h:nh});PW.modc.delete(k)}}
function gradeAround(x,z,R){pwInit();if(!PW.ready)return;try{for(const h of HOTSPOTS)if(Math.abs(h.x-x)<R+30&&Math.abs(h.z-z)<R+30)flattenHotspot(h)}catch(e){}const n=Math.ceil(R/32),cx=Math.floor(x/32),cz=Math.floor(z/32);for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++){const L_=PW.segGrid.get((cx+a)*100003+cz+b);if(!L_)continue;for(const[T,i]of L_)gradeSeg(T,i)}}

/* ---------- 3: water bodies and their drinking places ---------- */
const SPG=new Map();function spotsIn(gx,gz){return SPG.get(gx*100003+gz)||[]}
function addSpot(s){if(!s.spring&&s.slots){s.stones=s.slots.map(sl=>({x:sl[0]-(s.nx||0)*.75,z:sl[1]-(s.nz||0)*.75,a:Math.atan2(s.nx||0,s.nz||1)}));const xs=s.stones.map(q=>q.x),zs=s.stones.map(q=>q.z);if(typeof pwRegen==='function')setTimeout(()=>pwRegen(Math.min(...xs)-2,Math.min(...zs)-2,Math.max(...xs)+2,Math.max(...zs)+2),0)}DRINK.list=DRINK.list||[];DRINK.list.push(s);const gx=Math.floor(s.x/40),gz=Math.floor(s.z/40),k=gx*100003+gz;if(!DRINK.grid.has(k))DRINK.grid.set(k,s);let L_=SPG.get(k);if(!L_)SPG.set(k,L_=[]);L_.push(s)}
window.drinkSpots=drinkSpots=function(){return DRINK.list||[]};
window.drinkNear=drinkNear=function(x,z,R){let b=null,bd=R;const n=Math.ceil(R/40),cx=Math.floor(x/40),cz=Math.floor(z/40);for(let a=-n;a<=n;a++)for(let c=-n;c<=n;c++)for(const s of spotsIn(cx+a,cz+c)){const d=Math.hypot(s.x-x,s.z-z);if(d<bd){bd=d;b=s}}return b};
/* open water that isn't the sea (shallow inland lakes can carry the sea's biome, so go by depth too) */const isWet=(x,z)=>{const c=col(Math.floor(x),Math.floor(z));return c.h<SEA&&!c.ford&&!(c.b===BIO.OC&&c.h<SEA-5)};
function floodBody(sx,sz){const G=2,start=[Math.floor(sx/G),Math.floor(sz/G)];const k0=start[0]*100003+start[1];if(PW.bodyCell.has(k0))return null;const B={id:PW.bodies.length,cells:[],shore:[]};PW.bodies.push(B);
 const Q=[start];PW.bodyCell.set(k0,B.id);while(Q.length&&B.cells.length<5000){const[cx,cz]=Q.shift();B.cells.push([cx,cz]);let land=0;for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+dx,nz=cz+dz,k=nx*100003+nz;if(PW.bodyCell.has(k))continue;if(isWet(nx*G+1,nz*G+1)){PW.bodyCell.set(k,B.id);Q.push([nx,nz])}else land++}if(land)B.shore.push([cx*G+1,cz*G+1])}
 B.big=B.cells.length>=5000;return B}
/* how good is this bit of bank? returns a drinking place or null */
const JRC={};function JR(t){JRC[t]=(JRC[t]||0)+1;return null}
function judgeShore(wx,wz){/* which way is the land? look out at a few distances */let nx=0,nz=0;for(const rr of[2.5,4,6])for(let a=0;a<16;a++){const ux=Math.cos(a*.3927),uz=Math.sin(a*.3927);if(!isWet(wx+ux*rr,wz+uz*rr)){nx+=ux;nz+=uz}}const L=Math.hypot(nx,nz);if(L<1)return JR('norm');nx/=L;nz/=L;
 /* the water's edge along that line, then the standing place just up the bank */let ex=wx,ez=wz;for(let k=0;k<8&&isWet(ex+nx,ez+nz);k++){ex+=nx;ez+=nz}const sx=ex+nx*1.6,sz=ez+nz*1.6;const sc=col(Math.floor(sx),Math.floor(sz));if(sc.h<SEA||sc.h>SEA+2)return JR('bankh');const hs=sc.h;
 /* level, open ground to stand on (no cliff behind, no trees in the way) */for(let a=0;a<12;a++)for(const r of[1.5,3,4.5]){const qx=sx+Math.cos(a*.5236)*r,qz=sz+Math.sin(a*.5236)*r;const q=col(Math.floor(qx),Math.floor(qz));if(q.h>=SEA&&Math.abs(q.h-hs)>1)return JR('flat')}
 /* a simple, open place: no rising ground or cliff close behind, no crossing or bridge right there */for(let a=0;a<12;a++)for(const r of[9]){const q=col(Math.floor(sx+Math.cos(a*.5236)*r),Math.floor(sz+Math.sin(a*.5236)*r));if(q.h>hs+3)return JR('cliff')}
 try{if(typeof CARVE!=='undefined'){for(const F of CARVE.flist||[])if(Math.hypot((F.a[0]+F.b[0])/2-sx,(F.a[1]+F.b[1])/2-sz)<25)return JR('cross')}for(const C of (typeof crossings==='function'?crossings():[]))if(Math.hypot(C.ax-sx,C.az-sz)<25)return JR('bridge')}catch(e){}
 try{for(const t of trunksNear(sx,sz))if(Math.hypot(t.x-sx,t.z-sz)<t.r+1.5)return JR('tree')}catch(e){}
 /* room along the shore for a few to drink side by side */const tx=-nz,tz=nx,slots=[[sx,sz]];for(const dir of[1,-1])for(let k=1;k<=3;k++){const px=sx+tx*dir*k*1.7,pz=sz+tz*dir*k*1.7;const q=col(Math.floor(px),Math.floor(pz));if(q.h<SEA||Math.abs(q.h-hs)>1)break;let w=false;for(const r of[1,1.8,2.6])if(isWet(px-nx*r,pz-nz*r)){w=true;break}if(!w)break;slots.push([px,pz])}
 return{x:sx,z:sz,wx:ex-nx*.6,wz:ez-nz*.6,nx,nz,slots:slots.slice(0,6),cap:Math.min(6,slots.length)}}
function linkSpot(s,T0){/* the branch: from the nearest bit of trail, gently, to the drinking place — straight if it can be, otherwise winding over the easiest ground */let n=joinTrail({x:s.x,z:s.z},150),way=null;if(!n)return false;
 if(!walkable(s.x,s.z,n.x,n.z,1)){const near=trailNear(s.x,s.z,150);if(!near)return false;n=near;const pth=slopePath(n.x,n.z,s.x,s.z,30);if(!pth||pth.length<2)return false;way=pth}
 const P_=n.T.pts;let j=0,bd=1e9;for(let i=0;i<P_.length;i++){const d=(P_[i][0]-n.x)**2+(P_[i][1]-n.z)**2;if(d<bd){bd=d;j=i}}
 const len=Math.hypot(s.x-n.x,s.z-n.z);if(len<3&&!way){s.T=n.T;s.j=j;return true}
 /* the branch leaves the trail at a slant, the way a real game path does */const mx=n.x+(s.x-n.x)*.5+(s.nx||0)*len*.08,mz=n.z+(s.z-n.z)*.5+(s.nz||0)*len*.08;
 const T={pts:way?way.map(q=>[q[0],q[1]]).concat([[s.x,s.z]]):[[n.x,n.z],[mx,mz],[s.x,s.z]],kind:'prey',branch:1,zid:n.T.zid,id:ATRAILS.length,spk:null,sz:'m',sp:n.T.sp,_par:n.T.id};ATRAILS.push(T);
 for(let i=0;i+1<T.pts.length;i++){const[ax,az]=T.pts[i],[bx,bz]=T.pts[i+1];const L=Math.hypot(bx-ax,bz-az),k_=Math.max(1,Math.ceil(L/(ATC/2)));const seen=new Set();for(let t=0;t<=k_;t++){const cx=Math.floor((ax+(bx-ax)*t/k_)/ATC),cz2=Math.floor((az+(bz-az)*t/k_)/ATC),kc=cx*100003+cz2;if(seen.has(kc))continue;seen.add(kc);let Lc=ATGRID.get(kc);if(!Lc)ATGRID.set(kc,Lc=[]);Lc.push([ax,az,bx,bz,T])}}
 pwIndexTrail(T);n.T.links=null;s.T=T;s.j=T.pts.length-1;
 /* chunks already made along it redraw their trail marks */for(const c of CHUNKS.values()){const x0=c.cx*CH,z0=c.cz*CH;if(Math.min(s.x,n.x)-4<x0+CH&&Math.max(s.x,n.x)+4>x0&&Math.min(s.z,n.z)-4<z0+CH&&Math.max(s.z,n.z)+4>z0)c.tdecV=0}
 return true}
function bodySpots(B){if(B.done)return;B.done=1;const n=B.cells.length,want=n<150?1:n<700?2:Math.min(6,2+Math.floor(B.shore.length/70));
 const step=Math.max(1,Math.floor(B.shore.length/260)),C=[];for(let i=0;i<B.shore.length;i+=step){const[x,z]=B.shore[i];const s=judgeShore(x,z);if(!s)continue;const n_=joinTrail({x:s.x,z:s.z},150);if(!n_)continue;s.score=s.cap*2-n_.d/30;s.n=n_;C.push(s)}
 C.sort((a,b)=>b.score-a.score);const got=[];for(const s of C){if(s.cap<(n<150?2:3))continue;if(got.length>=want)break;if(got.some(o=>Math.hypot(o.x-s.x,o.z-s.z)<(n<700?20:45)))continue;if(drinkNear(s.x,s.z,40))continue;if(!linkSpot(s))continue;got.push(s);addSpot(s)}}
function processTrail(T){if(PW.baked||T.dead||PW.trailDone.has(T)||T.branch)return;PW.trailDone.add(T);const P_=T.pts;
 for(let i=0;i<P_.length;i++){const[x,z]=P_[i];for(let a=0;a<12;a++)for(const r of[6,12,20,30,42,56,75,100,130]){const wx=x+Math.cos(a*.5236)*r,wz=z+Math.sin(a*.5236)*r;if(!isWet(wx,wz))continue;const B=floodBody(wx,wz);if(B)bodySpots(B);break}}
 /* and where the trail runs dry for a long way: a spring, a little pool by the trail, so there's water every few hundred metres */
 let acc=200;for(let i=1;i<P_.length;i++){acc+=Math.hypot(P_[i][0]-P_[i-1][0],P_[i][1]-P_[i-1][1]);if(acc<300)continue;const[x,z]=P_[i];if(drinkNear(x,z,380)){acc=0;continue}if(makeSpring(T,i))acc=0}}
const SPR=new Map(),SPRL=[];
/* something new dug into ground that's already been made: that bit of land is remade */
function pwRegen(x0,z0,x1,z1){try{for(const [key,c] of [...CHUNKS]){const cx0=c.cx*CH,cz0=c.cz*CH;if(cx0>x1||cx0+CH<x0||cz0>z1||cz0+CH<z0)continue;unloadChunk(key,c)}}catch(e){console.error(e)}}
/* the pool's outline: a lopsided, wavering shape, never a circle */function springRR(p,a){const s=p.seed||0;return p.R*(1+.24*Math.sin(2*a+s)+.13*Math.sin(3*a+s*1.7)+.07*Math.cos(5*a+s*2.3))}
function springH(x,z,h){const L_=SPR.get(Math.floor(x/32)*100003+Math.floor(z/32));if(!L_)return null;for(const p of L_){const dx=x+.5-p.x,dz=z+.5-p.z,d=Math.hypot(dx,dz);if(d<springRR(p,Math.atan2(dz,dx))*.92)return p.h-1}return null}
function makeSpring(T,i){if(!T.pts[i])return false;try{gradeAround(T.pts[i][0],T.pts[i][1],50)}catch(e){}if(!T.pts[i]||T.dead)return false;const P_=T.pts,[x,z]=P_[i],[px,pz]=P_[Math.max(0,i-1)];let ux=x-px,uz=z-pz;const L=Math.hypot(ux,uz)||1;ux/=L;uz/=L;
 for(const side of[1,-1])for(const off of[7,9]){const cx=x-uz*side*off,cz=z+ux*side*off,R=2.3+h3(T.id*31+i,951,7)*1.1;const c0=col(Math.floor(cx),Math.floor(cz));if(c0.h<SEA+1||c0.ford)continue;if(typeof nearTown==='function'&&nearTown(cx,cz,30))continue;if(SPRL.some(p=>Math.hypot(p.x-cx,p.z-cz)<260))continue;
  let ok=true;for(let a=0;a<12&&ok;a++)for(const r of[1,R,R+1.2,R+2.6]){const q=col(Math.floor(cx+Math.cos(a*.5236)*r),Math.floor(cz+Math.sin(a*.5236)*r));if(q.h<SEA||Math.abs(q.h-c0.h)>(r>R+2?1:0)){ok=false;break}}if(!ok)continue;
  /* the drinking places round the rim, facing the trail side first */const p0={R,seed:h3(T.id*31+i,952,7)*6.28};const nx=(x-cx)/off,nz=(z-cz)/off,base=Math.atan2(nz,nx),slots=[];for(const da of[0,.55,-.55,1.1,-1.1,1.65]){const a=base+da,rr=springRR(p0,a)+1,sx=cx+Math.cos(a)*rr,sz=cz+Math.sin(a)*rr;const q=col(Math.floor(sx),Math.floor(sz));if(q.h===c0.h)slots.push([sx,sz])}if(!slots.length)continue;
  const p={x:cx,z:cz,R,seed:p0.seed,h:c0.h,b:c0.b,cold:c0.cold,id:SPRL.length};SPRL.push(p);for(let gx=Math.floor((cx-4)/32);gx<=Math.floor((cx+4)/32);gx++)for(let gz=Math.floor((cz-4)/32);gz<=Math.floor((cz+4)/32);gz++){const k=gx*100003+gz;let L_=SPR.get(k);if(!L_)SPR.set(k,L_=[]);L_.push(p)}PW.modc.clear();
  p.slots=slots;const s={x:slots[0][0],z:slots[0][1],wx:cx,wz:cz,nx,nz,slots,cap:slots.length,spring:p};s.T=T;s.j=i;
  /* if it's a few steps off, a little branch to it */if(off>4){const T2={pts:[[x,z],[(x+s.x)/2,(z+s.z)/2],[s.x,s.z]],kind:'prey',branch:1,zid:T.zid,id:ATRAILS.length,spk:null,sz:'m',sp:T.sp,_par:T.id};ATRAILS.push(T2);for(let q=0;q+1<3;q++){const[ax,az]=T2.pts[q],[bx,bz]=T2.pts[q+1];const kc=Math.floor((ax+bx)/2/ATC)*100003+Math.floor((az+bz)/2/ATC);let Lc=ATGRID.get(kc);if(!Lc)ATGRID.set(kc,Lc=[]);Lc.push([ax,az,bx,bz,T2])}pwIndexTrail(T2);T.links=null;s.T=T2;s.j=2}
  addSpot(s);pwRegen(cx-6,cz-6,cx+6,cz+6);return true}
 return false}
function processAround(x,z,R){pwInit();if(!PW.ready)return;const n=Math.ceil(R/32),cx=Math.floor(x/32),cz=Math.floor(z/32);const Ts=new Set();for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++){const L_=PW.segGrid.get((cx+a)*100003+cz+b);if(L_)for(const[T]of L_)Ts.add(T)}for(const T of Ts)processTrail(T)}

/* everything near a chunk is worked out before the chunk is made */
/* where trails meet or run side by side, each was graded on its own and the two can disagree: ease out any step
   of more than a block between neighbouring graded cells by averaging them with the ground around */
function relaxChunk(cx,cz){const x0=cx*CH-2,z0=cz*CH-2,x1=cx*CH+CH+2,z1=cz*CH+CH+2;const cells=[];for(let z=z0;z<z1;z++)for(let x=x0;x<x1;x++){if(PW.grad.has(PK(x,z)))cells.push([x,z])}if(!cells.length)return;
 for(let it=0;it<6;it++){let ch=0;for(const[x,z]of cells){const k=PK(x,z),g=PW.grad.get(k);const h=col(x,z).h;let mx=0,sum=0,n=0;for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const q=col(x+dx,z+dz);if(q.h<SEA)continue;const hq=q.h;if(dx||dz)mx=Math.max(mx,Math.abs(hq-h));sum+=hq;n++}
  if(mx>1&&n){const nh=Math.round(sum/n);if(nh!==g.h){g.h=nh;PW.modc.delete(k);ch++}}}if(!ch)break}}
{const _gc=genChunk;window.genChunk=genChunk=function(cx,cz){try{const x=cx*CH+CH/2,z=cz*CH+CH/2;gradeAround(x,z,40);processAround(x,z,70);relaxChunk(cx,cz)}catch(e){console.error(e)}const c=_gc(cx,cz);
  try{const x0=cx*CH,z0=cz*CH;const L_=SPR.get(Math.floor((x0+8)/32)*100003+Math.floor((z0+8)/32))||[];for(const p of L_){if(p.x<x0-6||p.x>=x0+CH+6||p.z<z0-6||p.z>=z0+CH+6)continue;c.objs=(c.objs||[]).filter(o=>!((o.t==='tree'||o.t==='bush'||o.t==='rock')&&Math.hypot(o.x-p.x,o.z-p.z)<p.R+3));/* the pool is real water, the same as every lake and river */{const d=c.d,I=(lx,y,lz)=>(y*CH+lz)*CH+lx;for(let lz=0;lz<CH;lz++)for(let lx=0;lx<CH;lx++){const wx=x0+lx,wz=z0+lz,dx=wx+.5-p.x,dz=wz+.5-p.z;if(Math.hypot(dx,dz)<springRR(p,Math.atan2(dz,dx))*.92){/* only where the hollow really holds it: dipped here, and walled by ground or more pool on every side */if(col(wx,wz).h!==p.h-1)continue;let held=true;for(const[ax,az]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=col(wx+ax,wz+az).h;if(q<p.h-1||q>p.h+1&&false){held=false;break}if(q===p.h-1){const ddx=wx+ax+.5-p.x,ddz=wz+az+.5-p.z;if(Math.hypot(ddx,ddz)>=springRR(p,Math.atan2(ddz,ddx))*.92){held=false;break}}}if(held)d[I(lx,p.h,lz)]=WATER}}}
   if(p.x>=x0&&p.x<x0+CH&&p.z>=z0&&p.z<z0+CH)c.objs.push({t:'spring',x:p.x,y:p.h+1,top:p.h+1,z:p.z,R:p.R,seed:p.seed,v:p.id,cold:p.cold,slots:p.slots})}}catch(e){console.error(e)}
  try{const x0=cx*CH,z0=cz*CH;for(let gx=Math.floor((x0-4)/40);gx<=Math.floor((x0+CH+4)/40);gx++)for(let gz=Math.floor((z0-4)/40);gz<=Math.floor((z0+CH+4)/40);gz++)for(const sp of spotsIn(gx,gz))for(const q of sp.stones||[]){if(q.x<x0||q.x>=x0+CH||q.z<z0||q.z>=z0+CH)continue;let hy=SEA;try{hy=col(Math.floor(q.x),Math.floor(q.z)).h}catch(e){}c.objs=c.objs||[];c.objs.push({t:'dstone',x:q.x,y:Math.max(SEA,hy)+1,top:Math.max(SEA,hy)+1,z:q.z,a:q.a,v:Math.round(q.x*7+q.z*13),cold:sp.cold})}}catch(e){console.error(e)}return c}}
{const _do=drawObj;window.drawObj=drawObj=function(o){if(o.t!=='spring'&&o.t!=='dstone')return _do(o);const rng=mkRng(o.v*977+3);X.reset();X.t(o.x,o.top??o.y,o.z);
  if(o.t==='dstone'){/* a flat, worn drinking stone at the water's edge: one per animal */const St=cc(o.cold?'#9a9ea2':'#8c867a'),St2=lit(St,1.12);X.r(1,o.a||0);blob(0,-.12,0,.42,.16,.32,St,rng()*1e4,.25);blob(.04,-.02,.02,.32,.05,.24,St2,rng()*1e4,.2);if(!o.cold&&rng()<.5)blob(-.2,-.04,.1,.12,.05,.1,cc('#5a7a3a'),rng()*1e4,.2);return}
  /* a spring pool: water in a lopsided stony hollow, darker where it's deep, pebbles, moss and reeds round the rim */
  const Wc=cc(o.cold?'#8ab4c8':'#4a7f98'),Wd=cc(o.cold?'#7aa4b8':'#3c6c86'),Sh=cc(o.cold?'#b8c0c4':'#8a7a5e'),St=cc('#8a8478'),St2=cc('#a09a8e'),Ms=cc('#5a7a3a');const p={R:o.R,seed:o.seed||0},N=22,y=-.2;
  const ring=k=>{const a=k/N*TAU;return a};
  /* pebbles and the odd bigger stone, never evenly spaced */for(let i=0;i<16;i++){const a=rng()*TAU,r=springRR(p,a)+.2+rng()*.6;const big=rng()<.25;blob(Math.cos(a)*r,-.08,Math.sin(a)*r,big?.3:.12+rng()*.08,big?.18:.06,big?.26:.1+rng()*.06,rng()<.5?St:St2,rng()*1e4,.3);if(big&&!o.cold&&rng()<.6)blob(Math.cos(a)*r,.05,Math.sin(a)*r,.2,.04,.18,Ms,rng()*1e4,.2)}
  if(!o.cold)for(let i=0;i<14;i++){const a=rng()*TAU,r=springRR(p,a)*(.85+rng()*.3);X.push();X.t(Math.cos(a)*r,-.15,Math.sin(a)*r);for(let b=0;b<3;b++){X.push();X.r(0,(rng()-.5)*.35);X.r(2,(rng()-.5)*.35);box(-.012,0,-.012,.012,.45+rng()*.45,.012,cc(b%2?'#4a6a2a':'#5e7a34'));X.pop()}X.pop()}
  /* a stone at each place an animal drinks */for(const sl of o.slots||[]){const dx=sl[0]-o.x,dz=sl[1]-o.z,a=Math.atan2(dz,dx),r=springRR(p,a)+.25;X.push();X.t(Math.cos(a)*r,0,Math.sin(a)*r);X.r(1,-a);blob(0,-.1,0,.3,.14,.22,St2,rng()*1e4,.22);blob(.02,0,0,.22,.04,.16,lit(St2,1.12),rng()*1e4,.18);X.pop()}}}

/* the old spot finder is retired; routes use the trail each place is joined to */
window.spotTrail=spotTrail=function(s){return s.T||null};
window.tSpots=tSpots=function(T){if(!T.spots2){T.spots2=[]}if(T._sv!==(DRINK.list||[]).length){T._sv=(DRINK.list||[]).length;T.spots2=(DRINK.list||[]).filter(s=>s.T===T)}return T.spots2};

/* ---------- 4: animals start out on or beside a trail ---------- */
{const _eh=ecoHerd;window.ecoHerd=ecoHerd=function(k,n,x,z){const A=ANIM[k];if(A&&!A.aq&&!A.flyer&&!A.shore&&k!=='seal'&&typeof joinTrail==='function'){try{gradeAround(x,z,40);const t=joinTrail({x,z},160);if(t){x=Math.round(t.x+(Math.random()-.5)*3);z=Math.round(t.z+(Math.random()-.5)*3)}else if(!ANIM[k].legend&&!window.__forceSpawn)return null}catch(e){}}return _eh(k,n,x,z)}}

/* ======================================================================
   THE TRAIL WALKER — one calm, steady controller for herds going about their day.
   The leader walks the trail point to point, taking junctions now and then; the rest follow in single file on its
   footsteps (not cutting corners into trees). Now and then the herd steps off to browse a few metres away, then comes
   back to the exact place it left and carries on. When thirsty it follows the trails to the nearest drinking place,
   lines up along the bank, drinks, and walks back to the trail. It hands over to the old behaviour only for fleeing,
   fighting, hunting and feeding — and afterwards rejoins the nearest trail it can walk to.
   ====================================================================== */
const TW_SPECIAL=new Set(['wolfhunt','bearfish','bearfam','bearfight','wolves']);
function twOK(g,m){const A=ANIM[m.k];return A&&!A.aq&&!A.flyer&&!A.shore&&!A.legend&&m.k!=='seal'&&!TW_SPECIAL.has(g.kind)&&!g.hunter&&(g.state==='travel'||g.state==='graze')&&!m.tgt&&!m.calm}
function twLink(T,j){const L=tLinks(T).filter(l=>Math.abs(l.at-j)<=1);return L.length?L[Math.floor(Math.random()*L.length)]:null}
function twStart(g,lead,now){let n=joinTrail(lead,160,true)||joinTrail(lead,160);const D=g._danger&&now<g._danger.until?g._danger:null;
 if(D&&n&&Math.hypot(n.x-D.x,n.z-D.z)<70){/* not back towards whatever chased it off: the nearest bit of trail well away from it */let best=null;const cx=Math.floor(lead.x/ATC),cz=Math.floor(lead.z/ATC);for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++){const G=ATGRID.get((cx+a)*100003+cz+b);if(!G)continue;for(const[ax,az,bx,bz,T]of G){if(T.branch||T.dead||T.kind==='road')continue;for(const[px,pz]of[[ax,az],[(ax+bx)/2,(az+bz)/2],[bx,bz]]){const dd=Math.hypot(px-D.x,pz-D.z),dl=Math.hypot(px-lead.x,pz-lead.z);if(dd<70||dl>170)continue;const sc=dl-dd*.5;if(!best||sc<best.sc)best={sc,T,x:px,z:pz,d:dl}}}}if(best&&walkable(lead.x,lead.z,best.x,best.z))n=best}if(!n)return false;const P_=n.T.pts,j=nearIdx(n.T,n.x,n.z);const dir=j<=0?1:j>=P_.length-1?-1:Math.random()<.5?1:-1;
 g.tw={mode:'join',T:n.T,j,dir,route:[[n.x,n.z]],ri:0,crumbs:[[lead.x,lead.z]],until:0,nextDrink:now+5000+Math.random()*10000,last:now};
 if(D){const P2=n.T.pts,a2=P2[Math.max(0,j-1)],b2=P2[Math.min(P2.length-1,j+1)];g.tw.dir=Math.hypot(b2[0]-D.x,b2[1]-D.z)>=Math.hypot(a2[0]-D.x,a2[1]-D.z)?1:-1;if(j<=0)g.tw.dir=1;if(j>=P2.length-1)g.tw.dir=-1}return true}
function twOffPoint(lead){/* somewhere to browse, a few steps off the trail, that can be walked to and back */for(let k=0;k<10;k++){const a=lead.yaw+(Math.random()<.5?1:-1)*(1.1+Math.random()*.9),r=6+Math.random()*9,x=lead.x-Math.sin(a)*r,z=lead.z-Math.cos(a)*r;
  if(!walkable(lead.x,lead.z,x,z))continue;let clear=true;try{for(let f=.25;f<=1&&clear;f+=.25){const px=lead.x+(x-lead.x)*f,pz=lead.z+(z-lead.z)*f;for(const t of trunksNear(px,pz))if(Math.hypot(t.x-px,t.z-pz)<t.r+1){clear=false;break}}}catch(e){}if(clear)return[x,z]}return null}
function twLeadTarget(g,m,now,dt){const W=g.tw;const thirsty=g.mem.some(q=>q.alive&&(q.thirst??100)<35);
 const follow=(f)=>{/* walk the current route */while(W.ri<W.route.length&&Math.hypot(W.route[W.ri][0]-m.x,W.route[W.ri][1]-m.z)<1.8)W.ri++;if(W.ri>=W.route.length)return null;const p=W.route[W.ri];return[p[0],p[1],f]};
 if(thirsty&&now>W.nextDrink&&!W.mode.startsWith('drink')&&(W.mode!=='join'||drinkSpots().some(s_=>Math.hypot(s_.x-m.x,s_.z-m.z)<55))){const r=drinkRoute(m.x,m.z,320);if(r&&r.path){W.mode='drink';W.route=r.path.concat([[r.s.x,r.s.z]]);W.ri=0;W.spot=r.s;W.back=null}else W.nextDrink=now+30000}
 /* nothing may hang: a leg that takes far too long is given up */if(W.mode!==W._m){W._m=W.mode;W._t=now}const age=now-W._t;
 if((W.mode==='explore'&&!W.until||W.mode==='return'||W.mode==='join')&&age>25000){if(W.mode==='explore'){W.mode='return';W.route=[W.back];W.ri=0}else{const n=joinTrail(m,60);if(n){W.T=n.T;W.j=nearIdx(n.T,n.x,n.z)}W.mode='trail'}}
 if(W.mode==='drink'&&age>240000){W.mode='trail';W.nextDrink=now+30000}
 switch(W.mode){
  case'join':{const t=follow(.6);if(t)return t;W.mode='trail';return null}
  case'trail':{if(W.T.branch){/* walking a water branch without being thirsty: back to the main trail */W.mode='return';W.toMain=1;W.route=[W.T.pts[0]];W.ri=0;return null}const P_=W.T.pts;let p=P_[W.j];if(Math.hypot(p[0]-m.x,p[1]-m.z)<2){/* reached a point: on along the trail, sometimes down a side trail */const lk=Math.random()<.18?twLink(W.T,W.j):null;
     if(lk&&!lk.U.branch){W.T=lk.U;W.j=lk.uj;const n=lk.U.pts.length;W.dir=lk.uj<=0?1:lk.uj>=n-1?-1:Math.random()<.5?1:-1}
     else{const D=g._danger&&now<g._danger.until?g._danger:null;if(D){const nx_=W.T.pts[W.j+W.dir];if(nx_&&Math.hypot(nx_[0]-D.x,nx_[1]-D.z)<Math.hypot(m.x-D.x,m.z-D.z)&&Math.hypot(m.x-D.x,m.z-D.z)<150)W.dir=-W.dir}let nj=W.j+W.dir;if(nj<0||nj>=P_.length){const end=twLink(W.T,W.j);if(end&&!end.U.branch){W.T=end.U;W.j=end.uj;const n=end.U.pts.length;W.dir=end.uj<=0?1:end.uj>=n-1?-1:(Math.random()<.5?1:-1)}else{W.dir=-W.dir}nj=Math.max(0,Math.min(W.T.pts.length-1,W.j+W.dir))}W.j=nj}p=W.T.pts[W.j]}
   /* now and then: stop for a breather, or step off to browse */if(Math.random()<dt/80){W.mode='rest';W.until=now+8000+Math.random()*14000;return null}
   if(Math.random()<dt/100){const o=twOffPoint(m);if(o){W.mode='explore';W.back=[m.x,m.z];W.route=[o];W.ri=0;W.until=0;return[o[0],o[1],.4]}}
   return[p[0],p[1],.62]}
  case'rest':{if(now>W.until)W.mode='trail';return null}
  case'explore':{const t=follow(.4);if(t)return t;if(!W.until)W.until=now+6000+Math.random()*8000;if(now<W.until)return null;W.mode='return';W.route=[W.back];W.ri=0;return null}
  case'return':{const t=follow(.5);if(t)return t;if(W.toMain){W.toMain=0;const n=joinTrail(m,60,true);if(n){W.T=n.T;W.j=nearIdx(n.T,n.x,n.z);const P_=n.T.pts;W.dir=W.j<=0?1:W.j>=P_.length-1?-1:(Math.random()<.5?1:-1)}}W.mode='trail';return null}
  case'drink':{const t=follow(thirsty?1.05:.75);if(t)return t;W.mode='drinkAt';W.until=now+30000;return null}
  case'drinkAt':{if(now>W.until||g.mem.every(q=>!q.alive||(q.thirst??100)>95)){W.mode='return';W.nextDrink=now+60000;W.toMain=1;
     /* back up the water branch the way it came, all the way to the main trail — never on down some other branch */const B=W.spot&&W.spot.T;if(B&&B.branch){W.route=B.pts.slice().reverse().map(q=>[q[0],q[1]]);W.ri=0}else{const n=joinTrail(m,60,true);W.route=n?[[n.x,n.z]]:[];W.ri=0}}return null}}
 return null}
function twSlot(W,i){const s=W.spot;if(!s)return null;const sl=s.slots&&s.slots.length?s.slots[i%s.slots.length]:[s.x,s.z],back=s.slots?Math.floor(i/s.slots.length)*2.4:0;return[sl[0]+(s.nx||0)*back,sl[1]+(s.nz||0)*back]}
{const _em=ecoMove;window.ecoMove=ecoMove=function(m,dt,dp){const r=_em(m,dt,dp);const g=m.eco&&m.eco.g;const now=performance.now();if(g&&g.state==='flee'&&g.hunter){const h=g.hunter.mem&&g.hunter.mem.find(q=>q.alive);if(h)g._danger={x:h.x,z:h.z,until:now+90000}}if(!g||(m.fleeT||0)>now||!twOK(g,m)){if(g&&g.tw)g.tw.off=now;return r}
  const live=g.mem.filter(q=>q.alive),lead=live[0];if(!lead)return r;
  if(!g.tw||(g.tw.off||0)>g.tw.last||now-g.tw.last>1500){if(!twStart(g,lead,now)){return r}}
  const W=g.tw;W.last=now;W.off=0;g.state='travel';g.beh='tw';g.bt=1e9;g.nextDrink=now+1e9;m._tw=now;
  if(m===lead){const t=twLeadTarget(g,m,now,dt);W.lf=t?t[2]:0;const c=W.crumbs,lc=c[c.length-1];if(Math.hypot(m.x-lc[0],m.z-lc[1])>.7){c.push([m.x,m.z]);if(c.length>240)c.splice(0,40)}
   if(W.mode==='drinkAt'){const sl=twSlot(W,0);if(sl&&Math.hypot(sl[0]-m.x,sl[1]-m.z)>.5)return[sl[0],sl[1],.4];m.yaw=Math.atan2(-(W.spot.wx-m.x),-(W.spot.wz-m.z));m.drink=now;m.thirst=Math.min(100,(m.thirst??100)+dt*8);return null}
   return t}
  /* followers: in the leader's footsteps, a couple of body lengths apart */const i=live.indexOf(m);
  if(W.mode==='drinkAt'){const sl=twSlot(W,i);if(sl){const d=Math.hypot(sl[0]-m.x,sl[1]-m.z);if(d>.5)return[sl[0],sl[1],d>6?.8:.45];m.yaw=Math.atan2(-(W.spot.wx-m.x),-(W.spot.wz-m.z));m.drink=now;m.thirst=Math.min(100,(m.thirst??100)+dt*8);return null}}
  const c=W.crumbs,gap=Math.max(1.6,mobSize(lead)*1.6),k=Math.round(i*gap/.7);const p=c[Math.max(0,c.length-1-k)];const d=Math.hypot(p[0]-m.x,p[1]-m.z);
  if(d<.6||W.mode==='rest'||W.mode==='explore'&&W.until)return d>3?[p[0],p[1],.5]:null;/* keep pace with the leader, and a bit quicker to close a gap */const lf=Math.max(.58,W.lf||.6);return[p[0],p[1],d>5?lf*1.3:d>2.5?lf*1.1:lf]}}
/* the controller's moods, for the labels (after spectate.js has loaded) */
setTimeout(function W(){if(typeof specDoing==="undefined")return setTimeout(W,50);const _sd=specDoing;window.specDoing=specDoing=function(m){const g=m.eco&&m.eco.g;const now=performance.now();if(g&&g.tw&&now-(m._tw||0)<600&&m.alive&&!m._eat&&!m._act&&!(m._stare&&now<m._stare)){const md=g.tw.mode;
  if(md==='drinkAt')return now-(m.drink||0)<800?'drinking':'going to drink';if(md==='return'&&g.tw.toMain)return'heading back to the main trail';return{join:'heading back to the trail',trail:'travelling (on a trail)',rest:'resting',explore:'wandering',return:'heading back to the trail',drink:'going to drink'}[md]||md}return _sd(m)}},0);


/* a herd animal on the trails that, for whatever reason, has made no headway for 3 s while it means to be going somewhere
   steps clear: straight towards where it's going, over whatever's in the way */
{const _mf=mobFrame;window.mobFrame=mobFrame=function(m,dt){const ox=m.x,oz=m.z;_mf(m,dt);if(!m.alive)return;const now=performance.now();if(now-(m._tw||0)>600||(m.fleeT||0)>now)return;
  /* blocked this frame (a ledge, a block, a branch)? then just walk on along the trail: the ground there is made walkable */
  {const t=m._twT;if(t&&Math.hypot(P.x-m.x,P.z-m.z)<135){const dx=t[0]-m.x,dz=t[1]-m.z,L=Math.hypot(dx,dz);const want=Math.min(L,(MSPD[m.k]||2)*(t[2]||.6)*.9*dt);const got=Math.hypot(m.x-ox,m.z-oz);
    if(L>.6&&got<want*.35){const nx=m.x+dx/L*(want-got),nz=m.z+dz/L*(want-got);let ok=true;try{const c=col(Math.floor(nx),Math.floor(nz));if(c.h<SEA&&!c.ford&&!iceAt(nx,nz))ok=false}catch(e){}
     if(ok){m.x=nx;m.z=nz;try{const th=typeof terrH==='function'?terrH(m.x,m.z):NaN;m.y=isNaN(th)?Math.max(SEA,col(Math.floor(m.x),Math.floor(m.z)).h)+1:th}catch(e){}{const ty=Math.atan2(-dx,-dz);let d_=((ty-m.yaw+Math.PI*3)%(Math.PI*2))-Math.PI;m.yaw+=d_*Math.min(1,dt*6)}m.spd=Math.max(m.spd||0,(MSPD[m.k]||2)*(t[2]||.6)*.9)}}}}
  const t=m._twT;const W=m._twp;if(!W||now-W.t>3000){if(W&&t&&Math.hypot(t[0]-m.x,t[1]-m.z)>2.2&&Math.hypot(m.x-W.x,m.z-W.z)<.6){const dx=t[0]-m.x,dz=t[1]-m.z,L=Math.hypot(dx,dz)||1,s=Math.min(L,1.2);m.x+=dx/L*s;m.z+=dz/L*s;try{m.y=Math.max(SEA,col(Math.floor(m.x),Math.floor(m.z)).h)+1}catch(e){}m.kvx=m.kvz=0}m._twp={x:m.x,z:m.z,t:now}}}}
{const _em=ecoMove;window.ecoMove=ecoMove=function(m,dt,dp){const r=_em(m,dt,dp);if(performance.now()-(m._tw||0)<600)m._twT=r?[r[0],r[1],r[2]]:null;return r}}

/* a touch fewer grazing animals about (the population box is already 640 × 640 round you); predators unchanged */
{const _pc=popCap;window.popCap=popCap=function(k,zid){const n=_pc(k,zid);const A=ANIM[k];if(!A||A.tm==='aggr'||A.aq||A.flyer)return n;return Math.max(1,Math.round(n*.7))}}

/* ======================================================================
   MEETINGS ON THE TRAIL — two groups coming face to face don't just walk through each other.
   Rivals (bears and bears, bears and wolves, wolves of different packs, big cats, two bull moose…) stop and size each other
   up: heads up, bears rear. Then either the weaker one backs off down the trail, or — if they're closely matched, or
   one is a mother with cubs — it comes to a fight. Grazers of different kinds give way: the smaller herd steps off the
   trail and waits for the bigger one to pass.
   ====================================================================== */
const MEET_GROUP=k=>['grizzly','brownbear','blackbear','polar','specbear','sunbear'].includes(k)?'bear':['wolf','manedwolf','wolverine'].includes(k)?'canid':['puma','jaguar','lynx','ocelot'].includes(k)?'cat':['moose','muskox','hcattle','tapir'].includes(k)?'bull':null;
function meetRel(a,b){const A=MEET_GROUP(a),B=MEET_GROUP(b);if(!A&&!B)return'yield';if(A&&B){if(A===B&&A==='bull'&&a!==b)return'yield';return'rival'}
 /* a predator meeting a grazer is a hunt, not a meeting (handled by the hunters); a bull meets a predator: standoff */
 if(A==='bull'||B==='bull')return'rival';return null}
function strength(g){let s=0;for(const q of g.mem)if(q.alive&&!q.cub)s+=(q.d&&q.d.lvl||10)*(q.grow||1);return s}
const MEETS=new Map();let MEETN=0;
setInterval(()=>{if(typeof P==='undefined'||PAUSED)return;const now=performance.now();const L=[];for(const g of ECO.groups){if(!g.tw||now-g.tw.last>800)continue;const m=g.mem.find(q=>q.alive);if(!m||!['trail','join','return','drink'].includes(g.tw.mode))continue;if(Math.abs(m.x-P.x)>180||Math.abs(m.z-P.z)>180)continue;L.push([g,m])}
 for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const[ga,a]=L[i],[gb,b]=L[j];if(ga===gb)continue;const d=Math.hypot(a.x-b.x,a.z-b.z);if(d>16)continue;ga._mid=ga._mid||++MEETN;gb._mid=gb._mid||++MEETN;const key=Math.min(ga._mid,gb._mid)+'|'+Math.max(ga._mid,gb._mid);if(now<(MEETS.get(key)||0))continue;MEETS.set(key,now+90000);
  const rel=meetRel(a.k,b.k);if(!rel)continue;
  const sa=strength(ga),sb=strength(gb),weak=sa<sb?ga:gb,strong=weak===ga?gb:ga,ratio=Math.min(sa,sb)/Math.max(sa,sb,1),mama=ga.mem.some(q=>q.mama)||gb.mem.some(q=>q.mama);
  for(const[g,o]of[[ga,b],[gb,a]]){g.tw.mode='standoff';g.tw.until=now+2500+Math.random()*2500;g.tw.foe=o;g.tw.rel=rel}
  weak.tw.after=rel==='yield'?'giveway':(ratio>.75||mama)&&Math.random()<(mama?.8:.5)?'fight':'backoff';strong.tw.after=weak.tw.after==='fight'?'fight':'wait';weak.tw.other=strong;strong.tw.other=weak;
  if(Math.hypot(a.x-P.x,a.z-P.z)<120&&rel==='rival')try{msg(`A ${ANIM[a.k].n.toLowerCase()} and a ${ANIM[b.k].n.toLowerCase()} have met on the trail…`,'#a40')}catch(e){}}},700);
{const _lt=twLeadTarget;window.twLeadTarget=twLeadTarget=function(g,m,now,dt){const W=g.tw;
  if(W.mode==='standoff'){const f=W.foe;if(f&&f.alive){const ty=Math.atan2(-(f.x-m.x),-(f.z-m.z));let d=((ty-m.yaw+Math.PI*3)%(Math.PI*2))-Math.PI;m.yaw+=d*Math.min(1,dt*4);if(MEET_GROUP(m.k)==='bear')m.rear=Math.max(0,Math.sin(now/600))*.55}
   if(now<W.until)return null;m.rear=0;const what=W.after||'wait';W.after=null;
   if(what==='fight'&&W.other&&W.other.mem.some(q=>q.alive)){const og=W.other;const t=10+Math.random()*12;for(const[a,b]of[[g,og],[og,g]]){a.state='fight';a.t=t;a.beh=null;const bm=b.mem.filter(q=>q.alive&&!q.cub);a.mem.forEach((q,i)=>{if(q.alive&&!q.cub){q.foe=bm[i%bm.length];q.calm=0}})}
    if(Math.hypot(m.x-P.x,m.z-P.z)<150)try{msg(`They fight!`,'#c00')}catch(e){}return null}
   if(what==='backoff'){/* turns tail and goes back the way it came, at a trot */W.dir=-W.dir;W.j=Math.max(0,Math.min(W.T.pts.length-1,W.j+W.dir));W.mode='trail';W.retreat=now+6000;for(const q of g.mem)if(q.alive){q.fleeT=now+2500;q.panX=f?f.x:m.x;q.panZ=f?f.z:m.z}return null}
   if(what==='giveway'){const o=twOffPoint(m);if(o){W.mode='explore';W.back=[m.x,m.z];W.route=[o];W.ri=0;W.until=0;W.giveway=now+12000;return[o[0],o[1],.5]}}
   W.mode='trail';return null}
  return _lt(g,m,now,dt)}}
setTimeout(function W(){if(typeof specDoing==="undefined")return setTimeout(W,50);const _sd=specDoing;window.specDoing=specDoing=function(m){const g=m.eco&&m.eco.g,now=performance.now();if(g&&g.tw&&now-(m._tw||0)<600){const W=g.tw;
  if(W.mode==='standoff'&&W.foe)return'facing off with a '+((ANIM[W.foe.k]||{}).n||W.foe.k).toLowerCase();if(W.retreat&&now<W.retreat)return'backing off';if(W.giveway&&now<W.giveway&&W.mode==='explore')return'giving way'}return _sd(m)}},50);

/* ======================================================================
   TIDYING THE NETWORK (done once, in the bake) — every loose end is looked at. A trail that just stops in the middle of
   nowhere is joined on to the nearest trail it can reach over easy ground; if it can't be, a short spur is trimmed back to
   the last junction, and a short scrap of trail going nowhere is removed altogether. Ends at water, at a herd hotspot or
   at another trail are left alone.
   ====================================================================== */
function otherNear(x,z,R,T){const cx=Math.floor(x/ATC),cz=Math.floor(z/ATC),rr=Math.ceil(R/ATC);let best=null;
 for(let a=-rr;a<=rr;a++)for(let b=-rr;b<=rr;b++){const G=ATGRID.get((cx+a)*100003+cz+b);if(!G)continue;for(const[ax,az,bx,bz,U]of G){if(U===T||U.dead||U.kind==='road')continue;const ex=bx-ax,ez=bz-az,l2=ex*ex+ez*ez||1;let t=((x-ax)*ex+(z-az)*ez)/l2;t=t<0?0:t>1?1:t;const px=ax+ex*t,pz=az+ez*t,d=Math.hypot(x-px,z-pz);if(d<=R&&(!best||d<best.d))best={U,x:px,z:pz,d}}}return best}
function trailLen(T){let L=0;for(let i=1;i<T.pts.length;i++)L+=Math.hypot(T.pts[i][0]-T.pts[i-1][0],T.pts[i][1]-T.pts[i-1][1]);return L}
function endOK(x,z,T){if(otherNear(x,z,10,T))return true;if(typeof nearTown==='function'&&nearTown(x,z,60))return true;try{for(const h of HOTSPOTS)if(Math.hypot(h.x-x,h.z-z)<30)return true}catch(e){}for(let a=0;a<12;a++)for(const r of[3,6,9]){const c=baseCol(Math.floor(x+Math.cos(a*.5236)*r),Math.floor(z+Math.sin(a*.5236)*r));if(c.h<SEA)return true}return false}
function tidyTrails(){const stats={joined:0,trimmed:0,removed:0};const changed=new Set();
 for(let pass=0;pass<2;pass++)for(const T of ATRAILS.slice()){if(T.dead||T.branch||T.kind==='road'||T.pts.length<2)continue;
  for(const end of[0,1]){const P_=T.pts,ei=end?P_.length-1:0,[ex,ez]=P_[ei];if(endOK(ex,ez,T))continue;
   /* 1: join it on to the nearest trail it can walk to */const tgt=otherNear(ex,ez,260,T);let done=false;
   if(tgt){let path=slopePath(ex,ez,tgt.x,tgt.z,40);if(!path||path.length<2)path=slopePath(ex,ez,tgt.x,tgt.z,90);if(path&&path.length>=2){let L=0;for(let i=1;i<path.length;i++)L+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);if(L<tgt.d*3+40){unindexTrail(T);const add=path.slice(1).concat([[tgt.x,tgt.z]]);T.pts=end?P_.concat(add):add.reverse().concat(P_);T._pmod=1;indexTrailGrid(T);tgt.U.links=null;changed.add(T);stats.joined++;done=true}}}
   if(done)continue;
   /* 2: trim a short spur back to its last junction */const n=T.pts.length;let k=-1,acc=0;for(let q=1;q<n;q++){const i=end?n-1-q:q,pi=end?i+1:i-1;acc+=Math.hypot(T.pts[i][0]-T.pts[pi][0],T.pts[i][1]-T.pts[pi][1]);if(otherNear(T.pts[i][0],T.pts[i][1],8,T)){k=i;break}}
   if(k>=0&&(end?k:n-1-k)>=1){unindexTrail(T);T.pts=end?T.pts.slice(0,k+1):T.pts.slice(k);T._pmod=1;indexTrailGrid(T);changed.add(T);stats.trimmed++;continue}
   /* 3: a trail with no junction anywhere along it that also dead-ends at the other end goes altogether */const oe=end?T.pts[0]:T.pts[T.pts.length-1];if(!endOK(oe[0],oe[1],T)||trailLen(T)<300){unindexTrail(T);T.dead=1;stats.removed++;break}}}
 for(const T of changed)if(!T.dead){T._graded=0;T._dq=null;T.cum=null;T._rr=T._wr=9;for(let i=0;i+1<T.pts.length;i++)PW.segDone.delete(T.id*100000+i);gradeTrail(T)}
 for(const U of ATRAILS)U.links=null;console.log('tidy',JSON.stringify(stats));return stats}

/* the player walks the trails without catching on every little terrace of the levelled ground (see the slope gate in ui.js) */
window.onGraded=(x,z)=>PW.grad.has(PK(Math.floor(x),Math.floor(z)));

/* the last word on loose ends: anything still stopping in the middle of nowhere is cut back to its last junction, or goes */
function finalPrune(){let trim=0,rm=0;const changed=new Set();for(const T of ATRAILS.slice()){if(T.dead||T.branch||T.kind==='road')continue;
  for(const end of[0,1]){if(T.dead)break;const P_=T.pts,e=end?P_[P_.length-1]:P_[0];if(endOK(e[0],e[1],T))continue;const n=P_.length;let k=-1;
   for(let q=1;q<n;q++){const i=end?n-1-q:q;if(otherNear(P_[i][0],P_[i][1],8,T)){k=i;break}}
   if(k>=0&&(end?k>=1:k<=n-2)){unindexTrail(T);T.pts=end?P_.slice(0,k+1):P_.slice(k);T._pmod=1;indexTrailGrid(T);changed.add(T);trim++}else{unindexTrail(T);T.dead=1;rm++}}}
 for(const T of changed)if(!T.dead){T._graded=0;T._dq=null;T.cum=null;T._rr=T._wr=9;gradeTrail(T)}for(const U of ATRAILS)U.links=null;console.log('prune',trim,rm)}

/* A water branch that climbs up a mountainside to a tarn or spring is a dead end up a hill. Where another trail can be
   reached from the top over walkable ground, carry the branch on to it so it becomes a through trail (the water is now a
   stop on the way, and animals have a reason to go over the top); otherwise it stays a branch. */
function throughBranches(){let n=0;const H=(x,z)=>baseCol(Math.floor(x),Math.floor(z)).h;
 for(const T of ATRAILS.slice()){if(T.dead||!T.branch||T.pts.length<2)continue;const a=T.pts[0],e=T.pts[T.pts.length-1];if(H(e[0],e[1])-H(a[0],a[1])<15)continue;
  let best=null;const cx=Math.floor(e[0]/ATC),cz=Math.floor(e[1]/ATC),rr=Math.ceil(250/ATC);
  for(let i=-rr;i<=rr;i++)for(let j=-rr;j<=rr;j++){const G=ATGRID.get((cx+i)*100003+cz+j);if(!G)continue;for(const[ax,az,bx,bz,U]of G){if(U===T||U.dead||U.branch||U.kind==='road'||U.id===T._par)continue;const ex=bx-ax,ez=bz-az,l2=ex*ex+ez*ez||1;let t=((e[0]-ax)*ex+(e[1]-az)*ez)/l2;t=t<0?0:t>1?1:t;const px=ax+ex*t,pz=az+ez*t,d=Math.hypot(e[0]-px,e[1]-pz);
    /* must actually be across/over the top, not back down where the branch came from */if(d<25||Math.hypot(px-a[0],pz-a[1])<60)continue;if(d<=250&&(!best||d<best.d))best={U,x:px,z:pz,d}}}
  if(!best)continue;let path=null;try{path=slopePath(e[0],e[1],best.x,best.z,40)||slopePath(e[0],e[1],best.x,best.z,90)}catch(x){}if(!path||path.length<2)continue;
  let L=0;for(let i=1;i<path.length;i++)L+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);if(L>best.d*2.5+40)continue;
  unindexTrail(T);T.pts=T.pts.concat(path.slice(1),[[best.x,best.z]]);T.branch=0;T._pmod=1;T._graded=0;T._dq=null;T.cum=null;T._rr=T._wr=9;indexTrailGrid(T);best.U.links=null;n++}
 for(const U of ATRAILS)U.links=null;console.log('through-branches',n);return n}

/* A main trail must never run straight through a pond or a spring (they're raised water, not river, so they get no
   stepping stones). Where one does, the trail is bent round the water's edge, a couple of metres back from it. */
function detourBodies(){const bodies=[];for(const p of(PW.pondList||[]))bodies.push([p.x,p.z,p.R]);for(const p of(typeof SPRL!=='undefined'?SPRL:[]))bodies.push([p.x,p.z,p.R]);let n=0;
 for(const T of ATRAILS){if(T.dead||T.branch||T.kind==='road'||T.kind==='route')continue;let changed=false;
  for(let i=0;i+1<T.pts.length;i++){const[ax,az]=T.pts[i],[bx,bz]=T.pts[i+1];const ex=bx-ax,ez=bz-az,l2=ex*ex+ez*ez||1;
   for(const[cx,cz,R]of bodies){let t=((cx-ax)*ex+(cz-az)*ez)/l2;t=t<0?0:t>1?1:t;const px=ax+ex*t,pz=az+ez*t,d=Math.hypot(px-cx,pz-cz),RR=R+2.5;if(d>=R+1.2)continue;
    let nx=px-cx,nz=pz-cz,nl=Math.hypot(nx,nz);if(nl<.3){nx=-ez;nz=ex;nl=Math.hypot(nx,nz)}nx/=nl;nz/=nl;const L=Math.sqrt(l2),ux=ex/L,uz=ez/L;
    /* three points round the outside of the water: before, beside, after */const add=[[cx+(nx*.8-ux*.6)*RR,cz+(nz*.8-uz*.6)*RR],[cx+nx*RR,cz+nz*RR],[cx+(nx*.8+ux*.6)*RR,cz+(nz*.8+uz*.6)*RR]];
    unindexTrail(T);T.pts.splice(i+1,0,...add);T._pmod=1;changed=true;n++;
    try{for(const s_ of(DRINK.list||[]))if(s_.T===T&&s_.j>i)s_.j+=3}catch(e){}indexTrailGrid(T);i+=3;break}if(T.pts.length>4000)break}
  if(changed){T._graded=0;T._dq=null;T.cum=null;T._rr=T._wr=9;T.links=null;try{for(let i=0;i<T.pts.length+8;i++)PW.segDone.delete(T.id*100000+i)}catch(e){}}}
 for(const U of ATRAILS)U.links=null;console.log('detour-bodies',n);return n}

/* Big empty patches between trails feel wrong: find the emptiest open land (well away from any trail), and lay a new
   trail diagonally across it, from a trail on one side to a trail on the other, over walkable ground. Repeat until no
   patch is more than ~150 m from a trail (or nothing more can be done). */
function fillGaps(){const R=5000,G=40,nx=Math.ceil(2*R/G);const D=new Float32Array(nx*nx).fill(1e9);let made=0;const ST={edge:0,nopair:0,nopath:0,wet:0,long:0};
 const nearTrail=(x,z,lim)=>{const cx=Math.floor(x/ATC),cz=Math.floor(z/ATC),rr=Math.ceil(lim/ATC);let best=null;for(let a=-rr;a<=rr;a++)for(let b=-rr;b<=rr;b++){const Gs=ATGRID.get((cx+a)*100003+cz+b);if(!Gs)continue;for(const[ax,az,bx,bz,U]of Gs){if(U.dead||U.kind==='road')continue;const ex=bx-ax,ez=bz-az,l2=ex*ex+ez*ez||1;let t=((x-ax)*ex+(z-az)*ez)/l2;t=t<0?0:t>1?1:t;const px=ax+ex*t,pz=az+ez*t,d=Math.hypot(x-px,z-pz);if(d<=lim&&(!best||d<best.d))best={U,x:px,z:pz,d}}}return best};
 const land=(x,z)=>{try{const c=baseCol(Math.floor(x),Math.floor(z));return c.h>=SEA&&!(typeof nearTown==='function'&&nearTown(x,z,40))}catch(e){return false}};
 const score=()=>{for(let j=0;j<nx;j++)for(let i=0;i<nx;i++){const x=-R+i*G+G/2,z=-R+j*G+G/2;if(Math.abs(x)>4600||Math.abs(z)>4600||!land(x,z)){D[j*nx+i]=-1;continue}const n=nearTrail(x,z,320);D[j*nx+i]=n?n.d:320}};score();
 const bad=new Set();
 for(let it=0;it<1500&&made<220;it++){let bi=-1,bv=120;for(let k=0;k<D.length;k++)if(D[k]>bv&&!bad.has(k)){bv=D[k];bi=k}if(bi<0)break;{const x_=-R+(bi%nx)*G+G/2,z_=-R+Math.floor(bi/nx)*G+G/2;if(Math.abs(x_)>4600||Math.abs(z_)>4600){bad.add(bi);ST.edge++;continue}}
  const cx=-R+(bi%nx)*G+G/2,cz=-R+Math.floor(bi/nx)*G+G/2;
  /* look out in 8 directions for the nearest trail each way, then pick the best opposite pair, preferring diagonals */
  const hits=[];for(let a=0;a<8;a++){const ang=a/8*Math.PI*2+Math.PI/8,ux=Math.sin(ang),uz=Math.cos(ang);let h=null;for(let r=40;r<=650&&!h;r+=20){const x=cx+ux*r,z=cz+uz*r;const n=nearTrail(x,z,18);if(n)h={x:n.x,z:n.z,r,U:n.U}}hits.push(h)}
  let pair=null,pv=1e9;for(let a=0;a<8;a++)for(let c=a+3;c<=a+5;c++){const A=hits[a],B=hits[c%8];if(!A||!B||A.U===B.U&&Math.hypot(A.x-B.x,A.z-B.z)<200)continue;const v=A.r+B.r+(c-a===4?0:60);if(v<pv){pv=v;pair=[A,B]}}
  if(!pair){bad.add(bi);ST.nopair++;continue}const[A,B]=pair;let path=null;try{const p1=slopePath(A.x,A.z,cx,cz,50),p2=p1&&slopePath(cx,cz,B.x,B.z,50);if(p1&&p2)path=p1.concat(p2.slice(1))}catch(e){}
  if(!path){/* gentle enough to go straight across? */const L0=Math.hypot(B.x-A.x,B.z-A.z),n_=Math.ceil(L0/4);let ok=true,prev=null;const pp=[];for(let i=0;i<=n_;i++){const x=A.x+(B.x-A.x)*i/n_,z=A.z+(B.z-A.z)*i/n_;if(!land(x,z)){ok=false;break}const h=baseCol(Math.floor(x),Math.floor(z)).h;if(prev!=null&&Math.abs(h-prev)>2.2){ok=false;break}prev=h;if(i%3===0||i===n_)pp.push([x,z])}if(ok)path=pp}
  if(!path||path.length<2){bad.add(bi);ST.nopath++;continue}let L=0,wet=false;for(let i=1;i<path.length;i++){L+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);if(!land(path[i][0],path[i][1]))wet=true}
  if(wet||L>pv*1.8+80){bad.add(bi);if(wet)ST.wet++;else ST.long++;continue}
  const pts=[[A.x,A.z]].concat(path.slice(1,-1).map(q=>[q[0],q[1]]),[[B.x,B.z]]);const src=A.U;
  const T={pts,kind:'prey',zid:src.zid,id:ATRAILS.length,spk:null,sz:'m',sp:src.sp,w0:src.w0,_par:src.id};ATRAILS.push(T);indexTrailGrid(T);A.U.links=null;B.U.links=null;made++;
  /* refresh the emptiness map round the new trail */for(let j=0;j<nx;j++)for(let i=0;i<nx;i++){const k=j*nx+i;if(D[k]<0)continue;const x=-R+i*G+G/2,z=-R+j*G+G/2;if(Math.abs(x-cx)>700||Math.abs(z-cz)>700)continue;const n=nearTrail(x,z,320);D[k]=n?n.d:320}}
 for(const U of ATRAILS)U.links=null;
 for(let q=0;q<ATRAILS.length;q++){const T=ATRAILS[q];if(!T._graded&&!T.dead){for(let i=0;i+1<T.pts.length;i++)gradeSeg(T,i);gradeTrail(T)}}
 console.log('fill-gaps',made,JSON.stringify(ST));return made}
