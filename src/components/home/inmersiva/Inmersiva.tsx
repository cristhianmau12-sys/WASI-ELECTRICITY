"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { waLink } from "@/lib/whatsapp";
import { consulta, lamparas, tonos } from "./productos";
import { imagen } from "./util";
import "./inmersiva.css";

/**
 * Portada del inicio: la esquina de WASI pasa del atardecer a la noche y se enciende; al bajar se
 * entra al local y sigue la navegación de lámparas. Los textos y botones están en el HTML y la
 * primera imagen es una foto fija: el WebGL se suma después. Sin WebGL quedan imágenes fijas.
 */
export function Inmersiva() {
  const raiz = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = raiz.current!;
    let vivo = true;
    let espera = 0;
    const limpiar: (() => void)[] = [];

    // Las lámparas pesan más que la portada: se cargan al empezar a bajar o cuando el equipo está libre.
    let pedidas = false;
    const cargarLamparas = () => {
      if (pedidas) return;
      pedidas = true;
      window.clearTimeout(espera);
      window.removeEventListener("scroll", cargarLamparas);
      void import("./lamparas").then(({ iniciarLamparas }) => {
        if (vivo) limpiar.push(iniciarLamparas(el));
      });
    };
    void import("./portada").then(({ iniciarPortada }) => {
      if (!vivo) return;
      limpiar.push(
        iniciarPortada(el, () => {
          if (!vivo || pedidas) return;
          if (window.scrollY > 0) return cargarLamparas();
          window.addEventListener("scroll", cargarLamparas, { passive: true });
          espera = window.setTimeout(cargarLamparas, 5000);
        }),
      );
    });
    return () => {
      vivo = false;
      window.clearTimeout(espera);
      window.removeEventListener("scroll", cargarLamparas);
      limpiar.forEach((f) => f());
    };
  }, []);

  // La usa inmersiva.css: en la vista previa la ruta es relativa y se resuelve desde assets/static/chunks/.
  const desdeCss = process.env.NEXT_PUBLIC_REL_ASSETS === "1" ? "../../../" : "";
  const fondos = { "--inm-noche": `url("${desdeCss}${imagen("portada-noche")}")`, "--inm-casa": `url("${desdeCss}${imagen("casa-noche")}")` } as CSSProperties;

  return (
    <div ref={raiz} className="inm" style={fondos}>
      <section id="inm-portada" aria-label="Portada">
        <div id="inm-pstage">
          <picture>
            <source media="(max-aspect-ratio: 86/100)" srcSet={imagen("portada-tarde-p")} />
            {/* eslint-disable-next-line @next/next/no-img-element -- <picture> con encuadre vertical y horizontal */}
            <img id="inm-poster" src={imagen("portada-tarde-l")} alt="Recreación 3D de la esquina de WASI Electricidad en Shushufindi" fetchPriority="high" />
          </picture>
          <canvas id="inm-pgl" aria-hidden="true" />
          <div id="inm-pshade" aria-hidden="true" />
          <button type="button" id="inm-rayo" aria-pressed="true" aria-label="Encender o apagar el letrero" />
          <div id="inm-pui">
            <h1>La energía llega a casa.</h1>
            <p>Material eléctrico, iluminación LED y paneles solares en Shushufindi. Te asesoramos sin costo.</p>
            <div>
              <a className="wa" href={waLink("Hola WASI Electricidad, quisiera una cotización.")} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon /> <span>Cotizar<span className="max-sm:sr-only"> por WhatsApp</span></span>
              </a>
              <Link className="sec" href="/catalogo">
                Ver catálogo
              </Link>
            </div>
          </div>
          <p id="inm-pnote">Recreación 3D del local</p>
        </div>
      </section>

      <section id="inm-track" aria-label="Lámparas de ejemplo">
        <div id="inm-stage">
          <canvas id="inm-gl" aria-hidden="true" />
          <div className="shade" aria-hidden="true" />
          <div id="inm-hero" className="ui">
            <div className="who" aria-live="polite">
              <p className="tag">Producto de ejemplo</p>
              <h2 id="inm-pname">{lamparas[0].nombre}</h2>
              <p id="inm-pdesc">{lamparas[0].detalle}</p>
            </div>
            <Consultar />
            <div className="pick">
              <Tonos etiqueta="Tono de luz" />
              <div className="arrows">
                <button type="button" id="inm-prev" aria-label="Producto anterior">
                  <ChevronLeft />
                </button>
                <span id="inm-count">1 de {lamparas.length}</span>
                <button type="button" id="inm-next" aria-label="Producto siguiente">
                  <ChevronRight />
                </button>
              </div>
            </div>
            <button type="button" id="inm-go" aria-label="Entrar a la casa">
              <ChevronDown />
            </button>
          </div>

          <p className="cap" id="inm-cap1">
            De día, la casa
            <br />
            se ilumina sola.
          </p>
          <p className="cap" id="inm-cap2">
            Cuando cae el sol,
            <br />
            empieza lo nuestro.
          </p>
          <div className="cap end" id="inm-cap3">
            <p>Toca una lámpara.</p>
            <Tonos etiqueta="Tono de luz de toda la casa" />
          </div>

          <div id="inm-spots">
            {lamparas.map((l, i) => (
              <button type="button" key={l.nombre} data-s={i} aria-label={`Ver ${l.nombre}`} aria-pressed="false" tabIndex={-1}>
                <i />
              </button>
            ))}
          </div>

          <div id="inm-card" aria-live="polite">
            <div className="row">
              <h3 id="inm-cname">{lamparas[0].nombre}</h3>
              <button type="button" id="inm-sw" role="switch" aria-checked="true" aria-label="Encender o apagar">
                <i />
              </button>
            </div>
            <p id="inm-cdesc">{lamparas[0].detalle}</p>
            <Tonos etiqueta="Tono de luz" />
            <Consultar />
          </div>
          <p id="inm-note">Ambiente 3D ilustrativo</p>
        </div>
      </section>
    </div>
  );
}

/** lamparas.ts actualiza el enlace con el producto y el tono elegidos. */
function Consultar() {
  return (
    <a className="wa" data-wa href={consulta(0, 0)} target="_blank" rel="noopener noreferrer">
      <WhatsAppIcon /> Consultar por WhatsApp
    </a>
  );
}

function Tonos({ etiqueta }: { etiqueta: string }) {
  return (
    <div className="tones" role="group" aria-label={etiqueta}>
      {tonos.map((t, i) => (
        <button
          type="button"
          key={t.nombre}
          data-t={i}
          aria-label={`Luz ${t.nombre}`}
          aria-pressed={i === 0}
          title={`Luz ${t.nombre}`}
          style={{ "--c": t.muestra } as CSSProperties}
        />
      ))}
    </div>
  );
}
