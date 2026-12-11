export const tools = [
  { id: "arma-tu-instalacion", n: "01", short: "Arma tu instalación", title: "Arma tu instalación", accent: "por ambientes.", intro: "Elige los ambientes de tu casa o negocio y te armamos la lista de materiales. Con un toque va a tu pedido." },
  { id: "reemplaza-tu-foco", n: "02", short: "¿Qué LED necesito?", title: "¿Qué LED reemplaza", accent: "a tu foco?", intro: "Misma luz, mucho menos consumo. Elige tu foco de hoy y mira cuánto ahorras al mes." },
  { id: "compartir-lista", n: "03", short: "Compartir lista", title: "Tu electricista arma la lista,", accent: "tú la envías.", intro: "Comparte tu lista de pedido con un enlace. Quien la abre la recibe completa, con cantidades, y la envía a WASI." },
  { id: "agenda-visita", n: "04", short: "Agenda una visita", title: "Agenda tu", accent: "visita técnica.", intro: "Elige el trabajo, el día y la franja. Te confirmamos por WhatsApp." },
  { id: "mantenimiento-solar", n: "05", short: "Mantenimiento solar", title: "Que tus paneles", accent: "rindan siempre.", intro: "Guarda en tu calendario la limpieza y revisión de tus paneles. Te avisa un día antes." },
  { id: "recomienda", n: "06", short: "Recomienda", title: "Recomienda a", accent: "un vecino.", intro: "Comparte WASI con tu familia o el grupo de la comunidad en un toque." },
  { id: "instala-la-app", n: "07", short: "Instala la app", title: "WASI en tu", accent: "teléfono.", intro: "Instálala como una app: abre rápido con señal débil y la tienes a un toque." },
] as const;

export type ToolId = (typeof tools)[number]["id"];
