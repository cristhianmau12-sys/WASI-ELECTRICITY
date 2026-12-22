// Portada: la esquina de WASI en 3D. Atardece, se hace de noche y se encienden el rayo, el letrero y el local.
{
const $=s=>document.querySelector(s),root=document.documentElement,trk=$('#portada'),st=$('#pstage'),cv=$('#pgl'),btn=$('#rayo');
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,END=6.6,ON=3.3;
let W=1,H=1,set='',J,ready=false,run=false,last=0,T=RM?END:0,on=true,q=0,qT=0,px=0,py=0,pxT=0,pyT=0,off=0,all=false;
const tex={},gl=cv.getContext('webgl2',{antialias:false,alpha:true,premultipliedAlpha:true});
const VS=`#version 300 es
in vec2 p;out vec2 v;void main(){v=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0,1);}`;
const FS=`#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D gold,dusk,night,bolt,let_,shop,mask;uniform float k[6];uniform vec4 uv;uniform vec3 w,l;uniform vec2 B,sun;uniform float asp,wave,ring,fl,sd,dk,al,stars;
vec3 g(sampler2D t,vec2 u,float s){vec3 c=texture(t,u).rgb;return c*c*s;}
vec3 tm(vec3 x){x=max(x,0.);return pow(clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.),vec3(1./2.2));}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 u=uv.xy+(v-.5)*uv.zw;vec2 a=vec2(asp,1.);float m=texture(mask,u).r;
vec3 c=g(gold,u,k[0])*w.x+g(dusk,u,k[1])*w.y+g(night,u,k[2])*w.z;
float ds=length((u-sun)*a);c+=m*sd*(vec3(1.,.62,.25)*3.*smoothstep(.034,.026,ds)+vec3(1.,.42,.14)*.55*exp(-ds*9.));
if(stars>0.){vec2 q=u*a*150.,i=floor(q);float r=h(i);vec2 j=vec2(h(i+7.),h(i+13.))*.6+.2;c+=m*stars*step(.955,r)*smoothstep(.16,.02,length(q-i-j))*(r-.95)*16.*smoothstep(.5,.1,u.y);}
float d=length((u-B)*a),f=smoothstep(wave,wave-.12,d);
c+=g(bolt,u,k[3])*l.x*1.9+g(let_,u,k[4])*(f*l.y+ring*exp(-pow((d-wave)*14.,2.))*1.6)+g(shop,u,k[5])*l.z;
c+=vec3(1.,.42,.10)*(l.x*.16*exp(-d*22.)*smoothstep(.02,.055,d)+fl*.30*exp(-d*11.));
c=tm(c);vec2 e=v-.5;c*=1.-dot(e,e)*.35;c=mix(c,vec3(.043,.07,.125),dk);c+=h(gl_FragCoord.xy)/255.;o=vec4(c*al,al);}`;
let pr;const U={};
function build(){const s=(t,x)=>{const h=gl.createShader(t);gl.shaderSource(h,x);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));return h};
 pr=gl.createProgram();gl.attachShader(pr,s(gl.VERTEX_SHADER,VS));gl.attachShader(pr,s(gl.FRAGMENT_SHADER,FS));gl.bindAttribLocation(pr,0,'p');gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
 for(const n of['gold','dusk','night','bolt','let_','shop','mask','k','uv','w','l','B','sun','asp','wave','ring','fl','sd','dk','al','stars'])U[n]=gl.getUniformLocation(pr,n);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);tex.black=mk(new ImageData(1,1))}
