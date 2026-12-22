/**
 * Núcleo del sistema de captación: funciones puras, sin dependencias del
 * navegador ni de Next. Las usan el cliente (LeadGate), el servidor
 * (/api/leads) y las pruebas (`npm test`).
 *
 * No importar otros módulos aquí (salvo `import type`): así las pruebas corren
 * con Node sin compilar.
 */

export type LeadKind =
  | "pedido" // lista de productos
  | "cotizacion" // cotización de un producto o servicio
  | "consulta" // disponibilidad de un producto
  | "solar" // calculadora o pedido solar
  | "visita" // agenda de visita técnica
  | "contacto" // formulario de contacto
  | "general"; // botón genérico de WhatsApp

export const LEAD_KINDS: readonly LeadKind[] = [
  "pedido",
  "cotizacion",
  "consulta",
  "solar",
  "visita",
  "contacto",
  "general",
];

export const KIND_LABEL: Record<LeadKind, string> = {
  pedido: "Lista de pedido",
  cotizacion: "Cotización",
  consulta: "Consulta de producto",
  solar: "Energía solar",
  visita: "Visita técnica",
  contacto: "Formulario de contacto",
  general: "Consulta general",
};

export type Origin = {
  source: string; // google, facebook, qr, whatsapp, directo…
  medium: string; // organico, qr, social, referido, enlace…
  campaign: string; // canal o campaña concreta (qr-local, estado-whatsapp…)
  landing: string; // primera página que vio
};

export type Lead = {
  code: string;
  kind: LeadKind;
  name: string;
  community: string;
  phone: string;
  message: string;
  page: string;
  origin: Origin;
  /** Fecha ISO del cliente; el servidor guarda además la suya. */
  createdAt: string;
};

export const LIMITS = {
  name: 80,
  community: 80,
  phone: 20,
  message: 2000,
  page: 200,
  originField: 80,
} as const;

/** Sin 0/O, 1/I/L: se dicta por teléfono sin confusiones. */
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const CODE_RE = /^WASI-[2-9A-HJKMNP-Z]{5}$/;

export function generateCode(random: (n: number) => Uint8Array = defaultRandom): string {
  // Muestreo por rechazo para no sesgar el alfabeto de 31 letras.
  const out: string[] = [];
  while (out.length < 5) {
    for (const b of random(8)) {
      if (b < 248 && out.length < 5) out.push(ALPHABET[b % ALPHABET.length]);
    }
  }
  return `WASI-${out.join("")}`;
}

function defaultRandom(n: number) {
  const a = new Uint8Array(n);
  globalThis.crypto.getRandomValues(a);
  return a;
}

export const isLeadCode = (s: string) => CODE_RE.test(s);

/**
 * Si `href` abre el WhatsApp del negocio, devuelve el texto prellenado
 * ("" si no trae). Si es otro enlace (o WhatsApp sin número, como
 * "recomienda a un vecino"), devuelve null.
 */
