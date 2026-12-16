"use client";

import { memo, useEffect, useMemo, useState } from "react";
import FaceMorph from "./FaceMorph";
import { HintProvider } from "./Hints";
import Timeline from "./Timeline";
import CampfireScene from "./CampfireScene";
import { CITATION, RotateHint, SiteNav, useActiveStep } from "./shared";
import { HISTORY_STEPS, STEP_ALIASES } from "@/lib/steps";
import { HISTORY_LEVEL_BODIES } from "@/lib/historyLevels";
import { Lv, useReadingLevel } from "@/lib/readingLevel";
import MotionToggle from "./MotionToggle";
import PawPrint from "./PawPrint";
import StepMenu from "./StepMenu";
import { useStepUrl } from "@/lib/urlState";

/** The history of dogs: 40,000 years of domestication on a scroll-driven timeline. */
export default function HistoryStory() {
  const { active, entered, stepRef } = useActiveStep();
  // ?step=<id> follows the reader, and a shared link opens at that step.
  useStepUrl(HISTORY_STEPS.map((s) => s.id), active, entered, STEP_ALIASES);
  const { level } = useReadingLevel();
  // The family tree used to be the home page: send old links to its sections
  // (/#full-chart, /#breed-pairs, /#c-blocks, ...) on to /tree.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    // Steps on this page (and merged steps' old ids) are handled by useStepUrl.
    if (STEP_ALIASES[id] && document.getElementById(STEP_ALIASES[id])) return;
    if (id && !document.getElementById(id)) {
      window.location.replace(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/tree/#${id}`);
    }
  }, []);
  const step = HISTORY_STEPS[active];
  // Hovering a breed's name in the text lights up its photo on the timeline.
  const [textBreed, setTextBreed] = useState<string | null>(null);
  useEffect(() => setTextBreed(null), [active]);

  return (
    <HintProvider onBreed={setTextBreed} spotlight>
      <SiteNav />
      <header className="hero hero-history">
        <FaceMorph />
        <div className="hero-inner">
          <h1>
            From Ice Age wolves to <em>best friends</em>
          </h1>
          <p className="dek">
            <Lv
              puppy={
                <>
                  Dogs were the first animals people ever tamed, long before farms or towns. Scroll
                  down to travel back 40,000 years and meet the very first dogs.
                </>
              }
              pro={
                <>
                  The dog was the first domesticate, predating agriculture by millennia. Scroll
                  through 40,000 years: the contested origin, the genomic signatures of
                  domestication and the earliest archaeological evidence.
                </>
              }
            >
              Dogs were the first animal people domesticated, thousands of years before anyone
              planted a crop. Their story begins with a wolf that no longer exists. Scroll back
              through 40,000 years of evidence.
            </Lv>
          </p>
          <RotateHint />
          <div className="scroll-cue" aria-hidden>
            <span>scroll</span>
          </div>
        </div>
        <MotionToggle />
      </header>

      <main className="scrolly">
        <div className="figure">
          {/* Screen readers hear one short line per step; the chart itself isn't a live region. */}
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {`Step ${active + 1} of ${HISTORY_STEPS.length}: ${step.title}. The timeline now shows this period.`}
          </p>
          <StepMenu steps={HISTORY_STEPS} active={active} />
          <div className={`figure-stage timeline-on${step.scene ? " scene-on" : ""}`}>
            <div className="stage-timeline">
              <Timeline view={step.timeline!} spot={textBreed} />
            </div>
            {/* A step's illustration takes the timeline's place while that step is open. */}
            <div className="stage-scene" aria-hidden={!step.scene}>
              <CampfireScene show={!!step.scene} />
            </div>
          </div>
        </div>

        <div className="steps">
          {HISTORY_STEPS.map((s, i) => (
            <HistoryStep key={s.id} s={s} i={i} active={i === active} stepRef={stepRef} level={level} />
          ))}
        </div>
      </main>

      <section className="appendix history-next" aria-label="Sources">
        <footer>
          <p>
            Source: Wikipedia&rsquo;s{" "}
            <a href="https://en.wikipedia.org/wiki/Domestication_of_the_dog">Domestication of the dog</a>{" "}
            article (CC BY-SA), with modern breed ages from {CITATION}
          </p>
        </footer>
      </section>
    </HintProvider>
  );
}

/** One step. Memoized: a hover re-renders the page, but not the steps' text. */
const HistoryStep = memo(function HistoryStep({
  s,
  i,
  active,
  stepRef,
  level,
}: {
  s: (typeof HISTORY_STEPS)[number];
  i: number;
  active: boolean;
  stepRef: (i: number) => (el: HTMLElement | null) => void;
  level: ReturnType<typeof useReadingLevel>["level"];
}) {
  const ref = useMemo(() => stepRef(i), [stepRef, i]);
  return (
    <section id={s.id} ref={ref} data-index={i} className={`step${active ? " is-active" : ""}`} aria-labelledby={`h-${s.id}`}>
      <div className="card">
        <p className="kicker">
          <PawPrint className="step-paw" />
          {s.kicker}
          <PawPrint className="step-paw step-paw-end" />
        </p>
        <h2 id={`h-${s.id}`}>{s.title}</h2>
        {level === "adult" ? s.body : HISTORY_LEVEL_BODIES[s.id]?.[level] ?? s.body}
      </div>
    </section>
  );
});
