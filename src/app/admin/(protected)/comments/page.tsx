import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/site";
import { ModerationActions } from "@/components/admin/moderation";
export const dynamic = "force-dynamic";
export default async function CommentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const filter =
    status === "PENDING" || status === "APPROVED" || status === "HIDDEN"
      ? status
      : undefined;
  const comments = await prisma.comment.findMany({
    where: filter ? { status: filter } : undefined,
    include: { post: { select: { title: true, slug: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return (
    <>
      <div className="admin-title">
        <div>
          <span className="eyebrow">Community</span>
          <h1>Comments</h1>
        </div>
      </div>
      <div className="category-list">
        <Link
          className={`pill ${!filter ? "active" : ""}`}
          href="/admin/comments"
        >
          All
        </Link>
        {["PENDING", "APPROVED", "HIDDEN"].map((s) => (
          <Link
            key={s}
            className={`pill ${filter === s ? "active" : ""}`}
            href={`/admin/comments?status=${s}`}
          >
            {s[0] + s.slice(1).toLowerCase()}
          </Link>
        ))}
      </div>
      <div className="panel">
        <table className="data-table">
          <thead>
            <tr>
              <th>Comment</th>
              <th>Article</th>
              <th>Status</th>
              <th>When</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {comments.map((comment) => (
              <tr key={comment.id}>
                <td style={{ maxWidth: 370 }}>
                  <strong>{comment.name}</strong>
                  {comment.isAuthor && (
                    <span className="status" style={{ marginLeft: 8 }}>
                      Author
                    </span>
                  )}
                  <p style={{ whiteSpace: "pre-wrap", margin: "5px 0" }}>
                    {comment.content}
                  </p>
                </td>
                <td>
                  <Link href={`/blog/${comment.post.slug}`}>
                    {comment.post.title}
                  </Link>
                </td>
                <td>
                  <span className="status">{comment.status.toLowerCase()}</span>
                </td>
                <td>{formatDate(comment.createdAt)}</td>
                <td>
                  <ModerationActions id={comment.id} status={comment.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!comments.length && <p className="muted">No comments in this view.</p>}
      </div>
    </>
  );
}
