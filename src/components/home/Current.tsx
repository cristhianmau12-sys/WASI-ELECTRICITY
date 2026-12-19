"use client";

import { useEffect, useRef, useState } from "react";

type Point = { x: number; y: number };
type Circuit = { start: number; end: Point; turn: number; rail: number; branches: Point[]; stops: number[] };

export function Current() {
  const ref = useRef<SVGSVGElement>(null);
  const [circuit, setCircuit] = useState<Circuit>();

  useEffect(() => {
    const page = ref.current!.parentElement!;
    const contact = document.querySelector<HTMLElement>("[data-contact]")!;
    const grid = page.querySelector("#categorias .grid")!;
    // Medir solo cuando cambia el tamaño, sin incluir la transformación de cada tarjeta.
    const observer = new ResizeObserver(() => {
      const box = page.getBoundingClientRect();
      const target = contact.getBoundingClientRect();
      const footer = contact.closest("footer")!.getBoundingClientRect();
      const rail = Math.max(9, (box.width - 1280) / 2);
      const origin = grid.getBoundingClientRect();
      const branches = Array.from(grid.querySelectorAll<HTMLElement>(".category-card"), tile => ({
        x: origin.left - box.left + tile.offsetLeft + tile.offsetWidth / 2,
        y: origin.top - box.top + tile.offsetTop,
      }));
      const stops = Array.from(page.querySelectorAll("h2"), (heading) => {
        const rect = heading.getBoundingClientRect();
        return rect.top - box.top + rect.height / 2;
      });
      setCircuit({
        start: page.querySelector("[data-copy]")!.clientHeight * .92,
        turn: target.left > 200 ? footer.top - box.top + 18 : target.top + target.height / 2 - box.top,
        rail, branches, stops,
        end: { x: target.left - box.left, y: target.top + target.height / 2 - box.top },
      });
    });
    [page, grid, contact, contact.closest("footer")!].forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!circuit) return;
    const svg = ref.current!;
    const contact = document.querySelector<HTMLElement>("[data-contact]")!;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    void import("@/components/motion/gsap").then(({ gsap, MQ }) => {
      if (disposed) return;
      const media = gsap.matchMedia();
      cleanup = () => media.revert();
      media.add(MQ.motion, () => {
        const find = gsap.utils.selector(svg);
        const { start, turn, end } = circuit;
        const length = turn - start;
        const path = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: svg, start: () => start + "px 92%", end: () => end.y + "px 76%", scrub: true },
        });
        path.from(find("[data-pulse]"), { opacity: 0, duration: 40 }, 0)
          .from(find("[data-line]"), { scaleY: 0, transformOrigin: "top", duration: length }, 0)
          .from(find("[data-pulse]"), { y: -length, duration: length }, 0);
        svg.querySelectorAll<SVGElement>("[data-tap]").forEach((tap) => {
          path.from(tap, { opacity: .18, duration: 80 }, Math.max(0, Number(tap.dataset.tap) - start - 80));
        });
        path.eventCallback("onUpdate", () => contact.classList.toggle("powered", path.progress() > .99));
        return () => contact.classList.remove("powered");
      });
      media.add("(prefers-reduced-motion: reduce)", () => {
        contact.classList.add("powered");
        return () => contact.classList.remove("powered");
      });
      media.add(MQ.desktop + " and (hover: hover) and (pointer: fine)", () => {
        const controller = new AbortController();
        document.querySelectorAll<HTMLElement>("[data-magnet]").forEach((button) => {
          const x = gsap.quickTo(button, "x", { duration: .2 });
          const y = gsap.quickTo(button, "y", { duration: .2 });
          const options = { signal: controller.signal };
          let box: DOMRect;
          button.addEventListener("pointerenter", () => { box = button.getBoundingClientRect(); }, options);
          button.addEventListener("pointermove", (event) => {
            if (!box || event.pointerType !== "mouse") return;
            x((event.clientX - box.left - box.width / 2) * .055);
            y((event.clientY - box.top - box.height / 2) * .12);
          }, options);
          button.addEventListener("pointerleave", () => { x(0); y(0); }, options);
        });
        return () => controller.abort();
      });
    });
    return () => { disposed = true; cleanup?.(); };
  }, [circuit]);

  const { start, rail, branches, stops, end, turn } = circuit ?? { turn: 0, start: 0, rail: 0, branches: [], stops: [], end: { x: 0, y: 0 } };
  return (
    <svg ref={ref} aria-hidden className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible text-wasi" fill="none" stroke="currentColor" strokeWidth="1.5">
      {circuit && <>
        <defs>
          <radialGradient id="current-glow">
            <stop stopColor="white" />
            <stop offset=".2" stopColor="var(--color-wasi-glow)" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d={`M${rail} ${start}V${turn}`} opacity=".24" />
        <path data-line d={`M${rail} ${start}V${turn}`} />
        {[start, ...stops].map(y => (
          <circle key={y} data-tap={y} cx={rail} cy={y} r="4" fill="var(--color-wasi-glow)" />
        ))}
        {branches.map(({ x, y }) => (
          <g key={x + ":" + y} data-tap={y}>
            <path d={`M${rail} ${y - 14}H${x - 8}l8 8v6`} />
            <circle cx={x} cy={y} r="12" fill="url(#current-glow)" stroke="none" />
            <circle cx={x} cy={y} r="3" fill="white" />
          </g>
        ))}
        <g data-pulse stroke="none">
          <ellipse cx={rail} cy={turn} rx="9" ry="40" fill="url(#current-glow)" />
        </g>
        <path data-tap={turn} d={end.x > 200
          ? `M${rail} ${turn}H${end.x + 48}V${end.y - 24}`
          : `M${rail} ${end.y}H${end.x}`} />
      </>}
    </svg>
  );
}
