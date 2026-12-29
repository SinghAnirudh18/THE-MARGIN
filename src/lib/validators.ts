import { z } from "zod";

export const postSchema = z.object({
  title: z.string().trim().min(3).max(180),
  slug: z.string().trim().max(100).optional(),
  excerpt: z.string().trim().max(500).default(""),
  content: z.string().max(300000).default(""),
  coverImage: z
    .string()
    .max(3500000)
    .refine(
      (value) =>
        /^data:image\/(png|jpeg|webp);base64,/.test(value) ||
        value.startsWith("/covers/"),
      "Invalid cover image",
    )
    .nullable()
    .optional(),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),
  featured: z.boolean().default(false),
  categoryId: z.string().nullable().optional(),
  tagIds: z.array(z.string()).max(12).default([]),
  seoTitle: z.string().max(180).nullable().optional(),
  seoDescription: z.string().max(300).nullable().optional(),
});

export const commentSchema = z.object({
  name: z.string().trim().min(2).max(60),
  content: z.string().trim().min(3).max(2000),
  parentId: z.string().nullable().optional(),
  website: z.string().optional(),
});
