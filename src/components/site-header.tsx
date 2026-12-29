"use client";
import Link from "next/link";
import { Menu, Moon, Search, X } from "lucide-react";
import { useState } from "react";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  function toggleTheme() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  }
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand" onClick={() => setOpen(false)}>
          The Margin<span className="brand-dot">.</span>
        </Link>
        <nav
          className={`nav-links ${open ? "open" : ""}`}
          aria-label="Main navigation"
        >
          <Link href="/" onClick={() => setOpen(false)}>
            Home
          </Link>
          <Link href="/blog" onClick={() => setOpen(false)}>
            Articles
          </Link>
          <Link href="/about" onClick={() => setOpen(false)}>
            About
          </Link>
          <a href="/rss.xml" onClick={() => setOpen(false)}>
            RSS
          </a>
        </nav>
        <div className="header-actions">
          <Link
            className="icon-button"
            href="/blog"
            aria-label="Search articles"
          >
            <Search size={17} />
          </Link>
          <button
            className="icon-button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
          >
            <Moon size={17} />
          </button>
          <button
            className="icon-button menu-button"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </div>
      <script
        dangerouslySetInnerHTML={{
          __html:
            "try{if(localStorage.getItem('theme')==='dark'||(!localStorage.getItem('theme')&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}",
        }}
      />
    </header>
  );
}
