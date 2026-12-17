import { EXPORTABLES, aCsv, diaLocal, filasExportacion, type Exportable } from "@/lib/electroflow/domain";
import { leerSesion, repositorio } from "@/lib/electroflow/server";

/**
 * Descarga CSV de una pestaña completa (clientes, solicitudes, cotizaciones, ítems,
 * seguimientos o trabajos). Solo con sesión del dueño: proxy.ts ya protege /panel y
 * aquí se vuelve a comprobar. Nunca se guarda en caché.
 */
export async function GET(_req: Request, ctx: RouteContext<"/panel/exportar/[entidad]">) {
  const sinCache = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
  if (!(await leerSesion())) return new Response("Sin sesión", { status: 401, headers: sinCache });
  const { entidad } = await ctx.params;
  if (!(EXPORTABLES as readonly string[]).includes(entidad)) return new Response("No existe", { status: 404, headers: sinCache });
  const repo = repositorio();
  const [clientes, solicitudes, cotizaciones, seguimientos, trabajos] = await Promise.all([
    repo.listarClientes(),
    repo.listarSolicitudes(),
    repo.listarCotizaciones(),
    repo.listarSeguimientos(),
    repo.listarTrabajos(),
  ]);
  const csv = aCsv(filasExportacion(entidad as Exportable, { clientes, solicitudes, cotizaciones, seguimientos, trabajos }));
  return new Response(csv, {
    headers: {
      ...sinCache,
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="wasi-${entidad}-${diaLocal(new Date())}.csv"`,
    },
  });
}
