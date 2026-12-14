/* ======================================================================
   MODEL VIEWER — a 100 × 100 m patch of grass to look at imported models.
   On foot: click to look around · WASD walk · Shift run · Space jump · V switches to flying
   Flying: WASD move · Space / E up · Shift / C / Q down · hold R fast · scroll changes speed
   1–9 jump to a model · L day / evening / night · F frame the nearest model · Esc frees the mouse
   Models come from models/*.js (window.MODELDATA): interleaved triangles [x,y,z, nx,ny,nz, u,v], feet at y=0,
   height 1, front facing +Z. Add one to VIEW below to place it.
   Rigged models come as a whole .glb (models/<name>.js holds it as base64): skinned on the GPU, animations sampled each
   frame. G steps each one through its own animations (its idles, then walking, then running); walking and running
   take them round a circle. The same model can be listed twice (VIEW anim: picks the animation it starts on;
   yawOff: turns a model whose front is not +Z, e.g. four-legged rigs that face +X).
   ====================================================================== */
(function(){
const VIEW=[
 {id:'ranger',n:'Ranger — Meshy texture',h:1.8},
 {id:'ranger_flat',n:'Ranger — flat colours',h:1.8},
 {id:'wanderer',n:'Hooded Wanderer — hand-painted',h:1.8},
 {id:'frostbound',n:'Frostbound Elder — rigged',h:1.8,x:7.5,walkR:3},
 {id:'wintersage',n:'Winter Sage — rigged',h:1.8,x:13.5,walkR:3},
 {id:'arcticelder',n:'Arctic Elder — idle A',h:1.8,x:19.5,walkR:3,anim:'Idle_4'},
 {id:'arcticelder',n:'Arctic Elder — idle B',h:1.8,x:25.5,walkR:3,anim:'Idle_7'},
 {id:'arcticflat',n:'Arctic Elder — solid colours',h:1.8,x:31.5,walkR:3,anim:'Idle_7'},
 {id:'grizzleforge',n:'Grizzleforge — rigged',h:1.2,x:-12,walkR:4,anim:'cattle_Fwalk',yawOff:-Math.PI/2},
];
const cvs=document.getElementById('gl'),ov=document.getElementById('ov'),g2=ov.getContext('2d');
const gl=cvs.getContext('webgl2',{antialias:true});if(!gl){document.body.innerHTML='<p style="color:#fff;padding:20px">WebGL2 is needed.</p>';return}
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
 const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}return{p,u}};
