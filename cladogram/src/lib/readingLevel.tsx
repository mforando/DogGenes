"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

/** Reading levels for the whole site: same pages and visuals, different words. */
export type ReadingLevel = "puppy" | "adult" | "pro";

/**
 * The levels a reader can pick. `emoji` is decorative: shown beside the label, hidden from screen
 * readers. "pro" (Dog Genius) has been taken off the site: its text is still in the code (the
 * `pro` props), but no reader can reach it.
 */
export const LEVELS: { id: ReadingLevel; label: string; emoji?: string; hint: string }[] = [
  { id: "puppy", label: "Puppy", hint: "Simple words and everyday comparisons" },
  { id: "adult", label: "Adult", hint: "The standard version" },
];

const KEY = "dg-reading-level";
const Ctx = createContext<{ level: ReadingLevel; setLevel: (l: ReadingLevel) => void }>({
  level: "adult",
  setLevel: () => {},
});

export function ReadingLevelProvider({ children }: { children: ReactNode }) {
  const [level, setLevelState] = useState<ReadingLevel>("adult");
  // Remember the reader's choice in this browser (a convenience; the page works without it).
  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      // A reader who had picked Dog Genius (no longer offered) gets the standard text.
      if (saved === "puppy") setLevelState(saved);
      else if (saved === "pro") localStorage.setItem(KEY, "adult");
    } catch {}
  }, []);
  const setLevel = (pick: ReadingLevel) => {
    const l = pick === "pro" ? "adult" : pick;
    setLevelState(l);
    try {
      localStorage.setItem(KEY, l);
    } catch {}
  };
  return <Ctx.Provider value={{ level, setLevel }}>{children}</Ctx.Provider>;
}

export const useReadingLevel = () => useContext(Ctx);

/**
 * Text at the reader's level: `<Lv puppy={…} pro={…}>adult text</Lv>`. Puppy is about a
 * 5th-grade reading level; "pro" (Dog Genius) uses the study's scientific terms. A level
 * that isn't given falls back to the adult text.
 */
export function Lv({ children, puppy, pro }: { children: ReactNode; puppy?: ReactNode; pro?: ReactNode }) {
  const { level } = useContext(Ctx);
  if (level === "puppy" && puppy !== undefined) return <>{puppy}</>;
  if (level === "pro" && pro !== undefined) return <>{pro}</>;
  return <>{children}</>;
}
