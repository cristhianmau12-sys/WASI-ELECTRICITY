import { Visibilidad } from "@/components/panel/Visibilidad";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { Aviso, Boton, Cargando, campoBase, Encabezado, Enlace, TablaPanel, Tarjeta, Vacio } from "@/components/panel/ui";
import { categories } from "@/data/catalog";
import { buscarProductos, fDinero } from "@/lib/electroflow/domain";
import { config, exigirSesion, repositorio } from "@/lib/electroflow/server";

export const metadata: Metadata = { title: "Productos" };

export default function ProductosPage({ searchParams }: PageProps<"/panel/productos">) {
  return (
    <>
      <Encabezado
        titulo="Productos"
        bajada="Precios internos para cotizar. La web se publica por separado."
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
  const [productos, cfg] = await Promise.all([repositorio().listarProductos(), config()]);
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
          <TablaPanel columnas={["Producto", "Precio sin IVA", "Acciones"]}>
            {lista.map((p) => (
              <li key={p.id}>
                <div className="min-w-0 flex-1">
                  <p className="break-words font-semibold">{p.nombre}</p>
                  <p className="break-words text-sm text-ink/65">
                    {[nombres.get(p.categoria) ?? p.categoria, p.marca].filter(Boolean).join(" · ")}
                  </p>
                  <p className="text-sm text-ink/75">
                    {[p.visible ? "Visible" : "Oculto", p.destacado && "Destacado", p.porConfirmar && "Por confirmar"].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <div className="text-sm tabular-nums">
                  <strong>{p.precioCentavos === undefined ? "Sin precio" : fDinero(p.precioCentavos)} / {p.unidad ?? "u"}</strong>
                  <p className="text-ink/75">IVA {p.ivaPct ?? cfg.ivaPct}%</p>
                </div>
                <div className="flex flex-wrap gap-1">
                  <Visibilidad id={p.id} nombre={p.nombre} visible={p.visible}/>
                  <Enlace href={`/panel/productos/${encodeURIComponent(p.id)}`} aria-label={`Editar ${p.nombre}`}>Editar</Enlace>
                </div>
              </li>
            ))}
          </TablaPanel>
        ) : (
          <Vacio>{productos.length ? "Ningún producto coincide con la búsqueda." : "Todavía no hay productos en el panel."}</Vacio>
        )}
      </Tarjeta>
    </div>
  );
}
