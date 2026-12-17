// Pruebas de ElectroFlow, Fase 5: trabajos, indicadores y exportación. Correr con: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  crearCotizacion,
  cambiarEstadoCotizacion,
  crearTrabajo,
  editarTrabajo,
  cambiarEstadoTrabajo,
  tableroTrabajos,
  propuestaTrabajo,
  indicadores,
  origenDe,
  consultarPedido,
  filasExportacion,
  aCsv,
  EXPORTABLES,
  ErrorNegocio,
} from "../src/lib/electroflow/domain.ts";
import { repositorioEnMemoria } from "../src/lib/electroflow/store/memory.ts";
import { repositorioSheets } from "../src/lib/electroflow/store/sheets.ts";
import { datosDemo } from "../src/lib/electroflow/store/demo.ts";

// 16/12/2026 10:00 en Ecuador (UTC-5).
const AHORA = new Date("2026-12-16T15:00:00Z");
const ctxCon = (repo, ahora = AHORA) => ({ repo, usuario: "dueño", ahora: () => ahora });
const base = () =>
  repositorioEnMemoria({
    clientes: [
      { id: "CLI-0001", nombre: "Ana Prueba", telefono: "593990000201", comunidad: "Barrio Ficticio", referencia: "Casa azul", tipo: "Particular", rucCedula: "", correo: "", origen: "Local", consentimiento: "x", estado: "Activo", notas: "", creado: "x", actualizado: "x" },
    ],
    solicitudes: [
      { codigo: "WASI-AB2CD", clienteId: "CLI-0001", tipo: "Cotización", canal: "Local", descripcion: "Focos", origenWeb: "", prioridad: "Normal", estado: "Nueva", motivoCierre: "", recibida: "2026-12-15T15:00:00Z", primeraRespuesta: "", actualizado: "x" },
    ],
  });
const items = { titulo: "Iluminación de prueba", items: [{ tipo: "Producto", descripcion: "Foco", cantidad: "10", unidad: "u", precio: "2" }] };

async function aceptada(repo) {
  const ctx = ctxCon(repo);
  const c = await crearCotizacion(ctx, "WASI-AB2CD", items);
  await cambiarEstadoCotizacion(ctx, c.id, "Enviada");
  await cambiarEstadoCotizacion(ctx, c.id, "Aceptada");
  return c.id;
}

test("trabajo: solo desde una cotización aceptada; con fecha queda programado", async () => {
  const repo = base();
  const ctx = ctxCon(repo);
  const c = await crearCotizacion(ctx, "WASI-AB2CD", items);
  await assert.rejects(crearTrabajo(ctx, c.id, { descripcion: "Instalar", lugar: "Casa" }), /cotización aceptada/);
  await cambiarEstadoCotizacion(ctx, c.id, "Enviada");
  await cambiarEstadoCotizacion(ctx, c.id, "Aceptada");

  await assert.rejects(crearTrabajo(ctx, c.id, { descripcion: "", lugar: "" }), (e) => {
    assert.ok(e instanceof ErrorNegocio);
    assert.ok(e.errores.descripcion && e.errores.lugar);
    return true;
  });
  await assert.rejects(crearTrabajo(ctx, c.id, { descripcion: "Instalar", lugar: "Casa", fecha: "2026-12-15" }), (e) => !!e.errores.fecha);

  const t1 = await crearTrabajo(ctx, c.id, { descripcion: "Instalar focos", lugar: "Barrio Ficticio" });
  assert.equal(t1.id, "TRB-0001");
  assert.equal(t1.estado, "Pendiente");
  assert.equal(t1.clienteId, "CLI-0001");
  assert.equal(t1.solicitudCodigo, "WASI-AB2CD");
  const t2 = await crearTrabajo(ctx, c.id, { descripcion: "Segunda visita", lugar: "Barrio Ficticio", fecha: "2026-12-18", responsable: "Equipo" });
  assert.equal(t2.estado, "Programado", "varios trabajos por cotización");
  assert.ok(repo.datos.historial.some((e) => e.id === c.id && /Trabajo TRB-0001 creado/.test(e.accion)));

  assert.deepEqual(propuestaTrabajo({ titulo: "Kit solar (ejemplo)" }, repo.datos.clientes[0]), { descripcion: "Kit solar", lugar: "Barrio Ficticio · Casa azul" });
});

