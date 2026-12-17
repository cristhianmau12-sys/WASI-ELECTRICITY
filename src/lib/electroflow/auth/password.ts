/**
 * Contraseña del panel: solo se guarda su hash scrypt en PANEL_PASSWORD_HASH,
 * nunca la contraseña. Formato: scrypt:N:r:p:sal(base64):hash(base64). Se usa ":" y no "$"
 * porque el cargador de .env de Next interpreta "$" como variable.
 * Generar con: npm run panel:clave
 */
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const N = 16384;
const R = 8;
const P = 1;
const LARGO = 32;
export const MINIMO_CLAVE = 10;

function derivar(clave: string, sal: Buffer, n: number, r: number, p: number): Promise<Buffer> {
  return new Promise((ok, mal) =>
    scrypt(clave.normalize("NFKC"), sal, LARGO, { N: n, r, p, maxmem: 64 * 1024 * 1024 }, (e, k) => (e ? mal(e) : ok(k))),
  );
}

export async function crearHash(clave: string): Promise<string> {
  if (clave.length < MINIMO_CLAVE) throw new Error(`La contraseña debe tener al menos ${MINIMO_CLAVE} caracteres.`);
  const sal = randomBytes(16);
  const k = await derivar(clave, sal, N, R, P);
  return ["scrypt", N, R, P, sal.toString("base64"), k.toString("base64")].join(":");
}

/** Compara en tiempo constante. Un hash mal formado nunca deja entrar. */
export async function verificarClave(clave: string, guardado: string | undefined): Promise<boolean> {
  if (typeof clave !== "string" || !clave || clave.length > 200 || !guardado) return false;
  const partes = guardado.trim().split(":");
  if (partes.length !== 6 || partes[0] !== "scrypt") return false;
  const [n, r, p] = partes.slice(1, 4).map(Number);
  if (![n, r, p].every((x) => Number.isInteger(x) && x > 0) || n > 2 ** 20) return false;
  const sal = Buffer.from(partes[4], "base64");
  const esperado = Buffer.from(partes[5], "base64");
  if (!sal.length || esperado.length !== LARGO) return false;
  const k = await derivar(clave, sal, n, r, p);
  return timingSafeEqual(k, esperado);
}
