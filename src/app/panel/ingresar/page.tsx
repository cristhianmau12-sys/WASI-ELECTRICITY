import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { WasiHouse } from "@/components/ui/Logo";
import { FormIngreso } from "@/components/panel/FormIngreso";
import { Aviso } from "@/components/panel/ui";
import { CLAVE_DEMO, faltantes, modo } from "@/lib/electroflow/server";

export const metadata: Metadata = { title: "Ingresar" };

export default function IngresarPage() {
  return (
    <div className="grid min-h-dvh place-items-center bg-ink bg-[radial-gradient(900px_420px_at_50%_-10%,rgba(232,95,44,0.28),transparent)] px-4 py-10">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-float sm:p-8">
        <div className="flex items-center gap-3">
          <WasiHouse className="h-9 w-auto" />
          <div className="leading-none">
            <div className="font-wide text-2xl font-extrabold text-wasi">WASI</div>
            <div className="mt-1 text-xs text-ink/60">ElectroFlow</div>
          </div>
        </div>
        <h1 className="mt-6 font-wide text-2xl font-extrabold">Ingresar al panel</h1>
        <p className="mb-5 mt-1 text-sm text-ink/65">Acceso solo para el responsable del negocio.</p>
        <Suspense fallback={<div className="h-40 animate-pulse rounded-xl bg-sand" />}>
          <Acceso />
        </Suspense>
      </div>
    </div>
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
