"use client";

import { useMemo, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { waLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { cn } from "@/lib/cn";

/**
 * Calculadora orientativa. Potencias y horas son valores TÍPICOS de referencia (no del negocio);
 * el técnico confirma el dimensionamiento real en la visita. No calcula precios.
 */
const devices = [
  { id: "foco", name: "Focos LED", w: 10, h: 5 },
  { id: "tv", name: "Televisor", w: 80, h: 4 },
  { id: "refri", name: "Refrigeradora", w: 150, h: 8 },
  { id: "congelador", name: "Congelador", w: 200, h: 10 },
  { id: "ventilador", name: "Ventilador", w: 60, h: 6 },
  { id: "celular", name: "Cargador de celular", w: 10, h: 3 },
  { id: "laptop", name: "Laptop", w: 60, h: 4 },
  { id: "radio", name: "Radio / parlante", w: 20, h: 4 },
  { id: "bomba", name: "Bomba de agua ½ HP", w: 370, h: 1 },
] as const;

type Id = (typeof devices)[number]["id"];

const projects = ["Vivienda", "Finca o galpón", "Negocio", "Comunidad o escuela"] as const;
/** La respuesta define el tipo de instalación: aislada, híbrida o conectada a la red. */
const grids = [
  { id: "sin-red", label: "No llega la red", type: "Aislada (sin red, con baterías)" },
  { id: "cortes", label: "Hay red, pero con cortes", type: "Híbrida (red + respaldo)" },
  { id: "ahorro", label: "Hay red, quiero ahorrar", type: "Conectada a la red" },
  { id: "no-se", label: "No estoy seguro", type: "Por definir con el técnico" },
] as const;

const SUN_HOURS = 3.5; // horas sol pico, supuesto conservador para la Amazonía
const PANEL_W = 450; // panel de referencia
const LOSSES = 0.75; // pérdidas del sistema

export function SolarCalculator() {
  const [qty, setQty] = useState<Record<Id, number>>({ foco: 4, tv: 1, refri: 0, congelador: 0, ventilador: 0, celular: 2, laptop: 0, radio: 0, bomba: 0 });
  const [backup, setBackup] = useState(true);
  const [access, setAccess] = useState("Llega carro");
  const [town, setTown] = useState("");
  const [project, setProject] = useState<(typeof projects)[number]>("Vivienda");
  const [grid, setGrid] = useState<(typeof grids)[number]["id"]>("sin-red");
  const gridInfo = grids.find((g) => g.id === grid)!;

  const r = useMemo(() => {
    const wh = devices.reduce((a, d) => a + qty[d.id] * d.w * d.h, 0);
    const peak = devices.reduce((a, d) => a + qty[d.id] * d.w, 0);
    const panels = wh ? Math.max(1, Math.ceil(wh / (PANEL_W * SUN_HOURS * LOSSES))) : 0;
    const size = wh === 0 ? null : wh < 1500 ? "Pequeño" : wh < 4500 ? "Mediano" : "Grande";
    return { wh, peak, panels, size, batt: backup ? Math.round((wh * 0.6) / 100) * 100 : 0 };
  }, [qty, backup]);

  const list = devices.filter((d) => qty[d.id] > 0);
  const msg = [
    "Hola WASI Electricidad, quiero cotizar un sistema solar.",
    "",
    `Proyecto: ${project}`,
    `Red eléctrica: ${gridInfo.label} → ${gridInfo.type}`,
    `Lugar de la instalación: ${town.trim() || "por indicar"} (${access.toLowerCase()})`,
    "",
    "Quiero encender:",
    ...list.map((d) => `• ${qty[d.id]} x ${d.name}`),
    "",
    `Estimado orientativo de la web: ~${(r.wh / 1000).toFixed(1).replace(".", ",")} kWh al día, sistema ${r.size?.toLowerCase() ?? ""}, ~${r.panels} panel(es) de ${PANEL_W} W.`,
    `Respaldo con batería: ${backup ? "Sí" : "No"}`,
  ].join("\n");

  const set = (id: Id, d: number) => setQty((q) => ({ ...q, [id]: Math.max(0, Math.min(30, q[id] + d)) }));
  const chip = (on: boolean) =>
    cn("rounded-full border px-3.5 py-2 text-sm font-semibold transition", on ? "border-ink bg-ink text-white" : "border-ink/15 bg-white hover:border-ink/40");

  return (
    <div className="overflow-hidden rounded-3xl bg-white shadow-[0_30px_60px_-30px_rgba(11,18,32,0.3)]">
      <div className="p-6 sm:p-8">
        <p className="font-wide text-2xl font-bold">Calcula tu sistema solar</p>
        <p className="mt-1 text-sm text-ink/60">Elige lo que quieres encender. Te damos una idea del sistema y lo envías por WhatsApp para cotizar sin costo.</p>
        <ul className="mt-6 grid gap-2 sm:grid-cols-2">
          {devices.map((d) => (
            <li key={d.id} className={cn("flex items-center justify-between gap-2 rounded-2xl border px-3 py-2.5 transition", qty[d.id] ? "border-wasi/50 bg-wasi/[0.05]" : "border-ink/10")}>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{d.name}</p>
                <p className="font-mono text-[0.68rem] text-ink/65">~{d.w} W · {d.h} h/día</p>
              </div>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => set(d.id, -1)} aria-label={`Quitar ${d.name}`} className="grid size-8 place-items-center rounded-full border border-ink/15 hover:border-ink/40 disabled:opacity-30" disabled={!qty[d.id]}>
                  <Minus className="size-3.5" />
                </button>
                <span className="w-6 text-center font-mono text-sm" aria-live="polite">{qty[d.id]}</span>
                <button type="button" onClick={() => set(d.id, 1)} aria-label={`Agregar ${d.name}`} className="grid size-8 place-items-center rounded-full border border-ink/15 hover:border-wasi hover:text-wasi">
                  <Plus className="size-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-sm font-semibold">¿Para qué es?</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {projects.map((o) => (
                <button key={o} type="button" onClick={() => setProject(o)} aria-pressed={project === o} className={chip(project === o)}>{o}</button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold">¿Llega la red eléctrica?</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {grids.map((g) => (
                <button key={g.id} type="button" onClick={() => setGrid(g.id)} aria-pressed={grid === g.id} className={chip(grid === g.id)}>{g.label}</button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold">¿Luz de noche o en cortes?</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" onClick={() => setBackup(true)} aria-pressed={backup} className={chip(backup)}>Sí, con batería</button>
              <button type="button" onClick={() => setBackup(false)} aria-pressed={!backup} className={chip(!backup)}>Solo de día</button>
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold">¿Cómo se llega?</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {["Llega carro", "Hay que cruzar río", "Solo a pie"].map((o) => (
                <button key={o} type="button" onClick={() => setAccess(o)} aria-pressed={access === o} className={chip(access === o)}>{o}</button>
              ))}
            </div>
          </div>
        </div>
        <label className="mt-5 block text-sm font-semibold">
          Lugar de la instalación <span className="font-normal text-ink/65">(comunidad, sector o cantón)</span>
          <input value={town} onChange={(e) => setTown(e.target.value)} placeholder="Ej.: Shushufindi" className="mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-4 py-3 outline-none transition focus:border-wasi" />
        </label>
      </div>

      <div className="bg-ink p-6 text-white sm:p-8">
        <div className="grid grid-cols-3 gap-3">
          {[
            { k: "Consumo diario", v: `${(r.wh / 1000).toFixed(1).replace(".", ",")} kWh` },
            { k: "Sistema", v: r.size ?? "—" },
            { k: `Paneles de ${PANEL_W} W`, v: r.panels ? `~${r.panels}` : "—" },
          ].map((s) => (
            <div key={s.k}>
              <p className="font-mono text-[0.65rem] uppercase tracking-widest text-white/60">{s.k}</p>
              <p className="mt-1 font-wide text-2xl font-black sm:text-3xl">{s.v}</p>
            </div>
          ))}
        </div>
        {backup && r.wh > 0 && (
          <p className="mt-3 text-sm text-white/65">Batería de referencia: unos {r.batt.toLocaleString("es-EC")} Wh utilizables para la noche.</p>
        )}
        <p className="mt-3 text-xs text-white/60">
          Estimación orientativa con valores típicos de consumo y {String(SUN_HOURS).replace(".", ",")} horas de sol pico. El técnico confirma el sistema en la visita.
        </p>
        <a
          href={waLink(msg)}
          data-lead-kind="solar"
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={!list.length}
          className={cn(
            "mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-whatsapp px-6 py-4 font-semibold text-ink transition hover:brightness-95",
            !list.length && "pointer-events-none opacity-40",
          )}
        >
          <WhatsAppIcon className="size-5" />
          Enviar y cotizar sin costo
        </a>
      </div>
    </div>
  );
}
