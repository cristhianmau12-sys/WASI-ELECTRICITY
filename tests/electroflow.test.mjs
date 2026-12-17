// Pruebas de ElectroFlow (clientes y solicitudes). Correr con: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  normalizarTelefono,
  telefonoLegible,
  validarCliente,
  validarSolicitud,
  puedeCambiar,
  registrarSolicitud,
  registrarLeadWeb,
  cambiarEstado,
  actualizarCliente,
  posiblesDuplicados,
  resumenHoy,
  buscarSolicitudes,
  codigoSolicitud,
  ErrorNegocio,
} from "../src/lib/electroflow/domain.ts";
import { repositorioEnMemoria } from "../src/lib/electroflow/store/memory.ts";
import { datosDemo } from "../src/lib/electroflow/store/demo.ts";
import { parseLead } from "../src/lib/leads/core.ts";

const ctx = (repo = repositorioEnMemoria()) => ({ repo, usuario: "dueño", ahora: () => new Date("2026-12-16T15:00:00Z") });
const base = {
  nombre: "Ana Prueba",
  telefono: "099 000 0201",
  comunidad: "Barrio Ficticio",
  tipoCliente: "Particular",
  tipo: "Cotización",
  canal: "Local",
  descripcion: "Necesita 3 reflectores LED.",
  consentimiento: "on",
};

test("el teléfono se normaliza a un único formato", () => {
  for (const t of ["0985069761", "098 506 9761", "+593 98 506 9761", "00593985069761", "593985069761"]) {
    assert.equal(normalizarTelefono(t), "593985069761", t);
  }
  assert.equal(normalizarTelefono("062 830 123"), "59362830123"); // fijo
  assert.equal(normalizarTelefono(""), "");
  assert.equal(normalizarTelefono("123"), null);
  assert.equal(telefonoLegible("593985069761"), "098 506 9761");
  assert.equal(telefonoLegible("59362830123"), "06 283 0123");
});

test("validación de cliente: obligatorios, formatos y consentimiento", () => {
  const r = validarCliente({ nombre: "A", comunidad: "", telefono: "12", correo: "x@", rucCedula: "123" }, { exigirConsentimiento: true });
  assert.equal(r.ok, false);
  assert.deepEqual(Object.keys(r.errores).sort(), ["comunidad", "consentimiento", "correo", "nombre", "rucCedula", "telefono"]);
  const ok = validarCliente({ ...base, nombre: "  Ana\u0007  Prueba ", tipoCliente: "Inventado" }, { exigirConsentimiento: true });
  assert.equal(ok.ok, true);
  assert.equal(ok.valor.nombre, "Ana Prueba");
  assert.equal(ok.valor.tipo, "Particular");
  assert.equal(ok.valor.telefono, "593990000201");
});

test("validación de solicitud", () => {
  assert.equal(validarSolicitud({ tipo: "Otro", canal: "Fax", descripcion: "x" }).ok, false);
  const r = validarSolicitud({ tipo: "Energía solar", canal: "Web", descripcion: "Kit solar\r\n\r\n\r\n\r\npara casa" });
  assert.equal(r.ok, true);
  assert.equal(r.valor.descripcion, "Kit solar\n\npara casa");
  assert.equal(r.valor.prioridad, "Normal");
});

test("registrar crea cliente nuevo y luego reutiliza el mismo por teléfono", async () => {
  const c = ctx();
  const a = await registrarSolicitud(c, base);
  assert.equal(a.clienteExistente, false);
  assert.equal(a.cliente.id, "CLI-0001");
  assert.match(a.solicitud.codigo, /^WASI-[2-9A-HJKMNP-Z]{5}$/);
  assert.equal(a.solicitud.estado, "Nueva");
  // Cliente conocido: no hace falta repetir nombre, comunidad ni permiso.
  const b = await registrarSolicitud(c, { telefono: "+593 99 000 0201", tipo: "Cotización", canal: "WhatsApp", descripcion: "Segunda consulta" });
  assert.equal(b.clienteExistente, true);
  assert.equal(b.cliente.id, "CLI-0001");
  assert.equal(c.repo.datos.clientes.length, 1);
  assert.equal(c.repo.datos.solicitudes.length, 2);
  assert.equal(c.repo.datos.historial.length, 3); // cliente + 2 solicitudes
});

test("registrar sin datos válidos no guarda nada y devuelve los errores", async () => {
  const c = ctx();
  await assert.rejects(registrarSolicitud(c, { ...base, consentimiento: "", descripcion: "" }), (e) => {
    assert.ok(e instanceof ErrorNegocio);
    assert.deepEqual(Object.keys(e.errores).sort(), ["consentimiento", "descripcion"]);
    return true;
  });
  assert.equal(c.repo.datos.clientes.length, 0);
});

