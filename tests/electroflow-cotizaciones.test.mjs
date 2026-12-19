// Pruebas de ElectroFlow, Fase 4: cotizaciones, seguimientos y "Sigue tu pedido". Correr con: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  aCentavos,
  sugerirProductos,
  itemDeProducto,
  aCentesimas,
  calcularTotales,
  fDinero,
  validarCotizacion,
  crearCotizacion,
  editarCotizacion,
  cambiarEstadoCotizacion,
  vigentes,
  pasoLaValidez,
  venceEl,
  crearSeguimiento,
  resolverSeguimiento,
  agenda,
  consultarPedido,
  mensajeCotizacion,
  configEfectiva,
  diaLocal,
  sumarDias,
  CONFIG_PREDETERMINADA,
  ErrorNegocio,
} from "../src/lib/electroflow/domain.ts";
import { repositorioEnMemoria } from "../src/lib/electroflow/store/memory.ts";
import { repositorioSheets } from "../src/lib/electroflow/store/sheets.ts";
import { datosDemo } from "../src/lib/electroflow/store/demo.ts";

// 16/12/2026 10:00 en Ecuador (UTC-5).
const AHORA = new Date("2026-12-16T15:00:00Z");
const ctxCon = (repo, ahora = AHORA) => ({ repo, usuario: "dueño", ahora: () => ahora });
const conSolicitud = () =>
  repositorioEnMemoria({
    clientes: [
      { id: "CLI-0001", nombre: "Ana Prueba", telefono: "593990000201", comunidad: "Barrio Ficticio", referencia: "", tipo: "Particular", rucCedula: "", correo: "", origen: "Local", consentimiento: "x", estado: "Activo", notas: "", creado: "x", actualizado: "x" },
    ],
    solicitudes: [
      { codigo: "WASI-AB2CD", clienteId: "CLI-0001", tipo: "Cotización", canal: "Local", descripcion: "Focos", origenWeb: "", prioridad: "Normal", estado: "Nueva", motivoCierre: "", recibida: "2026-12-15T15:00:00Z", primeraRespuesta: "", actualizado: "x" },
    ],
  });
const borrador = {
  titulo: "Iluminación de prueba",
  items: [
    { tipo: "Producto", descripcion: "Panel 100 W", cantidad: "1", unidad: "u", precio: "85,50" },
    { tipo: "Mano de obra", descripcion: "Instalación", cantidad: "1", unidad: "global", precio: "40" },
    { descripcion: "", cantidad: "", precio: "" }, // fila vacía: se ignora
  ],
};

test("montos en centavos: formatos de entrada y redondeo", () => {
  assert.equal(aCentavos("85,50"), 8550);
  assert.equal(aCentavos("85.5"), 8550);
  assert.equal(aCentavos("$ 1.234,56"), 123456);
  assert.equal(aCentavos("1,234.56"), 123456);
  assert.equal(aCentavos("40"), 4000);
  assert.equal(aCentavos("abc"), null);
  assert.equal(aCentavos("-5"), null);
  assert.equal(aCentesimas("2,5"), 250);
  assert.equal(aCentesimas("0"), null);
  assert.equal(aCentesimas("1.234"), null);
  // El ejemplo aprobado en la Fase 2: 85,50 + 40,00 = 125,50; IVA 15 % = 18,83; total 144,33.
  const t = calcularTotales([{ cantidad: 1, precioUnit: 8550 }, { cantidad: 1, precioUnit: 4000 }], 0, 15);
  assert.deepEqual([t.subtotal, t.iva, t.total], [12550, 1883, 14433]);
  // Cantidades con decimales y mitad hacia arriba: 2,5 m × 0,95 = 2,375 → 2,38.
  assert.equal(calcularTotales([{ cantidad: 2.5, precioUnit: 95 }], 0, 0).total, 238);
  // El descuento se resta antes del IVA.
  assert.deepEqual(calcularTotales([{ cantidad: 1, precioUnit: 10000 }], 1000, 15).total, 10350);
  assert.equal(fDinero(14433).replace(/\s/g, " "), "$ 144,33");
});