/* the same look as the game: sun shading on flat faces, warm ambient, distance haze */
const LIGHT=`uniform vec3 uSun,uSunC,uAmb,uFog;uniform float uFogF;
vec3 shade(vec3 c,vec3 n,float d){float s=max(0.,dot(n,uSun));vec3 l=c*(uAmb+uSunC*s);float f=clamp(d/uFogF,0.,1.);f=f*f;return mix(l,uFog,f);}`;
const PM=prog(`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aUV;
uniform mat4 uVP;uniform vec3 uCam,uPos;uniform vec2 uRot;uniform float uScale;out vec3 vN;out vec2 vUV;out float vD;
void main(){vec3 p=aP*uScale;float c=uRot.x,s=uRot.y;vec3 w=vec3(-c*p.x-s*p.z,p.y,s*p.x-c*p.z)+uPos;vN=vec3(-c*aN.x-s*aN.z,aN.y,s*aN.x-c*aN.z);vUV=aUV;vD=length(w-uCam);gl_Position=uVP*vec4(w,1.);}`,
`#version 300 es
precision highp float;uniform sampler2D uTex;${LIGHT}in vec3 vN;in vec2 vUV;in float vD;out vec4 o;
void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;o=vec4(shade(texture(uTex,vUV).rgb,n,vD),1.);}`);
/* skinned: up to 64 joints, 4 weights a vertex; same lighting */
const PK=prog(`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aUV;layout(location=3)in vec4 aJ;layout(location=4)in vec4 aW;
uniform mat4 uVP,uJ[64];uniform vec3 uCam,uPos;uniform vec2 uRot;uniform float uScale;out vec3 vN;out vec2 vUV;out float vD;
void main(){mat4 S=aW.x*uJ[int(aJ.x)]+aW.y*uJ[int(aJ.y)]+aW.z*uJ[int(aJ.z)]+aW.w*uJ[int(aJ.w)];vec3 p=(S*vec4(aP,1.)).xyz*uScale,q=mat3(S)*aN;
 float c=uRot.x,s=uRot.y;vec3 w=vec3(-c*p.x-s*p.z,p.y,s*p.x-c*p.z)+uPos;vN=vec3(-c*q.x-s*q.z,q.y,s*q.x-c*q.z);vUV=aUV;vD=length(w-uCam);gl_Position=uVP*vec4(w,1.);}`,
`#version 300 es
precision highp float;uniform sampler2D uTex;${LIGHT}in vec3 vN;in vec2 vUV;in float vD;out vec4 o;
void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;o=vec4(shade(texture(uTex,vUV).rgb,n,vD),1.);}`);
const PG=prog(`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;uniform mat4 uVP;uniform vec3 uCam;out vec3 vN,vC;out float vD;
void main(){vN=aN;vC=aC;vD=length(aP-uCam);gl_Position=uVP*vec4(aP,1.);}`,
`#version 300 es
precision highp float;${LIGHT}in vec3 vN,vC;in float vD;out vec4 o;void main(){o=vec4(shade(vC,normalize(vN),vD),1.);}`);
const PS=prog(`#version 300 es
const vec2 P[3]=vec2[3](vec2(-1,-1),vec2(3,-1),vec2(-1,3));out vec2 vP;void main(){vP=P[gl_VertexID];gl_Position=vec4(vP,.9999,1);}`,
`#version 300 es
precision highp float;uniform mat4 uIVP;uniform vec3 uSun,uTop,uHor;in vec2 vP;out vec4 o;
void main(){vec4 a=uIVP*vec4(vP,1,1);vec3 d=normalize(a.xyz/a.w);float h=max(d.y,0.);vec3 c=mix(uHor,uTop,pow(h,.55));float s=max(dot(d,uSun),0.);c+=vec3(1.,.85,.6)*(pow(s,400.)*2.+pow(s,8.)*.18);o=vec4(c,1);}`);
/* blob shadow under each model */
const PB=prog(`#version 300 es
layout(location=0)in vec2 aP;uniform mat4 uVP;uniform vec3 uPos;uniform float uR;out vec2 vP;void main(){vP=aP;gl_Position=uVP*vec4(uPos+vec3(aP.x*uR,.02,aP.y*uR),1.);}`,
`#version 300 es
precision highp float;in vec2 vP;out vec4 o;void main(){float d=length(vP);o=vec4(0,0,0,.32*smoothstep(1.,.2,d));}`);
const BVAO=gl.createVertexArray();gl.bindVertexArray(BVAO);{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,8,0)}
/* ---------- the grass patch: 100 × 100 m of gently uneven low-poly ground, a dirt square in the middle ---------- */
const hsh=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)};
const GH=(x,z)=>{const e=Math.max(Math.abs(x),Math.abs(z));const edge=e>40?-(e-40)*.06:0;return (Math.sin(x*.21)*Math.cos(z*.17)*.25+Math.sin(x*.07+z*.05)*.35)*(Math.hypot(x,z)<14?.15:1)+edge};
let GN=0;{const S=2,N=50,v=[];const col=(x,z)=>{const r=hsh(Math.floor(x),Math.floor(z));if(Math.hypot(x,z)<3.2)return[.42+r*.04,.35+r*.03,.25];return r<.5?[.30+r*.05,.43+r*.04,.21]:[.33+r*.04,.46+r*.04,.22]};
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){const x0=-50+i*S,z0=-50+j*S,x1=x0+S,z1=z0+S;const q=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]].map(([x,z])=>[x,GH(x,z),z]);
  for(const t of((i+j)%2?[[0,1,2],[0,2,3]]:[[0,1,3],[1,2,3]])){const a=q[t[0]],b=q[t[1]],c=q[t[2]];const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const L=Math.hypot(...n);n=n.map(k=>k/L);if(n[1]<0)n=n.map(k=>-k);
   const cx=(a[0]+b[0]+c[0])/3,cz=(a[2]+b[2]+c[2])/3,C=col(cx,cz);for(const p of[a,b,c])v.push(...p,...n,...C)}}
 /* a few tufts so the grass has some scale */for(let k=0;k<900;k++){const x=(hsh(k,1)-.5)*96,z=(hsh(k,2)-.5)*96;if(Math.hypot(x,z)<7)continue;const y=GH(x,z),r=.12+hsh(k,3)*.1,hgt=.25+hsh(k,4)*.35,a0=hsh(k,5)*6.28,C=[.26+hsh(k,6)*.06,.40+hsh(k,7)*.06,.18];
  for(let s=0;s<3;s++){const a=a0+s*2.09,b=a+2.09,p0=[x+Math.cos(a)*r,y,z+Math.sin(a)*r],p1=[x+Math.cos(b)*r,y,z+Math.sin(b)*r],tp=[x+Math.cos(a+1.05)*r*.3,y+hgt,z+Math.sin(a+1.05)*r*.3];let n=[Math.cos(a+1.05),.4,Math.sin(a+1.05)];const L=Math.hypot(...n);n=n.map(q=>q/L);for(const p of[p0,p1,tp])v.push(...p,...n,...C)}}
 GN=v.length/9;var GVAO=gl.createVertexArray();gl.bindVertexArray(GVAO);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);[[0,3,0],[1,3,12],[2,3,24]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,36,o)})}
