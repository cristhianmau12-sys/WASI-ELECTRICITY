import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { resumenHoy } from "@/lib/electroflow/domain";
import { exigirSesion, repositorio } from "@/lib/electroflow/server";
import { fDiaLargo, horaLocal } from "@/lib/electroflow/formato";
import { Aviso, Cargando, Encabezado, Enlace, Tarjeta, Vacio } from "@/components/panel/ui";
import { FilaSolicitud } from "@/components/panel/Filas";

export const metadata: Metadata = { title: "Hoy" };

export default function HoyPage() {
  return (
    <Suspense fallback={<Cargando />}>
      <Hoy />
    </Suspense>
  );
}

async function Hoy() {
  await exigirSesion();
  const repo = repositorio();
  const [clientes, solicitudes] = await Promise.all([repo.listarClientes(), repo.listarSolicitudes()]);
  const ahora = new Date();
  const r = resumenHoy(solicitudes, clientes, ahora);
  const porId = new Map(clientes.map((c) => [c.id, c]));
  const h = horaLocal(ahora);
  const kpis = [
    { texto: "Solicitudes nuevas", valor: r.nuevas.length, nota: "sin responder", href: "/panel/solicitudes?estado=Nueva", tono: "text-wasi-deep" },
    { texto: "Solicitudes abiertas", valor: r.abiertas, nota: "en curso", href: "/panel/solicitudes", tono: "" },
    { texto: "Recibidas en 7 días", valor: r.semana, nota: "todos los canales", href: "/panel/solicitudes?estado=Todas", tono: "" },
    { texto: "Clientes", valor: r.clientes, nota: "activos", href: "/panel/clientes", tono: "" },
  ];
  return (
    <>
      <Encabezado
        titulo={h < 12 ? "Buenos días" : h < 19 ? "Buenas tardes" : "Buenas noches"}
        bajada={<span className="first-letter:uppercase">{fDiaLargo(ahora)}. Esto es lo que necesita tu atención.</span>}
        acciones={
          // En el celular, "Nueva" ya está en la barra inferior.
          <div className="hidden lg:block">
            <Enlace href="/panel/solicitudes/nueva" variante="primario">
              <Plus className="size-4" aria-hidden /> Nueva solicitud
            </Enlace>
          </div>
        }
      />
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((k) => (
          <Link key={k.texto} href={k.href} className="rounded-2xl border border-line bg-white p-4 shadow-rest hover:border-casa">
            <div className="text-sm text-ink/65">{k.texto}</div>
            <div className={`mt-1 font-wide text-3xl font-extrabold ${k.tono}`}>{k.valor}</div>
            <div className="text-[0.8rem] text-ink/60">{k.nota}</div>
          </Link>
        ))}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
        <Tarjeta titulo="Solicitudes sin responder" extra={r.nuevas.length}>
          {r.nuevas.length ? (
            <ul>
              {r.nuevas.map((s) => (
                <FilaSolicitud key={s.codigo} s={s} c={porId.get(s.clienteId)} />
              ))}
            </ul>
          ) : (
            <Vacio>Todas las solicitudes tienen respuesta.</Vacio>
          )}
          {r.sinTelefono.length > 0 && (
            <div className="mt-3">
              <Aviso>
                <strong>
                  {r.sinTelefono.length} {r.sinTelefono.length === 1 ? "solicitud" : "solicitudes"} sin teléfono.
                </strong>{" "}
                No se puede comprobar si el cliente ya existe: revisa la ficha antes de responder.
              </Aviso>
            </div>
          )}
        </Tarjeta>
        <Tarjeta titulo="Visitas agendadas" extra={r.visitas.length}>
          {r.visitas.length ? (
            <ul>
              {r.visitas.map((s) => (
                <FilaSolicitud key={s.codigo} s={s} c={porId.get(s.clienteId)} />
              ))}
            </ul>
          ) : (
            <Vacio>No hay visitas agendadas.</Vacio>
          )}
        </Tarjeta>
      </div>
    </>
  );
}
