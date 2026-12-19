import type { Metadata } from "next";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { Aviso, Boton, Cargando, campoBase, Encabezado, Enlace, Tarjeta, Vacio } from "@/components/panel/ui";
import { categories } from "@/data/catalog";
import { buscarProductos, fDinero } from "@/lib/electroflow/domain";
import { exigirSesion, repositorio } from "@/lib/electroflow/server";

export const metadata: Metadata = { title: "Productos" };

export default function ProductosPage({ searchParams }: PageProps<"/panel/productos">) {
  return (
    <>
      <Encabezado
        titulo="Productos"
        bajada="Catálogo del panel. Los cambios se guardan aquí y necesitan una publicación aparte para aparecer en la web."
        acciones={<Enlace href="/panel/productos/nuevo" variante="primario"><Plus className="size-4" aria-hidden /> Nuevo producto</Enlace>}
      />
      <Suspense fallback={<Cargando />}>
        <Lista searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Lista({ searchParams }: Pick<PageProps<"/panel/productos">, "searchParams">) {
  await exigirSesion();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 120) : "";
  const categoria = typeof sp.categoria === "string" && categories.some((c) => c.slug === sp.categoria) ? sp.categoria : "";
  const productos = await repositorio().listarProductos();
  const lista = buscarProductos(productos, q, categoria);
  const nombres = new Map(categories.map((c) => [c.slug, c.name]));

  return (
    <div className="grid gap-4">
      {sp.resultado === "guardado" && <Aviso tono="ok">Producto guardado.</Aviso>}
      {sp.resultado === "eliminado" && <Aviso tono="ok">Producto eliminado.</Aviso>}
      <form key={JSON.stringify([q, categoria])} action="/panel/productos" role="search" autoComplete="off" className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
        <input aria-label="Buscar productos" name="q" type="search" defaultValue={q} maxLength={120} placeholder="Nombre, marca o slug" className={campoBase} />
        <select aria-label="Categoría" name="categoria" defaultValue={categoria} className={campoBase}>
          <option value="">Todas las categorías</option>
          {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
        <Boton>Buscar</Boton>
      </form>
      <Tarjeta titulo={q || categoria ? "Resultados" : "Todos"} extra={`${lista.length} de ${productos.length}`}>
        {lista.length ? (
          <ul className="divide-y divide-line">
            {lista.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
                <div className="min-w-0 flex-1">
                  <p className="break-words font-semibold">{p.nombre}</p>
                  <p className="break-words text-sm text-ink/65">
                    {[nombres.get(p.categoria) ?? p.categoria, p.marca, p.precioCentavos === undefined ? "Sin precio" : fDinero(p.precioCentavos)].filter(Boolean).join(" · ")}
                  </p>
                  <p className="text-sm text-ink/75">
                    {[p.visible ? "Visible" : "Oculto", p.destacado && "Destacado", p.porConfirmar && "Por confirmar"].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <Enlace href={`/panel/productos/${encodeURIComponent(p.id)}`} aria-label={`Editar ${p.nombre}`}>Editar</Enlace>
              </li>
            ))}
          </ul>
        ) : (
          <Vacio>{productos.length ? "Ningún producto coincide con la búsqueda." : "Todavía no hay productos en el panel."}</Vacio>
        )}
      </Tarjeta>
    </div>
  );
}
