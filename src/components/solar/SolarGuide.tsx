"use client";

import { useRef, useState } from "react";
import { BatteryCharging, Cable, Cpu, Gauge, LayoutGrid, ShieldCheck, Wrench } from "lucide-react";
import { gsap, MQ, useGSAP } from "@/components/motion/gsap";
import { Eyebrow } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { waLink } from "@/lib/whatsapp";
import { cn } from "@/lib/cn";

/* Información general sobre sistemas solares. No incluye precios ni datos técnicos de productos sin confirmar. */

const systems = [
  {
    id: "aislado",
    name: "Aislado",
    tag: "Sin red eléctrica",
    for: "Fincas, casas alejadas o lugares donde la red no llega o se corta seguido.",
    how: "Los paneles cargan baterías durante el día y la casa usa esa energía también de noche.",
    parts: ["Paneles", "Controlador de carga", "Baterías", "Inversor", "Protecciones"],
  },
  {
    id: "red",
    name: "Conectado a la red",
    tag: "Ahorro en la planilla",
    for: "Hogares y negocios con servicio eléctrico que quieren reducir su consumo de la red.",
    how: "Lo que producen los paneles se usa en el momento; cuando no alcanza, se toma de la red.",
    parts: ["Paneles", "Inversor de red", "Protecciones", "Medición"],
  },
  {
    id: "hibrido",
    name: "Híbrido",
    tag: "Ahorro y respaldo",
    for: "Quien quiere ahorrar y además tener respaldo cuando hay cortes de luz.",
    how: "Combina la red con baterías: usa el sol, guarda energía y responde ante un corte.",
    parts: ["Paneles", "Inversor híbrido", "Baterías", "Protecciones"],
  },
];

const components = [
  { icon: LayoutGrid, name: "Paneles solares", d: "Convierten la luz del sol en electricidad. Van en el techo o en una estructura, orientados y sin sombras." },
  { icon: Gauge, name: "Controlador de carga", d: "Regula la energía que llega a las baterías para cargarlas de forma segura y alargar su vida útil." },
  { icon: BatteryCharging, name: "Baterías", d: "Guardan la energía para usarla de noche o en un corte. Deben ir en un lugar ventilado y cerca del inversor." },
  { icon: Cpu, name: "Inversor", d: "Transforma la corriente de los paneles o baterías en la corriente que usan tus equipos." },
  { icon: ShieldCheck, name: "Protecciones y tablero", d: "Breakers, fusibles y puesta a tierra que protegen la instalación y a las personas." },
  { icon: Cable, name: "Cableado y estructura", d: "Cable del calibre adecuado y una estructura firme, bien anclada y resistente al viento y la lluvia." },
];

const process = [
  { t: "Evaluación del lugar", d: "Revisamos el techo o el terreno: orientación, inclinación, sombras y resistencia de la estructura." },
  { t: "Cálculo de tu consumo", d: "Con tu planilla de luz o la lista de equipos que quieres alimentar, estimamos cuánta energía necesitas." },
  { t: "Diseño del sistema", d: "Definimos el tipo de sistema, la cantidad de paneles y si conviene sumar baterías." },
  { t: "Cotización sin costo", d: "Te enviamos la propuesta con los materiales y el trabajo incluidos." },
  { t: "Instalación", d: "Personal calificado monta la estructura, los paneles y conecta cada componente con sus protecciones." },
  { t: "Puesta en marcha", d: "Encendemos el sistema, verificamos que funcione bien y te explicamos cómo usarlo." },
];

const tips = [
  "Contrata personal calificado: una instalación mal hecha es un riesgo eléctrico.",
  "Pide y guarda las garantías de los paneles, el inversor y las baterías.",
  "Mantén los paneles limpios y sin sombras de árboles o construcciones nuevas.",
  "Programa revisiones periódicas de conexiones y protecciones con un técnico.",
];

