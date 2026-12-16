// Pruebas del acceso al panel ElectroFlow. Correr con: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { firmarSesion, verificarSesion, secretoValido, DURACION_SESION_S } from "../src/lib/electroflow/auth/session.ts";
import { crearHash, verificarClave } from "../src/lib/electroflow/auth/password.ts";
import { crearLimitador, MAX_FALLOS, VENTANA_MS } from "../src/lib/electroflow/auth/limiter.ts";

const S = "x".repeat(40);

test("la sesión firmada se verifica y vence", async () => {
  const t0 = Date.UTC(2026, 11, 16);
  const tok = await firmarSesion("dueño", S, t0);
  const s = await verificarSesion(tok, S, t0 + 1000);
  assert.equal(s?.u, "dueño");
  assert.equal(await verificarSesion(tok, S, t0 + DURACION_SESION_S * 1000 + 1), null, "vencida");
  assert.equal(await verificarSesion(tok, "y".repeat(40), t0), null, "otro secreto");
});

test("una sesión alterada o mal formada no pasa", async () => {
  const tok = await firmarSesion("dueño", S);
  const [datos, firma] = tok.split(".");
  const falso = Buffer.from(JSON.stringify({ u: "dueño", iat: 0, exp: 4e9 })).toString("base64url");
  for (const t of [`${falso}.${firma}`, `${datos}.AAAA`, `${datos}`, `${tok}.x`, "", undefined, "a".repeat(600)]) {
    assert.equal(await verificarSesion(t, S), null, String(t).slice(0, 30));
  }
});

test("el secreto de sesión debe ser largo", () => {
  assert.equal(secretoValido("corto"), false);
  assert.equal(secretoValido(undefined), false);
  assert.equal(secretoValido(S), true);
});

test("la contraseña se guarda como hash scrypt y se verifica", async () => {
  const h = await crearHash("una clave larga 123");
  assert.match(h, /^scrypt:16384:8:1:[^:]+:[^:]+$/);
  assert.doesNotMatch(h, /una clave/);
  assert.equal(await verificarClave("una clave larga 123", h), true);
  assert.equal(await verificarClave("una clave larga 124", h), false);
  assert.equal(await verificarClave("una clave larga 123", "scrypt:1:1:1:xx:yy"), false);
  assert.equal(await verificarClave("una clave larga 123", undefined), false);
  await assert.rejects(crearHash("corta"), /al menos/);
});

test("el límite bloquea tras 5 fallos y se libera con el tiempo", () => {
  let ahora = 0;
  const l = crearLimitador(() => ahora);
  for (let i = 0; i < MAX_FALLOS; i++) l.fallo("1.1.1.1");
  assert.ok(l.bloqueado("1.1.1.1") > 0);
  assert.equal(l.bloqueado("2.2.2.2"), 0, "otra IP no se afecta");
  ahora += VENTANA_MS + 1;
  assert.equal(l.bloqueado("1.1.1.1"), 0);
  l.fallo("3.3.3.3");
  l.exito("3.3.3.3");
  assert.equal(l.fallo("3.3.3.3"), MAX_FALLOS - 1, "un ingreso correcto reinicia la cuenta");
});
