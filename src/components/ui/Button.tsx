import Link from "next/link";
import { cn } from "@/lib/cn";
import { ArrowUpRight } from "lucide-react";
import { WhatsAppIcon } from "./WhatsAppIcon";

type Variant = "primary" | "light" | "ghost" | "whatsapp" | "dark";

const styles: Record<Variant, string> = {
  primary: "bg-wasi text-white hover:bg-wasi-glow shadow-[0_12px_40px_-12px_rgba(242,96,28,0.9)]",
  light: "bg-white text-ink hover:bg-sand",
  dark: "bg-ink text-white hover:bg-wasi",
  ghost: "border border-current/25 hover:border-current/60",
  whatsapp: "bg-whatsapp text-ink hover:brightness-105 shadow-[0_12px_40px_-14px_rgba(37,211,102,0.9)]",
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
    "group inline-flex min-h-12 whitespace-nowrap items-center justify-center gap-2.5 rounded-full px-6 py-3 text-[0.95rem] font-semibold transition-all duration-300",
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
    <p className={cn("inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.25em]", className)}>
      <span className="size-1.5 rounded-full bg-wasi shadow-[0_0_10px_2px_rgba(242,96,28,0.8)]" />
      {children}
    </p>
  );
}
