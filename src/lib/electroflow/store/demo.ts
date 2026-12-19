/**
 * Datos FICTICIOS para el modo demostración y el desarrollo local.
 * Nombres, comunidades y teléfonos inventados (rango 099 000 01xx).
 * Las fechas se calculan desde "ahora" para que la demo siempre se vea al día.
 * Los precios de las cotizaciones son de ejemplo: no son precios del negocio.
 *
 * Solo `import type` (ver domain.ts): los totales se calculan aquí con la misma
 * regla (centavos, redondeo de la mitad hacia arriba) y las pruebas lo verifican.
 */
import type { Cliente, Cotizacion, Evento, ItemCotizacion, Seguimiento, Solicitud, Trabajo } from "../domain";
import type { Datos } from "./memory";

export function datosDemo(ahora = new Date()): Omit<Datos, "productos"> {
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
  // --- Cotizaciones de ejemplo -------------------------------------------------
  const redondear = (a: number, b: number) => Math.floor((a + b / 2) / b);
  type It = [ItemCotizacion["tipo"], string, string, number, ItemCotizacion["unidad"], number];
  const cot = (
    n: number,
    solicitud: string,
    cli: number,
    titulo: string,
    filas: It[],
    estado: Cotizacion["estado"],
    creada: number,
    extra: Partial<Cotizacion> = {},
  ): Cotizacion => {
    const items = filas.map(([tipo, descripcion, marca, cantidad, unidad, precioUnit], i) => ({
      orden: i + 1,
      tipo,
      descripcion,
      marca,
      cantidad,
      unidad,
      precioUnit,
      total: redondear(Math.round(cantidad * 100) * precioUnit, 100),
    }));
    const subtotal = items.reduce((a, b) => a + b.total, 0);
    const descuento = extra.descuento ?? 0;
    const iva = redondear((subtotal - descuento) * 1500, 10000);
    return {
      id: `COT-${new Date(dia(creada)).getFullYear()}-${String(n).padStart(3, "0")}`,
      version: 1,
      solicitudCodigo: solicitud,
      clienteId: `CLI-${String(cli).padStart(4, "0")}`,
      titulo,
      items,
      subtotal,
      descuento,
      ivaPct: 15,
      iva,
      total: subtotal - descuento + iva,
      validezDias: 15,
      condiciones: "",
      estado,
      motivoRechazo: "",
      creada: dia(creada, 11),
      enviada: estado === "Borrador" ? "" : dia(creada, 12),
      respondida: estado === "Aceptada" ? dia(creada + 3, 10) : "",
      reemplazada: "",
      actualizado: dia(creada, 12),
      ...extra,
    };
  };
  const cotizaciones = [
    cot(1, "WASI-T5GQA", 1, "Kit solar aislado para vivienda (ejemplo)", [
      ["Producto", "Panel solar 100 W", "", 2, "u", 8550],
      ["Producto", "Controlador de carga 20 A", "", 1, "u", 4000],
      ["Mano de obra", "Instalación del sistema", "", 1, "global", 6000],
      ["Traslado", "Traslado a la comunidad", "", 1, "global", 2500],
    ], "Aceptada", -38),
    cot(2, "WASI-M3XKE", 6, "Cambio de iluminación de 8 aulas a LED (ejemplo)", [
      ["Producto", "Foco LED 18 W", "", 32, "u", 450],
      ["Producto", "Cable 12 AWG", "", 40, "m", 95],
      ["Mano de obra", "Desmontaje e instalación", "", 1, "global", 12000],
    ], "Aceptada", -22, { descuento: 1000 }),
    cot(3, "WASI-B6YHV", 3, "Bombeo solar para tanque comunitario (ejemplo)", [
      ["Producto", "Panel solar 330 W", "", 4, "u", 16500],
      ["Producto", "Controlador para bomba", "", 1, "u", 22000],
      ["Mano de obra", "Instalación y pruebas", "", 1, "global", 18000],
      ["Traslado", "Traslado al recinto", "", 1, "global", 3500],
    ], "Enviada", -30),
    cot(4, "WASI-R2C8F", 4, "Sistema solar para finca (ejemplo)", [
      ["Producto", "Panel solar 330 W", "", 6, "u", 16500],
      ["Producto", "Batería 200 Ah", "", 4, "u", 24000],
      ["Producto", "Inversor 2000 W", "", 1, "u", 38000],
      ["Mano de obra", "Instalación", "", 1, "global", 25000],
    ], "En negociación", -9),
    cot(5, "WASI-W8NJR", 2, "Focos LED y cinta por mayor (ejemplo)", [
      ["Producto", "Foco LED 12 W", "", 50, "u", 320],
      ["Producto", "Cinta aislante", "", 20, "caja", 650],
    ], "Borrador", -1),
  ];

  // --- Seguimientos de ejemplo --------------------------------------------------
  const diaLocal = (n: number) =>
    new Intl.DateTimeFormat("en-CA", { timeZone: "America/Guayaquil", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(dia(n, 12)));
  const seg = (n: number, sobre: string, cli: number, fecha: number, motivo: Seguimiento["motivo"], detalle: string, extra: Partial<Seguimiento> = {}): Seguimiento => ({
    id: `SEG-${String(n).padStart(4, "0")}`,
    sobre,
    clienteId: `CLI-${String(cli).padStart(4, "0")}`,
    fecha: diaLocal(fecha),
    motivo,
    detalle,
    medio: "WhatsApp",
    estado: "Pendiente",
    resultado: "",
    origen: "Manual",
    creado: dia(Math.min(fecha, 0) - 3),
    cerrado: "",
    actualizado: dia(Math.min(fecha, 0) - 3),
    ...extra,
  });
  const seguimientos = [
    seg(1, cotizaciones[2].id, 3, -2, "Confirmar cotización", "¿La junta ya revisó la cotización del bombeo?", { origen: "Sugerido" }),
    seg(2, cotizaciones[3].id, 4, 0, "Confirmar cotización", "Quedó en confirmar si incluye la refrigeradora.", { estado: "Pospuesto" }),
    seg(3, "WASI-9PWD3", 7, 1, "Coordinar visita", "Confirmar hora de la visita.", { medio: "Llamada" }),
    seg(4, "WASI-M3XKE", 6, 5, "Postventa", "Preguntar si las luminarias funcionan bien."),
    seg(5, cotizaciones[0].id, 1, -30, "Confirmar cotización", "", {
      estado: "Hecho",
      resultado: "Aceptó la cotización; coordina el pago del anticipo.",
      origen: "Sugerido",
      cerrado: dia(-35, 16),
      actualizado: dia(-35, 16),
    }),
  ];
  // --- Trabajos de ejemplo -------------------------------------------------------
  const trb = (n: number, c: Cotizacion, descripcion: string, lugar: string, estado: Trabajo["estado"], fecha: number | null, creado: number, extra: Partial<Trabajo> = {}): Trabajo => ({
    id: `TRB-${String(n).padStart(4, "0")}`,
    cotizacionId: c.id,
    solicitudCodigo: c.solicitudCodigo,
    clienteId: c.clienteId,
    descripcion,
    lugar,
    fecha: fecha === null ? "" : diaLocal(fecha),
    responsable: "",
    estado,
    notas: "",
    creado: dia(creado, 9),
    cerrado: estado === "Terminado" && fecha !== null ? dia(fecha, 17) : "",
    actualizado: dia(creado, 9),
    ...extra,
  });
  const trabajos = [
    trb(1, cotizaciones[0], "Kit solar aislado para vivienda", "Comunidad Río Verde", "Terminado", -30, -34),
    trb(2, cotizaciones[1], "Cambio de iluminación de 8 aulas a LED", "Sector La Y", "En curso", -1, -18, { responsable: "Equipo WASI" }),
    trb(3, cotizaciones[1], "Luminarias del pasillo principal", "Sector La Y", "Pendiente", null, -18, { notas: "La escuela confirma cuándo pueden cerrar el pasillo." }),
    trb(4, cotizaciones[0], "Punto de luz exterior", "Comunidad Río Verde", "Programado", 4, -6),
  ];
  historial.push(
    ...trabajos.map((t) => ({ fecha: t.creado, entidad: "trabajo" as const, id: t.id, accion: "Trabajo creado", usuario: "dueño" })),
  );
  historial.push(
    ...cotizaciones.map((c) => ({ fecha: c.creada, entidad: "cotizacion" as const, id: c.id, accion: "Cotización creada (borrador)", usuario: "dueño" })),
  );
  const anio = Number(cotizaciones[0].id.slice(4, 8));
  return {
    clientes,
    solicitudes,
    historial,
    cotizaciones,
    seguimientos,
    trabajos,
    config: {},
    contadores: { CLI: 8, SEG: 5, TRB: 4, [`COT${anio}`]: 5 },
  };
}
