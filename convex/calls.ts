import { mutation } from "./_generated/server";
import { v } from "convex/values";

export const create = mutation({
  args: {
    roomId: v.id("rooms"),
    chainCallId: v.number(),
    question: v.string(),
    questionHash: v.string(),
    closesAt: v.number(),
  },
  handler: async (ctx, args) => {
    const callId = await ctx.db.insert("calls", {
      roomId: args.roomId,
      chainCallId: args.chainCallId,
      question: args.question,
      questionHash: args.questionHash,
      closesAt: args.closesAt,
      status: "open",
      yesPoolWei: "0",
      noPoolWei: "0",
    });
    return callId;
  },
});

export const markSettled = mutation({
  args: {
    callId: v.id("calls"),
    winningSide: v.number(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.callId, {
      status: "settled",
      winningSide: args.winningSide,
    });
  },
});
