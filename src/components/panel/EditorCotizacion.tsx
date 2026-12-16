"use client";

import { useActionState, useId, useState } from "react";
import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import { ITEM_TIPOS, UNIDADES, aCentavos, aCentesimas, calcularTotales, fDinero } from "@/lib/electroflow/domain";
import { guardarCotizacionAccion, type Estado } from "@/app/panel/acciones";
import { Aviso, Boton, Campo, campoBase, claseBoton } from "./ui";
import { cn } from "@/lib/cn";

export type FilaEditor = { tipo: string; descripcion: string; marca: string; cantidad: string; unidad: string; precio: string };
export type InicialEditor = {
  titulo: string;
  items: FilaEditor[];
  descuento: string;
  ivaPct: string;
  validezDias: string;
  condiciones: string;
};

const filaVacia = (): FilaEditor => ({ tipo: "Producto", descripcion: "", marca: "", cantidad: "1", unidad: "u", precio: "" });

/**
 * Editor de cotización. Los totales se ven al instante con las mismas funciones
 * del servidor (domain.ts), pero el servidor los vuelve a calcular al guardar:
 * nunca se confía en lo que manda el navegador.
 */
export function EditorCotizacion({
  solicitud,
  id,
  aviso,
  inicial,
  volver,
}: {
  solicitud?: string;
  id?: string;
  /** Texto sobre lo que pasará al guardar (por ejemplo, que se crea la versión 2). */
  aviso?: string;
  inicial: InicialEditor;
  volver: string;
}) {
  const [res, accion, guardando] = useActionState<Estado, FormData>(guardarCotizacionAccion, null);
  const [titulo, setTitulo] = useState(inicial.titulo);
  const [filas, setFilas] = useState<(FilaEditor & { k: number })[]>(() =>
    (inicial.items.length ? inicial.items : [filaVacia()]).map((f, k) => ({ ...f, k })),
  );
  const [descuento, setDescuento] = useState(inicial.descuento);
  const [ivaPct, setIvaPct] = useState(inicial.ivaPct);
  const [validez, setValidez] = useState(inicial.validezDias);
  const [condiciones, setCondiciones] = useState(inicial.condiciones);
  const idBase = useId();
  const e = res?.errores ?? {};

  const cambiar = (k: number, campo: keyof FilaEditor, v: string) => setFilas((fs) => fs.map((f) => (f.k === k ? { ...f, [campo]: v } : f)));
  const agregar = () => setFilas((fs) => [...fs, { ...filaVacia(), k: Math.max(-1, ...fs.map((f) => f.k)) + 1 }]);
  const quitar = (k: number) => setFilas((fs) => (fs.length > 1 ? fs.filter((f) => f.k !== k) : [{ ...filaVacia(), k: k + 1 }]));

  // Vista previa de los montos (el servidor recalcula).
  const lineas = filas.map((f) => {
    const c = aCentesimas(f.cantidad);
    const p = aCentavos(f.precio);
    return c !== null && p !== null ? { cantidad: c / 100, precioUnit: p } : null;
  });
  const validas = lineas.filter((l): l is { cantidad: number; precioUnit: number } => !!l);
  const iva = Number(ivaPct.replace(",", "."));
  const t = calcularTotales(validas, aCentavos(descuento) ?? 0, Number.isFinite(iva) ? iva : 0);
  const totalFila = (i: number) => (lineas[i] ? calcularTotales([lineas[i]!], 0, 0).subtotal : null);

  return (
    <form action={accion} className="grid gap-4" noValidate>
      {id && <input type="hidden" name="id" value={id} />}
      {solicitud && <input type="hidden" name="solicitud" value={solicitud} />}
      {res?.error && <Aviso tono="error">{res.error}</Aviso>}
      {aviso && <Aviso>{aviso}</Aviso>}

      <section className="grid gap-4 rounded-2xl border border-line bg-white p-4 shadow-rest sm:p-5">
        <Campo etiqueta="Título de la cotización" error={e.titulo} ayuda="Lo que el cliente va a leer primero. Por ejemplo: «Sistema solar aislado 1,2 kWp».">
          <input name="titulo" value={titulo} onChange={(ev) => setTitulo(ev.target.value)} maxLength={120} aria-invalid={!!e.titulo} className={campoBase} />
        </Campo>
      </section>

      <section aria-labelledby={`${idBase}-items`} className="rounded-2xl border border-line bg-white p-4 shadow-rest sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id={`${idBase}-items`} className="font-wide text-lg font-bold">
            Ítems
          </h2>
          <span className="text-sm text-ink/60">Precios en dólares, sin IVA</span>
        </div>
        {e.items && <p className="mb-2 text-sm font-medium text-[#b42318]">{e.items}</p>}
        <div
          aria-hidden
          className="hidden grid-cols-[8.5rem_minmax(0,1fr)_7rem_5rem_5.5rem_7rem_6rem_2.75rem] gap-2 px-1 pb-1 text-[0.78rem] font-semibold text-ink/60 lg:grid"
        >
          <span>Tipo</span>
          <span>Descripción</span>
          <span>Marca</span>
          <span>Cantidad</span>
          <span>Unidad</span>
          <span>Precio unit.</span>
          <span className="text-right">Total</span>
          <span />
        </div>
        <ol className="grid gap-3 lg:gap-2">
          {filas.map((f, i) => {
            const n = i + 1;
            const err = (c: string) => e[`item.${i}.${c}`];
            const tf = totalFila(i);
            return (
              <li
                key={f.k}
                className="grid grid-cols-2 gap-2 rounded-xl border border-line p-3 lg:grid-cols-[8.5rem_minmax(0,1fr)_7rem_5rem_5.5rem_7rem_6rem_2.75rem] lg:items-start lg:border-0 lg:p-0"
              >
                <Celda etiqueta="Tipo" className="col-span-2 sm:col-span-1 lg:col-span-1">
                  <select name="item_tipo" value={f.tipo} onChange={(ev) => cambiar(f.k, "tipo", ev.target.value)} aria-label={`Tipo del ítem ${n}`} className={campoBase}>
                    {ITEM_TIPOS.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </Celda>
                <Celda etiqueta="Descripción" error={err("descripcion")} className="col-span-2 lg:col-span-1">
                  <input
                    name="item_descripcion"
                    value={f.descripcion}
                    onChange={(ev) => cambiar(f.k, "descripcion", ev.target.value)}
                    maxLength={200}
                    aria-label={`Descripción del ítem ${n}`}
                    aria-invalid={!!err("descripcion")}
                    className={campoBase}
                  />
                </Celda>
                <Celda etiqueta="Marca (opcional)" className="col-span-2 sm:col-span-1 lg:col-span-1">
                  <input name="item_marca" value={f.marca} onChange={(ev) => cambiar(f.k, "marca", ev.target.value)} maxLength={60} aria-label={`Marca del ítem ${n} (opcional)`} className={campoBase} />
                </Celda>
                <Celda etiqueta="Cantidad" error={err("cantidad")}>
                  <input
                    name="item_cantidad"
                    inputMode="decimal"
                    value={f.cantidad}
                    onChange={(ev) => cambiar(f.k, "cantidad", ev.target.value)}
                    aria-label={`Cantidad del ítem ${n}`}
                    aria-invalid={!!err("cantidad")}
                    className={campoBase}
                  />
                </Celda>
                <Celda etiqueta="Unidad">
                  <select name="item_unidad" value={f.unidad} onChange={(ev) => cambiar(f.k, "unidad", ev.target.value)} aria-label={`Unidad del ítem ${n}`} className={campoBase}>
                    {UNIDADES.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </Celda>
                <Celda etiqueta="Precio unit. ($)" error={err("precio")}>
                  <input
                    name="item_precio"
                    inputMode="decimal"
                    placeholder="0,00"
                    value={f.precio}
                    onChange={(ev) => cambiar(f.k, "precio", ev.target.value)}
                    aria-label={`Precio unitario del ítem ${n}, en dólares`}
                    aria-invalid={!!err("precio")}
                    className={campoBase}
                  />
                </Celda>
                <div className="flex min-h-11 items-center justify-between gap-2 text-sm lg:justify-end">
                  <span className="text-ink/60 lg:hidden">Total</span>
                  <output className="font-semibold tabular-nums" aria-label={`Total del ítem ${n}`}>
                    {tf === null ? "—" : fDinero(tf)}
                  </output>
                </div>
                <div className="flex items-start justify-end">
                  <button
                    type="button"
                    onClick={() => quitar(f.k)}
                    className="grid size-11 place-items-center rounded-xl text-ink/60 hover:bg-sand hover:text-[#b42318]"
                    aria-label={`Quitar el ítem ${n}`}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
        <button type="button" onClick={agregar} className={cn(claseBoton("suave", true), "mt-3")}>
          <Plus className="size-4" aria-hidden /> Agregar ítem
        </button>
      </section>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <section className="grid content-start gap-4 rounded-2xl border border-line bg-white p-4 shadow-rest sm:p-5">
          <Campo etiqueta="Validez (días)" error={e.validezDias}>
            <input name="validezDias" inputMode="numeric" value={validez} onChange={(ev) => setValidez(ev.target.value)} aria-invalid={!!e.validezDias} className={cn(campoBase, "max-w-32")} />
          </Campo>
          <Campo etiqueta="Condiciones" opcional ayuda="Forma de pago, plazo de entrega, qué incluye y qué no. Aparecen en la cotización impresa y en el mensaje.">
            <textarea name="condiciones" rows={4} maxLength={1500} value={condiciones} onChange={(ev) => setCondiciones(ev.target.value)} className={campoBase} />
          </Campo>
        </section>
        <section aria-label="Totales" className="grid content-start gap-2 rounded-2xl border border-line bg-white p-4 shadow-rest sm:p-5">
          <Linea texto="Subtotal" valor={fDinero(t.subtotal)} />
          <label className="flex items-center justify-between gap-3 text-sm">
            <span className="text-ink/70">Descuento ($)</span>
            <input
              name="descuento"
              inputMode="decimal"
              placeholder="0,00"
              value={descuento}
              onChange={(ev) => setDescuento(ev.target.value)}
              aria-invalid={!!e.descuento}
              className={cn(campoBase, "max-w-32 text-right")}
            />
          </label>
          {e.descuento && <p className="text-right text-[0.8rem] font-medium text-[#b42318]">{e.descuento}</p>}
          <label className="flex items-center justify-between gap-3 text-sm">
            <span className="text-ink/70">IVA (%)</span>
            <input name="ivaPct" inputMode="decimal" value={ivaPct} onChange={(ev) => setIvaPct(ev.target.value)} aria-invalid={!!e.ivaPct} className={cn(campoBase, "max-w-24 text-right")} />
          </label>
          {e.ivaPct && <p className="text-right text-[0.8rem] font-medium text-[#b42318]">{e.ivaPct}</p>}
          <Linea texto="IVA" valor={fDinero(t.iva)} />
          <div className="mt-1 flex items-baseline justify-between border-t border-line pt-3">
            <span className="font-semibold">Total</span>
            <output className="font-wide text-2xl font-extrabold tabular-nums">{fDinero(t.total)}</output>
          </div>
        </section>
      </div>

      <div className="flex flex-wrap gap-2">
        <Boton variante="primario" disabled={guardando}>
          {guardando ? "Guardando…" : "Guardar borrador"}
        </Boton>
        <Link href={volver} className={claseBoton("suave")}>
          Cancelar
        </Link>
      </div>
    </form>
  );
}

function Celda({ etiqueta, error, className, children }: { etiqueta: string; error?: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("grid gap-1", className)}>
      <span aria-hidden className="text-[0.78rem] font-semibold text-ink/60 lg:hidden">
        {etiqueta}
      </span>
      {children}
      {error && <span className="text-[0.78rem] font-medium text-[#b42318]">{error}</span>}
    </div>
  );
}

function Linea({ texto, valor }: { texto: string; valor: string }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-ink/70">{texto}</span>
      <span className="font-semibold tabular-nums">{valor}</span>
    </div>
  );
}
