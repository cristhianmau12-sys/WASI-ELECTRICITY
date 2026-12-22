import assert from "node:assert/strict";
import test from "node:test";
import { buscarCategorias, buscarProductos } from "../src/lib/buscar.ts";
import { categories, products } from "../src/data/catalog.ts";

const slugs = (q) => buscarProductos(q, products, categories).map((p) => p.slug);
const cats = (q) => buscarCategorias(q, categories).map((c) => c.slug);

test("encuentra los focos como los pide la gente", () => {
  for (const q of ["foco", "focos led", "bombillo", "lámpara", "FOCOS LED SYLVANIA"]) assert.ok(slugs(q).includes("focos-led-sylvania"), q);
});

test("la unidad pegada o separada da lo mismo y el número no se confunde", () => {
  assert.deepEqual(slugs("foco 9w"), slugs("foco 9 W"));
  assert.ok(slugs("foco 9w").includes("foco-led-sensor-movimiento-9w"));
  assert.ok(!slugs("reflector 20w").includes("reflectores-led-mercury"));
});

test("sin producto cargado lleva a la categoría", () => {
  assert.deepEqual(cats("cable 12"), ["cables-y-conductores"]);
  assert.ok(cats("breaker").includes("protecciones"));
  assert.ok(cats("enchufes").includes("interruptores-y-tomacorrientes"));
});

test("búsqueda vacía o sin sentido no devuelve nada", () => {
  assert.deepEqual(slugs("  "), []);
  assert.deepEqual(slugs("de la"), []);
  assert.deepEqual([...slugs("zzz"), ...cats("zzz")], []);
});
