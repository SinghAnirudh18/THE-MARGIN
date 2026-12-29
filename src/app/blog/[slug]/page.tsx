import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { headings, highlightCodeBlocks } from "@/lib/content";
import { site, formatDate, readingTime } from "@/lib/site";
import { Cover, PostCard } from "@/components/post-card";
import {
  ArticleProgress,
  Comments,
  ShareButtons,
} from "@/components/article-extras";

export const dynamic = "force-dynamic";
type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
};
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await prisma.post.findUnique({
    where: { slug: (await params).slug },
  });
  if (!post || post.status !== "PUBLISHED")
    return { title: "Article not found", robots: { index: false } };
  const title = post.seoTitle || post.title;
  const description = post.seoDescription || post.excerpt;
  const image = post.coverImage?.startsWith("/covers/")
    ? `${site.url}${post.coverImage}`
    : post.coverImage?.startsWith("https://")
      ? post.coverImage
      : undefined;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      publishedTime: post.publishedAt?.toISOString(),
      images: image ? [image] : undefined,
    },
    alternates: { canonical: `/blog/${post.slug}` },
  };
}
export default async function Article({ params, searchParams }: Props) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const post = await prisma.post.findUnique({
    where: { slug },
    include: {
      category: true,
      tags: true,
      comments: {
        where: { status: "APPROVED" },
        orderBy: { createdAt: "asc" },
      },
    },
  });
  if (
    !post ||
    (post.status !== "PUBLISHED" && !(preview === "1" && (await isAdmin())))
  )
    notFound();
  const { html, items } = headings(highlightCodeBlocks(post.content));
  type CommentTree = (typeof post.comments)[number] & {
    replies: CommentTree[];
  };
  const byId = new Map<string, CommentTree>(
    post.comments.map((c) => [c.id, { ...c, replies: [] }]),
  );
  const roots: CommentTree[] = [];
  for (const comment of byId.values()) {
    const parent = comment.parentId && byId.get(comment.parentId);
    if (parent) parent.replies.push(comment);
    else roots.push(comment);
  }
  const related = await prisma.post.findMany({
    where: {
      status: "PUBLISHED",
      id: { not: post.id },
      ...(post.categoryId ? { categoryId: post.categoryId } : {}),
    },
    include: { category: true },
    orderBy: { publishedAt: "desc" },
    take: 3,
  });
  return (
    <main>
      <ArticleProgress postId={post.id} />
      <header className="article-header container">
        {post.status === "DRAFT" && (
          <p className="notice">
            Draft preview — visible only to the administrator
          </p>
        )}
        <span className="eyebrow">{post.category?.name || "Essay"}</span>
        <h1>{post.title}</h1>
        <div className="meta">
          <span>By {site.author}</span>
          <span>{formatDate(post.publishedAt || post.createdAt)}</span>
          <span>{readingTime(post.content)} min read</span>
        </div>
      </header>
      <div className="article-cover">
        <Cover src={post.coverImage} title={post.title} />
      </div>
      <div className="article-layout">
        <aside className="toc">
          <span className="eyebrow">In this article</span>
          {items.length ? (
            items.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                style={{ paddingLeft: (item.level - 2) * 10 }}
              >
                {item.text}
              </a>
            ))
          ) : (
            <span className="muted">A short read</span>
          )}
        </aside>
        <div>
          <article
            className="prose"
            dangerouslySetInnerHTML={{ __html: html }}
          />
          <div className="category-list" style={{ marginTop: 35 }}>
            {post.tags.map((tag) => (
              <Link
                key={tag.id}
                className="pill"
                href={`/blog?tag=${tag.slug}`}
              >
                #{tag.name}
              </Link>
            ))}
          </div>
          <div className="article-end">
            <span className="muted" style={{ fontSize: 13 }}>
              Enjoyed this piece? Share it with someone.
            </span>
            <ShareButtons title={post.title} />
          </div>
          {post.status === "PUBLISHED" && (
            <Comments postId={post.id} initial={roots} />
          )}
        </div>
      </div>
      {related.length > 0 && (
        <section className="container" style={{ marginTop: 100 }}>
          <div className="section-heading">
            <div>
              <span className="eyebrow">Keep reading</span>
              <h2 className="section-title">Related stories</h2>
            </div>
          </div>
          <div className="post-grid">
            {related.map((item) => (
              <PostCard key={item.id} post={item} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