test("solo se permiten las transiciones aprobadas y el cierre pide motivo", async () => {
  assert.equal(puedeCambiar("Nueva", "En revisión"), true);
  assert.equal(puedeCambiar("Nueva", "Ganada"), false);
  assert.equal(puedeCambiar("Ganada", "Nueva"), false);
  const c = ctx();
  const { solicitud } = await registrarSolicitud(c, base);
  await assert.rejects(cambiarEstado(c, solicitud.codigo, "Ganada"), ErrorNegocio);
  await assert.rejects(cambiarEstado(c, solicitud.codigo, "Descartada"), /motivo/);
  const r = await cambiarEstado(c, solicitud.codigo, "En revisión");
  assert.equal(r.estado, "En revisión");
  assert.equal(r.primeraRespuesta, "2026-12-16T15:00:00.000Z");
  const p = await cambiarEstado(c, solicitud.codigo, "Perdida", "Precio");
  assert.equal(p.motivoCierre, "Precio");
  const n = await cambiarEstado(c, solicitud.codigo, "Nueva"); // reabrir
  assert.equal(n.motivoCierre, "");
  assert.match(c.repo.datos.historial.at(-1).accion, /Perdida → Nueva/);
});

test("un lead de la web entra con su mismo código y se vincula por teléfono", async () => {
  const c = ctx(repositorioEnMemoria(datosDemo(new Date("2026-12-16T12:00:00Z"))));
  const lead = parseLead({
    code: "WASI-ZZ234",
    kind: "solar",
    name: "Rosa Andi",
    community: "Río Verde",
    phone: "0990000101",
    message: "Quiero ampliar mi kit solar",
    page: "/energia-solar",
    origin: { source: "qr", medium: "qr", campaign: "qr-local", landing: "/" },
    createdAt: "2026-12-16T14:59:00Z",
  });
  const r = await registrarLeadWeb(c, lead);
  assert.equal(r.duplicada, false);
  assert.equal(r.cliente.id, "CLI-0001"); // ya existía con ese teléfono
  assert.equal(r.solicitud.codigo, "WASI-ZZ234");
  assert.equal(r.solicitud.tipo, "Energía solar");
  assert.equal(r.solicitud.origenWeb, "qr / qr-local");
  // El mismo envío repetido no duplica.
  const again = await registrarLeadWeb(c, lead);
  assert.equal(again.duplicada, true);
  assert.equal(c.repo.datos.solicitudes.filter((s) => s.codigo === "WASI-ZZ234").length, 1);
  // Sin teléfono: cliente nuevo.
  const sinTel = await registrarLeadWeb(c, { ...lead, code: "WASI-ZZ235", phone: "" });
  assert.equal(sinTel.cliente.id, "CLI-0009");
  assert.equal(sinTel.cliente.consentimiento, "2026-12-16T14:59:00Z");
});

test("actualizar cliente impide teléfonos de otro cliente y registra los cambios", async () => {
  const c = ctx(repositorioEnMemoria(datosDemo()));
  await assert.rejects(actualizarCliente(c, "CLI-0002", { nombre: "Ferretería El Puerto", comunidad: "Barrio Central", telefono: "0990000101" }), /otro cliente/);
  const n = await actualizarCliente(c, "CLI-0002", { nombre: "Ferretería El Puerto", comunidad: "Barrio Central", telefono: "0990000102", referencia: "Frente al parque" });
  assert.equal(n.referencia, "Frente al parque");
  assert.match(c.repo.datos.historial.at(-1).accion, /referencia/);
});

test("posibles duplicados ignoran tildes y mayúsculas", () => {
  const { clientes } = datosDemo();
  const d = posiblesDuplicados(clientes, { id: "CLI-0099", nombre: "lucia GREFA", comunidad: "barrio 5 de agosto" });
  assert.deepEqual(d.map((x) => x.id), ["CLI-0005"]);
});

test("resumen de Hoy y búsqueda", () => {
  const ahora = new Date("2026-12-16T12:00:00Z");
  const { clientes, solicitudes } = datosDemo(ahora);
  const r = resumenHoy(solicitudes, clientes, ahora);
  assert.equal(r.nuevas.length, 2);
  assert.equal(r.sinTelefono.length, 1);
  assert.equal(r.abiertas, 6);
  assert.equal(buscarSolicitudes(solicitudes, clientes, "", "Todas").length, solicitudes.length);
  assert.deepEqual(buscarSolicitudes(solicitudes, clientes, "tapuy", "Abiertas").map((s) => s.codigo), ["WASI-R2C8F"]);
  assert.equal(buscarSolicitudes(solicitudes, clientes, "", "Perdida").length, 1);
});

test("códigos de solicitud sin caracteres ambiguos", () => {
  for (let i = 0; i < 300; i++) assert.match(codigoSolicitud(), /^WASI-[2-9A-HJKMNP-Z]{5}$/);
});
