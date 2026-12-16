import type { Metadata } from "next";
import { Encabezado } from "@/components/panel/ui";
import { FormSolicitud } from "@/components/panel/FormSolicitud";

export const metadata: Metadata = { title: "Nueva solicitud" };

/** El formulario es estático; la sesión la verifica la acción al guardar (y proxy.ts al entrar). */
export default function NuevaSolicitudPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <Encabezado titulo="Nueva solicitud" bajada="Para lo que llega por el local, una llamada o WhatsApp. Lo de la web entra solo." />
      <FormSolicitud />
    </div>
  );
}
