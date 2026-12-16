import { fDinero, type Cotizacion } from "@/lib/electroflow/domain";

/** Ítems y totales de una cotización (pantalla e impresión). */
export function TablaItems({ c }: { c: Cotizacion }) {
  const cant = (n: number) => String(n).replace(".", ",");
  return (
    // En celular la cantidad y el precio unitario van debajo de la descripción: así el total
    // de cada línea y los totales quedan a la vista sin deslizar de costado.
    <div>
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">Ítems de la cotización {c.id}</caption>
        <thead>
          <tr className="border-b border-line text-left text-[0.78rem] text-ink/60">
            <th scope="col" className="py-2 pr-2 font-semibold">Descripción</th>
            <th scope="col" className="hidden px-2 py-2 text-right font-semibold sm:table-cell print:table-cell">Cantidad</th>
            <th scope="col" className="hidden px-2 py-2 text-right font-semibold sm:table-cell print:table-cell">Precio unit.</th>
            <th scope="col" className="py-2 pl-2 text-right font-semibold">Total</th>
          </tr>
        </thead>
        <tbody>
          {c.items.length ? (
            c.items.map((i) => (
              <tr key={i.orden} className="border-b border-line/70 align-top">
                <td className="py-2 pr-2">
                  {i.descripcion}
                  {(i.marca || i.tipo !== "Producto") && (
                    <span className="block text-[0.78rem] text-ink/60">{[i.tipo !== "Producto" && i.tipo, i.marca].filter(Boolean).join(" · ")}</span>
                  )}
                  <span className="block text-[0.78rem] tabular-nums text-ink/70 sm:hidden print:hidden">
                    {cant(i.cantidad)} {i.unidad} × {fDinero(i.precioUnit)}
                  </span>
                </td>
                <td className="hidden whitespace-nowrap px-2 py-2 text-right tabular-nums sm:table-cell print:table-cell">
                  {cant(i.cantidad)} {i.unidad}
                </td>
                <td className="hidden whitespace-nowrap px-2 py-2 text-right tabular-nums sm:table-cell print:table-cell">{fDinero(i.precioUnit)}</td>
                <td className="whitespace-nowrap py-2 pl-2 text-right font-semibold tabular-nums">{fDinero(i.total)}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={4} className="py-4 text-center text-ink/60">
                Todavía no tiene ítems.
              </td>
            </tr>
          )}
        </tbody>
        <tfoot className="tabular-nums">
          <tr>
            <td colSpan={2} aria-hidden className="hidden sm:table-cell print:table-cell" />
            <th scope="row" className="pt-3 pr-2 text-right font-normal text-ink/70">Subtotal</th>
            <td className="pt-3 pl-2 text-right">{fDinero(c.subtotal)}</td>
          </tr>
          {c.descuento > 0 && (
            <tr>
              <td colSpan={2} aria-hidden className="hidden sm:table-cell print:table-cell" />
            <th scope="row" className="pr-2 text-right font-normal text-ink/70">Descuento</th>
              <td className="pl-2 text-right">−{fDinero(c.descuento)}</td>
            </tr>
          )}
          <tr>
            <td colSpan={2} aria-hidden className="hidden sm:table-cell print:table-cell" />
            <th scope="row" className="pr-2 text-right font-normal text-ink/70">IVA {String(c.ivaPct).replace(".", ",")} %</th>
            <td className="pl-2 text-right">{fDinero(c.iva)}</td>
          </tr>
          <tr>
            <td colSpan={2} aria-hidden className="hidden sm:table-cell print:table-cell" />
            <th scope="row" className="pt-1 pr-2 text-right text-base">Total</th>
            <td className="pt-1 pl-2 text-right font-wide text-lg font-extrabold">{fDinero(c.total)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
