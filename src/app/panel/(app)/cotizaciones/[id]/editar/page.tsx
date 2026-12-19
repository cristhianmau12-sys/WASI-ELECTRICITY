import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { ESTADOS_CON_VERSION, vigentes } from "@/lib/electroflow/domain";
import { exigirSesion, repositorio } from "@/lib/electroflow/server";
import { Aviso, Cargando, Codigo, Encabezado } from "@/components/panel/ui";
import { categories } from "@/data/catalog";
import { EditorCotizacion } from "@/components/panel/EditorCotizacion";

export const metadata: Metadata = { title: "Editar cotización" };

const aTexto = (cent: number) => (cent / 100).toFixed(2).replace(".", ",");

export default function EditarCotizacionPage(props: PageProps<"/panel/cotizaciones/[id]/editar">) {
  return (
    <Suspense fallback={<Cargando filas={3} />}>
      <Contenido {...props} />
    </Suspense>
  );
}

async function Contenido({ params, searchParams }: PageProps<"/panel/cotizaciones/[id]/editar">) {
  await exigirSesion();
  const id = decodeURIComponent((await params).id);
  const c = vigentes((await repositorio().listarCotizaciones()).filter((x) => x.id === id))[0];
  if (!c) notFound();
  const volver = `/panel/cotizaciones/${id}`;
  const duplicar = (await searchParams).duplicar === "1";
  const editable = duplicar || c.estado === "Borrador" || ESTADOS_CON_VERSION.includes(c.estado);
  return (
    <div className="mx-auto max-w-6xl">
      <Link href={volver} className="mb-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-casa">
        <ArrowLeft className="size-4" aria-hidden /> Volver a la cotización
      </Link>
      <Encabezado
        titulo={duplicar ? "Duplicar cotización" : c.estado === "Borrador" ? "Editar borrador" : `Nueva versión (v${c.version + 1})`}
        bajada={
          <>
            <Codigo>{c.id}</Codigo> · solicitud <Codigo>{c.solicitudCodigo}</Codigo>
          </>
        }
      />
      {editable ? (
        <EditorCotizacion
          productos={await repositorio().listarProductos()}
          categorias={categories.map(({ slug, name }) => ({ slug, name }))}
          id={duplicar ? undefined : c.id}
          solicitud={duplicar ? c.solicitudCodigo : undefined}
          volver={volver}
          aviso={
            duplicar ? "Se guardará con un código nuevo para el mismo pedido." : c.estado === "Borrador"
              ? undefined
              : `Esta cotización ya se envió. Al guardar se crea la versión ${c.version + 1} en borrador; la versión ${c.version} queda como registro de lo que vio el cliente.`
          }
          inicial={{
            titulo: c.titulo,
            items: c.items.map((i) => ({
              tipo: i.tipo,
              descripcion: i.descripcion,
              marca: i.marca,
              cantidad: String(i.cantidad).replace(".", ","),
              unidad: i.unidad,
              precio: aTexto(i.precioUnit),
            })),
            descuento: c.descuento ? aTexto(c.descuento) : "",
            ivaPct: String(c.ivaPct).replace(".", ","),
            validezDias: String(c.validezDias),
            condiciones: c.condiciones,
          }}
        />
      ) : (
        <Aviso tono="alerta">Una cotización {c.estado.toLowerCase()} ya no se modifica.</Aviso>
      )}
    </div>
  );
}
