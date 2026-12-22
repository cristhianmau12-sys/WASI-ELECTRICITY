/** Cable que baja por el inicio: la corriente avanza con el scroll y enciende cada sección. Solo CSS (ventas.css). */
export function Hilo({ claro }: { claro?: boolean }) {
  return (
    <div aria-hidden className={claro ? "hilo hilo-claro" : "hilo"}>
      <div><i /><b /></div>
    </div>
  );
}
