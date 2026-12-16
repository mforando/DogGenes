"use client";

import Link from "next/link";
import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as d3 from "d3";
import { SiteNav, useActiveStep } from "./shared";
import PawPrint from "./PawPrint";
import { Lv } from "@/lib/readingLevel";
import { Term } from "./Hints";
import MotionToggle from "./MotionToggle";
import { BeeIcon, BirdIcon, Flying } from "./BirdsAndBees";
import { useMotionPaused } from "@/lib/motion";
import { BREEDS, breed, carrier, passedLine, rerunPopulations, scenario, sick, wrightPaths, type Dog, type Pedigree, type Way } from "@/lib/breeding";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/**
 * The Breeding tab: how a puppy mixes its parents, and how the way a breed is founded decides how
 * often a hidden disease turns up. A scroller: on the right, pinned, a crowd of LilPuppies dogs
 * packed by a force simulation (each dog painted in four stripes, one per DNA block, in its
 * founding family lines' colours and patterns), and family trees whose lines carry the parents' colours
 * down to the puppies. Sick dogs (two copies of the disease gene) are circled in red, carriers in dotted white.
 */

const W = 1000;
const H = 800;
/**
 * The six founding family lines in two hues, one per breed (gold for Golden Retrievers, blue for
 * Poodles), each family a lighter, middle or darker tier of its breed's hue.
 */
const BREED_HUE: Record<string, string> = { "Golden Retriever": "var(--clade-Mediterranean)", Poodle: "var(--clade-NewWorld)" };
const TIER = ["", "white 38%", "black 42%"];
/** Family 1 (the dogs crossed in the first steps) keeps the breed's own hue; family 2 is lighter, family 3 darker. */
const LINE_TIER = BREEDS.map((b) => Number(b.name.slice(-1)) - 1);
/** A colour mixed toward white or black in OKLab ("white 38%"), or as is (""). */
function shadeOf(c: string, mix: string) {
  return mix ? `color-mix(in oklab, ${c}, ${mix})` : c;
}
const LINE_COLORS = BREEDS.map((b, i) => shadeOf(BREED_HUE[b.breed], TIER[LINE_TIER[i]]));
const LINE_NAMES = BREEDS.map((b) => b.name);
const BREED_NAMES = BREEDS.map((b) => b.breed);
const MARKS = ["solid", "dots", "stripes", "checks", "bars", "hatch"] as const;
/** Each dog's own variety: every stripe keeps its family's colour, a touch lighter, as is or a touch darker, with one of the six marks. */
const SHADES = ["white 16%", "", "black 18%"];
/** The k-th founder of a family: a mark for each of the first six, then the next shade, so all 16 differ. */
const variantOf = (k: number): [number, number] => [Math.floor(k / MARKS.length) % SHADES.length, k % MARKS.length];

type Step = 0 | 1 | 2 | 3 | 4 | 5;
const STEPS = 6;
const LABELS = ["Two breeds, crossed on purpose", "A puppy is a mix of its parents", "The coefficient of inbreeding", "Many families, no close relatives", "The popular sire effect", "Sixty dogs, ten generations"];
/** A COI as a percentage: exact values (6.25%) for single dogs, one decimal for averages. */
const pct = (x: number) => `${parseFloat((x * 100).toFixed(2))}%`;
/** Step 0 and 1's planned cross: two breeds (indexes into BREEDS), like a Golden Retriever and a Poodle making a Goldendoodle. */
const CROSS = [4, 0];
const avgPct = (xs: Dog[]) => `${parseFloat(((100 * xs.reduce((a, d) => a + d.coi, 0)) / Math.max(1, xs.length)).toFixed(1))}%`;

/** The first popular sire's reach in a tree's last generation: descendants, and his average share of their DNA. */
function sireStats(t: Pedigree) {
  const sire = t.gens[0][0];
  const share = (d: Dog): number => (d === sire ? 1 : d.momD && d.dadD ? 0.5 * (share(d.momD) + share(d.dadD)) : 0);
  const last = t.gens[t.gens.length - 1];
  return {
    sireDesc: last.filter((d) => share(d) > 0).length,
    sireShare: `${Math.round((100 * last.reduce((a, d) => a + share(d), 0)) / last.length)}%`,
  };
}

type Api = { show: (s: Step) => void; reroll: () => void; rerun: () => void };

