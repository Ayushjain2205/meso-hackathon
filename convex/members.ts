import { mutation } from "./_generated/server";
import { v } from "convex/values";

export const join = mutation({
  args: {
    roomId: v.id("rooms"),
    userAddress: v.string(),
  },
  handler: async (ctx, args) => {
    const addr = args.userAddress.toLowerCase();
    const members = await ctx.db
      .query("roomMembers")
      .withIndex("by_room", (q) => q.eq("roomId", args.roomId))
      .collect();

    if (members.some((m) => m.userAddress === addr)) return;

    await ctx.db.insert("roomMembers", {
      roomId: args.roomId,
      userAddress: addr,
      joinedAt: Date.now(),
    });
  },
});
