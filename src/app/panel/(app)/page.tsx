import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { ESTADOS_ESPERANDO, agenda, diaLocal, pasoLaValidez, resumenHoy, tableroTrabajos, vigentes } from "@/lib/electroflow/domain";
import { exigirSesion, repositorio } from "@/lib/electroflow/server";
import { fDiaLargo, horaLocal } from "@/lib/electroflow/formato";
import { Aviso, Cargando, Encabezado, Enlace, Tarjeta, Vacio } from "@/components/panel/ui";
import { FilaCotizacion, FilaSolicitud, FilaTrabajo } from "@/components/panel/Filas";
import { FilaSeguimiento } from "@/components/panel/Seguimientos";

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
  const [clientes, solicitudes, todas, seguimientos, trabajos] = await Promise.all([
    repo.listarClientes(),
    repo.listarSolicitudes(),
    repo.listarCotizaciones(),
    repo.listarSeguimientos(),
    repo.listarTrabajos(),
  ]);
  const ahora = new Date();
  const hoy = diaLocal(ahora);
  const r = resumenHoy(solicitudes, clientes, ahora);
  const ag = agenda(seguimientos, ahora);
  const contactar = [...ag.vencidos, ...ag.deHoy];
  const cots = vigentes(todas);
  const porEnviar = cots.filter((c) => c.estado === "Borrador");
  const vencidas = cots.filter((c) => pasoLaValidez(c, ahora));
  const esperando = cots.filter((c) => ESTADOS_ESPERANDO.includes(c.estado));
  const tb = tableroTrabajos(trabajos, ahora);
  const porId = new Map(clientes.map((c) => [c.id, c]));
  const h = horaLocal(ahora);
  const kpis = [
    { texto: "Solicitudes nuevas", valor: r.nuevas.length, nota: "sin responder", href: "/panel/solicitudes?estado=Nueva", tono: "text-wasi-deep" },
    {
      texto: "Contactar hoy",
      valor: contactar.length,
      nota: ag.vencidos.length ? `${ag.vencidos.length} atrasados` : "seguimientos",
      href: "/panel/agenda",
      tono: ag.vencidos.length ? "text-wasi-deep" : "",
    },
    { texto: "Cotizaciones", valor: esperando.length, nota: "esperando respuesta", href: "/panel/cotizaciones", tono: "" },
    {
      texto: "Trabajos esta semana",
      valor: tb.semana.length,
      nota: tb.atrasados.length ? `${tb.atrasados.length} atrasados` : `${tb.sinProgramar} por programar`,
      href: "/panel/trabajos",
      tono: tb.atrasados.length ? "text-wasi-deep" : "",
    },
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
        <Tarjeta titulo="Contactar hoy" extra={contactar.length} className="lg:col-span-2">
          {contactar.length ? (
            <ul className="divide-y divide-line">
              {contactar.map((s) => (
                <FilaSeguimiento key={s.id} s={s} hoy={hoy} cliente={porId.get(s.clienteId)} />
              ))}
            </ul>
          ) : (
            <Vacio>
              Nada pendiente para hoy.{" "}
              {ag.proximos[0] && (
                <Link href="/panel/agenda" className="font-semibold text-casa underline-offset-2 hover:underline">
                  Ver próximos seguimientos
                </Link>
              )}
            </Vacio>
          )}
        </Tarjeta>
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
        <Tarjeta titulo="Cotizaciones que piden acción" extra={porEnviar.length + vencidas.length}>
          {porEnviar.length + vencidas.length ? (
            <ul>
              {porEnviar.map((c) => (
                <FilaCotizacion key={c.id} c={c} cliente={porId.get(c.clienteId)} />
              ))}
              {vencidas.map((c) => (
                <FilaCotizacion key={c.id} c={c} cliente={porId.get(c.clienteId)} vencio />
              ))}
            </ul>
          ) : (
            <Vacio>No hay borradores por enviar ni cotizaciones vencidas.</Vacio>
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
        <Tarjeta titulo="Trabajos de esta semana" extra={tb.semana.length}>
          {tb.semana.length ? (
            <ul>
              {tb.semana.map((t) => (
                <FilaTrabajo key={t.id} t={t} cliente={porId.get(t.clienteId)} hoy={hoy} />
              ))}
            </ul>
          ) : (
            <Vacio>
              Nada programado en los próximos 7 días.{" "}
              {tb.sinProgramar > 0 && (
                <Link href="/panel/trabajos" className="font-semibold text-casa underline-offset-2 hover:underline">
                  {tb.sinProgramar === 1 ? "Hay 1 por programar" : `Hay ${tb.sinProgramar} por programar`}
                </Link>
              )}
            </Vacio>
          )}
        </Tarjeta>
      </div>
    </>
  );
}
