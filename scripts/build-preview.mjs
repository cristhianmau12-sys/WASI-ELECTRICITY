// Genera una vista previa estática en ./preview que funciona servida desde cualquier ruta
// (por ejemplo, como artefacto). No afecta la compilación normal del sitio.
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
// La exportación estática no admite rutas de servidor ni archivos de metadatos
// dinámicos: se apartan fuera de src/app mientras compila y se devuelven al final.
// El panel ElectroFlow (y su proxy) necesita servidor: no entra en la vista previa del sitio.
const aside = ["src/app/robots.ts", "src/app/sitemap.ts", "src/app/manifest.ts", "src/app/api", "src/app/panel", "src/components/panel", "src/proxy.ts"];
const parked = path.join(root, ".preview-aside");
fs.rmSync(parked, { recursive: true, force: true });
fs.mkdirSync(parked);
const park = (f) => path.join(parked, f.replaceAll("/", "__"));
for (const f of aside) fs.renameSync(f, park(f));
try {
  execSync("npx next build", { stdio: "inherit", env: { ...process.env, PREVIEW_EXPORT: "1", NEXT_PUBLIC_VISTA_PREVIA: "1" } });
} finally {
  for (const f of aside) fs.renameSync(park(f), f);
  fs.rmSync(parked, { recursive: true, force: true });
}

const out = path.join(root, "out");
const dest = path.join(root, "preview");
fs.rmSync(dest, { recursive: true, force: true });
fs.cpSync(out, dest, { recursive: true });

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));

// Script que corre antes que Next: calcula la raíz del sitio y convierte la navegación interna en cargas de página relativas.
const boot = (depth) => `<script>(function(){var d=${depth};var parts=location.pathname.replace(/[^/]*$/,"").split("/").filter(Boolean);var base="/"+parts.slice(0,parts.length-d).join("/");if(base!=="/")base+="/";document.write('<base href="'+base+'">');
window.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]");if(!a||a.target==="_blank"||a.hasAttribute("data-acceso-dueno")||e.metaKey||e.ctrlKey||e.shiftKey)return;var h=a.getAttribute("href");if(!h||h.charAt(0)!=="/"||h.indexOf("//")===0)return;e.preventDefault();e.stopPropagation();var u=h.split("#");var r=u[0].slice(1);if(r&&r.charAt(r.length-1)!=="/")r+="/";location.href=base+r+"index.html"+(u[1]?"#"+u[1]:"");},true);})();</script>`;

for (const file of walk(dest)) {
  if (!file.endsWith(".html")) continue;
  const rel = path.relative(dest, path.dirname(file));
  const depth = rel ? rel.split(path.sep).length : 0;
  let html = fs.readFileSync(file, "utf8");
  html = html.replace("<head>", "<head>" + boot(depth));
  fs.writeFileSync(file, html);
}
fs.rmSync(path.join(dest, "404.html"), { force: true });
for (const file of walk(dest)) if (file.endsWith(".txt")) fs.rmSync(file);
// Los nombres que empiezan con "_" están reservados en el alojamiento de artefactos.
fs.rmSync(path.join(dest, "_not-found"), { recursive: true, force: true });
fs.renameSync(path.join(dest, "_next"), path.join(dest, "assets"));
for (const file of walk(dest)) if (path.basename(file).startsWith("_")) fs.rmSync(file);
for (const file of walk(dest)) {
  if (!/\.(html|js|css)$/.test(file)) continue;
  const s = fs.readFileSync(file, "utf8");
  if (s.includes("./_next/")) fs.writeFileSync(file, s.split("./_next/").join("./assets/"));
}
const meta = '<meta name="claude:search" content="Vista previa del sitio web de una tienda de material eléctrico, iluminación y paneles solares. Se recorre con scroll: el rótulo naranja de la fachada se enciende, una casa se carga con energía solar y los focos se prenden. Incluye catálogo con búsqueda, lista de cotización por WhatsApp y páginas de servicios y contacto.">';
for (const file of walk(dest)) if (file.endsWith(".html")) fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace("</title>", "</title>" + meta));
console.log("Vista previa lista en ./preview");
