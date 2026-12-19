"use client";

import { useState } from "react";
import { visibilidadProducto } from "@/app/panel/acciones";
import { Boton } from "./ui";

export function Toast({ texto, deshacer, cerrar }: { texto: string; deshacer: () => void; cerrar: () => void }) {
  return <div role="status" className="ef-sheet fixed inset-x-3 bottom-20 z-40 mx-auto flex max-w-md items-center gap-2 rounded-xl bg-ink p-3 text-sm text-white shadow-lift lg:bottom-6">
    <span className="min-w-0 flex-1">{texto}</span>
    <button type="button" className="px-2 font-bold underline" onClick={deshacer}>Deshacer</button>
    <button type="button" className="min-w-11" onClick={cerrar}>Listo</button>
  </div>;
}

export function Visibilidad({ id, nombre, visible }: { id: string; nombre: string; visible: boolean }) {
  const [temporal, mostrar] = useState<boolean>();
  const [aviso, avisar] = useState(false);
  const [error, fallo] = useState(false);
  const actual = temporal ?? visible;
  async function cambiar(valor: boolean, volver = false) {
    mostrar(valor);
    avisar(false);
    fallo(false);
    const ok = await visibilidadProducto(id, valor).catch(() => false);
    mostrar(undefined);
    fallo(!ok);
    avisar(ok && !volver);
  }
  return <>
    <Boton variante="suave" chico disabled={temporal !== undefined} onClick={() => cambiar(!actual)}>
      {actual ? "Ocultar" : "Mostrar"}
    </Boton>
    {error && <span role="alert" className="text-sm text-ef-danger">Comprueba el estado y vuelve a intentarlo.</span>}
    {aviso && <Toast texto={nombre + (actual ? " visible" : " oculto")} cerrar={() => avisar(false)} deshacer={() => cambiar(!actual,true)} />}
  </>;
}
