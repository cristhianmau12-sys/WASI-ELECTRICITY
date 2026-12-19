import test from "node:test";
import assert from "node:assert/strict";
import { buscarPanel } from "../src/lib/electroflow/domain.ts";
import { datosDemo } from "../src/lib/electroflow/store/demo.ts";

test("búsqueda privada por teléfono, nombre, código y versión vigente", () => {
  const {clientes, solicitudes, cotizaciones, trabajos}=datosDemo();
  const buscar=q=>buscarPanel(q,clientes,solicitudes,[...cotizaciones,{...cotizaciones[0],version:2,titulo:"Revisión"}],trabajos);
  assert.equal(buscar("099 000 0101")[0].id,"CLI-0001");
  assert.equal(buscar("lucia")[0].titulo,"Lucía Grefa");
  assert.equal(buscar("wasi7kq2m")[0].id,"WASI-7KQ2M");
  assert.equal(buscar("trb 0002")[0].id,"TRB-0002");
  assert.deepEqual(buscar(cotizaciones[0].id).map(x=>x.titulo),["Revisión"]);
  assert.deepEqual(buscar("  "),[]);
});
