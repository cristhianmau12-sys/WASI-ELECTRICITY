"use client";

import { useState } from "react";
import { CheckCircle2, Mail } from "lucide-react";
import { business } from "@/data/business";
import { LIMITS, phoneError } from "@/lib/leads/core";
import { useLeadGate } from "@/components/leads/LeadGate";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

const topics = ["Consulta de producto", "Solicitud de cotización", "Energía solar", "Asistencia técnica", "Otro"];

/**
 * Formulario de consultas. Por WhatsApp pasa por LeadGate (código WASI y
 * registro de la solicitud); por correo abre la aplicación del visitante.
 */
export function ContactForm() {
  const [data, setData] = useState({ name: "", phone: "", topic: topics[0], message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<null | "whatsapp" | "email">(null);
  const { openLead } = useLeadGate();

  const compose = () =>
    `Hola WASI Electricidad, soy ${data.name.trim()}.\n\nMotivo: ${data.topic}\n${data.message.trim()}${
      data.phone.trim() ? `\n\nMi teléfono: ${data.phone.trim()}` : ""
    }`;

  const validate = () => {
    const e: Record<string, string> = {};
    if (!data.name.trim()) e.name = "Escribe tu nombre.";
    const phone = phoneError(data.phone);
    if (phone) e.phone = phone;
    if (data.message.trim().length < 5) e.message = "Cuéntanos un poco más sobre lo que necesitas.";
    setErrors(e);
    // El foco va al primer campo con error (los id del formulario coinciden con las claves).
    const first = ["name", "phone", "message"].find((k) => e[k]);
    if (first) document.getElementById(first)?.focus();
    return Object.keys(e).length === 0;
  };

  const send = (via: "whatsapp" | "email") => {
    if (!validate()) return;
    if (via === "whatsapp") {
      openLead(compose(), {
        kind: "contacto",
        prefill: { name: data.name.trim(), phone: data.phone.trim() },
        onSent: () => setSent("whatsapp"),
      });
      return;
    }
    const url = `mailto:${business.email}?subject=${encodeURIComponent(`${data.topic} - ${data.name.trim()}`)}&body=${encodeURIComponent(compose())}`;
    window.open(url, "_self", "noopener");
    setSent(via);
  };

  if (sent)
    return (
      <div role="status" className="flex flex-col items-start gap-4 rounded-[2rem] bg-white p-8 sm:p-10">
        <CheckCircle2 className="size-12 text-whatsapp" />
        <h2 className="font-wide text-2xl font-extrabold">¡Tu mensaje está listo!</h2>
        <p className="text-ink/70">
          {sent === "whatsapp"
            ? "Abrimos WhatsApp con tu consulta escrita. Solo presiona enviar y te responderemos por ese medio."
            : "Abrimos tu aplicación de correo con la consulta escrita. Solo presiona enviar."}
        </p>
        <button onClick={() => setSent(null)} className="font-semibold text-wasi-deep underline underline-offset-4">
          Escribir otra consulta
        </button>
      </div>
    );

  const field = "mt-2 w-full rounded-xl border bg-white px-4 py-3.5 text-base outline-none transition focus:border-wasi";

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        send("whatsapp");
      }}
      className="space-y-5 rounded-[2rem] bg-white p-6 sm:p-10"
    >
      <div>
        <label htmlFor="name" className="font-medium">
          Nombre
        </label>
        <input
          id="name"
          autoComplete="name"
          maxLength={LIMITS.name}
          value={data.name}
          onChange={(e) => setData({ ...data, name: e.target.value })}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "name-err" : undefined}
          className={`${field} ${errors.name ? "border-red-500" : "border-ink/15"}`}
        />
        {errors.name && (
          <p id="name-err" className="mt-1.5 text-sm text-red-600">
            {errors.name}
          </p>
        )}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="phone" className="font-medium">
            Teléfono <span className="font-normal text-ink/65">(opcional)</span>
          </label>
          <input
            id="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={LIMITS.phone}
            value={data.phone}
            onChange={(e) => setData({ ...data, phone: e.target.value })}
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? "phone-err" : undefined}
            className={`${field} ${errors.phone ? "border-red-500" : "border-ink/15"}`}
          />
          {errors.phone && (
            <p id="phone-err" className="mt-1.5 text-sm text-red-600">
              {errors.phone}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="topic" className="font-medium">
            Motivo
          </label>
          <select
            id="topic"
            value={data.topic}
            onChange={(e) => setData({ ...data, topic: e.target.value })}
            className={`${field} border-ink/15`}
          >
            {topics.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="message" className="font-medium">
          ¿En qué te ayudamos?
        </label>
        <textarea
          id="message"
          rows={5}
          maxLength={1500}
          value={data.message}
          onChange={(e) => setData({ ...data, message: e.target.value })}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "msg-err" : undefined}
          className={`${field} resize-y ${errors.message ? "border-red-500" : "border-ink/15"}`}
        />
        {errors.message && (
          <p id="msg-err" className="mt-1.5 text-sm text-red-600">
            {errors.message}
          </p>
        )}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="submit"
          className="flex min-h-14 items-center justify-center gap-2 rounded-full bg-whatsapp px-6 font-semibold text-ink transition hover:brightness-105"
        >
          <WhatsAppIcon className="size-5" />
          Enviar por WhatsApp
        </button>
        <button
          type="button"
          onClick={() => send("email")}
          className="flex min-h-14 items-center justify-center gap-2 rounded-full border border-ink/15 px-6 font-semibold transition hover:border-wasi hover:text-wasi"
        >
          <Mail className="size-5" />
          Enviar por correo
        </button>
      </div>
    </form>
  );
}