test("trabajo: transiciones, fecha al programar, motivo al cancelar, postventa al terminar", async () => {
  const repo = base();
  const ctx = ctxCon(repo);
  const cot = await aceptada(repo);
  const t = await crearTrabajo(ctx, cot, { descripcion: "Instalar focos", lugar: "Barrio" });

  await assert.rejects(cambiarEstadoTrabajo(ctx, t.id, "Terminado"), /No se puede pasar de Pendiente a Terminado/);
  await assert.rejects(cambiarEstadoTrabajo(ctx, t.id, "Programado"), (e) => !!e.errores.fecha);
  await assert.rejects(cambiarEstadoTrabajo(ctx, t.id, "Programado", { fecha: "2026-12-10" }), (e) => !!e.errores.fecha);
  let r = await cambiarEstadoTrabajo(ctx, t.id, "Programado", { fecha: "2026-12-20" });
  assert.equal(r.trabajo.fecha, "2026-12-20");

  // Volver a pendiente quita la fecha.
  r = await cambiarEstadoTrabajo(ctx, t.id, "Pendiente");
  assert.equal(r.trabajo.fecha, "");
  await cambiarEstadoTrabajo(ctx, t.id, "Programado", { fecha: "2026-12-16" });
  await cambiarEstadoTrabajo(ctx, t.id, "En curso");
  r = await cambiarEstadoTrabajo(ctx, t.id, "Terminado", { postventa: true });
  assert.equal(r.trabajo.estado, "Terminado");
  assert.ok(r.trabajo.cerrado);
  assert.equal(r.seguimiento.motivo, "Postventa");
  assert.equal(r.seguimiento.fecha, "2027-01-15", "30 días después");
  assert.equal(r.seguimiento.sobre, cot);
  assert.equal(r.seguimiento.origen, "Sugerido");
  await assert.rejects(cambiarEstadoTrabajo(ctx, t.id, "Pendiente"), /Terminado/);
  await assert.rejects(editarTrabajo(ctx, t.id, { descripcion: "x", lugar: "y" }), /ya no se modifica/);

  // Cancelar pide motivo, queda en notas; se puede reabrir.
  const t2 = await crearTrabajo(ctx, cot, { descripcion: "Otro", lugar: "Barrio", notas: "Llevar escalera" });
  await assert.rejects(cambiarEstadoTrabajo(ctx, t2.id, "Cancelado", { motivo: "" }), (e) => !!e.errores.motivo);
  r = await cambiarEstadoTrabajo(ctx, t2.id, "Cancelado", { motivo: "El cliente lo pospuso" });
  assert.equal(r.trabajo.notas, "Llevar escalera\nCancelado: El cliente lo pospuso");
  r = await cambiarEstadoTrabajo(ctx, t2.id, "Pendiente");
  assert.equal(r.trabajo.cerrado, "");
  const h = repo.datos.historial.filter((e) => e.id === t2.id).map((e) => e.accion);
  assert.ok(h.includes("Estado: Pendiente → Cancelado (El cliente lo pospuso)"));
});