/* ---------- models ---------- */
/* ---------- .glb (glTF 2.0 binary): one skinned mesh, its skeleton and animations ---------- */
const m4=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const m4mul=(a,b)=>{const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o};
const trs=(t,q,s)=>{const[x,y,z,w]=q,x2=x+x,y2=y+y,z2=z+z,xx=x*x2,xy=x*y2,xz=x*z2,yy=y*y2,yz=y*z2,zz=z*z2,wx=w*x2,wy=w*y2,wz=w*z2;
 return[(1-(yy+zz))*s[0],(xy+wz)*s[0],(xz-wy)*s[0],0,(xy-wz)*s[1],(1-(xx+zz))*s[1],(yz+wx)*s[1],0,(xz+wy)*s[2],(yz-wx)*s[2],(1-(xx+yy))*s[2],0,t[0],t[1],t[2],1]};
function loadGLB(b64,alt){const bin=atob(b64),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);const dv=new DataView(u8.buffer);
 const jl=dv.getUint32(12,true),J=JSON.parse(new TextDecoder().decode(u8.subarray(20,20+jl))),bo=20+jl+8;
 const CT={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array},NC={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};
 const acc=i=>{const a=J.accessors[i],bv=J.bufferViews[a.bufferView],T=CT[a.componentType],n=NC[a.type],off=bo+(bv.byteOffset||0)+(a.byteOffset||0);
  if(bv.byteStride&&bv.byteStride!==n*T.BYTES_PER_ELEMENT)throw new Error('strided accessors are not supported');return{d:new T(u8.buffer.slice(off,off+a.count*n*T.BYTES_PER_ELEMENT)),n,c:a.count,a}};
 const pr=J.meshes[0].primitives[0],A=pr.attributes,P=acc(A.POSITION).d,UV=A.TEXCOORD_0!=null?acc(A.TEXCOORD_0).d:null,JN=A.JOINTS_0!=null?acc(A.JOINTS_0).d:null,WT=A.WEIGHTS_0!=null?acc(A.WEIGHTS_0):null,IX=pr.indices!=null?acc(pr.indices).d:null;
 const wn=WT?(WT.d instanceof Float32Array?1:WT.d instanceof Uint8Array?1/255:1/65535):1;
 /* triangle soup with flat normals, so it reads as faceted low-poly like the rest */
 let nt=(IX?IX.length:P.length/3)/3,out;let o=0;
 if(alt){/* solid-colour version: its own triangles (x,y,z,u,v,4 joints,4 weights), skeleton from the .glb */const bs=atob(alt.soup),ub=new Uint8Array(bs.length);for(let i=0;i<bs.length;i++)ub[i]=bs.charCodeAt(i);
  const S=new Float32Array(ub.buffer);nt=S.length/13/3;out=new Float32Array(nt*3*16);
  for(let t=0;t<nt;t++){const p=[0,1,2].map(k=>S.subarray((t*3+k)*13,(t*3+k)*13+3));const u=[p[1][0]-p[0][0],p[1][1]-p[0][1],p[1][2]-p[0][2]],v=[p[2][0]-p[0][0],p[2][1]-p[0][1],p[2][2]-p[0][2]];
   let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const L=Math.hypot(...n)||1;n=n.map(q=>q/L);
   for(let k=0;k<3;k++){const b=(t*3+k)*13;out.set(S.subarray(b,b+3),o);out.set(n,o+3);out.set(S.subarray(b+3,b+13),o+6);o+=16}}}
 else{out=new Float32Array(nt*3*16);
 for(let t=0;t<nt;t++){const id=[0,1,2].map(k=>IX?IX[t*3+k]:t*3+k);const p=id.map(i=>[P[i*3],P[i*3+1],P[i*3+2]]);const u=[p[1][0]-p[0][0],p[1][1]-p[0][1],p[1][2]-p[0][2]],v=[p[2][0]-p[0][0],p[2][1]-p[0][1],p[2][2]-p[0][2]];
  let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const L=Math.hypot(...n)||1;n=n.map(q=>q/L);
  for(let k=0;k<3;k++){const i=id[k];out.set(p[k],o);out.set(n,o+3);out[o+6]=UV?UV[i*2]:0;out[o+7]=UV?UV[i*2+1]:0;for(let j=0;j<4;j++){out[o+8+j]=JN?JN[i*4+j]:0;out[o+12+j]=WT?WT.d[i*4+j]*wn:(j?0:1)}o+=16}}}
 const M={n:nt*3,ready:0,J};M.vao=gl.createVertexArray();gl.bindVertexArray(M.vao);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,out,gl.STATIC_DRAW);
 [[0,3,0],[1,3,12],[2,2,24],[3,4,32],[4,4,48]].forEach(([l,n,of])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,64,of)});
 const pa=acc(A.POSITION).a;M.h=(pa.max[1]-pa.min[1])||1;M.y0=pa.min[1];
 /* skeleton */const N=J.nodes;M.par=new Array(N.length).fill(-1);N.forEach((nd,i)=>(nd.children||[]).forEach(c=>M.par[c]=i));
 M.order=[];const seen=new Set,visit=i=>{if(seen.has(i))return;if(M.par[i]>=0)visit(M.par[i]);seen.add(i);M.order.push(i)};N.forEach((_,i)=>visit(i));
 M.rest=N.map(nd=>({t:nd.translation||[0,0,0],r:nd.rotation||[0,0,0,1],s:nd.scale||[1,1,1],m:nd.matrix}));
 if(J.skins){const sk=J.skins[0];M.joints=sk.joints;const ib=acc(sk.inverseBindMatrices).d;M.ibm=M.joints.map((_,j)=>Array.from(ib.subarray(j*16,j*16+16)))}
 M.anims=(J.animations||[]).map(a=>{let dur=0;const ch=a.channels.map(c=>{const s=a.samplers[c.sampler],ti=acc(s.input).d,va=acc(s.output);dur=Math.max(dur,ti[ti.length-1]);return{node:c.target.node,path:c.target.path,t:ti,v:va.d,n:va.n,step:s.interpolation==='STEP'}});return{name:a.name||'anim',dur,ch}});
 M.ji=new Float32Array(64*16);
 if(alt){const img=new Image();img.onload=()=>{M.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,M.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);M.ready=1};img.src=alt.tex;return M}
 /* texture */const mat=J.materials&&J.materials[pr.material],ti=mat&&mat.pbrMetallicRoughness&&mat.pbrMetallicRoughness.baseColorTexture;
 if(ti){const im=J.images[J.textures[ti.index].source],bv=J.bufferViews[im.bufferView];const blob=new Blob([u8.subarray(bo+(bv.byteOffset||0),bo+(bv.byteOffset||0)+bv.byteLength)],{type:im.mimeType});
  const img=new Image();img.onload=()=>{M.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,M.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);M.ready=1};img.src=URL.createObjectURL(blob)}
 else{M.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,M.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([200,200,200,255]));M.ready=1}
 return M}
