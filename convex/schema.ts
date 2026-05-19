import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  rooms: defineTable({
    name: v.string(),
    inviteCode: v.string(),
    hostAddress: v.string(),
    emoji: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_invite", ["inviteCode"]),

  calls: defineTable({
    roomId: v.id("rooms"),
    chainCallId: v.number(),
    question: v.string(),
    questionHash: v.string(),
    closesAt: v.number(),
    status: v.union(v.literal("open"), v.literal("settled")),
    winningSide: v.optional(v.number()),
    yesPoolWei: v.string(),
    noPoolWei: v.string(),
  })
    .index("by_room", ["roomId"])
    .index("by_chain_id", ["chainCallId"]),

  bets: defineTable({
    callId: v.id("calls"),
    userAddress: v.string(),
    side: v.number(),
    amountWei: v.string(),
    txHash: v.string(),
    createdAt: v.number(),
  })
    .index("by_call", ["callId"])
    .index("by_tx", ["txHash"]),

  roomMembers: defineTable({
    roomId: v.id("rooms"),
    userAddress: v.string(),
    joinedAt: v.number(),
  }).index("by_room", ["roomId"]),
});
