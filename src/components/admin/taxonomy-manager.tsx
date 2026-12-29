"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Category, Tag } from "@prisma/client";
export function TaxonomyManager({
  categories,
  tags,
}: {
  categories: Category[];
  tags: Tag[];
}) {
  const router = useRouter();
  const [categoryName, setCategoryName] = useState("");
  const [tagName, setTagName] = useState("");
  const [message, setMessage] = useState("");
  async function add(type: "category" | "tag", name: string) {
    const response = await fetch("/api/admin/taxonomy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, name }),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.error || "Could not add item");
      return;
    }
    setMessage("");
    if (type === "category") setCategoryName("");
    else setTagName("");
    router.refresh();
  }
  async function remove(type: "category" | "tag", id: string) {
    if (!confirm(`Delete this ${type}?`)) return;
    const response = await fetch("/api/admin/taxonomy", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, id }),
    });
    if (response.ok) router.refresh();
    else setMessage("Could not delete item");
  }
  return (
    <>
      <div className="admin-title">
        <div>
          <span className="eyebrow">Organization</span>
          <h1>Topics & tags</h1>
        </div>
      </div>
      {message && (
        <p className="notice" role="alert">
          {message}
        </p>
      )}
      <div className="editor-grid">
        <div className="panel">
          <h2>Categories</h2>
          <form
            className="inline-actions"
            onSubmit={(e) => {
              e.preventDefault();
              add("category", categoryName);
            }}
          >
            <input
              className="field"
              aria-label="New category name"
              placeholder="New category"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              minLength={2}
              maxLength={50}
              required
            />
            <button className="button">Add</button>
          </form>
          <table className="data-table" style={{ marginTop: 20 }}>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td className="muted">/{c.slug}</td>
                  <td>
                    <button
                      className="mini-button"
                      onClick={() => remove("category", c.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="panel">
          <h2>Tags</h2>
          <form
            className="inline-actions"
            onSubmit={(e) => {
              e.preventDefault();
              add("tag", tagName);
            }}
          >
            <input
              className="field"
              aria-label="New tag name"
              placeholder="New tag"
              value={tagName}
              onChange={(e) => setTagName(e.target.value)}
              minLength={2}
              maxLength={50}
              required
            />
            <button className="button">Add</button>
          </form>
          <table className="data-table" style={{ marginTop: 20 }}>
            <tbody>
              {tags.map((t) => (
                <tr key={t.id}>
                  <td>{t.name}</td>
                  <td className="muted">/{t.slug}</td>
                  <td>
                    <button
                      className="mini-button"
                      onClick={() => remove("tag", t.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
