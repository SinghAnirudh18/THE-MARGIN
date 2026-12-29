"use client";
import { useRouter } from "next/navigation";
export function DeletePostButton({ id }: { id: string }) {
  const router = useRouter();
  return (
    <button
      className="mini-button"
      onClick={async () => {
        if (!confirm("Delete this article and its comments?")) return;
        const response = await fetch(`/api/admin/posts/${id}`, {
          method: "DELETE",
        });
        if (response.ok) router.refresh();
        else alert("Could not delete article");
      }}
    >
      Delete
    </button>
  );
}
