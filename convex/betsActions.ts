"use node";

import { action } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import {
  createPublicClient,
  decodeEventLog,
  http,
  type Hex,
} from "viem";
import { betPlacedEventAbi } from "./lib/escrowAbi";

const mezoTestnet = {
  id: 31611,
  name: "Mezo Testnet",
  nativeCurrency: { name: "BTC", symbol: "BTC", decimals: 18 },
  rpcUrls: { default: { http: ["https://rpc.test.mezo.org"] } },
} as const;

export const confirm = action({
  args: {
    txHash: v.string(),
    callId: v.id("calls"),
    userAddress: v.string(),
    side: v.number(),
    amountWei: v.string(),
  },
  handler: async (ctx, args) => {
    const escrow = process.env.NEXT_PUBLIC_ESCROW as Hex | undefined;
    const rpc =
      process.env.NEXT_PUBLIC_RPC_URL ?? "https://rpc.test.mezo.org";

    if (!escrow || escrow === "0x") {
      await ctx.runMutation(internal.bets.insertBet, {
        callId: args.callId,
        userAddress: args.userAddress,
        side: args.side,
        amountWei: args.amountWei,
        txHash: args.txHash,
      });
      return { verified: false, cached: true };
    }

    const client = createPublicClient({
      chain: mezoTestnet,
      transport: http(rpc),
    });

    const receipt = await client.getTransactionReceipt({
      hash: args.txHash as Hex,
    });

    if (receipt.status !== "success") {
      throw new Error("Transaction failed on chain");
    }

    const betPlaced = receipt.logs
      .map((log) => {
        try {
          return decodeEventLog({
            abi: betPlacedEventAbi,
            data: log.data,
            topics: log.topics,
          });
        } catch {
          return null;
        }
      })
      .find((e) => e && e.eventName === "BetPlaced");

    if (!betPlaced || betPlaced.eventName !== "BetPlaced") {
      throw new Error("BetPlaced event not found");
    }

    const { user, side, amount } = betPlaced.args as {
      user: string;
      side: number;
      amount: bigint;
    };

    if (user.toLowerCase() !== args.userAddress.toLowerCase()) {
      throw new Error("Bet sender mismatch");
    }
    if (Number(side) !== args.side) {
      throw new Error("Bet side mismatch");
    }
    if (amount.toString() !== args.amountWei) {
      throw new Error("Bet amount mismatch");
    }

    await ctx.runMutation(internal.bets.insertBet, {
      callId: args.callId,
      userAddress: args.userAddress,
      side: args.side,
      amountWei: args.amountWei,
      txHash: args.txHash,
    });

    return { verified: true };
  },
});
