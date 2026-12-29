import { prisma } from "@/lib/db";
import { PostEditor } from "@/components/admin/post-editor";
export default async function NewPost() {
  const [categories, tags] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.tag.findMany({ orderBy: { name: "asc" } }),
  ]);
  return <PostEditor categories={categories} tags={tags} />;
}
