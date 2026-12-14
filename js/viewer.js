/* ======================================================================
   THREE FINGERS — a 1000 x 1000 m test map in the new style (tools/kit.py + tools/mapgen3.py make it).
   On foot: click to look around · WASD walk · Shift run · Space jump · T back to the trailhead · H to the lookout
   V switches to flying (WASD, Space/E up, Shift/C/Q down, hold R fast, scroll for speed) · L changes the light
   The path from the trailhead winds up to the lookout and is never steeper than about 15 degrees; the rest of the
   mountain is too steep to walk up (over about 45 degrees). Colours are placeholders for now.
   ====================================================================== */
(function(){
const cvs=document.getElementById('gl'),ov=document.getElementById('ov'),g2=ov.getContext('2d');
const gl=cvs.getContext('webgl2',{antialias:true});if(!gl){document.body.innerHTML='<p style="color:#fff;padding:20px">WebGL2 is needed.</p>';return}
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
 const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}return{p,u}};
/* the same look as the game: sun shading on flat faces, warm ambient, distance haze */
const LIGHT=`uniform vec3 uSun,uSunC,uAmb,uFog;uniform float uFogF,uUseSM;uniform highp sampler2DShadow uSM;uniform mat4 uL;
float SHD=1.;
float shadowAt(vec3 w,vec3 n){if(uUseSM<.5)return 1.;vec4 p=uL*vec4(w+n*.35,1.);vec3 q=p.xyz/p.w*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.)return 1.;
 float s=0.;vec2 tx=vec2(1./4096.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(uSM,vec3(q.xy+vec2(i,j)*tx*1.25,q.z-.0009));return s/9.;}
vec3 shade(vec3 c,vec3 n,float d){float s=max(0.,dot(n,uSun))*SHD;float hemi=.8+.2*n.y;vec3 l=c*(uAmb*hemi+uSunC*s);float f=1.-exp(-d/uFogF*1.6);f=f*f*(3.-2.*f)*.92;return mix(l,uFog,f);}`;
const PM=prog(`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aUV;
uniform mat4 uVP;uniform vec3 uCam,uPos;uniform vec2 uRot;uniform float uScale;out vec3 vN,vW;out vec2 vUV;out float vD;
void main(){vec3 p=aP*uScale;float c=uRot.x,s=uRot.y;vec3 w=vec3(-c*p.x-s*p.z,p.y,s*p.x-c*p.z)+uPos;vW=w;vN=vec3(-c*aN.x-s*aN.z,aN.y,s*aN.x-c*aN.z);vUV=aUV;vD=length(w-uCam);gl_Position=uVP*vec4(w,1.);}`,
`#version 300 es
precision highp float;uniform sampler2D uTex;${LIGHT}in vec3 vN,vW;in vec2 vUV;in float vD;out vec4 o;
void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;SHD=shadowAt(vW,n);o=vec4(shade(texture(uTex,vUV).rgb,n,vD),1.);}`);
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
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;uniform mat4 uVP;uniform vec3 uCam;out vec3 vN,vC,vW;out float vD;
void main(){vN=aN;vC=aC;vW=aP;vD=length(aP-uCam);gl_Position=uVP*vec4(aP,1.);}`,
`#version 300 es
precision highp float;${LIGHT}in vec3 vN,vC,vW;in float vD;out vec4 o;void main(){vec3 n=normalize(vN);if(n.y<-.2&&!gl_FrontFacing)n=-n;SHD=shadowAt(vW,n);o=vec4(shade(vC,n,vD),1.);}`);
const PS=prog(`#version 300 es
const vec2 P[3]=vec2[3](vec2(-1,-1),vec2(3,-1),vec2(-1,3));out vec2 vP;void main(){vP=P[gl_VertexID];gl_Position=vec4(vP,.9999,1);}`,
`#version 300 es
precision highp float;uniform mat4 uIVP;uniform vec3 uSun,uTop,uHor;in vec2 vP;out vec4 o;
void main(){vec4 a=uIVP*vec4(vP,1,1);vec3 d=normalize(a.xyz/a.w);float h=max(d.y,0.);vec3 c=mix(uHor,uTop,pow(h,.55));float s=max(dot(d,uSun),0.);c+=vec3(1.,.85,.6)*(pow(s,400.)*2.+pow(s,8.)*.18);o=vec4(c,1);}`);
/* sun shadows: the scene does not move, so the shadow map is drawn once (and again when the light changes) */
const PD=prog(`#version 300 es
layout(location=0)in vec3 aP;uniform mat4 uL;void main(){gl_Position=uL*vec4(aP,1.);}`,`#version 300 es
precision mediump float;out vec4 o;void main(){o=vec4(1);}`);
const PDM=prog(`#version 300 es
layout(location=0)in vec3 aP;uniform mat4 uL;uniform vec3 uPos;uniform vec2 uRot;uniform float uScale;
void main(){vec3 p=aP*uScale;float c=uRot.x,s=uRot.y;vec3 w=vec3(-c*p.x-s*p.z,p.y,s*p.x-c*p.z)+uPos;gl_Position=uL*vec4(w,1.);}`,`#version 300 es
precision mediump float;out vec4 o;void main(){o=vec4(1);}`);
const SMN=4096,SM={tex:gl.createTexture(),fb:gl.createFramebuffer(),L:null,lt:-1};
gl.bindTexture(gl.TEXTURE_2D,SM.tex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SMN,SMN);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
gl.bindFramebuffer(gl.FRAMEBUFFER,SM.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,SM.tex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
function sunMatrix(sun,R){const e=[sun[0]*2000,sun[1]*2000,sun[2]*2000],f=(()=>{const l=Math.hypot(...e);return[-e[0]/l,-e[1]/l,-e[2]/l]})(),up=Math.abs(f[1])>.99?[0,0,1]:[0,1,0];
 let s=[f[1]*up[2]-f[2]*up[1],f[2]*up[0]-f[0]*up[2],f[0]*up[1]-f[1]*up[0]];const sl=Math.hypot(...s);s=s.map(x=>x/sl);const u=[s[1]*f[2]-s[2]*f[1],s[2]*f[0]-s[0]*f[2],s[0]*f[1]-s[1]*f[0]];
 const V=[s[0],u[0],-f[0],0,s[1],u[1],-f[1],0,s[2],u[2],-f[2],0,-(s[0]*e[0]+s[1]*e[1]+s[2]*e[2]),-(u[0]*e[0]+u[1]*e[1]+u[2]*e[2]),(f[0]*e[0]+f[1]*e[1]+f[2]*e[2]),1];
 const n=1200,fa=3200,O=[1/R,0,0,0,0,1/R,0,0,0,0,-2/(fa-n),0,0,0,-(fa+n)/(fa-n),1];const o=new Array(16).fill(0);
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)o[j*4+i]+=O[k*4+i]*V[j*4+k];return o}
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
/* ---------- static meshes (props, solid-colour soups): [x,y,z, nx,ny,nz, u,v] + a texture or palette ---------- */
function loadSoup(D){const M={n:D.n,ready:0};const bin=atob(D.v),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
 M.vao=gl.createVertexArray();gl.bindVertexArray(M.vao);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(u8.buffer),gl.STATIC_DRAW);
 [[0,3,0],[1,3,12],[2,2,24]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,32,o)});
 const img=new Image();img.onload=()=>{M.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,M.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);M.ready=1};img.src=D.tex;return M}
const b64f=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
/* a vertex-coloured mesh for the PG program: pos, flat normal, colour */
function colMesh(pos,col){const n=pos.length/9,out=new Float32Array(n*3*9);
 for(let t=0;t<n;t++){const o=t*9,ax=pos[o],ay=pos[o+1],az=pos[o+2],ux=pos[o+3]-ax,uy=pos[o+4]-ay,uz=pos[o+5]-az,vx=pos[o+6]-ax,vy=pos[o+7]-ay,vz=pos[o+8]-az;
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;if(ny<-.0)/* keep faces lit from above when wound the other way */{}
  for(let k=0;k<3;k++){const q=t*27+k*9;out[q]=pos[o+k*3];out[q+1]=pos[o+k*3+1];out[q+2]=pos[o+k*3+2];out[q+3]=nx;out[q+4]=ny;out[q+5]=nz;out[q+6]=col[t*9+k*3];out[q+7]=col[t*9+k*3+1];out[q+8]=col[t*9+k*3+2]}}
 const M={n:n*3};M.vao=gl.createVertexArray();gl.bindVertexArray(M.vao);const b=gl.createBuffer();M.buf=b;gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,out,gl.STATIC_DRAW);
 [[0,3,0],[1,3,12],[2,3,24]].forEach(([l,k,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,k,gl.FLOAT,false,36,o)});return M}
/* ======================= THE MAP ======================= */
const MD=window.MAPDATA;MD.house0=Object.assign({},MD.house);
/* a level saved by the editor (in this browser) replaces the map file's ground, rocks, trees and house position */
const LKEY='tle_threefingers_level_v1';try{const L=JSON.parse(localStorage.getItem(LKEY)||'null');if(L&&L.n===MD.n&&L.half===MD.half){MD.h=L.h;MD.inst=L.inst;MD.props=L.props;Object.assign(MD.house,L.house);MD.fromSave=1}}catch(e){}
const HALF=MD.half,CELL=MD.cell,NN=MD.n,HT=b64f(MD.h,Float32Array),MAT=b64f(MD.mat,Uint8Array);
const st=MD.start,pth=b64f(MD.path,Float32Array);
const hAt=(i,j)=>HT[Math.max(0,Math.min(NN,j))*(NN+1)+Math.max(0,Math.min(NN,i))];
/* the ground exactly as drawn: each 1.5 m cell is two triangles split corner (0,0)-(1,1) */
function terrH(x,z){const fx=(x+HALF)/CELL,fz=(z+HALF)/CELL;let i=Math.floor(fx),j=Math.floor(fz);i=Math.max(0,Math.min(NN-1,i));j=Math.max(0,Math.min(NN-1,j));const u=fx-i,v=fz-j;
 const h00=hAt(i,j),h10=hAt(i+1,j),h01=hAt(i,j+1),h11=hAt(i+1,j+1);return u>=v?h00+(h10-h00)*u+(h11-h10)*v:h00+(h01-h00)*v+(h11-h01)*u}
/* colours from the concept art: snow on every face that looks up, mauve-brown rock on the steep ones */
const SNOW=[.86,.88,.96],ROCK=[.5,.43,.44],ROCKD=[.4,.34,.38];
const jit=(i,j,k)=>{const s=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return s-Math.floor(s)};
/* snow or rock is decided on a smoothed copy of the ground, so snow lies in whole patches instead of speckling */
const HS_=(()=>{let a=Float32Array.from(HT);const n=NN+1;for(let pass=0;pass<3;pass++){const b=new Float32Array(a.length);for(let j=0;j<n;j++)for(let i=0;i<n;i++){let s=0,c=0;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const ii=i+di,jj=j+dj;if(ii>=0&&jj>=0&&ii<n&&jj<n){s+=a[jj*n+ii];c++}}b[j*n+i]=s/c}a=b}return a})();
const lowN=(x,z)=>{const f=(x,z)=>{const s=Math.sin(x*12.9898+z*78.233)*43758.5453;return s-Math.floor(s)};const xi=Math.floor(x),zi=Math.floor(z),u=x-xi,v=z-zi,su=u*u*(3-2*u),sv=v*v*(3-2*v);
 return (f(xi,zi)*(1-su)+f(xi+1,zi)*su)*(1-sv)+(f(xi,zi+1)*(1-su)+f(xi+1,zi+1)*su)*sv};
function snowy(x,z,ny){const n=NN+1,fx=Math.max(1,Math.min(NN-1,Math.round((x+HALF)/CELL))),fz=Math.max(1,Math.min(NN-1,Math.round((z+HALF)/CELL)));
 const gx=(HS_[fz*n+fx+1]-HS_[fz*n+fx-1])/(2*CELL),gz=(HS_[(fz+1)*n+fx]-HS_[(fz-1)*n+fx])/(2*CELL),sl=Math.hypot(gx,gz);
 return (sl<1.05+(lowN(x/25,z/25)-.5)*.15&&ny>.6)||ny>.88}   /* snow caps whole gentle areas (judged on the smoothed shape), rock shows on the steep sides */
const t9=v=>Math.round(v*.13);
function faceCol(p,q,r,h,out,o,far){const ux=q[0]-p[0],uy=q[1]-p[1],uz=q[2]-p[2],vx=r[0]-p[0],vy=r[1]-p[1],vz=r[2]-p[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;ny=Math.abs(ny/l);
 const cx=(p[0]+q[0]+r[0])/3,cz=(p[2]+q[2]+r[2])/3;const cy=(p[1]+q[1]+r[1])/3,snowLine=150+(lowN(cx/220,cz/220)-.5)*90;
 if(far&&cy<snowLine*.45&&ny>.8&&lowN(cx/30,cz/30)>.5){const fz=.9+jit(t9(cx),t9(cz),1)*.2;for(let v=0;v<3;v++){out[o+v*3]=.16*fz;out[o+v*3+1]=.22*fz;out[o+v*3+2]=.25*fz}return}   /* far forest */
 const sn=far?(cy>snowLine?ny>.42:ny>.86):snowy(cx,cz,ny);let c,f;
 const fh=jit(Math.round(cx*3.1),Math.round(cz*2.7),Math.round((p[1]+q[1]+r[1])*.9));   /* every facet its own slight tone */
 if(sn){c=SNOW;f=.975+fh*.04}else{c=far?[.5,.46,.56]:lowN(cx/14,cz/14)<.4?ROCKD:ROCK;f=.9+fh*.16}
 for(let v=0;v<3;v++){out[o+v*3]=c[0]*f;out[o+v*3+1]=c[1]*f;out[o+v*3+2]=c[2]*f}}
/* the ground: smooth snow (shared vertices, smooth normals), not facets */
let TERR,SKIRT,TV,TVB;
function terrVert(i,j){const n=NN+1,k=(j*n+i)*9,h=hAt(i,j),x=-HALF+i*CELL,z=-HALF+j*CELL;
  const dx=(hAt(i+1,j)-hAt(i-1,j))/(2*CELL),dz=(hAt(i,j+1)-hAt(i,j-1))/(2*CELL);let nx=-dx,ny=1,nz=-dz;const l=Math.hypot(nx,ny,nz);
  TV[k]=x;TV[k+1]=h;TV[k+2]=z;TV[k+3]=nx/l;TV[k+4]=ny/l;TV[k+5]=nz/l;
  const sl=Math.hypot(dx,dz),r=Math.min(1,Math.max(0,(sl-1.0)/.6)),f=.965+lowN(x/70,z/70)*.05;
  for(let q=0;q<3;q++)TV[k+6+q]=(SNOW[q]*(1-r)+ROCKD[q]*r)*f}
function updateTerr(j0,j1){const n=NN+1;j0=Math.max(0,j0);j1=Math.min(NN,j1);for(let j=j0;j<=j1;j++)for(let i=0;i<n;i++)terrVert(i,j);
 gl.bindBuffer(gl.ARRAY_BUFFER,TVB);gl.bufferSubData(gl.ARRAY_BUFFER,j0*n*36,TV,j0*n*9,(j1-j0+1)*n*9)}
{const n=NN+1,I=new Uint32Array(NN*NN*6);TV=new Float32Array(n*n*9);const V=TV;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++)terrVert(i,j);
 let o=0;for(let j=0;j<NN;j++)for(let i=0;i<NN;i++){const a=j*n+i,b=a+1,c=a+n+1,d=a+n;I[o++]=a;I[o++]=c;I[o++]=b;I[o++]=a;I[o++]=d;I[o++]=c}
 TERR={n:I.length,ix:1};TERR.vao=gl.createVertexArray();gl.bindVertexArray(TERR.vao);const vb=gl.createBuffer();TVB=vb;gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,V,gl.DYNAMIC_DRAW);
 [[0,0],[1,12],[2,24]].forEach(([l,off])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,36,off)});
 const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);gl.bindVertexArray(null);
 const SK=[];const sk_=(x0,z0,x1,z1,h0,h1)=>{const a=[x0,h0,z0],b=[x1,h1,z1],c=[x1,-40,z1],d=[x0,-40,z0];SK.push(...a,...c,...b,...a,...d,...c)};
 for(let i=0;i<NN;i++){const x0=-HALF+i*CELL,x1=x0+CELL;sk_(x1,-HALF,x0,-HALF,hAt(i+1,0),hAt(i,0));sk_(x0,HALF,x1,HALF,hAt(i,NN),hAt(i+1,NN));sk_(-HALF,x0,-HALF,x1,hAt(0,i),hAt(0,i+1));sk_(HALF,x1,HALF,x0,hAt(NN,i+1),hAt(NN,i))}
 const sc=new Float32Array(SK.length);for(let k=0;k<sc.length;k+=3){sc[k]=ROCKD[0]*.75;sc[k+1]=ROCKD[1]*.75;sc[k+2]=ROCKD[2]*.75}SKIRT=colMesh(new Float32Array(SK),sc)}
/* backdrop peaks beyond the edge */
/* the land beyond the map: a coarse faceted range all round, joined to the map's edge (cells inside the map are skipped) */
/* rock: the kit pieces (models/rockkit.js) placed by the map; snow caps on top, mauve-brown rock on the rest.
   Every face that looks up is also laid on a 1 m grid, so you can stand on the rocks. */
let BOULM=null,RK=null;const RKS=1,RKN=Math.round(2*HALF*RKS)+1;
const KT={};if(window.ROCKKIT)for(const k in ROCKKIT)KT[k]={r:b64f(ROCKKIT[k].r,Float32Array),c:b64f(ROCKKIT[k].c,Float32Array)};
function buildRocks(raster=true){if(!MD.inst)return;
 let tot=0;for(const I of MD.inst){const k=KT[I[0]];if(!k)continue;tot+=k.r.length+k.c.length}
 const p=new Float32Array(tot),col=new Float32Array(tot);if(raster)RK=new Float32Array(RKN*RKN).fill(-1e9);let o=0,ii=0;
 for(const I of MD.inst){const [nm,x,y,z,yaw,sx,sy,sz]=I,k=KT[nm];if(!k)continue;const c=Math.cos(yaw),s=Math.sin(yaw);ii++;
  for(const [src,cap] of [[k.r,0],[k.c,1]])for(let t=0;t<src.length;t+=9){
   for(let q=0;q<3;q++){const lx=src[t+q*3]*sx,ly=src[t+q*3+1]*sy,lz=src[t+q*3+2]*sz;p[o+q*3]=x+lx*c-lz*s;p[o+q*3+1]=y+ly;p[o+q*3+2]=z+lx*s+lz*c}
   const ux=p[o+3]-p[o],uy=p[o+4]-p[o+1],uz=p[o+5]-p[o+2],vx=p[o+6]-p[o],vy=p[o+7]-p[o+1],vz=p[o+8]-p[o+2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
   const tone=jit(Math.round(nx*5)+ii*3,Math.round(nz*5),Math.round(ny*5)),sn=cap||ny>.7+(tone-.5)*.14,cc=sn?SNOW:(tone<.35?ROCKD:ROCK),f=sn?.98+tone*.03:.86+tone*.22;
   for(let q=0;q<3;q++){col[o+q*3]=cc[0]*f;col[o+q*3+1]=cc[1]*f;col[o+q*3+2]=cc[2]*f}
   if(raster&&ny>.02){const ax=p[o],ay=p[o+1],az=p[o+2],bx=p[o+3],by=p[o+4],bz=p[o+5],cx=p[o+6],cy=p[o+7],cz=p[o+8];const d=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(d)>1e-9){
    const i0=Math.max(0,Math.floor((Math.min(ax,bx,cx)+HALF)*RKS)),i1=Math.min(RKN-1,Math.ceil((Math.max(ax,bx,cx)+HALF)*RKS)),j0=Math.max(0,Math.floor((Math.min(az,bz,cz)+HALF)*RKS)),j1=Math.min(RKN-1,Math.ceil((Math.max(az,bz,cz)+HALF)*RKS));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const X=i/RKS-HALF,Z=j/RKS-HALF,l1=((bz-cz)*(X-cx)+(cx-bx)*(Z-cz))/d,l2=((cz-az)*(X-cx)+(ax-cx)*(Z-cz))/d,l3=1-l1-l2;
     if(l1>=-.02&&l2>=-.02&&l3>=-.02){const yy=l1*ay+l2*by+l3*cy,k2=j*RKN+i;if(yy>RK[k2])RK[k2]=yy}}}}
   o+=9}}
 if(BOULM){gl.deleteVertexArray(BOULM.vao);gl.deleteBuffer(BOULM.buf)}BOULM=colMesh(p,col)}
buildRocks();
function rockAt(x,z){if(!RK)return -1e9;const i=Math.round((x+HALF)*RKS),j=Math.round((z+HALF)*RKS);if(i<0||j<0||i>=RKN||j>=RKN)return -1e9;return RK[j*RKN+i]}
/* water: its own shader. River and lake: deep blue-green in the middle, clear and pale over the shallows,
   ripples that run downstream, sun glints, the sky reflected at low angles, foam along the banks.
   The fall: streaks pouring down, white at the edges. */
const PW=prog(`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec4 aF;uniform mat4 uVP;uniform vec3 uCam;out vec3 vP;out vec4 vF;out float vD;
void main(){vP=aP;vF=aF;vD=length(aP-uCam);gl_Position=uVP*vec4(aP,1.);}`,
`#version 300 es
precision highp float;${LIGHT}uniform float uT;uniform vec3 uSky,uCam;in vec3 vP;in vec4 vF;in float vD;out vec4 o;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fogf(){float f=1.-exp(-vD/uFogF*1.6);return f*f*(3.-2.*f)*.92;}
float wave(vec2 p,float k){vec2 fl=k>1.5?vec2(uT*.06,uT*.035):vec2(0.,-uT*1.1);
 return n2(p*vec2(1.,.55)+fl)*.6+n2(p*2.3+fl*1.7+3.1)*.3+n2(p*5.1+fl*2.6+7.3)*.1;}
