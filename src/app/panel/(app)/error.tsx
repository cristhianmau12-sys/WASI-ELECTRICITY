"use client";

import { Aviso, Boton } from "@/components/panel/ui";

/** Si la hoja de Google no responde, el panel lo dice y permite reintentar sin perder la sesión. */
export default function PanelError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="mx-auto grid max-w-lg gap-4 py-10">
      <Aviso tono="error">No se pudieron cargar los datos. Puede ser la conexión o la hoja de Google del negocio.</Aviso>
      <Boton onClick={() => retry()}>Reintentar</Boton>
    </div>
  );
}
