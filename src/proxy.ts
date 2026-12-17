import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_SESION, secretoValido, verificarSesion } from "@/lib/electroflow/auth/session";

/**
 * Control rápido del panel: sin sesión válida, a /panel/ingresar.
 * Es solo la primera barrera; cada página y acción vuelve a verificar la sesión
 * en el servidor (src/lib/electroflow/server.ts, exigirSesion).
 */
export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  // /panel/resumen responde 401 por su cuenta (lo consulta la barra del dueño en la web).
  const libre = pathname === "/panel/ingresar" || pathname === "/panel/resumen";
  if (!libre) {
    const token = req.cookies.get(COOKIE_SESION)?.value;
    const secreto = process.env.PANEL_SESSION_SECRET;
    // Sin secreto configurado (modo demo) solo se mira que haya cookie; el servidor la verifica.
    const valida = secretoValido(secreto) ? !!(await verificarSesion(token, secreto)) : !!token;
    if (!valida) {
      const url = req.nextUrl.clone();
      url.pathname = "/panel/ingresar";
      url.search = "";
      return NextResponse.redirect(url);
    }
  }
  const res = NextResponse.next();
  // Nada del panel se indexa ni se guarda en cachés intermedias.
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}

export const config = { matcher: ["/panel", "/panel/:path*"] };
