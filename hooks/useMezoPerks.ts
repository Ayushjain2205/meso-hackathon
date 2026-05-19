"use client";

import { useAccount, useReadContract } from "wagmi";
import { erc20Abi } from "@/lib/contracts/abis";
import { MEZO_ADDRESS, MEZO_PERK_THRESHOLD } from "@/lib/contracts";

export function useMezoPerks() {
  const { address } = useAccount();
  const { data: balance } = useReadContract({
    address: MEZO_ADDRESS,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  const hasMezoPerk =
    balance !== undefined && (balance as bigint) >= MEZO_PERK_THRESHOLD;

  return { hasMezoPerk, mezoBalance: balance as bigint | undefined };
}
