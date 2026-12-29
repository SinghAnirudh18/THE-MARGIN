import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/site";

export const dynamic = "force-dynamic";
export default async function Dashboard() {
  const [published, drafts, comments, views, recent, activity] =
    await Promise.all([
      prisma.post.count({ where: { status: "PUBLISHED" } }),
      prisma.post.count({ where: { status: "DRAFT" } }),
      prisma.comment.count(),
      prisma.pageView.count(),
      prisma.post.findMany({ orderBy: { updatedAt: "desc" }, take: 5 }),
      prisma.activity.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
    ]);
  return (
    <>
      <div className="admin-title">
        <div>
          <span className="eyebrow">Editorial studio</span>
          <h1>Overview</h1>
        </div>
        <Link className="button" href="/admin/posts/new">
          + New article
        </Link>
      </div>
      <div className="stat-grid">
        <div className="stat">
          <strong>{published}</strong>
          <span>Published articles</span>
        </div>
        <div className="stat">
          <strong>{drafts}</strong>
          <span>Drafts</span>
        </div>
        <div className="stat">
          <strong>{comments}</strong>
          <span>Total comments</span>
        </div>
        <div className="stat">
          <strong>{views}</strong>
          <span>Article views</span>
        </div>
      </div>
      <div className="panel">
        <h2>Recent articles</h2>
        <table className="data-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Status</th>
              <th>Updated</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {recent.map((post) => (
              <tr key={post.id}>
                <td>
                  <strong>{post.title}</strong>
                </td>
                <td>
                  <span className="status">{post.status.toLowerCase()}</span>
                </td>
                <td>{formatDate(post.updatedAt)}</td>
                <td>
                  <Link className="text-link" href={`/admin/posts/${post.id}`}>
                    Edit →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!recent.length && (
          <p className="muted">
            No articles yet. Start writing your first one.
          </p>
        )}
      </div>
      <div className="panel">
        <h2>Recent activity</h2>
        {activity.length ? (
          activity.map((item) => (
            <p
              key={item.id}
              style={{
                borderBottom: "1px solid var(--line)",
                padding: "7px 0",
                fontSize: 13,
              }}
            >
              {item.message}
              <span className="muted" style={{ float: "right" }}>
                {formatDate(item.createdAt)}
              </span>
            </p>
          ))
        ) : (
          <p className="muted">No activity yet.</p>
        )}
      </div>
    </>
  );
}
