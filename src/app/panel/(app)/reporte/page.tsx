import { Suspense } from "react";
import { BotonImprimir } from "@/components/panel/BotonImprimir";
import { Logo } from "@/components/ui/Logo";
import { Boton, Cargando, Encabezado, Tarjeta, Vacio, campoBase } from "@/components/panel/ui";
import { categories, products } from "@/data/catalog";
import { fDinero, mesReporte, reporteMensual, type Fila } from "@/lib/electroflow/domain";
import { exigirSesion, modo, repositorio } from "@/lib/electroflow/server";
import "./reporte.css";

export const metadata = { title: "Reporte mensual" };

type Props = Pick<PageProps<"/panel/reporte">, "searchParams">;

export default function ReportePage({ searchParams }: Props) {
  return (
    <Suspense fallback={<Cargando />}>
      <Reporte searchParams={searchParams} />
    </Suspense>
  );
}

async function Reporte({ searchParams }: Props) {
  await exigirSesion();
  const ahora = new Date();
  const mes = mesReporte((await searchParams).mes, ahora);
  const periodo = new Date(mes + "-01T12:00:00Z").toLocaleDateString("es-EC", {
    month: "long", year: "numeric", timeZone: "America/Guayaquil",
  });
  const repo = repositorio();
  const [solicitudes, cotizaciones, seguimientos, internos] = await Promise.all([
    repo.listarSolicitudes(), repo.listarCotizaciones(), repo.listarSeguimientos(), repo.listarProductos(),
  ]);
  const catalogo = new Map(products.map(p => [p.name.toLowerCase(), {name: p.name, category: String(p.category)}]));
  for (const p of internos) {
    const clave = p.nombre.toLowerCase();
    if (!catalogo.has(clave) && !p.porConfirmar) catalogo.set(clave, {name: p.nombre, category: p.categoria});
  }
  const r = reporteMensual({ solicitudes, cotizaciones, seguimientos }, { productos: [...catalogo.values()], categorias: categories }, mes, ahora);
  const cifras = [
    ["Solicitudes nuevas", r.solicitudes],
    ["Monto cotizado", fDinero(r.cotizado)],
    ["Monto ganado", fDinero(r.ganado)],
    ["Tasa de cierre", r.tasa === null ? "Sin cierres" : r.tasa + " %"],
  ];

  return (
    <article className="reporte">
      <div className="ef-membrete hidden print:block"><Logo /></div>
      <Encabezado titulo="Reporte mensual" bajada={`WASI Electricidad · ${periodo}${modo() === "demo" ? " · Demostración" : ""}`} />
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3 print:hidden">
        <form key={mes} className="flex flex-wrap items-end gap-2">
          <label className="grid gap-1 text-sm font-semibold">
            Mes del reporte
            <input className={campoBase} type="month" name="mes" required defaultValue={mes} />
          </label>
          <Boton>Ver mes</Boton>
        </form>
        <BotonImprimir />
      </div>
      {!r.hayDatos ? (
        <Tarjeta><Vacio>Sin actividad registrada para {periodo}.</Vacio></Tarjeta>
      ) : (
        <>
          <dl className="ef-datos mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4 print:grid-cols-4">
            {cifras.map(([nombre, valor]) => (
              <div key={nombre} className="rounded-xl border border-line bg-white p-3 shadow-rest">
                <dt className="text-sm text-ink/70">{nombre}</dt>
                <dd className="mt-1 break-words font-wide text-xl font-bold tabular-nums text-casa">{valor}</dd>
              </div>
            ))}
          </dl>
          <div className="grid gap-4 md:grid-cols-2 print:grid-cols-2">
            <Desglose titulo="Solicitudes por origen" filas={r.origenes} />
            <Desglose titulo="Cotizaciones" filas={[
              { etiqueta: "Enviadas", n: r.enviadas },
              { etiqueta: "Aceptadas", n: r.aceptadas },
              { etiqueta: "Rechazadas", n: r.perdidas },
            ]} />
            <Desglose titulo="Productos más consultados" filas={r.productos} />
            <Desglose titulo="Categorías más consultadas" filas={r.categorias} />
          </div>
          <div className="mt-4 space-y-2 text-sm text-ink/75">
            <p><strong>Seguimientos vencidos del mes: {r.vencidos}.</strong> Siguen abiertos y su fecha programada ya pasó.</p>
            <p>La tasa de cierre divide las aceptadas por el total de aceptadas y rechazadas. Los envíos cuentan por fecha de envío y los cierres por fecha de respuesta.</p>
            <p>Se muestran hasta cinco coincidencias por lista. Cada solicitud cuenta una vez por nombre de catálogo identificado y por categoría, independientemente de la cantidad pedida.</p>
          </div>
        </>
      )}
    </article>
  );
}

function Desglose({ titulo, filas }: { titulo: string; filas: Fila[] }) {
  return (
    <Tarjeta titulo={titulo}>
      {filas.length ? (
        <dl className="divide-y divide-line">
          {filas.map(({ etiqueta, n }) => (
            <div key={etiqueta} className="flex justify-between gap-3 py-2">
              <dt className="min-w-0 break-words">{etiqueta}</dt>
              <dd className="font-semibold tabular-nums">{n}</dd>
            </div>
          ))}
        </dl>
      ) : <Vacio>Sin datos identificables este mes.</Vacio>}
    </Tarjeta>
  );
}