export default function BreedingStory() {
  const { active, stepRef } = useActiveStep();
  const sc = useMemo(() => scenario(), []);
  const [pop, setPop] = useState(sc.pop);
  const api = useRef<Api | null>(null);
  const counts = {
    crowd: sc.crowd.length,
    pair: sc.crowd.filter((d) => CROSS.includes(d.blocks[0])).length,
    carriers0: sc.crowd.filter((d) => CROSS.includes(d.blocks[0]) && carrier(d)).length,
    breedA: BREED_NAMES[CROSS[0]],
    breedB: BREED_NAMES[CROSS[1]],
    careful: sc.tree.careful.gens[3].filter(sick).length,
    risky: sc.tree.risky.gens[3].filter(sick).length,
    riskyCarriers: sc.tree.risky.gens[3].filter(carrier).length,
    popCareful: pop.careful.filter(sick).length,
    popRisky: pop.risky.filter(sick).length,
    popN: pop.careful.length,
    // Coefficients of inbreeding (COI) of the trees' last generation and the scaled-up runs.
    carefulCoiMax: pct(Math.max(...sc.tree.careful.gens[3].map((d) => d.coi))),
    riskyCoiAvg: avgPct(sc.tree.risky.gens[3]),
    riskyCoiMax: pct(Math.max(...sc.tree.risky.gens[3].map((d) => d.coi))),
    // The popular sire effect: how many of the risky tree's last puppies descend from the first
    // popular sire, and the average share of their DNA that is his.
    ...sireStats(sc.tree.risky),
    popCoiCareful: avgPct(pop.careful),
    popCoiRisky: avgPct(pop.risky),
  };

  return (
    <>
      <SiteNav />
      <header className="hero hero-breed">
        <div className="hero-inner">
          <p className="eyebrow">
            The{" "}
            <span className="icon-word">
              <Flying kind="bird">
                <BirdIcon />
              </Flying>
              birds
            </span>{" "}
            and the{" "}
            <span className="icon-word">
              <Flying kind="bee">
                <BeeIcon />
              </Flying>
              bees
            </span>{" "}
            of dog breeding
          </p>
          <h1>
            How a dog breed is <em>made</em>
          </h1>
          <p className="dek">
            <Lv
              puppy={
                <>
                  Every puppy is a mix of its mom and dad. A breed is what you get when people choose
                  which dogs have puppies, again and again. Watch dogs mix, then see two ways to make a
                  breed, and why one of them makes more puppies sick.
                </>
              }
              pro={
                <>
                  A toy model of inheritance and breed formation: four unlinked <Term id="dna">DNA</Term> blocks
                  painted by founding line, one autosomal recessive disease locus, random mating, then
                  two founding regimes (many family lines with kinship-avoiding pairings versus few lines with a
                  popular sire) compared for the incidence of affected (homozygous) dogs.
                </>
              }
            >
              Every puppy is a mix of its parents. A breed is what happens when people choose which
              dogs have puppies, generation after generation. Watch dogs mix at random, then build a
              breed two ways and see why the way it&rsquo;s done decides how many puppies inherit a
              hidden disease.
            </Lv>
          </p>
          <p className="pairs-tip hero-breed-tip">
            A simplified simulation, not real dog DNA: four blocks of DNA and one hidden disease gene per dog.
          </p>
          <div className="scroll-cue" aria-hidden>
            <span>scroll</span>
          </div>
        </div>
        <BreedScene />
        <MotionToggle />
      </header>

      <main className="scrolly br-scrolly">
        <div className="figure">
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {`Step ${active + 1} of ${STEPS}: ${LABELS[active]}.`}
          </p>
          <div className="figure-stage br-stage">
            <BreedingFigure step={active as Step} api={api} pop={pop} />
            <ul className={`br-legend${active === 2 ? " is-off" : ""}`} aria-label="Key" aria-hidden={active === 2 || undefined}>
              {CROSS.map((c) => {
                const lines = BREEDS.map((_, i) => i).filter((i) => BREEDS[i].breed === BREEDS[c].breed).sort((a, b) => (a === c ? -1 : b === c ? 1 : 0));
                return (
                  <li key={c}>
                    {lines.map((i) => (
                      <svg key={i} viewBox="0 0 24 24" aria-hidden>
                        <text x="12" y="12" className="br-key-dog" style={{ fill: `url(#br-line${i})` }}>
                          {BREEDS[i].glyph}
                        </text>
                      </svg>
                    ))}
                    {BREEDS[c].breed} families
                  </li>
                );
              })}
              <li className="br-key-sick">
                <span className="br-key-ring" aria-hidden /> Sick: two copies of the disease gene
              </li>
              <li className="br-key-sick">
                <span className="br-key-ring dotted" aria-hidden /> Carrier: one copy, healthy
              </li>
            </ul>
          </div>
        </div>

        <div className="steps">
          <BrStep i={0} active={active === 0} stepRef={stepRef} kicker="Meet the dogs" title={LABELS[0]}>
            <Lv
              puppy={<>Some mixed dogs are made on purpose. A <strong>Goldendoodle</strong> is a Golden Retriever crossed with a Poodle. Here are {counts.pair} dogs from two breeds: the {counts.breedA} and the {counts.breedB}. Each breed has its own shape and colour, but no two dogs in a breed are the same, so each one has its own shade and pattern. {counts.carriers0} of them secretly carry <strong>one copy</strong> of a disease gene. One copy is fine. A dog only gets sick with <strong>two copies</strong>, one from mom and one from dad. Sick dogs get a red circle around them, and carriers a dotted white one (in real life you can&rsquo;t see them).</>}
              pro={<>A designer cross such as the Goldendoodle (Golden Retriever × Poodle) deliberately mates two breeds. Here, {counts.pair} founders from two breeds, the {counts.breedA} and the {counts.breedB}, each a silhouette and a hue; the shade and pattern of each dog stand for the genetic variation within its breed. {counts.carriers0} are heterozygous carriers of a recessive disease allele; carriers are phenotypically normal, so selection can&rsquo;t see them. Affected (homozygous) dogs are circled in red, carriers in dotted white, which breeders can only see with a DNA test.</>}
            >
              Some mixes are made on purpose: a <strong>Goldendoodle</strong> is a Golden Retriever crossed
              with a Poodle. Here are {counts.pair} dogs from two breeds, the {counts.breedA} and
              the {counts.breedB}, each with its own shape and colour. Within a breed, every dog has a
              different shade and pattern: no two are genetically the same. {counts.carriers0} of them
              carry <strong>one copy</strong> of a hidden disease gene. One copy does no harm, so nobody can
              tell. A dog only gets sick with <strong>two copies</strong>, one from each parent. Sick dogs
              are circled in red. Carriers get a dotted white circle here, though in real life only a DNA
              test can spot them.
            </Lv>
          </BrStep>

          <BrStep i={1} active={active === 1} stepRef={stepRef} kicker="Two dogs, one puppy" title={LABELS[1]} action={<button type="button" className="br-btn" onClick={() => api.current?.reroll()}>
              Mix another pair
            </button>}>
            <Lv
              puppy={<>Now cross the two breeds: one {counts.breedA} and one {counts.breedB}. Each dog&rsquo;s <Term id="dna">DNA</Term> is drawn as four stripes. A puppy gets each stripe from mom or dad, like flipping a coin, so it&rsquo;s a patchwork of both. It gets one copy of the disease gene from each parent too.</>}
              pro={<>A first-generation (F1) cross of the two breeds. Each dog&rsquo;s genome is drawn as four blocks. Each block, the body shape and one allele at the disease locus are inherited from either parent with probability ½ (independent assortment), so a puppy is a mosaic of both parents&rsquo; breeds.</>}
            >
              Cross the two breeds, one {counts.breedA} with one {counts.breedB}, as breeders do to make
              a Goldendoodle. Each dog&rsquo;s <Term id="dna">DNA</Term> is drawn as four stripes. A puppy gets each stripe from its
              mother or its father, at random, so it&rsquo;s a patchwork of both, and it takes after one
              parent&rsquo;s shape. It also gets one copy of the disease gene from each parent.
            </Lv>
          </BrStep>

          <BrStep i={2} active={active === 2} stepRef={stepRef} kicker="Planning a litter" title={LABELS[2]}>
            <Lv
              puppy={<>Before puppies are born, breeders can work out how <strong>inbred</strong> they would be. The score is called the <strong>COI</strong>: the chance that a puppy gets the same copy of a gene from both sides of its family, because mom and dad share an ancestor. The equation adds it up: for each ancestor mom and dad share, count the generations up to it, and halve the chance for every step. Puppies of unrelated parents score 0%, cousins&rsquo; puppies about 6%, half-brother and half-sister puppies 12.5%, and brother and sister puppies 25%. The higher the score, the more likely a puppy gets two copies of a hidden disease gene. So breeders compare possible moms and dads and pick the pair with the lowest score, to keep the breed&rsquo;s genes varied. The usual advice is to stay under 5%. In the family trees next, each puppy&rsquo;s score is in its circle.</>}
              pro={<>Wright&rsquo;s coefficient of inbreeding (<em>F</em>, or COI) is the probability that the two alleles at a locus are identical by descent. By his path method, <em>F</em> of a puppy <em>X</em> sums, over every path linking its sire and dam through a common ancestor <em>A</em>, (½)<sup><em>n</em>₁+<em>n</em>₂+1</sup>(1&nbsp;+&nbsp;<em>F</em><sub><em>A</em></sub>), where <em>n</em>₁ and <em>n</em>₂ are the generations from sire and dam up to <em>A</em>; it equals the parents&rsquo; coefficient of kinship. Unrelated parents give 0, first cousins 6.25%, half-siblings 12.5%, full siblings or parent and offspring 25%. Expected homozygosity for a rare recessive rises with <em>F</em>, so a planned mating&rsquo;s COI lets breeders rank candidate pairings and choose those that conserve genetic diversity: the usual recommendation is under 5% (not always possible in some breeds without outcrossing; the average across breeds is about 25%), backed by pedigree analyses and genetic testing. The trees that follow show each puppy&rsquo;s <em>F</em>, computed back to the founders (treated as unrelated).</>}
            >
              Breeders can work out how inbred a litter would be before it&rsquo;s born. The
              measure is the <strong>coefficient of inbreeding</strong> (COI): the chance that a puppy&rsquo;s two
              copies of a gene both come from the same ancestor, because its mother and father share one.
              The equation adds it up: for each ancestor the parents share, count the generations from each
              parent up to it, and halve the chance for every step. Unrelated parents give 0%, first
              cousins 6.25%, half-siblings 12.5%, and full siblings 25%. The higher it is, the likelier a
              hidden disease gene comes in two copies. That&rsquo;s how breeders choose between possible
              mates: they pick pairings with a low COI, which keeps a breed&rsquo;s <strong>genetic diversity</strong>.
              The usual advice is to keep it under 5%, using pedigree analyses and genetic testing. In the
              family trees that follow, each puppy&rsquo;s COI is written in its circle.
            </Lv>
          </BrStep>

          <BrStep i={3} active={active === 3} stepRef={stepRef} kicker="Making a breed, carefully" title={LABELS[3]}>
            <Lv
              puppy={<>Good breeders start with dogs from <strong>lots of unrelated families</strong>, use lots of different dads, and never let close relatives have puppies. Watch the colours flow down the family tree. Two of the first dogs carry the disease gene, but after three generations {counts.careful === 0 ? "no puppy is" : `${counts.careful} puppies are`} sick. The number in each puppy&rsquo;s circle is its <strong>COI</strong>, its inbreeding score: here, no more than {counts.carefulCoiMax}.</>}
              pro={<>Eight founders from all six families of both breeds, and each pairing is the least related one available (minimizing kinship). Two founders are carriers. With many sires and no close matings, two copies of the allele rarely meet: {counts.careful} affected in generation 3, and no inbreeding coefficient (COI, shown in each puppy&rsquo;s circle, computed back to the founders) above {counts.carefulCoiMax}.</>}
            >
              Careful breeders start from founders from <strong>many unrelated families</strong>, spread litters
              across different fathers, and avoid mating close relatives. Watch the colours flow down the
              family tree as each puppy inherits from both parents above it. Two founders carry the disease
              gene, yet after three generations {counts.careful === 0 ? "no puppy is" : `${counts.careful} of 8 puppies are`} sick.
              Each puppy&rsquo;s <strong>COI</strong> (its coefficient of inbreeding, explained above) is
              written in its circle: none is higher than {counts.carefulCoiMax}.
            </Lv>
          </BrStep>

          <BrStep i={4} active={active === 4} stepRef={stepRef} kicker="Making a breed, the risky way" title={LABELS[4]}>
            <Lv
              puppy={<>When everyone wants puppies from the same handsome dad, he ends up with far more puppies than any other dog. That&rsquo;s called the <strong>popular sire effect</strong>. Here the breed starts with just two families, and the popular dad secretly carries the disease gene. He has three of the four litters, then his son takes over. Other dads hardly get a turn. By the bottom row, {counts.sireDesc} of the 8 puppies are his great-grandchildren, and about {counts.sireShare} of their DNA comes from him. Brothers and sisters end up having puppies together, the two hidden copies meet, and {counts.risky} of the 8 puppies are sick. Their COI scores average {counts.riskyCoiAvg}.</>}
              pro={<>The <strong>popular sire effect</strong>: when one male is used far more than others, often for his looks, his genome is over-represented in the next generations, including any deleterious recessive alleles he carries, and the exclusion of other males cuts genetic diversity (effective population size falls). Here: founders from two families, the same two carriers, and a popular sire (unknowingly a carrier) who sires three of four litters, succeeded by his son. In generation 3, {counts.sireDesc} of 8 descend from him, and his expected genetic contribution averages {counts.sireShare}. Half-sib matings raise homozygosity: {counts.risky} of 8 affected, {counts.riskyCarriers} more carriers, mean <em>F</em> {counts.riskyCoiAvg} (maximum {counts.riskyCoiMax}).</>}
            >
              When one male is bred far more than any other, often because breeders all want his look, his
              genes flood the breed, hidden faults included. This is the <strong>popular
              sire effect</strong>. Other males are left out, so the breed loses diversity. Here the breed starts
              from just two families, with the same two carriers, and the popular sire is one of them without
              anyone knowing. He fathers three of the four litters, then his son takes over and does the same.
              By the last generation, {counts.sireDesc} of the 8 puppies descend from him, and on average
              about {counts.sireShare} of each one&rsquo;s DNA is his. Half-brothers and half-sisters end up
              mating, the hidden copies meet, and <strong>{counts.risky} of the 8 puppies are sick</strong>. {counts.riskyCarriers} more
              carry the gene without showing it. Their COI averages <strong>{counts.riskyCoiAvg}</strong>, as high as {counts.riskyCoiMax}.
            </Lv>
          </BrStep>

          <BrStep i={5} active={active === 5} stepRef={stepRef} kicker="Scaled up" title={LABELS[5]} action={<button type="button" className="br-btn" onClick={() => setPop(rerunPopulations())}>
              Run again
            </button>}>
            <Lv
              puppy={<>Now do it with {counts.popN} dogs for ten generations, both ways, starting with the same number of carriers. Lots of families: {counts.popCareful} sick, with an average COI of {counts.popCoiCareful}. Just a few families and a popular dad: {counts.popRisky} sick, average COI {counts.popCoiRisky}. That&rsquo;s why good breeders use lots of dads and test dogs for disease genes. See more on the <Link href="/health/">Health</Link> tab.</>}
              pro={<>{counts.popN} dogs, ten generations, equal initial carrier counts. Kinship-avoiding mating across six families: {counts.popCareful} affected, mean <em>F</em> {counts.popCoiCareful}. Three families with a popular sire siring half of each generation: {counts.popRisky} affected, mean <em>F</em> {counts.popCoiRisky}. Hence the advice to avoid overusing popular sires and to run pedigree analyses and genetic testing. More on the <Link href="/health/">Health</Link> tab.</>}
            >
              Run both ways with {counts.popN} dogs for ten generations, starting with the same number of
              carriers. Many families and many fathers: <strong>{counts.popCareful} sick</strong>, with an average COI of {counts.popCoiCareful}. Few
              families and a popular sire: <strong>{counts.popRisky} sick</strong>, average COI {counts.popCoiRisky}. That&rsquo;s why careful breeders spread litters across many
              fathers, run pedigree analyses, and test breeding dogs for known disease genes. More on
              the <Link href="/health/">Health</Link> tab.
            </Lv>
          </BrStep>
        </div>
      </main>
    </>
  );
}

