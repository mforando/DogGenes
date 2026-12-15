import { data, type RawNode } from "./tree";

/**
 * A small piece of the study's family tree: the full tree pruned to a few breeds, the way the
 * clade pop-out's tree is (branches with none of them are dropped, single-child forks folded).
 * The shape is always the study's own, never hand-drawn. Used by the Puppy-mode trees.
 */
export type Sub = { key: string; code?: string; ghost?: string; children?: Sub[] };

/** The breeds under a node. */
export const leafCodes = (s: Sub): string[] => (s.code ? [s.code] : (s.children ?? []).flatMap(leafCodes));

/**
 * The study tree pruned to `codes`. `ghost` adds one leaf that isn't in the study (the extinct
 * wolves dogs came from) as the sister of the smallest branch holding all of `sisterOf`.
 */
export function subtree(codes: readonly string[], ghost?: { label: string; sisterOf: readonly string[] }): Sub | null {
  const keep = new Set(codes);
  const go = (n: RawNode): Sub | null => {
    if (n.t === "b") return n.main && keep.has(n.code) ? { key: n.code, code: n.code } : null;
    const kids = n.c.map(go).filter((c): c is Sub => !!c);
    if (!kids.length) return null;
    return kids.length === 1 ? kids[0] : { key: `n${n.id}`, children: kids };
  };
  const t = go(data.tree);
  if (!t || !ghost) return t;
  const want = ghost.sisterOf;
  const holds = (s: Sub) => {
    const l = new Set(leafCodes(s));
    return want.every((c) => l.has(c));
  };
  const add = (s: Sub): Sub => {
    const inner = s.children?.find(holds);
    if (inner) return { ...s, children: s.children!.map((c) => (c === inner ? add(c) : c)) };
    return { key: `ghost-${s.key}`, children: [{ key: "ghost", ghost: ghost.label }, s] };
  };
  return holds(t) ? add(t) : t;
}

/** Every main breed of one family group, in tree order. */
export const familyCodes = (clade: string): string[] => {
  const out: string[] = [];
  const go = (n: RawNode) => {
    if (n.t === "b") {
      if (n.main && data.breeds[n.code]?.clade === clade) out.push(n.code);
    } else n.c.forEach(go);
  };
  go(data.tree);
  return out;
};

/** One breed per family group (the first in tree order), keyed by breed: the "family of families". */
export const FAMILY_REPS: Record<string, string> = (() => {
  const seen = new Set<string>();
  const out: Record<string, string> = {};
  const go = (n: RawNode) => {
    if (n.t === "b") {
      const c = data.breeds[n.code]?.clade;
      if (n.main && c && !seen.has(c)) {
        seen.add(c);
        out[n.code] = c;
      }
    } else n.c.forEach(go);
  };
  go(data.tree);
  return out;
})();

/** Pairs of the given breeds that share long stretches of DNA in the study, from different families. */
export const crossLinks = (codes: readonly string[]): [string, string][] => {
  const keep = new Set(codes);
  return data.links
    .filter(([a, b]) => keep.has(a) && keep.has(b) && data.breeds[a]?.clade !== data.breeds[b]?.clade)
    .map(([a, b]) => [a, b]);
};
