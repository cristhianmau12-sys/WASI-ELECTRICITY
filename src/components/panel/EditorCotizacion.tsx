"use client";

import { Toast } from "./Visibilidad";
import { useAccion } from "./useAccion";

import { useId, useState, useTransition } from "react";
import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import { ITEM_TIPOS, UNIDADES, itemDeProducto, sugerirProductos, type Producto, aCentavos, aCentesimas, calcularTotales, fDinero } from "@/lib/electroflow/domain";
import { guardarCotizacionAccion, guardarItemComoProducto, type Estado } from "@/app/panel/acciones";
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
  whatsapp = false,
  productos,
  categorias,
  solicitud,
  id,
  aviso,
  inicial,
  volver,
}: {
  whatsapp?: boolean;
  productos: Producto[];
  categorias: { slug: string; name: string }[];
  solicitud?: string;
  id?: string;
  /** Texto sobre lo que pasará al guardar (por ejemplo, que se crea la versión 2). */
  aviso?: string;
  inicial: InicialEditor;
  volver: string;
}) {
  const [res, accion, guardando] = useAccion(guardarCotizacionAccion, null);
  const [consulta, setConsulta] = useState("");
  const [nuevos, setNuevos] = useState<Producto[]>([]);
  const disponibles = [...productos, ...nuevos];
  const sugerencias = consulta.trim() ? sugerirProductos(disponibles, consulta)
    : disponibles.filter(p => p.visible && p.precioCentavos !== undefined).slice(0, 4);
  const [conflicto, avisar] = useState("");
  const [titulo, setTitulo] = useState(inicial.titulo);
  const [filas, setFilas] = useState<(FilaEditor & { k: number; deCatalogo?: boolean })[]>(() =>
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
  const libre = filas.findIndex((f) => f.tipo === "Producto" && !f.descripcion && !f.marca && !f.precio && f.cantidad === "1" && f.unidad === "u");
  const lleno = filas.length >= 60 && libre < 0;
  function incluir(producto: Producto) {
    const vacia = filas.length === 1 && libre === 0;
    if (producto.ivaPct !== undefined && !vacia && producto.ivaPct !== Number(ivaPct.replace(",", "."))) {
      avisar("Este producto usa otro IVA. Prepara una cotización separada o revisa el porcentaje general.");
      return;
    }
    avisar("");
    if (!titulo.trim()) setTitulo(producto.nombre);
    if (vacia && producto.ivaPct !== undefined) setIvaPct(String(producto.ivaPct));
    setFilas((actuales) => {
      const item = { ...itemDeProducto(producto), deCatalogo: true };
      if (libre >= 0) return actuales.map((f, i) => i === libre ? { ...item, k: f.k } : f);
      if (actuales.length >= 60) return actuales;
      return [...actuales, { ...item, k: Math.max(...actuales.map((f) => f.k)) + 1 }];
    });
    setConsulta("");
  }
  const [quitada, recordar] = useState<{fila: typeof filas[number]; indice: number}>();
  function quitar(k: number) {
    const indice = filas.findIndex(f => f.k === k);
    recordar({fila: filas[indice], indice});
    setFilas(filas.length > 1 ? filas.filter(f => f.k !== k) : [{ ...filaVacia(), k: k+1 }]);
  }
  function restaurar() {
    if (!quitada || lleno) return;
    const copia = [...filas];
    if (libre >= 0) copia.splice(libre, 1);
    copia.splice(quitada.indice, 0, { ...quitada.fila, k: Math.max(-1,...filas.map(f => f.k))+1 });
    setFilas(copia);
    recordar(undefined);
  }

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
      {quitada && !lleno && <Toast texto="Ítem quitado" cerrar={() => recordar(undefined)} deshacer={restaurar} />}
      {id && <input type="hidden" name="id" value={id} />}
      {solicitud && <input type="hidden" name="solicitud" value={solicitud} />}
      {res?.error && <Aviso tono="error">{res.error}</Aviso>}
      {aviso && <Aviso>{aviso}</Aviso>}

      <section className="grid gap-4 rounded-2xl border border-line bg-white p-4 shadow-rest sm:p-5">
        <Campo etiqueta="Título de la cotización" error={e.titulo} ayuda="Si lo dejas vacío se completa con el primer producto.">
          <input name="titulo" value={titulo} onChange={(ev) => setTitulo(ev.target.value)} maxLength={120} aria-invalid={!!e.titulo} className={campoBase} />
        </Campo>
      </section>

      <section aria-labelledby={`${idBase}-items`} className="rounded-2xl border border-line bg-white p-4 shadow-rest sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id={`${idBase}-items`} className="font-wide text-lg font-bold">
            Ítems
          </h2>
          <span className="text-sm text-ink/70">Precios en dólares, sin IVA</span>
        </div>
        <div className="mb-4">
          <Campo etiqueta="Buscar productos guardados">
            <input type="search" disabled={lleno} value={consulta} placeholder="Nombre, marca o slug" className={campoBase}
              onChange={(ev) => setConsulta(ev.target.value)}
              onKeyDown={(ev) => { if (ev.key === "Enter") ev.preventDefault(); }} />
          </Campo>
          {conflicto && <Aviso tono="alerta">{conflicto}</Aviso>}
          {lleno && <Aviso>Máximo 60 ítems por cotización.</Aviso>}
          {!lleno && (consulta.trim() || sugerencias.length > 0) && (
            <div className="mt-2 max-h-64 overflow-y-auto rounded-xl border border-line">
              {!sugerencias.length && <p role="status" className="p-3 text-sm">Sin coincidencias. Puedes escribir el ítem abajo.</p>}
              {sugerencias.map((p) => (
                <button type="button" key={p.id} onClick={() => incluir(p)}
                  className="flex min-h-11 w-full items-center gap-3 border-b border-line p-3 text-left last:border-0 hover:bg-casa-tint">
                  <Plus aria-hidden className="size-4 shrink-0 text-casa" />
                  <span className="min-w-0 flex-1 break-words font-semibold">
                    {p.nombre}
                    <span className="block text-sm font-normal text-ink/65">{[p.marca, p.porConfirmar && "Por confirmar"].filter(Boolean).join(" · ")}</span>
                  </span>
                  <span className="text-sm">{p.precioCentavos === undefined ? "Sin precio" : fDinero(p.precioCentavos)} / {p.unidad || "u"} · IVA {p.ivaPct ?? ivaPct}%</span>
                </button>
              ))}
            </div>
          )}
        </div>
        {e.items && <p className="mb-2 text-sm font-medium text-[#b42318]">{e.items}</p>}
        <div
          aria-hidden
          className="hidden grid-cols-[8.5rem_minmax(0,1fr)_7rem_5rem_5.5rem_7rem_6rem_2.75rem] gap-2 px-1 pb-1 text-[0.78rem] font-semibold text-ink/70 xl:grid"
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
        <ol className="grid gap-3 xl:gap-2">
          {filas.map((f, i) => {
            const n = i + 1;
            const err = (c: string) => e[`item.${i}.${c}`];
            const tf = totalFila(i);
            return (
              <li
                key={f.k}
                className="grid grid-cols-2 gap-2 rounded-xl border border-line p-3 xl:grid-cols-[8.5rem_minmax(0,1fr)_7rem_5rem_5.5rem_7rem_6rem_2.75rem] xl:items-start xl:border-0 xl:p-0"
              >
                <Celda etiqueta="Tipo" className="col-span-2 sm:col-span-1 xl:col-span-1">
                  <select name="item_tipo" value={f.tipo} onChange={(ev) => cambiar(f.k, "tipo", ev.target.value)} aria-label={`Tipo del ítem ${n}`} className={campoBase}>
                    {ITEM_TIPOS.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </Celda>
                <Celda etiqueta="Descripción" error={err("descripcion")} className="col-span-2 xl:col-span-1">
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
                <Celda etiqueta="Marca (opcional)" className="col-span-2 sm:col-span-1 xl:col-span-1">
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
                <div className="flex min-h-11 items-center justify-between gap-2 text-sm xl:justify-end">
                  <span className="text-ink/70 xl:hidden">Total</span>
                  <output className="font-semibold tabular-nums" aria-label={`Total del ítem ${n}`}>
                    {tf === null ? "—" : fDinero(tf)}
                  </output>
                </div>
                <div className="flex items-start justify-end">
                  <button
                    type="button"
                    onClick={() => quitar(f.k)}
                    className="grid size-11 place-items-center rounded-xl text-ink/70 hover:bg-sand hover:text-[#b42318]"
                    aria-label={`Quitar el ítem ${n}`}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </div>
                {f.tipo === "Producto" && !f.deCatalogo && f.descripcion.trim() && (
                  <GuardarItem ivaPct={ivaPct} fila={f} categorias={categorias} alGuardar={(p) => setNuevos((lista) => [...lista, p])} />
                )}
              </li>
            );
          })}
        </ol>
        <button type="button" onClick={agregar} disabled={filas.length >= 60} className={cn(claseBoton("suave", true), "mt-3")}>
          <Plus className="size-4" aria-hidden /> Agregar ítem
        </button>
      </section>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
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
        {whatsapp && <Boton disabled={guardando} name="destino" value="whatsapp" className="bg-ef-ok-bg text-ef-ok">Guardar y abrir WhatsApp</Boton>}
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
      <span aria-hidden className="text-[0.78rem] font-semibold text-ink/70 xl:hidden">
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

function GuardarItem({ fila, categorias, alGuardar, ivaPct }: {
  ivaPct: string;
  fila: FilaEditor;
  categorias: { slug: string; name: string }[];
  alGuardar: (p: Producto) => void;
}) {
  const [abierto, setAbierto] = useState(false);
  const [categoria, setCategoria] = useState("");
  const [error, setError] = useState("");
  const [confirmada, confirmar] = useState(false);
  const [guardado, setGuardado] = useState("");
  const [pendiente, iniciar] = useTransition();

  function guardar() {
    setError("");
    iniciar(async () => {
      const resultado = await guardarItemComoProducto({ ...fila, marca: confirmada ? fila.marca : "", categoria, ivaPct }).catch(() => null);
      if (!resultado) { setError("Comprueba si se guardó antes de reintentar."); return; }
      if (resultado.producto) {
        alGuardar(resultado.producto);
        setGuardado(resultado.producto.nombre);
      } else {
        setError(resultado.error);
      }
    });
  }

  return (
    <div className="col-span-full">
      {guardado ? <Aviso tono="ok">Producto guardado: {guardado}</Aviso> : abierto ? (
        <div className="grid gap-2 rounded-xl bg-paper p-3">
          <Campo etiqueta="Categoría del producto" ayuda="Se guardará el precio unitario sin IVA. La ficha quedará visible y por confirmar.">
            <select className={campoBase} value={categoria} onChange={(e) => setCategoria(e.target.value)}>
              <option value="">Elige una categoría</option>
              {categorias.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </Campo>
          {fila.marca && <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" checked={confirmada} onChange={e => confirmar(e.target.checked)} />
            Confirmo la marca {fila.marca} para la lista de precios
          </label>}
          {error && <Aviso tono="error">{error}</Aviso>}
          <div className="flex flex-wrap gap-2">
            <Boton type="button" disabled={!categoria || pendiente} onClick={guardar}>{pendiente ? "Guardando…" : "Guardar producto"}</Boton>
            <Boton type="button" variante="suave" disabled={pendiente} onClick={() => setAbierto(false)}>Cancelar</Boton>
          </div>
        </div>
      ) : (
        <Boton type="button" variante="suave" chico onClick={() => setAbierto(true)}>Guardar este ítem como producto</Boton>
      )}
    </div>
  );
}
