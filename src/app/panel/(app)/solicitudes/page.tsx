import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus, Search } from "lucide-react";
import { ESTADOS_CERRADOS, SOLICITUD_ESTADOS, buscarSolicitudes } from "@/lib/electroflow/domain";
import { exigirSesion, repositorio } from "@/lib/electroflow/server";
import { Cargando, Encabezado, Enlace, Tarjeta, Vacio, campoBase } from "@/components/panel/ui";
import { FilaSolicitud } from "@/components/panel/Filas";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Solicitudes" };

const FILTROS = ["Abiertas", ...SOLICITUD_ESTADOS, "Todas"] as const;

export default function SolicitudesPage({ searchParams }: PageProps<"/panel/solicitudes">) {
  return (
    <>
      <Encabezado
        titulo="Solicitudes"
        bajada="Todo lo que entra por la web, WhatsApp, el local o por llamada."
        acciones={
          <Enlace href="/panel/solicitudes/nueva" variante="primario">
            <Plus className="size-4" aria-hidden /> Nueva solicitud
          </Enlace>
        }
      />
      <Suspense fallback={<Cargando />}>
        <Lista searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Lista({ searchParams }: Pick<PageProps<"/panel/solicitudes">, "searchParams">) {
  await exigirSesion();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  const filtro = typeof sp.estado === "string" && (FILTROS as readonly string[]).includes(sp.estado) ? sp.estado : "Abiertas";
  const repo = repositorio();
  const [clientes, solicitudes] = await Promise.all([repo.listarClientes(), repo.listarSolicitudes()]);
  const lista = buscarSolicitudes(solicitudes, clientes, q, filtro);
  const porId = new Map(clientes.map((c) => [c.id, c]));
  const cuenta = (f: string) =>
    f === "Todas" ? solicitudes.length : f === "Abiertas" ? solicitudes.filter((s) => !ESTADOS_CERRADOS.includes(s.estado)).length : solicitudes.filter((s) => s.estado === f).length;
  const url = (f: string) => `/panel/solicitudes?${new URLSearchParams({ ...(q ? { q } : {}), estado: f })}`;
  return (
    <>
      <form role="search" className="mb-3 flex gap-2">
        <input type="hidden" name="estado" value={filtro} />
        <label className="relative flex-1">
          <span className="sr-only">Buscar solicitudes</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink/45" aria-hidden />
          <input name="q" type="search" defaultValue={q} placeholder="Nombre, código, comunidad o teléfono" className={cn(campoBase, "pl-9")} />
        </label>
        <button className="min-h-11 rounded-xl border border-line bg-white px-4 font-semibold hover:border-casa">Buscar</button>
      </form>
      <nav aria-label="Filtrar por estado" className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {FILTROS.map((f) => (
          <Link
            key={f}
            href={url(f)}
            aria-current={f === filtro ? "page" : undefined}
            className="flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-line bg-white px-3.5 text-sm font-medium aria-[current=page]:border-ink aria-[current=page]:bg-ink aria-[current=page]:text-white"
          >
            {f}
            <span className="opacity-60">{cuenta(f)}</span>
          </Link>
        ))}
      </nav>
      <Tarjeta>
        {lista.length ? (
          <ul>
            {lista.map((s) => (
              <FilaSolicitud key={s.codigo} s={s} c={porId.get(s.clienteId)} />
            ))}
          </ul>
        ) : (
          <Vacio>{q ? `No hay solicitudes que coincidan con «${q}».` : "No hay solicitudes con este filtro."}</Vacio>
        )}
      </Tarjeta>
    </>
  );
}
