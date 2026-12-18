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
        <svg viewBox="0 0 600 340" role="img" aria-label="El sol alimenta un panel conectado por cable a las luces de una casa">
          <defs>
            <radialGradient id="sunlight">
              <stop stopColor="var(--color-sun)" stopOpacity=".55" />
              <stop offset="1" stopColor="var(--color-wasi)" stopOpacity="0" />
            </radialGradient>
            <pattern id="cells" width="26" height="24" patternUnits="userSpaceOnUse">
              <rect width="26" height="24" fill="var(--color-casa)" stroke="var(--color-casa-soft)" />
            </pattern>
          </defs>
          <g data-sun fill="var(--color-sun)">
            <circle cx="154" cy="90" r="110" fill="url(#sunlight)" />
            <circle cx="154" cy="90" r="36" />
            <circle cx="154" cy="90" r="53" fill="none" stroke="currentColor" className="text-sun" strokeWidth="6" strokeDasharray="3 15.5" />
          </g>
          <path d="M20 300H580M136 300v-65M97 300h78" stroke="var(--color-mist)" strokeWidth="4" />
          <g transform="translate(85 174) skewX(-18)">
            <rect width="156" height="96" rx="4" fill="url(#cells)" stroke="var(--color-line)" strokeWidth="4" />
            <rect data-panel width="156" height="96" rx="4" fill="var(--color-sun)" fillOpacity=".28" stroke="var(--color-sun)" strokeWidth="5" />
          </g>
          <path d="M225 238H340" stroke="var(--color-mist)" strokeWidth="5" />
          <g data-power>
            <path d="M302 238h38" stroke="var(--color-sun)" strokeWidth="6" strokeLinecap="round" />
            <circle cx="340" cy="238" r="21" fill="url(#sunlight)" />
          </g>
          <path d="M330 300V150L440 66l110 84v150Z" fill="var(--color-ink-3)" stroke="var(--color-casa-soft)" strokeWidth="4" />
          <path d="M304 165L440 57l136 108" fill="none" stroke="var(--color-wasi)" strokeWidth="14" strokeLinejoin="round" />
          <path d="M415 300v-91h50v91" fill="var(--color-casa)" stroke="var(--color-casa-soft)" strokeWidth="3" />
          <g data-lights fill="var(--color-sun)">
            {[376,504].map(x => (
              <g key={x}>
                <circle cx={x} cy="225" r="68" fill="url(#sunlight)" />
                <rect x={x-21} y="198" width="42" height="54" rx="3" />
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