/* pose the skeleton at time t of animation a, fill M.ji with joint matrices */
function pose(M,a,t){const L=M.rest.map(r=>({t:r.t.slice(),r:r.r.slice(),s:r.s.slice(),m:r.m}));
 if(a){t%=a.dur||1;for(const c of a.ch){const T=c.t;let i=0;while(i<T.length-2&&T[i+1]<t)i++;const f=c.step||T.length<2?0:Math.max(0,Math.min(1,(t-T[i])/((T[i+1]-T[i])||1))),n=c.n;
  const A=Array.from(c.v.subarray(i*n,i*n+n)),B=T.length>1?Array.from(c.v.subarray((i+1)*n,(i+1)*n+n)):A;
  if(c.path==='rotation'){const d=A[0]*B[0]+A[1]*B[1]+A[2]*B[2]+A[3]*B[3],sg=d<0?-1:1;const q=A.map((x,k)=>x+(B[k]*sg-x)*f),l=Math.hypot(...q);L[c.node].r=q.map(x=>x/l)}
  else if(c.path==='translation'||c.path==='scale')L[c.node][c.path==='translation'?'t':'s']=A.map((x,k)=>x+(B[k]-x)*f)}}
 const G=new Array(L.length);for(const i of M.order){const l=L[i].m&&!a?L[i].m:trs(L[i].t,L[i].r,L[i].s);G[i]=M.par[i]>=0?m4mul(G[M.par[i]],l):l}
 M.joints.forEach((j,k)=>M.ji.set(m4mul(G[j],M.ibm[k]),k*16))}
