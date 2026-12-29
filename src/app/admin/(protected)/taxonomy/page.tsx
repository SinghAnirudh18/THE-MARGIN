import { prisma } from "@/lib/db";
import { TaxonomyManager } from "@/components/admin/taxonomy-manager";
export const dynamic = "force-dynamic";
export default async function TaxonomyPage() {
  const [categories, tags] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.tag.findMany({ orderBy: { name: "asc" } }),
  ]);
  return <TaxonomyManager categories={categories} tags={tags} />;
}
