import Link from "next/link";
import { prisma } from "@/lib/db";
import { site, formatDate, readingTime } from "@/lib/site";
import { Cover, PostCard } from "@/components/post-card";

export const dynamic = "force-dynamic";
export default async function Home() {
  const [posts, categories] = await Promise.all([
    prisma.post.findMany({
      where: { status: "PUBLISHED" },
      include: { category: true },
      orderBy: { publishedAt: "desc" },
      take: 7,
    }),
    prisma.category.findMany({
      where: { posts: { some: { status: "PUBLISHED" } } },
      orderBy: { name: "asc" },
    }),
  ]);
  const featured = posts.find((post) => post.featured) || posts[0];
  return (
    <main>
      <section className="container hero">
        <div>
          <span className="eyebrow">
            An independent journal by {site.author}
          </span>
          <h1 className="display">
            A little room
            <br />
            for <em>big ideas.</em>
          </h1>
          <p className="hero-copy">
            {site.bio} A collection of thoughtful essays, practical notes, and
            things I keep coming back to.
          </p>
          <Link className="text-link" href="/blog">
            Explore the articles →
          </Link>
          <div className="category-list" style={{ marginTop: 28 }}>
            <a className="text-link" href={`mailto:${site.email}`}>
              Email ↗
            </a>
            {site.github && (
              <a
                className="text-link"
                href={site.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub ↗
              </a>
            )}
            {site.linkedin && (
              <a
                className="text-link"
                href={site.linkedin}
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn ↗
              </a>
            )}
          </div>
        </div>
        <div
          className="hero-art"
          role="img"
          aria-label="Abstract editorial artwork"
        >
          <div className="art-circle" />
        </div>
      </section>
      {featured && (
        <section className="container featured-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Editor&apos;s pick</span>
              <h2 className="section-title">Featured story</h2>
            </div>
            <Link href="/blog" className="text-link">
              View all articles →
            </Link>
          </div>
          <article className="featured-card">
            <Link
              href={`/blog/${featured.slug}`}
              aria-label={`Read ${featured.title}`}
            >
              <Cover src={featured.coverImage} title={featured.title} />
            </Link>
            <div className="featured-body">
              <span className="eyebrow">
                {featured.category?.name || "Essay"}
              </span>
              <h3>
                <Link href={`/blog/${featured.slug}`}>{featured.title}</Link>
              </h3>
              <p>{featured.excerpt}</p>
              <div className="meta">
                <span>{formatDate(featured.publishedAt)}</span>
                <span>{readingTime(featured.content)} min read</span>
              </div>
              <Link
                className="text-link"
                style={{ marginTop: 25 }}
                href={`/blog/${featured.slug}`}
              >
                Read the story →
              </Link>
            </div>
          </article>
        </section>
      )}
      <section className="container" style={{ paddingTop: 30 }}>
        <div className="section-heading">
          <div>
            <span className="eyebrow">Fresh from the journal</span>
            <h2 className="section-title">Latest articles</h2>
          </div>
          <Link href="/blog" className="text-link">
            All articles →
          </Link>
        </div>
        {posts.length ? (
          <div className="post-grid">
            {posts
              .filter((post) => post.id !== featured?.id)
              .slice(0, 6)
              .map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
          </div>
        ) : (
          <div className="empty-state">
            The journal is getting ready. Check back soon for the first article.
          </div>
        )}
      </section>
      <section className="categories-strip">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Find your thread</span>
              <h2 className="section-title">Explore by topic</h2>
            </div>
          </div>
          <div className="category-list">
            {categories.map((category) => (
              <Link
                className="pill"
                href={`/blog?category=${category.slug}`}
                key={category.id}
              >
                {category.name} ↗
              </Link>
            ))}
            {!categories.length && (
              <span className="muted">
                Topics will appear here as articles are published.
              </span>
            )}
          </div>
        </div>
      </section>
      <section className="newsletter container">
        <span className="eyebrow">Stay curious</span>
        <h2 className="section-title">
          Good ideas deserve a little more space.
        </h2>
        <p>Have a thought or a question? I’d love to hear from you.</p>
        <a
          className="button"
          href={`mailto:${site.email}`}
          style={{ marginTop: 15 }}
        >
          Get in touch →
        </a>
      </section>
    </main>
  );
}
