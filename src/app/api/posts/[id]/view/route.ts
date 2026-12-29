import { NextResponse } from "next/server";
import { checkRateLimit, requestIp, sameOrigin } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!sameOrigin(request))
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const { id } = await params;
  const post = await prisma.post.findUnique({
    where: { id },
    select: { status: true },
  });
  if (!post || post.status !== "PUBLISHED")
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  const ip = await requestIp();
  if (await checkRateLimit(`view:${id}:${ip}`, 1, 60 * 60_000))
    await prisma.pageView.create({ data: { postId: id } });
  return NextResponse.json({ ok: true });
}
