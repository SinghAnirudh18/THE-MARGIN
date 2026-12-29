import Link from "next/link";
import Image from "next/image";
import type { Category, Post } from "@prisma/client";
import { formatDate, readingTime } from "@/lib/site";
import { Reveal } from "@/components/reveal";

type CardPost = Post & { category: Category | null };
export function Cover({ src, title }: { src: string | null; title: string }) {
  return (
    <div className="cover">
      {src ? (
        <Image
          src={src}
          alt={title}
          fill
          sizes="(max-width: 650px) 100vw, (max-width: 900px) 50vw, 33vw"
          unoptimized={src.startsWith("data:")}
        />
      ) : (
        <div className="cover-fallback" aria-hidden="true">
          <span>TM.</span>
        </div>
      )}
    </div>
  );
}
export function PostCard({ post }: { post: CardPost }) {
  return (
    <Reveal>
      <article className="post-card">
        <Link href={`/blog/${post.slug}`} aria-label={`Read ${post.title}`}>
          <Cover src={post.coverImage} title={post.title} />
        </Link>
        <div className="meta" style={{ marginTop: 18 }}>
          <span>{post.category?.name || "Essay"}</span>
          <span>{formatDate(post.publishedAt)}</span>
          <span>{readingTime(post.content)} min read</span>
        </div>
        <h3>
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
        </h3>
        <p>{post.excerpt}</p>
        <Link className="text-link" href={`/blog/${post.slug}`}>
          Read story →
        </Link>
      </article>
    </Reveal>
  );
}
