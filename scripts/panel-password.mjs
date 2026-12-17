// Genera las dos variables del panel ElectroFlow sin guardar la contraseña en ningún lado:
//   PANEL_PASSWORD_HASH   hash scrypt de la contraseña del dueño
//   PANEL_SESSION_SECRET  clave al azar para firmar la sesión
// Uso: npm run panel:clave   (pide la contraseña dos veces, sin mostrarla)
// La contraseña no se pasa como argumento para que no quede en el historial de la terminal.
import { randomBytes } from "node:crypto";
import { crearHash, MINIMO_CLAVE } from "../src/lib/electroflow/auth/password.ts";

let buffer;
function lineas() {
  buffer ??= new Promise((ok) => {
    let dato = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (c) => (dato += c));
    process.stdin.on("end", () => ok(dato.split(/\r?\n/)));
  });
  return buffer;
}

function preguntar(texto) {
  return new Promise((ok) => {
    const { stdin, stdout } = process;
    stdout.write(texto);
    if (!stdin.isTTY) {
      // Entrada por tubería (por ejemplo, en pruebas): una línea por pregunta.
      lineas().then((l) => {
        stdout.write("\n");
        ok(l.shift() ?? "");
      });
      return;
    }
    let clave = "";
    stdin.setRawMode(true);
    stdin.setEncoding("utf8");
    const tecla = (c) => {
      for (const ch of c) {
        if (ch === "\r" || ch === "\n") {
          stdin.setRawMode(false);
          stdin.off("data", tecla);
          stdin.pause();
          stdout.write("\n");
          return ok(clave);
        }
        if (ch === "\u0003") process.exit(130);
        if (ch === "\u007f" || ch === "\b") clave = clave.slice(0, -1);
        else clave += ch;
      }
    };
    stdin.on("data", tecla);
    stdin.resume();
  });
}

const clave = await preguntar(`Contraseña del panel (mínimo ${MINIMO_CLAVE} caracteres): `);
if (clave.length < MINIMO_CLAVE) {
  console.error(`La contraseña debe tener al menos ${MINIMO_CLAVE} caracteres.`);
  process.exit(1);
}
const otra = await preguntar("Repítela: ");
if (otra !== clave) {
  console.error("Las contraseñas no coinciden.");
  process.exit(1);
}
const hash = await crearHash(clave);
console.log("\nCopia estas dos líneas en las variables del servidor (o en .env.local para probar):\n");
console.log(`PANEL_PASSWORD_HASH=${hash}`);
console.log(`PANEL_SESSION_SECRET=${randomBytes(32).toString("base64url")}`);
console.log("\nNo las subas al repositorio. Para cambiar la contraseña, vuelve a ejecutar este comando.");
