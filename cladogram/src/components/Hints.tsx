"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { track } from "@/lib/track";
import { createPortal } from "react-dom";
import { TERMS, TermBody, TermFigure, type TermId } from "./Primer";
import { data } from "@/lib/tree";
import { cladeVar } from "@/lib/palette";
import PuppySwatch from "./PuppySwatch";
import { photoOf } from "@/lib/photos";
import { BreedFactsBlock } from "@/lib/breedFacts";

/**
 * Interactive words in the story text. `<B c="EURA">Eurasier</B>` shows the breed's photo and
 * highlights it on whatever chart is beside the text; `<Term id="haplotype">haplotypes</Term>`
 * shows the glossary diagram and definition; `<Clade id="AsianSpitz">Asian spitz</Clade>`
 * highlights a whole family. A page opts in to the chart highlighting by wrapping its text
 * in a `HintProvider` with `onBreed` / `onClade`; without one the words still show their
 * pop-ups. Hover, keyboard focus or a click opens a pop-up. On a touch screen a first tap
 * does what a hover would without the pop-up (the word lights up its breed or family on the
 * chart); a second tap on the same word opens its pop-up and pins it (on pages that pin);
 * a third tap, or a tap anywhere else, puts it away.
 */

/** `peek`: a first tap on a touch screen, which highlights without showing the pop-up. */
type Pop = { kind: "breed" | "term" | "clade"; id: string; rect: DOMRect; peek?: boolean };

// When the last touch (or pen) press landed, so the focus and click it causes can tell a tap
// from a mouse click or the keyboard.
let touchAt = 0;
const fromTouch = () => Date.now() - touchAt < 1000;

const HintCtx = createContext<{
  open: (p: Pop) => void;
  close: (id: string) => void;
  onBreed?: (code: string | null) => void;
  onClade?: (id: string | null) => void;
  /** A click on a breed or family name (the page may pin its card). */
  onPin?: (kind: Pop["kind"], id: string) => void;
  /** False while the page holds hovers back (just after a story step changes). */
  allowHover?: () => boolean;
  /** The word whose pop-up is open, for aria-expanded. */
  openId: string | null;
  /** True while that word is only highlighted (first tap), its pop-up not yet shown. */
  peeking: boolean;
  /** A word the page holds lit (e.g. pinned by a click), lifted above the dark layer. */
  heldId: string | null;
} | null>(null);

export function HintProvider({
  children,
  onBreed,
  onClade,
  onPin,
  allowHover,
  docked = [],
  spotlight = false,
  hold = false,
  heldId = null,
}: {
  children: ReactNode;
  onBreed?: (code: string | null) => void;
  onClade?: (id: string | null) => void;
  /** A click on a word: pages with a side panel pin that word's card there. */
  onPin?: (kind: Pop["kind"], id: string) => void;
  /** False while the page holds hovers back (just after a story step changes). */
  allowHover?: () => boolean;
  /** Kinds of word whose card the page shows in a panel of its own (no floating pop-up). */
  docked?: Pop["kind"][];
  /**
   * While a word's card is open, dim the rest of the page so the word, its card and (for a breed)
   * the chart it lights up stand out.
   */
  spotlight?: boolean;
  /**
   * Keep the dark layer on with no word open: the page has something else lit (a pinned name, a
   * breed or family hovered or pinned on the chart). The chart stays above the layer.
   */
  hold?: boolean;
  /** The word that stays lifted above the layer while held (a name pinned by a click). */
  heldId?: string | null;
}) {
  const [pop, setPop] = useState<Pop | null>(null);
  // The last word opened, so re-hovering the same word isn't counted twice.
  const lastHint = useRef<string | null>(null);
  const open = useCallback((p: Pop) => {
    if (lastHint.current !== p.id) track("text_hint", { kind: p.kind, id: p.id });
    lastHint.current = p.id;
    setPop(p);
  }, []);
  // Only close if the pop-up still belongs to this word (enter/leave can arrive out of order).
  const close = useCallback((id: string) => setPop((p) => (p && p.id === id ? null : p)), []);
  // The pop-up is pinned to where the word was; scrolling moves the word, so let it go.
  useEffect(() => {
    if (!pop) return;
    const hide = () => {
      setPop(null);
      onBreed?.(null);
      onClade?.(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && hide();
    // A tap anywhere but a word or its pop-up puts it away (a tap doesn't always move focus).
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      const t = e.target as Element | null;
      if (!t?.closest?.(".hint, .hint-pop")) hide();
    };
    window.addEventListener("scroll", hide, { passive: true });
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown, true);
    return () => {
      window.removeEventListener("scroll", hide);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown, true);
    };
  }, [pop, onBreed, onClade]);
  const dockedKinds = docked.join(","); // a stable dependency (callers pass a fresh array)
  // The page's callbacks change identity on every render; the words reach them through a ref, so
  // the context value (and with it every word on the page) changes only when a word opens or closes.
  const handlers = useRef({ onBreed, onClade, onPin, allowHover });
  handlers.current = { onBreed, onClade, onPin, allowHover };
  const has = { breed: !!onBreed, clade: !!onClade, pin: !!onPin, gate: !!allowHover };
  const openId = pop?.id ?? null;
  const peeking = !!pop?.peek;
  const held = spotlight ? heldId : null;
  const value = useMemo(
    () => ({
      open,
      close,
      onBreed: has.breed ? (c: string | null) => handlers.current.onBreed?.(c) : undefined,
      onClade: has.clade ? (c: string | null) => handlers.current.onClade?.(c) : undefined,
      onPin: has.pin ? (k: Pop["kind"], id: string) => handlers.current.onPin?.(k, id) : undefined,
      allowHover: has.gate ? () => handlers.current.allowHover?.() ?? true : undefined,
      openId,
      peeking,
      heldId: held,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [open, close, has.breed, has.clade, has.pin, has.gate, openId, peeking, held],
  );
  // Spotlight: a class on <body> lifts the word (and, for a breed, the chart) above the dark layer.
  // The layer itself is added after the page hydrates (the server's HTML has none).
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!spotlight) return;
    const b = document.body.classList;
    b.toggle("hint-spot", !!pop || hold);
    b.toggle("hint-spot-chart", hold || (!!pop && (pop.kind === "breed" || dockedKinds.split(",").includes(pop.kind)))); // a docked card sits in the figure
    return () => b.remove("hint-spot", "hint-spot-chart");
  }, [spotlight, pop, dockedKinds, hold]);
  return (
    <HintCtx.Provider value={value}>
      {children}
      {spotlight && mounted && createPortal(<div className={`hint-dim${pop || hold ? " on" : ""}`} aria-hidden />, document.body)}
      {pop && !pop.peek && !docked.includes(pop.kind) && typeof document !== "undefined" && createPortal(<HintPop pop={pop} />, document.body)}
    </HintCtx.Provider>
  );
}

