"use client";
import { useRouter } from "next/navigation";
export function ModerationActions({
  id,
  status,
}: {
  id: string;
  status: string;
}) {
  const router = useRouter();
  async function update(next: string) {
    const response = await fetch(`/api/admin/comments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    if (response.ok) router.refresh();
    else alert("Could not update comment");
  }
  async function remove() {
    if (!confirm("Delete this comment and its replies?")) return;
    const response = await fetch(`/api/admin/comments/${id}`, {
      method: "DELETE",
    });
    if (response.ok) router.refresh();
    else alert("Could not delete comment");
  }
  return (
    <div className="inline-actions">
      {status !== "APPROVED" && (
        <button className="mini-button" onClick={() => update("APPROVED")}>
          Approve
        </button>
      )}
      {status !== "HIDDEN" && (
        <button className="mini-button" onClick={() => update("HIDDEN")}>
          Hide
        </button>
      )}
      <button className="mini-button" onClick={remove}>
        Delete
      </button>
    </div>
  );
}
