/**
 * "Modo dueño" en la web pública. La cookie ef_dueno es solo una pista que deja
 * el panel al ingresar (src/lib/electroflow/server.ts): no da acceso a nada.
 * Con ella el navegador consulta /panel/resumen, que sí verifica la sesión.
 * Mientras la pista exista, la web no registra solicitudes ni eventos de analítica
 * del propio dueño (para no ensuciar los números con pruebas).
 */
export const COOKIE_DUENO = "ef_dueno";

export function esDueno(): boolean {
  return typeof document !== "undefined" && document.cookie.split("; ").includes(`${COOKIE_DUENO}=1`);
}

export function olvidarDueno() {
  document.cookie = `${COOKIE_DUENO}=; Max-Age=0; path=/; SameSite=Lax`;
}