type StepProps = { i: number; active: boolean; stepRef: (i: number) => (el: HTMLElement | null) => void; kicker: string; title: string; children: ReactNode; action?: ReactNode };

const BrStep = memo(function BrStep({ i, active, stepRef, kicker, title, children, action }: StepProps) {
  const ref = useMemo(() => stepRef(i), [stepRef, i]);
  return (
    <section ref={ref} data-index={i} className={`step${active ? " is-active" : ""}`} aria-labelledby={`h-br${i}`}>
      <div className="card">
        <p className="kicker">
          <PawPrint className="step-paw" />
          {kicker}
          <PawPrint className="step-paw step-paw-end" />
        </p>
        <h2 id={`h-br${i}`}>{title}</h2>
        <p>{children}</p>
        {action}
      </div>
    </section>
  );
});

// ---------- the figure ----------

type Pos = Map<string, [number, number]>;
type GSel = d3.Selection<SVGGElement, unknown, null, undefined>;

/** Pack dogs around their centres without overlapping (a static force simulation). */
function pack(dogs: Dog[], centre: (d: Dog) => [number, number], r: number): Pos {
  const nodes = dogs.map((d, i) => {
    const [x, y] = centre(d);
    // Deterministic jitter, so the same dogs always settle the same way.
    return { id: d.id, cx: x, cy: y, x: x + Math.sin(i * 12.9898) * 40, y: y + Math.cos(i * 78.233) * 40 };
  });
  d3.forceSimulation(nodes)
    .force("x", d3.forceX<(typeof nodes)[number]>((n) => n.cx).strength(0.07))
    .force("y", d3.forceY<(typeof nodes)[number]>((n) => n.cy).strength(0.07))
    .force("c", d3.forceCollide(r).iterations(2))
    .stop()
    .tick(260);
  return new Map(nodes.map((n) => [n.id, [n.x, n.y]]));
}

