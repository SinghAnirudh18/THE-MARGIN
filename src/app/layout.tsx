import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — ${site.description}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  openGraph: {
    title: site.name,
    description: site.description,
    type: "website",
    url: site.url,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <SiteHeader />
        {children}
        <footer className="site-footer">
          <div className="container footer-inner">
            <div>
              <span className="brand">
                The Margin<span className="brand-dot">.</span>
              </span>
              <p>Ideas worth sitting with.</p>
            </div>
            <div className="footer-links">
              <Link href="/blog">Articles</Link>
              <Link href="/about">About</Link>
              <a href="/rss.xml">RSS</a>
              <a href={`mailto:${site.email}`}>Contact</a>
            </div>
            <small>
              © {new Date().getFullYear()} {site.author}. Made with curiosity.
            </small>
          </div>
        </footer>
      </body>
    </html>
  );
}
