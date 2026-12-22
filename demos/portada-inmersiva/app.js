{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const WA='593985069761';
// Productos de ejemplo. vis: metros visibles en el recorte; cz: centro del recorte sobre el punto de luz; S: escala dentro de la casa
const P=[
 {n:'Lámpara de fibra',w:'FIBRA',d:'Tejida, para la mesa o la sala.',vis:.76,cz:.09,S:1,own:3.4,house:2.6,size:[.94,.60]},
 {n:'Foco LED',w:'FOCO',d:'Luz pareja para cualquier ambiente.',vis:.145,cz:.045,S:1.35,own:.62,house:1.25,size:[.92,.66]},
 {n:'Reflector LED',w:'REFLECTOR',d:'Para el patio, el jardín o la fachada.',vis:.42,cz:.035,S:1,own:1.5,house:2.4,size:[.92,.62]}];
const T=[
 {n:'cálida',c:'#ffb35c',l:[1,.58,.26]},
 {n:'neutra',c:'#fff0d6',l:[1,.80,.58]},
 {n:'fría',c:'#cfe2ff',l:[.78,.90,1.06]}];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const root=document.documentElement,track=$('#track'),stage=$('#stage'),cv=$('#gl');
// HOLD: tramo en que la portada se funde con esta escena
const HOLD=root.classList.contains('pnogl')?0:.35;let inView=false;
let cur=0,prevP=0,swapT=1,tone=0,sel=-1,manual=false,W=1,H=1,dpr=1,s=0,sT=0,run=false,last=0,ready=false,set='',J;
const lit=[1,0,0],want=[1,0,0],user=[1,1,1],tint=[...T[0].l];
let ang=0,vel=0,px=0,py=0,pxT=0,pyT=0,cam={x:.5,y:.5,z:1};

// ---------- interfaz
$$('.tones').forEach(g=>{g.innerHTML=T.map((t,i)=>`<button style="--c:${t.c}" data-t="${i}" aria-label="Luz ${t.n}" title="Luz ${t.n}"></button>`).join('')});
$('#spots').innerHTML=P.map((p,i)=>`<button data-s="${i}" aria-label="Ver ${p.n}" aria-pressed="false" tabindex="-1"><i></i></button>`).join('');
const spots=$$('#spots button');
const link=i=>`https://wa.me/${WA}?text=${encodeURIComponent(`Hola WASI Electricidad, quisiera consultar la disponibilidad de: ${P[i].n}, luz ${T[tone].n}. ¿Me pueden ayudar?`)}`;
function sync(){
 $$('.tones button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.t===tone));
 $('#hero [data-wa]').href=link(cur);$('#count').textContent=`${cur+1} de ${P.length}`;
 if(sel>=0){$('#card [data-wa]').href=link(sel);$('#cname').textContent=P[sel].n;$('#cdesc').textContent=P[sel].d;$('#sw').setAttribute('aria-checked',!!user[sel]);$('#card').classList.toggle('left',sel===1)}
 spots.forEach((b,i)=>b.setAttribute('aria-pressed',i===sel));
}
function go(d){
 prevP=cur;cur=(cur+d+P.length)%P.length;swapT=0;if(ready)drawWord();dir=d;vel+=RM?0:d*.5;stage.classList.add('swap');
 setTimeout(()=>{$('#pname').textContent=P[cur].n;$('#pdesc').textContent=P[cur].d;stage.classList.remove('swap')},230);sync();wake();
}
let dir=1;
$('#next').onclick=()=>go(1);$('#prev').onclick=()=>go(-1);
stage.addEventListener('click',e=>{const t=e.target.closest('[data-t]'),b=e.target.closest('[data-s]');
 if(t){tone=+t.dataset.t;sync();wake()}
 else if(b){const i=+b.dataset.s;if(sel===i&&manual){sel=-1;manual=false}else{sel=i;manual=true;manS=sT;user[i]=1}sync();wake()}
 else if(manual&&!e.target.closest('#card')){manual=false;sel=-1;sync();wake()}});
let manS=0;
$('#sw').onclick=()=>{user[sel]^=1;sync();wake()};
$('#go').onclick=()=>scrollTo({top:track.offsetTop+H*(HOLD+1.15),behavior:RM?'auto':'smooth'});
let sx=0,sy=0;
cv.parentNode.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
cv.parentNode.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(s<.2&&Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.6)go(dx<0?1:-1)},{passive:true});
addEventListener('keydown',e=>{if(!inView)return;if(s<.2&&(e.key==='ArrowRight'||e.key==='ArrowLeft'))go(e.key==='ArrowRight'?1:-1);if(e.key==='Escape'&&manual){manual=false;sel=-1;sync();wake()}});
if(matchMedia('(hover:hover)').matches&&!RM)stage.addEventListener('pointermove',e=>{pxT=e.clientX/W-.5;pyT=e.clientY/H-.5;wake()});

