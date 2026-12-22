// Pruebas del núcleo de captación. Correr con: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  generateCode,
  isLeadCode,
  parseBusinessWaHref,
  inferKind,
  composeMessage,
  validateContact,
  parseLead,
  sheetSafe,
  parseOrigin,
  clean,
  phoneError,
  looksLikeSpam,
} from "../src/lib/leads/core.ts";

const NUM = "593985069761";
const wa = (text) => `https://wa.me/${NUM}?text=${encodeURIComponent(text)}`;
const channels = [{ id: "qr-local", label: "QR", source: "qr", medium: "qr" }];

test("el código tiene formato WASI-XXXXX sin caracteres ambiguos", () => {
  for (let i = 0; i < 500; i++) {
    const c = generateCode();
    assert.ok(isLeadCode(c), c);
    assert.doesNotMatch(c.slice(5), /[01ILO]/);
  }
  assert.equal(isLeadCode("WASI-0OIL1"), false);
});

test("los códigos no se repiten en 5.000 generaciones", () => {
  const s = new Set(Array.from({ length: 5000 }, () => generateCode()));
  assert.ok(s.size > 4990);
});

test("solo intercepta el WhatsApp del negocio", () => {
  assert.equal(parseBusinessWaHref(wa("Hola"), NUM), "Hola");
  assert.equal(parseBusinessWaHref(`https://wa.me/${NUM}`, NUM), "");
  assert.equal(parseBusinessWaHref(`https://api.whatsapp.com/send?phone=${NUM}&text=x`, NUM), "x");
  assert.equal(parseBusinessWaHref("https://wa.me/?text=recomienda", NUM), null);
  assert.equal(parseBusinessWaHref("https://wa.me/593999999999?text=x", NUM), null);
  assert.equal(parseBusinessWaHref("https://example.com/?text=x", NUM), null);
  assert.equal(parseBusinessWaHref("/catalogo", NUM), null);
});

test("deduce el tipo de solicitud de los mensajes de la web", () => {
  assert.equal(inferKind("Hola WASI Electricidad, quisiera cotizar estos productos:\n\n• 2 x Foco"), "pedido");
  assert.equal(inferKind("Hola WASI Electricidad, quisiera consultar la disponibilidad de: Foco LED"), "consulta");
  assert.equal(inferKind("Hola WASI Electricidad, quisiera solicitar una cotización de: instalación eléctrica."), "cotizacion");
  assert.equal(inferKind("quisiera solicitar una cotización de: un sistema de paneles solares."), "solar");
  assert.equal(inferKind("Hola WASI, quiero agendar una visita técnica"), "visita");
  assert.equal(inferKind("Hola WASI Electricidad, quisiera hacer una consulta."), "general");
});

test("el mensaje final lleva el código primero y los datos al final", () => {
  const m = composeMessage({ code: "WASI-7K3QH", base: "Hola, quiero un foco.", name: " Ana ", community: "Limoncocha", phone: "" });
  assert.equal(m, "Solicitud WASI-7K3QH\n\nHola, quiero un foco.\n\nNombre: Ana\nComunidad o sector: Limoncocha");
  assert.match(composeMessage({ code: "WASI-7K3QH", base: "", name: "Ana", community: "X", phone: "0991234567" }), /Teléfono: 0991234567$/);
});

test("valida nombre, comunidad, teléfono opcional y permiso", () => {
  assert.deepEqual(validateContact({ name: "Ana", community: "Limoncocha", phone: "", consent: true }), {});
  const e = validateContact({ name: " ", community: "", phone: "12", consent: false });
  assert.deepEqual(Object.keys(e).sort(), ["community", "consent", "name", "phone"]);
});

const good = {
  code: "WASI-7K3QH",
  kind: "pedido",
  name: "Ana  Pérez",
  community: "Limoncocha",
  phone: "099 123 4567",
  message: "• 2 x Foco\r\n\r\n\r\n\r\nNota",
  page: "/catalogo",
  origin: { source: "qr", medium: "qr", campaign: "qr-local", landing: "/" },
  createdAt: "2026-12-14T18:00:00.000Z",
};

test("el servidor acepta y normaliza una solicitud válida", () => {
  const l = parseLead(good);
  assert.ok(l);
  assert.equal(l.name, "Ana Pérez");
  assert.equal(l.phone, "0991234567");
  assert.equal(l.message, "• 2 x Foco\n\nNota");
});

test("el servidor rechaza solicitudes inválidas", () => {
  assert.equal(parseLead(null), null);
  assert.equal(parseLead({ ...good, code: "WASI-12345" }), null);
  assert.equal(parseLead({ ...good, kind: "hack" }), null);
  assert.equal(parseLead({ ...good, name: "" }), null);
  assert.equal(parseLead({ ...good, community: 42 }), null);
});

test("corta textos largos y quita caracteres de control", () => {
  assert.equal(clean("a\u0000b\u0007c", 10), "abc");
  assert.equal(parseLead({ ...good, message: "x".repeat(5000) }).message.length, 2000);
});

test("evita inyección de fórmulas en la planilla", () => {
  assert.equal(sheetSafe("=HYPERLINK(\"x\")"), "'=HYPERLINK(\"x\")");
  assert.equal(sheetSafe("+593"), "'+593");
  assert.equal(sheetSafe("Ana"), "Ana");
});

test("lee el origen: canal propio, utm, clic de anuncio y referencia", () => {
  assert.equal(parseOrigin("?o=qr-local", "", "/", channels).campaign, "qr-local");
  assert.deepEqual(parseOrigin("?utm_source=fb&utm_medium=ads&utm_campaign=navidad", "", "/x", channels), {
    source: "fb", medium: "ads", campaign: "navidad", landing: "/x",
  });
  assert.equal(parseOrigin("?gclid=abc", "", "/", channels).source, "google");
  assert.equal(parseOrigin("", "https://www.google.com.ec/", "/", channels).source, "google");
  assert.equal(parseOrigin("", "https://l.facebook.com/l.php", "/", channels).source, "facebook");
  assert.equal(parseOrigin("", "https://otro.ec/blog", "/", channels).medium, "referido");
  assert.equal(parseOrigin("", "", "/", channels).source, "directo");
});

test("el teléfono es opcional, pero si se escribe debe ser un número", () => {
  assert.equal(phoneError(""), undefined);
  assert.equal(phoneError("+593 98 506 9761"), undefined);
  assert.ok(phoneError("123"));
  assert.ok(phoneError("llámame al 0985069761"));
});

test("detecta publicidad automática sin frenar pedidos reales", () => {
  const base = { name: "Ana", community: "Limoncocha", message: "• 2 x Foco LED" };
  assert.equal(looksLikeSpam(base), false);
  assert.equal(looksLikeSpam({ ...base, message: "Vi este foco: https://ejemplo.ec/foco" }), false);
  assert.equal(looksLikeSpam({ ...base, name: "Gana dinero https://x.co" }), true);
  assert.equal(looksLikeSpam({ ...base, message: "http://a.co http://b.co http://c.co" }), true);
});
