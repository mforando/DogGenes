"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { data } from "@/lib/tree";
import { cladeVar } from "@/lib/palette";
import { PUPPY_ALIASES, PUPPY_STEPS } from "@/lib/puppySteps";
import { FAMILY_REPS, familyCodes } from "@/lib/subtree";
import { useReadingLevel } from "@/lib/readingLevel";
import { getParams, setParams, useStepUrl } from "@/lib/urlState";
import { SHARE_STEP } from "@/lib/share";
import { PHONE, SiteNav, useActiveStep, useMedia } from "./shared";
import Primer, { type TermId } from "./Primer";
import GlossaryButton from "./GlossaryButton";
import { HintBody, HintProvider } from "./Hints";
import FamilyTree from "./FamilyTree";
import PawPrint from "./PawPrint";
import StepMenu from "./StepMenu";
import ShareButton from "./ShareButton";
import { StoryAppendix, StoryHero } from "./StoryParts";

const GLOSSARY: TermId[] = ["dna", "clade"];
const GLOSSARY_WATCH = [".primer", "main.scrolly"];
const IDS = PUPPY_STEPS.map((s) => s.id);
const FIRST_FAMILY = "Retriever";
/** The family a breed belongs to, through its representative in the "family of families". */
const REP_OF = Object.fromEntries(Object.entries(FAMILY_REPS).map(([code, clade]) => [clade, code]));

/**
 * The family tree tab at the Puppy reading level: eight short steps, each with a small,
 * traditional family tree of a few breeds (FamilyTree.tsx) in place of the full circle, and a
 * last step where the reader picks any family. Adult and Dog Genius use Story.tsx.
 */
