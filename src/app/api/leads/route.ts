import { parseLead, sheetSafe, KIND_LABEL, type Lead } from "@/lib/leads/core";

/**
 * Registro de solicitudes.
 *
 * Recibe la solicitud desde LeadGate, la valida y la reenvía al Apps Script
 * de Google Sheets del negocio (integrations/google-sheets/Code.gs).
 * La URL del Apps Script y su clave viven solo en el servidor:
 *   LEADS_WEBHOOK_URL     URL /exec del Apps Script publicado
 *   LEADS_WEBHOOK_SECRET  la misma clave guardada en el Apps Script
 *
 * Controles contra spam: tamaño máximo, campo trampa, formato de código,
 * origen del navegador y límite de solicitudes por IP.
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
  if (origin && host && new URL(origin).host !== host) return json(403, { ok: false });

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

  const url = process.env.LEADS_WEBHOOK_URL;
  const secret = process.env.LEADS_WEBHOOK_SECRET;
  if (!url || !secret) return json(503, { ok: false, configured: false });

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ secret, row: toRow(lead) }),
      redirect: "follow",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Apps Script ${res.status}`);
    return json(202, { ok: true, code: lead.code });
  } catch (e) {
    console.error("[leads] no se pudo registrar", lead.code, e instanceof Error ? e.message : e);
    return json(502, { ok: false });
  }
}

/** Fila tal como la escribe el Apps Script (mismo orden que HEADERS en Code.gs). */
function toRow(l: Lead) {
  const o = l.origin;
  return {
    receivedAt: new Date().toISOString(),
    code: l.code,
    kind: KIND_LABEL[l.kind],
    name: sheetSafe(l.name),
    community: sheetSafe(l.community),
    phone: sheetSafe(l.phone),
    message: sheetSafe(l.message),
    source: sheetSafe([...new Set([o.source, o.medium, o.campaign].filter(Boolean))].join(" / ")),
    landing: sheetSafe(o.landing),
    page: sheetSafe(l.page),
  };
}
