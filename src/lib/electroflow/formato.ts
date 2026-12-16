/** Formatos de fecha del panel, siempre en la hora de Ecuador (el servidor puede estar en otra zona). */
const ZONA = "America/Guayaquil";

const fecha = new Intl.DateTimeFormat("es-EC", { timeZone: ZONA, day: "2-digit", month: "2-digit", year: "numeric" });
const fechaHora = new Intl.DateTimeFormat("es-EC", { timeZone: ZONA, day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
const diaLargo = new Intl.DateTimeFormat("es-EC", { timeZone: ZONA, weekday: "long", day: "numeric", month: "long" });
const soloDia = new Intl.DateTimeFormat("en-CA", { timeZone: ZONA, year: "numeric", month: "2-digit", day: "2-digit" });
const hora = new Intl.DateTimeFormat("es-EC", { timeZone: ZONA, hour: "numeric", hour12: false });

const valida = (iso: string) => !!iso && !Number.isNaN(Date.parse(iso));

export const fFecha = (iso: string) => (valida(iso) ? fecha.format(new Date(iso)) : "");
export const fFechaHora = (iso: string) => (valida(iso) ? fechaHora.format(new Date(iso)) : "");
export const fDiaLargo = (d: Date) => diaLargo.format(d);
export const horaLocal = (d: Date) => Number(hora.format(d));

/** "Hoy", "Ayer", "Hace 3 días" o la fecha, según el calendario de Ecuador. */
export function fRelativa(iso: string, ahora = new Date()): string {
  if (!valida(iso)) return "";
  const dias = Math.round((Date.parse(soloDia.format(ahora)) - Date.parse(soloDia.format(new Date(iso)))) / 864e5);
  if (dias === 0) return "Hoy";
  if (dias === 1) return "Ayer";
  if (dias > 1 && dias < 30) return `Hace ${dias} días`;
  return fFecha(iso);
}

const diaCorto = new Intl.DateTimeFormat("es-EC", { timeZone: "UTC", weekday: "short", day: "2-digit", month: "2-digit" });

/** Día "AAAA-MM-DD" (sin hora) → "jue., 18/12". */
export const fDia = (dia: string) => (/^\d{4}-\d{2}-\d{2}$/.test(dia) ? diaCorto.format(new Date(`${dia}T12:00:00Z`)) : "");

/** Día "AAAA-MM-DD" respecto de hoy (también "AAAA-MM-DD"): "Hoy", "Mañana", "Hace 2 días", "En 5 días"… */
export function fDiaRelativo(dia: string, hoy: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dia)) return "";
  const n = Math.round((Date.parse(dia) - Date.parse(hoy)) / 864e5);
  if (n === 0) return "Hoy";
  if (n === 1) return "Mañana";
  if (n === -1) return "Ayer";
  if (n < 0) return `Hace ${-n} días`;
  if (n < 7) return `En ${n} días`;
  return fDia(dia);
}
