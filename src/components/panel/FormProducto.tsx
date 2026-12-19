"use client";

import { useAccion } from "./useAccion";

import { useState } from "react";
import { guardarProductoAccion } from "@/app/panel/acciones";
import type { Producto } from "@/lib/electroflow/domain";
import { LIMITES_PRODUCTO, UNIDADES } from "@/lib/electroflow/domain";
import { Aviso, Boton, Campo, campoBase, Enlace } from "./ui";

const campos = [
  { name: "nombre", etiqueta: "Nombre", max: LIMITES_PRODUCTO.nombre },
  { name: "slug", etiqueta: "Identificador web", max: LIMITES_PRODUCTO.slug, ayuda: "Identificador para la URL. Déjalo vacío para generarlo a partir del nombre." },
  { name: "marca", etiqueta: "Marca confirmada por el dueño", max: LIMITES_PRODUCTO.marca },
  { name: "precio", etiqueta: "Precio sin IVA (USD)", max: 12, ayuda: "Hasta dos decimales, con coma o punto." },
  { name: "ivaPct", etiqueta: "IVA (%)", max: 6, ayuda: "En blanco usa el IVA general de la cotización." },
  { name: "foto", etiqueta: "URL de la foto", max: LIMITES_PRODUCTO.foto },
] as const;

const estados = [
  { name: "visible", etiqueta: "Visible" },
  { name: "destacado", etiqueta: "Destacado" },
  { name: "porConfirmar", etiqueta: "Por confirmar" },
] as const;

export function FormProducto({ producto, categorias }: { producto?: Producto; categorias: { slug: string; name: string }[] }) {
  const [estado, accion, pendiente] = useAccion(guardarProductoAccion.bind(null, producto?.id ?? null), null);
  const [valores, setValores] = useState({
    nombre: producto?.nombre ?? "",
    slug: producto?.slug ?? "",
    categoria: producto?.categoria ?? "",
    unidad: producto?.unidad || "u",
    marca: producto?.marca ?? "",
    descripcion: producto?.descripcion ?? "",
    specs: producto?.specs.map(({ clave, valor }) => `${clave}: ${valor}`).join("\n") ?? "",
    precio: producto?.precioCentavos === undefined ? "" : (producto.precioCentavos / 100).toFixed(2),
    ivaPct: String(producto?.ivaPct ?? ""),
    foto: producto?.foto ?? "",
  });
  const [marcados, setMarcados] = useState({
    visible: producto?.visible ?? true,
    destacado: producto?.destacado ?? false,
    porConfirmar: producto?.porConfirmar ?? false,
  });
  const input = (name: keyof typeof valores) => ({
    name,
    value: valores[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const value = e.target.value;
      setValores((v) => ({ ...v, [name]: value }));
    },
    "aria-invalid": !!estado?.errores?.[name],
    className: campoBase,
  });

  return (
    <form action={accion} className="grid gap-4">
      {estado?.error && <Aviso tono="error">{estado.error}</Aviso>}
      <fieldset disabled={pendiente} className="grid min-w-0 gap-4">
        <div className="grid items-start gap-4 sm:grid-cols-2">
          {campos.map((campo) => (
            <Campo key={campo.name} etiqueta={campo.etiqueta} opcional={campo.name !== "nombre"}
              ayuda={"ayuda" in campo ? campo.ayuda : undefined} error={estado?.errores?.[campo.name]}>
              <input {...input(campo.name)} maxLength={campo.max} required={campo.name === "nombre"}
                type={campo.name === "foto" ? "url" : "text"} inputMode={["precio","ivaPct"].includes(campo.name) ? "decimal" : undefined} />
            </Campo>
          ))}
          <Campo etiqueta="Unidad de venta" error={estado?.errores?.unidad}>
            <select {...input("unidad")}>
              {UNIDADES.map((u) => <option key={u}>{u}</option>)}
            </select>
          </Campo>
          <Campo etiqueta="Categoría" error={estado?.errores?.categoria}>
            <select {...input("categoria")} aria-label="Categoría del producto" required>
              <option value="">Elige una categoría</option>
              {categorias.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </Campo>
        </div>
        <Campo etiqueta="Descripción" opcional error={estado?.errores?.descripcion}>
          <textarea {...input("descripcion")} rows={4} maxLength={LIMITES_PRODUCTO.descripcion} />
        </Campo>
        <Campo etiqueta="Especificaciones" opcional ayuda="Una por línea, con el formato Clave: Valor." error={estado?.errores?.specs}>
          <textarea {...input("specs")} rows={5} maxLength={LIMITES_PRODUCTO.specs * (LIMITES_PRODUCTO.clave + LIMITES_PRODUCTO.valor + 3)} />
        </Campo>
        <fieldset className="flex flex-wrap gap-x-5">
          <legend className="text-sm font-semibold">Estado en el catálogo</legend>
          {estados.map(({ name, etiqueta }) => (
            <label key={name} className="flex min-h-11 items-center gap-2 text-sm font-medium">
              <input name={name} type="checkbox" checked={marcados[name]} className="size-5 accent-casa"
                onChange={(e) => {
                  const checked = e.target.checked;
                  setMarcados((v) => ({ ...v, [name]: checked }));
                }} />
              {etiqueta}
            </label>
          ))}
        </fieldset>
      </fieldset>
      <div className="flex flex-wrap gap-2">
        <Boton variante="primario" disabled={pendiente}>{pendiente ? "Guardando…" : "Guardar producto"}</Boton>
        <Enlace href="/panel/productos" variante="suave">Cancelar</Enlace>
      </div>
    </form>
  );
}