test("validación del editor: errores por fila, descuento y valores por defecto", () => {
  const cfg = configEfectiva({});
  const r = validarCotizacion(
    { titulo: "X", descuento: "500", items: [{ descripcion: "a", cantidad: "0", precio: "zz" }] },
    cfg,
  );
  assert.equal(r.ok, false);
  assert.ok(r.errores.titulo && r.errores["item.0.descripcion"] && r.errores["item.0.cantidad"] && r.errores["item.0.precio"]);
  const ok = validarCotizacion(borrador, cfg);
  assert.equal(ok.ok, true);
  assert.equal(ok.valor.items.length, 2, "la fila vacía no cuenta");
  assert.equal(ok.valor.ivaPct, 15);
  assert.equal(ok.valor.validezDias, 15);
  const caro = validarCotizacion({ ...borrador, descuento: "200" }, cfg);
  assert.match(caro.errores.descuento, /mayor que el subtotal/);
  assert.deepEqual(configEfectiva({ ivaPct: "12", validezDias: "x", condiciones: "50 % de anticipo" }), {
    ...CONFIG_PREDETERMINADA,
    ivaPct: 12,
    condiciones: "50 % de anticipo",
  });
});

test("ciclo completo: borrador, enviar (solicitud a Cotizada + seguimiento), versión 2, aceptar (Ganada)", async () => {
  const repo = conSolicitud();
  const ctx = ctxCon(repo);
  const c = await crearCotizacion(ctx, "WASI-AB2CD", borrador);
  assert.equal(c.id, "COT-2026-001");
  assert.equal(c.total, 14433);
  assert.equal(c.estado, "Borrador");

  // Un borrador se edita en el lugar.
  const e = await editarCotizacion(ctx, c.id, { ...borrador, titulo: "Iluminación corregida" });
  assert.equal(e.version, 1);
  assert.equal(repo.datos.cotizaciones.length, 1);

  // Enviar sin ítems no se puede; con ítems, la solicitud pasa sola a Cotizada.
  const { seguimiento } = await cambiarEstadoCotizacion(ctx, c.id, "Enviada", { agendarSeguimiento: true });
  const sol = repo.datos.solicitudes[0];
  assert.equal(sol.estado, "Cotizada");
  assert.ok(sol.primeraRespuesta);
  assert.equal(seguimiento.fecha, "2026-12-19", "3 días después, en hora de Ecuador");
  assert.equal(seguimiento.origen, "Sugerido");
  assert.equal(seguimiento.sobre, c.id);

  // Editar lo enviado crea la versión 2; la 1 queda como registro.
  const v2 = await editarCotizacion(ctx, c.id, { ...borrador, items: [...borrador.items, { descripcion: "Traslado", tipo: "Traslado", cantidad: "1", unidad: "global", precio: "25" }] });
  assert.equal(v2.version, 2);
  assert.equal(v2.estado, "Borrador");
  assert.equal(repo.datos.cotizaciones.find((x) => x.version === 1).estado, "Enviada");
  assert.ok(repo.datos.cotizaciones.find((x) => x.version === 1).reemplazada);
  assert.equal(vigentes(repo.datos.cotizaciones).length, 1);
  assert.equal(vigentes(repo.datos.cotizaciones)[0].version, 2);

  await assert.rejects(cambiarEstadoCotizacion(ctx, c.id, "Aceptada"), /No se puede pasar de Borrador a Aceptada/);
  // Enviar la v2 con recordatorio reemplaza el recordatorio automático de la v1.
  const manual = await crearSeguimiento(ctx, { sobre: c.id, fecha: "2026-12-20", motivo: "Coordinar visita", medio: "Llamada", detalle: "" });
  const { seguimiento: s2 } = await cambiarEstadoCotizacion(ctx, c.id, "Enviada", { agendarSeguimiento: true });
  const porId = (id) => repo.datos.seguimientos.find((x) => x.id === id);
  assert.equal(porId(seguimiento.id).estado, "Cancelado");
  assert.match(porId(seguimiento.id).resultado, /versión 2/);
  assert.equal(porId(s2.id).estado, "Pendiente");
  await cambiarEstadoCotizacion(ctx, c.id, "Aceptada");
  assert.equal(repo.datos.solicitudes[0].estado, "Ganada");
  // Al aceptarla se cierra el recordatorio automático; el que agendó el dueño sigue.
  assert.equal(porId(s2.id).estado, "Cancelado");
  assert.equal(porId(manual.id).estado, "Pendiente");
  await assert.rejects(editarCotizacion(ctx, c.id, borrador), /aceptada ya no se modifica/);
  const h = repo.datos.historial.filter((x) => x.id === "WASI-AB2CD").map((x) => x.accion);
  assert.ok(h.includes("Estado: Nueva → Cotizada (cotización COT-2026-001 enviada)"));
  assert.ok(h.includes("Estado: Cotizada → Ganada (cotización COT-2026-001 aceptada)"));
});

