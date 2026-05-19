"use client";

import { useMezoPerks } from "@/hooks/useMezoPerks";

export function MezoBadge() {
  const { hasMezoPerk } = useMezoPerks();
  if (!hasMezoPerk) return null;
  return (
    <span className="inline-block border-brutal border-ink bg-pop-purple px-2 py-0.5 font-sans text-[10px] font-bold uppercase tracking-wide text-ink">
      MEZO · no fees
    </span>
  );
}
