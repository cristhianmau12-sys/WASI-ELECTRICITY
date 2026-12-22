import { Inmersiva } from "@/components/home/inmersiva/Inmersiva";
import { Buscar } from "@/components/home/ventas/Buscar";
import { CambiaTuFoco } from "@/components/home/ventas/CambiaTuFoco";
import { SolarReal } from "@/components/home/ventas/SolarReal";
import { Ayuda } from "@/components/home/ventas/Ayuda";
import { Visitanos } from "@/components/home/ventas/Visitanos";
import "@/components/home/ventas/ventas.css";

export default function Home() {
  return (
    <>
      <Inmersiva />
      <Buscar />
      <CambiaTuFoco />
      <SolarReal />
      <Ayuda />
      <Visitanos />
    </>
  );
}
