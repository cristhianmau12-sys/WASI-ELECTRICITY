import { motor, type Vista } from "./motorPortada";

let escena: ReturnType<typeof motor> | undefined;
self.onmessage = ({ data }: MessageEvent<{ canvas?: OffscreenCanvas; vista: Vista }>) => {
  const { canvas, vista } = data;
  if (!canvas) return escena?.recibir(vista);
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    self.postMessage(null);
  });
  escena = motor(canvas, vista, (estado) => self.postMessage(estado), () => self.postMessage(null));
};
