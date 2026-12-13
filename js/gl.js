'use strict';
/* ===================== WebGL2 setup ===================== */
const cvs=$('#gl');const gl=cvs.getContext('webgl2',{antialias:(()=>{try{return localStorage.getItem('eb_aa')!=='0'}catch(e){return true}})(),powerPreference:'high-performance'});
if(!gl){document.body.innerHTML='<p style="color:#fff;padding:20px;font:16px sans-serif">This game needs WebGL2, which your browser or device does not support.</p>'}
const ov=$('#ov'),o2=ov.getContext('2d');
function sh(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s)+src);return s}
function prog(vs,fs){const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name)}return{p,u}}
const LIGHTS_GLSL=`uniform vec4 uL[12];uniform vec3 uLC[12];vec3 plight(vec3 w){vec3 s=vec3(0);for(int i=0;i<12;i++){float d=length(w-uL[i].xyz);float k=max(0.,1.-d/uL[i].w);s+=uLC[i]*k*k;}return s;}`;
const FOG_GLSL=`uniform vec3 uFog;uniform float uFogN,uFogF;vec3 grade(vec3 c){float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,.74);return c*vec3(.95,.93,.86);}vec3 fog(vec3 c,float d){float f=clamp((d-uFogN)/(uFogF-uFogN),0.,1.);f=mix(f*f,1.-(1.-f)*(1.-f),f);f=mix(f,f*f*(3.-2.*f),.5);return mix(grade(c),uFog,f);}`;
/* chunk program */
const PC=prog(`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in float aT;layout(location=2)in vec2 aC;layout(location=3)in float aS;layout(location=4)in float aF;
uniform mat4 uVP;uniform vec3 uOff,uCam;uniform float uT;
out vec2 vUV;out float vS,vF,vD,vT;out vec3 vW;
void main(){vec3 p=aP/64.+uOff;float f=aF;
 if(f==1.||f==6.){p.x+=sin(uT*1.3+p.y*.9+p.z*.6)*.035;p.z+=cos(uT*1.1+p.x*.7)*.03;}
 if(f==4.&&aC.y<.5){p.x+=sin(uT*2.+p.x*1.3+p.z)*.08;p.z+=cos(uT*1.7+p.z*1.1)*.06;}
 if(f==2.||f==7.||f==8.){p.y+=-.12+sin(uT*1.4+p.x*.6+p.z*.8)*(f==7.?.025:f==8.?.06:.03);}if(f==9.)p.y-=.06;
 vW=p;gl_Position=uVP*vec4(p,1.);float tx=mod(aT,16.),ty=floor(aT/16.);vUV=(vec2(tx,ty)+mix(vec2(.002),vec2(.998),aC))/16.;vS=aS/255.;vF=f;vT=aT;vD=length(p-uCam);}`,
`#version 300 es
precision highp float;uniform sampler2D uTex;uniform float uDay,uT;uniform vec3 uSun,uAmb,uCam;${FOG_GLSL}${LIGHTS_GLSL}
in vec2 vUV;in float vS,vF,vD,vT;in vec3 vW;out vec4 o;
float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 c;float a=1.;float F=floor(vF+.5);
 if(F==2.){/* still lake: dark, greenish, barely moving */vec2 q=vW.xz*.25+vec2(uT*.03,uT*.02);float w=sin(q.x*3.+sin(q.y*2.))*.5+sin(q.y*4.-uT*.3)*.3;c=mix(vec3(.08,.22,.32),vec3(.17,.34,.46),.5+.25*w);c+=pow(max(0.,w),8.)*.3*uDay;a=.8;}
 else if(F==8.){/* sea: deep grey-blue swell */vec2 q=vW.xz*.18+vec2(uT*.08,uT*.05);float w=sin(q.x*2.+sin(q.y*1.6))*.5+sin(q.y*3.-uT*.8)*.35;c=mix(vec3(.08,.22,.38),vec3(.20,.38,.56),.5+.25*w);c+=pow(max(0.,w),6.)*.45*uDay;a=.8;}
 else if(F==7.){/* flowing river: clear blue with streaks running downstream */float ang=vT*.3927;vec2 dir=vec2(cos(ang),sin(ang));vec2 pp=vec2(dot(vW.xz,dir),dot(vW.xz,vec2(-dir.y,dir.x)));float s1=sin(pp.x*2.2-uT*5.+sin(pp.y*1.3)*1.5),s2=sin(pp.x*4.7-uT*8.+pp.y*.7);float w=s1*.5+s2*.25;c=mix(vec3(.08,.22,.32),vec3(.17,.34,.46),.5+.25*w);c+=smoothstep(.8,1.,s1*s2)*.07*uDay;a=.8;}
 else if(F==9.){/* lake and sea ice: pale, faintly cracked */vec2 q=vW.xz*.7;vec2 g=floor(vW.xz*.25);float cr=(smoothstep(.992,1.,abs(sin(q.x*1.3+sin(q.y*.9+g.x)*1.6)))+smoothstep(.994,1.,abs(sin(q.y*1.7+q.x*.5+g.y))))*step(.45,hh(g));c=mix(vec3(.80,.88,.93),vec3(.70,.80,.88),hh(floor(vW.xz*.5)))-cr*.12;a=.95;}
 else if(F==5.){vec2 q=floor(vW.xz*4.)/4.;float n=hh(q+floor(uT*2.)*.1);c=mix(vec3(.95,.35,.05),vec3(1.,.8,.2),n*.6+.2*sin(uT*2.+vW.x));}
 else{vec4 t=texture(uTex,vUV);if(t.a<.5)discard;c=t.rgb;}
 if(F==2.||F==7.||F==8.){vec3 nn=normalize(cross(dFdx(vW),dFdy(vW)));if(abs(nn.y)<.5){float k=sin((vW.x+vW.z)*3.7)*.5+.5;float fl=fract(vW.y*.35+uT*1.6+k*.7);c=mix(vec3(.30,.52,.70),vec3(.85,.93,.98),smoothstep(.55,1.,fl)*.8+.1);a=.86;}}
 if((F==2.||F==7.||F==8.)&&a<.85){/* clear water: see down into it when looking down, more mirror-like at a low angle */float cy=abs(normalize(vW-uCam).y);a=mix(.86,F==8.?.6:.5,smoothstep(.05,.75,cy));}
 vec3 lit=c*(vS*(uAmb*uDay+vec3(.04))+plight(vW)*vS);
 if(F==3.||F==5.)lit=c*(F==5.?1.1:1.);
 if(F==6.)lit=max(lit,c*.75);
 o=vec4(fog(lit,vD),a);}`);
/* entity program */
const PE=prog(`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aCol;layout(location=2)in vec2 aUV;layout(location=3)in float aS;
uniform mat4 uVP;uniform vec3 uCam;out vec3 vC;out vec2 vUV;out float vS,vD;out vec3 vW;
void main(){gl_Position=uVP*vec4(aP,1.);vC=aCol;vUV=aUV;vS=aS;vD=length(aP-uCam);vW=aP;}`,
`#version 300 es
precision highp float;uniform float uDay;uniform vec3 uAmb;uniform float uHand;uniform float uGhost;uniform float uTexK;${FOG_GLSL}${LIGHTS_GLSL}
in vec3 vC;in vec2 vUV;in float vS,vD;in vec3 vW;out vec4 o;
float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){float n=(hh(floor(vUV*8.))*.14-.07)*uTexK;vec3 c=vC*(1.+n);vec3 lit;
 if(vS>1.5)lit=c;else lit=c*(vS*(uAmb*uDay+vec3(.05))+plight(vW)*vS);
 o=vec4(uHand>.5?grade(lit):fog(lit,vD),1.);if(uGhost>2.5){o.a=.5;}else if(uGhost>0.){o.rgb=mix(o.rgb,vec3(.55,.85,1.)*(uGhost>1.5?vec3(1.6,.55,.5):vec3(1.)),.35);o.a=.42;}}`);
/* sky program */
const PS=prog(`#version 300 es
const vec2 P[3]=vec2[3](vec2(-1,-1),vec2(3,-1),vec2(-1,3));out vec2 vP;void main(){vP=P[gl_VertexID];gl_Position=vec4(vP,.9999,1);}`,
`#version 300 es
precision highp float;uniform mat4 uIVP;uniform vec3 uSun,uCam;uniform float uDay,uT,uCov;uniform vec3 uFog;in vec2 vP;out vec4 o;
float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
float fbm2(vec2 p){return vn2(p)*.55+vn2(p*2.03)*.28+vn2(p*4.1)*.17;}
void main(){vec4 a=uIVP*vec4(vP,-1,1),b=uIVP*vec4(vP,1,1);vec3 d=normalize(b.xyz/b.w-a.xyz/a.w);
 vec3 zen=mix(vec3(.02,.03,.07),vec3(.34,.44,.58),uDay),hor=uFog;float y=max(d.y,0.);vec3 c=mix(hor,zen,pow(y,.55));
 float s=dot(d,uSun);c+=vec3(1.,.85,.55)*pow(max(s,0.),400.)*3.+vec3(1.,.6,.3)*pow(max(s,0.),8.)*.35*(1.-uDay*.5);
 float m=dot(d,-uSun);c+=vec3(.9,.9,1.)*smoothstep(.9994,.9997,m)*(1.-uDay);
 if(uDay<.6&&d.y>0.){vec2 q=floor(d.xz/(d.y+.3)*220.);float st=step(.9975,hh(q));c+=vec3(st)*(.6-uDay)*1.6;}
 if(d.y>.01){float t=(260.-uCam.y)/d.y;vec2 p=uCam.xz+d.xz*t+vec2(uT*2.,uT*.7);float n=fbm2(p/90.)*.75+fbm2(p/30.+7.)*.35;float cl=smoothstep(.55-uCov*.5,.78-uCov*.32,n)*smoothstep(1400.,200.,t);
  vec3 cc=mix(vec3(.22,.23,.28),vec3(.84,.84,.83),uDay)*(1.-uCov*.45);c=mix(c,cc*(.86+.14*n),cl*.92);c=mix(c,uFog,uCov*.25);}
 if(d.y<0.)c=mix(hor,hor*.7,min(1.,-d.y*3.));
 o=vec4(c,1.);}`);