void main(){float s=vF.x,t=vF.y,dep=vF.z,k=vF.w;
 if(k>.5&&k<1.5){
  float a=n2(vec2(t*7.,s*.28-uT*2.6)),b=n2(vec2(t*19.,s*.8-uT*5.)),st=a*.65+b*.35;
  vec3 c=mix(vec3(.48,.66,.8),vec3(.95,.97,1.),smoothstep(.38,.78,st));
  c=mix(c,vec3(.97,.98,1.),smoothstep(.6,1.,abs(t))*.7);
  vec3 l=c*(uAmb*.95+uSunC*.6);o=vec4(mix(l,uFog,fogf()),.92);return;}
 if(k>2.5&&k<3.5){float r=length(vec2(s,t*.8+.25));float m=n2(vec2(s*2.+uT*.3+dep,t*2.-uT*.9))*.6+n2(vec2(s*5.-uT*.5,t*5.-uT*1.6))*.4;
  float a=(1.-smoothstep(.2,1.,r))*smoothstep(.25,.8,m)*.42;vec3 c=vec3(.96,.97,1.)*(uAmb+uSunC*.6);o=vec4(mix(c,uFog,fogf()),a);return;}
 if(k>3.5){float r=length(vec2(s,t));float m=n2(vec2(atan(t,s)*3.,r*6.-uT*2.5))*.6+n2(vec2(s*9.+uT,t*9.-uT))*.4;
  float a=(1.-smoothstep(.55,1.,r))*smoothstep(.3,.6,m);vec3 c=vec3(.97,.98,1.)*(uAmb+uSunC*.7);o=vec4(mix(c,uFog,fogf()),a*.9);return;}
 vec2 q=k>1.5?vec2(s,t)*.11:vec2(t*2.2,s*.09);
 float e=.04,w0=wave(q,k),wx=wave(q+vec2(e,0.),k),wz=wave(q+vec2(0.,e),k);
 vec3 N=normalize(vec3(-(wx-w0)/e*.22,1.,-(wz-w0)/e*.22));
 vec3 V=normalize(uCam-vP);float ndv=max(dot(N,V),0.);
 float dd=1.-exp(-dep*.55);
 vec3 deep=vec3(.06,.22,.34),shal=vec3(.36,.64,.68),c=mix(shal,deep,dd);
 float stk=k<1.5?smoothstep(.62,.9,n2(vec2(t*5.,s*.05-uT*.9)))*smoothstep(.5,.75,n2(vec2(t*13.,s*.6-uT*1.8))):0.;
 c=c*(uAmb*1.05+uSunC*.35);
 float fr=.04+.96*pow(1.-ndv,4.);c=mix(c,uSky*1.02,fr*.8);
 vec3 R=reflect(-uSun,N);float sp=pow(max(dot(R,V),0.),90.);c+=uSunC*sp*1.6;c+=vec3(.75,.85,.95)*stk*.28;
 float fo=0.;
 if(k<1.5){fo=smoothstep(.72,.98,abs(t))*smoothstep(.35,.75,n2(vec2(s*.25-uT*1.2,t*6.)));
  fo+=smoothstep(28.,0.,s)*smoothstep(.45,.8,n2(vec2(s*.4-uT*1.6,t*4.)+uT*.3))*.9;}
 fo+=smoothstep(.45,.0,dep)*smoothstep(.4,.8,n2(vP.xz*.35+uT*.4));
 c=mix(c,vec3(.95,.97,1.)*(uAmb+uSunC*.7),clamp(fo,0.,1.)*.85);
 o=vec4(mix(c,uFog,fogf()),mix(.72,.95,dd));}`);
let WATERM=null;if(MD.water){const W=b64f(MD.water,Float32Array);WATERM={n:W.length/7};WATERM.vao=gl.createVertexArray();gl.bindVertexArray(WATERM.vao);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,W,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,28,12);gl.bindVertexArray(null)}
let BACK=null;if(MD.outer){const O=MD.outer,OV=b64f(O.v,Float32Array),OT=b64f(O.t,Uint32Array),p=new Float32Array(OT.length*3);
 for(let k=0;k<OT.length;k++){const i=OT[k];p[k*3]=OV[i*3];p[k*3+1]=OV[i*3+1];p[k*3+2]=OV[i*3+2]}
 /* wind every facet upward */for(let t=0;t<OT.length/3;t++){const o=t*9,ux=p[o+3]-p[o],uz=p[o+5]-p[o+2],vx=p[o+6]-p[o],vz=p[o+8]-p[o+2];if(ux*vz-uz*vx>0){for(let k=0;k<3;k++){const a=p[o+3+k];p[o+3+k]=p[o+6+k];p[o+6+k]=a}}}
 const col=new Float32Array(p.length);for(let t=0;t<p.length/9;t++){const P_=i=>[p[t*9+i*3],p[t*9+i*3+1],p[t*9+i*3+2]];faceCol(P_(0),P_(1),P_(2),jit(t,3,1),col,t*9,1)}BACK=colMesh(p,col)}
/* the lookout */
let HOUSE;const HP0=b64f(MD.houseTris,Float32Array);
function buildHouse(){const H0=MD.house0,H1=MD.house,c0=Math.cos(H0.ang),s0=Math.sin(H0.ang),c1=Math.cos(H1.ang),s1=Math.sin(H1.ang),p=new Float32Array(HP0.length);
 for(let k=0;k<p.length;k+=3){const dx=HP0[k]-H0.x,dz=HP0[k+2]-H0.z,lx=dx*c0+dz*s0,lz=-dx*s0+dz*c0;p[k]=H1.x+lx*c1-lz*s1;p[k+1]=HP0[k+1]-H0.y+H1.y;p[k+2]=H1.z+lx*s1+lz*c1}
 const c=b64f(MD.houseCol,Uint8Array),col=new Float32Array(p.length);for(let t=0;t<c.length;t++){const cc=MD.housePal[c[t]];col.set(c[t]===2?[1.55,1.08,.55]:[cc[0]/255,cc[1]/255,cc[2]/255],t*3)}
 if(HOUSE){gl.deleteVertexArray(HOUSE.vao);gl.deleteBuffer(HOUSE.buf)}HOUSE=colMesh(p,col)}buildHouse();   /* the windows glow warm */
/* the path: its own smooth strip laid on the ground (so its edges are clean lines, not the ground grid), darker edges */
let PATHM;{const P=[],Cc=[],n=pth.length/3,PW=MD.pathw||1.9,col=[.76,.67,.6],edge=[.84,.81,.85];const L=[],R=[],LE=[],RE=[];
 for(let i=0;i<n;i++){const a=Math.max(0,i-1),b=Math.min(n-1,i+1),dx=pth[b*3]-pth[a*3],dz=pth[b*3+1]-pth[a*3+1],l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l,x=pth[i*3],z=pth[i*3+1];
  const y=pth[i*3+2],pt=(w)=>{const px=x+nx*w,pz=z+nz*w;return[px,y+.04,pz]};/* flat across, on the path's own grade */L.push(pt(-PW+.35));R.push(pt(PW-.35));LE.push(pt(-PW));RE.push(pt(PW))}
 const q=(a,b,c,d,cl)=>{P.push(...a,...b,...c,...a,...c,...d);for(let k=0;k<6;k++)Cc.push(...cl)};
 for(let i=0;i+1<n;i++){q(L[i],R[i],R[i+1],L[i+1],col);q(LE[i],L[i],L[i+1],LE[i+1],edge);q(R[i],RE[i],RE[i+1],R[i+1],edge)}
 PATHM=colMesh(new Float32Array(P),new Float32Array(Cc))}
/* wooden fence along the drops: square posts, two rails; plus the lookout's flag */
let RAIL;{const P=[],C=[],box=(x0,y0,z0,x1,y1,z1,c)=>{const v=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];
  for(const f of[[0,2,1,0,3,2],[5,7,4,5,6,7],[4,3,0,4,7,3],[1,6,5,1,2,6],[3,6,2,3,7,6],[4,1,5,4,0,1]])for(const i of f){P.push(...v[i]);C.push(...c)}};
 const beam=(a,b,w,c)=>{/* a thin box from a to b */const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,nx=-dz/l*w,nz=dx/l*w;
  const v=[[a[0]-nx,a[1]-w,a[2]-nz],[a[0]+nx,a[1]-w,a[2]+nz],[a[0]+nx,a[1]+w,a[2]+nz],[a[0]-nx,a[1]+w,a[2]-nz],[b[0]-nx,b[1]-w,b[2]-nz],[b[0]+nx,b[1]-w,b[2]+nz],[b[0]+nx,b[1]+w,b[2]+nz],[b[0]-nx,b[1]+w,b[2]-nz]];
  for(const f of[[0,1,2,0,2,3],[4,6,5,4,7,6],[0,4,5,0,5,1],[3,2,6,3,6,7],[1,5,6,1,6,2],[0,3,7,0,7,4]])for(const i of f){P.push(...v[i]);C.push(...c)}};
 const wood=[.46,.33,.24],woodD=[.36,.26,.19];
 for(const run of MD.fences||[]){for(let k=0;k<run.length;k++){const [x,y,z]=run[k],g=Math.max(Math.min(y,terrH(x,z)),y-.7);box(x-.08,g-.4,z-.08,x+.08,y+1.15,z+.08,woodD);
   if(k+1<run.length){const b=run[k+1];for(const hh of[.5,1.0])beam([x,y+hh,z],[b[0],b[1]+hh,b[2]],.05,wood)}}}
 /* flag on the lookout deck: pole and a red banner */
 const hcp=Math.cos(MD.house.ang),hsp=Math.sin(MD.house.ang),toW=(lx,lz)=>[MD.house.x+lx*hcp-lz*hsp,MD.house.z+lx*hsp+lz*hcp],D=MD.house.deck/2-.3,y0=MD.house.y+MD.house.deckY;
 const [fx,fz]=toW(-D,-D);box(fx-.06,y0,fz-.06,fx+.06,y0+5.2,fz+.06,woodD);
 const [bx,bz]=toW(-D+1.5,-D);for(let s2=0;s2<4;s2++){const t0=s2/4,t1=(s2+1)/4,w=x=>Math.sin(x*3)*.12;
  const a0=[fx+(bx-fx)*t0,y0+5.05,fz+(bz-fz)*t0+w(t0)],a1=[fx+(bx-fx)*t1,y0+5.05,fz+(bz-fz)*t1+w(t1)];P.push(...a0,...a1,a1[0],a1[1]-1,a1[2],...a0,a1[0],a1[1]-1,a1[2],a0[0],a0[1]-1,a0[2]);for(let q=0;q<6;q++)C.push(.6,.16,.15)}
 RAIL=colMesh(new Float32Array(P),new Float32Array(C))}
/* clouds: a few soft low-poly clusters high over the far mountains */
let CLOUD;{const P=[],Cc=[],rnd=(i)=>{const s=Math.sin(i*91.7)*43758.5;return s-Math.floor(s)};
 const blob=(cx,cy,cz,r)=>{const V=[[0,1,0],[0,-.45,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]].map(v=>[cx+v[0]*r*1.6,cy+v[1]*r*.55,cz+v[2]*r]);
  for(const f of[[0,2,4],[0,4,3],[0,3,5],[0,5,2],[1,4,2],[1,3,4],[1,5,3],[1,2,5]])for(const i of f){P.push(...V[i]);Cc.push(.97,.96,1)}};
 for(let k=0;k<9;k++){const a=rnd(k)*6.283,r=420+rnd(k+9)*420,cx=Math.cos(a)*r,cz=Math.sin(a)*r,cy=230+rnd(k+3)*160;for(let j=0;j<4;j++)blob(cx+(rnd(k*7+j)-.5)*120,cy+rnd(j+k)*12,cz+(rnd(k*5+j)-.5)*50,18+rnd(k+j*3)*22)}
 CLOUD=colMesh(new Float32Array(P),new Float32Array(Cc))}
/* chimney smoke: puffs that rise, drift and fade by shrinking */
const SMOKE=(()=>{const V=[[0,1,0],[0,-1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]],T=[];for(const f of[[0,2,4],[0,4,3],[0,3,5],[0,5,2],[1,4,2],[1,3,4],[1,5,3],[1,2,5]]){const a=V[f[0]],b=V[f[1]],c=V[f[2]];
  const n=[(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])];for(const v of[a,b,c])T.push(...v,...n,.5,.5)}
 const f=new Float32Array(T),bs=String.fromCharCode(...new Uint8Array(f.buffer));const c=document.createElement('canvas');c.width=c.height=1;const g=c.getContext('2d');g.fillStyle='#dcdbe6';g.fillRect(0,0,1,1);
 return loadSoup({n:T.length/8,v:btoa(bs),tex:c.toDataURL()})})();
const CHIM=[MD.house.x,MD.house.y+MD.house.deckY+2.7+1.7+.35,MD.house.z];
/* props */
const PT=MD.types.map(t=>window.PROPDATA&&PROPDATA[t]?loadSoup(PROPDATA[t]):null);
/* the house, as the walker sees it: a deck floor, two steps, the cabin and the railing are solid */
const HS=MD.house;let hc=Math.cos(HS.ang),hs=Math.sin(HS.ang);
const toHouse=(x,z)=>{const dx=x-HS.x,dz=z-HS.z;return[dx*hc+dz*hs,-dx*hs+dz*hc]};
function floorAt(x,z){let g=Math.max(terrH(x,z),rockAt(x,z));const [lx,lz]=toHouse(x,z),D=HS.deck/2;
 if(Math.abs(lx)<=D&&Math.abs(lz)<=D)g=Math.max(g,HS.y+HS.deckY);
 else if(lx>D&&lx<=D+.7&&Math.abs(lz)<=HS.stepw)g=Math.max(g,HS.y+HS.deckY-(lx<D+.35?.25:.5)+.0);
 return g}
/* trees and boulders are solid: a grid of their footprints */
const SOLID=new Map(),sk=(i,j)=>i*1000+j;for(const b of (MD.bcol||[])){const i=Math.floor(b[0]/4),j=Math.floor(b[1]/4),k=sk(i,j);if(!SOLID.has(k))SOLID.set(k,[]);SOLID.get(k).push([b[0],b[1],b[2]*.85])}
for(const p of MD.props){const t=MD.types[p[0]];const r=/pine/.test(t)?.32+p[5]*.012:/stones/.test(t)?p[5]*.36:/stump/.test(t)?p[5]*.3:0;if(!r)continue;
 const i=Math.floor(p[1]/4),j=Math.floor(p[3]/4),k=sk(i,j);if(!SOLID.has(k))SOLID.set(k,[]);SOLID.get(k).push([p[1],p[3],r])}
/* fence segments are solid too */
const FSEG=[];for(const run of MD.fences||[])for(let k=0;k+1<run.length;k++)FSEG.push([run[k][0],run[k][2],run[k+1][0],run[k+1][2],run[k][1]]);
function hitFence(x,z,feet){for(const [ax,az,bx,bz,y] of FSEG){if(Math.abs(feet-y)>2.5)continue;const dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l2));if(Math.hypot(x-ax-dx*t,z-az-dz*t)<.32)return true}return false}
function hitProp(x,z){const i=Math.floor(x/4),j=Math.floor(z/4);for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const L=SOLID.get(sk(i+a,j+b));if(L)for(const [px,pz,r] of L)if(Math.hypot(x-px,z-pz)<r+.3)return true}return false}
function blocked(x,z,feet){const [lx,lz]=toHouse(x,z),D=HS.deck/2,S=HS.cabin/2+.25;if(Math.abs(lx)<S&&Math.abs(lz)<S&&feet<HS.y+HS.deckY+3.2)return true;
 /* railing round the deck, open at the steps */const onDeck=feet>HS.y+HS.deckY-.3&&feet<HS.y+HS.deckY+1.5;
 if(onDeck&&(Math.abs(lx)>D-.25||Math.abs(lz)>D-.25)&&!(lx>0&&Math.abs(lz)<HS.stepw-.15))return true;
 for(const m of SHOW){if(Math.hypot(x-m.x,z-m.z)<.45)return true}return hitProp(x,z)||hitFence(x,z,feet)}
/* ======================= CHARACTERS ======================= */
const VIEW=[{id:'arcticflat',n:'Arctic Elder',h:1.8,anim:'Idle_7'}];
const LOADED={},loadOnce=id=>LOADED[id]||(LOADED[id]=load(MODELDATA[id]));
function load(D){if(D.soup)return loadGLB(MODELDATA[D.skinFrom].glb,D);if(D.glb)return loadGLB(D.glb);return loadSoup(D)}
/* the elder waits beside the trailhead, looking down the path */
const SHOW=VIEW.filter(v=>window.MODELDATA&&MODELDATA[v.id]).map(v=>{const px=pth[3*6],pz=pth[3*6+1],dx=pth[3*14]-pth[0],dz=pth[3*14+1]-pth[1],l=Math.hypot(dx,dz);
 const x=px+dz/l*2.6,z=pz-dx/l*2.6;return Object.assign({},v,{x,z,yaw:Math.atan2(-(st[0]-x),-(st[2]-z)),M:loadOnce(v.id),ai:0,at:0})});
const ANIMSP=a=>/run/i.test(a.name)?3.6:/walk/i.test(a.name)?1.35:0;
const animList=m=>{if(!m._al){const A=m.M.anims.slice().sort((a,b)=>ANIMSP(a)-ANIMSP(b));m._al=A;const k=m.anim?A.findIndex(a=>a.name===m.anim):0;m.ai=k<0?0:k}return m._al};
const animOf=m=>{const A=animList(m);return A[m.ai%A.length]};
/* ======================= YOU ======================= */
const dx0=pth[3*10]-pth[0],dz0=pth[3*10+1]-pth[1];
const C={x:st[0],y:st[1]+1.62,z:st[2],yaw:Math.atan2(-dx0,-dz0),pitch:-.02,spd:25,vy:0};
/* start flying above the valley, looking at the lookout and the peaks */{const lx=MD.house?MD.house.x??MD.house[0]:0,lz=MD.house?MD.house.z??MD.house[2]:0;C.x=60;C.z=310;C.y=terrH(60,310)+40;C.yaw=Math.atan2(-(lx-60),-(lz-310));C.pitch=.0}
const B={x:st[0],y:floorAt(st[0],st[2]),z:st[2],vx:0,vz:0,vy:0,ground:true,eye:1.62,bob:0,bobA:0,fov:70,dip:0};
const K={};let LOCK=false,LT=0,FLY=true;
const LIGHTS=[{n:'Winter afternoon',sun:[.66,.4,.44],sc:[.92,.8,.66],amb:[.42,.47,.72],top:[.44,.52,.84],hor:[.9,.82,.9],fog:[.76,.76,.89]},
 {n:'Golden hour',sun:[-.55,.32,-.45],sc:[.85,.6,.42],amb:[.46,.44,.58],top:[.44,.5,.78],hor:[.96,.78,.7],fog:[.78,.72,.8]},
 {n:'Night',sun:[-.3,.6,.4],sc:[.2,.24,.36],amb:[.13,.15,.25],top:[.03,.05,.12],hor:[.1,.13,.22],fog:[.08,.1,.17]}];
function toggleFly(){FLY=!FLY;B.vy=0;if(!FLY){B.x=C.x;B.z=C.z;B.y=floorAt(C.x,C.z);B.vx=B.vz=0}else{C.y=Math.max(C.y,B.y+B.eye+6)}}
{const fb=document.createElement('button');fb.id='flybtn';fb.style.cssText="position:fixed;right:12px;top:10px;padding:8px 14px;font:15px 'RS',sans-serif;color:#ffd040;background:rgba(30,26,20,.75);border:1px solid #8a7550;border-radius:4px;cursor:pointer;z-index:5";
 fb.onclick=e=>{e.stopPropagation();toggleFly();fb.blur()};document.body.appendChild(fb);setInterval(()=>{fb.textContent=FLY?'Walk (V)':'Fly (V)'},150)}
addEventListener('keydown',e=>{K[e.code]=1;if(window.__edOn&&__edOn())return;if(e.code==='KeyV'||e.code==='KeyF')toggleFly();
 if(e.code==='KeyL')LT=(LT+1)%LIGHTS.length;if(e.code==='KeyG')for(const m of SHOW)if(m.M.anims){m.ai=(m.ai+1)%animList(m).length;m.at=0}
 if(e.code==='KeyT'){B.x=st[0];B.z=st[2];B.y=floorAt(B.x,B.z);B.vx=B.vz=0}
 if(e.code==='KeyH'){const ang=HS.ang;B.x=HS.x+Math.cos(ang)*(HS.deck/2+1.6);B.z=HS.z+Math.sin(ang)*(HS.deck/2+1.6);B.y=floorAt(B.x,B.z);C.yaw=Math.atan2(Math.cos(ang),Math.sin(ang));B.vx=B.vz=0}
 if(e.code==='Space')e.preventDefault()});
addEventListener('keyup',e=>{K[e.code]=0});
cvs.addEventListener('click',()=>{if(window.__edOn&&__edOn())return;cvs.requestPointerLock()});document.addEventListener('pointerlockchange',()=>{LOCK=document.pointerLockElement===cvs});
addEventListener('mousemove',e=>{if(!LOCK)return;C.yaw-=e.movementX*.0022;C.pitch=Math.max(-1.45,Math.min(1.45,C.pitch-e.movementY*.0022))});
addEventListener('wheel',e=>{if(window.__edOn&&__edOn())return;C.spd=Math.max(1,Math.min(80,C.spd*(e.deltaY>0?.85:1.18)))},{passive:true});
/* walking: you speed up and slow down instead of snapping, follow the ground smoothly, can't climb anything steeper
   than about 45 degrees (the path is the way up), step up small ledges, and the camera sways with your stride */
const WALK=2.7,RUN=6.4,STEP=.42,MAXSLOPE=1.0;
function walk(dt){const run=K.ShiftLeft||K.ShiftRight,fx=-Math.sin(C.yaw),fz=-Math.cos(C.yaw);let mx=0,mz=0;
 if(K.KeyW){mx+=fx;mz+=fz}if(K.KeyS){mx-=fx;mz-=fz}if(K.KeyA){mx+=fz;mz-=fx}if(K.KeyD){mx-=fz;mz+=fx}
 const ml=Math.hypot(mx,mz),sp=run?RUN:WALK,tx=ml?mx/ml*sp:0,tz=ml?mz/ml*sp:0;
 const acc=B.ground?(ml?10:13):2.2,k=1-Math.exp(-acc*dt);B.vx+=(tx-B.vx)*k;B.vz+=(tz-B.vz)*k;
 /* move, one axis at a time so you slide along anything you hit */
 const tryMove=(nx,nz)=>{if(Math.abs(nx)>HALF-1||Math.abs(nz)>HALF-1||blocked(nx,nz,B.y))return false;const g=floorAt(nx,nz),d=Math.hypot(nx-B.x,nz-B.z)||1e-6;
  const [hx,hz]=toHouse(nx,nz),stairs=Math.abs(hx)<HS.deck/2+1.2&&Math.abs(hz)<HS.deck/2+1.2;   /* the cabin's steps are real steps, not a slope */
  if(!stairs&&B.ground&&g-B.y>STEP*.5&&(g-B.y)/d>MAXSLOPE&&g-B.y>.02)return false;   // too steep to walk up
  if(g-B.y>STEP)return false;B.x=nx;B.z=nz;return true};
 const ox=B.x,oz=B.z;if(!tryMove(B.x+B.vx*dt,B.z+B.vz*dt)){if(!tryMove(B.x+B.vx*dt,B.z))B.vx*=.3;if(!tryMove(B.x,B.z+B.vz*dt))B.vz*=.3}
 const moved=Math.hypot(B.x-ox,B.z-oz)/Math.max(dt,1e-4);
 /* vertical: stick to the ground going downhill, fall off real drops, jump */
 const g=floorAt(B.x,B.z);
 if(B.ground){if(g<B.y-Math.max(.35,moved*dt*1.2)){B.ground=false;B.vy=0}else{B.y=g;B.vy=0}}
 if(!B.ground){B.vy-=19*dt;B.y+=B.vy*dt;if(B.y<=g){if(B.vy<-6)B.dip=Math.min(.18,-B.vy*.012);B.y=g;B.vy=0;B.ground=true}}
 if(B.ground&&K.Space&&!B.jl){B.vy=5.4;B.ground=false;B.jl=1}if(!K.Space)B.jl=0;
 /* stride sway: one bob per step, sideways once per two steps; fades in and out with speed */
 const sr=Math.min(1,moved/RUN*1.4),stride=run?2.3:1.55;if(B.ground)B.bob+=moved*dt/stride*Math.PI;B.bobA+=((B.ground?Math.min(1,moved/WALK):0)-B.bobA)*(1-Math.exp(-8*dt));
 const amp=(run?.05:.032)*B.bobA;B.dip*=Math.exp(-9*dt);
 const eyeT=B.y+1.62+Math.sin(B.bob*2)*amp*.9-B.dip;C.y+=(eyeT-C.y)*(1-Math.exp(-(Math.abs(eyeT-C.y)>1.5?60:22)*dt));
 const side=Math.cos(B.bob)*amp*.55;C.x=B.x+Math.cos(C.yaw)*side;C.z=B.z-Math.sin(C.yaw)*side;
 B.fov+=((run&&moved>WALK*1.2?77:70)-B.fov)*(1-Math.exp(-5*dt))}
/* ---------- matrices ---------- */
const persp=(f,a,n,fa)=>{const t=1/Math.tan(f/2);return[t/a,0,0,0,0,t,0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0]};
const mul=(a,b)=>{const o=new Array(16).fill(0);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)o[j*4+i]+=a[k*4+i]*b[j*4+k];return o};
function view(){const cy=Math.cos(C.yaw),sy=Math.sin(C.yaw),cp=Math.cos(C.pitch),sp=Math.sin(C.pitch);const f=[-sy*cp,sp,-cy*cp],r=[cy,0,-sy],u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]];
 return[r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-(r[0]*C.x+r[1]*C.y+r[2]*C.z),-(u[0]*C.x+u[1]*C.y+u[2]*C.z),f[0]*C.x+f[1]*C.y+f[2]*C.z,1]}
function inv(m){const a=m,b=new Array(16);const s0=a[0]*a[5]-a[4]*a[1],s1=a[0]*a[6]-a[4]*a[2],s2=a[0]*a[7]-a[4]*a[3],s3=a[1]*a[6]-a[5]*a[2],s4=a[1]*a[7]-a[5]*a[3],s5=a[2]*a[7]-a[6]*a[3],c5=a[10]*a[15]-a[14]*a[11],c4=a[9]*a[15]-a[13]*a[11],c3=a[9]*a[14]-a[13]*a[10],c2=a[8]*a[15]-a[12]*a[11],c1=a[8]*a[14]-a[12]*a[10],c0=a[8]*a[13]-a[12]*a[9];const d=1/(s0*c5-s1*c4+s2*c3+s3*c2-s4*c1+s5*c0);
 b[0]=(a[5]*c5-a[6]*c4+a[7]*c3)*d;b[1]=(-a[1]*c5+a[2]*c4-a[3]*c3)*d;b[2]=(a[13]*s5-a[14]*s4+a[15]*s3)*d;b[3]=(-a[9]*s5+a[10]*s4-a[11]*s3)*d;b[4]=(-a[4]*c5+a[6]*c2-a[7]*c1)*d;b[5]=(a[0]*c5-a[2]*c2+a[3]*c1)*d;b[6]=(-a[12]*s5+a[14]*s2-a[15]*s1)*d;b[7]=(a[8]*s5-a[10]*s2+a[11]*s1)*d;
 b[8]=(a[4]*c4-a[5]*c2+a[7]*c0)*d;b[9]=(-a[0]*c4+a[1]*c2-a[3]*c0)*d;b[10]=(a[12]*s4-a[13]*s2+a[15]*s0)*d;b[11]=(-a[8]*s4+a[9]*s2-a[11]*s0)*d;b[12]=(-a[4]*c3+a[5]*c1-a[6]*c0)*d;b[13]=(a[0]*c3-a[1]*c1+a[2]*c0)*d;b[14]=(-a[12]*s3+a[13]*s1-a[14]*s0)*d;b[15]=(a[8]*s3-a[9]*s1+a[10]*s0)*d;return b}
function resize(){const r=Math.min(2,devicePixelRatio||1);cvs.width=innerWidth*r;cvs.height=innerHeight*r}addEventListener('resize',resize);resize();
/* ---------- loop ---------- */
let last=performance.now(),fpsA=60;
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;fpsA+=(1/Math.max(dt,1e-3)-fpsA)*.05;
 if(ED.on)ED.cam(dt);else if(FLY){const s=C.spd*(K.KeyR?4:1)*dt,fx=-Math.sin(C.yaw),fz=-Math.cos(C.yaw);
  const cp=Math.cos(C.pitch),sp=Math.sin(C.pitch);if(K.KeyW){C.x+=fx*s*cp;C.z+=fz*s*cp;C.y+=sp*s}if(K.KeyS){C.x-=fx*s*cp;C.z-=fz*s*cp;C.y-=sp*s}if(K.KeyA){C.x+=fz*s;C.z-=fx*s}if(K.KeyD){C.x-=fz*s;C.z+=fx*s}
  if(K.Space||K.KeyE)C.y+=s;if(K.ShiftLeft||K.ShiftRight||K.KeyC||K.KeyQ)C.y-=s;C.y=Math.max(floorAt(C.x,C.z)+.3,Math.min(C.y,900));C.x=Math.max(-1400,Math.min(1400,C.x));C.z=Math.max(-1400,Math.min(1400,C.z));B.fov=70}
 else walk(dt);
 const Lt=LIGHTS[LT],sl=Math.hypot(...Lt.sun),sun=Lt.sun.map(v=>v/sl);
 if(SM.lt!==LT){SM.lt=LT;SM.L=sunMatrix(sun,(HALF+60)*1.42);gl.bindFramebuffer(gl.FRAMEBUFFER,SM.fb);gl.viewport(0,0,SMN,SMN);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
  gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2.5);
  gl.useProgram(PD.p);gl.uniformMatrix4fv(PD.u.uL,false,SM.L);for(const M of[TERR,BOULM,HOUSE]){if(!M)continue;gl.bindVertexArray(M.vao);if(M.ix)gl.drawElements(gl.TRIANGLES,M.n,gl.UNSIGNED_INT,0);else gl.drawArrays(gl.TRIANGLES,0,M.n)}
  gl.useProgram(PDM.p);gl.uniformMatrix4fv(PDM.u.uL,false,SM.L);for(const p of MD.props){const M=PT[p[0]];if(!M||!M.ready)continue;gl.uniform3fv(PDM.u.uPos,[p[1],p[2],p[3]]);gl.uniform2fv(PDM.u.uRot,[Math.cos(p[4]),Math.sin(p[4])]);gl.uniform1f(PDM.u.uScale,p[5]);gl.bindVertexArray(M.vao);gl.drawArrays(gl.TRIANGLES,0,M.n)}
  gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null);if(!PT.every(M=>!M||M.ready))SM.lt=-1}
 gl.viewport(0,0,cvs.width,cvs.height);const PR=persp(B.fov*Math.PI/180,cvs.width/cvs.height,.08,2500),VP=mul(PR,view());ED.VP=VP;
 gl.clearColor(...Lt.fog,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.disable(gl.DEPTH_TEST);gl.useProgram(PS.p);gl.uniformMatrix4fv(PS.u.uIVP,false,inv(mul(PR,(()=>{const v=view();v[12]=v[13]=v[14]=0;return v})())));gl.uniform3fv(PS.u.uSun,sun);gl.uniform3fv(PS.u.uTop,Lt.top);gl.uniform3fv(PS.u.uHor,Lt.hor);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,SM.tex);gl.activeTexture(gl.TEXTURE0);
 const com=p=>{if(p.u.uSM){gl.uniform1i(p.u.uSM,1);gl.uniformMatrix4fv(p.u.uL,false,SM.L);gl.uniform1f(p.u.uUseSM,1)}gl.uniform3fv(p.u.uSun,sun);gl.uniform3fv(p.u.uSunC,Lt.sc);gl.uniform3fv(p.u.uAmb,Lt.amb);gl.uniform3fv(p.u.uFog,Lt.fog);gl.uniform1f(p.u.uFogF,1150);gl.uniform3fv(p.u.uCam,[C.x,C.y,C.z]);gl.uniformMatrix4fv(p.u.uVP,false,VP)};
 gl.useProgram(PG.p);com(PG);for(const M of[TERR,SKIRT,BACK,HOUSE,RAIL,CLOUD,BOULM]){if(!M)continue;gl.bindVertexArray(M.vao);if(M.ix)gl.drawElements(gl.TRIANGLES,M.n,gl.UNSIGNED_INT,0);else gl.drawArrays(gl.TRIANGLES,0,M.n)}
 if(!MD.nopath){gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-4);gl.bindVertexArray(PATHM.vao);gl.drawArrays(gl.TRIANGLES,0,PATHM.n);gl.disable(gl.POLYGON_OFFSET_FILL)}
 /* props: skip the ones behind you */
 gl.useProgram(PM.p);com(PM);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(PM.u.uTex,0);const fx=-Math.sin(C.yaw),fz=-Math.cos(C.yaw);let drawn=0;
 for(const p of MD.props){const M=PT[p[0]];if(!M||!M.ready)continue;const dx=p[1]-C.x,dz=p[3]-C.z;if(dx*fx+dz*fz<-p[5]*1.2&&dx*dx+dz*dz>p[5]*p[5]*2)continue;if(dx*dx+dz*dz>490000)continue;
  gl.bindTexture(gl.TEXTURE_2D,M.tex);gl.uniform3fv(PM.u.uPos,[p[1],p[2],p[3]]);gl.uniform2fv(PM.u.uRot,[Math.cos(p[4]),Math.sin(p[4])]);gl.uniform1f(PM.u.uScale,p[5]);gl.bindVertexArray(M.vao);gl.drawArrays(gl.TRIANGLES,0,M.n);drawn++}
 if(SMOKE.ready){gl.bindTexture(gl.TEXTURE_2D,SMOKE.tex);gl.bindVertexArray(SMOKE.vao);for(let k=0;k<7;k++){const t=((now/1000*.22+k/7)%1),r=.35+t*1.4;
  gl.uniform3fv(PM.u.uPos,[CHIM[0]+t*t*5,CHIM[1]+t*7,CHIM[2]+t*1.2]);gl.uniform2fv(PM.u.uRot,[Math.cos(k+t),Math.sin(k+t)]);gl.uniform1f(PM.u.uScale,r*(1-t*.55));gl.drawArrays(gl.TRIANGLES,0,SMOKE.n)}}
 /* characters */
 gl.useProgram(PK.p);com(PK);gl.uniform1i(PK.u.uTex,0);
 for(const m of SHOW){const M=m.M;if(!M.ready||!M.joints)continue;m.at+=dt;const an=animOf(m);pose(M,an,m.at);gl.uniformMatrix4fv(PK.u['uJ[0]'],false,M.ji);gl.bindTexture(gl.TEXTURE_2D,M.tex);
  gl.uniform3fv(PK.u.uPos,[m.x,floorAt(m.x,m.z)-M.y0*m.h/M.h,m.z]);const yw=m.yaw+(m.yawOff||0);gl.uniform2fv(PK.u.uRot,[Math.cos(yw),Math.sin(yw)]);gl.uniform1f(PK.u.uScale,m.h/M.h);gl.bindVertexArray(M.vao);gl.drawArrays(gl.TRIANGLES,0,M.n)}
 if(WATERM){gl.useProgram(PW.p);com(PW);gl.uniform1f(PW.u.uT,now/1000);gl.uniform3fv(PW.u.uSky,Lt.hor);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  gl.bindVertexArray(WATERM.vao);gl.drawArrays(gl.TRIANGLES,0,WATERM.n);gl.depthMask(true);gl.disable(gl.BLEND)}
 ED.overlay();
 const hp=floorAt(C.x,C.z);
 document.getElementById('hud').innerHTML=`<b>Three Fingers</b> · ${Lt.n} · ${ED.on?'editing: '+ED.tool:FLY?'flying':'on foot'} · ${Math.round(FLY?C.y:B.y)} m up · ${Math.round(fpsA)} fps<br><small>${ED.on?'Hold right mouse to look · WASD move · Space/C up/down · Shift fast':!LOCK?(FLY?'Flying · ':'')+'Click to look around (WASD moves now)':FLY?'WASD fly where you look · Space/E up · Shift/C/Q down · hold R fast · scroll speed · V or F walk · L light · Esc free mouse':'WASD walk · Shift run · Space jump · V or F fly · T trailhead · H lookout · L light · Esc free mouse'}</small>`;
 requestAnimationFrame(loop)}
/* ======================= MAP EDITOR (Tab) =======================
   Fly the camera, place and shape the rocks, paint the ground, move the house. Saves in this browser;
   Export gives a level file to send back so it can be built into the game. */
window.__edOn=()=>ED.on;const ED={on:false,tool:'select',sel:null,kit:'lookout_mtn',size:30,brush:{r:24,s:.5},down:false,rmb:false,mx:0,my:0,dirty:0,last:0,VP:null,undo:[],flatY:null};
const KITS=Object.keys(window.ROCKKIT||{});
const b64enc=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
ED.level=()=>({v:1,n:NN,half:HALF,h:b64enc(HT),inst:MD.inst,props:MD.props,house:{x:MD.house.x,y:MD.house.y,z:MD.house.z,ang:MD.house.ang}});
ED.save=()=>{try{localStorage.setItem(LKEY,JSON.stringify(ED.level()));ED.dirty=0;ED.msg('Saved in this browser')}catch(e){ED.msg('Could not save: '+e.message)}};
ED.snap=()=>{ED.undo.push({inst:JSON.stringify(MD.inst),props:JSON.stringify(MD.props),house:JSON.stringify(MD.house),h:HT.slice()});if(ED.undo.length>25)ED.undo.shift()};
ED.restore=()=>{const u=ED.undo.pop();if(!u)return ED.msg('Nothing to undo');MD.inst=JSON.parse(u.inst);MD.props=JSON.parse(u.props);Object.assign(MD.house,JSON.parse(u.house));HT.set(u.h);
 updateTerr(0,NN);buildRocks();houseMoved();ED.sel=null;ED.changed();ED.msg('Undone')};
ED.changed=()=>{ED.dirty=1;SM.lt=-1};
function houseMoved(){hc=Math.cos(HS.ang);hs=Math.sin(HS.ang);buildHouse();CHIM[0]=HS.x;CHIM[1]=HS.y+HS.deckY+2.7+1.7+.35;CHIM[2]=HS.z}
/* ---------- the panel ---------- */
const edp=document.createElement('div');edp.id='edpanel';
edp.style.cssText="position:fixed;left:10px;top:58px;width:250px;max-height:calc(100% - 80px);overflow:auto;background:rgba(24,22,30,.86);border:1px solid #6b5f80;border-radius:6px;padding:10px;color:#eee;font:13px system-ui,sans-serif;display:none;z-index:6";
const TOOLS=[['select','Select / move (click a rock, tree or house)'],['place','Place rock'],['tree','Place tree'],['raise','Raise ground'],['lower','Lower ground'],['smooth','Smooth ground'],['flatten','Flatten ground'],['house','Move house']];
edp.innerHTML=`<div style="font-weight:600;color:#ffd040;margin-bottom:6px">Map editor <span style="float:right;color:#aaa;font-weight:400">Tab to close</span></div>
<div id="edtools"></div>
<div style="margin:8px 0 4px">Rock piece</div><select id="edkit" style="width:100%">${KITS.map(k=>`<option ${k===ED.kit?'selected':''}>${k}</option>`).join('')}</select>
<div style="margin:8px 0 2px">New rock height <b id="edszv">${ED.size}</b> m</div><input id="edsz" type="range" min="1" max="200" value="${ED.size}" style="width:100%">
<div style="margin:8px 0 2px">Brush size <b id="edbrv">${ED.brush.r}</b> m</div><input id="edbr" type="range" min="2" max="150" value="${ED.brush.r}" style="width:100%">
<div style="margin:4px 0 2px">Brush strength <b id="edbsv">${ED.brush.s}</b></div><input id="edbs" type="range" min="5" max="100" value="${ED.brush.s*100}" style="width:100%">
<div id="edsel" style="margin:8px 0;padding:6px;background:rgba(255,255,255,.06);border-radius:4px;min-height:34px">Nothing selected</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:5px">
<button id="edsave">Save</button><button id="edundo">Undo (Ctrl+Z)</button><button id="edexp">Export level</button><button id="edimp">Import level</button><button id="edreset" style="grid-column:span 2">Reset to the original map</button></div>
<input id="edfile" type="file" accept=".json" style="display:none">
<div id="edmsg" style="margin-top:6px;color:#9fd29f;min-height:16px"></div>
<div style="margin-top:8px;color:#bbb;line-height:1.45">
<b>Camera</b>: WASD move, Space up, C down, hold Shift fast, hold right mouse to look, scroll = speed<br>
<b>Selected rock/tree</b>: drag to move · Q/E turn · scroll bigger/smaller · Alt+scroll taller/flatter · Shift+scroll wider/narrower · R/F up/down · Ctrl+D copy · Delete · Esc deselect<br>
<b>Brushes</b>: hold left mouse and paint · [ ] size<br>
Rivers and the lake are fixed for now.</div>`;
document.body.appendChild(edp);
const $=id=>document.getElementById(id);
for(const [t,label] of TOOLS){const b=document.createElement('button');b.textContent=label.split(' (')[0];b.title=label;b.dataset.t=t;b.style.cssText='margin:2px;padding:4px 7px;font-size:12px';b.onclick=()=>{ED.tool=t;ED.updUI()};$('edtools').appendChild(b)}
for(const b of edp.querySelectorAll('button'))b.style.cursor='pointer';
$('edkit').onchange=e=>{ED.kit=e.target.value;ED.tool='place';ED.updUI()};
$('edsz').oninput=e=>{ED.size=+e.target.value;$('edszv').textContent=ED.size};
$('edbr').oninput=e=>{ED.brush.r=+e.target.value;$('edbrv').textContent=ED.brush.r};
$('edbs').oninput=e=>{ED.brush.s=e.target.value/100;$('edbsv').textContent=ED.brush.s.toFixed(2)};
$('edsave').onclick=()=>ED.save();$('edundo').onclick=()=>ED.restore();
$('edexp').onclick=()=>{const blob=new Blob([JSON.stringify(ED.level())],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='three-fingers-level.json';a.click();ED.msg('Exported three-fingers-level.json')};
$('edimp').onclick=()=>$('edfile').click();
$('edfile').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{const L=JSON.parse(t);if(L.n!==NN||L.half!==HALF)return ED.msg('That level is for a different map size');localStorage.setItem(LKEY,t);location.reload()})};
$('edreset').onclick=()=>{if(confirm('Throw away your edits and go back to the original map?')){localStorage.removeItem(LKEY);location.reload()}};
ED.msg=t=>{$('edmsg').textContent=t;clearTimeout(ED._mt);ED._mt=setTimeout(()=>$('edmsg').textContent='',3500)};
ED.updUI=()=>{for(const b of $('edtools').children)b.style.background=b.dataset.t===ED.tool?'#ffd040':'';const s=ED.sel;
 $('edsel').innerHTML=!s?'Nothing selected':s.type==='rock'?(()=>{const I=MD.inst[s.i];return `<b>${I[0]}</b><br>height ${I[6].toFixed(1)} m · width ${(I[5]*ROCKKIT[I[0]].w).toFixed(0)} m · turned ${Math.round(I[4]*57.3)%360}°`})():
  s.type==='tree'?`<b>${MD.types[MD.props[s.i][0]]}</b> · ${MD.props[s.i][5].toFixed(1)} m`:'<b>The house</b>'};
ED.toggle=()=>{ED.on=!ED.on;edp.style.display=ED.on?'block':'none';if(ED.on){FLY=true;if(document.pointerLockElement)document.exitPointerLock();ED.updUI()}else{ED.sel=null;buildRocks();if(ED.dirty)ED.save()}};
{const eb=document.createElement('button');eb.textContent='Edit map (Tab)';eb.style.cssText="position:fixed;right:110px;top:10px;padding:8px 14px;font:15px 'RS',sans-serif;color:#ffd040;background:rgba(30,26,20,.75);border:1px solid #8a7550;border-radius:4px;cursor:pointer;z-index:5";eb.onclick=e=>{e.stopPropagation();ED.toggle();eb.blur()};document.body.appendChild(eb)}
/* ---------- rays from the mouse ---------- */
function mouseRay(mx,my){const iv=inv(ED.VP),w=cvs.clientWidth,h=cvs.clientHeight,nx=mx/w*2-1,ny=1-my/h*2;
 const un=(z)=>{const x=iv[0]*nx+iv[4]*ny+iv[8]*z+iv[12],y=iv[1]*nx+iv[5]*ny+iv[9]*z+iv[13],zz=iv[2]*nx+iv[6]*ny+iv[10]*z+iv[14],ww=iv[3]*nx+iv[7]*ny+iv[11]*z+iv[15];return[x/ww,y/ww,zz/ww]};
 const a=un(-1),b=un(1),d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d);return{o:a,d:d.map(v=>v/l)}}
function groundHit(r,withRock){let t=0,prev=0;const H=(x,z)=>withRock?Math.max(terrH(x,z),rockAt(x,z)):terrH(x,z);
 for(let k=0;k<4000&&t<3000;k++){const x=r.o[0]+r.d[0]*t,y=r.o[1]+r.d[1]*t,z=r.o[2]+r.d[2]*t;if(Math.abs(x)>HALF*1.5||Math.abs(z)>HALF*1.5)return null;const g=H(x,z);
  if(y<g){let a=prev,b=t;for(let i=0;i<20;i++){const m=(a+b)/2,X=r.o[0]+r.d[0]*m,Y=r.o[1]+r.d[1]*m,Z=r.o[2]+r.d[2]*m;if(Y<H(X,Z))b=m;else a=m}return{t:b,p:[r.o[0]+r.d[0]*b,r.o[1]+r.d[1]*b,r.o[2]+r.d[2]*b]}}
  prev=t;t+=Math.max(.5,Math.min(20,(y-g)*.5))}return null}
function pick(r){let best=null;const ell=(cx,cy,cz,rx,ry,rz)=>{const ox=(r.o[0]-cx)/rx,oy=(r.o[1]-cy)/ry,oz=(r.o[2]-cz)/rz,dx=r.d[0]/rx,dy=r.d[1]/ry,dz=r.d[2]/rz,a=dx*dx+dy*dy+dz*dz,b=2*(ox*dx+oy*dy+oz*dz),c=ox*ox+oy*oy+oz*oz-1,D=b*b-4*a*c;if(D<0)return 1e9;const t=(-b-Math.sqrt(D))/(2*a);return t>0?t:1e9};
 MD.inst.forEach((I,i)=>{const k=ROCKKIT[I[0]];if(!k)return;const t=ell(I[1],I[2]+I[6]*.45,I[3],k.w*I[5]*.4,I[6]*.5,k.d*I[7]*.4);if(t<1e8&&(!best||t<best.t))best={type:'rock',i,t}});
 MD.props.forEach((p,i)=>{const t=ell(p[1],p[2]+p[5]*.5,p[3],p[5]*.25,p[5]*.55,p[5]*.25);if(t<1e8&&(!best||t<best.t))best={type:'tree',i,t}});
 {const t=ell(HS.x,HS.y+2.5,HS.z,5,4,5);if(t<1e8&&(!best||t<best.t))best={type:'house',t}}
 const g=groundHit(r,false);if(best&&g&&g.t<best.t-2)return null;return best}
/* ---------- mouse and keys ---------- */
cvs.addEventListener('contextmenu',e=>{if(ED.on)e.preventDefault()});
cvs.addEventListener('mousedown',e=>{if(!ED.on)return;ED.mx=e.offsetX;ED.my=e.offsetY;if(e.button===2){ED.rmb=true;return}if(e.button!==0)return;
 const r=mouseRay(e.offsetX,e.offsetY);
 if(ED.tool==='select'){const p=pick(r);ED.sel=p?{type:p.type,i:p.i}:null;if(p){ED.snap();const g=groundHit(r,false),o=ED.selPos();ED.down=true;ED.grab=g?[o[0]-g.p[0],o[2]-g.p[2]]:[0,0];ED.dy=o[1]-terrH(o[0],o[2])}ED.updUI();return}
 const g=groundHit(r,ED.tool==='house');if(!g)return;
 if(ED.tool==='place'){ED.snap();const k=ROCKKIT[ED.kit],h=ED.size;MD.inst.push([ED.kit,g.p[0],terrH(g.p[0],g.p[2])-.12*h,g.p[2],Math.random()*6.283,h,h,h]);ED.sel={type:'rock',i:MD.inst.length-1};buildRocks(false);ED.changed();ED.updUI();ED.tool='select';ED.updUI();return}
 if(ED.tool==='tree'){ED.snap();MD.props.push([Math.floor(Math.random()*3),g.p[0],terrH(g.p[0],g.p[2])-.3,g.p[2],Math.random()*6.283,7+Math.random()*7]);ED.changed();return}
 if(ED.tool==='house'){ED.snap();HS.x=g.p[0];HS.z=g.p[2];HS.y=Math.max(terrH(HS.x,HS.z),rockAt(HS.x,HS.z));houseMoved();ED.changed();ED.sel={type:'house'};ED.updUI();return}
 ED.snap();ED.down=true;ED.flatY=terrH(g.p[0],g.p[2])});
addEventListener('mouseup',e=>{if(!ED.on)return;if(e.button===2){ED.rmb=false;return}if(ED.down){ED.down=false;if(ED.sel&&ED.sel.type==='rock')buildRocks();ED.changed()}});
cvs.addEventListener('mousemove',e=>{if(!ED.on)return;if(ED.rmb){C.yaw-=(e.offsetX-ED.mx)*.004;C.pitch=Math.max(-1.45,Math.min(1.45,C.pitch-(e.offsetY-ED.my)*.004))}ED.mx=e.offsetX;ED.my=e.offsetY;
 if(ED.down&&ED.tool==='select'&&ED.sel){const g=groundHit(mouseRay(ED.mx,ED.my),false);if(g){const x=g.p[0]+ED.grab[0],z=g.p[2]+ED.grab[1];ED.setPos(x,terrH(x,z)+ED.dy,z)}}});
ED.selPos=()=>{const s=ED.sel;if(s.type==='rock'){const I=MD.inst[s.i];return[I[1],I[2],I[3]]}if(s.type==='tree'){const p=MD.props[s.i];return[p[1],p[2],p[3]]}return[HS.x,HS.y,HS.z]};
ED.setPos=(x,y,z)=>{const s=ED.sel;if(s.type==='rock'){const I=MD.inst[s.i];I[1]=x;I[2]=y;I[3]=z;buildRocks(false)}else if(s.type==='tree'){const p=MD.props[s.i];p[1]=x;p[2]=y;p[3]=z}else{HS.x=x;HS.y=y;HS.z=z;houseMoved()}ED.dirty=1};
cvs.addEventListener('wheel',e=>{if(!ED.on)return;e.preventDefault();const f=e.deltaY>0?1/1.06:1.06,s=ED.sel;
 if(s&&s.type==='rock'){const I=MD.inst[s.i];if(e.altKey)I[6]*=f;else if(e.shiftKey){I[5]*=f;I[7]*=f}else{I[5]*=f;I[6]*=f;I[7]*=f}buildRocks(false);ED.changed();ED.updUI();clearTimeout(ED._wt);ED._wt=setTimeout(()=>buildRocks(),400)}
 else if(s&&s.type==='tree'){MD.props[s.i][5]*=f;ED.changed();ED.updUI()}
 else C.spd=Math.max(2,Math.min(300,C.spd*(e.deltaY>0?.85:1.18)))},{passive:false});
addEventListener('keydown',e=>{if(e.code==='Tab'){e.preventDefault();ED.toggle();return}if(!ED.on)return;const s=ED.sel;
 if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ'){e.preventDefault();ED.restore();return}
 if((e.ctrlKey||e.metaKey)&&e.code==='KeyD'&&s&&s.type!=='house'){e.preventDefault();ED.snap();if(s.type==='rock'){const I=MD.inst[s.i].slice();I[1]+=I[5]*.6;I[3]+=I[7]*.3;MD.inst.push(I);ED.sel={type:'rock',i:MD.inst.length-1};buildRocks()}else{const p=MD.props[s.i].slice();p[1]+=4;MD.props.push(p);ED.sel={type:'tree',i:MD.props.length-1}}ED.changed();ED.updUI();return}
 if((e.code==='Delete'||e.code==='Backspace')&&s&&s.type!=='house'){ED.snap();if(s.type==='rock'){MD.inst.splice(s.i,1);buildRocks()}else MD.props.splice(s.i,1);ED.sel=null;ED.changed();ED.updUI()}
 if(e.code==='Escape'){ED.sel=null;ED.updUI()}
 if(e.code==='BracketLeft'){ED.brush.r=Math.max(2,ED.brush.r/1.15);$('edbr').value=ED.brush.r;$('edbrv').textContent=Math.round(ED.brush.r)}
 if(e.code==='BracketRight'){ED.brush.r=Math.min(150,ED.brush.r*1.15);$('edbr').value=ED.brush.r;$('edbrv').textContent=Math.round(ED.brush.r)}
 if(['KeyQ','KeyE','KeyR','KeyF'].includes(e.code)&&s&&!e.repeat)ED.snap()});
/* ---------- each frame while editing ---------- */
ED.cam=dt=>{const s=C.spd*(K.ShiftLeft||K.ShiftRight?4:1)*dt,fx=-Math.sin(C.yaw),fz=-Math.cos(C.yaw),cp=Math.cos(C.pitch),sp=Math.sin(C.pitch);
 if(K.KeyW){C.x+=fx*s*cp;C.z+=fz*s*cp;C.y+=sp*s}if(K.KeyS){C.x-=fx*s*cp;C.z-=fz*s*cp;C.y-=sp*s}if(K.KeyA){C.x+=fz*s;C.z-=fx*s}if(K.KeyD){C.x-=fz*s;C.z+=fx*s}
 if(K.Space)C.y+=s;if(K.KeyC)C.y-=s;C.y=Math.max(floorAt(C.x,C.z)+.5,Math.min(C.y,1500));B.fov=70;
 const sl=ED.sel;
 if(sl&&sl.type!=='house'||sl&&sl.type==='house'){let ch=0;const turn=(K.KeyQ?-1:0)+(K.KeyE?1:0),up=(K.KeyR?1:0)-(K.KeyF?1:0);
  if(turn){ch=1;if(sl.type==='rock')MD.inst[sl.i][4]+=turn*dt*1.2;else if(sl.type==='tree')MD.props[sl.i][4]+=turn*dt*1.2;else{HS.ang+=turn*dt*1.2;houseMoved()}}
  if(up){ch=1;const sp2=(sl.type==='rock'?Math.max(2,MD.inst[sl.i][6]*.4):2)*dt*up;if(sl.type==='rock')MD.inst[sl.i][2]+=sp2;else if(sl.type==='tree')MD.props[sl.i][2]+=sp2;else{HS.y+=sp2;houseMoved()}}
  if(ch){if(sl.type==='rock'){buildRocks(false);clearTimeout(ED._kt);ED._kt=setTimeout(()=>buildRocks(),300)}ED.changed();ED.updUI()}}
 if(ED.down&&['raise','lower','smooth','flatten'].includes(ED.tool)){const g=groundHit(mouseRay(ED.mx,ED.my),false);if(g)ED.paint(g.p[0],g.p[2],dt)}
 if(ED.dirty&&performance.now()-ED.last>4000){ED.last=performance.now();ED.save()}};
ED.paint=(x,z,dt)=>{const R=ED.brush.r,S=ED.brush.s,i0=Math.max(1,Math.floor((x-R+HALF)/CELL)),i1=Math.min(NN-1,Math.ceil((x+R+HALF)/CELL)),j0=Math.max(1,Math.floor((z-R+HALF)/CELL)),j1=Math.min(NN-1,Math.ceil((z+R+HALF)/CELL)),n=NN+1;
 const old=ED.tool==='smooth'?HT.slice(0):null;
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const px=-HALF+i*CELL,pz=-HALF+j*CELL,d=Math.hypot(px-x,pz-z)/R;if(d>=1)continue;const f=(1-d*d)**2,k=j*n+i;
  if(ED.tool==='raise')HT[k]+=f*S*dt*25;else if(ED.tool==='lower')HT[k]-=f*S*dt*25;
  else if(ED.tool==='flatten')HT[k]+=(ED.flatY-HT[k])*Math.min(1,f*S*dt*6);
  else{let a=0;for(let b=-2;b<=2;b++)for(let c=-2;c<=2;c++)a+=old[Math.min(NN,Math.max(0,j+b))*n+Math.min(NN,Math.max(0,i+c))];HT[k]+=(a/25-HT[k])*Math.min(1,f*S*dt*8)}}
 updateTerr(j0-1,j1+1);ED.dirty=1};
/* outlines: the brush on the ground, a ring round the selection */
ED.overlay=()=>{const w=cvs.clientWidth,h=cvs.clientHeight;if(ov.width!==w||ov.height!==h){ov.width=w;ov.height=h}g2.clearRect(0,0,w,h);if(!ED.on)return;
 const P=(x,y,z)=>{const m=ED.VP,X=m[0]*x+m[4]*y+m[8]*z+m[12],Y=m[1]*x+m[5]*y+m[9]*z+m[13],W=m[3]*x+m[7]*y+m[11]*z+m[15];if(W<.1)return null;return[(X/W*.5+.5)*w,(1-(Y/W*.5+.5))*h]};
 const ring=(cx,cz,r,yf,col)=>{g2.strokeStyle=col;g2.lineWidth=2;g2.beginPath();let first=true;for(let k=0;k<=48;k++){const a=k/48*6.283,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,q=P(x,yf(x,z)+.3,z);if(!q){first=true;continue}if(first){g2.moveTo(q[0],q[1]);first=false}else g2.lineTo(q[0],q[1])}g2.stroke()};
 if(['raise','lower','smooth','flatten'].includes(ED.tool)){const g=groundHit(mouseRay(ED.mx,ED.my),false);if(g)ring(g.p[0],g.p[2],ED.brush.r,terrH,'rgba(255,208,64,.9)')}
 const s=ED.sel;if(s){let x,z,r;if(s.type==='rock'){const I=MD.inst[s.i],k=ROCKKIT[I[0]];x=I[1];z=I[3];r=Math.max(k.w*I[5],k.d*I[7])*.5}else if(s.type==='tree'){const p=MD.props[s.i];x=p[1];z=p[3];r=p[5]*.3}else{x=HS.x;z=HS.z;r=6}
  ring(x,z,r,(a,b)=>Math.max(terrH(a,b),s.type==='house'?HS.y:-1e9),'rgba(120,220,255,.95)')}};

requestAnimationFrame(loop);window.__viewer={ED,step:walk,K,C,B,SHOW,LIGHTS,floorAt,terrH,MD,set L(v){LT=v},get FLY(){return FLY},set FLY(v){FLY=v}};
})();