test("trabajo: edición con fecha válida y tablero de la semana", async () => {
  const repo = base();
  const ctx = ctxCon(repo);
  const cot = await aceptada(repo);
  const t = await crearTrabajo(ctx, cot, { descripcion: "Instalar", lugar: "Barrio", fecha: "2026-12-17" });
  await assert.rejects(editarTrabajo(ctx, t.id, { descripcion: "Instalar", lugar: "Barrio", fecha: "" }), (e) => !!e.errores.fecha);
  await assert.rejects(editarTrabajo(ctx, t.id, { descripcion: "Instalar", lugar: "Barrio", fecha: "2026-12-01" }), (e) => !!e.errores.fecha);
  const e = await editarTrabajo(ctx, t.id, { descripcion: "Instalar", lugar: "Barrio", fecha: "2026-12-19", responsable: "Luis" });
  assert.equal(e.responsable, "Luis");
  assert.match(repo.datos.historial.at(-1).accion, /fecha, responsable/);
  await crearTrabajo(ctx, cot, { descripcion: "Lejos", lugar: "Barrio", fecha: "2027-01-30" });
  await crearTrabajo(ctx, cot, { descripcion: "Sin fecha", lugar: "Barrio" });

  const tb = tableroTrabajos(repo.datos.trabajos, AHORA);
  assert.deepEqual(tb.semana.map((x) => x.descripcion), ["Instalar"]);
  assert.equal(tb.sinProgramar, 1);
  assert.equal(tb.columnas.Programado.length, 2);
  // Un programado de días pasados aparece como atrasado.
  const tarde = tableroTrabajos(repo.datos.trabajos, new Date("2026-12-21T15:00:00Z"));
  assert.deepEqual(tarde.atrasados.map((x) => x.id), [t.id]);
});

test("indicadores: período, montos, tasa de aceptación, embudo y orígenes", () => {
  const d = datosDemo(AHORA);
  const i30 = indicadores(d, 30, AHORA);
  assert.equal(i30.periodo.desde, "2026-11-17");
  assert.equal(i30.periodo.hasta, "2026-12-16");
  // Solicitudes de la demo dentro de 30 días: 0, -1, -6, -12, -24, -3, -18 (la de -33 y -40 quedan fuera).
  assert.equal(i30.solicitudes.n, 7);
  assert.equal(i30.sinResponder, 2);
  // Aceptada en el período: COT-002 (respondida a -19); la COT-001 (-35) queda fuera.
  assert.equal(i30.aceptadas.n, 1);
  assert.equal(i30.aceptadas.monto, d.cotizaciones[1].total);
  assert.equal(i30.tasaAceptacion, 100);
  assert.equal(i30.abiertas.n, 2, "Enviada + En negociación");
  assert.equal(i30.abiertas.monto, d.cotizaciones[2].total + d.cotizaciones[3].total);
  assert.equal(i30.trabajos.pendientes, 1);
  assert.equal(i30.trabajos.enCurso, 1);
  assert.equal(i30.trabajos.programados, 1);
  assert.equal(i30.trabajos.terminados, 0, "TRB-0001 terminó hace 30 días, fuera del período");
  // Con cotización enviada: WASI-R2C8F y WASI-M3XKE (las otras llegaron antes del período).
  assert.deepEqual(i30.embudo.map((f) => f.n), [7, 2, 1]);
  assert.equal(i30.seguimientos.vencidos, 1);
  assert.equal(i30.seguimientos.hoy, 1);
  assert.deepEqual(i30.motivos, [{ etiqueta: "Sin respuesta", n: 1 }]);
  assert.equal(i30.porOrigen.reduce((a, f) => a + f.n, 0), 7);
  assert.ok(i30.porOrigen.some((f) => f.etiqueta === "Código QR"));
  assert.equal(typeof i30.horasRespuesta, "number");

  const i365 = indicadores(d, 365, AHORA);
  assert.equal(i365.solicitudes.n, 9);
  assert.equal(i365.aceptadas.n, 2);
  assert.equal(i365.trabajos.terminados, 1);
  assert.equal(i365.solicitudes.anterior, 0);

  const vacio = indicadores({ clientes: [], solicitudes: [], cotizaciones: [], seguimientos: [], trabajos: [] }, 7, AHORA);
  assert.equal(vacio.tasaAceptacion, null);
  assert.equal(vacio.horasRespuesta, null);

  assert.equal(origenDe({ canal: "Web", origenWeb: "facebook / social" }), "Facebook");
  assert.equal(origenDe({ canal: "Web", origenWeb: "" }), "Web (directo)");
  assert.equal(origenDe({ canal: "Local", origenWeb: "" }), "Local");
});

