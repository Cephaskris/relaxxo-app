import { v, ConvexError } from "convex/values";
import { mutation, query, internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";
import { requireUser, getUser, rateLimit, cleanText } from "./lib/helpers";
import { isActive } from "./unlocks";

const CHAT_TTL_MS = 48 * 3600_000; // 48 hours from when the chat started

export const list = query({
  args: { unlockId: v.id("unlocks") },
  handler: async (ctx, { unlockId }) => {
    const user = await requireUser(ctx);
    const u = await ctx.db.get(unlockId);
    if (!u || (u.clientId !== user._id && u.therapistUserId !== user._id)) return [];
    const now = Date.now();
    if (u.chatStartedAt && now - u.chatStartedAt >= CHAT_TTL_MS) return [];
    const msgs = await ctx.db
      .query("messages")
      .withIndex("by_unlock", (q) => q.eq("unlockId", unlockId))
      .order("desc")
      .take(200);
    return msgs
      .filter((m) => now - m._creationTime < CHAT_TTL_MS)
      .reverse()
      .map((m) => ({
        _id: m._id,
        body: m.body,
        mine: m.senderId === user._id,
        at: m._creationTime,
      }));
  },
});

export const send = mutation({
  args: { unlockId: v.id("unlocks"), body: v.string() },
  handler: async (ctx, { unlockId, body }) => {
    const user = await requireUser(ctx);
    const u = await ctx.db.get(unlockId);
    if (!u || (u.clientId !== user._id && u.therapistUserId !== user._id)) {
      throw new ConvexError("Not found");
    }
    if (!isActive(u)) throw new ConvexError("This chat has closed");
    const now = Date.now();
    if (u.chatStartedAt && now - u.chatStartedAt >= CHAT_TTL_MS) {
      throw new ConvexError("This chat has expired after 48 hours");
    }
    await rateLimit(ctx, `msg:${user._id}`, 30, 60_000);
    const text = cleanText(body, "Message", 1, 1000);
    await ctx.db.insert("messages", { unlockId, senderId: user._id, body: text });
    const patch: {
      lastMessageAt: number;
      firstReplyAt?: number;
      chatStartedAt?: number;
      clientReadAt?: number;
      therapistReadAt?: number;
    } = {
      lastMessageAt: now,
    };
    const fromTherapist = user._id === u.therapistUserId;
    if (fromTherapist) {
      patch.therapistReadAt = now;
      if (!u.firstReplyAt) patch.firstReplyAt = now;
    } else {
      patch.clientReadAt = now;
    }
    if (!u.chatStartedAt) {
      patch.chatStartedAt = now;
      await ctx.scheduler.runAfter(CHAT_TTL_MS, internal.messages.purgeThread, { unlockId });
    }
    await ctx.db.patch(unlockId, patch);
    await ctx.scheduler.runAfter(0, internal.notifications.send, {
      userId: fromTherapist ? u.clientId : u.therapistUserId,
      title: user.name ?? "New message",
      body: text.slice(0, 120),
      url: `/chat/${unlockId}`,
    });
  },
});

export const markRead = mutation({
  args: { unlockId: v.id("unlocks") },
  handler: async (ctx, { unlockId }) => {
    const user = await requireUser(ctx);
    const u = await ctx.db.get(unlockId);
    if (!u || (u.clientId !== user._id && u.therapistUserId !== user._id)) return;
    const now = Date.now();
    if (u.therapistUserId === user._id) {
      await ctx.db.patch(unlockId, { therapistReadAt: now });
    } else {
      await ctx.db.patch(unlockId, { clientReadAt: now });
    }
  },
});

// Total unread messages across all active (< 48h) inbox threads for the signed-in user.
export const unreadCount = query({
  args: {},
  handler: async (ctx) => {
    const user = await getUser(ctx);
    if (!user) return 0;
    const cutoff = Date.now() - CHAT_TTL_MS;
    const threads =
      user.role === "therapist"
        ? await ctx.db
            .query("unlocks")
            .withIndex("by_therapistUser", (q) => q.eq("therapistUserId", user._id))
            .order("desc")
            .take(50)
        : user.role === "client"
          ? await ctx.db
              .query("unlocks")
              .withIndex("by_client", (q) => q.eq("clientId", user._id))
              .order("desc")
              .take(50)
          : [];

    let total = 0;
    for (const u of threads) {
      const startedAt = u.chatStartedAt ?? u._creationTime;
      if (startedAt <= cutoff) continue;
      const isTherapist = u.therapistUserId === user._id;
      const readAt = isTherapist ? (u.therapistReadAt ?? 0) : (u.clientReadAt ?? 0);
      const msgs = await ctx.db
        .query("messages")
        .withIndex("by_unlock", (q) => q.eq("unlockId", u._id))
        .order("desc")
        .take(50);
      const unreadMsgs = msgs.filter(
        (m) => m.senderId !== user._id && m._creationTime > cutoff && m._creationTime > readAt,
      ).length;
      if (unreadMsgs > 0) {
        total += unreadMsgs;
      } else if (isTherapist && !u.therapistReadAt && !u.firstReplyAt && u._creationTime > cutoff) {
        // Brand-new client unlock waiting for the therapist to open/reply
        total += 1;
      }
    }
    return total;
  },
});

// Totally delete all messages for a chat thread 48 hours after the chat started.
export const purgeThread = internalMutation({
  args: { unlockId: v.id("unlocks") },
  handler: async (ctx, { unlockId }) => {
    const msgs = await ctx.db
      .query("messages")
      .withIndex("by_unlock", (q) => q.eq("unlockId", unlockId))
      .collect();
    for (const m of msgs) {
      await ctx.db.delete(m._id);
    }
  },
});

// Hourly sweep to permanently delete any inbox message older than 48 hours.
export const purgeExpiredChats = internalMutation({
  args: {},
  handler: async (ctx) => {
    const cutoff = Date.now() - CHAT_TTL_MS;
    const oldMsgs = await ctx.db
      .query("messages")
      .filter((q) => q.lte(q.field("_creationTime"), cutoff))
      .take(500);
    for (const m of oldMsgs) {
      await ctx.db.delete(m._id);
    }
  },
});
