const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;

export const site = {
  name: "The Margin",
  description:
    "Ideas worth sitting with. Essays on design, technology, and everyday life.",
  url: configuredUrl || (vercelHost ? `https://${vercelHost}` : "http://localhost:3000"),
  author: process.env.NEXT_PUBLIC_AUTHOR_NAME || "Alex Morgan",
  bio:
    process.env.NEXT_PUBLIC_AUTHOR_BIO ||
    "Notes on design, technology, and the spaces in between.",
  email: process.env.NEXT_PUBLIC_AUTHOR_EMAIL || "hello@example.com",
  avatar: process.env.NEXT_PUBLIC_AUTHOR_IMAGE_URL || "/portrait.svg",
  github: process.env.NEXT_PUBLIC_GITHUB_URL || "",
  linkedin: process.env.NEXT_PUBLIC_LINKEDIN_URL || "",
};

export function readingTime(html: string) {
  const words = html
    .replace(/<[^>]*>/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

export function formatDate(date: Date | string | null) {
  if (!date) return "Unpublished";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}
