import { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "lime" | "pink";

const variants: Record<Variant, string> = {
  primary: "bg-pop-coral",
  secondary: "bg-pop-cyan",
  lime: "bg-pop-lime",
  pink: "bg-pop-pink",
};

export function BrutalButton({
  variant = "primary",
  className = "",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type="button"
      className={`brutal-btn font-display text-ink uppercase tracking-wide px-5 py-3 disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
