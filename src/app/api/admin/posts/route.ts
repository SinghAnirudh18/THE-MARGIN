import { NextResponse } from "next/server";
import { isAdmin, sameOrigin } from "@/lib/auth";
import { cleanContent, plainText } from "@/lib/content";
import { prisma } from "@/lib/db";
import { slugify } from "@/lib/site";
import { postSchema } from "@/lib/validators";

export async function POST(request: Request) {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!sameOrigin(request))
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const parsed = postSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid post" },
      { status: 400 },
    );
  const data = parsed.data;
  const slug = slugify(data.slug || data.title);
  if (!slug)
    return NextResponse.json(
      { error: "Enter a valid title or slug" },
      { status: 400 },
    );
  try {
    const post = await prisma.post.create({
      data: {
        title: data.title,
        slug,
        excerpt: data.excerpt || plainText(data.content).slice(0, 220),
        content: cleanContent(data.content),
        coverImage: data.coverImage,
        status: data.status,
        featured: data.featured,
        publishedAt: data.status === "PUBLISHED" ? new Date() : null,
        seoTitle: data.seoTitle,
        seoDescription: data.seoDescription,
        categoryId: data.categoryId || null,
        tags: { connect: data.tagIds.map((id) => ({ id })) },
      },
    });
    await prisma.activity.create({
      data: { message: `Created “${post.title}”` },
    });
    return NextResponse.json({ post }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Could not save post. Check that the slug is unique." },
      { status: 400 },
    );
  }
}
