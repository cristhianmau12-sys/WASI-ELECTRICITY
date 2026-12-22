import { bajar, calidad, clamp, compilar, densidad, escena, medir, mix, ss, turno, type Punto } from "./util";

/** Capas de luz: tres momentos del cielo, rayo, letras, local y máscara del cielo. */
const CAPAS = ["gold", "dusk", "night", "bolt", "let", "shop", "mask"];
const UNIFORMES = [
  "gold",
  "dusk",
  "night",
  "bolt",
  "let_",
  "shop",
  "mask",
  "k",
  "uv",
  "w",
  "l",
  "B",
  "sun",
  "asp",
  "wave",
  "ring",
  "fl",
  "sd",
  "dk",
  "al",
  "stars",
  "bl",
];

const VS = `#version 300 es
in vec2 p;out vec2 v;void main(){v=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0,1);}`;
const FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D gold,dusk,night,bolt,let_,shop,mask;uniform float k[6];uniform vec4 uv;uniform vec3 w,l;uniform vec2 B,sun;uniform float bl,asp,wave,ring,fl,sd,dk,al,stars;
vec3 g(sampler2D t,vec2 u,float s){if(s<=0.)return vec3(0);if(bl>.0005){float L=log2(bl*1500.);vec3 r=vec3(0);
for(int i=0;i<6;i++){float f=float(i),a=f*2.39996,q=sqrt((f+.5)/6.)*bl;vec3 e=textureLod(t,u+vec2(cos(a),sin(a)*asp)*q,max(0.,L)).rgb;r+=e*e;}return r*s/6.;}
vec3 c=texture(t,u).rgb;return c*c*s;}
vec3 tm(vec3 x){x=max(x,0.);return pow(clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.),vec3(1./2.2));}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 u=uv.xy+(v-.5)*uv.zw;vec2 a=vec2(asp,1.);float m=texture(mask,u).r;
vec3 c=g(gold,u,k[0]*w.x)+g(dusk,u,k[1]*w.y)+g(night,u,k[2]*w.z);
float ds=length((u-sun)*a);c+=m*sd*(vec3(1.,.62,.25)*3.*smoothstep(.034,.026,ds)+vec3(1.,.42,.14)*.55*exp(-ds*9.));
if(stars>0.){vec2 q=u*a*150.,i=floor(q);float r=h(i);vec2 j=vec2(h(i+7.),h(i+13.))*.6+.2;c+=m*stars*step(.955,r)*smoothstep(.16,.02,length(q-i-j))*(r-.95)*16.*smoothstep(.5,.1,u.y);}
float d=length((u-B)*a),f=smoothstep(wave,wave-.12,d);
c+=g(bolt,u,k[3]*l.x*1.9)+g(let_,u,k[4]*step(.0001,l.y+ring))*(f*l.y+ring*exp(-pow((d-wave)*14.,2.))*1.6)+g(shop,u,k[5]*l.z);
c+=vec3(1.,.42,.10)*(l.x*.16*exp(-d*22.)*smoothstep(.02,.055,d)+fl*.30*exp(-d*11.));
c=tm(c);vec2 e=v-.5;c*=1.-dot(e,e)*.35;c=mix(c,vec3(.043,.07,.125),dk);c+=h(gl_FragCoord.xy)/255.;o=vec4(c*al,al);}`;

/**
 * Portada: la esquina de WASI en 3D. Atardece, se hace de noche y se encienden el rayo, el
 * letrero y el local. `alListo` avisa que ya cargó (o que no hay WebGL). Devuelve la limpieza.
 */
export function iniciarPortada(raiz: HTMLElement, alListo: () => void) {
  const control = new AbortController(),
    { signal } = control;
  const $ = <T extends HTMLElement = HTMLElement>(s: string) => raiz.querySelector<T>(s)!;
  const trk = $("#inm-portada"),
    st = $("#inm-pstage"),
    cv = $<HTMLCanvasElement>("#inm-pgl"),
    btn = $("#inm-rayo");
  const RM = matchMedia("(prefers-reduced-motion:reduce)").matches,
    END = 6.6,
    ON = 3.3;
  let W = 1,
    H = 1,
    set: "" | "vp" | "vl" = "",
    fin = false,
    ready = false,
    run = false,
    last = 0,
    T = RM ? END : 0,
    on = true,
    q = 0,
    qT = 0,
    px = 0,
    py = 0,
    pxT = 0,
    pyT = 0,
    off = 0,
    all = false;
  const tex: Record<string, WebGLTexture> = {};
  const gl = cv.getContext("webgl2", { antialias: false, alpha: true, premultipliedAlpha: true })!;
  const observador = new ResizeObserver(size);
  let pr: WebGLProgram;
  const U: Record<string, WebGLUniformLocation | null> = {};
  async function build() {
    [pr] = await compilar(gl, [[VS, FS]]);
    if (fin) return;
    gl.useProgram(pr);
    for (const n of UNIFORMES) U[n] = gl.getUniformLocation(pr, n);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    tex.black = mk(new ImageData(1, 1));
  }
  function mk(s: TexImageSource) {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s);
    for (const a of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, a, gl.CLAMP_TO_EDGE);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    return t;
  }
  async function load(n: string) {
    if (tex[n]) return;
    const b = await bajar(n);
    await turno();
    if (fin) return;
    tex[n] ??= mk(b);
    wake();
  }
  async function pick() {
    const n = W / H < 0.86 ? "vp" : "vl";
    if (n === set) return;
    set = n;
    all = RM ? false : all;
    await load(n + "-gold");
    if (!RM && !ready) {
      ready = true;
      raiz.classList.add("pready");
      wake();
    }
    await Promise.all(CAPAS.slice(1).map((k) => load(`${n}-${k}`)));
    if (fin) return;
    all = true;
    ready = true;
    raiz.classList.add("pready");
    wake();
    alListo();
  }
  function size() {
    const r = st.getBoundingClientRect();
    if (!r.width || (r.width === W && r.height === H)) return;
    W = r.width;
    H = r.height;
    lienzo();
    pick().catch(fail);
    wake();
  }
  function lienzo() {
    // ya desenfocada alcanza con la mitad de resolución, y a la vez se dibuja la lámpara
    const d = densidad(W) * calidad.escala * (q > 0.82 && !RM ? 0.5 : 1),
      w = Math.round(W * d);
    if (cv.width === w) return;
    cv.width = w;
    cv.height = Math.round(H * d);
  }
  function wake() {
    if (!run && ready && !fin && !document.hidden) {
      run = true;
      last = 0;
      requestAnimationFrame(frame);
    }
  }
  const near = () => {
    qT = clamp(-trk.getBoundingClientRect().top / H, 0, 1.4);
  };
  addEventListener(
    "scroll",
    () => {
      const a = qT;
      near();
      if (a !== qT) wake();
    },
    { passive: true, signal },
  );
  document.addEventListener("visibilitychange", wake, { signal });
  if (matchMedia("(hover:hover)").matches && !RM)
    st.addEventListener(
      "pointermove",
      (e) => {
        pxT = e.clientX / W - 0.5;
        pyT = e.clientY / H - 0.5;
        wake();
      },
      { signal },
    );
  btn.onclick = () => {
    if (T < ON + 0.4) T = ON;
    else {
      on = !on;
      if (on) T = RM ? END : ON;
    }
    btn.setAttribute("aria-pressed", String(on));
    wake();
  };
  // parpadeo de encendido
  const flick = (t: number) =>
    t <= 0 ? 0 : t < 0.07 ? 0.9 : t < 0.15 ? 0.1 : t < 0.22 ? 0.75 : t < 0.34 ? 0.2 : Math.min(1, 0.55 + (t - 0.34) * 2.2);
  function frame(now: number) {
    if (fin) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    if (last && all) medir(now - last);
    lienzo();
    last = now;
    let busy = false;
    const ea = (a: number, b: number, r: number) => {
      const x = a + (b - a) * (1 - Math.exp(-dt * r));
      if (Math.abs(x - b) < 2e-4) return b;
      busy = true;
      return x;
    };
    q = RM ? qT : ea(q, qT, 11);
    px = ea(px, pxT, 4);
    py = ea(py, pyT, 4);
    off = ea(off, on ? 0 : 1, on ? 30 : 9);
    // el tiempo espera a que estén cargadas las capas; si se baja rápido, se adelanta
    if (T < END) {
      if (all) T = Math.min(END, T + dt * (q > 0.15 ? 3 : 1));
      busy = all;
    }
    if (q < 1.36) draw();
    const u = 1 - ss(0.08, 0.38, q),
      ui = $("#inm-pui");
    ui.style.opacity = String(u);
    ui.style.visibility = u > 0.01 ? "visible" : "hidden";
    ui.inert = u < 0.4;
    btn.style.visibility = u > 0.4 && T > ON ? "visible" : "hidden";
    $("#inm-pshade").style.opacity = String(u);
    const al = 1 - ss(1.02, 1.36, q);
    st.style.visibility = al > 0.001 ? "visible" : "hidden";
    raiz.classList.toggle("dentro", q > 0.7);
    if (busy) requestAnimationFrame(frame);
    else run = false;
  }
  function draw() {
    if (!set) return;
    const S = escena[set],
      port = set === "vp",
      A = S.a,
      B: Punto = [A.bolt[0], 1 - A.bolt[1]],
      as = S.size[0] / S.size[1],
      sc = W / H,
      D = [port ? 0.3 : 0.44, port ? 0.525 : 0.53];
    const du = ss(0.5, 1.9, T),
      ni = ss(1.9, 3.5, T),
      // al bajar, el acercamiento al rayo cede: si no, la cámara retrocede mientras se entra al local
      push = RM ? 0 : ss(1.9, 3.4, T) * (1 - ss(4.0, 6.1, T)) * (1 - ss(0, 0.35, q)),
      k = ss(0, 1.15, q);
    let z = (port ? 1 : 1.02) + push * (port ? 0.42 : 0.55),
      x = mix(port ? 0.54 : 0.5, B[0] + (port ? 0.12 : 0.06), push),
      y = mix(port ? 0.54 : 0.5, B[1] + 0.05, push);
    z = mix(z, RM ? 1.3 : 3.4, k * k);
    x = mix(x, D[0], ss(0, 0.6, q));
    y = mix(y, D[1], ss(0, 0.6, q));
    let w = 1,
      h = 1;
    if (sc > as) h = as / sc;
    else w = sc / as;
    w /= z;
    h /= z;
    x = clamp(x + px * -0.008, w / 2, 1 - w / 2);
    y = clamp(y + py * -0.005, h / 2, 1 - h / 2);
    const live = 1 - off,
      b = RM ? 1 : flick(T - ON),
      wv = RM ? 1 : ss(ON + 0.55, ON + 2, T),
      sh = RM ? 1 : flick(T - ON - 1.35),
      fl = RM ? 0 : Math.exp(-Math.max(0, T - ON - 0.3) * 4.5) * (T > ON + 0.3 ? 1 : 0);
    gl.viewport(0, 0, cv.width, cv.height);
    gl.useProgram(pr);
    CAPAS.forEach((n, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, tex[`${set}-${n}`] || tex.black);
      gl.uniform1i(U[n === "let" ? "let_" : n], i);
    });
    const e = S.scale;
    gl.uniform1fv(U.k, [e.gold, e.dusk, e.night, e.bolt, e.let, e.shop]);
    gl.uniform4f(U.uv, x, y, w, h);
    gl.uniform3f(U.w, (1 - du) * 0.8, du * (1 - ni) * 0.95, ni * 0.62);
    gl.uniform3f(U.l, b * live, 0.85 * live, sh * live * 1.05);
    gl.uniform2f(U.B, ...B);
    gl.uniform2f(U.sun, A.sun[0], 1 - A.sun[1] - 0.1 + 0.17 * ss(0, 2.4, T));
    gl.uniform1f(U.sd, (1 - ni) * (all ? 1 : 0.001));
    gl.uniform1f(U.asp, as);
    gl.uniform1f(U.wave, wv * 1.9);
    gl.uniform1f(U.ring, wv > 0 && wv < 1 ? live : 0);
    gl.uniform1f(U.fl, fl * live);
    // salida: se entra al local, se desenfoca y se apaga; ahí se prende la lámpara
    gl.uniform1f(U.dk, ss(0.78, 1.2, q) * 0.86);
    gl.uniform1f(U.al, 1 - ss(1.02, 1.36, q));
    gl.uniform1f(U.bl, RM ? 0 : (ss(0.62, 1.16, q) * 0.055) / z);
    gl.uniform1f(U.stars, ni);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    btn.style.transform = `translate(${((B[0] - x) / w + 0.5) * W}px,${((B[1] - y) / h + 0.5) * H}px)`;
  }
  function fail(e: unknown) {
    if (fin) return;
    console.warn("Portada sin WebGL:", e);
    raiz.classList.add("pnogl");
    alListo();
  }
  if (!gl) fail("no disponible");
  else
    try {
      build()
        .then(() => {
          if (fin) return;
          near();
          q = qT;
          size();
          observador.observe(st);
        })
        .catch(fail);
    } catch (e) {
      fail(e);
    }
  cv.addEventListener(
    "webglcontextlost",
    (e) => {
      e.preventDefault();
      raiz.classList.add("pnogl");
    },
    { signal },
  );

  return () => {
    control.abort();
    observador.disconnect();
    fin = true;
  };
}