test("rechazo pide motivo, vencimiento y renovación", async () => {
  const repo = conSolicitud();
  const ctx = ctxCon(repo);
  const c = await crearCotizacion(ctx, "WASI-AB2CD", { ...borrador, validezDias: "5" });
  await assert.rejects(cambiarEstadoCotizacion(ctx, c.id, "Enviada").then(() => cambiarEstadoCotizacion(ctx, c.id, "Rechazada")), /motivo/);
  const enviada = vigentes(repo.datos.cotizaciones)[0];
  assert.equal(venceEl(enviada), "2026-12-21");
  assert.equal(pasoLaValidez(enviada, new Date("2026-12-21T20:00:00Z")), false, "vale todo el día 21");
  assert.equal(pasoLaValidez(enviada, new Date("2026-12-22T15:00:00Z")), true);
  const tarde = ctxCon(repo, new Date("2026-12-23T15:00:00Z"));
  await cambiarEstadoCotizacion(tarde, c.id, "Vencida");
  const renovada = (await cambiarEstadoCotizacion(tarde, c.id, "Enviada")).cotizacion;
  assert.equal(venceEl(renovada), "2026-12-28", "la validez vuelve a contar desde la renovación");
  await cambiarEstadoCotizacion(tarde, c.id, "Rechazada", { motivo: "Precio" });
  assert.equal(vigentes(repo.datos.cotizaciones)[0].motivoRechazo, "Precio");
});

test("no se cotiza una solicitud cerrada", async () => {
  const repo = conSolicitud();
  repo.datos.solicitudes[0].estado = "Descartada";
  await assert.rejects(crearCotizacion(ctxCon(repo), "WASI-AB2CD", borrador), /reábrela/);
});

test("seguimientos: validación, hecho pide resultado, pospuesto cambia fecha, agenda", async () => {
  const repo = conSolicitud();
  const ctx = ctxCon(repo);
  await assert.rejects(crearSeguimiento(ctx, { sobre: "WASI-AB2CD", fecha: "2026-12-15", motivo: "Otro", medio: "WhatsApp" }), (e) => {
    assert.ok(e instanceof ErrorNegocio);
    assert.match(e.errores.fecha, /anterior a hoy/);
    return true;
  });
  await assert.rejects(crearSeguimiento(ctx, { sobre: "WASI-ZZZZZ", fecha: "2026-12-16", motivo: "Otro", medio: "WhatsApp" }), /Revisa/);
  const a = await crearSeguimiento(ctx, { sobre: "WASI-AB2CD", fecha: "2026-12-16", motivo: "Pedir datos faltantes", medio: "Llamada" });
  const b = await crearSeguimiento(ctx, { sobre: "CLI-0001", fecha: "2026-12-20", motivo: "Postventa", medio: "WhatsApp" });
  assert.equal(a.id, "SEG-0001");
  assert.equal(a.clienteId, "CLI-0001");
  await assert.rejects(resolverSeguimiento(ctx, a.id, "Hecho", { resultado: "" }), /qué respondió/);
  await resolverSeguimiento(ctx, a.id, "Pospuesto", { fecha: "2026-12-18" });
  let ag = agenda(repo.datos.seguimientos, new Date("2026-12-19T15:00:00Z"));
  assert.deepEqual(ag.vencidos.map((s) => s.id), ["SEG-0001"], "pospuesto al 18 y hoy es 19: vencido");
  assert.deepEqual(ag.proximos.map((s) => s.id), ["SEG-0002"]);
  await resolverSeguimiento(ctx, a.id, "Hecho", { resultado: "Mandó la dirección exacta." });
  await assert.rejects(resolverSeguimiento(ctx, a.id, "Cancelado"), /ya está hecho/);
  ag = agenda(repo.datos.seguimientos, new Date("2026-12-20T15:00:00Z"));
  assert.deepEqual(ag.deHoy.map((s) => s.id), ["SEG-0002"]);
  assert.equal(ag.realizados[0].resultado, "Mandó la dirección exacta.");
});

