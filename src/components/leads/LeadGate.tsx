"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import { business } from "@/data/business";
import { destinoWhatsApp, waLink } from "@/lib/whatsapp";
import { track } from "@/lib/analytics";
import { useConsent } from "@/lib/consent";
import { esDueno } from "@/lib/dueno";
import {
  KIND_LABEL,
  composeMessage,
  generateCode,
  inferKind,
  parseBusinessWaHref,
  validateContact,
  type FieldErrors,
  type LeadKind,
} from "@/lib/leads/core";
import { captureOrigin, getOrigin } from "@/lib/leads/origin";
import { forgetProfile, loadProfile, saveProfile, type Profile } from "@/lib/leads/profile";
import { sendLead } from "@/lib/leads/submit";
import { useScrollLock } from "@/lib/useDialog";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

type Request = {
  base: string;
  kind: LeadKind;
  prefill?: Partial<Pick<Profile, "name" | "community" | "phone">>;
  /** Se llama cuando WhatsApp se abrió (no si el cliente cerró el formulario). */
  onSent?: () => void;
};
type Ctx = {
  openLead: (base: string, opts?: Partial<Omit<Request, "base">>) => void;
  /** Hay un formulario o aviso de pedido en pantalla: lo demás no debe taparlo. */
  ocupado: boolean;
};

const LeadCtx = createContext<Ctx | null>(null);

export function useLeadGate() {
  const c = useContext(LeadCtx);
  if (!c) throw new Error("useLeadGate debe usarse dentro de <LeadGate>");
  return c;
}

/**
 * Abre WhatsApp en una pestaña nueva. Sin "noopener" en las opciones, porque
 * con él window.open devuelve siempre null y no se sabría si se bloqueó; se
 * corta `opener` a mano. Si se bloquea, el aviso muestra un enlace directo.
 */
function openWhatsApp(url: string): boolean {
  try {
    const w = window.open(url, "_blank");
    if (w) {
      w.opener = null;
      return true;
    }
  } catch {}
  return false;
}

/**
 * Puerta de captación. Todo enlace al WhatsApp del negocio pasa por aquí:
 *
 * 1. Intercepta el clic (delegado en el documento, así cubre cualquier botón
 *    que use `waLink`, `productInquiry`, `quoteRequest` o `quoteListMessage`).
 * 2. Pide nombre, comunidad y permiso la primera vez; después recuerda los
 *    datos si el cliente lo aceptó.
 * 3. Genera el código WASI-XXXXX, registra la solicitud y abre WhatsApp con el
 *    código al inicio del mensaje.
 *
 * Para que un enlace al negocio NO pase por aquí: `data-lead="off"`.
 * En modo dueño (src/lib/dueno.ts) no se registra nada: abre WhatsApp directo.
 * Para fijar el tipo de solicitud: `data-lead-kind="solar"`.
 */
