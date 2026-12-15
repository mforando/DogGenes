"use client";

import { useId, useMemo, useState, type KeyboardEvent } from "react";
import * as d3 from "d3";
import { data, type RawNode } from "@/lib/tree";
import { cladeVar } from "@/lib/palette";
import { photoOf } from "@/lib/photos";
import { subtree, type Sub } from "@/lib/subtree";
import { puppyGlyph } from "@/lib/puppyGlyph";

/** Dogs sampled per breed (its main group), for the "one breed, one twig" fan. */
const DOGS: Record<string, number> = {};
(function count(n: RawNode) {
  if (n.t === "b") {
    if (n.main) DOGS[n.code] = n.n;
  } else n.c.forEach(count);
})(data.tree);

export type FamilyTreeProps = {
  /** The breeds to show; the shape comes from the study's tree. */
  codes: readonly string[];
  /** Accessible name for the whole tree. */
  title: string;
  /** Replace a breed's name (e.g. "All the other breeds"). */
  labels?: Record<string, string>;
  /** A short gold note after a breed's name ("almost a twin"). */
  notes?: Record<string, string>;
  /** Dashed lines between breeds that share DNA from recent mixing. */
  links?: readonly (readonly [string, string])[];
  /** A leaf that isn't in the study (the missing link), beside the smallest branch holding `sisterOf`. */
  ghost?: { label: string; sisterOf: readonly string[] };
  /** Draw each breed's sampled dogs as dots that join into its twig. */
  fan?: boolean;
  /** Small rows with no photos, for side panels (Purpose, Health). */
  compact?: boolean;
  /** Two breeds whose lines are traced to their shared ancestor when the tree opens. */
  pair?: readonly [string, string];
  /** A breed lit from outside the tree (its name hovered in the text, or its photo). */
  focus?: string | null;
  /**
   * Spotlight the focused breed: every other breed, branch and mark fades back, leaving the
   * breed and its line up to the root (the step text's breed names, in Puppy mode).
   */
  spot?: boolean;
  /** Leaf colours: each breed's family (default), or one family's colour for every leaf. */
  color?: (code: string) => string;
  /** Pointing at (or focusing) a breed; leaving reports null. */
  onHover?: (code: string | null) => void;
  /** Clicking a leaf: by default it traces the path to the last breed clicked. */
  onPick?: (code: string) => void;
  /** Off: a click only reports the pick (a picker list), and `focus` marks the chosen leaf. */
  trace?: boolean;
  /** The overall width to aim for (narrower makes labels larger on small screens) and the name size, in viewBox units. */
  width?: number;
  nameSize?: number;
  /** A row of LilPuppies dogs after a leaf's name (the family picker: every breed in that family). */
  glyphs?: Record<string, readonly string[]>;
};

/** Dogs shown in a glyph row before the rest are counted ("+9"). */
const ROW_MAX = 6;

type P = d3.HierarchyPointNode<Sub>;

/** Rough width of a label in viewBox units (the condensed label font). */
const textW = (s: string, size: number) => s.length * size * 0.5;

/**
 * A traditional left-to-right family tree of a few breeds (Puppy mode), like the family-group
 * pop-out's tree but larger, with a photo at every leaf. Forks are shared ancestors (gold dots).
 * Click two breeds to light the path between them and the ancestor where their lines meet.
 */
