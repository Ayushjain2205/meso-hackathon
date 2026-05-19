"use client";

import { useAccount, useReadContract } from "wagmi";
import { erc20Abi } from "@/lib/contracts/abis";
import { MUSD_ADDRESS } from "@/lib/contracts";

export function useMusdBalance() {
  const { address } = useAccount();
  const { data, isLoading, refetch } = useReadContract({
    address: MUSD_ADDRESS,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  return {
    balance: data as bigint | undefined,
    isLoading,
    refetch,
  };
}