// Pages that haven't wrapped their text still get pop-ups, from a provider of their own.
function useHint() {
  return useContext(HintCtx);
}

/**
 * For charts drawn outside React (d3): open the same breed card a breed's name in the text
 * opens, anchored to a chart element, and light the breed up through the page's `onBreed`.
 * The returned functions are stable, so a chart built once can keep them.
 */
export function useBreedHint() {
  const ctx = useHint();
  const live = useRef(ctx);
  useEffect(() => {
    live.current = ctx;
  }, [ctx]);
  return useMemo(
    () => ({
      show(code: string, anchor: Element) {
        const c = live.current;
        if (!c || !(c.allowHover?.() ?? true)) return;
        c.open({ kind: "breed", id: code, rect: anchor.getBoundingClientRect() });
        c.onBreed?.(code);
      },
      hide(code: string) {
        const c = live.current;
        c?.close(code);
        c?.onBreed?.(null);
      },
    }),
    [],
  );
}

/** `focusable={false}`: a second trigger for the same thing (a photo beside its name) stays out of the tab order. */
type TriggerProps = { kind: Pop["kind"]; id: string; className: string; label: string; children: ReactNode; focusable?: boolean };

function Trigger({ kind, id, className, label, children, focusable = true }: TriggerProps) {
  const ctx = useHint();
  const ref = useRef<HTMLSpanElement>(null);
  if (!ctx) return <Standalone kind={kind} id={id} className={className} label={label} focusable={focusable}>{children}</Standalone>;
  const enter = (peek = false) => {
    ctx.open({ kind, id, rect: ref.current!.getBoundingClientRect(), peek });
    if (kind === "breed") ctx.onBreed?.(id);
    if (kind === "clade") ctx.onClade?.(id);
  };
  const leave = () => {
    ctx.close(id);
    if (kind === "breed") ctx.onBreed?.(null);
    if (kind === "clade") ctx.onClade?.(null);
  };
  return (
    <span
      ref={ref}
      className={`hint ${className}`}
      tabIndex={focusable ? 0 : -1}
      role="button"
      aria-label={label}
      aria-expanded={ctx.openId === id}
      data-held={ctx.heldId === id || undefined}
      onKeyDown={(e) => {
        // Enter / Space open it like a button; Escape puts it away (WCAG 1.4.13).
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          enter();
        } else if (e.key === "Escape") leave();
      }}
      onPointerDown={(e) => {
        if (e.pointerType !== "mouse") touchAt = Date.now();
      }}
      onPointerEnter={(e) => e.pointerType === "mouse" && (ctx.allowHover?.() ?? true) && enter()}
      onPointerLeave={(e) => e.pointerType === "mouse" && leave()}
      onClick={() => {
        if (fromTouch()) {
          // Touch: highlight first, then the pop-up (and the pin), then put it away.
          if (ctx.openId !== id) enter(true);
          else if (ctx.peeking) {
            enter();
            ctx.onPin?.(kind, id);
          } else leave();
          return;
        }
        enter();
        ctx.onPin?.(kind, id);
      }}
      onFocus={() => !fromTouch() && enter()} // a tap's focus waits for its click
      onBlur={leave}
    >
      {children}
    </span>
  );
}

