/**
 * Límite de intentos de ingreso por IP: 5 fallos en 15 minutos bloquean 15 minutos.
 * En memoria del proceso: suficiente para un solo usuario y un servidor; en
 * alojamientos sin servidor fijo es una protección parcial (se suma al hash scrypt,
 * que ya hace lento cada intento).
 */
export const MAX_FALLOS = 5;
export const VENTANA_MS = 15 * 60 * 1000;

export function crearLimitador(ahora: () => number = Date.now) {
  const fallos = new Map<string, number[]>();
  const recientes = (ip: string) => (fallos.get(ip) ?? []).filter((t) => ahora() - t < VENTANA_MS);
  return {
    /** Minutos que faltan para poder intentar, o 0 si puede intentar ya. */
    bloqueado(ip: string): number {
      const r = recientes(ip);
      if (r.length < MAX_FALLOS) return 0;
      return Math.max(1, Math.ceil((r[0] + VENTANA_MS - ahora()) / 60000));
    },
    fallo(ip: string): number {
      const r = recientes(ip);
      r.push(ahora());
      fallos.set(ip, r);
      if (fallos.size > 2000) fallos.clear();
      return MAX_FALLOS - r.length;
    },
    exito(ip: string) {
      fallos.delete(ip);
    },
  };
}