const SKYVAO=gl.createVertexArray();

/* ===================== Texture atlas ===================== */
const ATL=document.createElement('canvas');ATL.width=ATL.height=256;const ax=ATL.getContext('2d');const AVG=[];
function px(i,fn){const img=ax.createImageData(16,16),rng=mkRng(i*977+13);let r=0,g_=0,b=0,n=0;for(let y=0;y<16;y++)for(let x=0;x<16;x++){const c=fn(x,y,rng());const j=(y*16+x)*4;img.data[j]=c[0];img.data[j+1]=c[1];img.data[j+2]=c[2];img.data[j+3]=c[3]==null?255:c[3];if(c[3]!==0){r+=c[0];g_+=c[1];b+=c[2];n++}}ax.putImageData(img,(i%16)*16,Math.floor(i/16)*16);AVG[i]=n?[r/n,g_/n,b/n]:[128,128,128]}
const hx=c=>{const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255]};
const mixA=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
const nz=(base,amt,r)=>{const k=(r-.5)*amt;return base.map(v=>clamp(Math.round(v*(1+k)),0,255))};
function pal(cols,r){return hx(cols[Math.floor(r*cols.length)%cols.length])}
function buildAtlas(){
 const grass=['#5aa03c','#64ac44','#4f9435','#6db84a','#559a3a'],dirt=['#866043','#93694a','#76543a','#9a7252','#7e5a3e'],stone=['#7f7f7f','#8a8a8a','#757575','#949494','#6c6c6c'];
 px(0,(x,y,r)=>pal(grass,r));
 px(1,(x,y,r)=>{const e=3+((x*7)%3===0?1:0)+(x%5===2?1:0);return y<e?pal(grass,r):pal(dirt,r)});
 px(2,(x,y,r)=>pal(dirt,r));
 px(3,(x,y,r)=>{const c=pal(stone,r);return(x+y*3)%11===0||(x*5+y)%13===0?mixA(c,[80,80,80],.4):c});
 px(4,(x,y,r)=>pal(['#dccb8f','#e6d49a','#d4c084','#ebdba6'],r));
 px(5,(x,y,r)=>pal(['#f2f6fb','#e6eef8','#ffffff','#dde7f3'],r));
 px(6,(x,y,r)=>{const e=4+(x%4===1?1:0);return y<e?pal(['#f2f6fb','#e6eef8','#ffffff'],r):pal(dirt,r)});
 px(7,(x,y,r)=>pal(['#2f66a8','#3570b4'],r));px(8,(x,y,r)=>pal(['#e85a18','#f08a20'],r));
 px(9,(x,y,r)=>r>.97?[220,90,30]:pal(['#3a312d','#433935','#2f2724','#4a3e39'],r));
 px(10,(x,y,r)=>pal(['#2a2a2a','#4a4a4a','#1a1a1a','#3a3a3a'],r));
 const logs=['#6b4a2a','#5a4028','#6a5a3a','#776050','#7a3a28','#c8d0dc'];
 logs.forEach((c,i)=>px(11+i,(x,y,r)=>{const b=hx(c);const s=(x%4===0||x%4===3&&r<.5)?.72:1;return nz(b.map(v=>v*s),.18,r)}));
 px(17,(x,y,r)=>{const d=Math.hypot(x-7.5,y-7.5);if(d>7.5)return nz(hx('#5a4028'),.2,r);return nz(hx(Math.floor(d)%2?'#b89060':'#a07848'),.1,r)});
 const leaves=[['#3f8a2c','#4e9c36','#2f7022'],['#3e6e22','#4a7c28','#31591a'],['#7ab048','#8cc054','#68983c'],['#d06020','#e8902c','#b8401c','#f0b040'],['#284a30','#2f5a38','#203c26'],['#3ec8c0','#70e8e0','#2aa0a0','#c0fff8']];
 leaves.forEach((p,i)=>px(18+i,(x,y,r)=>{const h=hs(x*7+i,y*3);if(h<.2&&i!==4)return[0,0,0,0];return pal(p,r)}));
 const ores=['#d07a3a','#e4e4dc','#c88a6a','#161616','#f4d040','#5868e8','#40c068','#50e8f8'];
 ores.forEach((c,i)=>px(24+i,(x,y,r)=>{const sp=hs(x+i*3,y*2+i)<.18&&hs(x>>1,y>>1+i)<.6;return sp?nz(hx(c),.25,r):pal(stone,r)}));
 px(32,(x,y,r)=>{const b=y%4===3?[110,78,44]:hx(['#b08850','#a88048','#b89058','#a07840'][Math.floor(y/4)]);return(x+(Math.floor(y/4)*5))%16===0?[110,78,44]:nz(b,.1,r)});
 px(33,(x,y,r)=>{const row=Math.floor(y/4),off=row%2?4:0;return y%4===3||(x+off)%8===7?[90,90,92]:nz([140,140,142],.12,r)});
 px(34,(x,y,r)=>{const h=hs(Math.floor((x+(y>>2))/4),y>>2);return(x+y*2)%5===0&&r<.5?[70,70,70]:nz(mixA([125,125,125],[95,95,95],h),.15,r)});
 px(35,(x,y,r)=>{const off=(y>>2)%2?3:0;return y%4===0||(x+off)%6===0?[110,40,28]:nz(hx('#b05434'),.12,r)});
 px(36,(x,y,r)=>{if(x>3&&x<12&&y>5&&y<13)return y>9?[255,150-y*4+Math.floor(r*40),30]:[30,24,20];return nz([110,110,110],.2,r)});
 px(37,(x,y,r)=>nz([96,96,96],.25,r));
 px(38,(x,y,r)=>y<3?nz([130,130,140],.1,r):nz([58,58,66],.15,r));
 px(39,(x,y,r)=>{const d=Math.hypot((x%8)-3.5,(y%8)-3.5);return d<3&&d>1.6?[200,60,30]:nz([45,45,50],.15,r)});
 px(40,(x,y,r)=>x<2||x>13||y<2?[30,30,34]:y>9&&y<12&&x>5&&x<10?[150,150,150]:nz([60,60,66],.1,r));
 px(41,(x,y,r)=>y<7&&x>1&&x<14?(x===2||x===13||y===1?[210,170,60]:[160,200,220]):nz([120,80,46],.15,r));
 px(42,(x,y,r)=>x>4&&x<11&&y>3?((x===7||x===8)&&y>5&&y<14||y===8&&x>5&&x<10?[230,190,60]:[110,40,150]):nz([225,220,210],.08,r));
 px(43,(x,y,r)=>pal(['#4a5a2a','#55662f','#3e4e24','#5e6e34'],r));px(44,(x,y,r)=>r>.95?[200,255,240]:pal(['#3aa48a','#46b496','#32927a'],r));
 px(45,(x,y,r)=>(x+y)%9===0||(x-y+16)%13===0?[230,245,255]:nz([170,210,236],.08,r));
 px(46,(x,y,r)=>pal(['#a08060','#b09070','#8a6e50','#c0a080'],r));
 px(47,(x,y,r)=>x%4===0?[40,100,40]:(y%5===2&&x%4===2?[230,230,200]:nz([70,140,60],.12,r)));px(48,(x,y,r)=>{const d=Math.hypot(x-7.5,y-7.5);return d<6?nz([110,170,90],.1,r):[70,140,60]});
 px(49,(x,y,r)=>nz(x%4===0?[40,34,30]:[60,52,46],.2,r));
 const aw=(i,c)=>px(i,(x,y,r)=>y<8?(Math.floor(x/4)%2?[240,240,232]:hx(c)):nz([120,80,46],.12,r));aw(50,'#c03030');aw(64,'#7030a0');aw(65,'#3060c0');
 px(51,(x,y,r)=>x<2||x>13||y<2||y>13?[40,40,44]:nz([255,220,120],.1,r));
 px(52,(x,y,r)=>nz([105,100,96],.18,r));
 const cross=(i,fn)=>px(i,(x,y,r)=>fn(x,y,r)||[0,0,0,0]);
 cross(54,(x,y,r)=>{const b=[2,5,8,11,13];for(const bx of b){const hgt=8+((bx*7)%6);if(Math.abs(x-bx-(16-y)*.12)<.9&&y>16-hgt)return nz([80,160,60],.2,r)}});
 cross(55,(x,y,r)=>{if(x===7&&y>7)return[60,130,40];if(Math.hypot(x-7,y-5)<2.6)return Math.hypot(x-7,y-5)<1?[30,20,10]:[220,30,30]});
 cross(56,(x,y,r)=>{if(x===8&&y>8)return[60,130,40];if(Math.hypot(x-8,y-6)<2.4)return[250,220,40]});
 cross(57,(x,y,r)=>{for(const bx of[3,7,11]){if(x===bx&&y>2)return nz([110,130,60],.2,r);if((x===bx||x===bx+1)&&y>1&&y<6)return[110,70,40]}});
 cross(58,(x,y,r)=>{if(x>=7&&x<=8&&y>8)return[230,225,210];const d=Math.hypot((x-7.5)/1.3,y-8);if(d<4.2&&y<=8)return r<.15?[255,255,255]:[70,220,240]});
 cross(59,(x,y,r)=>{if(Math.abs(x-8)<1&&y>9||Math.abs(x-y+2)<.8&&y>4&&y<11||Math.abs(x+y-16)<.8&&y>5&&y<11)return[120,90,60]});
 cross(60,(x,y,r)=>{const h=Math.sin(x*1.3)*3+12;if(16-y<h*(1-Math.abs(x-7.5)/9)){const t=(16-y)/h;return t<.4?[255,230,90]:t<.75?[250,140,30]:[220,60,20]}});
 px(61,(x,y,r)=>y%5===0?[90,60,30]:x%3===0?[90,60,30]:hx(['#c84','#48c','#8a4','#c44','#cc4','#a6c'][(Math.floor(x/3)+Math.floor(y/5)*2)%6]));
 px(62,(x,y,r)=>(Math.floor(x/4)+Math.floor(y/4))%2?[240,210,40]:[40,90,200]);
 px(63,(x,y,r)=>x===0||y===0||x===15||y===15||x===y||x===15-y?[80,55,30]:nz([150,110,65],.12,r));
 px(66,(x,y,r)=>y<4?pal(['#4a5a2a','#55662f'],r):pal(dirt,r));px(67,(x,y,r)=>y<4?pal(['#3aa48a','#46b496'],r):pal(dirt,r));
 px(68,(x,y,r)=>pal(['#8a8580','#9a958e','#7a756e','#aaa49c','#6a6560'],r));
 px(69,(x,y,r)=>{const b=(Math.abs(x-y)<1.2||Math.abs(x+y-15)<1.2)&&x>2&&x<13;return b?[236,230,210]:nz([60,50,44],.2,r)});
 px(70,(x,y,r)=>(x===7||x===8)&&y>2&&y<12||y===5&&x>4&&x<11?[80,80,82]:nz([140,140,138],.1,r));
 px(71,(x,y,r)=>{const d=Math.hypot(x-7.5,y-7.5);return Math.floor(d)%3===0?[190,150,40]:nz([225,190,70],.12,r)});
 px(72,(x,y,r)=>y===3||y===12?[140,90,30]:nz(y%2?[220,184,64]:[232,198,80],.1,r));
 px(73,(x,y,r)=>x<1||y<1||x>14||y>14||x===7||x===8||y===7||y===8?nz([110,78,44],.1,r):(x+y===6||x+y===7||x+y===20?[230,240,255,255]:[0,0,0,0]));
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,ATL);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);return tex}
const ATEX=buildAtlas();
const blockColor=id=>{const t=BD[id].tex[1];const c=AVG[t]||[128,128,128];return[c[0]/255,c[1]/255,c[2]/255]};