test("Sigue tu pedido muestra el trabajo sin datos internos", async () => {
  const repo = repositorioEnMemoria(datosDemo(AHORA));
  const p = await consultarPedido(repo, "WASI-M3XKE", "0106");
  assert.equal(p.trabajo.estado, "En curso", "con varios trabajos, primero el que está en curso");
  const p2 = await consultarPedido(repo, "WASI-T5GQA", "0101");
  assert.equal(p2.trabajo.estado, "Programado");
  assert.ok(!JSON.stringify(p2).includes("Equipo"));
  assert.ok(!("notas" in p2.trabajo) && !("responsable" in p2.trabajo));
});

test("CSV: encabezados, comillas, tildes y protección contra fórmulas", () => {
  const csv = aCsv([["Nombre", "Nota"], ["José, \"el de la esquina\"", "=HYPERLINK(\"x\")"], ["Línea\nnueva", "-5"]]);
  assert.ok(csv.startsWith("\uFEFFNombre,Nota\r\n"));
  assert.ok(csv.includes('"José, ""el de la esquina"""'));
  assert.ok(csv.includes(`"'=HYPERLINK(""x"")"`));
  assert.ok(csv.includes('"Línea\nnueva",\'-5'));
  const d = datosDemo(AHORA);
  for (const e of EXPORTABLES) {
    const filas = filasExportacion(e, d);
    assert.ok(filas.length > 1, e);
    assert.ok(filas.every((f) => f.length === filas[0].length), `${e}: columnas parejas`);
  }
  const cot = filasExportacion("cotizaciones", d)[1];
  assert.equal(cot[13], (d.cotizaciones[0].total / 100).toFixed(2));
});

test("datos de demostración: trabajos coherentes", () => {
  const d = datosDemo(AHORA);
  for (const t of d.trabajos) {
    const c = d.cotizaciones.find((x) => x.id === t.cotizacionId);
    assert.equal(c?.estado, "Aceptada", t.id);
    assert.equal(c.clienteId, t.clienteId, t.id);
    assert.equal(c.solicitudCodigo, t.solicitudCodigo, t.id);
    if (t.estado === "Programado" || t.estado === "En curso") assert.ok(t.fecha, t.id);
  }
});

test("Sheets: pestaña Trabajos de ida y vuelta", async () => {
  const hojas = {};
  const n = {};
  const llamar = async (c) => {
    switch (c.action) {
      case "schema":
        for (const k of Object.keys(c.sheets)) hojas[k] ??= [];
        return true;
      case "read":
        return Object.fromEntries(c.sheets.map((k) => [k, structuredClone(hojas[k] ?? [])]));
      case "insert":
        hojas[c.sheet].push(structuredClone(c.row));
        return true;
      case "update":
        hojas[c.sheet][hojas[c.sheet].findIndex((f) => f[c.key] === c.row[c.key])] = structuredClone(c.row);
        return true;
      case "replace":
        hojas[c.sheet] = hojas[c.sheet].filter((f) => f[c.column] !== c.value).concat(c.rows);
        return true;
      case "next":
        return (n[c.key] = (n[c.key] ?? 0) + 1);
      default:
        return true;
    }
  };
  const repo = repositorioSheets(llamar, 0);
  const mem = base();
  for (const cl of mem.datos.clientes) await repo.guardarCliente(cl, true);
  for (const s of mem.datos.solicitudes) await repo.guardarSolicitud(s, true);
  const cot = await aceptada(repo);
  const ctx = ctxCon(repo);
  const t = await crearTrabajo(ctx, cot, { descripcion: "=Instalar", lugar: "Barrio", fecha: "2026-12-18" });
  assert.equal(hojas.Trabajos[0]["Descripción"], "'=Instalar", "protegido contra fórmulas en la hoja");
  assert.equal(hojas.Trabajos[0]["Fecha programada (día)"], "2026-12-18");
  await cambiarEstadoTrabajo(ctx, t.id, "En curso");
  const [leido] = await repo.listarTrabajos();
  assert.equal(leido.descripcion, "=Instalar");
  assert.equal(leido.estado, "En curso");
  assert.equal(hojas.Trabajos.length, 1);
  assert.equal(n.TRB, 1);
});
