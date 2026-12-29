"use client";
import { useEffect, useState } from "react";
import type { Comment } from "@prisma/client";
import { formatDate } from "@/lib/site";

export function ArticleProgress({ postId }: { postId: string }) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      setProgress(max ? Math.min(100, Math.round((scrollY / max) * 100)) : 0);
    };
    update();
    addEventListener("scroll", update, { passive: true });
    fetch(`/api/posts/${postId}/view`, { method: "POST" }).catch(() => {});
    return () => removeEventListener("scroll", update);
  }, [postId]);
  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        height: 3,
        width: `${progress}%`,
        background: "var(--accent)",
        zIndex: 50,
        transition: "width .1s",
      }}
    />
  );
}

type CommentTree = Comment & { replies: CommentTree[] };
function Thread({
  comment,
  onReply,
}: {
  comment: CommentTree;
  onReply: (id: string, name: string) => void;
}) {
  return (
    <div className="comment">
      <div className="comment-head">
        <span className="avatar">{comment.name.slice(0, 1).toUpperCase()}</span>
        <div>
          <strong style={{ fontSize: 13 }}>{comment.name}</strong>
          {comment.isAuthor && (
            <span className="status" style={{ marginLeft: 8 }}>
              Author
            </span>
          )}
          <div className="muted" style={{ fontSize: 11 }}>
            {formatDate(comment.createdAt)}
          </div>
        </div>
      </div>
      <p className="comment-body">{comment.content}</p>
      <div className="comment-actions">
        <button
          className="mini-button"
          onClick={() => onReply(comment.id, comment.name)}
        >
          Reply
        </button>
      </div>
      {comment.replies.map((reply) => (
        <Thread key={reply.id} comment={reply} onReply={onReply} />
      ))}
    </div>
  );
}

export function Comments({
  postId,
  initial,
}: {
  postId: string;
  initial: CommentTree[];
}) {
  const [name, setName] = useState("");
  const [content, setContent] = useState("");
  const [website, setWebsite] = useState("");
  const [parent, setParent] = useState<{ id: string; name: string } | null>(
    null,
  );
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, content, website, parentId: parent?.id }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not post comment");
      setContent("");
      setParent(null);
      setMessage(
        data.pending
          ? "Thanks! Your comment is awaiting approval."
          : "Your reply has been posted. Refresh to see it.",
      );
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not post comment",
      );
    } finally {
      setBusy(false);
    }
  }
  const countThread = (thread: CommentTree): number =>
    1 + thread.replies.reduce((total, reply) => total + countThread(reply), 0);
  const count = initial.reduce(
    (total, comment) => total + countThread(comment),
    0,
  );
  return (
    <section className="comments" id="comments">
      <span className="eyebrow">The conversation</span>
      <h2 className="section-title">
        {count} {count === 1 ? "comment" : "comments"}
      </h2>
      {initial.map((comment) => (
        <Thread
          key={comment.id}
          comment={comment}
          onReply={(id, n) => {
            setParent({ id, name: n });
            document
              .getElementById("comment-form")
              ?.scrollIntoView({ behavior: "smooth" });
          }}
        />
      ))}
      <form id="comment-form" className="comment-form" onSubmit={submit}>
        <h3
          style={{
            fontFamily: "var(--serif)",
            fontSize: 24,
            fontWeight: 400,
            margin: "0 0 18px",
          }}
        >
          {parent ? `Reply to ${parent.name}` : "Leave a comment"}
        </h3>
        {parent && (
          <button
            type="button"
            className="mini-button"
            onClick={() => setParent(null)}
            style={{ marginBottom: 15 }}
          >
            Cancel reply
          </button>
        )}
        <label htmlFor="comment-name">Name</label>
        <input
          id="comment-name"
          className="field"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={60}
          minLength={2}
        />
        <label htmlFor="comment-text">Comment</label>
        <textarea
          id="comment-text"
          className="textarea"
          rows={5}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
          maxLength={2000}
          minLength={3}
        />
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="comment-website">Website</label>
          <input
            id="comment-website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>
        <button className="button" disabled={busy}>
          {busy ? "Posting…" : "Post comment"}
        </button>
        <p className="form-help">Comments are reviewed before they appear.</p>
        {message && (
          <p className="notice" role="status">
            {message}
          </p>
        )}
      </form>
    </section>
  );
}

export function ShareButtons({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  function share(platform: "x" | "linkedin") {
    const url = encodeURIComponent(location.href);
    const text = encodeURIComponent(title);
    open(
      platform === "x"
        ? `https://twitter.com/intent/tweet?url=${url}&text=${text}`
        : `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      "_blank",
      "noopener,noreferrer",
    );
  }
  async function copy() {
    await navigator.clipboard.writeText(location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }
  return (
    <div className="share-links">
      <button className="mini-button" onClick={() => share("x")}>
        Share on X
      </button>
      <button className="mini-button" onClick={() => share("linkedin")}>
        LinkedIn
      </button>
      <button className="mini-button" onClick={copy}>
        {copied ? "Copied!" : "Copy link"}
      </button>
    </div>
  );
}