function mk(s){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s);for(const a of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);return t}
async function load(n){if(tex[n])return;const r=await fetch(`img/${n}.webp`);if(!r.ok)throw Error(n);const b=await createImageBitmap(await r.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'});tex[n]??=mk(b);wake()}
async function pick(){const n=W/H<.86?'vp':'vl';if(n===set)return;set=n;all=RM?false:all;
 await load(n+'-gold');if(!RM&&!ready){ready=true;root.classList.add('pready');wake()}
 await Promise.all(['dusk','night','bolt','let','shop','mask'].map(k=>load(`${n}-${k}`)));all=true;ready=true;root.classList.add('pready');wake();dispatchEvent(new Event('portada-lista'))}
function size(){const r=st.getBoundingClientRect();if(!r.width||(r.width===W&&r.height===H))return;W=r.width;H=r.height;const d=Math.min(devicePixelRatio||1,W<700?2:1.6,2200/W);cv.width=Math.round(W*d);cv.height=Math.round(H*d);pick().catch(fail);wake()}
function wake(){if(!run&&ready&&!document.hidden){run=true;last=0;requestAnimationFrame(frame)}}
const near=()=>{qT=clamp((scrollY-trk.offsetTop)/H,0,1.35)};
addEventListener('scroll',()=>{const a=qT;near();if(a!==qT)wake()},{passive:true});document.addEventListener('visibilitychange',wake);
if(matchMedia('(hover:hover)').matches&&!RM)st.addEventListener('pointermove',e=>{pxT=e.clientX/W-.5;pyT=e.clientY/H-.5;wake()});
btn.onclick=()=>{if(T<ON+.4)T=ON;else{on=!on;if(on)T=RM?END:ON}btn.setAttribute('aria-pressed',on);wake()};
// parpadeo de encendido
const flick=t=>t<=0?0:t<.07?.9:t<.15?.1:t<.22?.75:t<.34?.2:Math.min(1,.55+(t-.34)*2.2);
function frame(now){const dt=Math.min(.05,last?(now-last)/1000:.016);last=now;let busy=false;
 const ea=(a,b,r)=>{const x=a+(b-a)*(1-Math.exp(-dt*r));if(Math.abs(x-b)<2e-4)return b;busy=true;return x};
 q=RM?qT:ea(q,qT,11);px=ea(px,pxT,4);py=ea(py,pyT,4);off=ea(off,on?0:1,on?30:9);
 // el tiempo espera a que estén cargadas las capas; si se baja rápido, se adelanta
 if(T<END){if(all)T=Math.min(END,T+dt*(q>.15?3:1));busy=all}
 draw();
 const u=1-ss(.08,.38,q),ui=$('#pui');ui.style.opacity=u;ui.style.visibility=u>.01?'visible':'hidden';ui.inert=u<.4;btn.style.visibility=u>.4&&T>ON?'visible':'hidden';
 $('#pshade').style.opacity=u;const al=1-ss(1,1.3,q);st.style.visibility=al>.001?'visible':'hidden';root.classList.toggle('dentro',q>.7);
 if(busy)requestAnimationFrame(frame);else run=false}
function draw(){const S=J[set],port=set==='vp',A=S.a,B=[A.bolt[0],1-A.bolt[1]],as=S.size[0]/S.size[1],sc=W/H,D=[port?.30:.44,port?.525:.53];
 const du=ss(.5,1.9,T),ni=ss(1.9,3.5,T),push=RM?0:ss(1.9,3.4,T)*(1-ss(4.0,6.1,T)),k=ss(0,1.15,q);
 let z=(port?1:1.02)+push*(port?.42:.55),x=mix(port?.54:.5,B[0]+(port?.12:.06),push),y=mix(port?.54:.5,B[1]+.05,push);
 z=mix(z,RM?1.3:3.4,k*k);x=mix(x,D[0],ss(0,.6,q));y=mix(y,D[1],ss(0,.6,q));
 let w=1,h=1;if(sc>as)h=as/sc;else w=sc/as;w/=z;h/=z;x=clamp(x+px*-.008,w/2,1-w/2);y=clamp(y+py*-.005,h/2,1-h/2);
 const live=1-off,b=RM?1:flick(T-ON),wv=RM?1:ss(ON+.55,ON+2,T),sh=RM?1:flick(T-ON-1.35),fl=RM?0:Math.exp(-Math.max(0,T-ON-.3)*4.5)*(T>ON+.3?1:0);
 gl.viewport(0,0,cv.width,cv.height);gl.useProgram(pr);
 ['gold','dusk','night','bolt','let','shop','mask'].forEach((n,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex[`${set}-${n}`]||tex.black);gl.uniform1i(U[n==='let'?'let_':n],i)});
 const e=S.scale;gl.uniform1fv(U.k,[e.gold,e.dusk,e.night,e.bolt,e.let,e.shop]);gl.uniform4f(U.uv,x,y,w,h);
 gl.uniform3f(U.w,(1-du)*.8,du*(1-ni)*.95,ni*.62);gl.uniform3f(U.l,b*live,.85*live,sh*live*1.05);gl.uniform2f(U.B,...B);
 gl.uniform2f(U.sun,A.sun[0],1-A.sun[1]-.10+.17*ss(0,2.4,T));gl.uniform1f(U.sd,(1-ni)*(all?1:.001));gl.uniform1f(U.asp,as);
 gl.uniform1f(U.wave,wv*1.9);gl.uniform1f(U.ring,wv>0&&wv<1?live:0);gl.uniform1f(U.fl,fl*live);gl.uniform1f(U.dk,ss(.75,1.1,q)*.5);gl.uniform1f(U.al,1-ss(1,1.3,q));gl.uniform1f(U.stars,ni);
 gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 btn.style.transform=`translate(${((B[0]-x)/w+.5)*W}px,${((B[1]-y)/h+.5)*H}px)`}
function fail(e){console.warn('Portada sin WebGL:',e);root.classList.add('pnogl');dispatchEvent(new Event('portada-lista'))}
(async()=>{if(!gl)return fail('no disponible');try{build();J=await(await fetch('img/scene.json')).json();near();q=qT;size();new ResizeObserver(size).observe(st)}catch(e){fail(e)}})();
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();root.classList.add('pnogl')});
window.__port={state:()=>({T,q,run,all,on,set}),at(t,s){T=t;if(s!=null){scrollTo(0,trk.offsetTop+s*H);near();q=qT}wake()}};
}
