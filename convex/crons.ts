import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

crons.hourly("sweep pending payments", { minuteUTC: 7 }, internal.payments.sweepPending, {});
crons.hourly("purge expired chats", { minuteUTC: 23 }, internal.messages.purgeExpiredChats, {});
crons.daily("purge old wallet history", { hourUTC: 3, minuteUTC: 15 }, internal.wallet.purgeOldHistory, {});

export default crons;
