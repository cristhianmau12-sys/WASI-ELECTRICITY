import { NextResponse, type NextRequest } from "next/server";
import { consultarPedidoPublico } from "@/lib/electroflow/server";

/**
 * Consulta pública de "Sigue tu pedido": código WASI + últimos 4 dígitos del teléfono.
 * Responde solo el avance (sin nombres, teléfonos ni precios). Ver domain.ts, consultarPedido.
 */
export async function POST(req: NextRequest) {
  const sinCache = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
  const tipo = req.headers.get("content-type") ?? "";
  const largo = Number(req.headers.get("content-length") ?? 0);
  if (!tipo.includes("application/json") || largo > 500) return NextResponse.json({ ok: false, motivo: "no-encontrado" }, { status: 400, headers: sinCache });
  let cuerpo: { codigo?: unknown; digitos?: unknown };
  try {
    cuerpo = await req.json();
  } catch {
    return NextResponse.json({ ok: false, motivo: "no-encontrado" }, { status: 400, headers: sinCache });
  }
  try {
    const r = await consultarPedidoPublico(cuerpo.codigo, cuerpo.digitos);
    const status = r.ok ? 200 : r.motivo === "espera" ? 429 : r.motivo === "sin-servicio" ? 503 : 404;
    return NextResponse.json(r, { status, headers: sinCache });
  } catch (e) {
    console.error("[pedido]", e instanceof Error ? e.message : e);
    return NextResponse.json({ ok: false, motivo: "sin-servicio" }, { status: 502, headers: sinCache });
  }
}
