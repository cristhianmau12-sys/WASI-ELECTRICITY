"use client";

import { useActionState } from "react";
import { eliminarProductoAccion } from "@/app/panel/acciones";
import { Aviso, Boton, Enlace } from "./ui";

export function ConfirmarEliminarProducto({ id }: { id: string }) {
  const [estado, accion, pendiente] = useActionState(eliminarProductoAccion.bind(null, id), null);

  return (
    <form action={accion} className="grid gap-3">
      <input type="hidden" name="confirmar" value="si" />
      {estado?.error && <Aviso tono="error">{estado.error}</Aviso>}
      <div className="flex flex-wrap gap-2">
        <Enlace href={`/panel/productos/${encodeURIComponent(id)}`}>Cancelar</Enlace>
        <Boton disabled={pendiente} variante="primario">{pendiente ? "Eliminando…" : "Confirmar eliminación"}</Boton>
      </div>
    </form>
  );
}
