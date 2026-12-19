import { test } from "node:test";
import assert from "node:assert/strict";
import { mesReporte, reporteMensual } from "../src/lib/electroflow/domain.ts";
import { products, categories } from "../src/data/catalog.ts";

const ahora = new Date("2026-03-01T04:30:00Z"); // 28 de febrero en Ecuador
const fecha = "2026-02-10T12:00:00Z";
const calcular = (datos) => reporteMensual(
  { solicitudes: [], cotizaciones: [], seguimientos: [], ...datos },
  { productos: products, categorias: categories },
  "2026-02",
  ahora,
);

test("mes ecuatoriano, selección inválida y período vacío", () => {
  assert.equal(mesReporte("2026-13", ahora), "2026-02");
  assert.equal(mesReporte(undefined, ahora), "2026-02");
  assert.equal(mesReporte("2024-02", ahora), "2024-02");
  const r = calcular({});
  assert.equal(r.hayDatos, false);
  assert.equal(r.tasa, null);
  assert.deepEqual(r.productos, []);
});

test("orígenes y límites del mes en Guayaquil, incluso para solicitudes ya atendidas", () => {
  const web = { canal: "Web", estado: "Ganada", descripcion: "", origenWeb: "qr / qr-local" };
  const r = calcular({ solicitudes: [
    { ...web, recibida: "2026-02-01T04:59:59Z" },
    { ...web, recibida: "2026-02-01T05:00:00Z" },
    { ...web, recibida: "2026-03-01T04:59:59Z", canal: "WhatsApp" },
    { ...web, recibida: "2026-03-01T05:00:00Z" },
    { ...web, recibida: fecha, origenWeb: "directo" },
  ] });
  assert.equal(r.solicitudes, 3);
  assert.deepEqual(Object.fromEntries(r.origenes.map((f) => [f.etiqueta, f.n])), {
    "Código QR": 1, WhatsApp: 1, "Web (directo)": 1,
  });
});

test("un envío por código en el mes, respuestas independientes y montos en centavos", () => {
  const c = { id: "A", version: 1, enviada: fecha, respondida: "", total: 1025, estado: "Enviada" };
  const r = calcular({ cotizaciones: [
    c,
    { ...c, version: 2, estado: "Aceptada", respondida: fecha, total: 1251 },
    { ...c, id: "B", enviada: "2026-01-28T11:00:00Z", respondida: fecha, estado: "Aceptada" },
    { ...c, id: "C", respondida: fecha, estado: "Rechazada" },
    { ...c, id: "D", estado: "Vencida" },
    { ...c, id: "D", version: 2, estado: "Borrador", enviada: "" },
  ] });
  assert.deepEqual([r.enviadas, r.aceptadas, r.perdidas, r.tasa], [3, 2, 1, 67]);
  assert.deepEqual([r.cotizado, r.ganado], [3301, 2276]);
});

test("solo seguimientos abiertos del mes anteriores a hoy", () => {
  const r = calcular({ seguimientos: [
    { fecha: "2026-02-01", estado: "Pendiente" },
    { fecha: "2026-02-27", estado: "Pospuesto" },
    { fecha: "2026-02-28", estado: "Pendiente" },
    { fecha: "2026-01-31", estado: "Pendiente" },
    { fecha: "2026-02-15", estado: "Hecho" },
  ] });
  assert.equal(r.vencidos, 2);
});

test("cuenta cada producto y categoría una vez por consulta sin inferir productos genéricos", () => {
  const solicitudes = [
    "• 10 x Focos LED Sylvania\n• 2 x Tubo LED lineal\nNota: Focos LED Sylvania",
    "Consulta por: FOCOS LED SYLVANIA",
    "Quisiera consultar la disponibilidad de: Escalera de fibra de vidrio tipo tijeras.",
    "Necesito focos LED",
    "Consulta sobre ENERGIA SOLAR",
  ].map((descripcion) => ({ recibida: fecha, canal: "Local", descripcion }));
  const r = calcular({ solicitudes });
  assert.deepEqual(r.productos, [{ etiqueta: "Focos LED Sylvania", n: 2 }, { etiqueta: "Tubo LED lineal", n: 1 }]);
  assert.deepEqual(r.categorias, [{ etiqueta: "Iluminación", n: 2 }, { etiqueta: "Energía solar", n: 1 }]);
});

test("reporte reconoce una ficha privada una vez por pedido", () => {
  const r = reporteMensual({
    solicitudes:[{ recibida:fecha, descripcion:"Prueba interna, prueba interna", canal:"Local" }],
    cotizaciones:[], seguimientos:[],
  }, { productos:[{ name:"Prueba interna", category:"test" }], categorias:[{slug:"test",name:"Categoría de prueba"}] }, "2026-02", ahora);
  assert.equal(r.productos[0].n,1);
  assert.equal(r.categorias[0].n,1);
  assert.equal(r.tasa,null);
});
