"use client";

import { useAccion } from "./useAccion";

import { useState } from "react";
import { CLIENTE_TIPOS, telefonoLegible, type Cliente } from "@/lib/electroflow/domain";
import { actualizarClienteAccion, type Estado } from "@/app/panel/acciones";
import { Aviso, Boton, Campo, campoBase } from "./ui";

export function FormCliente({ c }: { c: Cliente }) {
  const [estado, accion, enviando] = useAccion(actualizarClienteAccion, null);
  const [editando, setEditando] = useState(false);
  const [visto, setVisto] = useState<Estado>(null);
  // Al volver la respuesta: si se guardó, se cierra el formulario; si hubo error, sigue abierto.
  if (estado !== visto) {
    setVisto(estado);
    if (estado && !estado.error) setEditando(false);
  }
  const e = estado?.errores ?? {};
  const v = estado?.error ? (estado.valores ?? {}) : {};
  const guardado = !!estado && !estado.error;

  if (!editando)
    return (
      <div className="grid gap-3">
        {guardado && <Aviso tono="ok">Datos guardados.</Aviso>}
        <Boton chico onClick={() => setEditando(true)} className="justify-self-start">
          Editar datos
        </Boton>
      </div>
    );

  return (
    <form action={accion} className="grid gap-4" noValidate>
      <input type="hidden" name="id" value={c.id} />
      {estado?.error && <Aviso tono="error">{estado.error}</Aviso>}
      <div className="grid gap-4">
        <Campo etiqueta="Nombre" error={e.nombre}>
          <input name="nombre" defaultValue={v.nombre ?? c.nombre} maxLength={80} aria-invalid={!!e.nombre} className={campoBase} />
        </Campo>
        <Campo etiqueta="Teléfono" opcional error={e.telefono}>
          <input name="telefono" inputMode="tel" defaultValue={v.telefono ?? telefonoLegible(c.telefono)} aria-invalid={!!e.telefono} className={campoBase} />
        </Campo>
        <Campo etiqueta="Comunidad o sector" error={e.comunidad}>
          <input name="comunidad" defaultValue={v.comunidad ?? c.comunidad} maxLength={80} aria-invalid={!!e.comunidad} className={campoBase} />
        </Campo>
        <Campo etiqueta="Tipo">
          <select name="tipoCliente" defaultValue={v.tipoCliente ?? c.tipo} className={campoBase}>
            {CLIENTE_TIPOS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Campo>
        <Campo etiqueta="Referencia de ubicación" opcional>
          <input name="referencia" defaultValue={v.referencia ?? c.referencia} maxLength={200} className={campoBase} />
        </Campo>
        <Campo etiqueta="Correo" opcional error={e.correo}>
          <input name="correo" type="email" defaultValue={v.correo ?? c.correo} maxLength={120} aria-invalid={!!e.correo} className={campoBase} />
        </Campo>
        <Campo etiqueta="RUC o cédula" opcional error={e.rucCedula} ayuda="Solo si pide cotización con datos fiscales.">
          <input name="rucCedula" inputMode="numeric" defaultValue={v.rucCedula ?? c.rucCedula} maxLength={13} aria-invalid={!!e.rucCedula} className={campoBase} />
        </Campo>
      </div>
      <Campo etiqueta="Notas" opcional>
        <textarea name="notas" rows={3} defaultValue={v.notas ?? c.notas} maxLength={2000} className={campoBase} />
      </Campo>
      <div className="flex flex-wrap gap-2">
        <Boton variante="primario" disabled={enviando}>
          {enviando ? "Guardando…" : "Guardar"}
        </Boton>
        <Boton type="button" variante="suave" onClick={() => setEditando(false)}>
          Cancelar
        </Boton>
      </div>
    </form>
  );
}