/* ===================== Chunk meshing ===================== */
const QIDX=(()=>{const n=60000,a=new Uint32Array(n*6);for(let i=0;i<n;i++){const v=i*4;a.set([v,v+1,v+2,v,v+2,v+3],i*6)}const b=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,a,gl.STATIC_DRAW);return b})();
const FACES=[ // dir, normal, 4 corners (x,y,z), shade
 {n:[0,1,0],c:[[0,1,1],[1,1,1],[1,1,0],[0,1,0]],s:1,t:0},{n:[0,-1,0],c:[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],s:.5,t:2},
 {n:[1,0,0],c:[[1,0,1],[1,0,0],[1,1,0],[1,1,1]],s:.8,t:1},{n:[-1,0,0],c:[[0,0,0],[0,0,1],[0,1,1],[0,1,0]],s:.8,t:1},
 {n:[0,0,1],c:[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],s:.66,t:1},{n:[0,0,-1],c:[[1,0,0],[0,0,0],[0,1,0],[1,1,0]],s:.66,t:1}];
const CUV=[[0,1],[1,1],[1,0],[0,0]];
const AOL=[.45,.62,.8,1];
let MB=new Uint8Array(12*4*30000),WB=new Uint8Array(12*4*8000);
/* water kinds: 7 flowing river (t = flow direction 0..15), 8 sea, 2 still lake */
const WKC=new Map();function waterKind(x,z){const k=x*100003+z;let r=WKC.get(k);if(r)return r;const c=col(x,z);
 /* what kind of water: sea, a river (a narrow band of water), or a lake (a wide body). Judged by how much of the ground around is water,
    so a lake stays a lake right up to its shore, and the last stretch of a river where it enters a lake takes the lake's surface */
 let sea=0,wet=0,tot=0;for(const R of[10,20,30])for(let a=0;a<16;a++){const q=col(x+Math.round(Math.cos(a*.3927)*R),z+Math.round(Math.sin(a*.3927)*R));tot++;if(q.h<SEA){wet++;if(q.b===BIO.OC)sea++}}
 const frac=wet/tot;
 if(c.b===BIO.OC||c.b===BIO.BE||sea>=8)r=[8,0];else if(c.flow&&frac<.4){let gx=0,gz=0;for(const d of[6,14]){gx+=col(x+d,z).h-col(x-d,z).h;gz+=col(x,z+d).h-col(x,z-d).h}const a=Math.atan2(-gz,-gx);r=[7,((Math.round(a/(Math.PI*2)*16)%16)+16)%16]}else r=[2,0];
 if(WKC.size>200000)WKC.clear();WKC.set(k,r);return r}
