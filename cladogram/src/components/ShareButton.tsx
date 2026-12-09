"use client";

import { useEffect, useId, useRef, useState } from "react";
import { SHARE_STEP, sharePath, shareText, type ShareKind } from "@/lib/share";
import { abs } from "@/lib/site";

/**
 * "Share" for the breed or family pinned on the family tree. The link goes to that item's share
 * page (lib/share.ts), which previews with its own card on social media and then opens the tree
 * with it pinned, at the step it was shared from.
 */
export default function ShareButton({ kind, id, step }: { kind: ShareKind; id: string; step: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [native, setNative] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const url = abs(sharePath(kind, id)) + (step !== SHARE_STEP ? `?step=${step}` : "");
  const { title, description } = shareText(kind, id);

  useEffect(() => setNative(typeof navigator !== "undefined" && !!navigator.share), []);
  useEffect(() => {
    setOpen(false);
    setCopied(false);
  }, [kind, id]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && (e.stopPropagation(), setOpen(false));
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [open]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt("Copy this link", url);
    }
  };
  const e = encodeURIComponent;
  const links = [
    { label: "Post on X", href: `https://twitter.com/intent/tweet?text=${e(title)}&url=${e(url)}` },
    { label: "Share on Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${e(url)}` },
    { label: "Share on LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${e(url)}` },
  ];

  return (
    <div className="share-pin" ref={wrap}>
      <button type="button" className="share-pin-btn" aria-haspopup="true" aria-expanded={open} aria-controls={menuId} onClick={() => setOpen((o) => !o)}>
        <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden>
          <path d="M8 1.5v8.5M4.8 4.6 8 1.5l3.2 3.1M3 8.5v5.5h10V8.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Share <span className="sr-only">{title}</span>
      </button>
      {open && (
        <ul className="share-menu" id={menuId} aria-label={`Share ${title}`}>
          <li>
            <button type="button" onClick={copy}>
              {copied ? "Link copied" : "Copy link"}
            </button>
          </li>
          {links.map((l) => (
            <li key={l.label}>
              <a href={l.href} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
                {l.label}
              </a>
            </li>
          ))}
          {native && (
            <li>
              <button type="button" onClick={() => navigator.share({ title, text: description, url }).catch(() => {})}>
                More options…
              </button>
            </li>
          )}
        </ul>
      )}
      <span className="sr-only" aria-live="polite">
        {copied ? "Link copied" : ""}
      </span>
    </div>
  );
}
