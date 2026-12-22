import { WasiMark } from "@/components/ui/Logo";

/**
 * Frente del local redibujado en código a partir de la foto nocturna real
 * (Facebook): rótulo naranja corrido con "WASI" y "Electricidad" en blanco
 * iluminado y el ícono azul de la casa; abajo, la pared blanca con afiches,
 * dos vitrinas abiertas con interior blanco iluminado separadas por columnas
 * naranjas, la esquina que dobla a la derecha y la vereda.
 *
 * La vitrina [data-door] queda vacía: el interior que se ve ahí es la capa
 * "portal" de la antigua portada, que crece hasta llenar la pantalla al hacer scroll.
 */
export function Facade() {
  const wasi = "WASI".split("");
  const elec = "Electricidad".split("");
  const pillar =
    "relative bg-[linear-gradient(90deg,#b4470f_0%,#ec6a21_35%,#f58a3c_55%,#c9530f_100%)] shadow-[inset_0_0_0.6cqw_rgba(0,0,0,0.35)]";

  return (
    <div
      className="relative mx-auto w-[min(96vw,1060px,calc((100svh-36.5rem)*2.25))] min-w-[min(96vw,430px)] select-none [container-type:inline-size]"
      aria-hidden="true"
    >
      <div className="relative flex">
        {/* Fachada principal */}
        <div className="relative w-[93%]">
          {/* Rótulo */}
          <div
            data-fascia
            className="relative flex h-[10.5cqw] items-center overflow-hidden bg-[linear-gradient(180deg,#ff7a36_0%,#ef5a1c_40%,#d9481a_100%)] pl-[3.5%] pr-[2.5%] shadow-[0_0_120px_12px_rgba(236,102,49,0.45),inset_0_-0.5cqw_0_rgba(0,0,0,0.2),inset_0_0.25cqw_0_rgba(255,255,255,0.3)]"
          >
            <span className="font-sign whitespace-nowrap text-[6.8cqw] font-black leading-none tracking-[0.06em]">
              {wasi.map((l, i) => (
                <span key={i} data-letter className="neon-cool inline-block">
                  {l}
                </span>
              ))}
            </span>
            <span className="ml-[8%] font-sign whitespace-nowrap text-[2.6cqw] font-extrabold leading-none tracking-[0.12em]">
              {elec.map((l, i) => (
                <span key={i} data-letter className="neon-cool inline-block">
                  {l}
                </span>
              ))}
            </span>
            <span
              data-sign-icon
              className="ml-auto grid aspect-square h-[58%] place-items-center rounded-[14%] bg-[linear-gradient(160deg,#3d8bff,#1557d6)] text-white shadow-[0_0_2.4cqw_rgba(80,150,255,0.85),inset_0_0_0.8cqw_rgba(255,255,255,0.35)]"
            >
              <WasiMark className="h-[74%] w-[74%] drop-shadow-[0_0_6px_rgba(255,255,255,0.9)]" strokeWidth={3.2} />
            </span>
            <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/20 to-transparent" />
          </div>

          {/* Planta baja */}
          <div className="relative grid h-[27cqw] grid-cols-[13%_3.2%_1fr_3.6%_1fr_3.6%] bg-[#0e1013]">
            {/* Pared blanca con afiches */}
            <span data-interior className="relative overflow-hidden bg-[linear-gradient(180deg,#f4f1ea,#e2ddd2)]">
              <span className="absolute left-[14%] top-[16%] h-[46%] w-[30%] bg-[linear-gradient(180deg,#2f8cff,#1c4fa8)] opacity-80" />
              <span className="absolute left-[52%] top-[22%] h-[38%] w-[30%] bg-[linear-gradient(180deg,#ec6631,#b8420f)] opacity-75" />
              <span className="absolute inset-x-0 bottom-0 h-[10%] bg-[#cfc8ba]" />
            </span>
            <span className={pillar} />
            {/* Vitrina 1: estanterías iluminadas */}
            <span data-interior className="relative overflow-hidden bg-[linear-gradient(180deg,#ffffff,#f1f4f7_55%,#dfe5ea)]">
              <span className="absolute inset-x-0 top-0 h-[9%] bg-[linear-gradient(180deg,#5b6068,#3a3e45)]" />
              <span className="absolute left-[4%] right-[38%] top-[18%] bottom-[16%] bg-[repeating-linear-gradient(180deg,transparent_0_23%,#8b9096_23%_25%)]" />
              <span className="absolute left-[4%] right-[38%] top-[18%] bottom-[16%] bg-[repeating-linear-gradient(90deg,#2f8cff_0_6%,#f5f5f5_6%_10%,#e05a1e_10%_15%,#c9ccd0_15%_20%,#3a3f47_20%_24%,#f5f5f5_24%_30%)] opacity-70 [mask-image:repeating-linear-gradient(180deg,transparent_0_7%,#000_7%_21%,transparent_21%_25%)]" />
              <span className="absolute bottom-[16%] right-[8%] h-[46%] w-[22%] bg-[linear-gradient(180deg,#e9edf1,#c9d0d7)] shadow-[inset_0_0_0_0.2cqw_#9aa3ad]" />
              <span className="absolute inset-x-0 bottom-0 h-[16%] bg-[linear-gradient(180deg,#d7dce1,#c3c9cf)]" />
              <span className="absolute left-[52%] bottom-[16%] h-[34%] w-[4%] rounded-t-full bg-[#2a2e35]" />
              <span className="absolute inset-0 bg-[linear-gradient(115deg,transparent_35%,rgba(255,255,255,0.45)_48%,transparent_58%)]" />
            </span>
            <span className={pillar} />
            {/* Vitrina 2: la puerta por la que se entra (el interior lo pone el portal del Hero) */}
            <span data-door className="relative overflow-hidden bg-[#f4f1ea]">
              <span className="absolute inset-x-0 top-0 z-10 h-[9%] bg-[linear-gradient(180deg,#5b6068,#3a3e45)]" />
            </span>
            <span className={pillar} />
          </div>
        </div>

        {/* Esquina que dobla a la derecha */}
        <div className="relative w-[7%] [transform:perspective(40cqw)_rotateY(-38deg)] [transform-origin:left_center]">
          <div className="h-[10.5cqw] bg-[linear-gradient(180deg,#d7531c,#b03d12)]" />
          <div className="relative h-[27cqw] bg-[linear-gradient(90deg,#d9dde2,#9aa1a9)]">
            <span className="absolute inset-y-0 right-0 w-[30%] bg-[linear-gradient(90deg,#c9530f,#8f3409)]" />
          </div>
        </div>
      </div>

      {/* Vereda y bordillo */}
      <div className="h-[1.6cqw] bg-[linear-gradient(180deg,#9a9da3,#6c7077)]" />
      <div className="h-[0.7cqw] bg-[#e4c341]/70" />
      {/* Luz que cae sobre la calle */}
      <div className="pointer-events-none absolute -bottom-24 left-1/2 h-40 w-[120%] -translate-x-1/2 bg-[radial-gradient(ellipse_at_top,rgba(255,240,220,0.28),rgba(236,102,49,0.18)_35%,transparent_65%)] blur-2xl" />
    </div>
  );
}
