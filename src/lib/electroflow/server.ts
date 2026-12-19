import "server-only";
import { categories, products } from "@/data/catalog";
import { business } from "@/data/business";
import { cookies, headers } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { randomBytes } from "node:crypto";
import { mensajeCotizacion, type Cliente, type Cotizacion, aCentavos, configEfectiva, consultarPedido, type Config, type PedidoPublico, type Producto, type Repositorio } from "./domain";
import { repositorioEnMemoria } from "./store/memory";
import { datosDemo } from "./store/demo";
import { llamadaAppsScript, repositorioSheets } from "./store/sheets";
import { COOKIE_DUENO, COOKIE_SESION, DURACION_SESION_S, firmarSesion, secretoValido, verificarSesion, type Sesion } from "./auth/session";
import { verificarClave } from "./auth/password";
import { crearLimitador } from "./auth/limiter";

/**
 * Configuración y acceso del panel (solo servidor).
 *
 * Modos:
 * - "sheets": LEADS_WEBHOOK_URL y LEADS_WEBHOOK_SECRET definidos. Datos reales en la hoja del negocio.
 *   Exige PANEL_PASSWORD_HASH y PANEL_SESSION_SECRET.
 * - "demo": sin hoja, en desarrollo o con ELECTROFLOW_DEMO=1. Datos ficticios en memoria que
 *   se pierden al reiniciar. Sin PANEL_PASSWORD_HASH, la contraseña es "wasi-demo".
 * - "sin-configurar": producción sin hoja ni modo demo. El panel no deja entrar.
 */
export type Modo = "sheets" | "demo" | "sin-configurar";

export const CLAVE_DEMO = "wasi-demo";

export function modo(): Modo {
  if (process.env.LEADS_WEBHOOK_URL && process.env.LEADS_WEBHOOK_SECRET) return "sheets";
  if (process.env.ELECTROFLOW_DEMO === "1" || process.env.NODE_ENV !== "production") return "demo";
  return "sin-configurar";
}

/** Qué falta para que el panel funcione (vacío si está listo). */
export function faltantes(): string[] {
  const m = modo();
  if (m === "sin-configurar") return ["LEADS_WEBHOOK_URL y LEADS_WEBHOOK_SECRET (hoja del negocio), o ELECTROFLOW_DEMO=1"];
  if (m === "demo") return [];
  const f: string[] = [];
  if (!process.env.PANEL_PASSWORD_HASH) f.push("PANEL_PASSWORD_HASH");
  if (!secretoValido(process.env.PANEL_SESSION_SECRET)) f.push("PANEL_SESSION_SECRET (32 caracteres o más)");
  return f;
}

// El estado del proceso se guarda en globalThis para sobrevivir a recargas en desarrollo.
const g = globalThis as typeof globalThis & {
  __ef?: { repo?: Repositorio; secreto?: string; limitador?: ReturnType<typeof crearLimitador>; limitadorPedido?: ReturnType<typeof crearLimitador> };
};
const estado = (g.__ef ??= {});

export function repositorio(): Repositorio {
  if (estado.repo) return estado.repo;
  const m = modo();
  if (m === "sheets") estado.repo = repositorioSheets(llamadaAppsScript(process.env.LEADS_WEBHOOK_URL!, process.env.LEADS_WEBHOOK_SECRET!));
  else if (m === "demo") estado.repo = repositorioEnMemoria({ ...datosDemo(), productos: productosDemo() });
  else throw new Error("ElectroFlow no está configurado.");
  return estado.repo;
}

function productosDemo(): Producto[] {
  return products.map((p) => {
    const precioCentavos = aCentavos(p.price);
    return {
      id: p.slug,
      slug: p.slug,
      nombre: p.slug === "focos-led-sylvania" ? p.name + " (ejemplo)" : p.name,
      unidad: "u",
      ...(p.slug === "focos-led-sylvania" ? { precioCentavos: 125 } : {}),
      categoria: p.category,
      marca: p.brand ?? "",
      descripcion: p.description,
      specs: p.specs.map(({ label, value }) => ({ clave: label, valor: value })),
      ...(precioCentavos === null ? {} : { precioCentavos }),
      foto: p.image ? new URL(p.image, business.siteUrl).href : "",
      visible: true,
      destacado: p.featured ?? false,
      porConfirmar: categories.some((c) => c.slug === p.category && !c.verified)
        || p.specs.some((spec) => spec.value === "Por confirmar"),
    };
  });
}

