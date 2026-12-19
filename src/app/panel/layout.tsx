import "./panel.css";
import type { Metadata, Viewport } from "next";

/** ElectroFlow: panel privado de gestión comercial. Nada de esto se indexa. */
export const metadata: Metadata = {
  title: { default: "Panel", template: "%s · Panel WASI" },
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = { themeColor: "#154A9A" };

export default function PanelLayout({ children }: LayoutProps<"/panel">) {
  return <div className="ef min-h-dvh bg-paper text-ink">{children}</div>;
}
