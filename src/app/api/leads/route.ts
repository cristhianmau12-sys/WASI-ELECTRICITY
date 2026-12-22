import { looksLikeSpam, parseLead, KIND_LABEL } from "@/lib/leads/core";
import { registrarLeadWeb } from "@/lib/electroflow/domain";
import { avisarSolicitudWeb, modo, repositorio } from "@/lib/electroflow/server";

/**
 * Registro de solicitudes.
 *
 * Recibe la solicitud desde LeadGate, la valida y la registra en ElectroFlow:
 * vincula o crea el cliente y agrega la solicitud con su mismo código WASI-XXXXX
 * (src/lib/electroflow/domain.ts, registrarLeadWeb). Con la hoja del negocio
 * configurada se guarda en Google Sheets (integrations/google-sheets/Code.gs):
 *   LEADS_WEBHOOK_URL     URL /exec del Apps Script publicado
 *   LEADS_WEBHOOK_SECRET  la misma clave guardada en el Apps Script
 * En modo demostración se guarda en memoria (ver src/lib/electroflow/server.ts).
 *
 * Controles contra spam: tamaño máximo, campo trampa, formato de código,
 * enlaces publicitarios, origen del navegador y límite de solicitudes por IP.
 */

const MAX_BODY = 8 * 1024;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 8;
const hits = new Map<string, number[]>();

function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear(); // memoria acotada (best-effort en serverless)
  return recent.length > MAX_PER_WINDOW;
}

const json = (status: number, body: Record<string, unknown>) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  // Los navegadores siempre mandan Origin en un POST; sin él (o si es de otra web) es un programa.
  if (!origin || !host || !URL.canParse(origin) || new URL(origin).host !== host) return json(403, { ok: false });

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  if (limited(ip)) return json(429, { ok: false, error: "Demasiadas solicitudes. Intenta en unos minutos." });

  const raw = await req.text();
  if (raw.length > MAX_BODY) return json(413, { ok: false });
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json(400, { ok: false });
  }
  // Campo trampa lleno = bot. Se responde "ok" para no darle pistas.
  if (body && typeof body === "object" && (body as { website?: unknown }).website) return json(202, { ok: true });

  const lead = parseLead(body);
  if (!lead) return json(400, { ok: false });
  if (looksLikeSpam(lead)) return json(202, { ok: true });

  if (modo() === "sin-configurar") return json(503, { ok: false, configured: false });

  try {
    const { solicitud, cliente, duplicada } = await registrarLeadWeb({ repo: repositorio(), usuario: "web" }, lead);
    if (!duplicada) {
      // El aviso no debe impedir el registro: si falla, queda en el registro del servidor.
      await avisarSolicitudWeb({
        code: solicitud.codigo,
        kind: KIND_LABEL[lead.kind],
        name: cliente.nombre,
        community: cliente.comunidad,
        phone: lead.phone,
        message: lead.message,
        source: solicitud.origenWeb,
      }).catch((e) => console.error("[leads] aviso no enviado", lead.code, e instanceof Error ? e.message : e));
    }
    return json(202, { ok: true, code: lead.code });
  } catch (e) {
    console.error("[leads] no se pudo registrar", lead.code, e instanceof Error ? e.message : e);
    return json(502, { ok: false });
  }
}
