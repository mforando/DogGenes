"use client";

import { SiteNav } from "./shared";
import { SUMMARIES } from "@/lib/purpose";
import { Lv } from "@/lib/readingLevel";
import { Term } from "./Hints";
import JobScenes from "./JobScenes";
import JobNetwork from "./JobNetwork";

export default function PurposePage() {
  const total = Object.values(SUMMARIES).reduce((n, x) => n + x.codes.length, 0);

  return (
    <>
      <SiteNav />
      <main className="purpose">
        <header className="pairs-head">
          <p className="eyebrow">Bred for purpose</p>
          <h1>Bred for a job</h1>
          <p className="pairs-lede">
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
          <p className="pairs-tip">
            <Lv
              puppy="Each breed gets just one job here, from its history. Lots of breeds did more than one job, and many are mostly pets now."
              pro={<>Function is reduced to one category per breed from standard breed histories (not part of the study); many breeds were multi-purpose, and many now serve mainly as companions, so the classification is a simplification of each breed&rsquo;s historical role.</>}
            >
              Jobs are simplified to one per breed, from standard breed histories. Many breeds
              did several jobs, and plenty are mostly companions today.
            </Lv>
          </p>
        </header>
        <JobScenes />

        <section className="pairs-section" aria-labelledby="network-h">
          <h2 id="network-h">Every job, every breed</h2>
          <p>
            <Lv
              puppy={
                <>
                  The dots around the edge are dog breeds, sorted like the family tree, so dogs from the same family sit
                  together. The circles in the middle are jobs. Bigger circles mean more breeds. A line joins each job to
                  every breed that does it. Point at a circle or a breed to follow its lines!
                </>
              }
              pro={
                <>
                  Breeds sit on the ring in the phylogeny&rsquo;s leaf order, coloured by clade; each function is a node
                  sized by its number of breeds and linked to each of them. A force layout pulls every function toward its
                  breeds: a function confined to one clade settles beside that arc of the ring, while one selected
                  convergently across many clades is pulled toward the centre. Hover a function or a breed to trace its links.
                </>
              }
            >
              Around the edge, every breed in the family-tree order, coloured by family. Inside, every job as a circle,
              sized by how many breeds do it, with a line to each one. Each job is pulled toward its breeds: a job that
              stayed in one family sits beside it, and one that was bred over and over in unrelated families ends up near
              the middle. Hover over a job or a breed to follow its lines.
            </Lv>
          </p>
          <JobNetwork />
        </section>
      </main>
    </>
  );
}