function load(D){if(D.glb)return loadGLB(D.glb);if(D.soup)return loadGLB(MODELDATA[D.skinFrom].glb,D);const M={n:D.n,ready:0};const bin=atob(D.v),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
 M.vao=gl.createVertexArray();gl.bindVertexArray(M.vao);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(u8.buffer),gl.STATIC_DRAW);[[0,3,0],[1,3,12],[2,2,24]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,32,o)});
 const img=new Image();img.onload=()=>{M.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,M.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
  if(D.flat){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST)}else{gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);M.ready=1};img.src=D.tex;return M}
const LOADED={},loadOnce=id=>LOADED[id]||(LOADED[id]=load(MODELDATA[id]));
const SHOW=VIEW.filter(v=>window.MODELDATA&&MODELDATA[v.id]).map((v,i,a)=>Object.assign({},v,{x:v.x!=null?v.x:(i-(a.filter(q=>q.x==null).length-1)/2)*3,z:0,yaw:Math.PI,M:loadOnce(v.id),ai:0,at:0,th:0,cx:v.x||0,cz:-(v.walkR||0)}));
/* ---------- camera ---------- */
const C={x:0,y:1.7,z:6,yaw:0,pitch:-.08,spd:4,vy:0};const K={};let LOCK=false,LT=0,FLY=false;
const LIGHTS=[{n:'Day',sun:[.45,.8,.4],sc:[.72,.66,.56],amb:[.5,.5,.55],top:[.32,.52,.82],hor:[.72,.8,.86],fog:[.72,.8,.86]},
 {n:'Evening',sun:[.8,.22,.3],sc:[.9,.55,.33],amb:[.4,.36,.42],top:[.26,.32,.55],hor:[.95,.66,.45],fog:[.82,.62,.5]},
 {n:'Night',sun:[-.3,.6,.4],sc:[.28,.34,.5],amb:[.16,.18,.28],top:[.03,.05,.12],hor:[.1,.13,.22],fog:[.08,.1,.17]}];