export function parseBusinessWaHref(href: string, businessNumber: string): string | null {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^www\./, "");
  if (host === "wa.me") {
    if (url.pathname.replace(/\//g, "") !== businessNumber) return null;
  } else if (host === "api.whatsapp.com" || host === "web.whatsapp.com") {
    if ((url.searchParams.get("phone") ?? "").replace(/\D/g, "") !== businessNumber) return null;
  } else return null;
  return url.searchParams.get("text") ?? "";
}

/** Deduce el tipo de solicitud a partir del mensaje que arma cada botón. */
export function inferKind(message: string): LeadKind {
  const m = message.toLowerCase();
  if (/cotizar estos productos|^\s*•/m.test(m)) return "pedido";
  if (/visita t[eé]cnica|agendar una visita/.test(m)) return "visita";
  if (/solar|panel(es)? solar|fotovoltaic/.test(m)) return "solar";
  if (/disponibilidad/.test(m)) return "consulta";
  if (/cotizaci[oó]n|presupuesto/.test(m)) return "cotizacion";
  if (/motivo:/.test(m)) return "contacto";
  return "general";
}

/** Mensaje final de WhatsApp: el código va primero para verlo en la lista de chats. */
export function composeMessage(p: {
  code: string;
  base: string;
  name: string;
  community: string;
  phone?: string;
}): string {
  const base = p.base.trim() || "Hola WASI Electricidad, quisiera hacer una consulta.";
  const lines = [`Nombre: ${p.name.trim()}`, `Comunidad o sector: ${p.community.trim()}`];
  if (p.phone?.trim()) lines.push(`Teléfono: ${p.phone.trim()}`);
  return `Solicitud ${p.code}\n\n${base}\n\n${lines.join("\n")}`;
}

// --- Validación (cliente y servidor) ---------------------------------------

// Caracteres de control salvo salto de línea y tabulación.
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export function clean(v: unknown, max: number, multiline = false): string {
  if (typeof v !== "string") return "";
  let s = v.replace(CONTROL, "");
  s = multiline ? s.replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n") : s.replace(/\s+/g, " ");
  return s.trim().slice(0, max);
}

export const normalizePhone = (v: string) => v.replace(/[^\d+]/g, "").slice(0, LIMITS.phone);

export type FieldErrors = Partial<Record<"name" | "community" | "phone" | "consent", string>>;

/** Teléfono opcional: vacío vale; si hay algo, entre 7 y 15 dígitos y sin letras. */
export function phoneError(v: string): string | undefined {
  const digits = v.replace(/\D/g, "");
  if (v.trim() && (digits.length < 7 || digits.length > 15 || /[a-z]/i.test(v))) return "Revisa el número (o déjalo vacío).";
}

export function validateContact(input: { name: string; community: string; phone: string; consent: boolean }): FieldErrors {
  const e: FieldErrors = {};
  if (clean(input.name, LIMITS.name).length < 2) e.name = "Escribe tu nombre.";
  if (clean(input.community, LIMITS.community).length < 2) e.community = "Escribe tu comunidad o sector.";
  const phone = phoneError(input.phone);
  if (phone) e.phone = phone;
  if (!input.consent) e.consent = "Necesitamos tu permiso para registrar la solicitud.";
  return e;
}

/** Valida y normaliza lo que llega al servidor. Devuelve null si no es una solicitud válida. */
export function parseLead(raw: unknown): Lead | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const code = clean(r.code, 10);
  const kind = r.kind as LeadKind;
  if (!isLeadCode(code) || !LEAD_KINDS.includes(kind)) return null;
  const name = clean(r.name, LIMITS.name);
  const community = clean(r.community, LIMITS.community);
  if (name.length < 2 || community.length < 2) return null;
  const o = (r.origin && typeof r.origin === "object" ? r.origin : {}) as Record<string, unknown>;
  const createdAt = clean(r.createdAt, 40);
  return {
    code,
    kind,
    name,
    community,
    phone: normalizePhone(clean(r.phone, LIMITS.phone)),
    message: clean(r.message, LIMITS.message, true),
    page: clean(r.page, LIMITS.page),
    origin: {
      source: clean(o.source, LIMITS.originField) || "directo",
      medium: clean(o.medium, LIMITS.originField),
      campaign: clean(o.campaign, LIMITS.originField),
      landing: clean(o.landing, LIMITS.page),
    },
    createdAt: Number.isNaN(Date.parse(createdAt)) ? "" : createdAt,
  };
}

/**
 * Señales claras de publicidad automática: un enlace en el nombre o la
 * comunidad, o tres o más enlaces en el mensaje. Los mensajes propios de la
 * web no llevan enlaces.
 */
export function looksLikeSpam(lead: Pick<Lead, "name" | "community" | "message">): boolean {
  const links = (s: string) => s.match(/https?:\/\/|www\.|\[url/gi)?.length ?? 0;
  return links(lead.name) > 0 || links(lead.community) > 0 || links(lead.message) > 2;
}

/**
 * Evita que un texto se interprete como fórmula al pegarlo en una hoja de
 * cálculo (inyección CSV/fórmulas).
 */
export function sheetSafe(v: string): string {
  return /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
}

// --- Origen del visitante ---------------------------------------------------

export type Channel = { id: string; label: string; source: string; medium: string };

/**
 * Lee de dónde vino el visitante: primero `?o=<canal>` (enlaces y QR propios),
 * luego `utm_*`, y si no hay nada, el sitio de referencia.
 */
export function parseOrigin(search: string, referrer: string, landing: string, channels: readonly Channel[]): Origin {
  const q = new URLSearchParams(search);
  const ch = channels.find((c) => c.id === q.get("o"));
  if (ch) return { source: ch.source, medium: ch.medium, campaign: ch.id, landing };
  const utm = q.get("utm_source");
  if (utm)
    return {
      source: utm.slice(0, LIMITS.originField),
      medium: (q.get("utm_medium") ?? "").slice(0, LIMITS.originField),
      campaign: (q.get("utm_campaign") ?? "").slice(0, LIMITS.originField),
      landing,
    };
  if (q.has("gclid")) return { source: "google", medium: "anuncio", campaign: "", landing };
  if (q.has("fbclid")) return { source: "facebook", medium: "social", campaign: "", landing };
  let host = "";
  try {
    host = new URL(referrer).hostname.replace(/^www\./, "");
  } catch {}
  if (!host) return { source: "directo", medium: "", campaign: "", landing };
  const known: [RegExp, string, string][] = [
    [/(^|\.)google\./, "google", "organico"],
    [/(^|\.)bing\.com$/, "bing", "organico"],
    [/(^|\.)(facebook\.com|fb\.me|m\.facebook\.com|l\.facebook\.com)$/, "facebook", "social"],
    [/(^|\.)instagram\.com$/, "instagram", "social"],
    [/(^|\.)(whatsapp\.com|wa\.me)$/, "whatsapp", "social"],
    [/(^|\.)tiktok\.com$/, "tiktok", "social"],
  ];
  for (const [re, source, medium] of known) if (re.test(host)) return { source, medium, campaign: "", landing };
  return { source: host.slice(0, LIMITS.originField), medium: "referido", campaign: "", landing };
}
