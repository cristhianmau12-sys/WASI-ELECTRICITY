import type { Metadata } from "next";
import Link from "next/link";
import { BarChart3, FileChartColumn, Package, ChevronRight, Globe, LogOut, Users, Wrench } from "lucide-react";
import { Encabezado } from "@/components/panel/ui";
import { salirAccion } from "../../acciones";

export const metadata: Metadata = { title: "Más" };

const ENLACES = [
  { href: "/panel/trabajos", texto: "Trabajos", bajada: "Pendientes, programados y en curso", Icono: Wrench },
  { href: "/panel/clientes", texto: "Clientes", bajada: "Fichas, pedidos y datos de contacto", Icono: Users },
  { href: "/panel/productos", texto: "Productos", bajada: "Editar el catálogo del panel", Icono: Package },
  { href: "/panel/indicadores", texto: "Indicadores", bajada: "Cómo va el negocio, reporte y exportación", Icono: BarChart3 },
  { href: "/panel/reporte", texto: "Reporte mensual", bajada: "Resumen mensual para imprimir o guardar en PDF", Icono: FileChartColumn },
] as const;

/** En el celular: las secciones que no entran en la barra inferior. */
export default function MasPage() {
  const fila = "flex min-h-16 items-center gap-3 px-4 py-3 hover:bg-paper";
  return (
    <>
      <Encabezado titulo="Más" />
      <nav aria-label="Más secciones" className="overflow-hidden rounded-2xl border border-line bg-white shadow-rest">
        <ul className="divide-y divide-line">
          {ENLACES.map(({ href, texto, bajada, Icono }) => (
            <li key={href}>
              <Link href={href} className={fila}>
                <span className="grid size-10 place-items-center rounded-xl bg-casa-tint text-casa">
                  <Icono className="size-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{texto}</span>
                  <span className="block text-sm text-ink/60">{bajada}</span>
                </span>
                <ChevronRight className="size-5 text-ink/40" aria-hidden />
              </Link>
            </li>
          ))}
          <li>
            <a href="/" className={fila}>
              <span className="grid size-10 place-items-center rounded-xl bg-sand text-ink/70">
                <Globe className="size-5" aria-hidden />
              </span>
              <span className="flex-1 font-semibold">Ver la web como dueño</span>
            </a>
          </li>
          <li>
            <form action={salirAccion}>
              <button className={`${fila} w-full text-left`}>
                <span className="grid size-10 place-items-center rounded-xl bg-sand text-ink/70">
                  <LogOut className="size-5" aria-hidden />
                </span>
                <span className="flex-1 font-semibold">Cerrar sesión</span>
              </button>
            </form>
          </li>
        </ul>
      </nav>
    </>
  );
}
