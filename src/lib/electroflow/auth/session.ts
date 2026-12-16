/**
 * Sesión del panel en una cookie firmada con HMAC-SHA256 (Web Crypto).
 *
 * El contenido no es secreto (usuario y vencimiento), pero no se puede falsificar
 * ni alargar sin PANEL_SESSION_SECRET. Funciona igual en proxy.ts, en el servidor
 * y en las pruebas de Node. Sin dependencias externas.
 */

export const COOKIE_SESION = "ef_sesion";
/** Pista visible para la web pública ("modo dueño"). No es la sesión ni da acceso. */
export const COOKIE_DUENO = "ef_dueno";
export const DURACION_SESION_S = 7 * 24 * 60 * 60; // 7 días

export type Sesion = { u: string; iat: number; exp: number };

const enc = new TextEncoder();

function b64url(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function desdeB64url(s: string): Uint8Array<ArrayBuffer> {
  const b = atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4));
  return Uint8Array.from(b, (c) => c.charCodeAt(0));
}

async function clave(secreto: string) {
  return crypto.subtle.importKey("raw", enc.encode(secreto), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

/** El secreto debe ser largo y aleatorio; uno corto o vacío desactiva el panel. */
export const secretoValido = (s: string | undefined): s is string => typeof s === "string" && s.length >= 32;

export async function firmarSesion(usuario: string, secreto: string, ahora = Date.now()): Promise<string> {
  const iat = Math.floor(ahora / 1000);
  const datos = b64url(enc.encode(JSON.stringify({ u: usuario, iat, exp: iat + DURACION_SESION_S } satisfies Sesion)));
  const firma = new Uint8Array(await crypto.subtle.sign("HMAC", await clave(secreto), enc.encode(datos)));
  return `${datos}.${b64url(firma)}`;
}

/** Devuelve la sesión si la firma es válida y no venció; si no, null. */
export async function verificarSesion(token: string | undefined, secreto: string, ahora = Date.now()): Promise<Sesion | null> {
  if (!token || token.length > 512) return null;
  const [datos, firma, sobra] = token.split(".");
  if (!datos || !firma || sobra !== undefined) return null;
  try {
    // verify() compara en tiempo constante.
    const ok = await crypto.subtle.verify("HMAC", await clave(secreto), desdeB64url(firma), enc.encode(datos));
    if (!ok) return null;
    const s = JSON.parse(new TextDecoder().decode(desdeB64url(datos))) as Sesion;
    if (typeof s.u !== "string" || typeof s.exp !== "number" || s.exp * 1000 <= ahora) return null;
    return s;
  } catch {
    return null;
  }
}
