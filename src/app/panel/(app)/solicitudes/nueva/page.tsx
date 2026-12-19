import type { Metadata } from "next";
import { Suspense } from "react";
import { Cargando, Encabezado } from "@/components/panel/ui";
import { FormSolicitud } from "@/components/panel/FormSolicitud";
import { getProduct } from "@/data/catalog";

export const metadata: Metadata = { title: "Nueva solicitud" };

/**
 * El formulario es estático; la sesión la verifica la acción al guardar (y proxy.ts al entrar).
 * Con ?producto=slug (desde la barra del dueño en la ficha de un producto) llega con la descripción lista.
 */
export default function NuevaSolicitudPage({ searchParams }: PageProps<"/panel/solicitudes/nueva">) {
  return (
    <div className="mx-auto max-w-3xl">
      <Encabezado titulo="Nueva solicitud" bajada="Para lo que llega por el local, una llamada o WhatsApp. Lo de la web entra solo." />
      <Suspense fallback={<Cargando />}>
        <ConProducto searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ConProducto({ searchParams }: Pick<PageProps<"/panel/solicitudes/nueva">, "searchParams">) {
  const {producto: slug, canal} = await searchParams;
  const producto = typeof slug === "string" ? getProduct(slug) : undefined;
  return <FormSolicitud key={producto?.slug ?? String(canal)} inicial={producto ? { tipo: "Cotización", descripcion: `Consulta por: ${producto.name}` } : { canal: canal === "WhatsApp" ? "WhatsApp" : "Local" }} />;
}
