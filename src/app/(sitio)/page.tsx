import { Current } from "@/components/home/Current";
import "./energy.css";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Hero } from "@/components/home/Hero";
import { Categories } from "@/components/home/Categories";
import { Featured } from "@/components/home/Featured";
import { SolarHouse } from "@/components/home/SolarHouse";
import { HowToBuy } from "@/components/home/HowToBuy";
import { services } from "@/data/services";

export default function Home() {
  return (
    <div className="relative">
      <Hero />
      <Categories />
      <Featured />
      <SolarHouse />
      <HowToBuy />
      <section className="mx-auto max-w-7xl px-5 pb-14 sm:px-8">
        <h2 className="home-title">Servicios</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {services.map(({ slug, name, summary }) => (
            <Link key={slug} href={`/servicios#${slug}`} className="rounded-2xl bg-white p-6 shadow-rest hover:text-casa">
              <h3 className="flex justify-between gap-3 font-wide text-xl font-bold">
                {name}<ArrowUpRight className="size-5 shrink-0 text-wasi-deep" />
              </h3>
              <p className="mt-2 text-ink/80">{summary}</p>
            </Link>
          ))}
        </div>
      </section>
      <Current />
    </div>
  );
}
