import { NextResponse } from "next/server";
import { resumenHoy } from "@/lib/electroflow/domain";
import { leerSesion, repositorio } from "@/lib/electroflow/server";

/**
 * Resumen mínimo para la barra del dueño en la web pública.
 * Sin sesión válida: 401 (la barra borra su pista y desaparece).
 * Solo devuelve números y códigos, nunca nombres ni teléfonos.
 */
export async function GET() {
  const sinCache = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" };
  if (!(await leerSesion())) return NextResponse.json({ ok: false }, { status: 401, headers: sinCache });
  try {
    const repo = repositorio();
    const [solicitudes, clientes] = await Promise.all([repo.listarSolicitudes(), repo.listarClientes()]);
    const r = resumenHoy(solicitudes, clientes, new Date());
    return NextResponse.json(
      { ok: true, nuevas: r.nuevas.length, abiertas: r.abiertas, visitas: r.visitas.length },
      { headers: sinCache },
    );
  } catch {
    return NextResponse.json({ ok: true, nuevas: null, abiertas: null, visitas: null }, { headers: sinCache });
  }
}
