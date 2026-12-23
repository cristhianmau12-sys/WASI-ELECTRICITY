import { consulta, lamparas as P, tonos as T } from "./productos";
import { liberarCapas, montarEscena, bajar, calidad, clamp, compilar, densidad, escena, medir, mix, ss, turno, type Color, type Punto } from "./util";

type Rect = [number, number, number, number];
type Valor = number | number[] | WebGLTexture | null | undefined;
type Valores = Record<string, Valor>;
type Corte = {
  i: number;
  x: number;
  y: number;
  w: number;
  h: number;
  al: number;
  lx: number;
  ly: number;
  rot: Color;
  extra: number;
};

const TM = `vec3 tm(vec3 x){x=max(x,0.);return pow(clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.),vec3(1./2.2));}
float gr(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453)/255.;}`;
const VQ = `#version 300 es
in vec2 p;out vec2 v;uniform vec4 r;uniform vec3 rot;uniform vec2 res;
void main(){v=p;vec2 q=r.xy+(p-.5)*r.zw;vec2 d=q-vec2(rot.y,rot.z);float c=cos(rot.x),k=sin(rot.x);q=vec2(rot.y,rot.z)+vec2(d.x*c-d.y*k,d.x*k+d.y*c);gl_Position=vec4(q/res*2.-1.,0,1);gl_Position.y*=-1.;}`;
const FS: Record<string, string> = {
  scene: `uniform sampler2D sky,day,dusk,l1,l2,l3,dz;uniform float k[6];uniform vec3 cs,cd,cu,t1,t2,t3;uniform vec4 uv;uniform vec2 par;
vec3 g(sampler2D t,vec2 u,vec3 s){if(s.r+s.g+s.b<=0.)return vec3(0);vec3 c=texture(t,u).rgb;return c*c*s;}
void main(){vec2 u=uv.xy+(v-.5)*uv.zw;float d=texture(dz,u).r;u+=par*(d-.45);
vec3 c=g(sky,u,k[0]*cs)+g(day,u,k[1]*cd)+g(dusk,u,k[2]*cu)+g(l1,u,k[3]*t1)+g(l2,u,k[4]*t2)+g(l3,u,k[5]*t3);
o=vec4(tm(c)+gr(gl_FragCoord.xy),1);}`,
  blur: `uniform sampler2D a;uniform float b;uniform vec2 asp;uniform float vg;
void main(){vec2 u=vec2(v.x,1.-v.y);float l=max(0.,log2(b*420.)-1.);vec3 c=vec3(0);float w=0.;for(int i=0;i<14;i++){float f=float(i),q=sqrt((f+.5)/14.)*b,an=f*2.39996;c+=textureLod(a,u+vec2(cos(an),sin(an))*q*asp,l).rgb;w++;}
c/=w;vec2 e=v-.5;c*=1.-vg*dot(e,e)*1.3;c=mix(c,vec3(.043,.07,.125),vg*1.15*smoothstep(.42,.95,v.y));o=vec4(c,1);}`,
  copia: `uniform sampler2D a;uniform float al;void main(){o=vec4((texture(a,vec2(v.x,1.-v.y)).rgb+gr(gl_FragCoord.xy))*al,al);}`,
  word: `uniform sampler2D a;uniform vec2 lp;uniform float ra,al;uniform vec3 amb,tn;uniform vec4 r;
void main(){float m=texture(a,v).a;vec2 q=r.xy+(v-.5)*r.zw;float d=length((q-lp)/ra);vec3 c=amb+tn*(1.5/(1.+d*d*3.2));o=vec4(tm(c)*m*al,m*al);}`,
  cut: `uniform sampler2D a,b;uniform float ka,kb,al;uniform vec3 ck,co;
void main(){vec4 k=texture(a,v);vec3 e=texture(b,v).rgb;vec3 c=k.rgb*k.rgb*ka*ck*k.a+e*e*kb*co;o=vec4(tm(c)*al,k.a*al);}`,
  glow: `uniform vec3 co;void main(){float d=length(v-.5)*2.;float g=pow(max(0.,1.-d),2.6);o=vec4(co*g+gr(gl_FragCoord.xy)*g,0);}`,
};
FS.cutup = FS.cut.replace(/,v\)/g, ",vec2(v.x,.002))");