test("Sigue tu pedido: exige código y últimos 4 dígitos, sin datos personales ni precios", async () => {
  const repo = conSolicitud();
  const ctx = ctxCon(repo);
  assert.equal(await consultarPedido(repo, "WASI-AB2CD", "0202"), null);
  assert.equal(await consultarPedido(repo, "WASI-XXXXX", "0201"), null);
  assert.equal(await consultarPedido(repo, "WASI-AB2CD", "201"), null);
  let p = await consultarPedido(repo, "wasi ab2cd", "0201");
  assert.equal(p.paso, "Recibido");
  assert.equal(p.cotizacion, null);
  const c = await crearCotizacion(ctx, "WASI-AB2CD", borrador);
  await cambiarEstadoCotizacion(ctx, c.id, "Enviada");
  p = await consultarPedido(repo, "WASI-AB2CD", "0201");
  assert.equal(p.paso, "Cotización enviada");
  assert.deepEqual(p.cotizacion, { id: c.id, version: 1, estado: "Enviada", venceEl: "2026-12-31" });
  const texto = JSON.stringify(p);
  for (const prohibido of ["Ana", "593990000201", "144", "85"]) assert.ok(!texto.includes(prohibido), prohibido);
});

test("mensaje de WhatsApp con ítems, totales y validez", async () => {
  const repo = conSolicitud();
  const ctx = ctxCon(repo);
  const c = await crearCotizacion(ctx, "WASI-AB2CD", borrador);
  const { cotizacion } = await cambiarEstadoCotizacion(ctx, c.id, "Enviada");
  const m = mensajeCotizacion(cotizacion, { nombre: "Ana Prueba" }, "WASI Electricidad", "https://ejemplo.test/pedido");
  assert.match(m, /^Hola Ana, te enviamos la cotización COT-2026-001 de WASI Electricidad:/);
  assert.match(m, /• 1 u Panel 100 W: \$\s85,50/);
  assert.match(m, /\*Total: \$\s144,33\*/);
  assert.match(m, /hasta el 31\/12\/2026/);
  assert.match(m, /código WASI-AB2CD/);
});

test("fechas locales de Ecuador", () => {
  assert.equal(diaLocal(new Date("2026-12-17T03:00:00Z")), "2026-12-16", "22:00 del 16 en Ecuador");
  assert.equal(sumarDias("2026-12-30", 3), "2027-01-02");
});

test("datos de demostración coherentes con las reglas", () => {
  const d = datosDemo(AHORA);
  for (const c of d.cotizaciones) {
    const t = calcularTotales(c.items, c.descuento, c.ivaPct);
    assert.equal(c.total, t.total, c.id);
    assert.equal(c.subtotal, t.subtotal, c.id);
    assert.ok(d.solicitudes.some((s) => s.codigo === c.solicitudCodigo && s.clienteId === c.clienteId), c.id);
  }
  for (const s of d.seguimientos) assert.ok(d.clientes.some((c) => c.id === s.clienteId), s.id);
});

