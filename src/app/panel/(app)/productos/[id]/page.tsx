import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FormProducto } from "@/components/panel/FormProducto";
import { Cargando, Encabezado, Enlace, Tarjeta } from "@/components/panel/ui";
import { categories } from "@/data/catalog";
import { exigirSesion, repositorio } from "@/lib/electroflow/server";

export const metadata: Metadata = { title: "Editar producto" };

export default function EditarProductoPage({ params }: PageProps<"/panel/productos/[id]">) {
  return <Suspense fallback={<Cargando filas={3} />}><Contenido params={params} /></Suspense>;
}

async function Contenido({ params }: Pick<PageProps<"/panel/productos/[id]">, "params">) {
  await exigirSesion();
  const { id } = await params;
  const producto = (await repositorio().listarProductos()).find((p) => p.id === id);
  if (!producto) notFound();

  return (
    <div className="max-w-3xl space-y-4">
      <Encabezado titulo="Editar producto" bajada={producto.nombre} />
      <Tarjeta><FormProducto producto={producto} categorias={categories} /></Tarjeta>
      <Enlace href={`/panel/productos/${encodeURIComponent(id)}/eliminar`} className="text-[#8f1c12]">Eliminar producto</Enlace>
    </div>
  );
}
