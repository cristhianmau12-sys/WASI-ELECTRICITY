import type { Estado, Vista } from "./motorPortada";
import { calidad, densidad, montarEscena } from "./util";

export function iniciarPortada(raiz: HTMLElement, alFallar: () => void) {
  const control = new AbortController();
  const { signal } = control;
  const buscar = (id: string) => raiz.querySelector<HTMLElement>(id)!;
  const pista = buscar("#inm-portada"), stage = buscar("#inm-pstage"), lienzo = buscar("#inm-pgl");
  const btn = buscar("#inm-rayo"), ui = buscar("#inm-pui"), sombra = buscar("#inm-pshade");
  const vista: Vista = {
    ancho: 0, alto: 0, densidad: 1, progreso: 0, px: 0, py: 0, encendido: true,
    visible: !document.hidden, reducido: matchMedia("(prefers-reduced-motion:reduce)").matches,
  };
  let enviar: () => void = () => {};
  let limpiar: () => void = () => {};

  function actualizar(e: Estado) {
    if (!raiz.classList.contains("pready")) raiz.classList.add("pready");
    ui.style.opacity = sombra.style.opacity = String(e.opacidad);
    ui.style.visibility = e.opacidad > 0.01 ? "visible" : "hidden";
    ui.inert = e.opacidad < 0.4;
    btn.style.visibility = e.rayo ? "visible" : "hidden";
    btn.style.transform = e.posicion;
    stage.style.visibility = e.visible ? "visible" : "hidden";
    raiz.classList.toggle("dentro", e.dentro);
    calidad.escala = Math.min(calidad.escala, e.escala);
  }
  function medir() {
    const { width, height } = stage.getBoundingClientRect();
    if (!width || !height) return;
    vista.ancho = width;
    vista.alto = height;
    vista.densidad = densidad(width);
    progreso(true);
  }
  function progreso(redimension = false) {
    if (!vista.alto) return;
    // La portada termina a las 2,5 pantallas. No enviar cada scroll de las secciones siguientes.
    const siguiente = Math.max(0, Math.min(2.5, -pista.getBoundingClientRect().top / vista.alto));
    if (!redimension && siguiente === vista.progreso) return;
    vista.progreso = siguiente;
    enviar();
  }
  medir();
  const observador = new ResizeObserver(medir);
  observador.observe(stage);
  window.addEventListener("scroll", () => progreso(), { passive: true, signal });
  document.addEventListener("visibilitychange", () => {
    vista.visible = !document.hidden;
    enviar();
  }, { signal });
  if (!vista.reducido && matchMedia("(hover:hover)").matches) {
    stage.addEventListener("pointermove", (e) => {
      vista.px = e.clientX / vista.ancho - 0.5;
      vista.py = e.clientY / vista.alto - 0.5;
      enviar();
    }, { signal });
  }
  btn.addEventListener("click", () => {
    vista.encendido = !vista.encendido;
    btn.setAttribute("aria-pressed", String(vista.encendido));
    enviar();
  }, { signal });

  // Cada montaje necesita un canvas nuevo. Un canvas transferido no admite otro contexto.
  function nuevo() {
    const canvas = document.createElement("canvas");
    canvas.style.display = "block";
    canvas.style.width = canvas.style.height = "100%";
    lienzo.replaceChildren(canvas);
    return canvas;
  }
  let respaldo = false;
  async function local() {
    if (respaldo || signal.aborted) return;
    respaldo = true;
    limpiar();
    enviar = () => {};
    raiz.classList.remove("pready");
    const { motor } = await import("./motorPortada");
    if (signal.aborted) return;
    const canvas = nuevo();
    limpiar = montarEscena(canvas, () => {
      const escena = motor(canvas, { ...vista }, actualizar, () => {
        raiz.classList.add("pnogl");
        alFallar();
      });
      enviar = () => escena.recibir({ ...vista });
      return () => {
        escena.cerrar();
        raiz.classList.remove("pready");
      };
    });
  }
  if (typeof Worker !== "undefined" && "transferControlToOffscreen" in HTMLCanvasElement.prototype &&
      process.env.NEXT_PUBLIC_REL_ASSETS !== "1") {
    try {
      const worker = new Worker(new URL("./portada.worker.ts", import.meta.url));
      limpiar = () => worker.terminate();
      worker.onmessage = ({ data }: MessageEvent<Estado | null>) => {
        if (respaldo || signal.aborted) return;
        if (data) actualizar(data);
        else void local();
      };
      worker.onerror = () => void local();
      const canvas = nuevo().transferControlToOffscreen();
      worker.postMessage({ canvas, vista }, [canvas]);
      enviar = () => worker.postMessage({ vista });
    } catch {
      void local();
    }
  } else void local();

  return () => {
    control.abort();
    observador.disconnect();
    limpiar();
    lienzo.replaceChildren();
    raiz.classList.remove("pready", "pnogl");
  };
}
