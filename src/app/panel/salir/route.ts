import { NextResponse, type NextRequest } from "next/server";
import { salir } from "@/lib/electroflow/server";

/** Cierre de sesión desde la barra del dueño en la web pública: vuelve al inicio. */
export async function POST(req: NextRequest) {
  await salir();
  return NextResponse.redirect(new URL("/", req.url), 303);
}
