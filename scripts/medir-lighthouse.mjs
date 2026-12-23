/** Uso: node scripts/medir-lighthouse.mjs ruta/a/lighthouse/cli/index.js */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

if (!process.argv[2]) throw new Error("Indicá la ruta de lighthouse/cli/index.js");
const dir = mkdtempSync(join(tmpdir(), "wasi-lighthouse-"));
const url = process.env.WASI_URL || "http://127.0.0.1:3000";
const informes = [];
console.log("Informes", dir);
for (let i = 1; i <= 3; i++) {
  const file = join(dir, i + ".json");
  execFileSync(process.execPath, [
    process.argv[2],
    url,
    "--quiet", "--output=json", "--output-path=" + file,
    "--only-categories=performance,accessibility",
    "--chrome-flags=" + (process.env.WASI_CHROME_FLAGS || "--headless"),
  ], { stdio: "inherit" });
  const { audits, categories, runtimeError } = JSON.parse(readFileSync(file, "utf8"));
  if (runtimeError) throw new Error(runtimeError.message);
  const row = {
    TBT_ms: audits["total-blocking-time"].numericValue,
    LCP_ms: audits["largest-contentful-paint"].numericValue,
    CLS: audits["cumulative-layout-shift"].numericValue,
    Accesibilidad: categories.accessibility.score * 100,
  };
  if (!Object.values(row).every(Number.isFinite)) throw new Error("Informe incompleto");
  informes.push(row);
}
console.table(informes);
const mediana = Object.fromEntries(Object.keys(informes[0]).map(k =>
  [k, informes.map(r => r[k]).sort((a, b) => a - b)[1]]
));
console.log("Medianas", mediana);
if (mediana.TBT_ms >= 200) process.exitCode = 1;
