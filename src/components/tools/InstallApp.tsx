"use client";

import { useEffect, useState } from "react";
import { Check, Download, Share, Smartphone, SquarePlus, WifiOff, Zap } from "lucide-react";
import { Logo } from "@/components/ui/Logo";

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/** Instalar la página como app: botón nativo en Android/Chrome e instrucciones en iPhone. */
export function InstallApp() {
  const [evt, setEvt] = useState<BIPEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [help, setHelp] = useState(false);

  useEffect(() => {
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    setInstalled(window.matchMedia("(display-mode: standalone)").matches);
    const on = (e: Event) => {
      e.preventDefault();
      setEvt(e as BIPEvent);
    };
    const done = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", on);
    window.addEventListener("appinstalled", done);
    return () => {
      window.removeEventListener("beforeinstallprompt", on);
      window.removeEventListener("appinstalled", done);
    };
  }, []);

  const install = async () => {
    if (evt) {
      await evt.prompt();
      const c = await evt.userChoice;
      if (c.outcome === "accepted") setInstalled(true);
      setEvt(null);
    } else setHelp(true);
  };

  return (
    <div className="grid items-center gap-8 lg:grid-cols-12">
      {/* Teléfono */}
      <div className="flex justify-center lg:col-span-5">
        <div className="relative h-[26rem] w-[13rem] rounded-[2.4rem] border-[6px] border-[#2a303a] bg-ink p-3 shadow-[0_50px_90px_-30px_rgba(0,0,0,0.9)]">
          <span className="absolute left-1/2 top-2 h-4 w-16 -translate-x-1/2 rounded-full bg-[#2a303a]" />
          <div className="mt-6 grid grid-cols-4 gap-3 px-1">
            {Array.from({ length: 11 }, (_, i) => (
              <span key={i} className="aspect-square rounded-xl bg-white/[0.07]" />
            ))}
            <span className="relative flex flex-col items-center">
              <span className="grid aspect-square w-full animate-[pop_2.8s_ease-in-out_infinite] place-items-center rounded-xl bg-wasi shadow-[0_0_24px_rgba(236,102,49,0.7)]">
                <Zap className="size-5 text-white" />
              </span>
              <span className="mt-1 text-[0.5rem] text-white/80">WASI</span>
            </span>
          </div>
          <div className="absolute inset-x-3 bottom-4 rounded-2xl bg-white/[0.06] p-3">
            <Logo tone="light" className="origin-left scale-[0.8]" />
            <p className="mt-2 text-[0.6rem] leading-snug text-white/60">Catálogo, lista de pedido y herramientas a un toque.</p>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7">
        <ul className="grid gap-3 sm:grid-cols-3">
          {[
            { icon: Smartphone, t: "Un toque", d: "WASI en la pantalla de inicio, como una app." },
            { icon: Zap, t: "Abre rápido", d: "Guarda lo visitado para cargar con señal débil." },
            { icon: WifiOff, t: "Con poca señal", d: "Lo que ya abriste y tu lista siguen ahí aunque se caiga el internet." },
          ].map(({ icon: Icon, t, d }) => (
            <li key={t} className="rounded-2xl bg-white/[0.05] p-4">
              <Icon className="size-6 text-wasi" />
              <p className="mt-2 font-semibold">{t}</p>
              <p className="text-sm text-white/60">{d}</p>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={install}
          disabled={installed}
          className="mt-6 inline-flex min-h-14 items-center gap-3 rounded-full bg-wasi-deep px-8 text-lg font-semibold text-white shadow-[0_18px_40px_-12px_rgba(236,102,49,0.9)] transition hover:bg-wasi-glow disabled:bg-whatsapp disabled:text-ink"
        >
          {installed ? <Check className="size-5" /> : <Download className="size-5" />}
          {installed ? "Ya la tienes instalada" : "Instalar WASI en mi teléfono"}
        </button>
        {help && !installed && (
          <div className="mt-4 animate-[fadeUp_0.4s_ease-out_both] rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-sm text-white/75">
            {ios ? (
              <p className="flex flex-wrap items-center gap-1.5">
                En Safari, toca <Share className="inline size-4" /> <b>Compartir</b> y luego <SquarePlus className="inline size-4" /> <b>Agregar a pantalla de inicio</b>.
              </p>
            ) : (
              <p>
                En Chrome, abre el menú <b>⋮</b> y toca <b>Instalar app</b> o <b>Agregar a la pantalla principal</b>.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
