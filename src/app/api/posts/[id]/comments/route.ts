import { NextResponse } from "next/server";
import { checkRateLimit, isAdmin, requestIp, sameOrigin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { site } from "@/lib/site";
import { commentSchema } from "@/lib/validators";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!sameOrigin(request))
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const parsed = commentSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid comment" },
      { status: 400 },
    );
  if (parsed.data.website) return NextResponse.json({ ok: true });
  const { id } = await params;
  const post = await prisma.post.findUnique({
    where: { id },
    select: { id: true, status: true },
  });
  if (!post || post.status !== "PUBLISHED")
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  const admin = await isAdmin();
  const ip = await requestIp();
  if (!admin && !(await checkRateLimit(`comment:${ip}`, 5, 60 * 60_000)))
    return NextResponse.json(
      { error: "Comment limit reached. Try again later." },
      { status: 429 },
    );
  if (parsed.data.parentId) {
    const parent = await prisma.comment.findUnique({
      where: { id: parsed.data.parentId },
    });
    if (!parent || parent.postId !== id || parent.status !== "APPROVED")
      return NextResponse.json(
        { error: "Reply target not found" },
        { status: 400 },
      );
  }
  const comment = await prisma.comment.create({
    data: {
      postId: id,
      parentId: parsed.data.parentId || null,
      name: admin ? site.author : parsed.data.name,
      content: parsed.data.content,
      isAuthor: admin,
      status: admin ? "APPROVED" : "PENDING",
    },
  });
  return NextResponse.json(
    { ok: true, comment, pending: !admin },
    { status: 201 },
  );
}
