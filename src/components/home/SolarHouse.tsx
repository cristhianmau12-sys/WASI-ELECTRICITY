import { Button } from "@/components/ui/Button";
import { ScrollScene } from "./ScrollScene";

export function SolarHouse() {
  return (
    <ScrollScene scene="solar" className="bg-ink text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-6 px-5 py-12 sm:px-8 lg:grid-cols-[2fr_3fr] lg:py-16">
        <div>
          <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-sun">Energía solar</p>
          <h2 id="solar-intro" className="home-title">La casa que se enciende</h2>
          <p className="my-6 max-w-sm text-white/85">Del panel a tus focos. Calculamos qué sistema necesita tu casa y lo instalamos.</p>
          <Button href="/energia-solar">Explorar energía solar</Button>
        </div>
        <svg className="w-full overflow-visible" viewBox="0 0 600 340" role="img" aria-label="El sol alimenta un panel conectado por cable a las luces de una casa">
          <defs>
            <radialGradient id="sunlight">
              <stop stopColor="var(--color-sun)" stopOpacity=".55" />
              <stop offset="1" stopColor="var(--color-wasi)" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="solar-beam" x2="0" y2="1">
              <stop stopColor="var(--color-sun)" stopOpacity="0" />
              <stop offset="1" stopColor="var(--color-sun)" stopOpacity=".36" />
            </linearGradient>
            <linearGradient id="solar-cable">
              <stop stopColor="var(--color-wasi)" />
              <stop offset="1" stopColor="var(--color-sun)" />
            </linearGradient>
            <radialGradient id="solar-flare">
              <stop stopColor="var(--color-white)" />
              <stop offset=".15" stopColor="var(--color-sun)" />
              <stop offset=".45" stopColor="var(--color-wasi-glow)" stopOpacity=".7" />
              <stop offset="1" stopColor="var(--color-wasi)" stopOpacity="0" />
            </radialGradient>
            <pattern id="cells" width="26" height="24" patternUnits="userSpaceOnUse">
              <rect width="26" height="24" fill="var(--color-casa)" stroke="var(--color-casa-soft)" />
            </pattern>
          </defs>
          <path d="M0 300V257l58-43 37 13 87-72 61 46 59-35 62 41 88-104 148 106v91Z" fill="var(--color-casa)" opacity=".15" />
          <path d="M0 300v-39l87-22 96 19 110-53 141 48 166-33v80Z" fill="var(--color-ink-2)" />
          <g data-sun fill="var(--color-sun)">
            <circle cx="154" cy="90" r="110" fill="url(#sunlight)" />
            <circle cx="154" cy="90" r="36" />
            <circle cx="154" cy="90" r="53" fill="none" stroke="currentColor" className="text-sun" strokeWidth="6" strokeDasharray="3 15.5" />
          </g>
          <path data-panel d="M141 109h26l74 65H85Z" fill="url(#solar-beam)" />
          <path d="M20 300H580M136 300v-65M97 300h78" stroke="var(--color-mist)" strokeWidth="4" />
          <g transform="translate(85 174) skewX(-18)">
            <rect width="156" height="96" rx="4" fill="url(#cells)" stroke="var(--color-line)" strokeWidth="4" />
            <rect data-panel width="156" height="96" rx="4" fill="var(--color-sun)" fillOpacity=".28" stroke="var(--color-sun)" strokeWidth="5" />
          </g>
          <path d="M218 238H330" stroke="var(--color-mist)" strokeWidth="5" />
          <path data-charge d="M218 238H330" stroke="url(#solar-cable)" strokeWidth="5" />
          <g data-power>
            <ellipse cx="321" cy="238" rx="75" ry="5" fill="url(#solar-flare)" />
            <ellipse cx="330" cy="238" rx="28" ry="13" fill="url(#solar-flare)" />
            <circle cx="330" cy="238" r="36" fill="url(#sunlight)" />
            <circle cx="330" cy="238" r="4" fill="var(--color-white)" />
          </g>
          <path d="M330 300V150L440 66l110 84v150Z" fill="var(--color-ink-3)" stroke="var(--color-casa-soft)" strokeWidth="4" />
          <path d="M304 165L440 57l136 108" fill="none" stroke="var(--color-wasi)" strokeWidth="14" strokeLinejoin="round" />
          <path d="M415 300v-91h50v91" fill="var(--color-casa)" stroke="var(--color-casa-soft)" strokeWidth="3" />
          <path d="M355 198h42v54h-42Zm128 0h42v54h-42Z" fill="var(--color-ink)" />
          <circle cx="440" cy="146" r="17" fill="var(--color-ink)" />
          <g data-lights fill="var(--color-sun)">
            <ellipse cx="440" cy="301" rx="139" ry="21" fill="url(#sunlight)" />
            {[376, 504].map((x) => (
              <g key={x}>
                <circle cx={x} cy="225" r="68" fill="url(#sunlight)" />
                <rect x={x - 21} y="198" width="42" height="54" rx="3" />
                <path d={`M${x} 198v54m-21-30h42`} stroke="var(--color-ink)" strokeWidth="4" />
              </g>
            ))}
            <circle cx="440" cy="146" r="50" fill="url(#sunlight)" />
            <circle cx="440" cy="146" r="17" />
          </g>
        </svg>
      </div>
    </ScrollScene>
  );
}
