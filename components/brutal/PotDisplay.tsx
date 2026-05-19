import { formatUsd } from "@/lib/format";

export function PotDisplay({ totalWei }: { totalWei: string }) {
  const total = BigInt(totalWei || "0");
  return (
    <div className="brutal-card bg-pop-yellow p-6 text-center">
      <p className="font-sans text-xs font-bold uppercase tracking-widest text-ink/70">
        In the pot
      </p>
      <p className="font-display text-5xl text-ink leading-none mt-1">
        {formatUsd(total)}
      </p>
    </div>
  );
}
