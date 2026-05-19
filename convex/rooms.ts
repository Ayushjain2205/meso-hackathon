import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

function randomCode(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export const create = mutation({
  args: {
    name: v.string(),
    hostAddress: v.string(),
    emoji: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    let inviteCode = randomCode();
    for (let i = 0; i < 5; i++) {
      const existing = await ctx.db
        .query("rooms")
        .withIndex("by_invite", (q) => q.eq("inviteCode", inviteCode))
        .first();
      if (!existing) break;
      inviteCode = randomCode();
    }

    const roomId = await ctx.db.insert("rooms", {
      name: args.name,
      inviteCode,
      hostAddress: args.hostAddress.toLowerCase(),
      emoji: args.emoji ?? "🎯",
      createdAt: Date.now(),
    });

    await ctx.db.insert("roomMembers", {
      roomId,
      userAddress: args.hostAddress.toLowerCase(),
      joinedAt: Date.now(),
    });

    return { roomId, inviteCode };
  },
});

export const getByInvite = query({
  args: { inviteCode: v.string() },
  handler: async (ctx, args) => {
    const room = await ctx.db
      .query("rooms")
      .withIndex("by_invite", (q) => q.eq("inviteCode", args.inviteCode))
      .first();
    if (!room) return null;

    const calls = await ctx.db
      .query("calls")
      .withIndex("by_room", (q) => q.eq("roomId", room._id))
      .collect();

    const activeCall =
      calls.find((c) => c.status === "open") ??
      calls.sort((a, b) => b.closesAt - a.closesAt)[0] ??
      null;

    const bets = activeCall
      ? await ctx.db
          .query("bets")
          .withIndex("by_call", (q) => q.eq("callId", activeCall._id))
          .collect()
      : [];

    const members = await ctx.db
      .query("roomMembers")
      .withIndex("by_room", (q) => q.eq("roomId", room._id))
      .collect();

    return { room, activeCall, bets, members };
  },
});
