"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { TermCard, type TermId } from "./Primer";
import LevelToggle from "./LevelToggle";
import { trapTab } from "@/lib/focusTrap";
import ThemeToggle from "./ThemeToggle";

/**
 * A red "?" fixed in the top-right corner while the glossary or the scroller is on screen.
 * Clicking it opens the glossary (the same term cards and diagrams) centered on screen.
 */
export default function GlossaryButton({ terms, watch }: { terms: TermId[]; watch: string[] }) {
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);

  // Show it from the moment the glossary's top comes 80px above the bottom of the screen until the
  // scroller's bottom goes 80px below the top. Checked at most once per frame while scrolling
  // (a jump to a deep-linked step can skip straight past both edges, so edge observers miss it).
  useEffect(() => {
    const first = document.querySelector(watch[0]);
    const last = document.querySelector(watch[watch.length - 1]);
    if (!first || !last) return;
    let raf = 0;
    const check = () => {
      raf = 0;
      const top = first.getBoundingClientRect().top;
      const bottom = last.getBoundingClientRect().bottom;
      setVisible(top < window.innerHeight - 80 && bottom > 80);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [watch]);

  // While open: Escape closes, the page behind doesn't scroll, and focus moves into the dialog.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      trapTab(e, dialog.current);
    };
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();
    const opener = btn.current;
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      opener?.focus();
    };
  }, [open]);

  return (
    <>
      {/* Off screen (opacity 0) the reading level and "?" must not take keyboard focus either. */}
      <aside className={`gloss${visible ? " on" : ""}`} aria-label="Reading level and glossary" inert={!visible}>
        <LevelToggle className="level-fixed" />
        <ThemeToggle />
        <button
          ref={btn}
          type="button"
          className="gloss-btn"
          aria-label="Glossary: five words you’ll need"
          aria-haspopup="dialog"
          aria-expanded={open}
          tabIndex={visible ? 0 : -1}
          onClick={() => setOpen(true)}
        >
          ?
        </button>
      </aside>
      {open && (
        <div className="gloss-backdrop" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div ref={dialog} className="gloss-dialog" role="dialog" aria-modal="true" aria-labelledby="gloss-h">
            <div className="gloss-head">
              <div>
                <p className="eyebrow">Quick glossary</p>
                <h2 id="gloss-h">Five words you&rsquo;ll need</h2>
              </div>
              <button ref={closeBtn} type="button" className="gloss-close" aria-label="Close glossary" onClick={() => setOpen(false)}>
                ×
              </button>
            </div>
            <ul className="terms" style={{ "--n": terms.length } as CSSProperties}>
              {terms.map((id) => (
                <TermCard key={id} id={id} />
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