export function LeadGate({ children }: { children: React.ReactNode }) {
  const [request, setRequest] = useState<Request | null>(null);
  const [done, setDone] = useState<{ code: string | null; name: string; url: string; opened: boolean } | null>(null);

  const dispatch = useCallback((req: Request, contact: Omit<Profile, "consentAt">) => {
    const code = generateCode();
    const message = composeMessage({ code, base: req.base, ...contact });
    sendLead({
      code,
      kind: req.kind,
      ...contact,
      message: req.base,
      page: location.pathname,
      origin: getOrigin(),
      createdAt: new Date().toISOString(),
    });
    track("generate_lead", { lead_kind: req.kind, lead_code: code });
    track("open_whatsapp", { lead_kind: req.kind });
    const url = destinoWhatsApp(waLink(message));
    setDone({ code, name: contact.name, url, opened: openWhatsApp(url) });
    req.onSent?.();
  }, []);

  const openLead = useCallback<Ctx["openLead"]>(
    (base, opts) => {
      // Modo dueño: el dueño probando su propia web no crea solicitudes ni eventos.
      if (esDueno()) {
        openWhatsApp(destinoWhatsApp(waLink(base)));
        opts?.onSent?.();
        return;
      }
      const req: Request = { ...opts, base, kind: opts?.kind ?? inferKind(base) };
      const saved = loadProfile();
      if (saved) {
        dispatch(req, { name: saved.name, community: saved.community, phone: opts?.prefill?.phone || saved.phone });
        return;
      }
      track("open_lead_form", { lead_kind: req.kind });
      setRequest(req);
    },
    [dispatch],
  );

  // También al cambiar el permiso de cookies: decide si el origen dura la visita o 30 días.
  const consent = useConsent();
  useEffect(captureOrigin, [consent]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.dataset.lead === "off" || esDueno()) return;
      const text = parseBusinessWaHref(a.href, business.whatsapp);
      if (text === null) return;
      e.preventDefault();
      openLead(text, { kind: (a.dataset.leadKind as LeadKind) || undefined });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [openLead]);

  useEffect(() => {
    if (!done?.opened) return; // si WhatsApp no se abrió, el aviso con el enlace se queda
    const t = setTimeout(() => setDone(null), 12000);
    return () => clearTimeout(t);
  }, [done]);

  return (
    <LeadCtx.Provider value={{ openLead, ocupado: !!(request || done) }}>
      {children}
      {request && (
        <LeadDialog
          request={request}
          onClose={() => setRequest(null)}
          onSubmit={(contact, remember) => {
            if (remember) saveProfile({ ...contact, consentAt: new Date().toISOString() });
            setRequest(null);
            dispatch(request, contact);
          }}
          onSkip={() => {
            setRequest(null);
            track("open_whatsapp", { lead_kind: request.kind, registered: "no" });
            const url = destinoWhatsApp(waLink(request.base));
            setDone({ code: null, name: "", url, opened: openWhatsApp(url) });
            request.onSent?.();
          }}
        />
      )}
      {done && (
        <div
          role="status"
          className="fixed inset-x-4 bottom-24 z-[70] mx-auto flex max-w-md items-start gap-3 rounded-2xl bg-ink p-4 text-white shadow-2xl sm:bottom-8"
        >
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-whatsapp" aria-hidden />
          <div className="flex-1 text-sm">
            <p className="font-semibold">
              {done.code ? (
                <>
                  Solicitud <span className="font-mono">{done.code}</span> lista en WhatsApp
                </>
              ) : (
                "Tu mensaje está listo en WhatsApp"
              )}
            </p>
            <p className="mt-0.5 text-white/70">
              Solo presiona enviar.{done.code ? " Con ese código te damos seguimiento." : ""}
            </p>
            {done.code && (
              <a href={`/pedido?c=${done.code}`} className="mt-1 inline-block text-xs font-semibold text-wasi-glow underline underline-offset-4">
                Después puedes ver el avance en Sigue tu pedido
              </a>
            )}
            <a
              href={done.url}
              target="_blank"
              rel="noopener noreferrer"
              data-lead="off"
              className={`mt-3 inline-flex min-h-10 items-center gap-2 rounded-full bg-whatsapp px-4 font-semibold text-ink ${done.opened ? "text-xs" : "text-sm"}`}
            >
              <WhatsAppIcon className="size-4" />
              {done.opened ? "¿No se abrió? Abrir WhatsApp" : "Abrir WhatsApp"}
            </a>
            {done.name && (
              <button
                onClick={() => {
                  forgetProfile();
                  setDone(null);
                }}
                className="mt-2 block text-xs font-semibold text-wasi-glow underline underline-offset-4"
              >
                ¿No eres {done.name}? Cambiar mis datos
              </button>
            )}
          </div>
          <button onClick={() => setDone(null)} aria-label="Cerrar aviso" className="grid size-8 place-items-center rounded-full hover:bg-white/10">
            <X className="size-4" />
          </button>
        </div>
      )}
    </LeadCtx.Provider>
  );
}

