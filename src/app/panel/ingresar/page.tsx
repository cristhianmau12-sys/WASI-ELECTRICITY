import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Circuito, Letrero } from "@/components/panel/Marca";
import { FormIngreso } from "@/components/panel/FormIngreso";
import { Aviso } from "@/components/panel/ui";
import { CLAVE_DEMO, faltantes, modo } from "@/lib/electroflow/server";

export const metadata: Metadata = { title: "Ingresar" };

export default function IngresarPage() {
  return (
    <main className="ef-ingreso grid min-h-dvh place-items-center px-4 py-8">
      <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-lift">
        <div className="relative flex items-center justify-between border-b-[6px] border-wasi bg-casa px-6 py-8 text-[1.8rem] text-white sm:px-9 sm:text-4xl">
          <Circuito />
          <Letrero />
          <span className="relative text-sm font-semibold">ElectroFlow</span>
        </div>
        <div className="p-6 sm:p-9">
          <h1 className="text-2xl font-extrabold text-casa">Ingresar al panel</h1>
          <p className="mb-6 mt-1 text-sm text-ink/75">Gestiona pedidos, cotizaciones y trabajos.</p>
          <Suspense fallback={<div className="h-40 animate-pulse rounded-xl bg-sand" />}>
            <Acceso />
          </Suspense>
        </div>
      </div>
    </main>
  );
}

/** Se resuelve al pedir la página (no al compilar): así refleja la configuración actual del servidor. */
async function Acceso() {
  await connection();
  const falta = faltantes();
  if (falta.length)
    return (
      <Aviso tono="alerta">
        El panel no está configurado en el servidor. Falta: {falta.join(", ")}. Ver docs/electroflow.md.
      </Aviso>
    );
  const demoSinClave = modo() === "demo" && !process.env.PANEL_PASSWORD_HASH;
  return <FormIngreso pista={demoSinClave ? `Modo demostración: la contraseña es «${CLAVE_DEMO}».` : undefined} />;
}