export function SolarGuide() {
  const root = useRef<HTMLDivElement>(null);
  const [sys, setSys] = useState(systems[0].id);
  const [part, setPart] = useState(0);
  const active = systems.find((s) => s.id === sys)!;
  const Part = components[part];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          "[data-line]",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: "[data-process]", start: "top 70%", end: "bottom 60%", scrub: true },
          },
        );
        gsap.utils.toArray<HTMLElement>("[data-pstep]").forEach((el) => {
          gsap.from(el, {
            x: 30,
            opacity: 0,
            duration: 0.8,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 80%", once: true },
          });
        });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      {/* 1. Tipos de sistema */}
      <section className="bg-paper py-[clamp(3.5rem,7vw,6rem)]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Eyebrow className="text-ink/60">Guía rápida</Eyebrow>
          <h2 className="mt-4 max-w-3xl font-wide text-[clamp(1.9rem,4.2vw,3.4rem)] font-extrabold leading-[1]">
            ¿Qué sistema solar <span className="text-wasi">necesitas?</span>
          </h2>
          <div role="tablist" aria-label="Tipos de sistema" className="mt-8 flex flex-wrap gap-2">
            {systems.map((s) => (
              <button
                key={s.id}
                role="tab"
                aria-selected={sys === s.id}
                onClick={() => setSys(s.id)}
                className={cn(
                  "rounded-full border px-5 py-2.5 font-semibold transition",
                  sys === s.id ? "border-ink bg-ink text-white" : "border-ink/15 bg-white hover:border-ink/40",
                )}
              >
                {s.name}
              </button>
            ))}
          </div>
          <div key={active.id} role="tabpanel" className="mt-6 grid animate-[fadeUp_.5s_ease] gap-5 rounded-3xl border border-ink/10 bg-white p-6 sm:p-10 md:grid-cols-3">
            <div>
              <span className="rounded-full bg-wasi/10 px-3 py-1 font-mono text-xs uppercase tracking-widest text-wasi">{active.tag}</span>
              <p className="mt-4 font-wide text-2xl font-bold">{active.name}</p>
            </div>
            <div className="space-y-4 text-ink/70">
              <p><strong className="text-ink">Para quién:</strong> {active.for}</p>
              <p><strong className="text-ink">Cómo funciona:</strong> {active.how}</p>
            </div>
            <ul className="flex flex-wrap content-start gap-2">
              {active.parts.map((p) => (
                <li key={p} className="rounded-lg bg-sand px-3 py-1.5 text-sm font-medium">{p}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 2. Componentes */}
      <section className="bg-ink py-[clamp(3.5rem,7vw,6rem)] text-white">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Eyebrow className="text-white/60">Componentes</Eyebrow>
          <h2 className="mt-4 max-w-3xl font-wide text-[clamp(1.9rem,4.2vw,3.4rem)] font-extrabold leading-[1]">
            ¿Qué lleva <span className="text-wasi">un sistema solar?</span>
          </h2>
          <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {components.map((c, i) => (
                <button
                  key={c.name}
                  onClick={() => setPart(i)}
                  onMouseEnter={() => setPart(i)}
                  className={cn(
                    "flex flex-col items-start gap-3 rounded-2xl border p-4 text-left transition",
                    part === i ? "border-wasi bg-wasi/10" : "border-white/10 bg-ink-2 hover:border-white/30",
                  )}
                >
                  <c.icon className={cn("size-7", part === i ? "text-wasi" : "text-white/70")} />
                  <span className="text-sm font-semibold leading-tight">{c.name}</span>
                </button>
              ))}
            </div>
            <div key={part} className="flex animate-[fadeUp_.45s_ease] flex-col justify-center rounded-3xl bg-[radial-gradient(circle_at_80%_20%,rgba(242,96,28,0.25),transparent_60%),#12151a] p-8 sm:p-10">
              <Part.icon className="size-14 text-wasi" strokeWidth={1.5} />
              <p className="mt-6 font-wide text-3xl font-bold">{Part.name}</p>
              <p className="mt-3 max-w-md text-lg text-white/70">{Part.d}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Proceso */}
      <section className="bg-paper py-[clamp(3.5rem,7vw,6rem)]">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_1.4fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Eyebrow className="text-ink/60">Instalación</Eyebrow>
            <h2 className="mt-4 font-wide text-[clamp(1.9rem,4.2vw,3.4rem)] font-extrabold leading-[1]">
              Así instalamos <span className="text-wasi">tu sistema.</span>
            </h2>
            <p className="mt-4 max-w-sm text-ink/65">Seis pasos, del primer mensaje hasta que tu casa o negocio funciona con el sol.</p>
          </div>
          <ol data-process className="relative space-y-4 pl-10">
            <span className="absolute left-[0.9rem] top-2 bottom-2 w-px bg-ink/10" />
            <span data-line className="absolute left-[0.9rem] top-2 bottom-2 w-px origin-top bg-wasi" />
            {process.map((p, i) => (
              <li key={p.t} data-pstep className="relative rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
                <span className="absolute -left-10 top-5 grid size-7 place-items-center rounded-full bg-wasi font-mono text-xs text-white">{i + 1}</span>
                <p className="font-wide text-lg font-bold">{p.t}</p>
                <p className="mt-1 text-ink/65">{p.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4. Recomendaciones + cotización */}
      <section className="bg-sand py-[clamp(3.5rem,7vw,6rem)]">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 sm:px-8 lg:grid-cols-2">
          <div>
            <Eyebrow className="text-ink/60">Recomendaciones</Eyebrow>
            <h2 className="mt-4 font-wide text-[clamp(1.9rem,4vw,3rem)] font-extrabold leading-[1]">
              Antes de <span className="text-wasi">instalar.</span>
            </h2>
            <ul className="mt-8 space-y-3">
              {tips.map((t) => (
                <li key={t} className="flex gap-3 rounded-2xl bg-white p-4">
                  <Wrench className="mt-0.5 size-5 shrink-0 text-wasi" />
                  <span className="text-ink/75">{t}</span>
                </li>
              ))}
            </ul>
          </div>
          <QuoteBuilder />
        </div>
      </section>
    </div>
  );
}

/** Arma el mensaje de cotización con los datos del cliente y lo abre en WhatsApp. No calcula precios. */
function QuoteBuilder() {
  const [place, setPlace] = useState("Hogar");
  const [backup, setBackup] = useState("Sí");
  const [kwh, setKwh] = useState("");
  const [devices, setDevices] = useState("");
  const [town, setTown] = useState("");

  const msg = [
    "Hola WASI Electricidad, quiero cotizar un sistema solar.",
    `• Para: ${place}`,
    `• Necesito luz en cortes o de noche: ${backup}`,
    kwh && `• Consumo mensual (planilla): ${kwh} kWh`,
    devices && `• Equipos que quiero alimentar: ${devices}`,
    town && `• Ubicación: ${town}`,
  ]
    .filter(Boolean)
    .join("\n");

  const field = "mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-4 py-3 outline-none transition focus:border-wasi";
  const chip = (on: boolean) =>
    cn("rounded-full border px-4 py-2 text-sm font-semibold transition", on ? "border-ink bg-ink text-white" : "border-ink/15 bg-white");

  return (
    <div className="rounded-3xl bg-white p-6 shadow-[0_30px_60px_-30px_rgba(10,12,15,0.3)] sm:p-8">
      <p className="font-wide text-2xl font-bold">Prepara tu cotización</p>
      <p className="mt-1 text-sm text-ink/60">Completa lo que sepas y envíalo por WhatsApp. La cotización no tiene costo.</p>
      <div className="mt-6 space-y-5">
        <div>
          <p className="text-sm font-semibold">¿Para dónde es?</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {["Hogar", "Negocio", "Finca"].map((o) => (
              <button key={o} type="button" onClick={() => setPlace(o)} className={chip(place === o)}>{o}</button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold">¿Necesitas luz en cortes o de noche?</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {["Sí", "No", "No sé"].map((o) => (
              <button key={o} type="button" onClick={() => setBackup(o)} className={chip(backup === o)}>{o}</button>
            ))}
          </div>
        </div>
        <label className="block text-sm font-semibold">
          Consumo mensual en kWh <span className="font-normal text-ink/50">(está en tu planilla de luz, opcional)</span>
          <input inputMode="numeric" value={kwh} onChange={(e) => setKwh(e.target.value.replace(/[^\d]/g, ""))} placeholder="Ej.: 150" className={field} />
        </label>
        <label className="block text-sm font-semibold">
          Equipos que quieres alimentar <span className="font-normal text-ink/50">(opcional)</span>
          <input value={devices} onChange={(e) => setDevices(e.target.value)} placeholder="Ej.: focos, refrigeradora, bomba de agua" className={field} />
        </label>
        <label className="block text-sm font-semibold">
          Ubicación <span className="font-normal text-ink/50">(opcional)</span>
          <input value={town} onChange={(e) => setTown(e.target.value)} placeholder="Ej.: Shushufindi" className={field} />
        </label>
        <a
          href={waLink(msg)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-full bg-whatsapp px-6 py-4 font-semibold text-ink transition hover:brightness-95"
        >
          <WhatsAppIcon className="size-5" />
          Enviar por WhatsApp
        </a>
      </div>
    </div>
  );
}
