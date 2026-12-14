import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { business } from "@/data/business";

export const metadata: Metadata = {
  title: "Aviso de privacidad",
  description: `Cómo ${business.name} usa los datos que dejas al pedir una cotización o hacer una consulta.`,
  alternates: { canonical: "/privacidad" },
};

/**
 * Aviso de privacidad (Ley Orgánica de Protección de Datos Personales del
 * Ecuador). pendiente: que el propietario revise el texto antes de publicar.
 */
export default function PrivacyPage() {
  const h = "mt-10 font-heading text-xl font-bold";
  return (
    <>
      <PageHero
        eyebrow="Privacidad"
        title="Tus datos,"
        accent="solo para atenderte."
        intro="Qué datos pedimos cuando consultas o cotizas en esta página, para qué los usamos y cómo puedes pedir que los borremos."
        crumbs={[{ href: "/privacidad", label: "Aviso de privacidad" }]}
      />
      <section className="bg-paper py-16">
        <article className="mx-auto max-w-3xl px-5 leading-relaxed text-ink/80 sm:px-8">
          <h2 className={h}>Quién es responsable</h2>
          <p className="mt-3">
            {business.name}, {business.address.street}, {business.address.city}, {business.address.region},{" "}
            {business.address.country}. Correo: <a className="font-semibold underline" href={`mailto:${business.email}`}>{business.email}</a>.
          </p>

          <h2 className={h}>Qué datos pedimos</h2>
          <ul className="mt-3 list-disc space-y-1 pl-6">
            <li>Tu nombre y tu comunidad o sector.</li>
            <li>Un teléfono adicional, solo si decides darlo.</li>
            <li>Lo que pides: productos, servicio o datos de tu proyecto solar.</li>
            <li>Desde dónde llegaste a la página (por ejemplo Google, Facebook o un código QR) y la página desde la que enviaste la solicitud.</li>
          </ul>
          <p className="mt-3">Tu número de WhatsApp lo vemos cuando nos escribes por ese medio.</p>

          <h2 className={h}>Para qué los usamos</h2>
          <p className="mt-3">
            Para responder tu consulta, preparar tu cotización, coordinar la entrega o la visita técnica y darle seguimiento a tu
            pedido. No vendemos ni compartimos tus datos con terceros para publicidad.
          </p>

          <h2 className={h}>Dónde se guardan</h2>
          <p className="mt-3">
            Cada solicitud se registra con un código (por ejemplo WASI-7K3QH) en una hoja de cálculo privada del negocio en
            Google. Si aceptas &quot;Recordar mis datos&quot;, tu nombre y comunidad también quedan guardados en tu propio teléfono
            para no escribirlos otra vez; puedes borrarlos con &quot;Cambiar mis datos&quot;.
          </p>

          <h2 className={h}>Estadísticas de visitas</h2>
          <p className="mt-3">
            Podemos medir cuántas personas visitan la página y cuántas piden una cotización con Google Analytics y el píxel de
            Meta. A esas herramientas no les enviamos tu nombre, teléfono ni mensaje.
          </p>

          <h2 className={h}>Tus derechos</h2>
          <p className="mt-3">
            Puedes pedir ver, corregir o eliminar tus datos, u oponerte a su uso, escribiendo a{" "}
            <a className="font-semibold underline" href={`mailto:${business.email}`}>{business.email}</a> con el código de tu
            solicitud. Guardamos las solicitudes mientras sean útiles para atenderte y darte garantía o mantenimiento.
          </p>
        </article>
      </section>
    </>
  );
}
