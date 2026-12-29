import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `Meet ${site.author}, the writer behind The Margin.`,
};
export default function About() {
  return (
    <main className="container about-grid">
      <div className="portrait">
        <Image
          src={site.avatar}
          alt={`Portrait of ${site.author}`}
          fill
          sizes="(max-width: 650px) 100vw, 50vw"
        />
      </div>
      <div className="about-copy">
        <span className="eyebrow">A note from the author</span>
        <h1 className="page-title">
          Hello, I’m
          <br />
          <em>{site.author}.</em>
        </h1>
        <p>{site.bio}</p>
        <p>
          The Margin is my small corner of the internet for paying attention. I
          write about the ideas that stay with me: design that feels human,
          technology that earns its place, and the ordinary moments that quietly
          shape a life.
        </p>
        <p>
          Every article begins with curiosity. I hope you find something here
          that makes you pause, wonder, or look a little closer.
        </p>
        <div className="about-links">
          <Link className="button" href="/blog">
            Read the journal →
          </Link>
          <a className="button secondary" href={`mailto:${site.email}`}>
            Say hello
          </a>
        </div>
        <div className="category-list" style={{ marginTop: 25 }}>
          {site.github && (
            <a
              className="text-link"
              href={site.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub ↗
            </a>
          )}
          {site.linkedin && (
            <a
              className="text-link"
              href={site.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn ↗
            </a>
          )}
        </div>
      </div>
    </main>
  );
}
