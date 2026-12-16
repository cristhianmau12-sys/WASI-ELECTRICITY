/**
 * Datos FICTICIOS para el modo demostración y el desarrollo local.
 * Nombres, comunidades y teléfonos inventados (rango 099 000 01xx).
 * Las fechas se calculan desde "ahora" para que la demo siempre se vea al día.
 */
import type { Cliente, Evento, Solicitud } from "../domain";
import type { Datos } from "./memory";

export function datosDemo(ahora = new Date()): Datos {
  const dia = (n: number, h = 10) => {
    const d = new Date(ahora);
    d.setDate(d.getDate() + n);
    d.setHours(h, 0, 0, 0);
    return d.toISOString();
  };
  const C = (n: number, nombre: string, telefono: string, comunidad: string, tipo: Cliente["tipo"], origen: Cliente["origen"], creado: number, notas = ""): Cliente => ({
    id: `CLI-${String(n).padStart(4, "0")}`,
    nombre,
    telefono,
    comunidad,
    referencia: "",
    tipo,
    rucCedula: "",
    correo: "",
    origen,
    consentimiento: dia(creado),
    estado: "Activo",
    notas,
    creado: dia(creado),
    actualizado: dia(creado),
  });
  const clientes = [
    C(1, "Rosa Andi", "593990000101", "Comunidad Río Verde", "Particular", "Web", -41, "Prefiere que la llamen después de las 17:00."),
    C(2, "Ferretería El Puerto", "593990000102", "Barrio Central", "Negocio", "Local", -60),
    C(3, "Junta de Agua San Pedro", "593990000103", "Recinto San Pedro", "Comunidad u organización", "Recomendación", -35, "Contacto: presidente de la junta."),
    C(4, "Marco Tapuy", "593990000104", "Comunidad Las Palmas", "Particular", "Web", -12),
    C(5, "Lucía Grefa", "", "Barrio 5 de Agosto", "Particular", "Web", -1),
    C(6, "Escuela Fiscal Amazonas", "593990000106", "Sector La Y", "Institución", "Llamada", -25),
    C(7, "Jorge Salazar", "593990000107", "Km 12, vía principal", "Particular", "WhatsApp", -8),
    C(8, "Daniela Mendoza", "593990000108", "Barrio Central", "Particular", "Web", 0),
  ];
  const S = (codigo: string, cli: number, tipo: Solicitud["tipo"], canal: Solicitud["canal"], estado: Solicitud["estado"], d: number, descripcion: string, origenWeb = "", motivoCierre: Solicitud["motivoCierre"] = ""): Solicitud => ({
    codigo,
    clienteId: `CLI-${String(cli).padStart(4, "0")}`,
    tipo,
    canal,
    descripcion,
    origenWeb,
    prioridad: "Normal",
    estado,
    motivoCierre,
    recibida: dia(d, 9),
    primeraRespuesta: estado === "Nueva" ? "" : dia(d, 15),
    actualizado: dia(d, 15),
  });
  const solicitudes = [
    S("WASI-7KQ2M", 8, "Lista de pedido", "Web", "Nueva", 0, "• 10 focos LED 9 W\n• 2 rollos de cable 12 AWG\n• 4 tomacorrientes dobles\nRetiro en el local.", "qr / qr / qr-local"),
    S("WASI-H4TNX", 5, "Energía solar", "Web", "Nueva", -1, "Quiero luz para una casa sin red: 4 focos, una radio y cargar celulares. Usamos la luz unas 5 horas en la noche.", "facebook / social"),
    S("WASI-9PWD3", 7, "Visita técnica", "WhatsApp", "Visita agendada", -6, "El breaker principal se baja cuando prenden la bomba de agua. Pide revisar la instalación."),
    S("WASI-R2C8F", 4, "Energía solar", "Web", "Cotizada", -12, "Sistema solar para finca: iluminación de 6 ambientes y una refrigeradora pequeña.", "google / organico"),
    S("WASI-B6YHV", 3, "Energía solar", "Local", "Cotizada", -33, "Bombeo solar para el tanque comunitario. Ya tienen la bomba; necesitan paneles y controlador."),
    S("WASI-M3XKE", 6, "Instalación o reparación", "Llamada", "Ganada", -24, "Cambio de iluminación de 8 aulas a LED."),
    S("WASI-T5GQA", 1, "Energía solar", "Web", "Ganada", -40, "Kit solar para casa en comunidad, sin red eléctrica.", "whatsapp / estado-whatsapp"),
    S("WASI-W8NJR", 2, "Cotización", "Local", "En revisión", -3, "Precio por mayor de 50 focos LED 12 W y 20 cajas de cinta aislante."),
    S("WASI-E7DPZ", 1, "Consulta de producto", "WhatsApp", "Perdida", -18, "Consultó por un inversor de 3000 W.", "", "Sin respuesta"),
  ];
  const historial: Evento[] = solicitudes.map((s) => ({
    fecha: s.recibida,
    entidad: "solicitud",
    id: s.codigo,
    accion: s.canal === "Web" ? `Solicitud recibida desde la web (${s.tipo})` : `Solicitud registrada (${s.canal})`,
    usuario: s.canal === "Web" ? "web" : "dueño",
  }));
  return { clientes, solicitudes, historial, contadores: { CLI: 8 } };
}
