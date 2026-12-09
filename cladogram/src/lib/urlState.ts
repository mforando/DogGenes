"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Shareable page state in the URL's query string (?step=clades&pin=clade:Terrier).
 *
 * Changes are written with history.replaceState, so scrolling and clicking don't fill the back
 * button's history, and values are read after the page hydrates (the static HTML has none), so
 * the server and browser render the same thing first.
 */

/** The current query string's parameters. */
export function getParams(): URLSearchParams {
  return new URLSearchParams(typeof window === "undefined" ? "" : window.location.search);
}

/** Set (or, with null, remove) query parameters, keeping the rest of the URL. */
export function setParams(updates: Record<string, string | null | undefined>) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  let changed = false;
  for (const [k, v] of Object.entries(updates)) {
    const cur = url.searchParams.get(k);
    if (v == null || v === "") {
      if (cur !== null) {
        url.searchParams.delete(k);
        changed = true;
      }
    } else if (cur !== v) {
      url.searchParams.set(k, v);
      changed = true;
    }
  }
  if (changed) window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
}

/**
 * A piece of state kept in one query parameter. Starts at `initial` (as the server renders it),
 * picks up the URL's value once mounted if `parse` accepts it, and writes every change back;
 * the default value is left out of the URL.
 */
export function useUrlState<T>(
  key: string,
  initial: T,
  parse: (raw: string) => T | undefined = (raw) => raw as unknown as T,
  serialize: (v: T) => string = (v) => String(v),
) {
  const [value, setValue] = useState<T>(initial);
  const ready = useRef(false);
  const initialRef = useRef(initial);
  useEffect(() => {
    const raw = getParams().get(key);
    if (raw !== null) {
      const v = parse(raw);
      if (v !== undefined) setValue(v);
    }
    ready.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!ready.current) return;
    const s = serialize(value);
    setParams({ [key]: s === serialize(initialRef.current) ? null : s });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return [value, setValue] as const;
}

/** Parse helpers: accept only one of a fixed set of values. */
export const oneOf =
  <T extends string>(allowed: readonly T[]) =>
  (raw: string): T | undefined =>
    (allowed as readonly string[]).includes(raw) ? (raw as T) : undefined;

/**
 * A scrolling story's current step in ?step=<id>. On load, a step named in the URL (or, from older
 * links, in the #hash; `aliases` maps retired step ids to their new home) is scrolled to; after
 * that, the URL follows the reader once they've scrolled into the steps. Returns the step id the
 * page was opened at, if any, so the page can restore the rest of that step's state.
 */
export function useStepUrl(ids: string[], active: number, entered: boolean, aliases: Record<string, string> = {}) {
  const [target, setTarget] = useState<string | null>(null);
  useEffect(() => {
    const p = getParams().get("step");
    const hash = decodeURIComponent(window.location.hash.slice(1));
    const raw = p ?? (ids.includes(hash) || aliases[hash] ? hash : null);
    const id = raw ? (aliases[raw] ?? raw) : null;
    if (!id || !ids.includes(id)) return;
    setTarget(id);
    // The step parameter replaces a step #hash; other hashes (#breed-pairs) are left alone.
    const url = new URL(window.location.href);
    url.searchParams.set("step", id);
    if (ids.includes(hash) || aliases[hash]) url.hash = "";
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
    // After layout settles (charts size themselves on mount).
    const t = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: "center" }), 60);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (entered) setParams({ step: ids[active] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, entered]);
  return target;
}
