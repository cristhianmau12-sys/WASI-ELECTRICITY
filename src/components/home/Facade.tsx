import { WasiMark } from "@/components/ui/Logo";

/**
 * Fachada del local redibujada en código a partir de la foto nocturna del
 * rótulo: banda naranja iluminada, letras blancas y el ícono de la casa.
 */
export function Facade() {
  const wasi = "WASI".split("");
  const elec = "Electricidad".split("");
  return (
    <div className="relative mx-auto w-[min(94vw,1000px,calc((100svh-38rem)*2.55))] min-w-[min(94vw,420px)] select-none [container-type:inline-size]" aria-hidden="true">
      {/* Rótulo */}
      <div
        data-fascia
        className="relative flex h-[12cqw] items-center justify-between overflow-hidden rounded-t-[1.4cqw] bg-[linear-gradient(180deg,#ff7d33_0%,#f2601c_45%,#cf4610_100%)] px-[4.5%] shadow-[0_0_120px_10px_rgba(242,96,28,0.45),inset_0_-6px_0_rgba(0,0,0,0.18),inset_0_2px_0_rgba(255,255,255,0.25)]"
      >
        <div className="flex items-center gap-[4%]">
          <span className="font-wide whitespace-nowrap text-[8.2cqw] font-black leading-none tracking-[0.02em]">
            {wasi.map((l, i) => (
              <span key={i} data-letter className="neon inline-block">
                {l}
              </span>
            ))}
          </span>
          <span className="font-wide whitespace-nowrap text-[2.5cqw] font-bold leading-none tracking-[0.16em]">
            {elec.map((l, i) => (
              <span key={i} data-letter className="neon inline-block">
                {l}
              </span>
            ))}
          </span>
        </div>
        <span
          data-sign-icon
          className="grid aspect-square h-[62%] place-items-center rounded-[18%] border-[0.35cqw] border-white/90 text-white shadow-[0_0_24px_rgba(255,255,255,0.6),inset_0_0_14px_rgba(255,255,255,0.35)]"
        >
          <WasiMark className="h-[78%] w-[78%] drop-shadow-[0_0_8px_rgba(140,194,255,0.95)] [&_[data-bolt]]:fill-volt-soft" strokeWidth={3.4} />
        </span>
        <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/20 to-transparent" />
      </div>

      {/* Vitrinas */}
      <div className="relative grid h-[26cqw] grid-cols-[5%_1fr_5%_0.8fr_5%_1fr_5%] bg-[#15181d]">
        {[0, 1, 2, 3, 4, 5, 6].map((i) =>
          i % 2 === 0 ? (
            <span
              key={i}
              className="bg-[linear-gradient(90deg,#9a3a0c,#d35416_40%,#a8420f)] shadow-[inset_0_0_10px_rgba(0,0,0,0.4)]"
            />
          ) : (
            <span key={i} data-interior className="relative overflow-hidden border-x border-[#0b0d10]">
              <span
                className={`absolute inset-0 ${
                  i === 3
                    ? "bg-[linear-gradient(180deg,#ffe9c7,#ffc98a_70%,#e79a52)]"
                    : "bg-[linear-gradient(180deg,#fff6e6,#ffe2b8_60%,#f3b06a)]"
                }`}
              />
              {i !== 3 ? (
                <>
                  <span className="absolute inset-x-[6%] inset-y-[10%] bg-[repeating-linear-gradient(180deg,transparent_0_22%,rgba(60,40,25,0.55)_22%_24%)]" />
                  <span className="absolute inset-x-[6%] inset-y-[10%] bg-[repeating-linear-gradient(90deg,rgba(242,96,28,0.0)_0_9%,rgba(47,140,255,0.28)_9%_13%,rgba(242,96,28,0.0)_13%_19%,rgba(60,40,25,0.25)_19%_24%)] [mask-image:repeating-linear-gradient(180deg,transparent_0_8%,#000_8%_22%,transparent_22%_24%)]" />
                </>
              ) : (
                <>
                  <span className="absolute inset-x-[10%] bottom-0 top-[8%] border-x-[3px] border-t-[3px] border-[#2a2f36]" />
                  <span className="absolute bottom-[38%] left-[46%] h-[14%] w-[2px] bg-[#2a2f36]" />
                  <span className="absolute bottom-[38%] left-[54%] h-[14%] w-[2px] bg-[#2a2f36]" />
                </>
              )}
              <span className="absolute inset-0 bg-[linear-gradient(115deg,transparent_30%,rgba(255,255,255,0.35)_45%,transparent_55%)]" />
            </span>
          ),
        )}
      </div>
      <div className="h-[0.9cqw] bg-[#3a3f47]" />
      {/* Reflejo en la calle */}
      <div className="pointer-events-none absolute -bottom-24 left-1/2 h-40 w-[120%] -translate-x-1/2 bg-[radial-gradient(ellipse_at_top,rgba(242,96,28,0.35),transparent_65%)] blur-2xl" />
    </div>
  );
}