addEventListener('keydown',e=>{K[e.code]=1;if(e.code==='KeyV'){FLY=!FLY;C.vy=0}if(e.code==='KeyL')LT=(LT+1)%LIGHTS.length;if(e.code==='KeyG')for(const m of SHOW)if(m.M.anims&&m.M.anims.length){m.ai=(m.ai+1)%animList(m).length;m.at=0}if(/^Digit[1-9]$/.test(e.code)){const m=SHOW[+e.code.slice(5)-1];if(m)frame(m)}if(e.code==='KeyF'){let b=null,bd=1e9;for(const m of SHOW){const d=Math.hypot(m.x-C.x,m.z-C.z);if(d<bd){bd=d;b=m}}if(b)frame(b)}if(e.code==='Space')e.preventDefault()});
addEventListener('keyup',e=>{K[e.code]=0});
cvs.addEventListener('click',()=>cvs.requestPointerLock());document.addEventListener('pointerlockchange',()=>{LOCK=document.pointerLockElement===cvs});
addEventListener('mousemove',e=>{if(!LOCK)return;C.yaw-=e.movementX*.0025;C.pitch=Math.max(-1.5,Math.min(1.5,C.pitch-e.movementY*.0025))});
addEventListener('wheel',e=>{C.spd=Math.max(.5,Math.min(40,C.spd*(e.deltaY>0?.85:1.18)))},{passive:true});
/* each rigged model cycles through its own animations with G: its idles first, then walking, then running */
const ANIMSP=a=>/run/i.test(a.name)?3.6:/walk/i.test(a.name)?1.35:0;
const animList=m=>{if(!m._al){const A=m.M.anims.slice().sort((a,b)=>ANIMSP(a)-ANIMSP(b));m._al=A;const k=m.anim?A.findIndex(a=>a.name===m.anim):0;m.ai=k<0?0:k}return m._al};
const animOf=m=>{const A=animList(m);return A[m.ai%A.length]};
function frame(m){const d=m.h*1.6;C.x=m.x;C.z=m.z+d;C.y=m.h*.6;C.yaw=0;C.pitch=-.05}
/* ---------- matrices ---------- */
const persp=(f,a,n,fa)=>{const t=1/Math.tan(f/2);return[t/a,0,0,0,0,t,0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0]};
const mul=(a,b)=>{const o=new Array(16).fill(0);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)o[j*4+i]+=a[k*4+i]*b[j*4+k];return o};
function view(){const cy=Math.cos(C.yaw),sy=Math.sin(C.yaw),cp=Math.cos(C.pitch),sp=Math.sin(C.pitch);const f=[-sy*cp,sp,-cy*cp],r=[cy,0,-sy],u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]];
 return[r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-(r[0]*C.x+r[1]*C.y+r[2]*C.z),-(u[0]*C.x+u[1]*C.y+u[2]*C.z),f[0]*C.x+f[1]*C.y+f[2]*C.z,1]}
function inv(m){const a=m,b=new Array(16);const s0=a[0]*a[5]-a[4]*a[1],s1=a[0]*a[6]-a[4]*a[2],s2=a[0]*a[7]-a[4]*a[3],s3=a[1]*a[6]-a[5]*a[2],s4=a[1]*a[7]-a[5]*a[3],s5=a[2]*a[7]-a[6]*a[3],c5=a[10]*a[15]-a[14]*a[11],c4=a[9]*a[15]-a[13]*a[11],c3=a[9]*a[14]-a[13]*a[10],c2=a[8]*a[15]-a[12]*a[11],c1=a[8]*a[14]-a[12]*a[10],c0=a[8]*a[13]-a[12]*a[9];const d=1/(s0*c5-s1*c4+s2*c3+s3*c2-s4*c1+s5*c0);
 b[0]=(a[5]*c5-a[6]*c4+a[7]*c3)*d;b[1]=(-a[1]*c5+a[2]*c4-a[3]*c3)*d;b[2]=(a[13]*s5-a[14]*s4+a[15]*s3)*d;b[3]=(-a[9]*s5+a[10]*s4-a[11]*s3)*d;b[4]=(-a[4]*c5+a[6]*c2-a[7]*c1)*d;b[5]=(a[0]*c5-a[2]*c2+a[3]*c1)*d;b[6]=(-a[12]*s5+a[14]*s2-a[15]*s1)*d;b[7]=(a[8]*s5-a[10]*s2+a[11]*s1)*d;
 b[8]=(a[4]*c4-a[5]*c2+a[7]*c0)*d;b[9]=(-a[0]*c4+a[1]*c2-a[3]*c0)*d;b[10]=(a[12]*s4-a[13]*s2+a[15]*s0)*d;b[11]=(-a[8]*s4+a[9]*s2-a[11]*s0)*d;b[12]=(-a[4]*c3+a[5]*c1-a[6]*c0)*d;b[13]=(a[0]*c3-a[1]*c1+a[2]*c0)*d;b[14]=(-a[12]*s3+a[13]*s1-a[14]*s0)*d;b[15]=(a[8]*s3-a[9]*s1+a[10]*s0)*d;return b}
