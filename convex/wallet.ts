import { internalMutation, query } from "./_generated/server";
import { requireUser } from "./lib/helpers";

const DAY_MS = 24 * 3600_000;
const LEDGER_TTL_MS = 90 * DAY_MS; // 3 months for CC wallet activity
const FAILED_PAYMENT_TTL_MS = 30 * DAY_MS; // 30 days for failed/abandoned payment attempts
const SUCCESS_PAYMENT_TTL_MS = 180 * DAY_MS; // 6 months for verified Paystack receipts

export const overview = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    const cutoff = Date.now() - LEDGER_TTL_MS;
    const history = await ctx.db
      .query("ledger")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(50);
    return {
      credits: user.credits ?? 0,
      history: history
        .filter((h) => h._creationTime > cutoff)
        .map((h) => ({
          _id: h._id,
          delta: h.delta,
          reason: h.reason,
          note: h.note ?? null,
          at: h._creationTime,
          balanceAfter: h.balanceAfter,
        })),
    };
  },
});

// Daily cleanup: deletes CC ledger history after 90 days, failed/abandoned payments after 30 days,
// and successful Paystack receipts after 180 days. Never affects users.credits balances.
export const purgeOldHistory = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();

    const oldLedger = await ctx.db
      .query("ledger")
      .filter((q) => q.lte(q.field("_creationTime"), now - LEDGER_TTL_MS))
      .take(500);
    for (const row of oldLedger) {
      await ctx.db.delete(row._id);
    }

    const oldFailed = await ctx.db
      .query("payments")
      .filter((q) =>
        q.and(
          q.lte(q.field("_creationTime"), now - FAILED_PAYMENT_TTL_MS),
          q.or(q.eq(q.field("status"), "failed"), q.eq(q.field("status"), "abandoned")),
        ),
      )
      .take(250);
    for (const row of oldFailed) {
      await ctx.db.delete(row._id);
    }

    const oldSuccess = await ctx.db
      .query("payments")
      .withIndex("by_status", (q) => q.eq("status", "success"))
      .filter((q) => q.lte(q.field("_creationTime"), now - SUCCESS_PAYMENT_TTL_MS))
      .take(250);
    for (const row of oldSuccess) {
      await ctx.db.delete(row._id);
    }
  },
});