function meshChunk(c){const x0=c.cx*CH,z0=c.cz*CH;let n=0,wn=0;const lights=[];const d=c.d;
 const cs=new Int16Array(CH*CH),cb=new Uint8Array(CH*CH);for(let z=0;z<CH;z++)for(let x=0;x<CH;x++){cs[z*CH+x]=colSurf(c,x,z);cb[z*CH+x]=colBuilt(c,x,z)}c.cs=cs;c.cb=cb;
 const NB9=[];for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)NB9.push(dx||dz?CHUNKS.get(ck(c.cx+dx,c.cz+dz)):c);
 const SG=20,sa=new Int16Array(SG*SG),wl=new Int16Array(SG*SG);for(let z=-2;z<CH+2;z++)for(let x=-2;x<CH+2;x++){const ox=x<0?-1:x>=CH?1:0,oz=z<0?-1:z>=CH?1:0,nc=NB9[(oz+1)*3+ox+1];let v=-1;if(nc){const lx=x-ox*CH,lz=z-oz*CH;v=nc===c?cs[lz*CH+lx]:(nc.cs?nc.cs[lz*CH+lx]:colSurf(nc,lx,lz));if(v>=0&&(nc===c?cb[lz*CH+lx]:(nc.cb?nc.cb[lz*CH+lx]:colBuilt(nc,lx,lz))))v+=4000}sa[(z+2)*SG+x+2]=v;/* water surface over this column, if any */let w_=0;if(nc&&v>=0&&v<4000){const lx=x-ox*CH,lz=z-oz*CH;let y=v;while(y<HY&&BD[nc.d[(y*CH+lz)*CH+lx]].water)y++;if(y>v)w_=y}wl[(z+2)*SG+x+2]=w_}
 const G=19,tc=new Float32Array(G*G);for(let z=-1;z<=CH+1;z++)for(let x=-1;x<=CH+1;x++){let sum=0,k_=0,sb_=0,kb=0;for(let k=0;k<4;k++){const v=sa[(z+1+(k>>1))*SG+x+1+(k&1)];if(v>=4000){sb_+=v-4000;kb++}else if(v>=0){sum+=v;k_++}}let cv=k_?sum/k_:kb?sb_/kb:NaN;/* banks next to water never rise above its surface, so narrow streams stay visible */let wm=1e9;for(let k=0;k<4;k++){const w_=wl[(z+1+(k>>1))*SG+x+1+(k&1)];if(w_&&w_<wm)wm=w_}if(wm<1e9&&cv>wm-.15&&cv<wm+1.6)cv=wm-.15;/* only gentle banks; deep stream cuts get a water sheet instead */tc[(z+1)*G+x+1]=cv}c.chh=tc;
 /* low-poly terrain: one quad of two flat-shaded triangles per column, heights from averaged column surfaces */
 {BAKE={buf:new Float32Array(9*6*CH*CH+9*6*64),n:0};X.reset();const TCOL={[GRASS]:'#5f8a3c',[SNOWG]:'#dfe5e8',[SNOW]:'#e8edf0',[DIRT]:'#6e5236',[STONE]:'#8f8a80',[SAND]:'#c4b283',[ASH]:'#4a4344',[MARSH]:'#55703a',[ENCH]:'#4f927a',[PATH]:'#97794f',[GRAVEL]:'#8a857c',[PLAZA]:'#8f897c'};const CL={};for(const k in TCOL)CL[k]=cc(TCOL[k]);const ROCK=cc('#9a958e'),SOIL=cc('#7a5a3a'),CLIFF=cc('#5f5c59'),CLIFF2=cc('#6d6964'),SNOWC=cc('#e8edf0'),WALK_ST=1/Math.hypot(1,.85);
  /* column-level slope classification, smoothed 3x3 so cliffs read as clean bands instead of a checkerboard */
  const STP=new Uint8Array(CH*CH),STF=new Uint8Array(CH*CH);for(let z=0;z<CH;z++)for(let x=0;x<CH;x++){const q=(i,j)=>{const v=tc[(z+1+j)*G+x+1+i];return isNaN(v)?0:v};const h00=q(0,0),h10=q(1,0),h01=q(0,1),h11=q(1,1);const gx=(h10-h00+h11-h01)/2,gz=(h01-h00+h11-h10)/2,dg=Math.max(Math.abs(h00-h11),Math.abs(h10-h01))/1.414;STP[z*CH+x]=Math.max(Math.hypot(gx,gz),dg*.9)>.85?1:0}
  for(let z=0;z<CH;z++)for(let x=0;x<CH;x++){let n=0,t=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X_=x+i,Z_=z+j;if(X_<0||Z_<0||X_>=CH||Z_>=CH)continue;t++;n+=STP[Z_*CH+X_]}STF[z*CH+x]=STP[z*CH+x]?(n*2>=t?1:0):(n*3>t*2?1:0)}c.stf=STF;
  for(let z=0;z<CH;z++)for(let x=0;x<CH;x++){const s_=cs[z*CH+x];if(s_<0)continue;const tb=d[((s_-1)*CH+z)*CH+x];const g=(i,j)=>{const v=tc[(z+1+j)*G+x+1+i];return isNaN(v)?s_:v};const h00=g(0,0),h10=g(1,0),h01=g(0,1),h11=g(1,1);
   const hs=hs2(x0+x,z0+z);let base=CL[tb]||CL[GRASS];if(tb===GRASS||tb===SNOWG||tb===MARSH)base=groundAvg(x0+x,z0+z,CL);const X0=x0+x,Z0=z0+z;const P00=[X0,h00,Z0],P10=[X0+1,h10,Z0],P01=[X0,h01,Z0+1],P11=[X0+1,h11,Z0+1];
   const steep=STF[z*CH+x],hy=(h00+h10+h01+h11)/4,mtn=tb===SNOW||tb===SNOWG||((tb===STONE||tb===GRAVEL)&&hy>SEA+12);const qc0=steep&&tb!==PLAZA&&tb!==PATH?mixc3(CLIFF,CLIFF2,hs):mtn?SNOWC:base;/* animal trails: just a faint darkening of the ground, barely there */const qc=qc0;const col=()=>qc;
   if(Math.abs(h00-h11)<=Math.abs(h10-h01)){const jk=tb===PLAZA?.22:.1;tri(P00,P01,P11,col(P00,P01,P11),0,(hs-.5)*jk);tri(P00,P11,P10,col(P00,P11,P10),0,((tb===PLAZA?hs:hs2(X0+7,Z0))-.5)*jk)}
   else{tri(P00,P01,P10,col(P00,P01,P10),0,(hs-.5)*.1);tri(P10,P01,P11,col(P10,P01,P11),0,(hs2(X0+7,Z0)-.5)*.1)}
   if(s_<HY){const pb=d[(s_*CH+z)*CH+x];if(PLANTB[pb])plant(pb,X0,Z0,(h00+h10+h01+h11)/4,hs,base)}}
  void 0;if(c.tmesh){gl.deleteBuffer(c.tmesh.b);gl.deleteVertexArray(c.tmesh.v)}c.tmesh=uploadBake(BAKE.buf,BAKE.n);BAKE=null}
 const VY=(x,y,z,nat)=>y;
 const vsh=()=>-1;
 for(let z=0;z<CH;z++)for(let x=0;x<CH;x++){let y=HY-1;for(;y>0;y--){const b=d[(y*CH+z)*CH+x];if(b!==A&&!BD[b].cross)break}c.top[z*CH+x]=y;c.tb[z*CH+x]=d[(y*CH+z)*CH+x]}
 const nb=(x,y,z)=>{if(y<0)return BEDROCK;if(y>=HY)return A;if(x>=0&&x<CH&&z>=0&&z<CH)return d[(y*CH+z)*CH+x];return getB(x0+x,y,z0+z)};
 const op=(x,y,z)=>{const b=nb(x,y,z);return BD[b].opaque?1:0};
 const push=(buf,i,x,y,z,t,u,v,s,f)=>{const o=i*12,X=Math.round(x*64),Y=Math.round(y*64),Z=Math.round(z*64);buf[o]=X&255;buf[o+1]=X>>8;buf[o+2]=Y&255;buf[o+3]=Y>>8;buf[o+4]=Z&255;buf[o+5]=Z>>8;buf[o+6]=t;buf[o+7]=u;buf[o+8]=v;buf[o+9]=s;buf[o+10]=f};
 for(let y=1;y<HY;y++)for(let z=0;z<CH;z++)for(let x=0;x<CH;x++){const id=d[(y*CH+z)*CH+x];if(id===A||id===BARRIER||id===HBAR||NATB[id])continue;const B_=BD[id];
  if(B_.emit&&(id===LAMP||id===FIRE||id===FURNACE||id===MUSH)||(id===LAVA&&(x+z)%4===0&&y>=SEA))lights.push([x0+x+.5,y+.5,z0+z+.5,id]);
  if(B_.cross){if(id===FIRE)continue;/* fire is drawn live (animated) with the other moving things */if(PLANTB[id]&&cs[z*CH+x]===y)continue;if(n+8>MB.length/48)growMB();let cy=0;if(y>0&&NATB[d[((y-1)*CH+z)*CH+x]]&&cs[z*CH+x]===y){const hh=(i,j)=>{const v=tc[(z+j+1)*19+x+i+1];return isNaN(v)?y:v};cy=(hh(0,0)+hh(1,0)+hh(0,1)+hh(1,1))/4-y-.04}const t=B_.tex[1],f=B_.emit?3:4;const s=230;for(const[a,b]of[[[0,0],[1,1]],[[1,0],[0,1]]]){const q=[[a[0],0,a[1]],[b[0],0,b[1]],[b[0],1,b[1]],[a[0],1,a[1]]];for(const k of[0,1]){for(let j=0;j<4;j++){const jj=k?3-j:j;push(MB,n*4+j,x+q[jj][0],y+q[jj][1]+cy,z+q[jj][2],t,CUV[jj][0],CUV[jj][1],s,f)}n++}}continue}
  const iceB=id===ICE&&y>=SEA-1,water=B_.water||iceB,lava=B_.lava,leaf=B_.leaves;
  for(let fi=0;fi<6;fi++){const F=FACES[fi];const nbId=nb(x+F.n[0],y+F.n[1],z+F.n[2]);const NB=BD[nbId];
   if(water||lava){if(nbId===id||NB.opaque)continue;if(fi!==0&&nbId!==A&&!NB.cross)continue}
   else if(NB.opaque&&!NATB[nbId])continue;else if((leaf||B_.glass)&&nbId===id&&(fi!==0||B_.glass))continue;
   let t=B_.tex[F.t],f=water?2:lava?5:leaf?(B_.emit?6:1):B_.emit?3:0;if(iceB)f=9;else if(water){const wk=waterKind(x0+x,z0+z);f=wk[0];if(f===7)t=wk[1]}
   const buf=water?WB:MB;let k=water?wn:n;if(water&&(k+2)*48>WB.length)growWB();if(!water&&(k+2)*48>MB.length)growMB();const nat=NATB[id];let ys=null,shv=null;if(nat){ys=F.c.map(cr=>VY(x+cr[0],y+cr[1],z+cr[2],1)-y);if(fi>=2&&Math.max(...ys)-Math.min(...ys)<1e-3)continue;if(fi===0)shv=F.c.map(cr=>vsh(x+cr[0],z+cr[2]))}
   let rot=0;if(ys&&fi===0&&Math.abs(ys[1]-ys[3])<Math.abs(ys[0]-ys[2])-1e-3)rot=1;
   for(let jj=0;jj<4;jj++){const j=(jj+rot)&3;const cr=F.c[j];let ao=3;if(!water&&!lava&&!(shv&&shv[j]>=0)){const dd=F.n;const ox=cr[0]?1:-1,oy=cr[1]?1:-1,oz=cr[2]?1:-1;let s1,s2,cc;
     if(dd[1]){s1=op(x+ox,y+dd[1],z);s2=op(x,y+dd[1],z+oz);cc=op(x+ox,y+dd[1],z+oz)}else if(dd[0]){s1=op(x+dd[0],y+oy,z);s2=op(x+dd[0],y,z+oz);cc=op(x+dd[0],y+oy,z+oz)}else{s1=op(x+ox,y,z+dd[2]);s2=op(x,y+oy,z+dd[2]);cc=op(x+ox,y+oy,z+dd[2])}
     ao=s1&&s2?0:3-(s1+s2+cc)}
    const sh=shv&&shv[j]>=0?shv[j]:1;push(buf,k*4+jj,x+cr[0],ys?y+ys[j]:y+cr[1],z+cr[2],t,CUV[j][0],CUV[j][1],Math.min(255,Math.round(255*F.s*AOL[ao]*sh)),f)}
   if(water)wn++;else n++}}
 const up=(buf,cnt,old)=>{if(old){gl.deleteBuffer(old.b);gl.deleteVertexArray(old.v)}if(!cnt)return null;const v=gl.createVertexArray();gl.bindVertexArray(v);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,buf.subarray(0,cnt*48),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.UNSIGNED_SHORT,false,12,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,1,gl.UNSIGNED_BYTE,false,12,6);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.UNSIGNED_BYTE,false,12,7);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,1,gl.UNSIGNED_BYTE,false,12,9);gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,1,gl.UNSIGNED_BYTE,false,12,10);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,QIDX);gl.bindVertexArray(null);return{v,b,n:cnt}};
 {const F=FACES[0],S=Math.round(255*F.s);const surf=(x,z)=>{const b=nb(x,SEA,z),a=nb(x,SEA+1,z);if(b===WATER&&a===A)return 1;if(b===ICE&&a===A)return 2;return 0};
  for(let z=0;z<CH;z++)for(let x=0;x<CH;x++){if(surf(x,z))continue;const hmin=Math.min(tc[(z+1)*G+x+1],tc[(z+1)*G+x+2],tc[(z+2)*G+x+1],tc[(z+2)*G+x+2]);if(!(hmin<SEA+1.05))continue;
   let k=0;for(let dz=-1;dz<=1&&!k;dz++)for(let dx=-1;dx<=1&&!k;dx++)k=surf(x+dx,z+dz)?[dx,dz,surf(x+dx,z+dz)]:0;if(!k)continue;
   let f=9,t=0;if(k[2]===1){const wk=waterKind(x0+x+k[0],z0+z+k[1]);f=wk[0];t=f===7?wk[1]:0}if((wn+2)*48>WB.length)growWB();
   for(let jj=0;jj<4;jj++){const cr=F.c[jj];push(WB,wn*4+jj,x+cr[0],SEA+cr[1],z+cr[2],t,CUV[jj][0],CUV[jj][1],S,f)}wn++}
  /* streams buried under the smoothed ground: a thin sheet of flowing water following the ground, so they read as a stream / cascade */
  for(let z=0;z<CH;z++)for(let x=0;x<CH;x++){const w_=wl[(z+2)*SG+x+2];if(!w_||w_<=SEA+1)continue;const q=[tc[(z+1)*G+x+1],tc[(z+1)*G+x+2],tc[(z+2)*G+x+1],tc[(z+2)*G+x+2]];if(q.some(isNaN)||Math.min(...q)<w_-.1)continue;
   const wk=waterKind(x0+x,z0+z);if((wn+2)*48>WB.length)growWB();const hv=[q[2],q[3],q[1],q[0]];/* FACES[0] corner order: (0,1),(1,1),(1,0),(0,0) */
   for(let jj=0;jj<4;jj++){const cr=F.c[jj];push(WB,wn*4+jj,x+cr[0],hv[jj]+.14,z+cr[2],wk[0]===7?wk[1]:0,CUV[jj][0],CUV[jj][1],S,7)}wn++}}
 c.mesh=up(MB,n,c.mesh);c.wmesh=up(WB,wn,c.wmesh);c.lights=lights;c.dirty=0}
