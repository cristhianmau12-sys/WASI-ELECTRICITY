import { test } from "node:test";
import assert from "node:assert/strict";
import { buscarProductos, guardarProducto, validarProducto } from "../src/lib/electroflow/domain.ts";
import { repositorioEnMemoria } from "../src/lib/electroflow/store/memory.ts";

const categorias = ["iluminacion", "energia-solar"];
// Datos de prueba, sin relación con el catálogo del negocio.
const entrada = {
  nombre: "  Artículo de prueba  ",
  categoria: "iluminacion",
  marca: "Fixture",
  descripcion: "Primera línea\r\nSegunda línea",
  foto: "https://example.com/fixture.png",
  specs: [{ clave: " Prueba ", valor: " Valor " }],
  visible: true,
  porConfirmar: true,
};

test("Productos: valida campos, normaliza el slug y conserva la información opcional", () => {
  assert.deepEqual(validarProducto(entrada, categorias), {
    ok: true,
    valor: {
      nombre: "Artículo de prueba",
      unidad: "u",
      slug: "articulo-de-prueba",
      categoria: "iluminacion",
      marca: "Fixture",
      descripcion: "Primera línea\nSegunda línea",
      foto: entrada.foto,
      specs: [{ clave: "Prueba", valor: "Valor" }],
      visible: true,
      destacado: false,
      porConfirmar: true,
    },
  });

  const invalido = validarProducto({
    ...entrada, nombre: " ", categoria: "otro", slug: "💡", foto: "javascript:alert(1)", specs: [{ clave: "Voltaje" }],
  }, categorias);
  assert.equal(invalido.ok, false);
  assert.deepEqual(Object.keys(invalido.errores).sort(), ["categoria", "foto", "nombre", "slug", "specs"]);
});

test("Productos: guarda centavos exactos y distingue vacío de cero", () => {
  for (const [precio, centavos] of [["", undefined], ["0", 0], [" 19,90 ", 1990], ["19.01", 1901], ["0.29", 29]]) {
    const r = validarProducto({ ...entrada, precio }, categorias);
    assert.equal(r.ok, true, precio);
    assert.equal(r.valor.precioCentavos, centavos, precio);
  }
  for (const precio of ["-1", "1.234", "1e3", "$5", "1,000.00"]) {
    const r = validarProducto({ ...entrada, precio }, categorias);
    assert.equal(r.ok, false, precio);
    assert.ok(r.errores.precio, precio);
  }
});

test("Productos: el slug normalizado es único aun con altas concurrentes y al editar", async () => {
  const repo = repositorioEnMemoria();
  const guardar = (p, id = null) => guardarProducto(repo, id, p, categorias);
  const altas = await Promise.allSettled([
    guardar(entrada),
    guardar({ ...entrada, slug: "Artículo DE prueba!" }),
  ]);
  const exitos = altas.filter((r) => r.status === "fulfilled");
  assert.equal(exitos.length, 1);
  assert.match(altas.find((r) => r.status === "rejected").reason.errores.slug, /distinto/);

  const p = exitos[0].value;
  const otro = await guardar({ ...entrada, nombre: "Otro artículo", categoria: "energia-solar" });
  await assert.rejects(guardar({ ...entrada, slug: otro.slug }, p.id), { name: "ErrorNegocio" });
  const editado = await guardar({ ...entrada, slug: p.slug, nombre: "Artículo renovado", visible: false }, p.id);
  assert.equal(editado.id, p.id);
  assert.equal(editado.visible, false);
  assert.deepEqual(buscarProductos(await repo.listarProductos(), "ARTICULO", "iluminacion"), [editado]);
  await repo.eliminarProducto(p.id);
  await repo.eliminarProducto(p.id);
  assert.deepEqual(await repo.listarProductos(), [otro]);
  assert.equal((await guardar(entrada)).slug, p.slug);
});
