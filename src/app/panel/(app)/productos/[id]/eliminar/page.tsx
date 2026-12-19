import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ConfirmarEliminarProducto } from "@/components/panel/ConfirmarEliminarProducto";
import { Cargando, Encabezado, Tarjeta } from "@/components/panel/ui";
import { exigirSesion, repositorio } from "@/lib/electroflow/server";

export const metadata: Metadata = { title: "Eliminar producto" };

export default function EliminarProductoPage({ params }: PageProps<"/panel/productos/[id]/eliminar">) {
  return <Suspense fallback={<Cargando filas={2} />}><Contenido params={params} /></Suspense>;
}

async function Contenido({ params }: Pick<PageProps<"/panel/productos/[id]/eliminar">, "params">) {
  await exigirSesion();
  const { id } = await params;
  const producto = (await repositorio().listarProductos()).find((p) => p.id === id);
  if (!producto) notFound();

  return (
    <div className="max-w-xl">
      <Encabezado titulo="Eliminar producto" />
      <Tarjeta>
        <p className="mb-4">¿Quieres eliminar <strong>{producto.nombre}</strong> del panel? Si solo quieres ocultarlo, vuelve a editarlo y desmarca «Visible».</p>
        <ConfirmarEliminarProducto id={id} />
      </Tarjeta>
    </div>
  );
}