export default function PuppyStory() {
  const { setLevel } = useReadingLevel();
  const { active, entered, stepRef } = useActiveStep();
  const step = PUPPY_STEPS[active];
  const phone = useMedia(PHONE);
  // A breed pointed at on the tree, or named in the text; a family named in the text.
  const [treeBreed, setTreeBreed] = useState<string | null>(null);
  const [textBreed, setTextBreed] = useState<string | null>(null);
  const [textClade, setTextClade] = useState<string | null>(null);
  // The last step's family, and a breed in it opened from a link (?pin=breed:…).
  const [family, setFamily] = useState(FIRST_FAMILY);
  const [linkedBreed, setLinkedBreed] = useState<string | null>(null);
  const tipDock = useRef<HTMLElement>(null);

  useEffect(() => {
    setTreeBreed(null);
    setTextBreed(null);
    setTextClade(null);
  }, [active]);

  // A link that pins a family or a breed (a share link) opens the family picker, whatever its step.
  useEffect(() => {
    if (getParams().get("pin")) setParams({ step: "families" });
  }, []);
  // ?step=<id> follows the reader; Adult step ids land on the nearest step.
  const openedAt = useStepUrl(IDS, active, entered, PUPPY_ALIASES);
  const pending = useRef<URLSearchParams | null>(null);
  const restored = useRef(false);
  useEffect(() => {
    pending.current = getParams();
  }, []);
  useEffect(() => {
    if (restored.current) return;
    if (!openedAt) {
      if (pending.current && !pending.current.get("step")) restored.current = true;
      return;
    }
    if (IDS[active] !== openedAt) return;
    restored.current = true;
    const [kind, id] = (pending.current?.get("pin") ?? "").split(":");
    if (!PUPPY_STEPS[active].picker) return;
    if (kind === "clade" && data.clades[id]) setFamily(id);
    if (kind === "breed" && data.breeds[id]?.clade) {
      setFamily(data.breeds[id].clade!);
      setLinkedBreed(id);
    }
  }, [active, openedAt]);
  useEffect(() => {
    if (!restored.current) return;
    setParams({ pin: step.picker ? `clade:${family}` : null, continent: null, pick: null, group: null, labels: null, tree: null });
  }, [step, family]);

  const famCodes = useMemo(() => familyCodes(family), [family]);
  const overview = useMemo(
    () => ({
      codes: Object.keys(FAMILY_REPS),
      labels: Object.fromEntries(Object.entries(FAMILY_REPS).map(([code, clade]) => [code, data.clades[clade]])),
      // Every breed's LilPuppies dog in that family, after the family's name.
      glyphs: Object.fromEntries(Object.entries(FAMILY_REPS).map(([code, clade]) => [code, familyCodes(clade)])),
    }),
    [],
  );
  const pointed = treeBreed ?? textBreed ?? (step.picker ? linkedBreed : null);
  const dockBreed = phone ? null : pointed;
  const dockClade = phone || dockBreed ? null : textClade;
  const familyName = data.clades[family];

  const toFullChart = () => {
    setParams({ step: "full-chart", pin: null });
    setLevel("adult");
    window.scrollTo({ top: 0 });
  };

  return (
    <HintProvider onBreed={setTextBreed} onClade={setTextClade} docked={phone ? [] : ["breed", "clade"]} spotlight>
      <SiteNav />
      <StoryHero />
      <Primer
        terms={GLOSSARY}
        title="Two words you’ll need"
        intro={<p>Here are two science words you&rsquo;ll see. Tap any underlined word to see what it means.</p>}
      />
      <GlossaryButton terms={GLOSSARY} watch={GLOSSARY_WATCH} />
      <main className="scrolly puppy-story has-dock">
        <div className="figure">
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {`Step ${active + 1} of ${PUPPY_STEPS.length}: ${step.title}.`}
          </p>
          <StepMenu steps={PUPPY_STEPS} active={active} />
          <div className="figure-stage docked">
            <div className="stage-chart puppy-stage">
              {step.picker ? (
                <FamilyTree
                  key={`family-${family}`}
                  codes={famCodes}
                  title={`The ${familyName} family`}
                  width={phone ? 380 : undefined}
                  focus={pointed}
                  spot={!!(treeBreed ?? textBreed)}
                  onHover={setTreeBreed}
                />
              ) : (
                step.tree && <FamilyTree key={step.id} {...step.tree} width={phone ? 380 : undefined} focus={pointed} spot={!!(treeBreed ?? textBreed)} onHover={setTreeBreed} />
              )}
              {step.picker && (
                <p className="ftree-cap">
                  <i style={{ background: cladeVar(family) }} aria-hidden /> The {familyName} family: {famCodes.length} breeds
                </p>
              )}
            </div>
            {step.picker && <ShareButton kind="clade" id={family} step={SHARE_STEP} />}
            <aside ref={tipDock} className="tip-dock" aria-live="polite" aria-label="Chart details">
              <p className="tip-dock-empty">Point at a dog on the family tree to meet it here.</p>
              {(dockBreed || dockClade) && (
                <div key={dockBreed ?? dockClade!} className="tip on dock-hint">
                  <HintBody kind={dockBreed ? "breed" : "clade"} id={(dockBreed ?? dockClade)!} docked />
                </div>
              )}
            </aside>
          </div>
        </div>

        <div className="steps">
          {PUPPY_STEPS.map((s, i) => (
            <section
              key={s.id}
              id={s.id}
              ref={stepRef(i)}
              data-index={i}
              className={`step${i === active ? " is-active" : ""}`}
              aria-labelledby={`h-${s.id}`}
            >
              <div className="card">
                <p className="kicker">
                  <PawPrint className="step-paw" />
                  {s.kicker}
                  <PawPrint className="step-paw step-paw-end" />
                </p>
                <h2 id={`h-${s.id}`}>{s.title}</h2>
                {s.body}
                {s.picker && (
                  <div className="family-picker">
                    <p className="family-picker-h">All 23 families on one tree. Tap a family:</p>
                    <FamilyTree
                      compact
                      codes={overview.codes}
                      labels={overview.labels}
                      glyphs={overview.glyphs}
                      title="One branch for each dog family"
                      trace={false}
                      width={300}
                      nameSize={16}
                      focus={REP_OF[family]}
                      onPick={(code) => {
                        setFamily(FAMILY_REPS[code]);
                        setLinkedBreed(null);
                      }}
                    />
                    <p className="family-picker-note">
                      Scientists are least sure about the oldest splits, so the order of the families is their best guess.
                    </p>
                    <p>
                      <button type="button" className="family-picker-full" onClick={toFullChart}>
                        See all 161 breeds on the big circle (Adult mode) →
                      </button>
                    </p>
                  </div>
                )}
              </div>
            </section>
          ))}
        </div>
      </main>
      <StoryAppendix />
    </HintProvider>
  );
}
