import { v, ConvexError } from "convex/values";
import { mutation, query } from "./_generated/server";
import { cleanText, requireRole, requireUser } from "./lib/helpers";

export const LESSON_CATEGORIES = [
  "Swedish Massage",
  "Deep Tissue",
  "Sports Recovery",
  "Aromatherapy",
  "Thai & Stretch",
  "Hot Stone",
  "Reflexology",
  "Prenatal",
  "Lymphatic Drainage",
  "Fundamentals & Safety",
] as const;

const levelV = v.union(v.literal("Beginner"), v.literal("Intermediate"), v.literal("Advanced"));

export const listPublic = query({
  args: { category: v.optional(v.string()) },
  handler: async (ctx, { category }) => {
    const user = await requireUser(ctx);
    if (user.role !== "therapist" && user.role !== "admin") {
      throw new ConvexError("Massage School is only available to therapists");
    }
    const rows = await ctx.db
      .query("lessons")
      .withIndex("by_published", (q) => q.eq("published", true))
      .order("desc")
      .collect();

    const filtered = category && category !== "All" ? rows.filter((r) => r.category === category) : rows;
    return await Promise.all(
      filtered.map(async (r) => ({
        _id: r._id,
        _creationTime: r._creationTime,
        title: r.title,
        category: r.category,
        description: r.description,
        level: r.level,
        videoSrc: r.videoStorageId ? await ctx.storage.getUrl(r.videoStorageId) : r.videoUrl ?? null,
        thumbnailSrc: r.thumbnailStorageId ? await ctx.storage.getUrl(r.thumbnailStorageId) : null,
      })),
    );
  },
});

export const listAdmin = query({
  args: {},
  handler: async (ctx) => {
    await requireRole(ctx, "admin");
    const rows = await ctx.db.query("lessons").order("desc").collect();
    return await Promise.all(
      rows.map(async (r) => ({
        _id: r._id,
        _creationTime: r._creationTime,
        title: r.title,
        category: r.category,
        description: r.description,
        level: r.level,
        published: r.published,
        hasUploadedVideo: !!r.videoStorageId,
        videoSrc: r.videoStorageId ? await ctx.storage.getUrl(r.videoStorageId) : r.videoUrl ?? null,
        thumbnailSrc: r.thumbnailStorageId ? await ctx.storage.getUrl(r.thumbnailStorageId) : null,
      })),
    );
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    category: v.string(),
    description: v.string(),
    level: levelV,
    videoStorageId: v.optional(v.id("_storage")),
    videoUrl: v.optional(v.string()),
    thumbnailStorageId: v.optional(v.id("_storage")),
    published: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const admin = await requireRole(ctx, "admin");
    const title = cleanText(args.title, "Lesson title", 3, 120);
    const category = cleanText(args.category, "Category", 2, 60);
    const description = cleanText(args.description, "Description", 5, 1000);
    const trimmedUrl = args.videoUrl?.trim();

    if (!args.videoStorageId && !trimmedUrl) {
      throw new ConvexError("Upload a video file or paste a video link");
    }
    if (trimmedUrl && !/^https?:\/\//i.test(trimmedUrl)) {
      throw new ConvexError("Video URL must start with http:// or https://");
    }

    return await ctx.db.insert("lessons", {
      title,
      category,
      description,
      level: args.level,
      videoStorageId: args.videoStorageId,
      videoUrl: trimmedUrl || undefined,
      thumbnailStorageId: args.thumbnailStorageId,
      published: args.published ?? true,
      createdBy: admin._id,
    });
  },
});

export const togglePublish = mutation({
  args: { id: v.id("lessons") },
  handler: async (ctx, { id }) => {
    await requireRole(ctx, "admin");
    const lesson = await ctx.db.get(id);
    if (!lesson) throw new ConvexError("Lesson not found");
    await ctx.db.patch(id, { published: !lesson.published });
  },
});

export const remove = mutation({
  args: { id: v.id("lessons") },
  handler: async (ctx, { id }) => {
    await requireRole(ctx, "admin");
    const lesson = await ctx.db.get(id);
    if (!lesson) throw new ConvexError("Lesson not found");
    if (lesson.videoStorageId) await ctx.storage.delete(lesson.videoStorageId).catch(() => {});
    if (lesson.thumbnailStorageId) await ctx.storage.delete(lesson.thumbnailStorageId).catch(() => {});
    await ctx.db.delete(id);
  },
});
