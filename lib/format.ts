import { formatUnits } from "viem";

export function formatUsd(wei: bigint | string): string {
  const value = typeof wei === "string" ? BigInt(wei) : wei;
  const n = Number(formatUnits(value, 18));
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(n);
}

export function parseUsd(amount: number): bigint {
  return BigInt(Math.floor(amount * 1e18));
}
