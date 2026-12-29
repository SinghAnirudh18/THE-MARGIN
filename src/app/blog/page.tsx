import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { PostCard } from "@/components/post-card";

export const metadata: Metadata = {
  title: "Articles",
  description: "Explore every essay and article from The Margin.",
};
export const dynamic = "force-dynamic";
type Search = {
  q?: string;
  category?: string;
  tag?: string;
  sort?: string;
  page?: string;
};
export default async function Blog({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const query = await searchParams;
  const q = (query.q || "").trim().slice(0, 100);
  const page = Math.max(1, Number.parseInt(query.page || "1") || 1);
  const where = {
    status: "PUBLISHED" as const,
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" as const } },
            { content: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
    ...(query.category ? { category: { slug: query.category } } : {}),
    ...(query.tag ? { tags: { some: { slug: query.tag } } } : {}),
  };
  const [posts, count, categories, tags] = await Promise.all([
    prisma.post.findMany({
      where,
      include: { category: true },
      orderBy: { publishedAt: query.sort === "oldest" ? "asc" : "desc" },
      skip: (page - 1) * 9,
      take: 9,
    }),
    prisma.post.count({ where }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.tag.findMany({ orderBy: { name: "asc" } }),
  ]);
  const pages = Math.ceil(count / 9);
  const href = (p: number) =>
    `/blog?${new URLSearchParams({ ...(q ? { q } : {}), ...(query.category ? { category: query.category } : {}), ...(query.tag ? { tag: query.tag } : {}), ...(query.sort ? { sort: query.sort } : {}), page: String(p) })}`;
  return (
    <main className="container">
      <header className="page-intro">
        <span className="eyebrow">The journal</span>
        <h1 className="page-title">Ideas, in the open.</h1>
        <p>
          Stories, observations, and working notes on the things that matter to
          me.
        </p>
      </header>
      <form className="toolbar" action="/blog">
        <label className="sr-only" htmlFor="search">
          Search articles
        </label>
        <input
          id="search"
          className="field"
          name="q"
          placeholder="Search articles…"
          defaultValue={q}
        />
        <label className="sr-only" htmlFor="category">
          Category
        </label>
        <select
          id="category"
          className="select"
          name="category"
          defaultValue={query.category || ""}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <label className="sr-only" htmlFor="tag">
          Tag
        </label>
        <select
          id="tag"
          className="select"
          name="tag"
          defaultValue={query.tag || ""}
        >
          <option value="">All tags</option>
          {tags.map((t) => (
            <option key={t.id} value={t.slug}>
              {t.name}
            </option>
          ))}
        </select>
        <label className="sr-only" htmlFor="sort">
          Sort
        </label>
        <select
          id="sort"
          className="select"
          name="sort"
          defaultValue={query.sort || "latest"}
        >
          <option value="latest">Latest first</option>
          <option value="oldest">Oldest first</option>
        </select>
        <button className="button" type="submit">
          Apply filters
        </button>
      </form>
      <p className="muted" style={{ fontSize: 13, marginBottom: 25 }}>
        {count} {count === 1 ? "article" : "articles"}
      </p>
      {posts.length ? (
        <div className="post-grid">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h2>No articles found</h2>
          <p>Try another search or clear your filters.</p>
          <Link className="text-link" href="/blog">
            Clear filters →
          </Link>
        </div>
      )}
      {pages > 1 && (
        <nav className="pagination" aria-label="Pagination">
          {Array.from({ length: pages }, (_, i) => (
            <Link
              key={i}
              className={page === i + 1 ? "active" : ""}
              href={href(i + 1)}
            >
              {i + 1}
            </Link>
          ))}
        </nav>
      )}
    </main>
  );
}
