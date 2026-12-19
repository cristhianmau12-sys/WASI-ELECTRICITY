import type { Metadata } from "next";
import { Suspense } from "react";
import { FormProducto } from "@/components/panel/FormProducto";
import { Cargando, Encabezado, Tarjeta } from "@/components/panel/ui";
import { categories } from "@/data/catalog";
import { exigirSesion } from "@/lib/electroflow/server";

export const metadata: Metadata = { title: "Nuevo producto" };

export default function NuevoProductoPage() {
  return <Suspense fallback={<Cargando filas={3} />}><Contenido /></Suspense>;
}

async function Contenido() {
  await exigirSesion();
  return (
    <div className="max-w-3xl">
      <Encabezado titulo="Nuevo producto" />
      <Tarjeta><FormProducto categorias={categories} /></Tarjeta>
    </div>
  );
}
