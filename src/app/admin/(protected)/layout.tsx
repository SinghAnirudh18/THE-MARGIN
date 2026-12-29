import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  MessageSquare,
  Tags,
  Plus,
} from "lucide-react";
import { isAdmin } from "@/lib/auth";
import { LogoutButton } from "@/components/admin/logout-button";

export const metadata: Metadata = { robots: { index: false } };
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await isAdmin())) redirect("/admin/login");
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <h2>Editorial studio</h2>
        <Link href="/admin">
          <LayoutDashboard size={16} /> Overview
        </Link>
        <Link href="/admin/posts">
          <FileText size={16} /> Articles
        </Link>
        <Link href="/admin/posts/new">
          <Plus size={16} /> New article
        </Link>
        <Link href="/admin/comments">
          <MessageSquare size={16} /> Comments
        </Link>
        <Link href="/admin/taxonomy">
          <Tags size={16} /> Topics & tags
        </Link>
        <div
          style={{
            borderTop: "1px solid var(--line)",
            marginTop: 25,
            paddingTop: 15,
          }}
        >
          <LogoutButton />
        </div>
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}
