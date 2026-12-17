"use client";

import { memo, useMemo } from "react";
import { SiteNav, useActiveStep } from "./shared";
import { SUMMARIES, type PurposeId } from "@/lib/purpose";
import { jobPage } from "@/lib/jobPages";
import { Lv } from "@/lib/readingLevel";
import { HintProvider, Term } from "./Hints";
import { JobStep, SCENES } from "./JobScenes";
import JobNetwork from "./JobNetwork";
import PawPrint from "./PawPrint";

/**
 * The Purpose tab: one scroller from the top of the page. On the left, a first step that introduces
 * the page and how to read the network, one
 * step per job (its scene, what it asks of a dog, its breeds), and a last step that hands the
 * network over to the reader. On the right, pinned, the network of jobs and breeds, lighting the
 * job of the step being read.
 */
export default function PurposePage() {
  const total = Object.values(SUMMARIES).reduce((n, x) => n + x.codes.length, 0);
  const { active, stepRef } = useActiveStep();
  const last = SCENES.length + 1;
  // Step 0 reads the chart; steps 1-7 are the jobs; the last one is the reader's turn.
  const job: PurposeId | null = active >= 1 && active <= SCENES.length ? jobPage(SCENES[active - 1].slug)!.purpose : null;
  const label = active === 0 ? "Bred for a job" : active === last ? "Your turn" : SCENES[active - 1].job;

  return (
    <>
      <SiteNav />
      {/* One provider for the page, so the breed icons in each job's card open the same breed card as elsewhere. */}
      <HintProvider>
      <main className="scrolly job-scrolly">
        <div className="figure">
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {`Step ${active + 1} of ${last + 1}: ${label}.${job ? " The network lights this job and its breeds." : ""}`}
          </p>
          <div className="figure-stage">
            <JobNetwork highlight={job} />
          </div>
        </div>

        <div className="steps">
          <IntroStep active={active === 0} stepRef={stepRef} total={total} />
          {SCENES.map((s, i) => (
            <JobStep key={s.slug} s={s} i={i + 1} n={SCENES.length} active={active === i + 1} stepRef={stepRef} />
          ))}
          <ExploreStep i={last} active={active === last} stepRef={stepRef} />
        </div>
      </main>
      </HintProvider>
    </>
  );
}

type StepProps = { active: boolean; stepRef: (i: number) => (el: HTMLElement | null) => void };

/** The first step: the page's heading and intro, then how the network is drawn. */
const IntroStep = memo(function IntroStep({ active, stepRef, total }: StepProps & { total: number }) {
  const ref = useMemo(() => stepRef(0), [stepRef]);
  return (
    <section ref={ref} data-index={0} className={`step job-intro${active ? " is-active" : ""}`} aria-labelledby="h-read">
      <div className="card">
        <p className="kicker">
          <PawPrint className="step-paw" />
          Bred for purpose
          <PawPrint className="step-paw step-paw-end" />
        </p>
        <h1 id="h-read">Bred for a job</h1>
        <p>
              <Lv
                puppy={
                  <>
                    Most breeds were made to do a job: chase rabbits, find birds, herd sheep, guard
                    the farm, or snuggle on a lap. Here we sort all {total} breeds by their{" "}
                    <strong>first job</strong> and check their <Term id="dna">DNA</Term>. Did people make each kind of
                    working dog just once, or lots of times in different places? And which working
                    dogs got mixed with other breeds the most?
                  </>
                }
                pro={
                  <>
                    Most breeds were selected for a function: coursing, scenting, retrieving, herding,
                    guarding or companionship. Here all {total} breeds are classified by{" "}
                    <strong>original function</strong> and compared with their position in the{" "}
                    <Term id="dna">genomic</Term> phylogeny. Was each function selected once, within a single
                    clade, or convergently in unrelated lineages? A function whose breeds form one clade
                    points to a single origin followed by divergence; one scattered across clades points to
                    convergent selection from different regional stock. And which functional groups show
                    the most recent admixture?
                  </>
                }
              >
                Most breeds were made to do something: chase hares, find birds, herd sheep, guard
                the farm, or sit on a lap. Here we sort all {total}{" "}
                breeds by their <strong>original job</strong> and ask what their <Term id="dna">DNA</Term> says. Did each
                job get bred once, in one family of dogs, or many times over in unrelated ones? And
                which working dogs were crossed with other breeds the most?
              </Lv>
        </p>
        <p>
          <Lv
            puppy={
              <>
                In the chart, the dots around the edge are dog breeds, sorted like the family tree, so dogs from the same
                family sit together. The circles in the middle are jobs. Bigger circles mean more breeds. A line joins each
                job to every breed that does it.
              </>
            }
            pro={
              <>
                In the chart, all {total} breeds sit on the ring in the phylogeny&rsquo;s leaf order, coloured by clade; each
                function is a node sized by its number of breeds and linked to each of them, the links bundled by clade. A
                force layout pulls every function toward its breeds: a function confined to one clade settles beside that
                arc of the ring, while one selected convergently across many clades is pulled toward the centre.
              </>
            }
          >
            In the chart, all {total} breeds sit around the edge, in the family-tree order and coloured by family. Inside,
            every job is a circle, sized by how many breeds do it, with a line to each one. Each job is pulled toward its
            breeds: a job that stayed in one family sits beside it, and one that was bred over and over in unrelated
            families ends up near the middle.
          </Lv>
        </p>
        <p className="job-intro-tip">
          <Lv
            puppy="Each breed gets just one job here, from its history. Lots of breeds did more than one job, and many are mostly pets now."
            pro={<>Function is reduced to one category per breed from standard breed histories (not part of the study); many breeds were multi-purpose, and many now serve mainly as companions, so the classification is a simplification of each breed&rsquo;s historical role.</>}
          >
            Jobs are simplified to one per breed, from standard breed histories. Many breeds
            did several jobs, and plenty are mostly companions today.
          </Lv>
        </p>
        <p>Scroll on to meet seven of the jobs, one at a time.</p>
      </div>
    </section>
  );
});

/** The last step: the network is the reader's to explore. */
const ExploreStep = memo(function ExploreStep({ i, active, stepRef }: StepProps & { i: number }) {
  const ref = useMemo(() => stepRef(i), [stepRef, i]);
  return (
    <section ref={ref} data-index={i} className={`step${active ? " is-active" : ""}`} aria-labelledby="h-explore">
      <div className="card">
        <p className="kicker">
          <PawPrint className="step-paw" />
          Your turn
          <PawPrint className="step-paw step-paw-end" />
        </p>
        <h2 id="h-explore">Explore every job</h2>
        <p>
          <Lv
            puppy="Point at a circle to see all the breeds that do that job. Point at a breed to see its job. Point at a coloured band, or a family's name in the list, to see a whole dog family's jobs!"
            pro="Hover a function to trace its links, a breed for its function, or a clade's band (or its legend entry) for the functions its breeds were selected for; the function nodes then rescale to that clade's counts alone."
          >
            Hover over a job to light up all of its breeds, or over a breed to see its job. Hover over a family&rsquo;s
            coloured band, or its name in the legend, to see every job its breeds do: the circles shrink to show how many of
            that family&rsquo;s breeds do each one.
          </Lv>
        </p>
        <p>
          On a phone, tap instead. Tap anywhere else to clear it. <Term id="dna">DNA</Term> families are from Parker et&nbsp;al. 2017; each breed&rsquo;s
          job is from its breed history.
        </p>
      </div>
    </section>
  );
});