type Defs = d3.Selection<SVGDefsElement, unknown, null, undefined>;
/** A 6px pattern tile: a fill colour plus one mark in `ink`. */
function addPattern(defs: Defs, id: string, fill: string, mark: (typeof MARKS)[number], ink: string) {
  const p = defs.append("pattern").attr("id", id).attr("patternUnits", "userSpaceOnUse").attr("width", 6).attr("height", 6);
  p.append("rect").attr("width", 6).attr("height", 6).style("fill", fill);
  if (mark === "dots") p.append("circle").attr("cx", 3).attr("cy", 3).attr("r", 1.3).style("fill", ink);
  if (mark === "stripes") p.append("path").attr("d", "M-1,1 l2,-2 M0,6 l6,-6 M5,7 l2,-2").style("stroke", ink).attr("stroke-width", 1.4);
  if (mark === "bars") p.append("rect").attr("y", 2).attr("width", 6).attr("height", 2).style("fill", ink);
  if (mark === "hatch") p.append("path").attr("d", "M0,3 h6 M3,0 v6").style("stroke", ink).attr("stroke-width", 1.2);
  if (mark === "checks") {
    p.append("rect").attr("width", 3).attr("height", 3).style("fill", ink);
    p.append("rect").attr("x", 3).attr("y", 3).attr("width", 3).attr("height", 3).style("fill", ink);
  }
}

