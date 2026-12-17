"use client";

import { Printer } from "lucide-react";
import { claseBoton } from "./ui";

export function BotonImprimir() {
  return (
    <button type="button" onClick={() => window.print()} className={claseBoton("primario")}>
      <Printer className="size-4" aria-hidden /> Imprimir o guardar PDF
    </button>
  );
}
