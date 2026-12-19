"use client";

import { useActionState } from "react";
import type { Estado } from "@/app/panel/acciones";

// Mantener el formulario montado si falla el transporte. Nunca repetir una escritura
// automáticamente: el servidor podría haber guardado antes de perder la respuesta.
export function useAccion(guardar: (estado: Estado, datos: FormData) => Promise<Estado>, inicial: Estado) {
  return useActionState(async (anterior: Estado, datos: FormData): Promise<Estado> => {
    try {
      const respuesta = await guardar(anterior, datos);
      if (!respuesta?.error) window.dispatchEvent(new Event("ef:actualizar"));
      return respuesta;
    } catch (error) {
      if (!(error instanceof TypeError) && navigator.onLine) throw error;
      const valores = Object.fromEntries([...datos.entries()].map(([k,v]) => [k,String(v)]));
      delete valores.clave;
      return { error: "Se perdió la conexión. Comprueba si se guardó antes de volver a intentarlo.", valores };
    }
  }, inicial);
}
