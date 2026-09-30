import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "ink" | "secondary" | "ghost" | "quiet" | "inverse";
type Size = "md" | "lg" | "icon" | "round";

const base =
  "inline-flex select-none items-center justify-center gap-2 rounded-full font-semibold transition-[background-color,transform,opacity] duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40";

const variants: Record<Variant, string> = {
  /** Full-width sky pill (Tolan "Continue"). */
  primary: "bg-accent text-white shadow-[var(--shadow-soft)] hover:bg-accent/90",
  /** Compact navy pill for inline actions (Tolan "Choose" / "Start"). */
  ink: "bg-ink text-white hover:bg-ink/90",
  secondary: "bg-surface text-text-primary shadow-[var(--shadow-soft)] hover:bg-layer-1",
  ghost: "text-accent hover:bg-accent-bg",
  quiet: "text-text-secondary hover:bg-layer-1",
  /** On accent surfaces. */
  inverse: "bg-surface text-ink shadow-[var(--shadow-float)] hover:bg-surface/90",
};

const sizes: Record<Size, string> = {
  md: "h-11 px-5 text-[15px]",
  lg: "h-14 px-6 text-base w-full",
  icon: "size-11 shrink-0",
  /** Floating white circle with a chevron (Tolan next / collapse). */
  round: "size-14 shrink-0",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

interface ButtonProps extends ComponentProps<"button"> {
  variant?: Variant;
  size?: Size;
}

export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClass(variant, size, className)} {...props} />;
}

interface ButtonLinkProps extends ComponentProps<typeof Link> {
  variant?: Variant;
  size?: Size;
}

export function ButtonLink({ variant, size, className, ...props }: ButtonLinkProps) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}
