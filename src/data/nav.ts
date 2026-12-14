export type NavItem = { href: string; label: string; hint?: string };

/** Todas las secciones (footer, menú móvil, mapa del sitio). */
export const nav: NavItem[] = [
  { href: "/catalogo", label: "Catálogo" },
  { href: "/energia-solar", label: "Energía solar" },
  { href: "/herramientas", label: "Herramientas" },
  { href: "/servicios", label: "Servicios" },
  { href: "/nosotros", label: "Nosotros" },
  { href: "/marcas", label: "Marcas" },
  { href: "/contacto", label: "Contacto" },
];

/** Menú principal de escritorio: lo que más se busca, en orden de compra. */
export const navPrimary: NavItem[] = [
  { href: "/catalogo", label: "Catálogo" },
  { href: "/energia-solar", label: "Energía solar" },
  { href: "/servicios", label: "Servicios" },
  { href: "/nosotros", label: "Nosotros" },
  { href: "/contacto", label: "Contacto" },
];

/** Menú "Más" de escritorio. */
export const navMore: NavItem[] = [
  { href: "/herramientas", label: "Herramientas", hint: "Planificador, calculadora LED y más, gratis" },
  { href: "/marcas", label: "Marcas", hint: "Marcas que trabajamos" },
];
