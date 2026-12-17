/**
 * "Modo dueño" en la web pública. La cookie ef_dueno es solo una pista que deja
 * el panel al ingresar (src/lib/electroflow/server.ts): no da acceso a nada.
 * Con ella el navegador consulta /panel/resumen, que sí verifica la sesión.
 * Mientras la pista exista, la web no registra solicitudes ni eventos de analítica
 * del propio dueño (para no ensuciar los números con pruebas).
 */
export const COOKIE_DUENO = "ef_dueno";

// try/catch: en un iframe aislado (visor de vistas previas) leer o escribir cookies lanza error.
export function esDueno(): boolean {
  try {
    return typeof document !== "undefined" && document.cookie.split("; ").includes(`${COOKIE_DUENO}=1`);
  } catch {
    return false;
  }
}

export function olvidarDueno() {
  try {
    document.cookie = `${COOKIE_DUENO}=; Max-Age=0; path=/; SameSite=Lax`;
  } catch {}
}
