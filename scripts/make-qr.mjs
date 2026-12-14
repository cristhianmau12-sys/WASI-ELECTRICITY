// Genera un código QR por canal (src/data/channels.ts) apuntando al dominio
// definitivo, para imprimir en el local, stickers de instalaciones y facturas.
//
//   npm run qr -- https://wasielectricidad.com
//
// Salida: ./qr/<canal>.svg y ./qr/<canal>.png (1200 px, para imprenta).
import fs from "node:fs";
import path from "node:path";
import QRCode from "qrcode";

const base = process.argv[2];
if (!base || !/^https:\/\/[^/]+/.test(base)) {
  console.error("Uso: npm run qr -- https://dominio-definitivo");
  process.exit(1);
}

// Lee los ids de canal del archivo de datos (sin compilar TypeScript).
const src = fs.readFileSync(path.join(process.cwd(), "src/data/channels.ts"), "utf8");
const ids = [...src.matchAll(/id:\s*"([a-z0-9-]+)"/g)].map((m) => m[1]);
if (!ids.length) throw new Error("No se encontraron canales en src/data/channels.ts");

const out = path.join(process.cwd(), "qr");
fs.mkdirSync(out, { recursive: true });
const opts = { errorCorrectionLevel: "M", margin: 2, color: { dark: "#0a0c0f", light: "#ffffff" } };
for (const id of ids) {
  const url = `${base.replace(/\/$/, "")}/?o=${id}`;
  fs.writeFileSync(path.join(out, `${id}.svg`), await QRCode.toString(url, { ...opts, type: "svg" }));
  await QRCode.toFile(path.join(out, `${id}.png`), url, { ...opts, width: 1200 });
  console.log(`${id.padEnd(18)} ${url}`);
}
console.log(`\nListo: ${ids.length} códigos en ./qr`);
