import { SiteChrome } from "@/components/layout/SiteChrome";

/** Páginas públicas de WASI: comparten el marco de la web (el panel /panel no). */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return <SiteChrome>{children}</SiteChrome>;
}
