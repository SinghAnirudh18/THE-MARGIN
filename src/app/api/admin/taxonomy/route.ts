import { NextResponse } from "next/server";
import { isAdmin, sameOrigin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { slugify } from "@/lib/site";

export async function POST(request: Request) {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!sameOrigin(request))
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const { type, name } = await request.json().catch(() => ({}));
  if (
    (type !== "category" && type !== "tag") ||
    typeof name !== "string" ||
    name.trim().length < 2 ||
    name.trim().length > 50
  )
    return NextResponse.json({ error: "Invalid name" }, { status: 400 });
  try {
    const data = { name: name.trim(), slug: slugify(name) };
    const item =
      type === "category"
        ? await prisma.category.create({ data })
        : await prisma.tag.create({ data });
    return NextResponse.json({ item }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "That name already exists" },
      { status: 400 },
    );
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!sameOrigin(request))
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const { type, id } = await request.json().catch(() => ({}));
  if (typeof id !== "string")
    return NextResponse.json({ error: "Invalid item" }, { status: 400 });
  try {
    if (type === "category") await prisma.category.delete({ where: { id } });
    else if (type === "tag") await prisma.tag.delete({ where: { id } });
    else return NextResponse.json({ error: "Invalid type" }, { status: 400 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Could not delete item" },
      { status: 400 },
    );
  }
}
