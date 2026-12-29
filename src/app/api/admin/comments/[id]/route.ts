import { NextResponse } from "next/server";
import { isAdmin, sameOrigin } from "@/lib/auth";
import { prisma } from "@/lib/db";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Context) {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!sameOrigin(request))
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const { status } = await request.json().catch(() => ({}));
  if (!["PENDING", "APPROVED", "HIDDEN"].includes(status))
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  try {
    const comment = await prisma.comment.update({
      where: { id: (await params).id },
      data: { status },
    });
    await prisma.activity.create({
      data: {
        message: `${status === "APPROVED" ? "Approved" : status === "HIDDEN" ? "Hid" : "Reset"} comment by ${comment.name}`,
      },
    });
    return NextResponse.json({ comment });
  } catch {
    return NextResponse.json({ error: "Comment not found" }, { status: 404 });
  }
}

export async function DELETE(request: Request, { params }: Context) {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!sameOrigin(request))
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  try {
    await prisma.comment.delete({ where: { id: (await params).id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Comment not found" }, { status: 404 });
  }
}