function secreto(): string | null {
  const s = process.env.PANEL_SESSION_SECRET;
  if (secretoValido(s)) return s;
  // En demo sin secreto: uno al azar por proceso (las sesiones se cierran al reiniciar).
  if (modo() === "demo") return (estado.secreto ??= randomBytes(32).toString("hex"));
  return null;
}

const limitador = () => (estado.limitador ??= crearLimitador());

async function ipCliente() {
  const h = await headers();
  return (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "local";
}

export async function leerSesion(): Promise<Sesion | null> {
  const s = secreto();
  if (!s) return null;
  return verificarSesion((await cookies()).get(COOKIE_SESION)?.value, s);
}

/**
 * Capa de acceso: toda página y acción del panel la llama antes de tocar datos.
 * proxy.ts solo hace un control rápido; la verificación real es esta.
 */
export async function exigirSesion(): Promise<Sesion> {
  // Todo lo que sigue (sesión, fecha actual, datos) es propio de cada pedido: nunca se prerenderiza.
  await connection();
  const s = await leerSesion();
  if (!s) redirect("/panel/ingresar");
  return s;
}

export type ResultadoIngreso = { ok: true } | { ok: false; error: string };

export async function ingresar(clave: string): Promise<ResultadoIngreso> {
  if (faltantes().length) return { ok: false, error: "El panel todavía no está configurado en el servidor." };
  const ip = await ipCliente();
  const espera = limitador().bloqueado(ip);
  if (espera) return { ok: false, error: `Demasiados intentos. Vuelve a intentar en ${espera} min.` };
  const hash = process.env.PANEL_PASSWORD_HASH;
  const ok = hash ? await verificarClave(clave, hash) : modo() === "demo" && clave === CLAVE_DEMO;
  if (!ok) {
    const quedan = limitador().fallo(ip);
    return { ok: false, error: quedan > 0 ? `Contraseña incorrecta. Te quedan ${quedan} intentos.` : "Demasiados intentos. Vuelve a intentar en 15 min." };
  }
  limitador().exito(ip);
  (await cookies()).set(COOKIE_SESION, await firmarSesion("dueño", secreto()!), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/panel",
    maxAge: DURACION_SESION_S,
  });
  // Pista para la web pública: no da acceso a nada (la sesión real sigue en ef_sesion,
  // solo en /panel). Solo le dice al navegador que consulte /panel/resumen.
  (await cookies()).set(COOKIE_DUENO, "1", {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DURACION_SESION_S,
  });
  return { ok: true };
}

export async function salir() {
  const c = await cookies();
  c.delete({ name: COOKIE_SESION, path: "/panel" });
  c.delete({ name: COOKIE_DUENO, path: "/" });
}

/** Aviso por correo de una solicitud web (lo envía el Apps Script si tiene NOTIFY_EMAIL). */
export async function avisarSolicitudWeb(aviso: Record<string, string>) {
  if (modo() !== "sheets") return;
  await llamadaAppsScript(process.env.LEADS_WEBHOOK_URL!, process.env.LEADS_WEBHOOK_SECRET!)({ action: "notify", ...aviso });
}

/** Configuración vigente (pestaña Config de la hoja + valores por defecto). */
export async function config(): Promise<Config> {
  return configEfectiva(await repositorio().leerConfig());
}

export type RespuestaPedido = { ok: true; pedido: PedidoPublico } | { ok: false; motivo: "no-encontrado" | "espera" | "sin-servicio"; minutos?: number };

/**
 * "Sigue tu pedido" (página pública). Con 5 consultas sin coincidencia en 15 min,
 * esa IP espera: así no se pueden probar códigos al azar.
 */
export async function consultarPedidoPublico(codigo: unknown, digitos: unknown): Promise<RespuestaPedido> {
  if (modo() === "sin-configurar") return { ok: false, motivo: "sin-servicio" };
  const lim = (estado.limitadorPedido ??= crearLimitador());
  const ip = await ipCliente();
  const espera = lim.bloqueado(ip);
  if (espera) return { ok: false, motivo: "espera", minutos: espera };
  const pedido = await consultarPedido(repositorio(), codigo, digitos);
  if (!pedido) {
    lim.fallo(ip);
    return { ok: false, motivo: "no-encontrado" };
  }
  return { ok: true, pedido };
}

export async function enlaceCotizacion(c: Cotizacion, cliente: Cliente) {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const protocolo = h.get("x-forwarded-proto") === "http" ? "http" : "https";
  const url = host ? `${protocolo}://${host}/pedido?c=${encodeURIComponent(c.solicitudCodigo)}` : undefined;
  return `https://wa.me/${cliente.telefono}?text=${encodeURIComponent(mensajeCotizacion(c, cliente, business.name, url))}`;
}
