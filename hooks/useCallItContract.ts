"use client";

import {
  useAccount,
  useReadContract,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import { writeContract as writeContractAsync } from "wagmi/actions";
import { createPublicClient, decodeEventLog, http } from "viem";
import { callItEscrowAbi, erc20Abi } from "@/lib/contracts/abis";
import {
  ESCROW_ADDRESS,
  MUSD_ADDRESS,
  isEscrowConfigured,
} from "@/lib/contracts";
import { hashQuestion } from "@/lib/question";
import { wagmiConfig } from "@/lib/wagmiConfig";
import { useCallback, useState } from "react";

const mezoChain = {
  id: 31611,
  name: "Mezo Testnet",
  nativeCurrency: { name: "BTC", symbol: "BTC", decimals: 18 },
  rpcUrls: { default: { http: ["https://rpc.test.mezo.org"] } },
} as const;

const publicClient = createPublicClient({
  chain: mezoChain,
  transport: http("https://rpc.test.mezo.org"),
});

export function useCreateCall() {
  const { writeContractAsync: write, isPending } = useWriteContract();
  const [isConfirming, setIsConfirming] = useState(false);

  const createCall = useCallback(
    async (question: string, closesAt: number) => {
      if (!isEscrowConfigured()) {
        throw new Error("Escrow not deployed. Set NEXT_PUBLIC_ESCROW in .env.local");
      }
      const questionHash = hashQuestion(question);
      setIsConfirming(true);
      try {
        const txHash = await write({
          address: ESCROW_ADDRESS,
          abi: callItEscrowAbi,
          functionName: "createCall",
          args: [questionHash, BigInt(Math.floor(closesAt / 1000))],
        });
        const receipt = await publicClient.waitForTransactionReceipt({
          hash: txHash,
        });
        for (const log of receipt.logs) {
          try {
            const decoded = decodeEventLog({
              abi: callItEscrowAbi,
              data: log.data,
              topics: log.topics,
            });
            if (decoded.eventName === "CallCreated") {
              return Number((decoded.args as { id: bigint }).id);
            }
          } catch {
            /* skip */
          }
        }
        const nextId = await publicClient.readContract({
          address: ESCROW_ADDRESS,
          abi: callItEscrowAbi,
          functionName: "nextCallId",
        });
        return Number(nextId) - 1;
      } finally {
        setIsConfirming(false);
      }
    },
    [write]
  );

  return { createCall, isPending: isPending || isConfirming };
}

export function usePlaceBet() {
  const { address } = useAccount();
  const { writeContractAsync: write } = useWriteContract();
  const [hash, setHash] = useState<`0x${string}` | undefined>();
  const { isLoading: isConfirming } = useWaitForTransactionReceipt({ hash });

  const placeBet = useCallback(
    async (callId: number, side: 0 | 1, amountWei: bigint) => {
      if (!address) throw new Error("Connect wallet");
      if (!isEscrowConfigured()) {
        throw new Error("Escrow not deployed");
      }

      const allowance = await publicClient.readContract({
        address: MUSD_ADDRESS,
        abi: erc20Abi,
        functionName: "allowance",
        args: [address, ESCROW_ADDRESS],
      });

      if (allowance < amountWei) {
        const approveHash = await writeContractAsync(wagmiConfig, {
          address: MUSD_ADDRESS,
          abi: erc20Abi,
          functionName: "approve",
          args: [ESCROW_ADDRESS, amountWei * 10n],
        });
        await publicClient.waitForTransactionReceipt({ hash: approveHash });
      }

      const betHash = await writeContractAsync(wagmiConfig, {
        address: ESCROW_ADDRESS,
        abi: callItEscrowAbi,
        functionName: "placeBet",
        args: [BigInt(callId), side, amountWei],
      });
      setHash(betHash);
      return betHash;
    },
    [address]
  );

  return { placeBet, hash, isPending: isConfirming };
}

export function useSettle() {
  const { writeContractAsync: write, data: hash, isPending } =
    useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const settle = useCallback(
    async (callId: number, winningSide: 0 | 1) => {
      if (!isEscrowConfigured()) throw new Error("Escrow not deployed");
      await write({
        address: ESCROW_ADDRESS,
        abi: callItEscrowAbi,
        functionName: "settle",
        args: [BigInt(callId), winningSide],
      });
    },
    [write]
  );

  return { settle, hash, isPending: isPending || isConfirming, isSuccess };
}

export function useOnChainCall(callId: number | undefined) {
  return useReadContract({
    address: ESCROW_ADDRESS,
    abi: callItEscrowAbi,
    functionName: "getCall",
    args: callId !== undefined ? [BigInt(callId)] : undefined,
    query: { enabled: isEscrowConfigured() && callId !== undefined },
  });
}