function Standalone(props: TriggerProps) {
  return (
    <HintProvider>
      <Trigger {...props} />
    </HintProvider>
  );
}

export function B({ c, children, className, focusable }: { c: string; children: ReactNode; className?: string; focusable?: boolean }) {
  const name = data.breeds[c]?.name ?? c;
  return <Trigger kind="breed" id={c} focusable={focusable} className={className ? `hint-breed ${className}` : "hint-breed"} label={`${name}: show photo and highlight on the chart`}>{children}</Trigger>;
}

export function Term({ id, children }: { id: TermId; children: ReactNode }) {
  return <Trigger kind="term" id={id} className="hint-term" label={`${TERMS[id].word}: show definition`}>{children}</Trigger>;
}

export function Clade({ id, children }: { id: string; children: ReactNode }) {
  return <Trigger kind="clade" id={id} className="hint-clade" label={`${data.clades[id]} family: highlight on the chart`}>{children}</Trigger>;
}

/** Breeds in a family, in the order the tree draws them. */
const cladeBreeds = (id: string) => Object.entries(data.breeds).filter(([, b]) => b.clade === id).map(([c]) => c);

/**
 * What a word's card shows: a breed's photo, family and facts; a glossary diagram and
 * definition; or a family's breeds. `docked` is the larger version for a side panel.
 */
export function HintBody({ kind, id, docked = false }: { kind: Pop["kind"]; id: string; docked?: boolean }) {
  if (kind === "breed") {
    const b = data.breeds[id];
    const src = photoOf(id);
    return (
      <>
        {src && <img className={docked ? "tip-photo" : "hint-photo"} src={src} alt="" referrerPolicy="no-referrer" />}
        <div className="tip-name">{b?.name}</div>
        <div className="hint-fam">
          <PuppySwatch code={id} color={cladeVar(b?.clade ?? null, id)} />
          {b?.clade ? `${data.clades[b.clade]} family` : id === "WOLF" || id === "GDJK" ? "Wild relative" : "No clear family"}
        </div>
        <BreedFactsBlock code={id} />
      </>
    );
  }
  if (kind === "term") {
    const t = TERMS[id as TermId];
    return (
      <>
        <div className="hint-fig"><TermFigure id={id as TermId} /></div>
        <div className="tip-name">
          {t.word}
          {t.say && <span className="say"> {t.say}</span>}
        </div>
        <div className="hint-def">
          <TermBody id={id as TermId} />
        </div>
      </>
    );
  }
  const codes = cladeBreeds(id);
  return (
    <>
      <div className="tip-name">
        <i className="hint-swatch" style={{ background: cladeVar(id) }} />
        {data.clades[id]} family
      </div>
      <div className="tip-sub">{codes.length} breeds, highlighted on the chart</div>
      {docked ? (
        <ul className="dock-thumbs">
          {codes.slice(0, 12).map((c) => {
            const src = photoOf(c);
            return (
              <li key={c}>
                {src ? <img src={src} alt="" referrerPolicy="no-referrer" /> : <span />}
                {data.breeds[c].name}
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="hint-thumbs">
          {codes.slice(0, 8).map((c) => {
            const src = photoOf(c);
            return src ? <img key={c} src={src} alt={data.breeds[c].name} title={data.breeds[c].name} referrerPolicy="no-referrer" /> : null;
          })}
        </div>
      )}
      {docked && codes.length > 12 && <div className="tip-sub">and {codes.length - 12} more</div>}
    </>
  );
}

function HintPop({ pop }: { pop: Pop }) {
  const box = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  useEffect(() => {
    const el = box.current!;
    const { rect } = pop;
    const w = el.offsetWidth, h = el.offsetHeight;
    const left = Math.max(8, Math.min(rect.left + rect.width / 2 - w / 2, window.innerWidth - w - 8));
    // Below the word if it fits, otherwise above.
    const top = rect.bottom + 8 + h < window.innerHeight ? rect.bottom + 8 : Math.max(8, rect.top - 8 - h);
    setPos({ left, top });
  }, [pop]);

  const body = <HintBody kind={pop.kind} id={pop.id} />;
  return (
    <div
      ref={box}
      className={`hint-pop hint-pop-${pop.kind}`}
      role="status"
      style={pos ? { left: pos.left, top: pos.top } : { left: -9999, top: 0 }}
    >
      {body}
    </div>
  );
}
