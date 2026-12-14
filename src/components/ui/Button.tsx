import Link from "next/link";
import { cn } from "@/lib/cn";
import { ArrowUpRight } from "lucide-react";
import { WhatsAppIcon } from "./WhatsAppIcon";

type Variant = "primary" | "light" | "ghost" | "whatsapp" | "dark";

const styles: Record<Variant, string> = {
  // Naranja de acción (#C8410B): blanco encima cumple 4,5:1.
  primary: "bg-wasi-deep text-white shadow-cta hover:bg-wasi-deeper",
  light: "bg-white text-ink shadow-rest hover:bg-sand",
  dark: "bg-ink text-white hover:bg-casa",
  ghost: "border border-current/25 hover:border-current/70 hover:bg-current/5",
  whatsapp: "bg-whatsapp text-ink shadow-[0_10px_30px_-14px_rgba(37,211,102,0.9)] hover:brightness-105",
};

export function Button({
  href,
  children,
  variant = "primary",
  className,
  external,
  icon,
}: {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  className?: string;
  external?: boolean;
  icon?: "arrow" | "whatsapp" | "none";
}) {
  const cls = cn(
    "group inline-flex min-h-12 select-none items-center justify-center gap-2.5 whitespace-nowrap rounded-full px-6 py-3 text-[0.95rem] font-semibold transition-[background-color,border-color,color,box-shadow,transform] duration-200 active:scale-[0.98]",
    styles[variant],
    className,
  );
  const ic = icon ?? (variant === "whatsapp" ? "whatsapp" : "arrow");
  const content = (
    <>
      {ic === "whatsapp" && <WhatsAppIcon className="size-5" />}
      <span>{children}</span>
      {ic === "arrow" && (
        <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      )}
    </>
  );
  if (external)
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {content}
      </a>
    );
  return (
    <Link href={href} className={cls}>
      {content}
    </Link>
  );
}

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("inline-flex items-center gap-2.5 text-[0.75rem] font-semibold uppercase tracking-[0.16em]", className)}>
      <span aria-hidden="true" className="h-[2px] w-5 rounded-full bg-wasi" />
      {children}
    </p>
  );
}