function growMB(){const b=new Uint8Array(MB.length*2);b.set(MB);MB=b}function growWB(){const b=new Uint8Array(WB.length*2);b.set(WB);WB=b}
const NATB=new Uint8Array(256);[GRASS,DIRT,STONE,SAND,SNOWG,ASH,MARSH,ENCH,PATH,SNOW,GRAVEL,PLAZA].forEach(b=>NATB[b]=1);
const SKIPB=b=>b===A||b===BARRIER||BD[b].cross||BD[b].water||BD[b].lava;
/* column surface: height of the top face of the highest natural block, or -1 if the column is topped by a built block */
/* column topped by something built (floors, walls, fences): terrain there must not pull the ground around it */
function colBuilt(c,x,z){const d=c.d;for(let y=HY-1;y>0;y--){const b=d[(y*CH+z)*CH+x];if(b===A||b===BARRIER||BD[b].cross||BD[b].water||BD[b].lava)continue;return NATB[b]?0:1}return 0}
function colSurf(c,x,z){const d=c.d;for(let y=HY-1;y>0;y--){const b=d[(y*CH+z)*CH+x];if(NATB[b])return y+1}return -1}
const hs2=(x,z)=>{let h=Math.imul(x|0,374761393)^Math.imul(z|0,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const mixc3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const PLANTB=new Uint8Array(256);[TALLGRASS,FLOWER_R,FLOWER_Y,REEDS,MUSH,DEADBUSH].forEach(b=>PLANTB[b]=1);
/* low-poly plants baked into the terrain mesh */
function plant(b,X0,Z0,y,hs,base){const R_=(k)=>hs2(X0*7+k*13,Z0*11+k*5);const gc=mixc3(base,[.35,.62,.22],.5);
 const blade=(px,pz,h,w,lean,a,col)=>{const ca=Math.cos(a)*w,sa=Math.sin(a)*w,lx=Math.cos(a+1.4)*lean,lz=Math.sin(a+1.4)*lean;tri([px-ca,y-.02,pz-sa],[px+ca,y-.02,pz+sa],[px+lx,y+h,pz+lz],col,0,(R_(px*9)-.5)*.2)};
 if(b===TALLGRASS){for(let i=0;i<5;i++){const px=X0+.15+R_(i)*.7,pz=Z0+.15+R_(i+9)*.7;blade(px,pz,.32+R_(i+3)*.42,.07,.12,R_(i+5)*6.3,i%2?gc:mixc3(gc,[.55,.75,.3],.35))}return}
 if(b===FLOWER_R||b===FLOWER_Y){const px=X0+.3+R_(1)*.4,pz=Z0+.3+R_(2)*.4,h=.42+R_(3)*.15;blade(px,pz,h,.035,.05,R_(4)*6.3,[.3,.55,.2]);blade(px+.08,pz,.22,.06,.1,R_(6)*6.3,gc);const pc=b===FLOWER_R?[.9,.15,.12]:[1,.85,.2];X.reset();cone(px,y+h-.04,pz,.12,.06,5,pc,R_(7)*6);cone(px,y+h+.02,pz,.05,.05,4,b===FLOWER_R?[.15,.1,.08]:[.95,.6,.1]);return}
 if(b===REEDS){for(let i=0;i<4;i++){const px=X0+.2+R_(i)*.6,pz=Z0+.2+R_(i+4)*.6,h=.8+R_(i+8)*.5;blade(px,pz,h,.05,.08,R_(i+2)*6.3,[.45,.58,.25]);if(i<2){X.reset();box(px-.04,y+h*.7,pz-.04,px+.04,y+h*.9,pz+.04,[.4,.26,.14])}}return}
 if(b===MUSH){const px=X0+.5,pz=Z0+.5;X.reset();cyl(px,y-.02,pz,.04,.035,.18,4,[.85,.85,.75]);blob(px,y+.2,pz,.14,.07,.14,[.5,.9,1],X0+Z0,.15,1);return}
 if(b===DEADBUSH){X.reset();for(let i=0;i<4;i++){const a=R_(i)*6.3;tri([X0+.5-.03,y,Z0+.5],[X0+.5+.03,y,Z0+.5],[X0+.5+Math.cos(a)*.35,y+.3+R_(i+1)*.2,Z0+.5+Math.sin(a)*.35],[.45,.33,.2])}return}}
function uploadBake(buf,n){if(!n)return null;const v=gl.createVertexArray();gl.bindVertexArray(v);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,buf.subarray(0,n*9),gl.STATIC_DRAW);[[0,3,0],[1,3,12],[2,2,24],[3,1,32]].forEach(([l,s_,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s_,gl.FLOAT,false,36,o)});gl.bindVertexArray(null);return{v,b,n}}
function surfAt(X,Z){const c=CHUNKS.get(ck(Math.floor(X/CH),Math.floor(Z/CH)));if(!c)return -1;const lx=X-c.cx*CH,lz=Z-c.cz*CH;if(c.cs)return c.cs[lz*CH+lx];return colSurf(c,lx,lz)}
/* smoothed corner heights so natural terrain forms ramps instead of 1-block steps */
function cornerInfo(X,Z){let mn=1e9,mx=-1e9,sum=0;for(const[a,b]of[[X-1,Z-1],[X,Z-1],[X-1,Z],[X,Z]]){const v=surfAt(a,b);if(v<0)return null;if(v<mn)mn=v;if(v>mx)mx=v;sum+=v}if(mx-mn>1)return null;return[sum/4,mn,mx]}
/* exact height of the rendered low-poly terrain at (x,z), NaN where there is none */
function terrH(x,z){const X=Math.floor(x),Z=Math.floor(z),c=CHUNKS.get(ck(Math.floor(X/CH),Math.floor(Z/CH)));if(!c||!c.cs||!c.chh)return NaN;const lx=X-c.cx*CH,lz=Z-c.cz*CH,s_=c.cs[lz*CH+lx];if(s_<0)return NaN;const t=c.chh;const g=(i,j)=>{const v=t[(lz+1+j)*19+lx+1+i];return isNaN(v)?s_:v};const h00=g(0,0),h10=g(1,0),h01=g(0,1),h11=g(1,1),fx=x-X,fz=z-Z;
 if(Math.abs(h00-h11)<=Math.abs(h10-h01)){return fz>=fx?h00+(h11-h01)*fx+(h01-h00)*fz:h00+(h10-h00)*fx+(h11-h10)*fz}
 return fx+fz<=1?h00+(h10-h00)*fx+(h01-h00)*fz:h11+(h01-h11)*(1-fx)+(h10-h11)*(1-fz)}
function steepAt(x,z){const X=Math.floor(x),Z=Math.floor(z),c=CHUNKS.get(ck(Math.floor(X/CH),Math.floor(Z/CH)));if(!c||!c.stf)return 0;return c.stf[(Z-c.cz*CH)*CH+(X-c.cx*CH)]}
const solidB=b=>isSolid(b)&&!NATB[b];
/* standing height: terrain or the top of a built block under the feet */
function floorAt(x,z,y){const t=terrH(x,z);let f=isNaN(t)?-1e9:t;const bx=Math.floor(x),bz=Math.floor(z);for(let yy=Math.floor(y+.6);yy>=Math.floor(y)-2;yy--){const b=getB(bx,yy,bz);if(solidB(b)||(isNaN(t)&&isSolid(b))){if(yy+1>f)f=yy+1;break}}return f}
function groundH(x,z,y){const X_=Math.floor(x),Z_=Math.floor(z),c_=CHUNKS.get(ck(Math.floor(X_/CH),Math.floor(Z_/CH)));if(c_&&c_.cb&&c_.cb[(Z_-c_.cz*CH)*CH+X_-c_.cx*CH])return y;const t=terrH(x,z);if(isNaN(t)||Math.abs(t-y)>1.6)return y;return t}
function freeChunk(c){for(const m of[c.mesh,c.wmesh,c.tmesh])if(m){gl.deleteBuffer(m.b);gl.deleteVertexArray(m.v)}c.mesh=c.wmesh=c.tmesh=null}

/* ===================== Matrices ===================== */
const M4={persp(f,a,n,fa){const t=1/Math.tan(f/2),nf=1/(n-fa);return[t/a,0,0,0,0,t,0,0,0,0,(fa+n)*nf,-1,0,0,2*fa*n*nf,0]},
 mul(a,b){const o=new Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o},
 view(px_,py_,pz,yaw,pitch){const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);const fx=-sy*cp,fy=sp,fz=-cy*cp;const rx=cy,rz=-sy;const ux=-sy*-sp*1,uy=cp,uz=-cy*-sp;
  const R=[rx,ux,-fx,0,0,uy,-fy,0,rz,uz,-fz,0,0,0,0,1];const tx=-(rx*px_+rz*pz),ty=-(ux*px_+uy*py_+uz*pz),tz=(fx*px_+fy*py_+fz*pz);R[12]=tx;R[13]=ty;R[14]=tz;return R},
 inv(m){const a=m,o=new Array(16);const b00=a[0]*a[5]-a[1]*a[4],b01=a[0]*a[6]-a[2]*a[4],b02=a[0]*a[7]-a[3]*a[4],b03=a[1]*a[6]-a[2]*a[5],b04=a[1]*a[7]-a[3]*a[5],b05=a[2]*a[7]-a[3]*a[6],b06=a[8]*a[13]-a[9]*a[12],b07=a[8]*a[14]-a[10]*a[12],b08=a[8]*a[15]-a[11]*a[12],b09=a[9]*a[14]-a[10]*a[13],b10=a[9]*a[15]-a[11]*a[13],b11=a[10]*a[15]-a[11]*a[14];let d=b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06;d=1/d;
  o[0]=(a[5]*b11-a[6]*b10+a[7]*b09)*d;o[1]=(a[2]*b10-a[1]*b11-a[3]*b09)*d;o[2]=(a[13]*b05-a[14]*b04+a[15]*b03)*d;o[3]=(a[10]*b04-a[9]*b05-a[11]*b03)*d;o[4]=(a[6]*b08-a[4]*b11-a[7]*b07)*d;o[5]=(a[0]*b11-a[2]*b08+a[3]*b07)*d;o[6]=(a[14]*b02-a[12]*b05-a[15]*b01)*d;o[7]=(a[8]*b05-a[10]*b02+a[11]*b01)*d;o[8]=(a[4]*b10-a[5]*b08+a[7]*b06)*d;o[9]=(a[1]*b08-a[0]*b10-a[3]*b06)*d;o[10]=(a[12]*b04-a[13]*b02+a[15]*b00)*d;o[11]=(a[9]*b02-a[8]*b04-a[11]*b00)*d;o[12]=(a[5]*b07-a[4]*b09-a[6]*b06)*d;o[13]=(a[0]*b09-a[1]*b07+a[2]*b06)*d;o[14]=(a[13]*b01-a[12]*b03-a[14]*b00)*d;o[15]=(a[8]*b03-a[9]*b01+a[10]*b00)*d;return o},
 xf(m,x,y,z){const w=m[3]*x+m[7]*y+m[11]*z+m[15];return[(m[0]*x+m[4]*y+m[8]*z+m[12])/w,(m[1]*x+m[5]*y+m[9]*z+m[13])/w,w]}};

