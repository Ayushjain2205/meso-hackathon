import { HTMLAttributes } from "react";

export function BrutalCard({
  className = "",
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`brutal-card p-4 ${className}`} {...props}>
      {children}
    </div>
  );
}
