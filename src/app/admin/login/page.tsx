import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false },
};
export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main className="login-wrap">
      <span className="eyebrow">The Margin / Studio</span>
      <h1>Welcome back.</h1>
      <p className="muted" style={{ fontSize: 14 }}>
        Sign in to write and manage your journal.
      </p>
      <LoginForm />
    </main>
  );
}
