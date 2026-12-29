import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { PostEditor } from "@/components/admin/post-editor";
export default async function EditPost({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [post, categories, tags] = await Promise.all([
    prisma.post.findUnique({ where: { id }, include: { tags: true } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.tag.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!post) notFound();
  return <PostEditor initial={post} categories={categories} tags={tags} />;
}
