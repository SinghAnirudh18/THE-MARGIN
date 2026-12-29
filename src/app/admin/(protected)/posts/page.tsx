import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/site";
import { DeletePostButton } from "@/components/admin/post-actions";

export const dynamic = "force-dynamic";
export default async function AdminPosts() {
  const posts = await prisma.post.findMany({
    include: {
      category: true,
      _count: { select: { comments: true, views: true } },
    },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <>
      <div className="admin-title">
        <div>
          <span className="eyebrow">Content</span>
          <h1>Articles</h1>
        </div>
        <Link className="button" href="/admin/posts/new">
          + New article
        </Link>
      </div>
      <div className="panel">
        <table className="data-table">
          <thead>
            <tr>
              <th>Article</th>
              <th>Status</th>
              <th>Category</th>
              <th>Views</th>
              <th>Comments</th>
              <th>Updated</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id}>
                <td>
                  <strong>{post.title}</strong>
                  {post.featured && (
                    <span className="status" style={{ marginLeft: 8 }}>
                      Featured
                    </span>
                  )}
                </td>
                <td>
                  <span className="status">{post.status.toLowerCase()}</span>
                </td>
                <td>{post.category?.name || "—"}</td>
                <td>{post._count.views}</td>
                <td>{post._count.comments}</td>
                <td>{formatDate(post.updatedAt)}</td>
                <td>
                  <div className="inline-actions">
                    <Link
                      className="mini-button"
                      href={`/admin/posts/${post.id}`}
                    >
                      Edit
                    </Link>
                    <Link
                      className="mini-button"
                      href={`/blog/${post.slug}${post.status === "DRAFT" ? "?preview=1" : ""}`}
                      target="_blank"
                    >
                      View
                    </Link>
                    <DeletePostButton id={post.id} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!posts.length && <p className="muted">No articles yet.</p>}
      </div>
    </>
  );
}