test("Sheets: cotización con ítems en su pestaña, montos en dólares y configuración", async () => {
  const hojas = { Config: { filas: [{ Clave: "iva_pct", Valor: "12" }, { Clave: "ultimo_CLI", Valor: 1 }] } };
  const n = {};
  const llamar = async (c) => {
    switch (c.action) {
      case "schema":
        for (const [k, cols] of Object.entries(c.sheets)) hojas[k] ??= { filas: [], titulos: cols.map((x) => x.titulo) };
        return true;
      case "read":
        return Object.fromEntries(c.sheets.map((k) => [k, structuredClone(hojas[k]?.filas ?? [])]));
      case "insert":
        hojas[c.sheet].filas.push(structuredClone(c.row));
        return true;
      case "update": {
        const h = hojas[c.sheet];
        h.filas[h.filas.findIndex((f) => f[c.key] === c.row[c.key])] = structuredClone(c.row);
        return true;
      }
      case "replace":
        hojas[c.sheet].filas = hojas[c.sheet].filas.filter((f) => f[c.column] !== c.value).concat(c.rows);
        return true;
      case "next":
        return (n[c.key] = (n[c.key] ?? 0) + 1);
      default:
        return true;
    }
  };
  const repo = repositorioSheets(llamar, 0);
  const mem = conSolicitud();
  for (const cl of mem.datos.clientes) await repo.guardarCliente(cl, true);
  for (const s of mem.datos.solicitudes) await repo.guardarSolicitud(s, true);
  const ctx = ctxCon(repo);
  const c = await crearCotizacion(ctx, "WASI-AB2CD", borrador);
  assert.equal(c.ivaPct, 12, "IVA tomado de la pestaña Config");
  assert.equal(hojas.Cotizaciones.filas[0]["Total (USD)"], "140.56");
  assert.equal(hojas.Cotizaciones.filas[0]["Clave"], "COT-2026-001 v1");
  assert.equal(hojas["Ítems"].filas.length, 2);
  assert.equal(hojas["Ítems"].filas[0]["Precio unitario (USD)"], "85.50");
  // Editar el borrador reemplaza los ítems, no los duplica.
  await editarCotizacion(ctx, c.id, { ...borrador, items: [borrador.items[0]] });
  assert.equal(hojas["Ítems"].filas.length, 1);
  await cambiarEstadoCotizacion(ctx, c.id, "Enviada", { agendarSeguimiento: true });
  await editarCotizacion(ctx, c.id, borrador);
  assert.equal(hojas["Ítems"].filas.length, 3, "v1 conserva su ítem y v2 tiene los suyos");
  const todas = await repo.listarCotizaciones();
  assert.deepEqual(todas.map((x) => [x.version, x.items.length, typeof x.total]), [[1, 1, "number"], [2, 2, "number"]]);
  assert.equal(todas[1].total, c.total);
  const [seg] = await repo.listarSeguimientos();
  assert.equal(seg.sobre, c.id);
  assert.equal(n.COT2026, 1);
});

test("buscador de cotizaciones: nombre, marca y slug, sin ocultos ni consultas vacías", () => {
  const p = { nombre: "Artículo de prueba", marca: "Técnica", slug: "referencia-123", visible: true };
  const lista = [p, { ...p, visible: false }];
  for (const q of [" articulo ", "TECNICA", "123"]) assert.deepEqual(sugerirProductos(lista, q), [p]);
  assert.deepEqual(sugerirProductos(lista, "  "), []);
  assert.deepEqual(sugerirProductos(lista, "ausente"), []);
});

test("copiar un producto conserva centavos y unidad, permite cambiar precio e IVA sin modificar la ficha", () => {
  const p = { nombre: "Artículo de prueba", marca: "", unidad: "m", precioCentavos: 29 };
  const fila = itemDeProducto(p);
  assert.equal(fila.precio, "0,29");
  assert.equal(fila.unidad, "m");
  assert.equal(itemDeProducto({ ...p, precioCentavos: undefined }).precio, "");
  assert.equal(itemDeProducto({ ...p, precioCentavos: 0 }).precio, "0,00");
  assert.equal(itemDeProducto({ ...p, unidad: undefined }).unidad, "u");
  fila.precio = "1,25";
  fila.cantidad = "2,5";
  const r = validarCotizacion({ titulo: "Prueba", items: [fila] }, configEfectiva({ ivaPct: 12 }));
  assert.equal(r.ok, true);
  const t = calcularTotales(r.valor.items, 0, r.valor.ivaPct);
  assert.deepEqual([t.subtotal, t.iva, t.total], [313, 38, 351]);
  assert.equal(p.precioCentavos, 29);
});