function resize(){const r=Math.min(2,devicePixelRatio||1);cvs.width=innerWidth*r;cvs.height=innerHeight*r;ov.width=innerWidth*r;ov.height=innerHeight*r}addEventListener('resize',resize);resize();
/* ---------- loop ---------- */
let last=performance.now();
function loop(now){const dt=Math.min(.1,(now-last)/1000);last=now;
 if(FLY){const s=C.spd*(K.KeyR?3:1)*dt,fx=-Math.sin(C.yaw),fz=-Math.cos(C.yaw);
  if(K.KeyW){C.x+=fx*s;C.z+=fz*s}if(K.KeyS){C.x-=fx*s;C.z-=fz*s}if(K.KeyA){C.x+=fz*s;C.z-=fx*s}if(K.KeyD){C.x-=fz*s;C.z+=fx*s}
  if(K.Space||K.KeyE)C.y+=s;if(K.ShiftLeft||K.ShiftRight||K.KeyC||K.KeyQ)C.y-=s;C.y=Math.max(GH(C.x,C.z)+.25,C.y)}
 else{/* on foot: walk 1.6 m/s, Shift runs 5.5 m/s, Space jumps; you can't walk through the models or off the patch */
  const run=K.ShiftLeft||K.ShiftRight,sp=run?5.5:1.6,fx=-Math.sin(C.yaw),fz=-Math.cos(C.yaw);let mx=0,mz=0;
  if(K.KeyW){mx+=fx;mz+=fz}if(K.KeyS){mx-=fx;mz-=fz}if(K.KeyA){mx+=fz;mz-=fx}if(K.KeyD){mx-=fz;mz+=fx}
  const ml=Math.hypot(mx,mz);if(ml>0){C.x+=mx/ml*sp*dt;C.z+=mz/ml*sp*dt;C.bob=(C.bob||0)+dt*(run?13:8)}
  for(const m of SHOW){const dx=C.x-m.x,dz=C.z-m.z,d=Math.hypot(dx,dz),r=m.h*.28+.3;if(d<r&&d>1e-4){C.x=m.x+dx/d*r;C.z=m.z+dz/d*r}}
  C.x=Math.max(-49,Math.min(49,C.x));C.z=Math.max(-49,Math.min(49,C.z));
  const gy=GH(C.x,C.z)+1.62;C.vy=(C.vy||0)-9.8*dt;C.y+=C.vy*dt;
  if(C.y<=gy){C.y=gy;C.vy=0;if(K.Space)C.vy=4.2}
  if(ml>0&&C.y<=gy+.01)C.y+=Math.abs(Math.sin(C.bob))*(run?.06:.035)}
 const Lt=LIGHTS[LT],sl=Math.hypot(...Lt.sun),sun=Lt.sun.map(v=>v/sl);
 gl.viewport(0,0,cvs.width,cvs.height);const VP=mul(persp(65*Math.PI/180,cvs.width/cvs.height,.05,400),view());
 gl.clearColor(...Lt.fog,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.disable(gl.DEPTH_TEST);gl.useProgram(PS.p);gl.uniformMatrix4fv(PS.u.uIVP,false,inv(mul(persp(65*Math.PI/180,cvs.width/cvs.height,.05,400),(()=>{const v=view();v[12]=v[13]=v[14]=0;return v})())));gl.uniform3fv(PS.u.uSun,sun);gl.uniform3fv(PS.u.uTop,Lt.top);gl.uniform3fv(PS.u.uHor,Lt.hor);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
 const com=p=>{gl.uniform3fv(p.u.uSun,sun);gl.uniform3fv(p.u.uSunC,Lt.sc);gl.uniform3fv(p.u.uAmb,Lt.amb);gl.uniform3fv(p.u.uFog,Lt.fog);gl.uniform1f(p.u.uFogF,170);gl.uniform3fv(p.u.uCam,[C.x,C.y,C.z]);gl.uniformMatrix4fv(p.u.uVP,false,VP)};
 gl.useProgram(PG.p);com(PG);gl.bindVertexArray(GVAO);gl.drawArrays(gl.TRIANGLES,0,GN);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.useProgram(PB.p);gl.uniformMatrix4fv(PB.u.uVP,false,VP);gl.bindVertexArray(BVAO);
 for(const m of SHOW){gl.uniform3fv(PB.u.uPos,[m.x,GH(m.x,m.z),m.z]);gl.uniform1f(PB.u.uR,m.h*.32);gl.drawArrays(gl.TRIANGLES,0,6)}gl.depthMask(true);gl.disable(gl.BLEND);
 gl.useProgram(PM.p);com(PM);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(PM.u.uTex,0);
 for(const m of SHOW){if(!m.M.ready||m.M.joints)continue;gl.bindTexture(gl.TEXTURE_2D,m.M.tex);gl.uniform3fv(PM.u.uPos,[m.x,GH(m.x,m.z),m.z]);gl.uniform2fv(PM.u.uRot,[Math.cos(m.yaw),Math.sin(m.yaw)]);gl.uniform1f(PM.u.uScale,m.h);gl.bindVertexArray(m.M.vao);gl.drawArrays(gl.TRIANGLES,0,m.M.n)}
 /* rigged models: advance the animation, walk the circle, pose and draw */
 gl.useProgram(PK.p);com(PK);gl.uniform1i(PK.u.uTex,0);
 for(const m of SHOW){const M=m.M;if(!M.ready||!M.joints)continue;const an=animOf(m),sp=ANIMSP(an),R=m.walkR||0;m.at+=dt;
  if(sp&&R){m.th+=sp/R*dt;m.x=m.cx+Math.sin(m.th)*R;m.z=m.cz+Math.cos(m.th)*R;m.yaw=m.th-Math.PI/2}
  pose(M,an,m.at);gl.uniformMatrix4fv(PK.u['uJ[0]'],false,M.ji);gl.bindTexture(gl.TEXTURE_2D,M.tex);
  gl.uniform3fv(PK.u.uPos,[m.x,GH(m.x,m.z)-M.y0*m.h/M.h,m.z]);const yw=m.yaw+(m.yawOff||0);gl.uniform2fv(PK.u.uRot,[Math.cos(yw),Math.sin(yw)]);gl.uniform1f(PK.u.uScale,m.h/M.h);gl.bindVertexArray(M.vao);gl.drawArrays(gl.TRIANGLES,0,M.n)}
 /* labels */
 const W=ov.width,H=ov.height,r=W/innerWidth;g2.clearRect(0,0,W,H);g2.font=`${15*r}px 'RS',sans-serif`;g2.textAlign='center';
 SHOW.forEach((m,i)=>{const p=[m.x,GH(m.x,m.z)+m.h+.35,m.z,1],c=[0,0,0,0];for(let k=0;k<4;k++)c[k]=VP[k]*p[0]+VP[4+k]*p[1]+VP[8+k]*p[2]+VP[12+k];if(c[3]<=0)return;const x=(c[0]/c[3]*.5+.5)*W,y=(1-(c[1]/c[3]*.5+.5))*H;
  const t=`${i+1} · ${m.n}`+(m.M.anims&&m.M.anims.length?` (${animOf(m).name})`:'');g2.fillStyle='#000';g2.fillText(t,x+r,y+r);g2.fillStyle='#ffe680';g2.fillText(t,x,y)});
 document.getElementById('hud').innerHTML=`<b>Model viewer</b> · ${LIGHTS[LT].n} · ${FLY?'flying, speed '+C.spd.toFixed(1)+' m/s':'on foot'}<br><small>${!LOCK?'Click to look around':FLY?'WASD fly · Space/E up · Shift/C/Q down · hold R fast · scroll speed · V walk · 1–9 jump to a model · F nearest · L light · G animation · Esc free mouse':'WASD walk · Shift run · Space jump · V fly · 1–9 jump to a model · F nearest · L light · G animation · Esc free mouse'}</small>`;
 requestAnimationFrame(loop)}
if(SHOW.length)frame(SHOW[0]);C.x=0;C.z=5.5;C.y=1.6;requestAnimationFrame(loop);window.__viewer={C,SHOW,LIGHTS,GH,set L(v){LT=v}};
})();