/** Tramos del recorrido, en pantallas de scroll. */
const K = { in: 1, duskA: 1.35, duskB: 1.95, night: 2.45, on: [2.6, 3.15, 3.7], end: 4.3 };

/**
 * Navegación de productos: una lámpara gigante que se cambia y se tiñe, y que al bajar queda en
 * su lugar dentro de la casa, de día a noche. Cada luz es una capa y se suma en tiempo real.
 */
export function iniciarLamparas(raiz: HTMLElement) {
  return montarEscena(raiz.querySelector<HTMLCanvasElement>("#inm-gl")!, () =>
    montar(raiz),
  );
}

function montar(raiz: HTMLElement) {
  const control = new AbortController(),
    { signal } = control;
  const $ = <E extends HTMLElement = HTMLElement>(s: string) => raiz.querySelector<E>(s)!;
  const $$ = (s: string) => [...raiz.querySelectorAll<HTMLElement>(s)];
  const observador = new ResizeObserver(size);
  let fin = false;
  const RM = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const track = $("#inm-track"),
    stage = $("#inm-stage"),
    cv = $<HTMLCanvasElement>("#inm-gl");
  // HOLD: tramo en que la portada se funde con esta escena
  const HOLD = raiz.classList.contains("pnogl") ? 0 : 0.45;
  let inView = false;
  let cur = 0,
    prevP = 0,
    swapT = 1,
    tone = 0,
    sel = -1,
    manual = false,
    W = 1,
    H = 1,
    dpr = 1,
    s = 0,
    sT = 0,
    // entrada desde la portada: 0 apagada, 1 encendida en su lugar
    en = HOLD ? 0 : 1,
    enT = en,
    run = false,
    last = 0,
    ready = false,
    set: "" | "p" | "l" = "";
  const lit = [1, 0, 0],
    want = [1, 0, 0],
    user = [1, 1, 1],
    tint: Color = [...T[0].luz];
  let ang = 0,
    vel = 0,
    px = 0,
    py = 0,
    pxT = 0,
    pyT = 0;

  // ---------- interfaz
  const spots = $$("#inm-spots button");
  function sync() {
    $$(".tones button").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.t) === tone)));
    $<HTMLAnchorElement>("#inm-hero [data-wa]").href = consulta(cur, tone);
    $("#inm-count").textContent = `${cur + 1} de ${P.length}`;
    if (sel >= 0) {
      $<HTMLAnchorElement>("#inm-card [data-wa]").href = consulta(sel, tone);
      $("#inm-cname").textContent = P[sel].nombre;
      $("#inm-cdesc").textContent = P[sel].detalle;
      $("#inm-sw").setAttribute("aria-checked", String(!!user[sel]));
      $("#inm-card").classList.toggle("left", sel === 1);
    }
    spots.forEach((b, i) => b.setAttribute("aria-pressed", String(i === sel)));
  }
  function go(d: number) {
    prevP = cur;
    cur = (cur + d + P.length) % P.length;
    swapT = 0;
    if (ready) drawWord();
    dir = d;
    vel += RM ? 0 : d * 0.5;
    stage.classList.add("swap");
    setTimeout(() => {
      if (fin) return;
      $("#inm-pname").textContent = P[cur].nombre;
      $("#inm-pdesc").textContent = P[cur].detalle;
      stage.classList.remove("swap");
    }, 230);
    sync();
    wake();
  }
  let dir = 1;
  $("#inm-next").onclick = () => go(1);
  $("#inm-prev").onclick = () => go(-1);
  stage.addEventListener(
    "click",
    (e) => {
      const en = e.target as Element,
        t = en.closest<HTMLElement>("[data-t]"),
        b = en.closest<HTMLElement>("[data-s]");
      if (t) {
        tone = Number(t.dataset.t);
        sync();
        wake();
      } else if (b) {
        const i = Number(b.dataset.s);
        if (sel === i && manual) {
          sel = -1;
          manual = false;
        } else {
          sel = i;
          manual = true;
          manS = sT;
          user[i] = 1;
        }
        sync();
        wake();
      } else if (manual && !en.closest("#inm-card")) {
        manual = false;
        sel = -1;
        sync();
        wake();
      }
    },
    { signal },
  );
  let manS = 0;
  $("#inm-sw").onclick = () => {
    user[sel] ^= 1;
    sync();
    wake();
  };
  $("#inm-go").onclick = () =>
    scrollTo({ top: scrollY + track.getBoundingClientRect().top + H * (HOLD + 1.15), behavior: RM ? "auto" : "smooth" });
  let sx = 0,
    sy = 0;
  stage.addEventListener(
    "touchstart",
    (e) => {
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
    },
    { passive: true, signal },
  );
  stage.addEventListener(
    "touchend",
    (e) => {
      const dx = e.changedTouches[0].clientX - sx,
        dy = e.changedTouches[0].clientY - sy;
      if (s < 0.2 && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6) go(dx < 0 ? 1 : -1);
    },
    { passive: true, signal },
  );
  addEventListener(
    "keydown",
    (e) => {
      if (!inView) return;
      if (s < 0.2 && (e.key === "ArrowRight" || e.key === "ArrowLeft")) go(e.key === "ArrowRight" ? 1 : -1);
      if (e.key === "Escape" && manual) {
        manual = false;
        sel = -1;
        sync();
        wake();
      }
    },
    { signal },
  );
  if (matchMedia("(hover:hover)").matches && !RM)
    stage.addEventListener(
      "pointermove",
      (e) => {
        pxT = e.clientX / W - 0.5;
        pyT = e.clientY / H - 0.5;
        if (inView) wake();
      },
      { signal },
    );

  // ---------- WebGL: cada luz es una capa aparte y se suma en tiempo real
  const gl = cv.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" })!;
  const G: Record<string, { g: WebGLProgram; u: Record<string, [WebGLUniformLocation | null, number, number]> }> = {};
  let fbo: WebGLFramebuffer | null = null,
    ftx: WebGLTexture | null = null,
    ftx2: WebGLTexture | null = null,
    fw = 0,
    fh = 0;
  const tex: Record<string, WebGLTexture> = {};
  let vertices: WebGLBuffer | null = null;
  async function build() {
    const nombres = Object.keys(FS);
    const programas = await compilar(
      gl,
      nombres.map((n) => [
        VQ,
        `#version 300 es
precision highp float;in vec2 v;out vec4 o;${TM}
${FS[n]}`,
      ]),
      signal,
    );
    if (fin) return;
    for (const [i, n] of nombres.entries()) {
      const g = programas[i];
      const u: (typeof G)[string]["u"] = {};
      for (let i = 0; i < gl.getProgramParameter(g, gl.ACTIVE_UNIFORMS); i++) {
        const a = gl.getActiveUniform(g, i)!;
        u[a.name.replace("[0]", "")] = [gl.getUniformLocation(g, a.name), a.type, a.size];
      }
      G[n] = { g, u };
    }
    vertices = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    fbo = gl.createFramebuffer();
    ftx = ftx2 = null;
    fw = 0;
  }
  function mk(src: TexImageSource) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    return t;
  }
  function use(n: string, valores: Valores, r: Rect, rot: Color = [0, 0, 0]) {
    const q = G[n];
    gl.useProgram(q.g);
    let unit = 0;
    const U: Valores = { ...valores, r, rot, res: [W, H] };
    for (const k in q.u) {
      const [l, ty, sz] = q.u[k],
        x = U[k];
      if (ty === gl.SAMPLER_2D) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, (x as WebGLTexture) || tex.black);
        gl.uniform1i(l, unit++);
      } else if (sz > 1) gl.uniform1fv(l, x as number[]);
      else if (ty === gl.FLOAT) gl.uniform1f(l, x as number);
      else if (ty === gl.FLOAT_VEC2) gl.uniform2fv(l, x as number[]);
      else if (ty === gl.FLOAT_VEC3) gl.uniform3fv(l, x as number[]);
      else gl.uniform4fv(l, x as number[]);
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  let destino = "";
  async function load(n: string) {
    if (tex[n]) return;
    const b = await bajar(n);
    try {
      await turno();
      if (fin || (/^v?[pl]-/.test(n) && !n.startsWith(destino + "-"))) return;
      tex[n] ??= mk(b);
    } finally {
      b.close();
    }
    // fuera de la vista no se dibuja por cada imagen: competiría con la portada
    if (inView || n.endsWith("-own")) wake();
  }
  async function pick() {
    const n = W / H < 0.86 ? "p" : "l";
    if (n === destino) return;
    if (destino && destino !== set) liberarCapas(gl, tex, destino + "-");
    destino = n;
    // En un giro, dibujar con las capas anteriores hasta completar las nuevas.
    if (set && set !== n) {
      await Promise.all(["sky", "day", "dusk", "l1", "l2", "l3", "z"].map((k) => load(n + "-" + k)));
      if (fin || destino !== n) return;
      liberarCapas(gl, tex, set + "-");
    }
    set = n;
    await Promise.all([load(n + "-sky"), load(n + "-l1"), load("c1-key"), load("c1-own")]);
    if (fin || destino !== n) return;
    if (!ready) {
      ready = true;
      raiz.classList.add("ready");
    }
    await load(n + "-day");
    if (fin || destino !== n) return;
    await Promise.all(["dusk", "l2", "l3", "z"].map((k) => load(`${n}-${k}`)));
    if (fin || destino !== n) return;
    await Promise.all(["c2-key", "c2-own", "c3-key", "c3-own"].map(load));
  }
  // nombre del producto como textura, para que la lámpara la ilumine
  let word = { w: 1, h: 1 };
  // solo la primera familia: la de reserva (Arial) puede no existir y haría fallar la carga
  const letra = getComputedStyle(raiz).getPropertyValue("--font-archivo").split(",")[0] || "sans-serif";
  function lienzo() {
    const d = dpr * calidad.escala,
      w = Math.round(W * d);
    if (cv.width === w && cv.height === Math.round(H * d)) return;
    cv.width = w;
    cv.height = Math.round(H * d);
  }
  function drawWord() {
    const port = W / H < 0.86,
      c = document.createElement("canvas"),
      x = c.getContext("2d")!;
    const f = (q: number) => `800 ${q}px ${letra}`;
    c.width = 16;
    x.fontStretch = "normal";
    const target = W * (port ? 0.955 : 0.86) * dpr;
    const setF = (q: number) => {
      x.font = f(q);
      if ("fontStretch" in x) x.fontStretch = port ? "semi-condensed" : "expanded";
    };
    setF(200);
    let m = x.measureText(P[cur].palabra),
      q = (200 * target) / m.width;
    q = Math.min(q, H * dpr * (W / H < 0.86 ? 0.24 : 0.5));
    setF(q);
    m = x.measureText(P[cur].palabra);
    c.width = Math.ceil(m.width + 8);
    c.height = Math.ceil(q * 0.8);
    setF(q);
    x.fillStyle = "#fff";
    x.textBaseline = "alphabetic";
    x.fillText(P[cur].palabra, 4, q * 0.74);
    if (tex.word) gl.deleteTexture(tex.word);
    tex.word = mk(c);
    word = { w: c.width / dpr, h: c.height / dpr };
  }
  const wordY = () => (W / H < 0.86 ? 0.225 : 0.3);

  function size() {
    const r = stage.getBoundingClientRect();
    if (!r.width) return;
    const nw = r.width,
      nh = r.height;
    if (nw === W && nh === H) return;
    W = nw;
    H = nh;
    dpr = densidad(W);
    cv.width = 0;
    lienzo();
    drawWord();
    near();
    pick().catch(fail);
    wake();
  }
  const near = () => {
    const r = track.getBoundingClientRect();
    sT = clamp(-r.top / H - HOLD, 0, r.height / H - 1 - HOLD);
    if (HOLD) enT = clamp((-r.top / H - 0.06) / 0.36);
    inView = r.top < H * 0.5 && r.bottom > 0;
  };
  addEventListener(
    "scroll",
    () => {
      const a = sT,
        b = enT;
      near();
      if (a !== sT || b !== enT) wake();
    },
    { passive: true, signal },
  );

  // de coordenadas de la imagen (u,v desde arriba) a pantalla
  function view(c: { x: number; y: number; z: number }) {
    const A = escena[set || "l"].size[0] / escena[set || "l"].size[1],
      S = W / H;
    let w = 1,
      h = 1;
    if (S > A) h = A / S;
    else w = S / A;
    w /= c.z;
    h /= c.z;
    return { x: clamp(c.x, w / 2, 1 - w / 2), y: clamp(c.y, h / 2, 1 - h / 2), w, h };
  }
  const toScr = (v: ReturnType<typeof view>, a: Punto): Punto => [
    ((a[0] - v.x) / v.w + 0.5) * W,
    ((1 - a[1] - v.y) / v.h + 0.5) * H,
  ];
  const mul = (a: Color, k: number) => a.map((x) => x * k) as Color,
    lerp3 = (a: Color, b: Color, t: number) => a.map((x, i) => mix(x, b[i], t)) as Color;

  function wake() {
    if (!run && ready && !fin && !document.hidden) {
      run = true;
      last = 0;
      requestAnimationFrame(frame);
    }
  }
  document.addEventListener("visibilitychange", wake, { signal });
  const op = (el: HTMLElement, x: number, y = 0) => {
    el.style.opacity = String(x);
    el.style.visibility = x > 0.01 ? "visible" : "hidden";
    if (!RM) el.style.transform = y ? `translateY(${y}px)` : "";
  };

  function frame(now: number) {
    if (fin) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    if (last && inView) medir(now - last);
    lienzo();
    last = now;
    let busy = false;
    const ease = (a: number, b: number, r: number) => {
      const q = a + (b - a) * (1 - Math.exp(-dt * r));
      if (Math.abs(q - b) < 1e-4) return b;
      busy = true;
      return q;
    };
    const s0 = s;
    s = RM ? sT : ease(s, sT, 11);
    en = RM ? enT : ease(en, enT, 9);
    for (let i = 0; i < 3; i++) tint[i] = ease(tint[i], T[tone].luz[i], 6);
    px = ease(px, pxT, 4);
    py = ease(py, pyT, 4);
    if (swapT < 1) {
      swapT = Math.min(1, swapT + dt / (RM ? 0.01 : 0.75));
      busy = true;
    }
    // péndulo: se mueve con el scroll y al cambiar, y después descansa
    if (!RM) {
      vel += (-ang * 26 - vel * 1.7) * dt + clamp((s - s0) * 0.9, -0.05, 0.05) * (s < 1 ? 1 : 0);
      ang += vel * dt;
      if (Math.abs(ang) + Math.abs(vel) > 0.0006) busy = true;
      else ang = vel = 0;
    }
    // selección automática por tramo o manual por toque
    if (manual && Math.abs(sT - manS) > 0.22) {
      manual = false;
      sel = -1;
      sync();
    }
    if (!manual) {
      let a = -1;
      K.on.forEach((q, i) => {
        if (s > q && s < (K.on[i + 1] ?? K.end) - 0.04) a = i;
      });
      if (a !== sel) {
        sel = a;
        sync();
      }
    }
    const card = s > K.night && sel >= 0;
    $("#inm-card").classList.toggle("on", card);
    const heroIn = (1 - ss(0.02, 0.3, s)) * ss(0.45, 1, en);
    P.forEach((p, i) => {
      want[i] = s < 0.55 ? (i === cur && s < 0.42 ? 1 : 0) : s > K.on[i] && user[i] ? 1 : 0;
      const up = want[i] > lit[i];
      lit[i] = RM ? want[i] : ease(lit[i], want[i], up ? 7 : 12);
    });
    render(dt);
    if (moving) busy = true;
    op($("#inm-hero"), heroIn, (1 - heroIn) * (en < 1 ? 26 : -30));
    $("#inm-hero").style.pointerEvents = heroIn > 0.6 ? "" : "none";
    $("#inm-hero").inert = heroIn < 0.4;
    const c1 = ss(0.92, 1.05, s) * (1 - ss(1.28, 1.45, s)),
      c2 = ss(1.75, 1.95, s) * (1 - ss(2.35, 2.5, s)),
      c3 = ss(K.end - 0.1, K.end + 0.12, s) * (sel >= 0 ? 0 : 1);
    op($("#inm-cap1"), c1, (1 - c1) * 18);
    op($("#inm-cap2"), c2, (1 - c2) * 18);
    op($("#inm-cap3"), c3, (1 - c3) * 18);
    $("#inm-cap3").classList.toggle("on", c3 > 0.5);
    $("#inm-note").style.opacity = String(ss(0.8, 1, s));
    const sombra = Math.round(mix(34, 14, heroIn)) + "%";
    if (sombra !== sh) shade.style.setProperty("--sh", (sh = sombra));
    if (busy) requestAnimationFrame(frame);
    else run = false;
  }
  const shade = $("#inm-stage .shade");
  let sh = "";
  let cx = 0.5,
    cy = 0.5,
    cz = 1,
    camInit = false;
  function render(dt: number) {
    if (!set) return;
    const S = escena[set],
      A = S.a,
      port = set === "p",
      k = S.scale;
    const travel = RM ? (s > 0.5 ? 1 : 0) : ss(0.12, 0.98, s);
    // cámara
    const an = (i: number): Punto => [A["l" + (i + 1)][0], 1 - A["l" + (i + 1)][1]];
    const e = swapT < 1 ? 1 - Math.pow(1 - swapT, 3) : 1,
      hx = mix(an(prevP)[0], an(cur)[0], e),
      hy = mix(an(prevP)[1], an(cur)[1], e);
    let tz = 1,
      txx = 0.5,
      tyy = 0.5;
    if (sel >= 0 && s > K.night) {
      const a = an(sel);
      tz = port ? (sel === 1 ? 1.62 : 1.42) : 1.28;
      txx = a[0] + (port ? 0 : sel === 1 ? -0.08 : 0.1);
      tyy = a[1] + (port ? [0.13, 0.2, 0.205][sel] : 0.05);
    } else if (s > K.in) tz = 1 + 0.05 * ss(1, K.night, s) * (1 - ss(K.end - 0.1, K.end + 0.2, s));
    if (!camInit || RM) {
      cx = txx;
      cy = tyy;
      cz = tz;
      camInit = true;
    } else {
      const q = 1 - Math.exp(-dt * 3.4);
      cx = mix(cx, txx, q);
      cy = mix(cy, tyy, q);
      cz = mix(cz, tz, q);
      moving = Math.abs(cz - tz) + Math.abs(cx - txx) + Math.abs(cy - tyy) > 0.0008;
    }
    const z0 = port ? 2.1 : 1.9,
      t = ss(0.05, 1, s);
    const C = { x: mix(hx, cx, t), y: mix(hy + (port ? 0.02 : 0.0), cy, t), z: mix(z0, cz, t) },
      v = view(C);
    const blur = RM ? (s < 0.5 ? 1 : 0) : 1 - ss(0.1, 0.85, s);
    // tiempo: penumbra en la portada, luego día, atardecer y noche
    const d = ss(0.12, 0.75, s),
      du = ss(K.duskA, K.duskB, s),
      ni = ss(K.duskB, K.night, s);
    let cs = lerp3([0.1, 0.13, 0.22], [0.95, 1.12, 1.28], d),
      cd = lerp3([0.03, 0.02, 0.014], [1.75, 1.36, 0.88], d),
      cu: Color = [0, 0, 0];
    cs = lerp3(cs, [0.52, 0.27, 0.24], du);
    cd = mul(cd, 1 - du);
    cu = mul([1.45, 0.6, 0.19], du * (1 - ni));
    cs = lerp3(cs, [0.042, 0.072, 0.155], ni);
    const prende = ss(0.1, 0.75, en);
    const li = P.map((p, i) => mul(tint, prende * lit[i] * p.house * (s < 1 ? mix(i === cur ? 0.75 : 0, 1, d) : 1)));
    const U = {
      sky: tex[set + "-sky"],
      day: tex[set + "-day"],
      dusk: tex[set + "-dusk"],
      l1: tex[set + "-l1"],
      l2: tex[set + "-l2"],
      l3: tex[set + "-l3"],
      dz: tex[set + "-z"],
      k: [k.sky, k.day, k.dusk, k.l1, k.l2, k.l3],
      cs,
      cd,
      cu,
      t1: li[0],
      t2: li[1],
      t3: li[2],
      uv: [v.x, v.y, v.w, v.h],
      par: [(px * -0.012) / cz, (py * -0.008) / cz],
    };
    gl.disable(gl.BLEND);
    const full: Rect = [W / 2, H / 2, W, H];
    if (blur > 0.004) {
      // El desenfoque siempre sale de una copia chica; al final se funde con la escena nítida.
      const nw = Math.round(cv.width * 0.42),
        nh = Math.round(cv.height * 0.42),
        al = ss(0, 0.3, blur);
      if (fw !== nw || fh !== nh) {
        if (ftx) gl.deleteTexture(ftx);
        if (ftx2) gl.deleteTexture(ftx2);
        fw = nw;
        fh = nh;
        const lienzoChico = (filtro: number) => {
          const t = gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D, t);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, nw, nh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtro);
          return t;
        };
        ftx = lienzoChico(gl.LINEAR_MIPMAP_LINEAR);
        ftx2 = lienzoChico(gl.LINEAR);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, ftx, 0);
      gl.viewport(0, 0, fw, fh);
      use("scene", U, full);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, ftx);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, ftx2, 0);
      use("blur", { a: ftx, b: blur * 0.02 + 0.0001, asp: [Math.max(1, H / W), Math.max(1, W / H)], vg: 0.7 * blur }, full);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, cv.width, cv.height);
      if (al < 1) {
        use("scene", U, full);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      }
      use("copia", { a: ftx2, al }, full);
    } else {
      gl.viewport(0, 0, cv.width, cv.height);
      use("scene", U, full);
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    // lámpara protagonista: tamaño y lugar de portada -> su lugar exacto en la casa
    const cut = (i: number, off: number, al: number): Corte => {
      const p = P[i],
        a = toScr(v, A["l" + (i + 1)]),
        b = toScr(v, A["l" + (i + 1) + "u"]),
        m = (a[1] - b[1]) * 10 * p.S;
      const asp = 1100 / 900,
        hh = p.vis * asp * m,
        hc = a[1] - p.cz * m;
      const w0 = Math.min(W * (port ? p.size[0] : 9), H * (port ? 0.62 : 0.7) * (port ? p.size[1] / 0.62 : 1)) * mix(1.16, 1, ss(0, 1, en)),
        h0 = w0 * asp,
        x0 = W * 0.5 + off * W,
        y0 = H * (port ? 0.415 : 0.47) + (i === 1 ? -H * 0.02 : 0);
      const w = mix(w0, p.vis * m, travel),
        h = mix(h0, hh, travel),
        x = mix(x0, a[0], travel),
        y = mix(y0, hc, travel);
      const top = y - h / 2,
        extra = i < 2 ? Math.max(0, top) + 40 : 0;
      return {
        i,
        x,
        y,
        w,
        h,
        al,
        lx: x,
        ly: y + h * (p.cz / (p.vis * asp)),
        rot: [ang * (1 - travel), x, Math.min(0, top) - H * 0.25],
        extra,
      };
    };
    const landed = ss(0.93, 1, s),
      show = s < 1 ? 1 - landed : 0;
    const L: Corte[] = [];
    if (show > 0) {
      if (swapT < 1 && prevP !== cur) L.push(cut(prevP, -dir * e * 1.05, show));
      L.push(cut(cur, swapT < 1 ? dir * (1 - e) * 1.05 : 0, show));
    }
    const M = L[L.length - 1];
    const wa = (1 - ss(0.18, 0.62, s)) * ss(0.15, 1, swapT) * ss(0.3, 0.95, en);
    if (M && wa > 0) {
      const wy = H * wordY() - H * 0.5 * ss(0, 0.7, s),
        r: Rect = [W / 2, wy, word.w, word.h];
      use(
        "word",
        {
          a: tex.word,
          lp: [M.lx, M.ly],
          ra: W * (port ? 0.62 : 0.36),
          al: wa,
          amb: lerp3([0.17, 0.2, 0.28], [0.8, 0.8, 0.8], d),
          tn: mul(tint, prende * lit[cur] * 1.5),
        },
        r,
      );
    }
    for (const c of L) {
      const p = P[c.i],
        q = escena[`c${c.i + 1}` as "c1" | "c2" | "c3"],
        K1 = tex[`c${c.i + 1}-key`],
        K2 = tex[`c${c.i + 1}-own`];
      if (!K1 || !K2) continue;
      const on = prende * lit[c.i];
      gl.blendFunc(gl.ONE, gl.ONE);
      const gs = c.w * (c.i === 1 ? 2.6 : 1.9);
      use("glow", { co: mul(tint, on * c.al * 0.3) }, [c.lx, c.ly, gs, gs], c.rot);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const cc = {
        a: K1,
        b: K2,
        ka: q.key,
        kb: q.own,
        al: c.al,
        ck: lerp3([0.62, 0.7, 0.86], [2.3, 2.0, 1.6], d),
        co: mul(tint, on * p.own),
      };
      use("cut", cc, [c.x, c.y, c.w, c.h], c.rot);
      if (c.extra > 0) cord(cc, c);
      gl.blendFunc(gl.ONE, gl.ONE);
      use("glow", { co: mul(tint, on * c.al * 0.2) }, [c.lx, c.ly, c.w * 0.8, c.w * 0.8], c.rot);
    }
    // halos dentro de la casa
    gl.blendFunc(gl.ONE, gl.ONE);
    if (s > 1)
      P.forEach((p, i) => {
        if (lit[i] > 0.01) {
          const a = toScr(v, A["l" + (i + 1)]),
            g = (port ? W * 0.62 : W * 0.26) * cz * (i === 1 ? 0.7 : 1);
          use("glow", { co: mul(tint, lit[i] * 0.24) }, [a[0], a[1], g, g]);
        }
      });
    spots.forEach((b, i) => {
      const on = s > K.on[i] + 0.05 && s > K.night && i !== sel,
        a = toScr(v, A["l" + (i + 1)]);
      b.style.transform = `translate(${clamp(a[0], 30, W - 30)}px,${a[1]}px)`;
      b.classList.toggle("on", on);
      b.tabIndex = on ? 0 : -1;
    });
  }
  let moving = false;
  // el cable sigue hasta el borde de arriba: se estira la primera fila del recorte
  const cord = (cc: Valores, c: Corte) => use("cutup", cc, [c.x, c.y - c.h / 2 - c.extra / 2 + 0.5, c.w, c.extra + 1], c.rot);

  function fail(e: unknown) {
    if (fin) return;
    console.warn("Sin WebGL:", e);
    raiz.classList.add("nogl");
  }
  async function start() {
    if (!gl) return fail("no disponible");
    try {
      await build();
      if (fin) return;
      tex.black = mk(new ImageData(1, 1));
      await Promise.race([document.fonts.load(`800 100px ${letra}`).catch(() => []), new Promise((r) => setTimeout(r, 1500))]);
      if (fin) return;
      sync();
      size();
      s = sT;
      observador.observe(stage);
    } catch (e) {
      fail(e);
    }
  }
  void start();

  return () => {
    fin = true;
    control.abort();
    observador.disconnect();
    for (const id of ["#inm-next", "#inm-prev", "#inm-sw", "#inm-go"]) $(id).onclick = null;
    stage.classList.remove("swap");
    raiz.classList.remove("ready", "nogl");
    if (!gl) return;
    gl.useProgram(null);
    liberarCapas(gl, tex);
    gl.deleteBuffer(vertices);
    gl.deleteFramebuffer(fbo);
    gl.deleteTexture(ftx);
    gl.deleteTexture(ftx2);
  };
}
