"use client";
import { useEffect, useEffectEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import NextImage from "next/image";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Image from "@tiptap/extension-image";
import LinkExtension from "@tiptap/extension-link";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import { createLowlight, common } from "lowlight";
import type { Category, Post, Tag } from "@prisma/client";
import { slugify } from "@/lib/site";

type Initial = Post & { tags: Tag[] };
const lowlight = createLowlight(common);
export function PostEditor({
  initial,
  categories,
  tags,
}: {
  initial?: Initial;
  categories: Category[];
  tags: Tag[];
}) {
  const router = useRouter();
  const [postId, setPostId] = useState(initial?.id || "");
  const [title, setTitle] = useState(initial?.title || "");
  const [slug, setSlug] = useState(initial?.slug || "");
  const [excerpt, setExcerpt] = useState(initial?.excerpt || "");
  const [content, setContent] = useState(initial?.content || "");
  const [coverImage, setCoverImage] = useState(initial?.coverImage || "");
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED">(
    initial?.status || "DRAFT",
  );
  const [featured, setFeatured] = useState(initial?.featured || false);
  const [categoryId, setCategoryId] = useState(initial?.categoryId || "");
  const [tagIds, setTagIds] = useState<string[]>(
    initial?.tags.map((t) => t.id) || [],
  );
  const [seoTitle, setSeoTitle] = useState(initial?.seoTitle || "");
  const [seoDescription, setSeoDescription] = useState(
    initial?.seoDescription || "",
  );
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState("");
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ link: false, underline: false, codeBlock: false }),
      Underline,
      Image,
      LinkExtension.configure({ openOnClick: false }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder: "Write something worth sharing…" }),
      CodeBlockLowlight.configure({ lowlight }),
    ],
    content: initial?.content || "<p></p>",
    onUpdate: ({ editor }) => {
      setContent(editor.getHTML());
      setDirty(true);
    },
  });
  async function save(nextStatus: "DRAFT" | "PUBLISHED", automatic = false) {
    if (busy || title.trim().length < 3) {
      if (!automatic) setMessage("Enter a title with at least 3 characters.");
      return;
    }
    setBusy(true);
    setMessage(automatic ? "Saving draft…" : "Saving…");
    const body = {
      title,
      slug: slug || slugify(title),
      excerpt,
      content,
      coverImage: coverImage || null,
      status: nextStatus,
      featured,
      categoryId: categoryId || null,
      tagIds,
      seoTitle: seoTitle || null,
      seoDescription: seoDescription || null,
    };
    try {
      const response = await fetch(
        postId ? `/api/admin/posts/${postId}` : "/api/admin/posts",
        {
          method: postId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save article");
      setStatus(nextStatus);
      setSlug(data.post.slug);
      setDirty(false);
      setMessage(
        automatic
          ? "Draft saved automatically."
          : nextStatus === "PUBLISHED"
            ? "Article published."
            : "Draft saved.",
      );
      if (!postId) {
        setPostId(data.post.id);
        router.replace(`/admin/posts/${data.post.id}`);
      } else {
        router.refresh();
      }
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not save article");
    } finally {
      setBusy(false);
    }
  }
  const saveDraft = useEffectEvent(() => {
    void save("DRAFT", true);
  });
  useEffect(() => {
    if (!dirty || status !== "DRAFT" || title.trim().length < 3) return;
    const timer = setTimeout(() => {
      saveDraft();
    }, 3500);
    return () => clearTimeout(timer);
  }, [
    dirty,
    title,
    slug,
    excerpt,
    content,
    coverImage,
    featured,
    categoryId,
    tagIds,
    seoTitle,
    seoDescription,
    status,
  ]);
  function editTitle(value: string) {
    setTitle(value);
    if (!initial && !postId) setSlug(slugify(value));
    setDirty(true);
  }
  async function coverFile(file?: File) {
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 2_500_000
    ) {
      setMessage("Choose a JPG, PNG, or WebP image under 2.5 MB.");
      return;
    }
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 1600 / bitmap.width);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      canvas
        .getContext("2d")
        ?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      const optimized = canvas.toDataURL("image/webp", 0.82);
      if (optimized.length > 3_500_000)
        throw new Error(
          "The optimized image is too large. Choose a smaller file.",
        );
      setCoverImage(optimized);
      setDirty(true);
      setMessage("Cover image ready.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not process image",
      );
    }
  }
  function addLink() {
    const href = prompt("Link URL");
    if (href && /^https?:\/\//i.test(href))
      editor?.chain().focus().extendMarkRange("link").setLink({ href }).run();
  }
  function addImage() {
    const src = prompt("Image URL (https://)");
    if (src && /^https:\/\//i.test(src))
      editor?.chain().focus().setImage({ src }).run();
  }
  const tool = (label: string, fn: () => void, active = false) => (
    <button
      type="button"
      title={label}
      aria-label={label}
      className={active ? "active" : ""}
      onClick={fn}
    >
      {label}
    </button>
  );
  return (
    <>
      <div className="admin-title">
        <div>
          <span className="eyebrow">
            {postId ? "Edit article" : "New article"}
          </span>
          <h1>{postId ? "Shape the story" : "Start a story"}</h1>
        </div>
        <div className="inline-actions">
          <Link href="/admin/posts" className="button secondary">
            Back to articles
          </Link>
          {postId && (
            <Link
              href={`/blog/${slug}${status === "DRAFT" ? "?preview=1" : ""}`}
              target="_blank"
              className="button secondary"
            >
              Preview ↗
            </Link>
          )}
          <button
            className="button secondary"
            disabled={busy}
            onClick={() => save(status)}
          >
            {status === "PUBLISHED" ? "Save changes" : "Save draft"}
          </button>
          <button
            className="button"
            disabled={busy}
            onClick={() => save(status === "PUBLISHED" ? "DRAFT" : "PUBLISHED")}
          >
            {status === "PUBLISHED" ? "Unpublish" : "Publish"}
          </button>
        </div>
      </div>
      {message && (
        <p className="notice" role="status">
          {message}
        </p>
      )}
      <div className="editor-grid">
        <div className="panel">
          <div className="form-row">
            <label className="form-label" htmlFor="post-title">
              Title
            </label>
            <input
              id="post-title"
              className="field"
              style={{ fontFamily: "var(--serif)", fontSize: 25 }}
              value={title}
              onChange={(e) => editTitle(e.target.value)}
              placeholder="The title of your next idea"
              maxLength={180}
            />
          </div>
          <div className="form-row">
            <label className="form-label" htmlFor="post-excerpt">
              Excerpt
            </label>
            <textarea
              id="post-excerpt"
              className="textarea"
              rows={3}
              value={excerpt}
              onChange={(e) => {
                setExcerpt(e.target.value);
                setDirty(true);
              }}
              placeholder="A short introduction for cards and search results"
              maxLength={500}
            />
          </div>
          <label className="form-label">Story</label>
          <div className="editor-toolbar">
            {tool(
              "Bold",
              () => editor?.chain().focus().toggleBold().run(),
              !!editor?.isActive("bold"),
            )}
            {tool(
              "Italic",
              () => editor?.chain().focus().toggleItalic().run(),
              !!editor?.isActive("italic"),
            )}
            {tool(
              "Underline",
              () => editor?.chain().focus().toggleUnderline().run(),
              !!editor?.isActive("underline"),
            )}
            {tool(
              "H2",
              () => editor?.chain().focus().toggleHeading({ level: 2 }).run(),
              !!editor?.isActive("heading", { level: 2 }),
            )}
            {tool(
              "H3",
              () => editor?.chain().focus().toggleHeading({ level: 3 }).run(),
              !!editor?.isActive("heading", { level: 3 }),
            )}
            {tool("List", () =>
              editor?.chain().focus().toggleBulletList().run(),
            )}
            {tool("1. List", () =>
              editor?.chain().focus().toggleOrderedList().run(),
            )}
            {tool("Quote", () =>
              editor?.chain().focus().toggleBlockquote().run(),
            )}
            {tool("Code", () =>
              editor?.chain().focus().toggleCodeBlock().run(),
            )}
            {tool("Rule", () =>
              editor?.chain().focus().setHorizontalRule().run(),
            )}
            {tool("Link", addLink)}
            {tool("Image", addImage)}
            {tool("Table", () =>
              editor
                ?.chain()
                .focus()
                .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
                .run(),
            )}
            {tool("+ Row", () => editor?.chain().focus().addRowAfter().run())}
            {tool("+ Col", () =>
              editor?.chain().focus().addColumnAfter().run(),
            )}
            {tool("Undo", () => editor?.chain().focus().undo().run())}
            {tool("Redo", () => editor?.chain().focus().redo().run())}
          </div>
          <EditorContent editor={editor} />
          <p className="form-help">
            Drafts save automatically while you write.
          </p>
        </div>
        <div>
          <div className="panel">
            <h2>Publish settings</h2>
            <div className="form-row">
              <label className="form-label" htmlFor="post-slug">
                URL slug
              </label>
              <input
                id="post-slug"
                className="field"
                value={slug}
                onChange={(e) => {
                  setSlug(slugify(e.target.value));
                  setDirty(true);
                }}
              />
              <p className="form-help">/blog/{slug || "your-title"}</p>
            </div>
            <div className="form-row">
              <label className="form-label" htmlFor="post-category">
                Category
              </label>
              <select
                id="post-category"
                className="select"
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  setDirty(true);
                }}
              >
                <option value="">Uncategorized</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <label className="form-label" htmlFor="post-tags">
                Tags
              </label>
              <select
                id="post-tags"
                className="select"
                multiple
                size={Math.min(5, Math.max(2, tags.length))}
                value={tagIds}
                onChange={(e) => {
                  setTagIds(
                    Array.from(e.target.selectedOptions).map((o) => o.value),
                  );
                  setDirty(true);
                }}
              >
                {tags.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
              <p className="form-help">Hold Ctrl to choose multiple tags.</p>
            </div>
            <label
              style={{
                display: "flex",
                gap: 8,
                alignItems: "center",
                fontSize: 13,
              }}
            >
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => {
                  setFeatured(e.target.checked);
                  setDirty(true);
                }}
              />{" "}
              Feature this article
            </label>
            <p style={{ fontSize: 13, marginTop: 15 }}>
              Status: <span className="status">{status.toLowerCase()}</span>
            </p>
          </div>
          <div className="panel">
            <h2>Cover image</h2>
            {coverImage && (
              <NextImage
                src={coverImage}
                alt="Cover preview"
                width={300}
                height={180}
                unoptimized={coverImage.startsWith("data:")}
                style={{
                  width: "100%",
                  maxHeight: 180,
                  objectFit: "cover",
                  marginBottom: 12,
                }}
              />
            )}
            <input
              className="field"
              type="file"
              accept="image/*"
              onChange={(e) => coverFile(e.target.files?.[0])}
            />
            {coverImage && (
              <button
                className="mini-button"
                style={{ marginTop: 10 }}
                onClick={() => {
                  setCoverImage("");
                  setDirty(true);
                }}
              >
                Remove image
              </button>
            )}
            <p className="form-help">JPG, PNG, or WebP up to 2.5 MB.</p>
          </div>
          <div className="panel">
            <h2>Search preview</h2>
            <div className="form-row">
              <label className="form-label" htmlFor="seo-title">
                SEO title
              </label>
              <input
                id="seo-title"
                className="field"
                maxLength={180}
                value={seoTitle}
                onChange={(e) => {
                  setSeoTitle(e.target.value);
                  setDirty(true);
                }}
              />
            </div>
            <div className="form-row">
              <label className="form-label" htmlFor="seo-description">
                SEO description
              </label>
              <textarea
                id="seo-description"
                className="textarea"
                rows={3}
                maxLength={300}
                value={seoDescription}
                onChange={(e) => {
                  setSeoDescription(e.target.value);
                  setDirty(true);
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
