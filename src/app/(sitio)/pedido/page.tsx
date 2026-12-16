import { PageHero } from "@/components/ui/PageHero";
import { SigueTuPedido } from "@/components/pedido/SigueTuPedido";
import { withSeo } from "@/lib/seo";

export const metadata = {
  ...withSeo({
  title: "Sigue tu pedido",
  description: "Consulta el avance de tu solicitud con tu código WASI y los últimos 4 dígitos de tu teléfono.",
  alternates: { canonical: "/pedido" },
  }),
  // Página de consulta personal: no aporta nada en buscadores.
  robots: { index: false, follow: true },
};

/**
 * "Sigue tu pedido": el cliente consulta el avance con su código WASI-XXXXX y
 * los últimos 4 dígitos de su teléfono. Sin cuentas ni contraseñas.
 * La consulta va a /api/pedido (ver src/lib/electroflow/domain.ts, consultarPedido).
 */
export default function PedidoPage() {
  return (
    <>
      <PageHero
        eyebrow="Sigue tu pedido"
        title="¿Cómo va"
        accent="tu solicitud?"
        intro="Escribe el código que recibiste al consultarnos (empieza con WASI) y los últimos 4 dígitos de tu teléfono."
        crumbs={[{ href: "/pedido", label: "Sigue tu pedido" }]}
      />
      <section className="bg-paper py-14 sm:py-16">
        <div className="mx-auto max-w-2xl px-5 sm:px-8">
          <SigueTuPedido />
        </div>
      </section>
    </>
  );
}
