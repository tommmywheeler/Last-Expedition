/* ======================================================================
   IMPORTED MODELS (test) — textured meshes made in Meshy, drawn alongside the game's own box models.
   · models/<name>.js holds the mesh as interleaved triangles [x,y,z, nx,ny,nz, u,v] (base64 Float32) and its texture
     as a data URL, so it works from file:// as well as a server. Feet at y=0, height 1, front facing +Z.
   · Anything drawn with humanoid() whose look has mesh:'<name>' is queued and drawn with the textured program instead
     of boxes. Lit like everything else: sun shading, ambient/day light, nearby fires and lamps, distance fog.
   · No rig yet: the model stands as exported (T-pose). Animation comes later with a rigged .glb.
   ====================================================================== */
const MESHES={},MESHQ=[];
const PM=prog(`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aUV;
uniform mat4 uVP;uniform vec3 uCam,uPos;uniform vec2 uRot;uniform float uScale;out vec3 vN,vW;out vec2 vUV;out float vD;
void main(){vec3 p=aP*uScale;/* local +Z front turned to the game's forward (-sin yaw, -cos yaw) */
 float c=uRot.x,s=uRot.y;vec3 w=vec3(-c*p.x-s*p.z,p.y,s*p.x-c*p.z)+uPos;vN=vec3(-c*aN.x-s*aN.z,aN.y,s*aN.x-c*aN.z);
 vW=w;vUV=aUV;vD=length(w-uCam);gl_Position=uVP*vec4(w,1.);}`,
`#version 300 es
precision highp float;uniform sampler2D uTex;uniform float uDay;uniform vec3 uAmb,uSunD;${FOG_GLSL}${LIGHTS_GLSL}
in vec3 vN,vW;in vec2 vUV;in float vD;out vec4 o;
void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 c=texture(uTex,vUV).rgb;
 float sh=.62+.38*max(0.,dot(n,uSunD));vec3 lit=c*(sh*(uAmb*uDay+vec3(.05))+plight(vW)*sh);o=vec4(fog(lit,vD),1.);}`);
function meshGet(name){let M=MESHES[name];if(M)return M.ready?M:null;const D=window.MODELDATA&&MODELDATA[name];if(!D)return null;
 M=MESHES[name]={ready:0};const bin=atob(D.v),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
 M.vao=gl.createVertexArray();gl.bindVertexArray(M.vao);M.vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,M.vbo);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(u8.buffer),gl.STATIC_DRAW);
 [[0,3,0],[1,3,12],[2,2,24]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,32,o)});gl.bindVertexArray(null);M.n=D.n;
 const img=new Image();img.onload=()=>{M.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,M.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);M.ready=1};img.src=D.tex;return null}
/* queue instead of boxes */
{const _hu=humanoid;window.humanoid=humanoid=function(look,x,y,z,yaw){if(look&&look.mesh){/* not loaded yet: draw nothing this frame (it has no box look to fall back on) */if(meshGet(look.mesh))MESHQ.push({m:look.mesh,x,y,z,yaw,s:look.meshH||1.8});return}return _hu.apply(this,arguments)}}
/* drawn right after the entity pass (flushSP runs there every frame), before the water */
{const _fs=flushSP;window.flushSP=flushSP=function(){try{if(MESHQ.length){const L=Math.hypot(...SUN)||1;gl.useProgram(PM.p);gl.disable(gl.CULL_FACE);gl.uniformMatrix4fv(PM.u.uVP,false,VP);gl.uniform3fv(PM.u.uCam,[CAM.x,CAM.y,CAM.z]);
  gl.uniform3fv(PM.u.uSunD,[SUN[0]/L,Math.max(.25,SUN[1]/L),SUN[2]/L]);setCommon(PM,lightsNear());gl.activeTexture(gl.TEXTURE0);gl.uniform1i(PM.u.uTex,0);
  for(const q of MESHQ){const M=MESHES[q.m];gl.bindTexture(gl.TEXTURE_2D,M.tex);gl.uniform3fv(PM.u.uPos,[q.x,q.y,q.z]);gl.uniform2fv(PM.u.uRot,[Math.cos(q.yaw),Math.sin(q.yaw)]);gl.uniform1f(PM.u.uScale,q.s);gl.bindVertexArray(M.vao);gl.drawArrays(gl.TRIANGLES,0,M.n)}
  gl.bindVertexArray(null)}}catch(e){console.error(e)}MESHQ.length=0;return _fs.apply(this,arguments)}}

/* ======================================================================
   TEST AREA — just north of Brackenford's north gate. You always start here in this build (TEST_SPAWN in ui.js),
   facing north, with the test ranger a few steps ahead looking back at you. /test takes you back.
   ====================================================================== */
const TESTA={x:.5,z:-88,npc:{x:.5,z:-95}};
NPCD.ranger={n:'Ranger (Meshy test)',opts:['Talk-to','Examine'],look:{mesh:'ranger',meshH:1.8}};
(function testBoot(){const L=document.getElementById('load');if(!L||L.style.display!=='none'||!NPCS.length){setTimeout(testBoot,300);return}
 if(NPCS.some(n=>n.k==='ranger'))return;const n=addNpc('ranger',Math.floor(TESTA.npc.x),Math.floor(TESTA.npc.z),0);n.x=TESTA.npc.x;n.z=TESTA.npc.z;n.home.x=n.x;n.home.z=n.z;n.yaw=Math.PI;n.look=NPCD.ranger.look;
 /* stand on the real ground (addNpc puts everyone at town height) */setInterval(()=>{const h=terrH(n.x,n.z);if(!isNaN(h))n.y=h;else{const f=floorAt(n.x,n.z,250);if(isFinite(f))n.y=f}},500)})();
{const _na=npcAct;window.npcAct=npcAct=function(n,op){if(n.k!=='ranger')return _na.apply(this,arguments);n.talk=performance.now()+6000;
 if(op==='Examine')return msg('A test model from Meshy: 6,044 triangles, one 1024px texture, no rig yet.');
 const l=['Just testing. Don\'t mind me.','They tell me I\'ll learn to walk soon.','Fine weather for standing very still.'][ri(0,2)];say(n,l);talk(NPCD.ranger.n,l)}}
{const _rc=runCommand;window.runCommand=runCommand=function(c){if(/^\/test\b/i.test(c)){tpTo(TESTA.x,TESTA.z);P.yaw=0;P.pitch=0;msg('Test area.');return}return _rc.apply(this,arguments)}}
