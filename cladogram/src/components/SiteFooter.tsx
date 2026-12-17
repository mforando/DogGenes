"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CITES, pageCiteKeys } from "@/lib/citations";

const SOURCES_URL = "https://github.com/mforando/DogGenes/blob/main/SOURCES.md";
const LINKEDIN = "https://www.linkedin.com/in/mforando/";
/** The Donate button and page are hidden for now. To bring them back: set this to true and rename app/_donate to app/donate. */
const SHOW_DONATE = false;

export default function SiteFooter() {
  const keys = pageCiteKeys(usePathname() ?? "/");

  return (
    <footer className="site-footer" aria-label="Sources and credits">
      <div className="sf-cites">
        {keys.length > 0 && <p className="sf-h">Sources for this page</p>}
        {keys.length > 0 && <ol>
          {keys.map((k) => CITES[k]).map((c, i) => (
            <li key={keys[i]} id={`src-${keys[i]}`}>
              {c.url.startsWith("/") ? (
                <Link href={c.url}>{c.text}</Link>
              ) : (
                <a href={c.url} target="_blank" rel="noopener noreferrer">
                  {c.text}
                </a>
              )}
              {c.license && <span className="sf-lic"> · {c.license}</span>}
            </li>
          ))}
        </ol>}
        <p className="sf-all">
          All sources and licenses: <a href={SOURCES_URL} target="_blank" rel="noopener noreferrer">SOURCES.md</a>. For
          learning, not veterinary advice.
        </p>
        <p className="sf-all">
          <Link href="/breeds/">Every breed on the family tree, A to Z →</Link>
        </p>
      </div>
      <div className="sf-give">
        <p className="sf-h">{SHOW_DONATE ? "Like this project?" : "Work in progress"}</p>
        {SHOW_DONATE && (
        <Link className="sf-linkedin sf-donate" href="/donate/">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
            <path d="M12 20.5s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.9c0 5.4-7.5 10-7.5 10z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
          Donate
        </Link>
        )}
        <Link className="sf-linkedin sf-scrap" href="/scrap/">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
            <path d="M6 3.5h8.5l3.5 3.5v13.5H6z M14.5 3.5V7H18 M9 11.5h6 M9 15h6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
          </svg>
          Scrap
        </Link>
      </div>
      <div className="sf-me">
        <p className="sf-h">Made by Mason Forando</p>
        <a className="sf-linkedin" href={LINKEDIN} target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
            <rect x="1" y="1" width="22" height="22" rx="4" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <rect x="5.5" y="9.5" width="2.6" height="8.5" fill="currentColor" />
            <circle cx="6.8" cy="6.6" r="1.6" fill="currentColor" />
            <path d="M10.5 9.5h2.5v1.3c.5-.9 1.6-1.5 2.9-1.5 2.2 0 3.1 1.4 3.1 3.8V18h-2.6v-4.4c0-1.2-.4-2-1.5-2s-1.8.8-1.8 2V18h-2.6z" fill="currentColor" />
          </svg>
          Bark at me on LinkedIn
        </a>
        <p className="sf-about">
          <Link href="/about/">About Me &amp; My Dogs →</Link>
        </p>
      </div>
    </footer>
  );
}