// ---------- WebGL: cada luz es una capa aparte y se suma en tiempo real
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
const TM=`vec3 tm(vec3 x){x=max(x,0.);return pow(clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.),vec3(1./2.2));}
float gr(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453)/255.;}`;
const VQ=`#version 300 es
in vec2 p;out vec2 v;uniform vec4 r;uniform vec3 rot;uniform vec2 res;
void main(){v=p;vec2 q=r.xy+(p-.5)*r.zw;vec2 d=q-vec2(rot.y,rot.z);float c=cos(rot.x),k=sin(rot.x);q=vec2(rot.y,rot.z)+vec2(d.x*c-d.y*k,d.x*k+d.y*c);gl_Position=vec4(q/res*2.-1.,0,1);gl_Position.y*=-1.;}`;
const FS={
scene:`uniform sampler2D sky,day,dusk,l1,l2,l3,dz;uniform float k[6];uniform vec3 cs,cd,cu,t1,t2,t3;uniform vec4 uv;uniform vec2 par;
vec3 g(sampler2D t,vec2 u,float s){vec3 c=texture(t,u).rgb;return c*c*s;}
void main(){vec2 u=uv.xy+(v-.5)*uv.zw;float d=texture(dz,u).r;u+=par*(d-.45);
vec3 c=g(sky,u,k[0])*cs+g(day,u,k[1])*cd+g(dusk,u,k[2])*cu+g(l1,u,k[3])*t1+g(l2,u,k[4])*t2+g(l3,u,k[5])*t3;
o=vec4(tm(c)+gr(gl_FragCoord.xy),1);}`,
blur:`uniform sampler2D a;uniform float b;uniform vec2 asp;uniform float vg;
void main(){vec2 u=vec2(v.x,1.-v.y);float l=max(0.,log2(b*420.)-1.);vec3 c=vec3(0);float w=0.;for(int i=0;i<14;i++){float f=float(i),q=sqrt((f+.5)/14.)*b,an=f*2.39996;c+=textureLod(a,u+vec2(cos(an),sin(an))*q*asp,l).rgb;w++;}
c/=w;vec2 e=v-.5;c*=1.-vg*dot(e,e)*1.3;c=mix(c,vec3(.043,.07,.125),vg*1.15*smoothstep(.42,.95,v.y));o=vec4(c+gr(gl_FragCoord.xy),1);}`,
word:`uniform sampler2D a;uniform vec2 lp;uniform float ra,al;uniform vec3 amb,tn;uniform vec4 r;
void main(){float m=texture(a,v).a;vec2 q=r.xy+(v-.5)*r.zw;float d=length((q-lp)/ra);vec3 c=amb+tn*(1.5/(1.+d*d*3.2));o=vec4(tm(c)*m*al,m*al);}`,
cut:`uniform sampler2D a,b;uniform float ka,kb,al;uniform vec3 ck,co;
void main(){vec4 k=texture(a,v);vec3 e=texture(b,v).rgb;vec3 c=k.rgb*k.rgb*ka*ck*k.a+e*e*kb*co;o=vec4(tm(c)*al,k.a*al);}`,
glow:`uniform vec3 co;void main(){float d=length(v-.5)*2.;float g=pow(max(0.,1.-d),2.6);o=vec4(co*g+gr(gl_FragCoord.xy)*g,0);}`};
FS.cutup=FS.cut.replace(/,v\)/g,',vec2(v.x,.002))');
const G={};let quad,fbo,ftx,fw=0,fh=0;const tex={};
function build(){
 const sh=(t,x)=>{const h=gl.createShader(t);gl.shaderSource(h,x);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));return h};
 for(const n in FS){const g=gl.createProgram();gl.attachShader(g,sh(gl.VERTEX_SHADER,VQ));gl.attachShader(g,sh(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;in vec2 v;out vec4 o;${TM}
${FS[n]}`));gl.bindAttribLocation(g,0,'p');gl.linkProgram(g);if(!gl.getProgramParameter(g,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(g));
  const u={};for(let i=0;i<gl.getProgramParameter(g,gl.ACTIVE_UNIFORMS);i++){const a=gl.getActiveUniform(g,i);u[a.name.replace('[0]','')]=[gl.getUniformLocation(g,a.name),a.type,a.size]}G[n]={g,u}}
 quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 fbo=gl.createFramebuffer();ftx=null;fw=0;
}
function mk(src,mip=true){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 if(mip)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);return t}
function use(n,U,r,rot=[0,0,0]){const q=G[n];gl.useProgram(q.g);let unit=0;U={...U,r,rot,res:[W,H]};
 for(const k in q.u){const[l,ty,sz]=q.u[k],x=U[k];if(ty===gl.SAMPLER_2D){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,x||tex.black);gl.uniform1i(l,unit++)}
  else if(sz>1)gl.uniform1fv(l,x);else if(ty===gl.FLOAT)gl.uniform1f(l,x);else if(ty===gl.FLOAT_VEC2)gl.uniform2fv(l,x);else if(ty===gl.FLOAT_VEC3)gl.uniform3fv(l,x);else gl.uniform4fv(l,x)}
 gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
const imgs={};
const img=n=>imgs[n]??=(async()=>{const r=await fetch(`img/${n}.webp`);if(!r.ok)throw Error(n);return createImageBitmap(await r.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'})})();
async function load(n){if(tex[n])return;const b=await img(n);if(!tex[n])tex[n]=mk(b);wake()}
async function pick(){const n=W/H<.86?'p':'l';if(n===set)return;set=n;
 await Promise.all([load(n+'-sky'),load(n+'-l1'),load('c1-key'),load('c1-own')]);
 if(!ready){ready=true;root.classList.add('ready')}
 await load(n+'-day');await Promise.all(['dusk','l2','l3','z'].map(k=>load(`${n}-${k}`)));await Promise.all(['c2-key','c2-own','c3-key','c3-own'].map(load));
}
// nombre del producto como textura, para que la lámpara la ilumine
let word={w:1,h:1};
function drawWord(){const port=W/H<.86,c=document.createElement('canvas'),x=c.getContext('2d');const f=q=>`800 ${q}px Archivo`;
 c.width=16;x.fontStretch='normal';const target=W*(port?.955:.86)*dpr;
 const setF=q=>{x.font=f(q);if('fontStretch'in x)x.fontStretch=port?'semi-condensed':'expanded'};
 setF(200);let m=x.measureText(P[cur].w),q=200*target/m.width;q=Math.min(q,H*dpr*(W/H<.86?.24:.50));setF(q);m=x.measureText(P[cur].w);
 c.width=Math.ceil(m.width+8);c.height=Math.ceil(q*.80);setF(q);x.fillStyle='#fff';x.textBaseline='alphabetic';x.fillText(P[cur].w,4,q*.74);
 if(tex.word)gl.deleteTexture(tex.word);tex.word=mk(c);word={w:c.width/dpr,h:c.height/dpr};
}
const wordY=()=>W/H<.86?.225:.30;

function size(){const r=stage.getBoundingClientRect();if(!r.width)return;const nw=r.width,nh=r.height;if(nw===W&&nh===H)return;
 W=nw;H=nh;dpr=Math.min(devicePixelRatio||1,W<700?2:1.6,2200/W);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);drawWord();pick().catch(fail);wake()}
const near=()=>{sT=clamp((scrollY-track.offsetTop)/H-HOLD,0,track.offsetHeight/H-1-HOLD);inView=scrollY>track.offsetTop-H*.5&&scrollY<track.offsetTop+track.offsetHeight};
addEventListener('scroll',()=>{const a=sT;near();if(a!==sT)wake()},{passive:true});

// de coordenadas de la imagen (u,v desde arriba) a pantalla
function view(c){const A=J[set].size[0]/J[set].size[1],S=W/H;let w=1,h=1;if(S>A)h=A/S;else w=S/A;w/=c.z;h/=c.z;
 return{x:clamp(c.x,w/2,1-w/2),y:clamp(c.y,h/2,1-h/2),w,h}}
const toScr=(v,a)=>[((a[0]-v.x)/v.w+.5)*W,((1-a[1]-v.y)/v.h+.5)*H];
const mul=(a,k)=>a.map(x=>x*k),lerp3=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));

// tramos del recorrido, en pantallas de scroll
const K={in:1,duskA:1.35,duskB:1.95,night:2.45,on:[2.6,3.15,3.7],end:4.3};
function wake(){if(!run&&ready&&!document.hidden){run=true;last=0;requestAnimationFrame(frame)}}
document.addEventListener('visibilitychange',wake);
const op=(el,x,y=0)=>{el.style.opacity=x;el.style.visibility=x>.01?'visible':'hidden';if(!RM)el.style.transform=y?`translateY(${y}px)`:''};

function frame(now){
 const dt=Math.min(.05,last?(now-last)/1000:.016);last=now;let busy=false;
 const ease=(a,b,r)=>{const q=a+(b-a)*(1-Math.exp(-dt*r));if(Math.abs(q-b)<1e-4)return b;busy=true;return q};
 const s0=s;s=RM?sT:ease(s,sT,11);
 for(let i=0;i<3;i++)tint[i]=ease(tint[i],T[tone].l[i],6);
 px=ease(px,pxT,4);py=ease(py,pyT,4);
 if(swapT<1){swapT=Math.min(1,swapT+dt/(RM?.01:.75));busy=true}
 // péndulo: se mueve con el scroll y al cambiar, y después descansa
 if(!RM){vel+=(-ang*26-vel*1.7)*dt+clamp((s-s0)*.9,-.05,.05)*(s<1?1:0);ang+=vel*dt;if(Math.abs(ang)+Math.abs(vel)>.0006)busy=true;else ang=vel=0}
 // selección automática por tramo o manual por toque
 if(manual&&Math.abs(sT-manS)>.22){manual=false;sel=-1;sync()}
 if(!manual){let a=-1;K.on.forEach((q,i)=>{if(s>q&&s<(K.on[i+1]??K.end)-.04)a=i});if(a!==sel){sel=a;sync()}}
 const card=s>K.night&&sel>=0;$('#card').classList.toggle('on',card);
 const heroIn=1-ss(.02,.3,s);
 P.forEach((p,i)=>{want[i]=s<.55?(i===cur&&s<.42?1:0):(s>K.on[i]&&user[i]?1:0);
  const up=want[i]>lit[i];lit[i]=RM?want[i]:ease(lit[i],want[i],up?7:12)});
 render(dt);if(moving)busy=true;
 op($('#hero'),heroIn,(1-heroIn)*-30);$('#hero').style.pointerEvents=heroIn>.6?'':'none';$('#hero').inert=heroIn<.4;
 const c1=ss(.92,1.05,s)*(1-ss(1.28,1.45,s)),c2=ss(1.75,1.95,s)*(1-ss(2.35,2.5,s)),c3=ss(K.end-.1,K.end+.12,s)*(sel>=0?0:1);
 op($('#cap1'),c1,(1-c1)*18);op($('#cap2'),c2,(1-c2)*18);op($('#cap3'),c3,(1-c3)*18);$('#cap3').classList.toggle('on',c3>.5);
 $('#note').style.opacity=ss(.8,1,s);
 stage.style.setProperty('--sh',mix(34,14,heroIn)+'%');
 if(busy)requestAnimationFrame(frame);else run=false;
}
let cx=.5,cy=.5,cz=1,camInit=false;
function render(dt){
 const S=J[set],A=S.a,port=set==='p',k=S.scale;
 const travel=RM?(s>.5?1:0):ss(.12,.98,s);
 // cámara
 const an=i=>[A['l'+(i+1)][0],1-A['l'+(i+1)][1]];
 const e=swapT<1?1-Math.pow(1-swapT,3):1,hx=mix(an(prevP)[0],an(cur)[0],e),hy=mix(an(prevP)[1],an(cur)[1],e);
 let tz=1,txx=.5,tyy=.5;
 if(sel>=0&&s>K.night){const a=an(sel);tz=port?(sel===1?1.62:1.42):1.28;txx=a[0]+(port?0:(sel===1?-.08:.10));tyy=a[1]+(port?[.13,.20,.205][sel]:.05)}
 else if(s>K.in)tz=1+.05*ss(1,K.night,s)*(1-ss(K.end-.1,K.end+.2,s));
 if(!camInit||RM){cx=txx;cy=tyy;cz=tz;camInit=true}else{const q=1-Math.exp(-dt*3.4);cx=mix(cx,txx,q);cy=mix(cy,tyy,q);cz=mix(cz,tz,q);moving=Math.abs(cz-tz)+Math.abs(cx-txx)+Math.abs(cy-tyy)>.0008}
 const z0=port?2.1:1.9,t=ss(.05,1,s);
 const C={x:mix(hx,cx,t),y:mix(hy+(port?.02:.0),cy,t),z:mix(z0,cz,t)},v=view(C);
 const blur=RM?(s<.5?1:0):1-ss(.1,.85,s);
 // tiempo: penumbra en la portada, luego día, atardecer y noche
 const d=ss(.12,.75,s),du=ss(K.duskA,K.duskB,s),ni=ss(K.duskB,K.night,s);
 let cs=lerp3([.10,.13,.22],[.95,1.12,1.28],d),cd=lerp3([.03,.02,.014],[1.75,1.36,.88],d),cu=[0,0,0];
 cs=lerp3(cs,[.52,.27,.24],du);cd=mul(cd,1-du);cu=mul([1.45,.60,.19],du*(1-ni));cs=lerp3(cs,[.042,.072,.155],ni);
 const li=P.map((p,i)=>mul(tint,lit[i]*p.house*(s<1?mix(i===cur?.75:0,1,d):1)));
 const U={sky:tex[set+'-sky'],day:tex[set+'-day'],dusk:tex[set+'-dusk'],l1:tex[set+'-l1'],l2:tex[set+'-l2'],l3:tex[set+'-l3'],dz:tex[set+'-z'],k:[k.sky,k.day,k.dusk,k.l1,k.l2,k.l3],cs,cd,cu,t1:li[0],t2:li[1],t3:li[2],uv:[v.x,v.y,v.w,v.h],par:[px*-.012/cz,(py*-.008)/cz]};
 gl.disable(gl.BLEND);
 const full=[W/2,H/2,W,H];
 if(blur>.004){const nw=Math.round(cv.width*(blur>.3?.42:1)),nh=Math.round(cv.height*(blur>.3?.42:1));
  if(fw!==nw||fh!==nh){if(ftx)gl.deleteTexture(ftx);ftx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,ftx);fw=nw;fh=nh;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,nw,nh,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,ftx,0);gl.viewport(0,0,fw,fh);use('scene',U,full);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,ftx);gl.generateMipmap(gl.TEXTURE_2D);gl.viewport(0,0,cv.width,cv.height);
  use('blur',{a:ftx,b:blur*.02+.0001,asp:[Math.max(1,H/W),Math.max(1,W/H)],vg:.7*blur},full)}
 else{gl.viewport(0,0,cv.width,cv.height);use('scene',U,full)}
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);

 // lámpara protagonista: tamaño y lugar de portada -> su lugar exacto en la casa
 const cut=(i,off,al)=>{const p=P[i],a=toScr(v,A['l'+(i+1)]),b=toScr(v,A['l'+(i+1)+'u']),m=(a[1]-b[1])*10*p.S;
  const asp=1100/900,hh=p.vis*asp*m,hc=a[1]-p.cz*m;
  const w0=Math.min(W*(port?p.size[0]:9),H*(port?.62:.70)*(port?p.size[1]/.62:1)),h0=w0*asp,x0=W*.5+off*W,y0=H*(port?.415:.47)+(i===1?-H*.02:0);
  const w=mix(w0,p.vis*m,travel),h=mix(h0,hh,travel),x=mix(x0,a[0],travel),y=mix(y0,hc,travel);
  const top=y-h/2,extra=i<2?Math.max(0,top)+40:0;
  return{i,x,y,w,h,al,lx:x,ly:y+h*(p.cz/(p.vis*asp)),rot:[ang*(1-travel),x,Math.min(0,top)-H*.25],extra}};
 const landed=ss(.93,1,s),show=s<1?1-landed:0;
 const L=[];
 if(show>0){if(swapT<1&&prevP!==cur)L.push(cut(prevP,-dir*e*1.05,show));L.push(cut(cur,swapT<1?dir*(1-e)*1.05:0,show))}
 const M=L[L.length-1];
 const wa=(1-ss(.18,.62,s))*ss(.15,1,swapT);
 if(M&&wa>0){const wy=H*wordY()-H*.5*ss(0,.7,s),r=[W/2,wy,word.w,word.h];
  use('word',{a:tex.word,lp:[M.lx,M.ly],ra:W*(port?.62:.36),al:wa,amb:lerp3([.17,.20,.28],[.8,.8,.8],d),tn:mul(tint,lit[cur]*1.5)},r)}
 for(const c of L){const p=P[c.i],q=J['c'+(c.i+1)],K1=tex[`c${c.i+1}-key`],K2=tex[`c${c.i+1}-own`];if(!K1||!K2)continue;
  const on=lit[c.i];
  gl.blendFunc(gl.ONE,gl.ONE);const gs=c.w*(c.i===1?2.6:1.9);use('glow',{co:mul(tint,on*c.al*.30)},[c.lx,c.ly,gs,gs],c.rot);
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const cc={a:K1,b:K2,ka:q.key,kb:q.own,al:c.al,ck:lerp3([.62,.70,.86],[2.3,2.0,1.6],d),co:mul(tint,on*p.own)};
  use('cut',cc,[c.x,c.y,c.w,c.h],c.rot);
  if(c.extra>0)cord(cc,c);
  gl.blendFunc(gl.ONE,gl.ONE);use('glow',{co:mul(tint,on*c.al*.20)},[c.lx,c.ly,c.w*.8,c.w*.8],c.rot)}
 // halos dentro de la casa
 gl.blendFunc(gl.ONE,gl.ONE);
 if(s>1)P.forEach((p,i)=>{if(lit[i]>.01){const a=toScr(v,A['l'+(i+1)]),g=(port?W*.62:W*.26)*cz*(i===1?.7:1);use('glow',{co:mul(tint,lit[i]*.24)},[a[0],a[1],g,g])}});
 spots.forEach((b,i)=>{const on=s>K.on[i]+.05&&s>K.night&&i!==sel,a=toScr(v,A['l'+(i+1)]);b.style.transform=`translate(${clamp(a[0],30,W-30)}px,${a[1]}px)`;b.classList.toggle('on',on);b.tabIndex=on?0:-1});
}
let moving=false;
// el cable sigue hasta el borde de arriba: se estira la primera fila del recorte
const cord=(cc,c)=>use('cutup',cc,[c.x,c.y-c.h/2-c.extra/2+.5,c.w,c.extra+1],c.rot);

function fail(e){console.warn('Sin WebGL:',e);root.classList.add('nogl')}
async function start(){
 if(!gl)return fail('no disponible');
 try{build();tex.black=mk(new ImageData(1,1));J=await(await fetch('img/scene.json')).json();
  await Promise.race([document.fonts.load('800 100px Archivo'),new Promise(r=>setTimeout(r,1500))]);
  sync();size();near();s=sT;new ResizeObserver(size).observe(stage);
 }catch(e){fail(e)}}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();root.classList.remove('ready');ready=false});
cv.addEventListener('webglcontextrestored',()=>{for(const k in tex)delete tex[k];set='';W=0;start()});
window.__wasi={K,state:()=>({s,sT,sel,lit:[...lit],run,set}),jump(q){sT=q;s=q;scrollTo(0,track.offsetTop+(q+HOLD)*H)}};
// la portada carga primero
if(root.classList.contains('pnogl'))start();else addEventListener('portada-lista',start,{once:true});
}