export default function FamilyTree({
  codes,
  title,
  labels = {},
  notes = {},
  links = [],
  ghost,
  fan = false,
  compact = false,
  pair,
  focus = null,
  spot = false,
  color,
  onHover,
  onPick,
  trace: traces = true,
  width,
  nameSize,
  glyphs,
}: FamilyTreeProps) {
  const uid = useId().replace(/:/g, "");
  const [picks, setPicks] = useState<string[]>(pair ? [...pair] : []);

  const L = useMemo(() => {
    const sub = subtree(codes, ghost);
    if (!sub) return null;
    const root = d3.hierarchy<Sub>(sub, (d) => d.children);
    const leaves = root.leaves();
    // Small trees get roomier rows and bigger photos, so a few breeds still fill the figure.
    const ROW = compact ? Math.max(22, Math.round((nameSize ?? 13) * 1.55)) : Math.round(Math.min(92, Math.max(50, 560 / leaves.length)));
    const R = compact ? 5 : Math.round(Math.min(32, ROW * 0.38)); // leaf photo (or dot) radius
    const NAME = nameSize ?? (compact ? 13 : ROW > 70 ? 17 : 15);
    const NOTE = compact ? 11.5 : ROW > 70 ? 14.5 : 13;
    const FAN = fan ? 72 : 0;
    const nameOf = (l: d3.HierarchyNode<Sub>) => l.data.ghost ?? labels[l.data.code!] ?? data.breeds[l.data.code!]?.name ?? "";
    // Each leaf's own LilPuppies dog sits in a fixed slot before its name, so names line up; a
    // picker shows a row of its family's dogs after the name instead.
    const DOG = glyphs ? 0 : Math.round(NAME * 1.45);
    const GS = NAME * 1.15; // one dog in a glyph row
    const rowOf = (l: d3.HierarchyNode<Sub>) => {
      const list = (l.data.code && glyphs?.[l.data.code]) || [];
      const shown = list.filter((c) => puppyGlyph(c)).slice(0, ROW_MAX);
      const more = list.length - shown.length;
      return { shown, more, w: list.length ? 8 + shown.length * GS + (more ? textW(`+${more}`, NOTE) + 4 : 0) : 0 };
    };
    // Glyph rows start in one column, just past the longest name.
    const nameMax = Math.max(...leaves.map((l) => textW(nameOf(l), NAME)));
    const labelW = Math.max(
      ...leaves.map(
        (l) =>
          DOG +
          (glyphs ? nameMax : textW(nameOf(l), NAME)) +
          (l.data.code && notes[l.data.code] ? textW(` · ${notes[l.data.code]}`, NOTE) : 0) +
          rowOf(l).w,
      ),
    );
    const leafW = FAN + R * 2 + 10 + labelW;
    const linkW = links.length ? 30 + links.length * 10 : 0;
    const treeW = Math.max(glyphs ? 56 : compact ? 90 : width ? 110 : 170, (width ?? (compact ? 440 : 640)) - leafW - linkW);
    const W = treeW + leafW + linkW + 8;
    const H = leaves.length * ROW;
    d3.cluster<Sub>().size([H - ROW, treeW]).separation(() => 1)(root);
    const p = root as P;
    const y0 = ROW / 2;
    return { p, leaves: p.leaves(), ROW, R, NAME, NOTE, FAN, W, H, y0, treeW, nameOf, DOG, GS, rowOf, nameMax };
  }, [codes, ghost, compact, fan, labels, notes, links.length, width, nameSize, glyphs]);

  // The path between the two picked breeds, and the ancestor where it turns.
  const trace = useMemo(() => {
    if (!L || picks.length < 2) return null;
    const [a, b] = picks.map((c) => L.leaves.find((l) => l.data.code === c));
    if (!a || !b) return null;
    const path = a.path(b);
    const top = path.reduce((m, n) => (n.depth < m.depth ? n : m));
    return { on: new Set(path.filter((n) => n !== top)), top };
  }, [L, picks]);

  if (!L) return null;
  const { p, leaves, ROW, R, NAME, NOTE, FAN, W, H, y0, nameOf, DOG, GS, rowOf, nameMax } = L;
  // The spotlit breed's leaf and every node on its line up to the root.
  const spotLeaf = spot && focus ? leaves.find((l) => l.data.code === focus) : undefined;
  const spotPath = new Set<P>(spotLeaf ? spotLeaf.ancestors() : []);
  const fill = (code: string) => color?.(code) ?? cladeVar(data.breeds[code]?.clade ?? null, code);
  const pick = (code: string) => {
    onPick?.(code);
    if (traces) setPicks((ps) => (ps.includes(code) ? ps.filter((c) => c !== code) : [...ps, code].slice(-2)));
  };
  const key = (code: string) => (e: KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    pick(code);
  };
  // Where each breed's label ends, so the dashed lines start just past it.
  const ends = new Map(
    leaves.map((l) => {
      const c = l.data.code ?? "";
      const name = nameOf(l);
      const end = l.y + FAN + R * 2 + 10 + DOG + textW(name, NAME) + (notes[c] ? textW(` · ${notes[c]}`, NOTE) : 0);
      return [c, { x: end, y: l.x + y0 }];
    }),
  );
  const arcX = Math.max(...[...ends.values()].map((e) => e.x)) + 18;
  const names = leaves.map((l) => nameOf(l)).join(", ");
  // Room on the left for the "shared ancestor" label, which sits left of the fork where two traced
  // lines meet: at the root it would otherwise spill past the tree onto the step text.
  const PADL = traces && !compact ? Math.ceil(textW("shared ancestor", 12)) + 18 : 0;

  return (
    <div className={`ftree${compact ? " compact" : ""}${spotLeaf ? " spot" : ""}`}>
      <svg viewBox={`${-6 - PADL} -4 ${W + 6 + PADL} ${H + 8}`} role="group" aria-label={`${title}: ${names}`}>
        <defs>
          {!compact &&
            leaves.map((l) => (
              <clipPath key={l.data.key} id={`${uid}-${l.data.key}`}>
                <circle r={R} />
              </clipPath>
            ))}
        </defs>
        {p.links().map((k) => (
          <path
            key={`${k.source.data.key}-${k.target.data.key}`}
            className={`ft-branch${trace?.on.has(k.target) ? " on" : ""}${spotPath.has(k.target) ? " lit" : ""}`}
            d={`M${k.source.y},${k.source.x + y0}V${k.target.x + y0}H${k.target.y}`}
          />
        ))}
        {p.descendants()
          .filter((n) => n.children)
          .map((n) => (
            <circle key={n.data.key} className={`ft-fork${trace?.top === n ? " top" : ""}${spotPath.has(n) ? " lit" : ""}`} cx={n.y} cy={n.x + y0} r={trace?.top === n ? 7 : compact ? 2.6 : 4} />
          ))}
        {trace && !compact && (
          <text className="ft-meet" x={trace.top.y - 12} y={trace.top.x + y0 - 12} textAnchor="end">
            shared ancestor
          </text>
        )}
        {links.map(([a, b], i) => {
          const A = ends.get(a);
          const B = ends.get(b);
          if (!A || !B) return null;
          const x = arcX + i * 10;
          return <path key={`${a}-${b}`} className={`ft-link${spotLeaf && (a === focus || b === focus) ? " lit" : ""}`} d={`M${A.x},${A.y}C${x},${A.y} ${x},${B.y} ${B.x},${B.y}`} />;
        })}
        {leaves.map((l) => {
          const code = l.data.code;
          const ghostLeaf = !!l.data.ghost;
          const cx = FAN + R;
          const pressed = !!code && (traces ? picks.includes(code) : focus === code);
          const on = !!code && (pressed || focus === code);
          const n = code && fan ? DOGS[code] ?? 0 : 0;
          return (
            <g
              key={l.data.key}
              className={`ft-leaf${ghostLeaf ? " ghost" : ""}${on ? " on" : ""}${spotLeaf === l ? " lit" : ""}`}
              transform={`translate(${l.y},${l.x + y0})`}
              {...(code && !ghostLeaf
                ? {
                    role: "button",
                    tabIndex: 0,
                    "aria-label": nameOf(l),
                    "aria-pressed": pressed,
                    onClick: () => pick(code),
                    onKeyDown: key(code),
                    onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && onHover?.(code),
                    onPointerLeave: () => onHover?.(null),
                    onFocus: () => onHover?.(code),
                    onBlur: () => onHover?.(null),
                  }
                : {})}
            >
              <rect className="ft-hit" x={-4} y={-ROW / 2} width={W - l.y} height={ROW} />
              {n > 0 &&
                Array.from({ length: n }, (_, i) => {
                  const dy = (i - (n - 1) / 2) * ((ROW * 0.8) / Math.max(n - 1, 1));
                  return (
                    <g key={i} className="ft-dog">
                      <path d={`M0,0C${FAN * 0.45},0 ${FAN * 0.45},${dy} ${FAN - 12},${dy}`} />
                      <circle cx={FAN - 12} cy={dy} r={2.6} style={{ fill: fill(code!) }} />
                    </g>
                  );
                })}
              {fan && n > 0 && <path className="ft-branch" d={`M${FAN - 9},0H${FAN}`} />}
              {ghostLeaf ? (
                <circle className="ft-ghost" cx={cx} r={R} />
              ) : compact ? (
                <circle cx={cx} r={R} style={{ fill: fill(code!) }} />
              ) : (
                <>
                  <circle cx={cx} r={R + 2.5} style={{ fill: fill(code!) }} />
                  {photoOf(code!) ? (
                    <image
                      href={photoOf(code!)}
                      x={-R}
                      y={-R}
                      width={R * 2}
                      height={R * 2}
                      transform={`translate(${cx},0)`}
                      clipPath={`url(#${uid}-${l.data.key})`}
                      preserveAspectRatio="xMidYMid slice"
                    />
                  ) : (
                    <circle cx={cx} r={R} className="ft-nophoto" />
                  )}
                </>
              )}
              {DOG > 0 && code && puppyGlyph(code) && (
                <text className="ft-glyph" x={cx + R + 8} dy="0.36em" style={{ fill: fill(code), fontSize: NAME * 1.3 }} aria-hidden>
                  {puppyGlyph(code)}
                </text>
              )}
              <text className="ft-name" x={cx + R + 10 + DOG} dy="0.34em" style={{ fontSize: NAME }}>
                {nameOf(l)}
                {code && notes[code] && (
                  <tspan className="ft-note" style={{ fontSize: NOTE }}>
                    {" · "}
                    {notes[code]}
                  </tspan>
                )}
              </text>
              {(() => {
                const row = rowOf(l);
                if (!row.shown.length && !row.more) return null;
                const x0 = cx + R + 10 + nameMax + 8;
                return (
                  <g className="ft-glyph-row" aria-hidden>
                    {row.shown.map((c, i) => (
                      <text key={c} className="ft-glyph" x={x0 + i * GS} dy="0.36em" style={{ fill: fill(c), fontSize: NAME * 1.05 }}>
                        {puppyGlyph(c)}
                      </text>
                    ))}
                    {row.more > 0 && (
                      <text className="ft-more" x={x0 + row.shown.length * GS + 3} dy="0.34em" style={{ fontSize: NOTE }}>
                        +{row.more}
                      </text>
                    )}
                  </g>
                );
              })()}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