/* ===================== Entity batch (boxes) ===================== */
let EBUF=new Float32Array(9*36*3000),EN=0;const EM={buf:null,n:0};const EVAO=gl.createVertexArray(),EVBO=gl.createBuffer();
gl.bindVertexArray(EVAO);gl.bindBuffer(gl.ARRAY_BUFFER,EVBO);gl.bufferData(gl.ARRAY_BUFFER,EBUF.byteLength,gl.DYNAMIC_DRAW);[[0,3,0],[1,3,12],[2,2,24],[3,1,32]].forEach(([l,s,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,36,o)});gl.bindVertexArray(null);
/* transform stack: 3x4 affine */
let XF=[1,0,0,0,1,0,0,0,1,0,0,0];const XS=[];
const X={reset(){XF=[1,0,0,0,1,0,0,0,1,0,0,0];XS.length=0},push(){XS.push(XF.slice())},pop(){XF=XS.pop()},
 t(x,y,z){XF[9]+=XF[0]*x+XF[3]*y+XF[6]*z;XF[10]+=XF[1]*x+XF[4]*y+XF[7]*z;XF[11]+=XF[2]*x+XF[5]*y+XF[8]*z},
 r(ax,a){const c=Math.cos(a),s=Math.sin(a);const m=XF;let i,j;if(ax===0){i=3;j=6}else if(ax===1){i=6;j=0}else{i=0;j=3}for(let k=0;k<3;k++){const p=m[i+k],q=m[j+k];m[i+k]=p*c+q*s;m[j+k]=-p*s+q*c}},
 s(x,y,z){for(let k=0;k<3;k++){XF[k]*=x;XF[3+k]*=y;XF[6+k]*=z}}};
const LDIR=[.35,.85,.4];

/* anti z-fighting: find coplanar, overlapping triangles of different colour in a baked range and lift the smaller one off the surface */
function deZFight(buf,v0,v1,lift=.012){const n=(v1-v0)/3|0;if(n<2||n>40000)return 0;const G=new Map(),NR=new Float32Array(n*4),BB=new Float32Array(n*4),AX=new Uint8Array(n);
 for(let i=0;i<n;i++){const o=(v0+i*3)*9;const ax=buf[o],ay=buf[o+1],az=buf[o+2],ux=buf[o+9]-ax,uy=buf[o+10]-ay,uz=buf[o+11]-az,vx=buf[o+18]-ax,vy=buf[o+19]-ay,vz=buf[o+20]-az;let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const L=Math.hypot(nx,ny,nz);if(L<1e-7){NR[i*4+3]=-1;continue}nx/=L;ny/=L;nz/=L;NR[i*4]=nx;NR[i*4+1]=ny;NR[i*4+2]=nz;NR[i*4+3]=L/2;
  const anx=Math.abs(nx),any=Math.abs(ny),anz=Math.abs(nz);const a=anx>=any&&anx>=anz?0:any>=anz?1:2;AX[i]=a;const c0=a===0?1:0,c1=a===2?1:2;let m0=1e9,M0=-1e9,m1=1e9,M1=-1e9;for(let k=0;k<3;k++){const p=o+k*9;m0=Math.min(m0,buf[p+c0]);M0=Math.max(M0,buf[p+c0]);m1=Math.min(m1,buf[p+c1]);M1=Math.max(M1,buf[p+c1])}BB[i*4]=m0;BB[i*4+1]=M0;BB[i*4+2]=m1;BB[i*4+3]=M1;
  const d=nx*ax+ny*ay+nz*az;const key=Math.round(nx*40)+','+Math.round(ny*40)+','+Math.round(nz*40)+','+Math.round(d*150);let g=G.get(key);if(!g)G.set(key,g=[]);g.push(i)}
 const pts=(i)=>{const o=(v0+i*3)*9,a=AX[i],c0=a===0?1:0,c1=a===2?1:2;return[[buf[o+c0],buf[o+c1]],[buf[o+9+c0],buf[o+9+c1]],[buf[o+18+c0],buf[o+18+c1]]]};
 const sep=(P,Q)=>{for(const S of[P,Q])for(let k=0;k<3;k++){const a=S[k],b=S[(k+1)%3];const ex=a[1]-b[1],ey=b[0]-a[0],L=Math.hypot(ex,ey);if(L<1e-9)continue;let p0=1e9,p1=-1e9,q0=1e9,q1=-1e9;for(const p of P){const v=(p[0]*ex+p[1]*ey)/L;if(v<p0)p0=v;if(v>p1)p1=v}for(const p of Q){const v=(p[0]*ex+p[1]*ey)/L;if(v<q0)q0=v;if(v>q1)q1=v}if(p1<=q0+.004||q1<=p0+.004)return true}return false};
 const lifted=new Uint8Array(n);let cnt=0;
 for(const g of G.values()){if(g.length<2||g.length>3000)continue;g.sort((a,b)=>NR[b*4+3]-NR[a*4+3]);/* biggest first; each smaller tri is tested against bigger ones */
  for(let j=1;j<g.length;j++){const b=g[j];if(lifted[b])continue;const ob=(v0+b*3)*9;for(let k=0;k<j;k++){const a=g[k];if(lifted[a])continue;if(BB[a*4+1]<=BB[b*4]+.004||BB[b*4+1]<=BB[a*4]+.004||BB[a*4+3]<=BB[b*4+2]+.004||BB[b*4+3]<=BB[a*4+2]+.004)continue;const oa=(v0+a*3)*9;if(buf[oa+3]===buf[ob+3]&&buf[oa+4]===buf[ob+4]&&buf[oa+5]===buf[ob+5])continue;if(sep(pts(a),pts(b)))continue;
    for(let q=0;q<3;q++){const p=ob+q*9;buf[p]+=NR[b*4]*lift;buf[p+1]+=NR[b*4+1]*lift;buf[p+2]+=NR[b*4+2]*lift}lifted[b]=1;cnt++;break}}}return cnt}
