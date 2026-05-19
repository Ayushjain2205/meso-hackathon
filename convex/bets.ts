import { internalMutation } from "./_generated/server";
import { v } from "convex/values";

export const insertBet = internalMutation({
  args: {
    callId: v.id("calls"),
    userAddress: v.string(),
    side: v.number(),
    amountWei: v.string(),
    txHash: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("bets")
      .withIndex("by_tx", (q) => q.eq("txHash", args.txHash))
      .first();
    if (existing) return;

    await ctx.db.insert("bets", {
      callId: args.callId,
      userAddress: args.userAddress.toLowerCase(),
      side: args.side,
      amountWei: args.amountWei,
      txHash: args.txHash,
      createdAt: Date.now(),
    });

    const call = await ctx.db.get(args.callId);
    if (!call) return;

    const amount = BigInt(args.amountWei);
    const yes = BigInt(call.yesPoolWei);
    const no = BigInt(call.noPoolWei);

    await ctx.db.patch(args.callId, {
      yesPoolWei: (args.side === 0 ? yes + amount : yes).toString(),
      noPoolWei: (args.side === 1 ? no + amount : no).toString(),
    });
  },
});
