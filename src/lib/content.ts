import sanitizeHtml from "sanitize-html";
import { createLowlight, common } from "lowlight";
import { toHtml } from "hast-util-to-html";

const lowlight = createLowlight(common);

export function cleanContent(html: string) {
  return sanitizeHtml(html, {
    allowedTags: [
      "p",
      "h2",
      "h3",
      "h4",
      "strong",
      "em",
      "u",
      "s",
      "ul",
      "ol",
      "li",
      "blockquote",
      "pre",
      "code",
      "span",
      "hr",
      "br",
      "a",
      "img",
      "table",
      "thead",
      "tbody",
      "tr",
      "th",
      "td",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "title", "width", "height"],
      th: ["colspan", "rowspan"],
      td: ["colspan", "rowspan"],
      code: ["class"],
      span: ["class"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: ["http", "https", "data"] },
    allowProtocolRelative: false,
    transformTags: {
      a: (_tag, attrs) => ({
        tagName: "a",
        attribs: { ...attrs, rel: "noopener noreferrer", target: "_blank" },
      }),
    },
  });
}

export function plainText(html: string) {
  return sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }).trim();
}

export function headings(html: string) {
  const items: { id: string; text: string; level: number }[] = [];
  const withIds = html.replace(
    /<h([2-4])>(.*?)<\/h\1>/gi,
    (_match, level: string, inner: string) => {
      const text = plainText(inner);
      const id = `section-${items.length + 1}`;
      items.push({ id, text, level: Number(level) });
      return `<h${level} id="${id}">${inner}</h${level}>`;
    },
  );
  return { html: withIds, items };
}

export function highlightCodeBlocks(html: string) {
  return html.replace(
    /<pre><code[^>]*>([\s\S]*?)<\/code><\/pre>/gi,
    (_match, encoded: string) => {
      const code = encoded.replace(
        /&lt;|&gt;|&quot;|&#39;|&amp;|&#(x[0-9a-f]+|\d+);/gi,
        (token) => {
          const named: Record<string, string> = {
            "&lt;": "<",
            "&gt;": ">",
            "&quot;": '"',
            "&#39;": "'",
            "&amp;": "&",
          };
          if (named[token]) return named[token];
          const raw = token.slice(2, -1);
          const point = raw.startsWith("x")
            ? Number.parseInt(raw.slice(1), 16)
            : Number.parseInt(raw, 10);
          return point > 0 && point <= 0x10ffff
            ? String.fromCodePoint(point)
            : token;
        },
      );
      if (code.length > 10000) return _match;
      return `<pre><code>${toHtml(lowlight.highlightAuto(code))}</code></pre>`;
    },
  );
}