function deZ(buf,v0,v1){for(let k=0;k<4;k++)if(!deZFight(buf,v0,v1))break}
/* biome grass tints: heather moorland, dry savanna, deep rainforest, taiga */
/* ground colour averaged over nearby columns so biomes fade into each other instead of switching at a line */
const GCACHE=new Map();function groundOne(x,z,CL){const c=colAt(x,z);const T=BTINT||mkBT();if(c.b===BIO.SN||c.b===BIO.MO||(c.b===BIO.HI&&c.cold)||(c.b===BIO.TG&&c.Tl<-3))return CL[SNOWG];if(c.b===BIO.SW)return T[BIO.SW];if(c.b===BIO.OC||c.b===BIO.BE||c.b===BIO.RV||c.b===BIO.DE)return CL[SAND];return T[c.b]||CL[GRASS]}
function groundAvg(x,z,CL){const k=x*65536+z;let v=GCACHE.get(k);if(v)return v;if(GCACHE.size>200000)GCACHE.clear();let r=0,g=0,b=0,n=0;for(let dz=-9;dz<=9;dz+=4.5)for(let dx=-9;dx<=9;dx+=4.5){const w=1/(1+Math.hypot(dx,dz)*.12);const c=groundOne(Math.round(x+dx),Math.round(z+dz),CL);r+=c[0]*w;g+=c[1]*w;b+=c[2]*w;n+=w}v=[r/n,g/n,b/n];GCACHE.set(k,v);return v}
let BTINT=null;const mkBT=()=>BTINT={[BIO.MR]:cc('#7a6a48'),[BIO.SV]:cc('#a39a52'),[BIO.JU]:cc('#3c7a30'),[BIO.TG]:cc('#4f6e3c'),[BIO.SW]:cc('#55703a')};
const NOZF={tree:1,rock:1,stump:1,bush:1,fern:1};
let BAKE=null;function ensure(nv){if(BAKE){if((BAKE.n+nv)*9>BAKE.buf.length){const b=new Float32Array(BAKE.buf.length*2);b.set(BAKE.buf);BAKE.buf=b}return}if((EN+nv)*9>EBUF.length){const b=new Float32Array(EBUF.length*2);b.set(EBUF);EBUF=b;gl.bindBuffer(gl.ARRAY_BUFFER,EVBO);gl.bufferData(gl.ARRAY_BUFFER,EBUF.byteLength,gl.DYNAMIC_DRAW)}}
function vtx(x,y,z,col,u,v,sh){let B,o;if(BAKE){B=BAKE.buf;o=BAKE.n*9;BAKE.n++}else{B=EBUF;o=EN*9;EN++}B[o]=x;B[o+1]=y;B[o+2]=z;B[o+3]=col[0];B[o+4]=col[1];B[o+5]=col[2];B[o+6]=u;B[o+7]=v;B[o+8]=sh}
function tri(a,b,c,col,emit,jit){ensure(3);const m=XF,P=p=>[m[0]*p[0]+m[3]*p[1]+m[6]*p[2]+m[9],m[1]*p[0]+m[4]*p[1]+m[7]*p[2]+m[10],m[2]*p[0]+m[5]*p[1]+m[8]*p[2]+m[11]];const A_=P(a),B_=P(b),C_=P(c);
 const ux=B_[0]-A_[0],uy=B_[1]-A_[1],uz=B_[2]-A_[2],vx=C_[0]-A_[0],vy=C_[1]-A_[1],vz=C_[2]-A_[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz_=ux*vy-uy*vx;const L=Math.hypot(nx,ny,nz_)||1;
 const sh=emit?2:clamp(.58+.42*((nx*LDIR[0]+ny*LDIR[1]+nz_*LDIR[2])/L),.4,1.05);const cl=jit?col.map(v=>v*(1+jit)):col;for(const p of[A_,B_,C_])vtx(p[0],p[1],p[2],cl,TRI_NOISE?p[0]*3:0,TRI_NOISE?p[2]*3+p[1]*3:0,sh)}
let TRI_NOISE=1;
/* soft boxes: every box gets its edges and corners bevelled (still flat-shaded, still low poly), so models read as carved shapes rather than bricks.
   SOFTK is the bevel as a share of the box's thinnest side; 0 = a plain box (used for far-off things). */
let SOFTK=0;
const SBX=(()=>{/* the 26 faces of a bevelled box, as index lists into its 24 corner points, wound outward (worked out once on a unit box) */
 const id=(i,j,k,f)=>((i*2+j)*2+k)*3+f,L=[];for(let i=0;i<2;i++)for(let j=0;j<2;j++)for(let k=0;k<2;k++)for(let f=0;f<3;f++){const c=.2,o=[i,j,k].map(v=>v?1:0),n=[i?1-c:c,j?1-c:c,k?1-c:c];L.push(f===0?[o[0],n[1],n[2]]:f===1?[n[0],o[1],n[2]]:[n[0],n[1],o[2]])}
 const P=[],add=(ix,nn)=>{const a=L[ix[0]],b=L[ix[1]],c=L[ix[2]];const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;if(nx*nn[0]+ny*nn[1]+nz*nn[2]<0)ix=ix.slice().reverse();const q=Math.hypot(...nn);P.push({ix,n:nn.map(v=>v/q)})};
 for(const i of[0,1]){const s=i?1:-1;add([id(i,0,0,0),id(i,1,0,0),id(i,1,1,0),id(i,0,1,0)],[s,0,0]);add([id(0,i,0,1),id(1,i,0,1),id(1,i,1,1),id(0,i,1,1)],[0,s,0]);add([id(0,0,i,2),id(1,0,i,2),id(1,1,i,2),id(0,1,i,2)],[0,0,s])}
 for(const a of[0,1])for(const b of[0,1]){const A=a?1:-1,B=b?1:-1;add([id(0,a,b,1),id(1,a,b,1),id(1,a,b,2),id(0,a,b,2)],[0,A,B]);add([id(a,0,b,0),id(a,1,b,0),id(a,1,b,2),id(a,0,b,2)],[A,0,B]);add([id(a,b,0,0),id(a,b,1,0),id(a,b,1,1),id(a,b,0,1)],[A,B,0])}
 for(const i of[0,1])for(const j of[0,1])for(const k of[0,1])add([id(i,j,k,0),id(i,j,k,1),id(i,j,k,2)],[i?1:-1,j?1:-1,k?1:-1]);return P})();
const SBW=new Float32Array(72);
function sbox(x0,y0,z0,x1,y1,z1,col,emit,c){if(x0>x1){const t=x0;x0=x1;x1=t}if(y0>y1){const t=y0;y0=y1;y1=t}if(z0>z1){const t=z0;z0=z1;z1=t}ensure(132);const m=XF;
 const ox=[x0,x1],oy=[y0,y1],oz=[z0,z1],nx_=[x0+c,x1-c],ny_=[y0+c,y1-c],nz_=[z0+c,z1-c];let o=0;
 for(let i=0;i<2;i++)for(let j=0;j<2;j++)for(let k=0;k<2;k++)for(let f=0;f<3;f++){const x=f===0?ox[i]:nx_[i],y=f===1?oy[j]:ny_[j],z=f===2?oz[k]:nz_[k];SBW[o++]=m[0]*x+m[3]*y+m[6]*z+m[9];SBW[o++]=m[1]*x+m[4]*y+m[7]*z+m[10];SBW[o++]=m[2]*x+m[5]*y+m[8]*z+m[11]}
 for(const F of SBX){const n=F.n,wx=m[0]*n[0]+m[3]*n[1]+m[6]*n[2],wy=m[1]*n[0]+m[4]*n[1]+m[7]*n[2],wz=m[2]*n[0]+m[5]*n[1]+m[8]*n[2],L=Math.hypot(wx,wy,wz)||1;const sh_=emit?2:clamp(.55+.45*((wx*LDIR[0]+wy*LDIR[1]+wz*LDIR[2])/L),.42,1.05);
  const ix=F.ix;for(let t=1;t+1<ix.length;t++)for(const q of[ix[0],ix[t],ix[t+1]]){const b=q*3;vtx(SBW[b],SBW[b+1],SBW[b+2],col,(SBW[b]+SBW[b+2])*8,(SBW[b+1]+SBW[b+2])*8,sh_)}}}
function box(x0,y0,z0,x1,y1,z1,col,emit){if(SOFTK>0){const d=Math.min(Math.abs(x1-x0),Math.abs(y1-y0),Math.abs(z1-z0)),c=d*SOFTK,sc=Math.hypot(XF[0],XF[1],XF[2]);if(c*sc>(BAKE?.045:.018))return sbox(x0,y0,z0,x1,y1,z1,col,emit,c)}ensure(36);
 const m=XF,P=(x,y,z)=>[m[0]*x+m[3]*y+m[6]*z+m[9],m[1]*x+m[4]*y+m[7]*z+m[10],m[2]*x+m[5]*y+m[8]*z+m[11]];
 const v=[P(x0,y0,z0),P(x1,y0,z0),P(x1,y1,z0),P(x0,y1,z0),P(x0,y0,z1),P(x1,y0,z1),P(x1,y1,z1),P(x0,y1,z1)];
 const fs=[[4,5,6,7,0,0,1],[1,0,3,2,0,0,-1],[5,1,2,6,1,0,0],[0,4,7,3,-1,0,0],[7,6,2,3,0,1,0],[0,1,5,4,0,-1,0]];
 const sx=Math.abs(x1-x0)*8,sy=Math.abs(y1-y0)*8,sz=Math.abs(z1-z0)*8;
 for(const f of fs){const nx=m[0]*f[4]+m[3]*f[5]+m[6]*f[6],ny=m[1]*f[4]+m[4]*f[5]+m[7]*f[6],nz_=m[2]*f[4]+m[5]*f[5]+m[8]*f[6];const L=Math.hypot(nx,ny,nz_)||1;
  const sh_=emit?2:clamp(.55+.45*((nx*LDIR[0]+ny*LDIR[1]+nz_*LDIR[2])/L),.42,1.05);const uw=f[4]?sz:sx,uh=f[5]?sz:sy;const uv=[[0,0],[uw,0],[uw,uh],[0,uh]];
  for(const q of[0,1,2,0,2,3]){const p=v[f[q]];vtx(p[0],p[1],p[2],col,uv[q][0],uv[q][1],sh_)}}}
const C=h=>{const n=parseInt(h.slice(1),16);return[(n>>16)/255,(n>>8&255)/255,(n&255)/255]};
const CC={};const cc=h=>{if(typeof h!=='string')return h;if(h[0]!=='#'){const m=h.match(/\d+/g);return[m[0]/255,m[1]/255,m[2]/255]}return CC[h]||(CC[h]=C(h))};

/* ===================== Low-poly primitives ===================== */
function cyl(x,y,z,r0,r1,h,n,col,lean=0,rot=0){for(let i=0;i<n;i++){const a0=i/n*TAU+rot,a1=(i+1)/n*TAU+rot;const p=(a,r,yy)=>[x+Math.cos(a)*r+lean*(yy-y),yy,z+Math.sin(a)*r];const b0=p(a0,r0,y),b1=p(a1,r0,y),t0=p(a0,r1,y+h),t1=p(a1,r1,y+h);tri(b0,t1,b1,col,0,(i%2)*.06);tri(b0,t0,t1,col,0,(i%2)*.06);if(r1>.01)tri(t0,[x+lean*h,y+h,z],t1,col.map(v=>v*1.08))}}
function cone(x,y,z,r,h,n,col,rot=0,jit=0){for(let i=0;i<n;i++){const a0=i/n*TAU+rot,a1=(i+1)/n*TAU+rot;const b0=[x+Math.cos(a0)*r,y,z+Math.sin(a0)*r],b1=[x+Math.cos(a1)*r,y,z+Math.sin(a1)*r];tri(b0,[x,y+h,z],b1,col,0,((i*7)%3-1)*jit);tri(b1,[x,y,z],b0,col.map(v=>v*.7))}}
const ICO=(()=>{const t=(1+Math.sqrt(5))/2;let V=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(v=>{const l=Math.hypot(...v);return v.map(a=>a/l)});
 let F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];return{V,F}})();
