import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Download } from "lucide-react";
import { EXPORTABLES, PERIODOS, fDinero, indicadores, type Fila } from "@/lib/electroflow/domain";
import { exigirSesion, repositorio } from "@/lib/electroflow/server";
import { Cargando, Encabezado, Tarjeta, Vacio } from "@/components/panel/ui";
import { BotonImprimir } from "@/components/panel/BotonImprimir";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Indicadores" };

/** "2026-12-16" → "16/12/2026" */
const dma = (dia: string) => dia.split("-").reverse().join("/");

const NOMBRE_EXPORT: Record<(typeof EXPORTABLES)[number], string> = {
  clientes: "Clientes",
  solicitudes: "Solicitudes",
  cotizaciones: "Cotizaciones",
  items: "Ítems de cotizaciones",
  seguimientos: "Seguimientos",
  trabajos: "Trabajos",
};

export default function IndicadoresPage({ searchParams }: PageProps<"/panel/indicadores">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Tablero searchParams={searchParams} />
    </Suspense>
  );
}

async function Tablero({ searchParams }: Pick<PageProps<"/panel/indicadores">, "searchParams">) {
  await exigirSesion();
  const sp = await searchParams;
  const dias = PERIODOS.find((p) => String(p.dias) === sp.d)?.dias ?? 30;
  const nombre = PERIODOS.find((p) => p.dias === dias)!.nombre;
  const repo = repositorio();
  const [clientes, solicitudes, cotizaciones, seguimientos, trabajos] = await Promise.all([
    repo.listarClientes(),
    repo.listarSolicitudes(),
    repo.listarCotizaciones(),
    repo.listarSeguimientos(),
    repo.listarTrabajos(),
  ]);
  const i = indicadores({ clientes, solicitudes, cotizaciones, seguimientos, trabajos }, dias, new Date());
  const dif = i.solicitudes.n - i.solicitudes.anterior;
  const horas = i.horasRespuesta;
  const tiempo = horas === null ? "—" : horas < 1 ? "< 1 h" : horas < 48 ? `${Math.round(horas)} h` : `${Math.round(horas / 24)} días`;

  const kpis: { texto: string; valor: string; nota: string; href?: string }[] = [
    {
      texto: "Solicitudes recibidas",
      valor: String(i.solicitudes.n),
      nota: dif === 0 ? "igual que el período anterior" : `${dif > 0 ? "+" : "−"}${Math.abs(dif)} frente al período anterior`,
      href: "/panel/solicitudes?estado=Todas",
    },
    { texto: "Primera respuesta", valor: tiempo, nota: horas === null ? "sin respuestas registradas" : "tiempo típico (mediana)" },
    { texto: "Cotizado", valor: fDinero(i.enviadas.monto), nota: `${i.enviadas.n} ${i.enviadas.n === 1 ? "cotización enviada" : "cotizaciones enviadas"}` },
    { texto: "Aceptado", valor: fDinero(i.aceptadas.monto), nota: `${i.aceptadas.n} ${i.aceptadas.n === 1 ? "cotización aceptada" : "cotizaciones aceptadas"}`, href: "/panel/cotizaciones?ver=Aceptadas" },
    {
      texto: "Tasa de aceptación",
      valor: i.tasaAceptacion === null ? "—" : `${i.tasaAceptacion} %`,
      nota: i.tasaAceptacion === null ? "ningún cliente respondió en el período" : "de las que el cliente respondió",
    },
    { texto: "En juego ahora", valor: fDinero(i.abiertas.monto), nota: `${i.abiertas.n} esperando respuesta`, href: "/panel/cotizaciones?ver=Esperando respuesta" },
    {
      texto: "Trabajos terminados",
      valor: String(i.trabajos.terminados),
      nota: `${i.trabajos.pendientes + i.trabajos.programados + i.trabajos.enCurso} abiertos ahora`,
      href: "/panel/trabajos",
    },
    {
      texto: "Seguimientos atrasados",
      valor: String(i.seguimientos.vencidos),
      nota: `${i.seguimientos.hoy} para hoy`,
      href: "/panel/agenda",
    },
  ];

  return (
    <>
      <Encabezado
        titulo="Indicadores"
        bajada={`${nombre}: del ${dma(i.periodo.desde)} al ${dma(i.periodo.hasta)}. «En juego ahora», abiertos y atrasados no dependen del período.`}
        acciones={
          <div className="flex flex-wrap items-center gap-3 print:hidden">
            <Link className="inline-flex min-h-11 items-center font-semibold text-casa" href="/panel/reporte">Reporte mensual</Link>
            <BotonImprimir />
          </div>
        }
      />
      <nav aria-label="Período" className="mb-5 flex flex-wrap gap-2 print:hidden">
        {PERIODOS.map((p) => (
          <Link
            key={p.dias}
            href={`/panel/indicadores?d=${p.dias}`}
            aria-current={p.dias === dias ? "page" : undefined}
            className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-4 text-sm font-semibold text-ink/75 hover:border-casa aria-[current=page]:border-casa aria-[current=page]:bg-casa aria-[current=page]:text-white"
          >
            {p.nombre}
          </Link>
        ))}
      </nav>

      <div className="ef-datos mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4 print:grid-cols-4">
        {kpis.map((k) => {
          const cuerpo = (
            <>
              <div className="text-sm text-ink/65">{k.texto}</div>
              <div className="mt-1 font-wide text-xl font-extrabold tabular-nums sm:text-2xl lg:text-[1.7rem]">{k.valor}</div>
              <div className="text-[0.8rem] text-ink/70">{k.nota}</div>
            </>
          );
          const cls = "rounded-2xl border border-line bg-white p-4 shadow-rest print:shadow-none";
          return k.href ? (
            <Link key={k.texto} href={k.href} className={cn(cls, "hover:border-casa")}>
              {cuerpo}
            </Link>
          ) : (
            <div key={k.texto} className={cls}>
              {cuerpo}
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2 print:grid-cols-2">
        <Tarjeta titulo="De la solicitud a la venta" className="print:break-inside-avoid">
          <Barras filas={i.embudo} total={i.embudo[0].n} vacio="No llegaron solicitudes en el período." />
          {i.embudo[0].n > 0 && (
            <p className="mt-3 text-[0.8rem] text-ink/70">Solicitudes recibidas en el período y en qué quedaron hasta hoy.</p>
          )}
        </Tarjeta>
        <Tarjeta titulo="De dónde llegan" className="print:break-inside-avoid">
          <Barras filas={i.porOrigen} total={i.solicitudes.n} vacio="Sin solicitudes en el período." />
        </Tarjeta>
        <Tarjeta titulo="Qué piden" className="print:break-inside-avoid">
          <Barras filas={i.porTipo} total={i.solicitudes.n} vacio="Sin solicitudes en el período." />
        </Tarjeta>
        <Tarjeta titulo="Por qué no se vendió" className="print:break-inside-avoid">
          <Barras filas={i.motivos} vacio="Ninguna solicitud perdida ni cotización rechazada en el período." />
          {i.motivos.length > 0 && <p className="mt-3 text-[0.8rem] text-ink/70">Solicitudes perdidas y cotizaciones rechazadas, según el motivo que anotaste.</p>}
        </Tarjeta>
      </div>

      <Tarjeta titulo="Exportar datos" className="mt-4 print:hidden">
        <p className="mb-3 text-sm text-ink/65">
          Archivos CSV con todo lo registrado (no solo el período), para abrir en Excel o Google Sheets. Contienen datos personales de clientes: guárdalos en un lugar
          seguro.
        </p>
        <ul className="flex flex-wrap gap-2">
          {EXPORTABLES.map((e) => (
            <li key={e}>
              <a href={`/panel/exportar/${e}`} download className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-white px-3 text-sm font-semibold hover:border-casa">
                <Download className="size-4" aria-hidden /> {NOMBRE_EXPORT[e]}
              </a>
            </li>
          ))}
        </ul>
      </Tarjeta>
    </>
  );
}

/**
 * Barras horizontales de un solo color (cantidad por categoría): cada barra lleva su
 * etiqueta y su número en texto, así se lee igual sin color, impresa o con lector de pantalla.
 */
function Barras({ filas, total, vacio }: { filas: Fila[]; total?: number; vacio: string }) {
  if (!filas.length || filas.every((f) => f.n === 0)) return <Vacio>{vacio}</Vacio>;
  const max = Math.max(...filas.map((f) => f.n));
  return (
    <ul className="grid gap-3">
      {filas.map((f) => (
        <li key={f.etiqueta}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate">{f.etiqueta}</span>
            <span className="shrink-0 font-semibold tabular-nums">
              {f.n}
              {total ? <span className="font-normal text-ink/70"> · {Math.round((f.n / total) * 100)} %</span> : null}
            </span>
          </div>
          <div aria-hidden className="h-2.5 rounded-full bg-sand">
            <div className="h-full rounded-full bg-casa print:[print-color-adjust:exact]" style={{ width: `${max ? (f.n / max) * 100 : 0}%`, minWidth: f.n ? "0.5rem" : 0 }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
