"use client";

import Link from "next/link";
import { data } from "@/lib/tree";
import { PHOTOS } from "@/lib/photos";
import { Lv } from "@/lib/readingLevel";
import { CITATION, RotateHint } from "./shared";
import DnaHelix from "./DnaHelix";
import MotionToggle from "./MotionToggle";

/** The family tree tab's opening, shared by the full story and the Puppy story. */
export function StoryHero() {
  return (
    <header className="hero hero-tree">
      <DnaHelix />
      <div className="hero-inner">
        <h1>
          How to read <em>the modern dog&rsquo;s</em> genetic tree
        </h1>
        <p className="dek">
          <Lv
            puppy={<>In 2017, scientists checked the DNA of {data.stats.dogs.toLocaleString("en-US")} dogs from 161 breeds. Then they drew one giant family tree of all the breeds. We&rsquo;ll look at it one small piece at a time.</>}
            pro={<>Parker et&nbsp;al. (2017) genotyped {data.stats.dogs.toLocaleString("en-US")} dogs from 161 breeds at ~150,000 SNPs and inferred a bootstrapped neighbor-joining phylogeny, then quantified pairwise haplotype sharing to detect recent admixture. The two analyses answer different questions: the tree records how breeds descended from common ancestors; the haplotype sharing records which breeds were crossed after they formed. Scroll for a step-by-step reading of both.</>}
          >
            In 2017, scientists analyzed the DNA of {data.stats.dogs.toLocaleString("en-US")} dogs
            from 161 breeds and drew a single family tree showing how the breeds are related. It
            is elegant, and easy to misread. Here is how to read it, one step at a time. No
            science background needed.
          </Lv>
        </p>
        <p className="cite">{CITATION}</p>
        <RotateHint />
        <div className="scroll-cue" aria-hidden>
          <span>scroll</span>
        </div>
      </div>
      <MotionToggle />
    </header>
  );
}

/** A link to every breed, grouped by family (the Breeds page), and the data credits, at the end of the tab. */
export function StoryAppendix() {
  return (
    <section className="appendix" aria-label="Every breed and sources">
      <p className="appendix-link">
        <Link href="/breeds/">See every breed, grouped by family →</Link>
      </p>
      <footer>
        <p>
          <Lv
            puppy={<>Where this comes from: the family tree and shared-DNA data from a 2017 study by Parker and other scientists. Each small tree on this page is a piece of their big tree. We picked the colors ourselves.</>}
            pro={<>Data: the neighbor-joining tree and pairwise IBD-sharing matrix from Parker et&nbsp;al. 2017. Following their figure, monophyletic groups of conspecific breed samples are collapsed to one wedge; for polyphyletic breeds only the largest fragment is labeled. Allele-sharing (IBS) distances were preferred over frequency-based statistics because the CanineHD SNPs were ascertained largely in the boxer, inflating its minor allele frequencies (MAF 0.351 versus 0.260 overall). The palette is ours.</>}
          >
          Where this comes from: the family tree and DNA-sharing data published by Parker
          et&nbsp;al. in 2017. As in their chart, dogs of one breed that cluster together are
          drawn as a single wedge; when a breed is split, only its largest piece is labeled. Colors
          are ours.
          </Lv> Dog photos for the {Object.keys(PHOTOS).length} breeds it covers come from
          the free <a href="https://dog.ceo/dog-api/">Dog CEO API</a>.
        </p>
      </footer>
    </section>
  );
}