function blob(x,y,z,rx,ry,rz,col,seed=1,jit=.22,emit=0){const rng=mkRng(seed);const V=ICO.V.map(v=>{const k=1+(rng()-.5)*jit;return[x+v[0]*rx*k,y+v[1]*ry*k,z+v[2]*rz*k]});for(const f of ICO.F){const j=(rng()-.5)*.16;tri(V[f[0]],V[f[2]],V[f[1]],col,emit,j)}}
/* object chunk mesh */
const OPROG=null;
function bakeObjs(c){if(c.omesh){gl.deleteBuffer(c.omesh.b);gl.deleteVertexArray(c.omesh.v);c.omesh=null}if(c.omeshLo){gl.deleteBuffer(c.omeshLo.b);gl.deleteVertexArray(c.omeshLo.v);c.omeshLo=null}if(!c.objs||!c.objs.length){c.odirty=0;return}BAKE={buf:new Float32Array(9*3*4000),n:0};c.olights=[];for(const o of c.objs){if(o.gone)continue;const oy=o.y;if(o.t!=='roof'&&o.t!=='house'&&o.t!=='fountain'&&o.t!=='wall'&&o.t!=='tower'&&o.t!=='gate'&&o.t!=='pew'&&o.t!=='lantern'&&!(o.t==='sign'&&!o.post)){const g=groundH(o.x,o.z,o.y);o.y=g-(g!==oy&&(o.t==='tree'||o.t==='rock'||o.t==='stump')?.12:0)}const _v0=BAKE.n;drawObj(o);o.y=oy;if(!NOZF[o.t])deZ(BAKE.buf,_v0,BAKE.n);const LT={lamp:[2.5,[1,.82,.5],9],lantern:[.1,[1,.8,.45],7],furnace:[.6,[1,.5,.2],7],campfire:[.5,[1,.55,.2],8],range:[.4,[1,.45,.15],5],altar:[1.3,[1,.8,.4],4]}[o.t];if(LT)c.olights.push([o.x,o.y+LT[0],o.z,LT[2],LT[1]])}const n=BAKE.n,buf=BAKE.buf;BAKE=null;c.odirty=0;if(!n)return;
 const v=gl.createVertexArray();gl.bindVertexArray(v);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,buf.subarray(0,n*9),gl.STATIC_DRAW);[[0,3,0],[1,3,12],[2,2,24],[3,1,32]].forEach(([l,s_,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s_,gl.FLOAT,false,36,o)});gl.bindVertexArray(null);c.omesh={v,b,n};bakeLo(c,buf,n)}
/* far-away copy of a chunk's objects: the same trees and rocks without their small details (triangles under LOD_A m²:
   leaf tufts, twigs, flowers, bark notches). Drawn instead of the full set beyond ~110 m, where the detail is a pixel or two. */
const LOD_A=.09;function bakeLo(c,buf,n){if(c.omeshLo){gl.deleteBuffer(c.omeshLo.b);gl.deleteVertexArray(c.omeshLo.v)}c.omeshLo=null;const out=new Float32Array(n*9);let m=0;
 for(let t=0;t<n;t+=3){const o=t*9,ax=buf[o],ay=buf[o+1],az=buf[o+2],bx=buf[o+9]-ax,by=buf[o+10]-ay,bz=buf[o+11]-az,cx_=buf[o+18]-ax,cy_=buf[o+19]-ay,cz_=buf[o+20]-az;
  /* snow (near-white): always kept, unchanged (same height as the close-up version so it doesn't jump when switching) */const r0=buf[o+3],g0=buf[o+4],b0=buf[o+5],snow=Math.min(r0,g0,b0)>.68&&Math.max(r0,g0,b0)-Math.min(r0,g0,b0)<.16;/* bark (brown): trunks are thin so their pieces are small; dropping some left spiky shards, so keep all of them */const bark=r0>g0&&g0>=b0*.95&&r0<.75&&r0-b0>.07;
  const nx=by*cz_-bz*cy_,ny=bz*cx_-bx*cz_,nz=bx*cy_-by*cx_;if(!snow&&!bark&&Math.sqrt(nx*nx+ny*ny+nz*nz)*.5<LOD_A)continue;out.set(buf.subarray(o,o+27),m*9);m+=3}
 c.omeshLo=m?uploadBake(out,m):null}
/* ===================== Item sprites ===================== */
const PSP=prog(`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec2 aUV;uniform mat4 uVP;uniform vec3 uCam;out vec2 vUV;out float vD;void main(){gl_Position=uVP*vec4(aP,1.);vUV=aUV;vD=length(aP-uCam);}`,
`#version 300 es
precision highp float;uniform sampler2D uTex;uniform float uDay;${FOG_GLSL}in vec2 vUV;in float vD;out vec4 o;void main(){vec4 t=texture(uTex,vUV);if(t.a<.5)discard;o=vec4(fog(t.rgb*(.55+.45*uDay),vD),1.);}`);
const SPC=document.createElement('canvas');SPC.width=SPC.height=1024;const spx=SPC.getContext('2d');const SPI={};let spN=0,spDirty=1;const SPTEX=gl.createTexture();
function spIdx(id){if(SPI[id]!=null)return SPI[id];const i=spN++;const d=IT[id];spx.save();spx.translate((i%32)*32,Math.floor(i/32)*32);spx.beginPath();spx.rect(0,0,32,32);spx.clip();IC[d.ic](spx,d.c,d.st&&id==='coins'?50:1);spx.restore();if(d.img){const im=new Image(),cx=(i%32)*32,cy=Math.floor(i/32)*32;im.onload=()=>{spx.clearRect(cx,cy,32,32);spx.imageSmoothingEnabled=false;spx.drawImage(im,cx,cy,32,32);spDirty=1};im.src=d.img}spDirty=1;return SPI[id]=i}
let SBUF=new Float32Array(5*6*400),SN=0;const SVAO=gl.createVertexArray(),SVBO=gl.createBuffer();gl.bindVertexArray(SVAO);gl.bindBuffer(gl.ARRAY_BUFFER,SVBO);gl.bufferData(gl.ARRAY_BUFFER,SBUF.byteLength,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,20,12);gl.bindVertexArray(null);
const SGC=document.createElement('canvas');SGC.width=SGC.height=1024;const sgx=SGC.getContext('2d');const SGI={};let sgN=0,sgDirty=1;const SGTEX=gl.createTexture();
function sgIdx(t){if(SGI[t]!=null)return SGI[t];const i=sgN++%64;const x0=(i%4)*256,y0=Math.floor(i/4)*64;sgx.clearRect(x0,y0,256,64);let fs=34;sgx.font=`700 ${fs}px "RS",Georgia,serif`;while(sgx.measureText(t).width>236&&fs>12){fs-=2;sgx.font=`700 ${fs}px "RS",Georgia,serif`}sgx.textAlign='center';sgx.textBaseline='middle';sgx.fillStyle='#f2dfa8';sgx.fillText(t,x0+129,y0+34);sgx.fillStyle='#2a1606';sgx.fillText(t,x0+128,y0+32);sgDirty=1;return SGI[t]=i}
function signQuad(t,x,y,z,w,h,rx,rz){if((SN+6)*5>SBUF.length)return;const i=sgIdx(t),u0=(i%4)/4,v0=Math.floor(i/4)/16,du=1/4,dv=1/16,hw=w/2;const P_=[[x-rx*hw,y,z-rz*hw,u0,v0+dv],[x+rx*hw,y,z+rz*hw,u0+du,v0+dv],[x+rx*hw,y+h,z+rz*hw,u0+du,v0],[x-rx*hw,y+h,z-rz*hw,u0,v0]];for(const q of[0,1,2,0,2,3]){SBUF.set(P_[q],SN*5);SN++}}
function sprite(id,x,y,z,size,rx,rz){if((SN+6)*5>SBUF.length)return;const i=spIdx(id),u0=(i%32)/32,v0=Math.floor(i/32)/32,du=1/32;const h=size/2;const P_=[[x-rx*h,y,z-rz*h,u0,v0+du],[x+rx*h,y,z+rz*h,u0+du,v0+du],[x+rx*h,y+size,z+rz*h,u0+du,v0],[x-rx*h,y+size,z-rz*h,u0,v0]];for(const q of[0,1,2,0,2,3]){SBUF.set(P_[q],SN*5);SN++}}
