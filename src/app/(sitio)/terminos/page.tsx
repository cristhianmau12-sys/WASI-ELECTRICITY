import Link from "next/link";
import { PageHero } from "@/components/ui/PageHero";
import { business } from "@/data/business";
import { withSeo } from "@/lib/seo";

export const metadata = withSeo({
  title: "Términos y condiciones",
  description: `Cómo funcionan las consultas, cotizaciones, entregas e instalaciones que pides en la página de ${business.name}, en Shushufindi.`,
  alternates: { canonical: "/terminos" },
});

/**
 * Términos y condiciones. Describen solo lo que la página hace hoy (catálogo y
 * cotización por WhatsApp, sin pagos). pendiente: que el propietario confirme
 * garantías, cambios, formas de pago y envíos, y que lo revise un abogado
 * antes de publicar.
 */
export default function TermsPage() {
  const h = "mt-10 font-heading text-xl font-bold";
  const a = "font-semibold underline";
  return (
    <>
      <PageHero
        eyebrow="Términos"
        title="Cuentas claras"
        accent="desde el inicio."
        intro="Qué puedes esperar cuando consultas, cotizas o pides una instalación desde esta página."
        crumbs={[{ href: "/terminos", label: "Términos y condiciones" }]}
      />
      <section className="bg-paper py-16">
        <article className="mx-auto max-w-3xl px-5 leading-relaxed text-ink/80 sm:px-8">
          <p className="text-sm text-ink/65">Última actualización: 22 de diciembre de 2026.</p>

          <h2 className={h}>Quiénes somos</h2>
          <p className="mt-3">
            Esta página es de {business.name}, {business.address.street}, {business.address.city}, {business.address.region},{" "}
            {business.address.country}. Al usarla aceptas estas condiciones.
          </p>

          <h2 className={h}>Qué puedes hacer aquí</h2>
          <p className="mt-3">
            Ver el catálogo, armar una lista y pedir una cotización o una visita técnica. La página no cobra ni recibe pagos: enviar una
            lista o una solicitud no es una compra y no te obliga a nada.
          </p>

          <h2 className={h}>Precios y disponibilidad</h2>
          <p className="mt-3">
            Que un producto aparezca en el catálogo no significa que esté en stock. El precio, los impuestos, la disponibilidad y el
            tiempo de entrega son los que te confirmamos en tu cotización, y valen por el plazo que se indique en ella. La compra queda
            acordada cuando tú aceptas la cotización y nosotros la confirmamos.
          </p>

          <h2 className={h}>Información de los productos</h2>
          <p className="mt-3">
            Las fotos e ilustraciones son de referencia y pueden variar según la marca o el lote. Las calculadoras de consumo, ahorro y
            energía solar dan resultados aproximados: el cálculo final lo hace nuestro personal al revisar tu caso.
          </p>

          <h2 className={h}>Entrega e instalación</h2>
          <p className="mt-3">
            Puedes retirar en el local. Si necesitas envío o instalación, te confirmamos antes si llegamos a tu sector, el costo y la
            fecha. Los trabajos eléctricos deben hacerlos personas calificadas; no respondemos por daños causados por instalaciones
            hechas por terceros.
          </p>

          <h2 className={h}>Garantía, cambios y devoluciones</h2>
          <p className="mt-3">
            Las condiciones de garantía y de cambio dependen del producto y te las informamos antes de que compres. Nada de lo que dice
            esta página limita los derechos que te da la Ley Orgánica de Defensa del Consumidor del Ecuador.
          </p>

          <h2 className={h}>Uso de la página</h2>
          <p className="mt-3">
            Usa datos verdaderos en tus solicitudes y no envíes mensajes automáticos ni publicidad. Los textos, fotos y el logotipo
            pertenecen a {business.name} o a sus dueños; las marcas de los productos son de sus fabricantes.
          </p>

          <h2 className={h}>Tus datos</h2>
          <p className="mt-3">
            Los tratamos como explica el{" "}
            <Link href="/privacidad" className={a}>
              aviso de privacidad
            </Link>
            .
          </p>

          <h2 className={h}>Ley aplicable y contacto</h2>
          <p className="mt-3">
            Se aplican las leyes de la República del Ecuador. Si algo no salió como esperabas, escríbenos primero a{" "}
            <a className={a} href={`mailto:${business.email}`}>
              {business.email}
            </a>{" "}
            o llámanos al{" "}
            <a className={a} href={`tel:${business.phoneE164}`}>
              {business.phoneDisplay}
            </a>
            .
          </p>
        </article>
      </section>
    </>
  );
}
