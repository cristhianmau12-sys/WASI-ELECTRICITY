"use client";

import { useEffect, useMemo, useState } from "react";
import { BellRing, CalendarPlus, Download, Droplets, ShieldCheck, Wrench } from "lucide-react";
import { business } from "@/data/business";
import { waLink } from "@/lib/whatsapp";
import { cn } from "@/lib/cn";

const tasks = [
  { icon: Droplets, t: "Limpieza de paneles", d: "Polvo, hojas y excrementos de aves bajan la producción." },
  { icon: ShieldCheck, t: "Revisión de conexiones", d: "Bornes, cables y protecciones, por un técnico." },
  { icon: Wrench, t: "Estado de la batería", d: "Que cargue y respalde como el primer día." },
];

const pad = (n: number) => String(n).padStart(2, "0");
const ymd = (d: Date) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;

/**
 * Suma meses sin desbordar: 31 de agosto + 6 meses = 28 (o 29) de febrero, no 3 de marzo
 * como haría `new Date(y, m + 6, 31)`.
 */
const addMonths = (y: number, m: number, d: number, months: number) => {
  const last = new Date(y, m + months + 1, 0).getDate();
  return new Date(y, m + months, Math.min(d, last));
};

/** Escapa texto para un archivo .ics (RFC 5545): barra invertida, punto y coma, coma y saltos de línea. */
const icsText = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

/** Recordatorio de mantenimiento: evento cada 6 meses en el calendario del cliente (Google o archivo .ics). */
export function SolarReminder() {
  const [start, setStart] = useState("");
  const [every, setEvery] = useState(6);

  useEffect(() => {
    const t = new Date();
    setStart(`${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`);
  }, []);

  const r = useMemo(() => {
    const [y, m, d] = start.split("-").map(Number);
    if (!y || !m || !d) return null;
    const first = addMonths(y, m - 1, d, every);
    const end = new Date(first.getFullYear(), first.getMonth(), first.getDate() + 1);
    const next = Array.from({ length: 4 }, (_, i) => addMonths(y, m - 1, d, every * (i + 1)));
    const title = "Mantenimiento de paneles solares · WASI";
    const details = `Limpieza de paneles, revisión de conexiones y estado de la batería.\nAgenda con WASI Electricidad: ${waLink("Hola WASI, quiero agendar el mantenimiento de mis paneles solares.")}`;
    const rrule = `RRULE:FREQ=MONTHLY;INTERVAL=${every}`;
    const google = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${ymd(first)}/${ymd(end)}&details=${encodeURIComponent(details)}&recur=${encodeURIComponent(rrule)}`;
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//WASI Electricidad//Recordatorio//ES",
      "BEGIN:VEVENT",
      `UID:wasi-${ymd(first)}-${every}@wasielectricidad`,
      `DTSTAMP:${ymd(new Date())}T000000Z`,
      `DTSTART;VALUE=DATE:${ymd(first)}`,
      `DTEND;VALUE=DATE:${ymd(end)}`,
      rrule,
      `SUMMARY:${icsText(title)}`,
      `DESCRIPTION:${icsText(details)}`,
      `LOCATION:${icsText(business.address.city)}`,
      "BEGIN:VALARM",
      "TRIGGER:-P1D",
      "ACTION:DISPLAY",
      `DESCRIPTION:${icsText(title)}`,
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    return { next, google, icsHref: `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}` };
  }, [start, every]);

  const fmt = (d: Date) => d.toLocaleDateString("es-EC", { day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-5 lg:col-span-6">
        <ul className="grid gap-3">
          {tasks.map(({ icon: Icon, t, d }) => (
            <li key={t} className="flex gap-4 rounded-2xl bg-white/[0.05] p-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-wasi/15 text-wasi">
                <Icon className="size-5" />
              </span>
              <div>
                <p className="font-semibold">{t}</p>
                <p className="text-sm text-white/60">{d}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-white/70">
            Fecha de tu instalación
            <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className="mt-2 w-full rounded-xl border border-white/15 bg-transparent px-4 py-3 text-white outline-none [color-scheme:dark] focus:border-wasi" />
          </label>
          <div>
            <p className="text-sm font-semibold text-white/70">Repetir cada</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {[6, 12].map((n) => (
                <button key={n} type="button" onClick={() => setEvery(n)} className={cn("rounded-xl border py-3 font-semibold transition", every === n ? "border-wasi bg-wasi-deep text-white" : "border-white/15 text-white/80")}>
                  {n} meses
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-6">
        <div className="rounded-3xl bg-gradient-to-br from-[#1b2230] to-[#0d1117] p-6 ring-1 ring-white/10">
          <div className="flex items-center gap-3">
            <span className="relative grid size-12 place-items-center rounded-2xl bg-wasi">
              <BellRing className="size-6 animate-[ring_2.4s_ease-in-out_infinite]" />
            </span>
            <div>
              <p className="font-wide text-lg font-bold">Tus próximos mantenimientos</p>
              <p className="text-sm text-white/65">Te avisa un día antes.</p>
            </div>
          </div>
          <div className="relative mt-6 pl-6">
            <span aria-hidden="true" className="absolute bottom-2 left-[0.45rem] top-2 w-px bg-white/15" />
            <ol className="space-y-4">
              {r?.next.map((d, i) => (
                <li key={d.toISOString()} className="relative animate-[fadeUp_0.45s_ease-out_both]" style={{ animationDelay: `${i * 80}ms` }}>
                  <span className={cn("absolute -left-6 top-1 size-3.5 rounded-full ring-4 ring-[#111a2b]", i === 0 ? "bg-wasi" : "bg-white/30")} />
                  <p className={cn("font-semibold", i === 0 ? "text-white" : "text-white/60")}>{fmt(d)}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            <a href={r?.google} aria-disabled={!r} target="_blank" rel="noopener noreferrer" className="flex min-h-12 aria-disabled:pointer-events-none aria-disabled:opacity-40 items-center justify-center gap-2 rounded-full bg-white font-semibold text-ink transition hover:bg-wasi-deep hover:text-white">
              <CalendarPlus className="size-5" />
              Google Calendar
            </a>
            <a href={r?.icsHref} aria-disabled={!r} download="mantenimiento-paneles-wasi.ics" className="flex min-h-12 aria-disabled:pointer-events-none aria-disabled:opacity-40 items-center justify-center gap-2 rounded-full border border-white/20 font-semibold text-white transition hover:border-white">
              <Download className="size-5" />
              iPhone / otro
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
