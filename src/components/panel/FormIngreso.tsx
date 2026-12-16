"use client";

import { useActionState } from "react";
import { ingresarAccion, type Estado } from "@/app/panel/acciones";
import { Aviso, Boton, Campo, campoBase } from "./ui";

export function FormIngreso({ pista }: { pista?: string }) {
  const [estado, accion, enviando] = useActionState<Estado, FormData>(ingresarAccion, null);
  return (
    <form action={accion} className="grid gap-4">
      <Campo etiqueta="Contraseña">
        <input
          name="clave"
          type="password"
          autoComplete="current-password"
          required
          autoFocus
          maxLength={200}
          aria-invalid={!!estado?.error}
          className={campoBase}
        />
      </Campo>
      {estado?.error && <Aviso tono="error">{estado.error}</Aviso>}
      <Boton variante="primario" disabled={enviando}>
        {enviando ? "Verificando…" : "Ingresar"}
      </Boton>
      {pista && <p className="text-[0.8rem] text-ink/60">{pista}</p>}
    </form>
  );
}
