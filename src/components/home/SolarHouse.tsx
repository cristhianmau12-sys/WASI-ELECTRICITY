import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { quoteRequest } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { ScrollScene } from "./ScrollScene";

export function SolarHouse() {
  return (
    <ScrollScene scene="solar" className="solar-scene bg-ink text-white">
      <div data-stage className="mx-auto grid max-w-7xl items-center gap-6 px-5 py-10 sm:px-8 lg:grid-cols-[2fr_3fr] lg:py-14">
        <div>
          <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-sun">Energía solar</p>
          <h2 id="solar-intro" className="home-title">La casa que se enciende</h2>
          <p className="my-6 max-w-sm text-white/85">Del panel al inversor y de ahí a tus luces. Calculamos e instalamos el sistema que necesita tu casa.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <a data-magnet href={quoteRequest("un sistema solar con instalación")} target="_blank" rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-wasi-deep px-5 font-semibold shadow-cta hover:bg-wasi-deeper">
              <WhatsAppIcon className="size-5" /> Cotizar sistema solar
            </a>
            <Link href="/energia-solar" className="inline-flex min-h-11 items-center gap-1 font-semibold hover:text-casa-soft">
              Cómo funciona <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </div>
        <svg className="w-full" viewBox="0 0 600 340" role="img" aria-label="El sol alimenta un panel conectado mediante un inversor a las luces de una casa">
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
            <radialGradient id="night">
              <stop stopColor="var(--color-casa-soft)" stopOpacity=".65" />
              <stop offset="1" stopColor="var(--color-casa)" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="glass" x2=".4" y2="1">
              <stop stopColor="white" />
              <stop offset=".42" stopColor="var(--color-sun)" />
              <stop offset="1" stopColor="var(--color-wasi)" />
            </linearGradient>
            <g id="palm" fill="currentColor">
              <path d="M-6 150Q7 80 0 0Q15 56 6 150Z" />
              {[-110,-78,-45,-18,18,45,78,110].map(angle => (
                <path key={angle} transform={`rotate(${angle})`} d="M0 0Q10-48 48-48Q30-42 24-26l-1-6-4 14-1-6-6 15-1-6Z" />
              ))}
            </g>
          </defs>
          <ellipse cx="300" cy="197" rx="305" ry="190" fill="url(#night)" />
          {Array.from({length: 29}, (_, i) => (
            <circle key={i} cx={35 + i * 113 % 530} cy={20 + i * 53 % 155} r={i % 3 === 0 ? 1.2 : .7} fill="white" opacity=".6" />
          ))}
          <path d="M0 300v-96q70-52 173-11t146-12q66-60 150-17t131-3v139Z" fill="var(--color-ink)" opacity=".48" />
          {[24,67,113,169,202,249,273,304,350,425,493,531,568].map((x,i) => (
            <use key={x} href="#palm" className="text-ink" opacity=".65" transform={`translate(${x} ${227 - i % 4 * 14}) scale(${.56 + i%4*.1})`} />
          ))}
          <use href="#palm" className="text-ink" transform="translate(548 105) scale(1.3)" />
          <use href="#palm" className="text-ink" transform="translate(48 151) scale(1)" />
          <g data-sun fill="var(--color-sun)">
            <circle cx="154" cy="90" r="110" fill="url(#sunlight)" />
            <circle cx="154" cy="90" r="36" fill="url(#glass)" />
            <circle cx="154" cy="90" r="53" fill="none" stroke="currentColor" className="text-sun" strokeWidth="2" strokeDasharray="1 6" />
          </g>
          <path data-panel d="M141 109h26l74 65H85Z" fill="url(#solar-beam)" />
          <path d="M20 300H580M136 300v-65M97 300h78" stroke="var(--color-mist)" strokeWidth="4" />
          <g transform="translate(85 174) skewX(-18)">
            <rect width="156" height="96" rx="4" fill="url(#cells)" stroke="var(--color-line)" strokeWidth="4" />
            <rect data-panel width="156" height="96" rx="4" fill="var(--color-sun)" fillOpacity=".28" stroke="var(--color-sun)" strokeWidth="5" />
          </g>
          <path d="M205 238H330" stroke="var(--color-mist)" strokeWidth="5" />
          <path data-charge d="M205 238H330" stroke="url(#solar-cable)" strokeWidth="5" />
          <rect x="242" y="205" width="52" height="66" rx="8" fill="var(--color-ink-3)" stroke="var(--color-mist)" strokeWidth="2" />
          <path d="M256 253h24m-24 6h24" stroke="var(--color-mist)" strokeWidth="2" />
          <g data-inverter>
            <ellipse cx="268" cy="230" rx="68" ry="43" fill="url(#sunlight)" />
            <path d="M272 213l-17 19h11l-3 14 18-20h-12Z" fill="var(--color-sun)" />
            <ellipse cx="330" cy="238" rx="48" ry="10" fill="url(#solar-flare)" />
          </g>
          <path d="M330 300V150L440 66l110 84v150Z" fill="var(--color-ink-3)" stroke="var(--color-casa-soft)" strokeWidth="3" />
          <path d="M308 162L440 56l132 106" fill="none" stroke="var(--color-wasi)" strokeWidth="10" strokeLinejoin="round" />
          <path d="M415 300v-91h50v91" fill="var(--color-casa)" stroke="var(--color-casa-soft)" strokeWidth="3" />
          <circle cx="454" cy="261" r="3" fill="white" />
          <ellipse data-lights cx="440" cy="301" rx="139" ry="21" fill="url(#sunlight)" />
          {[[376,226],[440,151],[504,226]].map(([x,y]) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <rect x="-22" y="-28" width="44" height="56" rx="2" fill="var(--color-ink)" stroke="var(--color-mist)" strokeWidth="3" />
              <g data-lights>
                <circle r="77" fill="url(#sunlight)" />
                <rect x="-22" y="-28" width="44" height="56" rx="2" fill="url(#glass)" />
              </g>
              <path d="M0-28v56M-22-7h44M-28 29h56" stroke="var(--color-ink)" strokeWidth="4" />
            </g>
          ))}
        </svg>
      </div>
    </ScrollScene>
  );
}
