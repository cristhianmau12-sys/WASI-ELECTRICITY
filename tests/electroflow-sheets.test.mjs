// Adaptador de Google Sheets contra una imitación del protocolo del Apps Script
// (integrations/google-sheets/Code.gs). Prueba el lado del sitio; el Apps Script
// real se prueba con la hoja del negocio (docs/electroflow.md, "Puesta en marcha").
import { test } from "node:test";
import assert from "node:assert/strict";
import { repositorioSheets, ESQUEMA } from "../src/lib/electroflow/store/sheets.ts";
import { registrarSolicitud, cambiarEstado, registrarLeadWeb, guardarProducto } from "../src/lib/electroflow/domain.ts";

/** Imita Code.gs: pestañas con filas { "Título": valor }, inserción con clave única, correlativos. */
function appsScriptFalso() {
  const hojas = {};
  const llamadas = [];
  const llamar = async (c) => {
    llamadas.push(c.action);
    switch (c.action) {
      case "schema":
        for (const [n, cols] of Object.entries(c.sheets)) hojas[n] ??= { titulos: cols.map((x) => x.titulo), filas: [] };
        return true;
      case "read":
        return Object.fromEntries(c.sheets.map((n) => [n, structuredClone(hojas[n]?.filas ?? [])]));
      case "find":
        return hojas[c.sheet].filas.filter((f) => c.values.includes(f[c.column]));
      case "insert": {
        const h = hojas[c.sheet];
        if (c.key && h.filas.some((f) => f[c.key] === c.row[c.key])) throw new Error("duplicado");
        h.filas.push(structuredClone(c.row));
        return true;
      }
      case "update": {
        const h = hojas[c.sheet];
        const i = h.filas.findIndex((f) => f[c.key] === c.row[c.key]);
        if (i < 0) throw new Error("no existe");
        h.filas[i] = structuredClone(c.row);
        return true;
      }
      case "replace": {
        const h = hojas[c.sheet];
        h.filas = h.filas.filter((f) => f[c.column] !== c.value).concat(structuredClone(c.rows));
        return true;
      }
      case "next":
        hojas.__n ??= {};
        hojas.__n[c.key] = (hojas.__n[c.key] ?? 0) + 1;
        return hojas.__n[c.key];
      default:
        throw new Error("acción " + c.action);
    }
  };
  return { hojas, llamadas, llamar };
}

test("ida y vuelta por la hoja: cliente, solicitud, estado e historial", async () => {
  const f = appsScriptFalso();
  const repo = repositorioSheets(f.llamar, 0);
  const ctx = { repo, usuario: "dueño" };
  const r = await registrarSolicitud(ctx, {
    nombre: "=HYPERLINK(\"x\")",
    comunidad: "Barrio Ficticio",
    telefono: "0990000301",
    tipoCliente: "Negocio",
    tipo: "Cotización",
    canal: "Local",
    descripcion: "Pedido de prueba",
    consentimiento: true,
  });
  assert.equal(f.llamadas[0], "schema");
  // En la hoja, el texto que parece fórmula queda protegido con apóstrofo…
  assert.equal(f.hojas.Clientes.filas[0]["Nombre"], "'=HYPERLINK(\"x\")");
  assert.equal(f.hojas.Clientes.filas[0]["Teléfono"], "593990000301");
  // …y vuelve limpio al panel.
  const [c] = await repo.listarClientes();
  assert.equal(c.nombre, "=HYPERLINK(\"x\")");
  assert.equal(c.tipo, "Negocio");
  await cambiarEstado(ctx, r.solicitud.codigo, "En revisión");
  const [s] = await repo.listarSolicitudes();
  assert.equal(s.estado, "En revisión");
  assert.equal(f.hojas.Solicitudes.filas.length, 1);
  const h = await repo.historial([r.solicitud.codigo]);
  assert.deepEqual(h.map((e) => e.accion), ["Solicitud registrada (Local)", "Estado: Nueva → En revisión"]);
  assert.deepEqual(Object.keys(f.hojas.Solicitudes.filas[0]), ESQUEMA.Solicitudes.map((x) => x.titulo));
});

test("la caché de lectura se invalida al escribir y el esquema se envía una sola vez", async () => {
  const f = appsScriptFalso();
  const repo = repositorioSheets(f.llamar, 60_000);
  await repo.listarClientes();
  await repo.listarSolicitudes();
  assert.equal(f.llamadas.filter((a) => a === "read").length, 1, "segunda lectura desde caché");
  const lead = {
    code: "WASI-ZZ777",
    kind: "pedido",
    name: "Persona Web",
    community: "Recinto Prueba",
    phone: "",
    message: "• 2 focos",
    page: "/",
    origin: { source: "directo", medium: "", campaign: "", landing: "/" },
    createdAt: "2026-12-16T10:00:00Z",
  };
  await registrarLeadWeb({ repo, usuario: "web" }, lead);
  const sols = await repo.listarSolicitudes();
  assert.equal(sols.length, 1, "la escritura invalidó la caché");
  assert.equal(f.llamadas.filter((a) => a === "schema").length, 1);
});

test("Sheets: Productos conserva centavos, especificaciones, flags y slug único", async () => {
  const f = appsScriptFalso();
  const repo = repositorioSheets(f.llamar);
  const categorias = ["iluminacion"];
  const raw = {
    nombre: "=Prueba de tabla",
    slug: "fixture",
    ivaPct: "0",
    unidad: "rollo",
    categoria: "iluminacion",
    specs: [{ clave: "Campo", valor: "Texto: con dos puntos" }],
    visible: false,
    destacado: true,
    porConfirmar: true,
  };
  const p = await guardarProducto(repo, null, raw, categorias);
  assert.equal(f.hojas.Productos.filas[0]["Nombre"], "'=Prueba de tabla");
  assert.equal(f.hojas.Productos.filas[0]["Precio (centavos USD)"], "");
  assert.deepEqual(await repo.listarProductos(), [p]);

  await assert.rejects(guardarProducto(repo, null, raw, categorias), { name: "ErrorNegocio" });
  const otro = await guardarProducto(repo, null, { ...raw, slug: "otro" }, categorias);
  await assert.rejects(guardarProducto(repo, otro.id, raw, categorias), { name: "ErrorNegocio" });
  const editado = await guardarProducto(repo, p.id, { ...raw, precio: "0", visible: true }, categorias);
  assert.equal(f.hojas.Productos.filas[0]["Precio (centavos USD)"], "0");
  assert.deepEqual(await repo.listarProductos(), [editado, otro]);

  await repo.eliminarProducto(p.id);
  assert.deepEqual(await repo.listarProductos(), [otro]);
});