function LeadDialog({
  request,
  onClose,
  onSubmit,
  onSkip,
}: {
  request: Request;
  onClose: () => void;
  onSubmit: (contact: Omit<Profile, "consentAt">, remember: boolean) => void;
  onSkip: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [data, setData] = useState({
    name: request.prefill?.name ?? "",
    community: request.prefill?.community ?? "",
    phone: request.prefill?.phone ?? "",
    consent: false,
    remember: true,
    website: "", // trampa para bots: un humano nunca la ve
  });
  const [otroTel, setOtroTel] = useState(!!request.prefill?.phone);
  const [errors, setErrors] = useState<FieldErrors>({});
  /** Actualiza un campo y borra su error en cuanto el cliente lo corrige. */
  const set = <K extends keyof typeof data>(k: K, v: (typeof data)[K]) => {
    setData((d) => ({ ...d, [k]: v }));
    if (k in errors) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  useScrollLock(true);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const restore = document.activeElement as HTMLElement | null;
    d.showModal();
    // autoFocus corre antes de abrir el diálogo y no tiene efecto: se enfoca aquí el primer dato.
    d.querySelector<HTMLInputElement>("input[name=name]")?.focus({ preventScroll: true });
    return () => {
      if (restore?.isConnected && restore !== document.body) restore.focus({ preventScroll: true });
    };
  }, []);

  const preview = request.base.split("\n").filter(Boolean).join(" · ").replace(/^Hola WASI Electricidad, /, "");
  const field = "mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-base outline-none transition focus:border-wasi aria-[invalid=true]:border-wasi-deep";
  const err = (k: keyof FieldErrors) =>
    errors[k] ? (
      <p id={`${id}-${k}-err`} className="mt-1 text-sm text-wasi-deep">
        {errors[k]}
      </p>
    ) : null;

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      aria-labelledby={`${id}-title`}
      className="m-auto w-[min(100%-1.5rem,30rem)] max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-[1.75rem] bg-paper p-0 text-ink shadow-2xl backdrop:bg-ink/70 backdrop:backdrop-blur-sm"
    >
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (data.website) return onClose(); // bot
          const v = validateContact(data);
          setErrors(v);
          if (Object.keys(v).length) {
            const first = Object.keys(v)[0];
            (e.currentTarget.elements.namedItem(first) as HTMLElement | null)?.focus();
            return;
          }
          onSubmit({ name: data.name.trim(), community: data.community.trim(), phone: data.phone.trim() }, data.remember);
        }}
        className="p-5 sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-wasi-deep">{KIND_LABEL[request.kind]}</p>
            <h2 id={`${id}-title`} className="mt-1 font-heading text-2xl font-bold leading-tight">
              ¿A nombre de quién?
            </h2>
          </div>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label="Cerrar"
            className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-ink/5"
          >
            <X className="size-5" />
          </button>
        </div>
        {preview && (
          <div className="mt-3 rounded-xl bg-sand px-4 py-3">
            <p className="line-clamp-2 text-sm text-ink/75 first-letter:uppercase">{preview}</p>
          </div>
        )}

        <div className="mt-4 space-y-3.5">
          <div>
            <label htmlFor={`${id}-name`} className="font-medium">Nombre</label>
            <input
              id={`${id}-name`}
              name="name"
              autoComplete="name"
              maxLength={80}
              value={data.name}
              onChange={(e) => set("name", e.target.value)}
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? `${id}-name-err` : undefined}
              className={field}
            />
            {err("name")}
          </div>
          <div>
            <label htmlFor={`${id}-community`} className="font-medium">Comunidad o sector</label>
            <input
              id={`${id}-community`}
              name="community"
              autoComplete="address-level3"
              maxLength={80}
              placeholder="Ej.: Shushufindi centro, Limoncocha"
              value={data.community}
              onChange={(e) => set("community", e.target.value)}
              aria-invalid={!!errors.community}
              aria-describedby={errors.community ? `${id}-community-err` : undefined}
              className={field}
            />
            {err("community")}
          </div>
          {otroTel ? (
          <div>
            <label htmlFor={`${id}-phone`} className="font-medium">
              Otro teléfono <span className="font-normal text-ink/65">(opcional)</span>
            </label>
            <input
              id={`${id}-phone`}
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={20}
              value={data.phone}
              onChange={(e) => set("phone", e.target.value)}
              aria-invalid={!!errors.phone}
              aria-describedby={`${id}-phone-hint${errors.phone ? ` ${id}-phone-err` : ""}`}
              className={field}
            />
            <p id={`${id}-phone-hint`} className="mt-1 text-xs text-ink/65">
              Solo si quieres que te contactemos a un número distinto al de tu WhatsApp.
            </p>
            {err("phone")}
          </div>
          ) : (
            <button type="button" onClick={() => setOtroTel(true)} className="min-h-11 text-sm font-semibold text-casa underline underline-offset-4">
              Responderme a otro número
            </button>
          )}
          <input
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden
            value={data.website}
            onChange={(e) => set("website", e.target.value)}
            className="absolute -left-[9999px] size-px opacity-0"
          />
          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              name="consent"
              checked={data.consent}
              onChange={(e) => set("consent", e.target.checked)}
              aria-invalid={!!errors.consent}
              aria-describedby={errors.consent ? `${id}-consent-err` : undefined}
              className="mt-0.5 size-5 shrink-0 accent-wasi"
            />
            <span>
              Acepto que {business.name} registre esta solicitud para responderme y darle seguimiento.{" "}
              <Link href="/privacidad" target="_blank" className="font-semibold underline underline-offset-4">
                Aviso de privacidad
              </Link>
            </span>
          </label>
          {err("consent")}
          <label className="flex items-center gap-3 text-sm text-ink/70">
            <input
              type="checkbox"
              checked={data.remember}
              onChange={(e) => set("remember", e.target.checked)}
              className="size-5 shrink-0 accent-wasi"
            />
            Recordar mis datos en este teléfono
          </label>
        </div>

        <button
          type="submit"
          className="mt-4 flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-whatsapp px-6 py-4 font-semibold text-ink transition hover:brightness-105"
        >
          <WhatsAppIcon className="size-5" />
          Continuar a WhatsApp
        </button>
        <p className="mt-2 text-center text-xs text-ink/65">Se abre WhatsApp con tu mensaje listo. Solo presiona enviar.</p>
        <button
          type="button"
          onClick={onSkip}
          className="mt-1 min-h-11 w-full py-2 text-center text-sm text-ink/60 underline-offset-4 hover:text-ink hover:underline"
        >
          Prefiero escribir sin dejar mis datos
        </button>
      </form>
    </dialog>
  );
}