/** FNV-1a: a stable hash of a string. */
function hash(s: string) {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

/**
 * Blended dogs: from generation 2 on, a third of the dogs (picked by a hash of the id, so always the
 * same ones) show one colour mixed from their parents' colours instead of DNA stripes, mixed in
 * OKLCH so gold and blue make green rather than grey.
 */
const blended = (d: Dog) => d.g >= 2 && !!d.momD && !!d.dadD && hash(d.id) % 3 === 0;
/** A dog's colour as its puppies see it: its blend if blended, otherwise its most common family's colour. */
function dogColor(d: Dog): string {
  if (blended(d)) return `color-mix(in oklch, ${dogColor(d.momD!)}, ${dogColor(d.dadD!)})`;
  const n = new Map<number, number>();
  d.blocks.forEach((b) => n.set(b, (n.get(b) ?? 0) + 1));
  return LINE_COLORS[[...n].sort((a, b) => b[1] - a[1])[0][0]];
}

/**
 * Every dog's shade and mark, stripe by stripe, inherited like its DNA. Founders have one look all
 * over: in the crowd, their place among their family's dogs (so all 16 differ); elsewhere a hash of
 * the id. A puppy's stripe takes the look of the parent its DNA block came from, so most puppies
 * are a patchwork of both parents' patterns; a third of them (picked by a hash, so always the same
 * ones) take one parent's look over the whole dog. Each stripe keeps its family's colour.
 */
type Look = [number, number];
let founderVar: Map<string, Look> | null = null;
const looks = new WeakMap<Dog, Look[]>();
function looksOf(d: Dog): Look[] {
  const known = looks.get(d);
  if (known) return known;
  if (!founderVar) {
    const seen = new Map<number, number>();
    founderVar = new Map(scenario().crowd.map((f) => {
      const k = seen.get(f.blocks[0]) ?? 0;
      seen.set(f.blocks[0], k + 1);
      return [f.id, variantOf(k)];
    }));
  }
  let out: Look[];
  if (!d.momD || !d.dadD || !d.from) {
    const h = hash(d.id);
    const v = founderVar.get(d.id) ?? [h % SHADES.length, Math.floor(h / SHADES.length) % MARKS.length];
    out = d.blocks.map(() => v);
  } else {
    const parents = [looksOf(d.momD), looksOf(d.dadD)];
    const h = hash(d.id);
    if (h % 3 === 0) {
      // One parent's look over the whole puppy: that parent's look for the block it passed on first.
      const p = (h >> 2) & 1;
      const k = Math.max(0, d.from.indexOf(p));
      out = d.blocks.map(() => parents[p][k]);
    } else out = d.from.map((f, i) => parents[f][i]);
  }
  looks.set(d, out);
  return out;
}
function bandFill(d: Dog, i: number) {
  if (blended(d)) return `url(#${mixId(d)})`;
  const [sh, mk] = looksOf(d)[i];
  return `url(#br-var${d.blocks[i]}-${sh}-${mk})`;
}
/** A blended dog's own pattern id (one per dog object: "Run again" reuses ids for new dogs). */
const mixIds = new WeakMap<Dog, string>();
let mixN = 0;
function mixId(d: Dog) {
  let id = mixIds.get(d);
  if (!id) mixIds.set(d, (id = `br-mix-${mixN++}`));
  return id;
}

/** One dog: a ring around it (shown when sick or a carrier), then four stripes, one per DNA block. */
function drawDog(g: d3.Selection<SVGGElement, Dog, SVGGElement, unknown>) {
  g.classed("sick", sick).classed("carrier", carrier);
  // A blended dog's own pattern: its parents' mixed colour, with its own shade and mark.
  g.filter(blended).each(function (d) {
    const defs = d3.select(this.ownerSVGElement).select<SVGDefsElement>("defs") as unknown as Defs;
    const id = mixId(d);
    if (!defs.select(`#${id}`).empty()) return;
    // The parents' colours mixed, with the shade and mark of the look it inherits for its first stripe.
    const [sh, mk] = looksOf(d)[0];
    addPattern(defs, id, shadeOf(dogColor(d), SHADES[sh]), MARKS[mk], "rgba(0,0,0,0.38)");
  });
  // Sick dogs and carriers: an empty circle around the dog with a little room (solid white for
  // sick, dotted for carriers), over a dark halo so it also shows on the light page.
  g.append("circle").attr("class", "br-halo").attr("r", 30);
  g.append("circle").attr("class", "br-ring").attr("r", 30);
  for (let i = 0; i < 4; i++)
    g.append("text")
      .attr("class", "br-band")
      .attr("clip-path", `url(#br-band${i})`)
      .style("fill", (d) => bandFill(d, i))
      .text((d) => d.glyph);
  g.append("title").text((d) => `${d.male ? "Male" : "Female"}: ${[...new Set(d.blocks)].map((b) => LINE_NAMES[b]).join(" × ")}${sick(d) ? ": sick (two copies)" : carrier(d) ? ": carries one copy (hidden)" : ""}`);
}

const tf = (p: [number, number] | undefined, s = 1) => (p ? `translate(${p[0].toFixed(1)},${p[1].toFixed(1)}) scale(${s})` : "");

function BreedingFigure({ step, api, pop }: { step: Step; api: React.MutableRefObject<Api | null>; pop: Record<Way, Dog[]> }) {
  const host = useRef<SVGSVGElement>(null);
  const stepRef = useRef(step);
  stepRef.current = step;
  const popRef = useRef(pop);
  popRef.current = pop;

  useEffect(() => {
    const sc = scenario();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dur = (ms: number) => (still ? 0 : ms);
    const svg = d3.select(host.current!);
    svg.selectAll("*").remove();

    // Patterns: each line a colour plus marks (none, dots, stripes, checks), so no line is colour alone.
    const defs = svg.append("defs");
    LINE_COLORS.forEach((c, i) => {
      addPattern(defs as unknown as Defs, `br-line${i}`, c, "solid", "");
      const ink = LINE_TIER[i] === 2 ? "rgba(255,255,255,0.34)" : "rgba(0,0,0,0.4)";
      SHADES.forEach((s, si) => MARKS.forEach((m, mi) => addPattern(defs as unknown as Defs, `br-var${i}-${si}-${mi}`, shadeOf(c, s), m, ink)));
    });
    // Four vertical stripes of a dog's silhouette, in its own box.
    for (let i = 0; i < 4; i++)
      defs.append("clipPath").attr("id", `br-band${i}`).attr("clipPathUnits", "objectBoundingBox")
        .append("rect").attr("x", i / 4 - (i ? 0.002 : 0.5)).attr("y", -0.5).attr("width", i === 3 ? 1 : 0.252 + (i ? 0 : 0.5)).attr("height", 2);

    const crowdL: GSel = svg.append("g").attr("class", "br-crowd");
    const linksL: GSel = crowdL.append("g").attr("class", "br-pair-links");
    const dogsL: GSel = crowdL.append("g").attr("class", "br-dogs");
    const labelsL: GSel = svg.append("g").attr("class", "br-labels");
    const treeL: GSel = svg.append("g").attr("class", "br-tree");
    const eqL: GSel = svg.append("g").attr("class", "br-eq").style("opacity", 0);
    // Hovering a dog in a family tree: its paths to shared ancestors and the equation filled in.
    const traceL: GSel = svg.append("g").attr("class", "br-trace").style("opacity", 0);
    let eqH: EqHandle | null = null;
    const equation = () => (eqH ??= drawEquation(eqL, dur));

    let timers: ReturnType<typeof setTimeout>[] = [];
    const later = (ms: number, f: () => void) => timers.push(setTimeout(f, dur(ms)));
    const reset = () => {
      timers.forEach(clearTimeout);
      timers = [];
      svg.selectAll("*").interrupt();
    };

    /** Put these dogs in the crowd layer at these positions (new ones grow from `from`). */
    const setDogs = (dogs: Dog[], pos: Pos, o: { from?: (d: Dog) => [number, number] | undefined; ms?: number; scale?: (d: Dog) => number; dim?: (d: Dog) => boolean } = {}) => {
      const t = d3.transition().duration(dur(o.ms ?? 900)).ease(d3.easeCubicInOut);
      const sel = dogsL.selectAll<SVGGElement, Dog>("g.br-dog").data(dogs, (d) => d.id);
      sel.exit().interrupt().transition(t).style("opacity", 0).remove();
      const en = sel.enter().append("g").attr("class", "br-dog").style("opacity", 0)
        .attr("transform", (d) => tf(o.from?.(d) ?? pos.get(d.id), 0.2));
      drawDog(en);
      const all = en.merge(sel);
      all.interrupt().transition(t)
        .attr("transform", (d) => tf(pos.get(d.id), o.scale?.(d) ?? 1))
        .style("opacity", (d) => (o.dim?.(d) ? 0.14 : 1));
    };
    const labels = (items: { x: number; y: number; text: string; cls?: string }[]) => {
      const t = d3.transition().duration(dur(400));
      labelsL.selectAll("text").interrupt().transition(t).style("opacity", 0).remove();
      labelsL.selectAll("text.new").data(items).enter().append("text")
        .attr("class", (d) => `br-label ${d.cls ?? ""}`).attr("x", (d) => d.x).attr("y", (d) => d.y).text((d) => d.text)
        .style("opacity", 0).transition(t).delay(dur(250)).style("opacity", 1);
    };
    /** Show one layer: the crowd (true), a family tree (false) or the COI equation. */
    const layer = (which: boolean | "eq") => {
      const on = (l: GSel, v: boolean) => l.style("pointer-events", v ? "auto" : "none").transition().duration(dur(400)).style("opacity", v ? 1 : 0);
      on(crowdL, which === true);
      on(treeL, which === false);
      on(eqL, which === "eq" || which === false); // the trees keep the equation, small, in the corner
      on(traceL, which === false);
    };

    // Step 0: the founders, one cluster per line.
    // Step 0: the two breeds of the planned cross, one cluster each.
    const pairDogs = sc.crowd.filter((d) => CROSS.includes(d.blocks[0]));
    const lineCentre = (line: number): [number, number] => [line === CROSS[0] ? 290 : 710, 370];
    const crowdPos = pack(pairDogs, (d) => lineCentre(d.blocks[0]), 34);
    const lineLabels = CROSS.map((i) => ({ x: lineCentre(i)[0], y: lineCentre(i)[1] + 200, text: BREED_NAMES[i] }));
    const showCrowd = () => {
      layer(true);
      linksL.selectAll("*").remove();
      setDogs(pairDogs, crowdPos);
      labels([...lineLabels, { x: 500, y: 80, text: `${BREED_NAMES[CROSS[0]]} × ${BREED_NAMES[CROSS[1]]}`, cls: "br-head" }]);
    };

    // Step 1: one dog from each breed of the cross, and their puppy.
    let pups = 0;
    const showPair = () => {
      layer(true);
      const r = Math.random;
      const moms = pairDogs.filter((d) => !d.male);
      const mom = moms[Math.floor(r() * moms.length)];
      const dads = pairDogs.filter((d) => d.male && d.blocks[0] !== mom.blocks[0]);
      const dad = dads[Math.floor(r() * dads.length)];
      const pup = breed(mom, dad, r, `pup${pups++}`, 1);
      const pos: Pos = new Map(crowdPos);
      const A: [number, number] = [300, 300], B: [number, number] = [700, 300], P: [number, number] = [500, 590];
      pos.set(mom.id, A);
      pos.set(dad.id, B);
      pos.set(pup.id, P);
      const big = (d: Dog) => (d === mom || d === dad || d === pup ? 2.2 : 1);
      setDogs([...pairDogs, pup], pos, { scale: big, dim: (d) => big(d) === 1, from: (d) => (d === pup ? [500, 400] : undefined) });
      dogsL.selectAll<SVGGElement, Dog>("g.br-dog").filter((d) => big(d) > 1).raise();
      // The puppy waits for its parents' lines to reach it.
      dogsL.selectAll<SVGGElement, Dog>("g.br-dog").filter((d) => d === pup).interrupt().style("opacity", 0)
        .transition().delay(dur(1500)).duration(dur(600)).attr("transform", tf(P, 2.2)).style("opacity", 1);
      linksL.selectAll("*").remove();
      [[mom, A], [dad, B]].forEach(([par, at]) => {
        const [x, y] = at as [number, number];
        const path = linksL.append("path")
          .attr("d", `M${x},${y + 60} C${x},${(y + P[1]) / 2} ${P[0]},${(y + P[1]) / 2} ${P[0]},${P[1] - 66}`)
          .attr("class", "br-link")
          .style("stroke", `url(#br-line${passedLine(pup, par as Dog)})`);
        const len = (path.node() as SVGPathElement).getTotalLength();
        path.attr("stroke-dasharray", `${len} ${len}`).attr("stroke-dashoffset", len)
          .transition().delay(dur(800)).duration(dur(800)).attr("stroke-dashoffset", 0);
      });
      const names = (d: Dog) => [...new Set(d.blocks.map((b) => BREED_NAMES[b]))].join(" + ");
      labels([
        { x: A[0], y: A[1] - 90, text: `Mother · ${names(mom)}` },
        { x: B[0], y: B[1] - 90, text: `Father · ${names(dad)}` },
        { x: P[0], y: P[1] + 100, text: `Puppy · ${names(pup)}${sick(pup) ? " · sick" : carrier(pup) ? " · carries one copy" : ""}` },
      ]);
    };

    // Step 2: the COI equation, each part colour-coded, with swoopy arrows from notes to the parts.
    const showEquation = () => {
      layer("eq");
      labels([]);
      linksL.selectAll("*").remove();
      equation().expand();
    };

    // Steps 3 and 4: a family tree, generation by generation.
    const showTree = (p: Pedigree, title: string, spotlight = false) => {
      layer(false);
      labels([]);
      treeL.selectAll("*").remove();
      traceL.selectAll("*").remove();
      equation().compact();
      const xs: Pos = new Map();
      const rowY = (g: number) => 130 + g * 185;
      p.gens.forEach((gen, g) => {
        const order = g === 0 ? gen : gen.slice().sort((a, b) => ((xs.get(a.mom!)![0] + xs.get(a.dad!)![0]) - (xs.get(b.mom!)![0] + xs.get(b.dad!)![0])));
        order.forEach((d, i) => xs.set(d.id, [190 + i * 106, rowY(g)]));
      });
      treeL.append("text").attr("class", "br-label br-head").attr("x", 500).attr("y", 44).text(title).attr("data-hl", "");
      // The spotlight (risky tree): the first popular sire and every dog descended from him.
      const hl = new Set<string>();
      if (spotlight) {
        hl.add(p.gens[0][0].id);
        p.gens.slice(1).flat().forEach((d) => (hl.has(d.mom!) || hl.has(d.dad!)) && hl.add(d.id));
      }
      const byId = new Map(p.gens.flat().map((d) => [d.id, d]));
      /** The line from a parent down to its puppy. */
      const linkD = (d: Dog, par: Dog) => {
        const [x, y] = xs.get(d.id)!, [px, py] = xs.get(par.id)!;
        return `M${px},${py + 46} C${px},${(py + y) / 2} ${x},${(py + y) / 2} ${x},${y - 46}`;
      };
      const links = treeL.append("g").attr("class", "br-tree-links");
      const dogs = treeL.append("g");
      p.gens.forEach((gen, g) => {
        const t0 = g * 1500;
        const sickN = gen.filter(sick).length;
        treeL.append("text").attr("class", "br-label br-row").attr("x", 20).attr("y", rowY(g) + 4).text(g === 0 ? "Founders" : `Generation ${g}`)
          .style("opacity", 0).transition().delay(dur(t0)).duration(dur(300)).style("opacity", 1);
        treeL.append("text").attr("class", `br-label br-row br-row-n${sickN ? " has-sick" : ""}`).attr("x", 20).attr("y", rowY(g) + 24).text(`${sickN} of ${gen.length} sick`)
          .style("opacity", 0).transition().delay(dur(t0 + 900)).duration(dur(300)).style("opacity", 1);
        if (g)
          treeL.append("text").attr("class", "br-label br-row br-row-n").attr("x", 20).attr("y", rowY(g) + 42).text(`average COI ${avgPct(gen)}`)
            .style("opacity", 0).transition().delay(dur(t0 + 900)).duration(dur(300)).style("opacity", 1);
        gen.forEach((d) => {
          const [x, y] = xs.get(d.id)!;
          for (const pid of g ? [d.mom!, d.dad!] : []) {
            const par = byId.get(pid)!;
            const [px, py] = xs.get(pid)!;
            const path = links.append("path").attr("class", "br-link br-tree-link").attr("data-hl", hl.has(pid) && hl.has(d.id) ? "" : null)
              .attr("d", linkD(d, par))
              .style("stroke", `url(#br-line${passedLine(d, par)})`);
            const len = (path.node() as SVGPathElement).getTotalLength();
            path.attr("stroke-dasharray", `${len} ${len}`).attr("stroke-dashoffset", len)
              .transition().delay(dur(t0 - 700)).duration(dur(700)).attr("stroke-dashoffset", 0);
          }
          const dg = dogs.append("g").datum(d).attr("class", "br-dog br-tree-dog").attr("data-hl", hl.has(d.id) ? "" : null).attr("transform", tf([x, y], 0.3)).style("opacity", 0);
          drawDog(dg as unknown as d3.Selection<SVGGElement, Dog, SVGGElement, unknown>);
          // A wider circle in the trees, so the puppy's COI fits inside it, under the dog.
          dg.selectAll("circle").attr("r", 38);
          dg.insert("circle", ":first-child").attr("class", "br-hit").attr("r", 44); // the whole circle answers to hover, not just the dog's shape
          dg.transition().delay(dur(t0)).duration(dur(500)).attr("transform", tf([x, y], 1.1)).style("opacity", 1);
          if (g)
            dogs.append("text").attr("class", `br-label br-coi${d.coi >= 0.0625 ? " high" : ""}`).attr("data-hl", hl.has(d.id) ? "" : null).attr("x", x).attr("y", y + 34).text(pct(d.coi))
              .style("opacity", 0).transition().delay(dur(t0 + 400)).duration(dur(400)).style("opacity", 1);
          if (p.sires.has(d.id)) {
            dogs.append("text").attr("class", "br-label br-sire").attr("data-hl", "").attr("x", x).attr("y", y - 52).text("Popular sire")
              .style("opacity", 0).transition().delay(dur(t0 + 1400)).duration(dur(400)).style("opacity", 1);
          }
        });
      });
      // Hover (or focus, or tap) a dog: trace its parents' paths to each ancestor they share, and
      // plug the numbers into the equation along the bottom.
      const readout = traceL.append("text").attr("class", "br-label br-readout").attr("x", W / 2).attr("y", 768);
      const traced = traceL.append("g");
      const dogSel = dogs.selectAll<SVGGElement, Dog>("g.br-tree-dog");
      const trace = (d: Dog | null) => {
        traced.selectAll("*").remove();
        writeReadout(readout, d);
        const on = new Set<string>();
        if (d) {
          const ps = wrightPaths(d);
          on.add(d.id);
          if (d.momD && d.dadD) [d.momD, d.dadD].forEach((q) => on.add(q.id));
          // Puppy to parents: thin, neutral.
          if (d.momD && d.dadD) [d.momD, d.dadD].forEach((q) => traced.append("path").attr("class", "br-trace-link is-parent").attr("d", linkD(d, q)));
          // Each path: the father's side in n₁'s colour, the mother's side in n₂'s.
          ps.forEach((pa) => (["sire", "dam"] as const).forEach((side) => {
            const line = pa[side];
            line.forEach((q) => on.add(q.id));
            for (let i = 0; i + 1 < line.length; i++)
              traced.append("path").attr("class", "br-trace-link").attr("d", linkD(line[i], line[i + 1])).style("stroke", EQ_PARTS[side === "sire" ? "n1" : "n2"].color);
          }));
          const ring = (q: Dog, k: EqKey, r: number) => {
            const [x, y] = xs.get(q.id)!;
            traced.append("circle").attr("class", "br-trace-ring").attr("cx", x).attr("cy", y).attr("r", r).style("stroke", EQ_PARTS[k].color);
          };
          if (d.dadD) ring(d.dadD, "n1", 47);
          if (d.momD) ring(d.momD, "n2", 47);
          [...new Set(ps.map((pa) => pa.anc))].forEach((a) => ring(a, "fa", 53));
          ring(d, "fx", 47);
        }
        treeL.classed("is-tracing", !!d);
        dogSel.classed("is-on", (q) => on.has(q.id));
      };
      trace(null);
      dogSel.attr("tabindex", 0)
        .on("pointerenter focus click", (_, d) => trace(d))
        .on("pointerleave", (e: PointerEvent) => e.pointerType === "mouse" && trace(null))
        .on("blur", () => trace(null));
      if (!spotlight) return;
      // Once the tree is drawn: a dark layer over it, with the sire and his descendants lifted above.
      later(3 * 1500 + 1900, () => {
        const dim = treeL.append("rect").attr("class", "br-dim").attr("x", -40).attr("y", 0).attr("width", W + 80).attr("height", H).style("opacity", 0);
        const spot = treeL.append("g").attr("class", "br-spot");
        treeL.selectAll<SVGElement, unknown>("[data-hl]").each(function () {
          spot.node()!.appendChild(this);
        });
        const n = p.gens[3].filter((d) => hl.has(d.id)).length;
        spot.append("text").attr("class", "br-label br-spot-note").attr("x", 500).attr("y", 72)
          .text(`The popular sire and his descendants: ${n} of ${p.gens[3].length} puppies in the last generation`).style("opacity", 0)
          .transition().duration(dur(500)).style("opacity", 1);
        dim.transition().duration(dur(500)).style("opacity", 1);
      });
    };

    // Step 5: both ways scaled up, side by side.
    const showPop = () => {
      layer(true);
      linksL.selectAll("*").remove();
      const pp = popRef.current;
      const L: [number, number] = [255, 420], R: [number, number] = [745, 420];
      const all = [...pp.careful, ...pp.risky];
      const pos = pack(all, (d) => (d.id.startsWith("qc") ? L : R), 30);
      setDogs(all, pos, { ms: 1100, from: () => [500, 430] });
      const n = (xs: Dog[]) => xs.filter(sick).length;
      labels([
        { x: L[0], y: 110, text: "Many families, many fathers", cls: "br-head" },
        { x: R[0], y: 110, text: "Few families, a popular sire", cls: "br-head" },
        { x: L[0], y: 700, text: `${n(pp.careful)} of ${pp.careful.length} sick · average COI ${avgPct(pp.careful)}` },
        { x: R[0], y: 700, text: `${n(pp.risky)} of ${pp.risky.length} sick · average COI ${avgPct(pp.risky)}` },
      ]);
    };

    const show = (s: Step) => {
      reset();
      if (s === 0) showCrowd();
      else if (s === 1) showPair();
      else if (s === 2) showEquation();
      else if (s === 3) showTree(sc.tree.careful, "Many families, no close relatives");
      else if (s === 4) showTree(sc.tree.risky, "The popular sire effect", true);
      else showPop();
    };
    api.current = { show, reroll: () => stepRef.current === 1 && show(1), rerun: () => stepRef.current === 5 && show(5) };
    // Wait for the dog font, so the silhouettes (and their stripes) measure right.
    let alive = true;
    (document.fonts?.load('20px "LilPuppies"') ?? Promise.resolve()).then(() => alive && show(stepRef.current));
    return () => {
      alive = false;
      reset();
      api.current = null;
    };
  }, [api]);

  useEffect(() => {
    api.current?.show(step);
  }, [step, api]);
  useEffect(() => {
    api.current?.rerun();
  }, [pop, api]);

  return (
    <svg
      ref={host}
      className="br-svg"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={`Simulation of dogs inheriting DNA from their parents: ${LABELS[step]}. Each dog is striped in the colours of its founding families; sick dogs are circled in red, carriers in dotted white.`}
    />
  );
}

/** The equation's parts, each with its own colour, and a note on what it means. */
const EQ_PARTS = {
  fx: { color: "var(--gold)", note: ["The puppy’s COI: the chance its two", "copies of a gene are the same one"] },
  sum: { color: "var(--clade-NewWorld)", note: ["Add up every path that links", "the parents through a shared ancestor"] },
  half: { color: "var(--clade-Retriever)", note: ["Each parent passes on half its genes:", "the chance halves with every step"] },
  n1: { color: "var(--clade-AmericanTerrier)", note: ["Generations from the father", "up to the shared ancestor"] },
  n2: { color: "var(--clade-PointerSetter)", note: ["Generations from the mother", "up to the shared ancestor"] },
  fa: { color: "var(--clade-EuropeanMastiff)", note: ["The shared ancestor’s own COI:", "an inbred ancestor counts for more"] },
} as const;
type EqKey = keyof typeof EQ_PARTS;

/**
 * A swoopy arrow: a circular arc from a to b that bends by `angle` radians (positive bends
 * clockwise), after the swoopy arrows of Ian Johnson's swoopyarrows.js for d3.
 */
function swoopy(a: [number, number], b: [number, number], angle: number) {
  const [x1, y1] = a, [x2, y2] = b;
  const d = Math.hypot(x2 - x1, y2 - y1);
  const r = d / (2 * Math.sin(Math.abs(angle) / 2));
  return `M${x1.toFixed(1)},${y1.toFixed(1)} A${r.toFixed(1)},${r.toFixed(1)} 0 0,${angle > 0 ? 1 : 0} ${x2.toFixed(1)},${y2.toFixed(1)}`;
}

/**
 * Where a swoopy arrow should end so that it arrives heading straight for `centre`, `gap` short of
 * it. An arc's end tangent turns from its chord by half the bend, so the end point is found by
 * stepping back from the centre along that tangent (a few rounds, as the chord moves with it).
 */
function aimAt(from: [number, number], centre: [number, number], bend: number, gap: number): [number, number] {
  let end: [number, number] = centre;
  for (let k = 0; k < 6; k++) {
    const t = Math.atan2(end[1] - from[1], end[0] - from[0]) + bend / 2;
    end = [centre[0] - gap * Math.cos(t), centre[1] - gap * Math.sin(t)];
  }
  return end;
}

/**
 * The equation with a dog's numbers plugged in, in the parts' colours: one term per path (paths
 * with the same numbers are counted together), then the total. With no dog, a prompt to hover.
 */
function writeReadout(T: d3.Selection<SVGTextElement, unknown, null, undefined>, d: Dog | null) {
  T.selectAll("*").remove();
  T.text(null).classed("is-hint", !d || !d.momD);
  if (!d) return void T.text("Hover over any dog to plug its family into the equation");
  if (!d.momD || !d.dadD) return void T.text("A founder: founders are treated as unrelated, so their COI is 0%");
  type Tok = { t: string; k?: EqKey; sup?: boolean; it?: boolean };
  const toks: Tok[] = [{ t: "F", k: "fx", it: true }, { t: "X", k: "fx", it: true, sup: false }, { t: " = " }];
  const ps = wrightPaths(d);
  if (!ps.length) toks.push({ t: "0%", k: "fx" }, { t: "  (its parents share no ancestor in this tree)" });
  else {
    const groups = d3.groups(ps, (pa) => `${pa.n1} ${pa.n2} ${pa.anc.coi}`);
    groups.forEach(([, g], i) => {
      const pa = g[0];
      if (i) toks.push({ t: " + " });
      if (g.length > 1) toks.push({ t: `${g.length} × ` });
      toks.push({ t: "(½)", k: "half" }, { t: `${pa.n1}`, k: "n1", sup: true }, { t: "+", sup: true }, { t: `${pa.n2}`, k: "n2", sup: true }, { t: "+1", sup: true },
        { t: " (1 + " }, { t: `${parseFloat(pa.anc.coi.toFixed(4))}`, k: "fa" }, { t: ")" });
    });
    toks.push({ t: " = " }, { t: pct(d.coi), k: "fx" });
  }
  let shiftY = 0;
  toks.forEach((tk, i) => {
    const want = tk.sup ? -9 : tk.sup === false ? 5 : 0; // superscripts up, the X subscript down
    const ts = T.append("tspan").text(tk.t).attr("dy", want - shiftY);
    shiftY = want;
    if (tk.sup !== undefined) ts.attr("class", "br-readout-small");
    if (tk.k) ts.style("fill", EQ_PARTS[tk.k].color);
    if (tk.it) ts.style("font-style", "italic");
    if (i === toks.length - 1 && shiftY) T.append("tspan").attr("dy", -shiftY).text("");
  });
}

type EqHandle = { expand: () => void; compact: () => void };
/** Where the equation sits beside the family trees: small, in the top left corner. */
const EQ_SMALL = { x: 20, y: 52, k: 0.36 };

/**
 * Wright's equation, F_X = Σ (½)^(n₁+n₂+1) (1 + F_A), laid out token by token and annotated.
 * Drawn once; `expand` shows it full size with its notes and arrows (the equation step), `compact`
 * moves it to the top left corner, small and without notes (the family-tree steps).
 */
function drawEquation(L: GSel, dur: (ms: number) => number): EqHandle {
  L.selectAll("*").remove();
  const head = L.append("text").attr("class", "br-label br-head").attr("x", W / 2).attr("y", 52).text("Working out a puppy’s COI").style("opacity", 0);

  // Tokens: text, size (1 = the base size, smaller for sub- and superscripts), baseline shift, part.
  const BASE = 76;
  type Tok = { t: string; k?: EqKey; size?: number; dy?: number; italic?: boolean; gap?: number };
  const toks: Tok[] = [
    { t: "F", k: "fx", italic: true }, { t: "X", k: "fx", italic: true, size: 0.5, dy: 0.22 },
    { t: "=", gap: 0.3 },
    { t: "Σ", k: "sum", gap: 0.3, size: 1.15, dy: 0.04 },
    { t: "(½)", k: "half", gap: 0.15 },
    { t: "n", k: "n1", italic: true, size: 0.5, dy: -0.48 }, { t: "1", k: "n1", size: 0.32, dy: -0.38 },
    { t: "+", size: 0.5, dy: -0.48, gap: 0.06 },
    { t: "n", k: "n2", italic: true, size: 0.5, dy: -0.48, gap: 0.06 }, { t: "2", k: "n2", size: 0.32, dy: -0.38 },
    { t: "+ 1", size: 0.5, dy: -0.48, gap: 0.06 },
    { t: "(1 +", gap: 0.2 },
    { t: "F", k: "fa", italic: true, gap: 0.16 }, { t: "A", k: "fa", italic: true, size: 0.5, dy: 0.22 },
    { t: ")" },
  ];
  const y0 = 410;
  const eq = L.append("g").attr("class", "br-eq-line");
  let x = 0;
  const boxes: Partial<Record<EqKey, { x0: number; x1: number; y0: number; y1: number }>> = {};
  toks.forEach((tk) => {
    const fs = BASE * (tk.size ?? 1);
    x += (tk.gap ?? 0.02) * BASE;
    const el = eq.append("text").attr("class", `br-eq-t${tk.italic ? " it" : ""}`).attr("x", x).attr("y", y0 + (tk.dy ?? 0) * BASE)
      .style("font-size", `${fs}px`).text(tk.t);
    if (tk.k) el.style("fill", EQ_PARTS[tk.k].color);
    const w = (el.node() as SVGTextElement).getComputedTextLength();
    if (tk.k) {
      const b = boxes[tk.k] ?? { x0: x, x1: x + w, y0: Infinity, y1: -Infinity };
      const top = y0 + (tk.dy ?? 0) * BASE - fs * 0.72, bot = y0 + (tk.dy ?? 0) * BASE + fs * 0.12;
      boxes[tk.k] = { x0: Math.min(b.x0, x), x1: Math.max(b.x1, x + w), y0: Math.min(b.y0, top), y1: Math.max(b.y1, bot) };
    }
    x += w;
  });
  const shift = (W - x) / 2;
  const full = `translate(${shift.toFixed(1)},0) scale(1)`;
  const small = `translate(${EQ_SMALL.x},${(EQ_SMALL.y - y0 * EQ_SMALL.k).toFixed(1)}) scale(${EQ_SMALL.k})`;
  eq.attr("transform", full);
  const box = (k: EqKey) => { const b = boxes[k]!; return { cx: (b.x0 + b.x1) / 2 + shift, top: b.y0, bot: b.y1, x0: b.x0 + shift, x1: b.x1 + shift }; };

  // Notes above and below the equation, and the arrows from each note to its part.
  // Each note: where its text sits, where its arrow starts, how much the arrow bends, and how far
  // short of the part's centre the arrowhead stops.
  const notes: { k: EqKey; at: [number, number]; anchor: "start" | "middle" | "end"; from: [number, number]; bend: number; gap: number }[] = [
    { k: "fx", at: [70, 205], anchor: "start", from: [150, 252], bend: 0.7, gap: 56 },
    { k: "sum", at: [395, 160], anchor: "middle", from: [380, 212], bend: -0.5, gap: 52 },
    { k: "half", at: [700, 205], anchor: "middle", from: [596, 248], bend: -1.0, gap: 54 },
    { k: "n1", at: [400, 625], anchor: "middle", from: [455, 592], bend: -0.5, gap: 22 },
    { k: "n2", at: [660, 668], anchor: "middle", from: [610, 634], bend: 0.5, gap: 22 },
    { k: "fa", at: [900, 560], anchor: "end", from: [860, 512], bend: 0.6, gap: 50 },
  ];
  const noteGs = notes.map((n) => {
    const part = EQ_PARTS[n.k];
    const g = L.append("g").attr("class", "br-eq-note").style("opacity", 0);
    const tx = g.append("text").attr("class", "br-label br-eq-note-t").attr("x", n.at[0]).attr("y", n.at[1]).style("text-anchor", n.anchor).style("fill", part.color);
    part.note.forEach((line, li) => tx.append("tspan").attr("x", n.at[0]).attr("dy", li ? "1.25em" : 0).text(line));
    const b = box(n.k);
    const target = aimAt(n.from, [b.cx, (b.top + b.bot) / 2], n.bend, n.gap);
    const path = g.append("path").attr("class", "br-swoop").attr("d", swoopy(n.from, target, n.bend)).style("stroke", part.color).attr("marker-end", `url(#br-arrow-${n.k})`);
    const len = (path.node() as SVGPathElement).getTotalLength();
    path.attr("stroke-dasharray", `${len} ${len}`).attr("stroke-dashoffset", len);
    return { g, path, len };
  });
  // An arrowhead per colour.
  const defs = d3.select(L.node()!.ownerSVGElement!).select("defs");
  (Object.keys(EQ_PARTS) as EqKey[]).forEach((k) => {
    defs.select(`#br-arrow-${k}`).remove();
    defs.append("marker").attr("id", `br-arrow-${k}`).attr("viewBox", "0 0 10 10").attr("refX", 8).attr("refY", 5)
      .attr("markerWidth", 7).attr("markerHeight", 7).attr("orient", "auto-start-reverse")
      .append("path").attr("d", "M1,1.5 L8.5,5 L1,8.5").attr("class", "br-swoop-head").style("stroke", EQ_PARTS[k].color);
  });

  // A worked example under it all.
  const ex = L.append("text").attr("class", "br-label br-eq-ex").attr("x", W / 2).attr("y", 745)
    .text("For example, half-siblings: one generation up on each side to the parent they share, so (½)³ = 12.5%")
    .style("opacity", 0);

  const extras = () => [head, ex, ...noteGs.map((n) => n.g)];
  return {
    expand() {
      extras().forEach((e) => e.interrupt());
      eq.interrupt().transition().duration(dur(700)).ease(d3.easeCubicInOut).attr("transform", full);
      const t0 = 450;
      head.transition().delay(dur(200)).duration(dur(400)).style("opacity", 1);
      noteGs.forEach(({ g, path, len }, i) => {
        path.interrupt().attr("stroke-dashoffset", len);
        g.transition().delay(dur(t0 + i * 260)).duration(dur(400)).style("opacity", 1);
        path.transition().delay(dur(t0 + i * 260 + 150)).duration(dur(600)).ease(d3.easeCubicOut).attr("stroke-dashoffset", 0);
      });
      ex.transition().delay(dur(t0 + 6 * 260 + 300)).duration(dur(500)).style("opacity", 1);
    },
    compact() {
      extras().forEach((e) => e.interrupt().transition().duration(dur(300)).style("opacity", 0));
      eq.interrupt().transition().duration(dur(900)).ease(d3.easeCubicInOut).attr("transform", small);
    },
  };
}

/**
 * The intro's scene: a Golden Retriever nursing her puppies by the fire while a Poodle, their dad,
 * looks on (public/breeding/mom-and-pop.gif). With motion paused or reduced, a still of its first
 * frame stands in.
 */
function BreedScene() {
  const still = useMotionPaused();
  return (
    <figure className="hero-breed-scene">
      <img
        className="campfire-img"
        src={`${BASE}/breeding/mom-and-pop.${still ? "jpg" : "gif"}`}
        width={640}
        height={360}
        alt="By a log-cabin fire, a Golden Retriever lies on a blanket nursing four puppies while a cream Poodle stands nearby, looking down at them."
      />
    </figure>
  );
}
