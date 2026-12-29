import { NextResponse } from "next/server";
import { isAdmin, sameOrigin } from "@/lib/auth";
import { cleanContent, plainText } from "@/lib/content";
import { prisma } from "@/lib/db";
import { slugify } from "@/lib/site";
import { postSchema } from "@/lib/validators";

type Context = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Context) {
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
  const { id } = await params;
  const previous = await prisma.post.findUnique({ where: { id } });
  if (!previous)
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  const slug = slugify(data.slug || data.title);
  if (!slug)
    return NextResponse.json(
      { error: "Enter a valid title or slug" },
      { status: 400 },
    );
  try {
    const post = await prisma.post.update({
      where: { id },
      data: {
        title: data.title,
        slug,
        excerpt: data.excerpt || plainText(data.content).slice(0, 220),
        content: cleanContent(data.content),
        coverImage: data.coverImage,
        status: data.status,
        featured: data.featured,
        publishedAt:
          data.status === "PUBLISHED"
            ? previous.publishedAt || new Date()
            : null,
        seoTitle: data.seoTitle,
        seoDescription: data.seoDescription,
        categoryId: data.categoryId || null,
        tags: { set: data.tagIds.map((id) => ({ id })) },
      },
    });
    await prisma.activity.create({
      data: { message: `Updated “${post.title}”` },
    });
    return NextResponse.json({ post });
  } catch {
    return NextResponse.json(
      { error: "Could not save post. Check that the slug is unique." },
      { status: 400 },
    );
  }
}

export async function DELETE(request: Request, { params }: Context) {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!sameOrigin(request))
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const { id } = await params;
  const post = await prisma.post.findUnique({ where: { id } });
  if (!post)
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  await prisma.post.delete({ where: { id } });
  await prisma.activity.create({
    data: { message: `Deleted “${post.title}”` },
  });
  return NextResponse.json({ ok: true });
}
