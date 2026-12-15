"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PAGES, pageIndex } from "@/lib/pages";

/**
 * The end of every tab: a card handing the reader on to the next tab in reading order, with a
 * line on what it offers. The last tab points back to the first. Other pages (breed pages,
 * About, sources) get nothing.
 */
export default function ChapterNext() {
  const i = pageIndex(usePathname() ?? "/");
  if (i < 0) return null;
  const last = i === PAGES.length - 1;
  const next = PAGES[last ? 0 : i + 1];
  return (
    <nav className="chapter-next" aria-label="Next chapter">
      <Link href={next.href} className="history-cta">
        <span className="history-cta-kicker">
          {last ? "Back to the start" : "Up next"} · {last ? 1 : i + 2} of {PAGES.length}
        </span>
        <span className="history-cta-label">{next.title} →</span>
        <span className="chapter-next-tag">{next.tagline}</span>
      </Link>
    </nav>
  );
}
