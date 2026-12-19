import type { Metadata } from "next";
import { Suspense } from "react";
import { Search } from "lucide-react";
import { exigirSesion, repositorio } from "@/lib/electroflow/server";
import { Cargando, Encabezado, TablaPanel, Tarjeta, Vacio, campoBase } from "@/components/panel/ui";
import { FilaCliente } from "@/components/panel/Filas";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Clientes" };

export default function ClientesPage({ searchParams }: PageProps<"/panel/clientes">) {
  return (
    <>
      <Encabezado titulo="Clientes" bajada="Una ficha por cliente. El teléfono evita registrar dos veces a la misma persona." />
      <Suspense fallback={<Cargando />}>
        <Lista searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const sinTildes = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

async function Lista({ searchParams }: Pick<PageProps<"/panel/clientes">, "searchParams">) {
  await exigirSesion();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  const repo = repositorio();
  const [clientes, solicitudes] = await Promise.all([repo.listarClientes(), repo.listarSolicitudes()]);
  const t = sinTildes(q.trim());
  const lista = clientes
    .filter((c) => !t || sinTildes([c.nombre, c.comunidad, c.telefono, c.id].join(" ")).includes(t))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
  const cuenta = new Map<string, number>();
  for (const s of solicitudes) cuenta.set(s.clienteId, (cuenta.get(s.clienteId) ?? 0) + 1);
  return (
    <>
      <form role="search" className="mb-4 flex gap-2">
        <label className="relative flex-1">
          <span className="sr-only">Buscar clientes</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink/45" aria-hidden />
          <input name="q" type="search" defaultValue={q} placeholder="Nombre, comunidad o teléfono" className={cn(campoBase, "pl-9")} />
        </label>
        <button className="min-h-11 rounded-xl border border-line bg-white px-4 font-semibold hover:border-casa">Buscar</button>
      </form>
      <Tarjeta extra={`${lista.length} de ${clientes.length}`} titulo={q ? "Resultados" : "Todos"}>
        {lista.length ? (
          <TablaPanel columnas={["Cliente", "Actividad", "Contacto"]}>
            {lista.map((c) => (
              <FilaCliente key={c.id} c={c} n={cuenta.get(c.id) ?? 0} />
            ))}
          </TablaPanel>
        ) : (
          <Vacio>{q ? `Ningún cliente coincide con «${q}».` : "Todavía no hay clientes."}</Vacio>
        )}
      </Tarjeta>
    </>
  );
}
