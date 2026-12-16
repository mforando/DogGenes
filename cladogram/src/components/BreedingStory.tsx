"use client";

import Link from "next/link";
import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as d3 from "d3";
import { SiteNav, useActiveStep } from "./shared";
import PawPrint from "./PawPrint";
import { Lv } from "@/lib/readingLevel";
import { Term } from "./Hints";
import { BREEDS, breed, carrier, passedLine, rerunPopulations, scenario, sick, type Dog, type Pedigree, type Way } from "@/lib/breeding";

/**
 * The Breeding tab: how a puppy mixes its parents, and how the way a breed is founded decides how
 * often a hidden disease turns up. A scroller: on the right, pinned, a crowd of LilPuppies dogs
 * packed by a force simulation (each dog painted in four stripes, one per DNA block, in its
 * founding breeds' colours and patterns), and family trees whose lines carry the parents' colours
 * down to the puppies. Sick dogs (two copies of the disease gene) are outlined in white.
 */

const W = 1000;
const H = 800;
/** The six founding breeds: colours from the site's validated family palette, plus a pattern each, so no breed relies on colour alone. */
const LINE_COLORS = ["NewWorld", "Alpine", "Hungarian", "SmallSpitz", "Mediterranean", "Drover"].map((c) => `var(--clade-${c})`);
const LINE_NAMES = BREEDS.map((b) => b.name);
const MARKS = ["solid", "dots", "stripes", "checks", "bars", "hatch"] as const;

type Step = 0 | 1 | 2 | 3 | 4 | 5 | 6;
const STEPS = 7;
const LABELS = ["Every colour is a breed", "A puppy is a mix of its parents", "Generation after generation", "Many breeds, no close relatives", "Few breeds and a popular sire", "The coefficient of inbreeding", "Sixty dogs, ten generations"];
/** A COI as a percentage: exact values (6.25%) for single dogs, one decimal for averages. */
const pct = (x: number) => `${parseFloat((x * 100).toFixed(2))}%`;
const avgPct = (xs: Dog[]) => `${parseFloat(((100 * xs.reduce((a, d) => a + d.coi, 0)) / Math.max(1, xs.length)).toFixed(1))}%`;

type Api = { show: (s: Step) => void; reroll: () => void; replay: () => void; rerun: () => void };

export default function BreedingStory() {
  const { active, stepRef } = useActiveStep();
  const sc = useMemo(() => scenario(), []);
  const [pop, setPop] = useState(sc.pop);
  const api = useRef<Api | null>(null);
  const counts = {
    crowd: sc.crowd.length,
    carriers0: sc.crowd.filter(carrier).length,
    mixSick: sc.mix[sc.mix.length - 1].filter(sick).length,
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
    riskySickCoi: avgPct(sc.tree.risky.gens[3].filter(sick)),
    riskyWellCoi: avgPct(sc.tree.risky.gens[3].filter((d) => !sick(d))),
    popCoiCareful: avgPct(pop.careful),
    popCoiRisky: avgPct(pop.risky),
  };

  return (
    <>
      <SiteNav />
      <div className="purpose purpose-intro">
        <header className="pairs-head">
          <p className="eyebrow">How breeds are made</p>
          <h1>How a dog breed is made</h1>
          <p className="pairs-lede">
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
                  two founding regimes (many breeds with kinship-avoiding pairings versus few breeds with a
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
          <p className="pairs-tip">
            A simplified simulation, not real dog DNA: four blocks of DNA and one hidden disease gene per dog.
          </p>
        </header>
      </div>

      <main className="scrolly br-scrolly">
        <div className="figure">
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {`Step ${active + 1} of ${STEPS}: ${LABELS[active]}.`}
          </p>
          <div className="figure-stage br-stage">
            <BreedingFigure step={active as Step} api={api} pop={pop} />
            <ul className="br-legend" aria-label="Key">
              {BREEDS.map((b, i) => (
                <li key={b.code}>
                  <svg viewBox="0 0 24 24" aria-hidden>
                    <text x="12" y="12" className="br-key-dog" style={{ fill: `url(#br-line${i})` }}>
                      {b.glyph}
                    </text>
                  </svg>
                  {b.name}
                </li>
              ))}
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
          <BrStep i={0} active={active === 0} stepRef={stepRef} kicker="Meet the dogs" title={LABELS[0]} action={<button type="button" className="br-btn" onClick={() => api.current?.reroll()}>
              Mix another pair
            </button>}>
            <Lv
              puppy={<>Here are {counts.crowd} dogs from six breeds. Each breed has its own shape, colour and pattern. A few dogs secretly carry <strong>one copy</strong> of a disease gene. One copy is fine. A dog only gets sick with <strong>two copies</strong>, one from mom and one from dad. Sick dogs get a white outline, and carriers a dotted one (in real life you can&rsquo;t see them).</>}
              pro={<>{counts.crowd} founders from six breeds, each a silhouette, a colour and a pattern. {counts.carriers0} are heterozygous carriers of a recessive disease allele; carriers are phenotypically normal, so selection can&rsquo;t see them. Affected (homozygous) dogs are outlined in white, carriers in dotted white, which breeders can only see with a DNA test.</>}
            >
              Here are {counts.crowd} dogs from six breeds, each with its own shape, colour and
              pattern. {counts.carriers0} of them carry <strong>one copy</strong> of a hidden disease gene. One copy
              does no harm, so nobody can tell. A dog only gets sick with <strong>two copies</strong>, one from each
              parent. Sick dogs are outlined in white. Carriers get a dotted outline here, though in real
              life only a DNA test can spot them.
            </Lv>
          </BrStep>

          <BrStep i={1} active={active === 1} stepRef={stepRef} kicker="Two dogs, one puppy" title={LABELS[1]}>
            <Lv
              puppy={<>Each dog&rsquo;s <Term id="dna">DNA</Term> is drawn as four stripes. A puppy gets each stripe from mom or dad, like flipping a coin, so it&rsquo;s a patchwork of both. It gets one copy of the disease gene from each parent too.</>}
              pro={<>Each dog&rsquo;s genome is drawn as four blocks. Each block, the body shape and one allele at the disease locus are inherited from either parent with probability ½ (independent assortment), so a puppy is a mosaic of both parents&rsquo; breeds.</>}
            >
              Each dog&rsquo;s <Term id="dna">DNA</Term> is drawn as four stripes. A puppy gets each stripe from its
              mother or its father, at random, so it&rsquo;s a patchwork of both, and it takes after one
              parent&rsquo;s shape. It also gets one copy of the disease gene from each parent.
            </Lv>
          </BrStep>

          <BrStep i={2} active={active === 2} stepRef={stepRef} kicker="Mixing" title={LABELS[2]} action={<button type="button" className="br-btn" onClick={() => api.current?.replay()}>
              Replay
            </button>}>
            <Lv
              puppy={<>Now let all the dogs pick partners at random for five generations. The breeds blend into patchwork mutts. Two carriers hardly ever meet, so sick puppies stay rare: {counts.mixSick} in the last generation.</>}
              pro={<>Five generations of random mating at constant size. The breeds admix into mosaics, and with the disease allele at low frequency, homozygotes stay rare (about <em>q</em>²): {counts.mixSick} affected of {counts.crowd} in generation 5.</>}
            >
              Now let all {counts.crowd} dogs mate at random for five generations. The breeds blend into
              patchwork mixes. The disease gene stays rare, so two carriers seldom meet: {counts.mixSick} of {counts.crowd} dogs
              in the last generation {counts.mixSick === 1 ? "is" : "are"} sick.
            </Lv>
          </BrStep>

          <BrStep i={3} active={active === 3} stepRef={stepRef} kicker="Making a breed, carefully" title={LABELS[3]} action={<button
              type="button"
              className="br-btn"
              onClick={() => {
                setPop(rerunPopulations());
              }}
            >
              Run again
            </button>}>
            <Lv
              puppy={<>Good breeders start with dogs from <strong>lots of breeds</strong>, use lots of different dads, and never let close relatives have puppies. Watch the colours flow down the family tree. Two of the first dogs carry the disease gene, but after three generations {counts.careful === 0 ? "no puppy is" : `${counts.careful} puppies are`} sick. The number under each puppy is its <strong>COI</strong>, a score for how inbred it is: here, no more than {counts.carefulCoiMax}.</>}
              pro={<>Eight founders from all six breeds, and each pairing is the least related one available (minimizing kinship). Two founders are carriers. With many sires and no close matings, two copies of the allele rarely meet: {counts.careful} affected in generation 3, and no inbreeding coefficient (COI, shown under each puppy, computed back to the founders) above {counts.carefulCoiMax}.</>}
            >
              Careful breeders start from founders from <strong>many breeds</strong>, spread litters
              across different fathers, and avoid mating close relatives. Watch the colours flow down the
              family tree as each puppy inherits from both parents above it. Two founders carry the disease
              gene, yet after three generations {counts.careful === 0 ? "no puppy is" : `${counts.careful} of 8 puppies are`} sick.
              Each puppy&rsquo;s <strong>COI</strong> (its coefficient of inbreeding, more on that below) is
              written under it: none is higher than {counts.carefulCoiMax}.
            </Lv>
          </BrStep>

          <BrStep i={4} active={active === 4} stepRef={stepRef} kicker="Making a breed, the risky way" title={LABELS[4]}>
            <Lv
              puppy={<>This breed starts with just <strong>two breeds</strong>, and the same two carriers. One handsome dad has most of the puppies, then his son takes over. Brothers and sisters end up having puppies together, the two hidden copies meet, and {counts.risky} of the 8 puppies at the bottom are sick. Their COI scores average {counts.riskyCoiAvg}.</>}
              pro={<>Founders from two breeds, the same two carriers, and a popular sire (unknowingly a carrier) who sires three of four litters, succeeded by his son. Half-sib matings raise homozygosity: {counts.risky} of 8 affected in generation 3, {counts.riskyCarriers} more are carriers, and mean <em>F</em> is {counts.riskyCoiAvg} (maximum {counts.riskyCoiMax}).</>}
            >
              This breed starts from just <strong>two breeds</strong>, with the same two carriers. One
              father, picked for his looks, sires most of the litters, and then his son takes over. Half-brothers
              and half-sisters end up mating, the hidden copies meet, and {counts.risky} of the 8 puppies in the
              last generation are sick. {counts.riskyCarriers} more carry the gene without showing it. Their COI
              averages <strong>{counts.riskyCoiAvg}</strong>, as high as {counts.riskyCoiMax}.
            </Lv>
          </BrStep>

          <BrStep i={5} active={active === 5} stepRef={stepRef} kicker="Measuring it" title={LABELS[5]}>
            <Lv
              puppy={<>Breeders can score how inbred a puppy will be before it&rsquo;s born. The score is called the <strong>COI</strong>. Puppies of parents who aren&rsquo;t related score 0%. Cousins&rsquo; puppies score about 6%, half-brother and half-sister puppies 12.5%, and brother and sister puppies 25%. The higher the score, the more likely a puppy gets two copies of a hidden disease gene. Good breeders check the family tree, test the parents&rsquo; DNA, and try to keep the score under 5%. Here are the last puppies from both breeds: the careful breed&rsquo;s all score {counts.carefulCoiMax === "0%" ? "0%" : `${counts.carefulCoiMax} or less`}, and the risky breed&rsquo;s sick puppies score highest.</>}
              pro={<>Wright&rsquo;s coefficient of inbreeding (<em>F</em>, or COI) is the probability that the two alleles at a locus are identical by descent. It equals the parents&rsquo; coefficient of kinship: 0 for unrelated parents, 6.25% for first cousins, 12.5% for half-siblings and 25% for full siblings or parent and offspring. Expected homozygosity for a rare recessive rises with <em>F</em>, so the usual recommendation in dog breeding is to keep the COI under 5% (not always possible in some breeds without outcrossing; the average across dog breeds is about 25%), backed by pedigree analyses and genetic testing, and to avoid close matings and overused sires. Generation 3 of the two breeds: careful, at most {counts.carefulCoiMax}; risky, mean {counts.riskyCoiAvg}, with affected puppies at a mean of {counts.riskySickCoi} versus {counts.riskyWellCoi} for the rest. COIs here are computed back to the founders, treated as unrelated.</>}
            >
              The <strong>coefficient of inbreeding</strong> (COI) is the chance that a puppy&rsquo;s two copies
              of a gene both come from the same ancestor. Unrelated parents give 0%, first cousins 6.25%,
              half-siblings 12.5%, and full siblings (or a parent and its puppy) 25%. The higher it is,
              the likelier a hidden disease gene comes in two copies. The usual advice for dog breeders is
              to keep the COI under 5%, using pedigree analyses and genetic testing. The careful breed&rsquo;s last puppies
              score {counts.carefulCoiMax === "0%" ? "0%" : `${counts.carefulCoiMax} at most`}; the risky breed&rsquo;s average {counts.riskyCoiAvg}, and its sick
              puppies {counts.riskySickCoi}.
            </Lv>
          </BrStep>

          <BrStep i={6} active={active === 6} stepRef={stepRef} kicker="Scaled up" title={LABELS[6]}>
            <Lv
              puppy={<>Now do it with {counts.popN} dogs for ten generations, both ways, starting with the same number of carriers. Lots of breeds: {counts.popCareful} sick, with an average COI of {counts.popCoiCareful}. Just a few breeds and a popular dad: {counts.popRisky} sick, average COI {counts.popCoiRisky}. That&rsquo;s why good breeders use lots of dads and test dogs for disease genes. See more on the <Link href="/health/">Health</Link> tab.</>}
              pro={<>{counts.popN} dogs, ten generations, equal initial carrier counts. Kinship-avoiding mating across six breeds: {counts.popCareful} affected, mean <em>F</em> {counts.popCoiCareful}. Three breeds with a popular sire siring half of each generation: {counts.popRisky} affected, mean <em>F</em> {counts.popCoiRisky}. Hence the advice to avoid overusing popular sires and to run pedigree analyses and genetic testing. More on the <Link href="/health/">Health</Link> tab.</>}
            >
              Run both ways with {counts.popN} dogs for ten generations, starting with the same number of
              carriers. Many breeds and many fathers: <strong>{counts.popCareful} sick</strong>, with an average COI of {counts.popCoiCareful}. Few
              breeds and a popular sire: <strong>{counts.popRisky} sick</strong>, average COI {counts.popCoiRisky}. That&rsquo;s why careful breeders spread litters across many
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

/** One dog: a dark halo and a white ring (shown when sick), then four stripes, one per DNA block. */
function drawDog(g: d3.Selection<SVGGElement, Dog, SVGGElement, unknown>) {
  g.classed("sick", sick).classed("carrier", carrier);
  g.append("text").attr("class", "br-halo").text((d) => d.glyph);
  g.append("text").attr("class", "br-ring").text((d) => d.glyph);
  for (let i = 0; i < 4; i++)
    g.append("text")
      .attr("class", "br-band")
      .attr("clip-path", `url(#br-band${i})`)
      .style("fill", (d) => `url(#br-line${d.blocks[i]})`)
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
      const p = defs.append("pattern").attr("id", `br-line${i}`).attr("patternUnits", "userSpaceOnUse").attr("width", 6).attr("height", 6);
      p.append("rect").attr("width", 6).attr("height", 6).style("fill", c);
      const mark = MARKS[i % 4];
      const ink = "rgba(0,0,0,0.42)";
      if (mark === "dots") p.append("circle").attr("cx", 3).attr("cy", 3).attr("r", 1.3).style("fill", ink);
      if (mark === "stripes") p.append("path").attr("d", "M-1,1 l2,-2 M0,6 l6,-6 M5,7 l2,-2").style("stroke", ink).attr("stroke-width", 1.4);
      if (mark === "bars") p.append("rect").attr("y", 2).attr("width", 6).attr("height", 2).style("fill", ink);
      if (mark === "hatch") p.append("path").attr("d", "M0,3 h6 M3,0 v6").style("stroke", ink).attr("stroke-width", 1.2);
      if (mark === "checks") {
        p.append("rect").attr("width", 3).attr("height", 3).style("fill", ink);
        p.append("rect").attr("x", 3).attr("y", 3).attr("width", 3).attr("height", 3).style("fill", ink);
      }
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
    const scaleL: GSel = svg.append("g").attr("class", "br-scale").style("opacity", 0);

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
      en.merge(sel).interrupt().transition(t)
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
    /** Show one layer: the crowd (true), a family tree (false) or the COI scale. */
    const layer = (which: boolean | "scale") => {
      const on = (l: GSel, v: boolean) => l.style("pointer-events", v ? "auto" : "none").transition().duration(dur(400)).style("opacity", v ? 1 : 0);
      on(crowdL, which === true);
      on(treeL, which === false);
      on(scaleL, which === "scale");
    };

    // Step 0: the founders, one cluster per line.
    const lineCentre = (line: number): [number, number] => [190 + (line % 3) * 310, 230 + Math.floor(line / 3) * 340];
    const crowdPos = pack(sc.crowd, (d) => lineCentre(d.blocks[0]), 25);
    const lineLabels = LINE_NAMES.map((n, i) => ({ x: lineCentre(i)[0], y: lineCentre(i)[1] + 160, text: n }));
    const showCrowd = () => {
      layer(true);
      linksL.selectAll("*").remove();
      setDogs(sc.crowd, crowdPos);
      labels(lineLabels);
    };

    // Step 1: two dogs from different lines, and their puppy.
    let pups = 0;
    const showPair = () => {
      layer(true);
      const r = Math.random;
      const moms = sc.crowd.filter((d) => !d.male);
      const mom = moms[Math.floor(r() * moms.length)];
      const dads = sc.crowd.filter((d) => d.male && d.blocks[0] !== mom.blocks[0]);
      const dad = dads[Math.floor(r() * dads.length)];
      const pup = breed(mom, dad, r, `pup${pups++}`, 1);
      const pos: Pos = new Map(crowdPos);
      const A: [number, number] = [300, 300], B: [number, number] = [700, 300], P: [number, number] = [500, 590];
      pos.set(mom.id, A);
      pos.set(dad.id, B);
      pos.set(pup.id, P);
      const big = (d: Dog) => (d === mom || d === dad || d === pup ? 2.2 : 1);
      setDogs([...sc.crowd, pup], pos, { scale: big, dim: (d) => big(d) === 1, from: (d) => (d === pup ? [500, 400] : undefined) });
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
      const names = (d: Dog) => [...new Set(d.blocks)].map((b) => LINE_NAMES[b]).join(" + ");
      labels([
        { x: A[0], y: A[1] - 90, text: `Mother · ${names(mom)}` },
        { x: B[0], y: B[1] - 90, text: `Father · ${names(dad)}` },
        { x: P[0], y: P[1] + 100, text: `Puppy · ${names(pup)}${sick(pup) ? " · sick" : carrier(pup) ? " · carries one copy" : ""}` },
      ]);
    };

    // Step 2: five generations of random mating, one every 1.3 seconds.
    const blob = (d: Dog): [number, number] => [500, 400 + (d.male ? 0 : 0)];
    const mixPos = sc.mix.map((gen) => pack(gen, blob, 25));
    const showMix = () => {
      layer(true);
      linksL.selectAll("*").remove();
      const at = (g: number) => {
        const gen = sc.mix[g];
        const prev = mixPos[g - 1];
        setDogs(gen, mixPos[g], { from: (d) => (d.mom ? prev?.get(d.mom) : undefined), ms: 1000 });
        labels([{ x: 500, y: 70, text: g === 0 ? "The founders" : `Generation ${g} of 5 · ${gen.filter(sick).length} of ${gen.length} sick`, cls: "br-head" }]);
      };
      if (still) return at(5);
      at(0);
      for (let g = 1; g <= 5; g++) later(g * 1300, () => at(g));
    };

    // Steps 3 and 4: a family tree, generation by generation.
    const showTree = (p: Pedigree, title: string) => {
      layer(false);
      labels([]);
      treeL.selectAll("*").remove();
      const xs: Pos = new Map();
      const rowY = (g: number) => 130 + g * 185;
      p.gens.forEach((gen, g) => {
        const order = g === 0 ? gen : gen.slice().sort((a, b) => ((xs.get(a.mom!)![0] + xs.get(a.dad!)![0]) - (xs.get(b.mom!)![0] + xs.get(b.dad!)![0])));
        order.forEach((d, i) => xs.set(d.id, [190 + i * 106, rowY(g)]));
      });
      treeL.append("text").attr("class", "br-label br-head").attr("x", 500).attr("y", 44).text(title);
      const byId = new Map(p.gens.flat().map((d) => [d.id, d]));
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
            const path = links.append("path").attr("class", "br-link br-tree-link")
              .attr("d", `M${px},${py + (g > 1 ? 42 : 26)} C${px},${(py + y) / 2} ${x},${(py + y) / 2} ${x},${y - 28}`)
              .style("stroke", `url(#br-line${passedLine(d, par)})`);
            const len = (path.node() as SVGPathElement).getTotalLength();
            path.attr("stroke-dasharray", `${len} ${len}`).attr("stroke-dashoffset", len)
              .transition().delay(dur(t0 - 700)).duration(dur(700)).attr("stroke-dashoffset", 0);
          }
          const dg = dogs.append("g").datum(d).attr("class", "br-dog br-tree-dog").attr("transform", tf([x, y], 0.3)).style("opacity", 0);
          drawDog(dg as unknown as d3.Selection<SVGGElement, Dog, SVGGElement, unknown>);
          dg.transition().delay(dur(t0)).duration(dur(500)).attr("transform", tf([x, y], 1.1)).style("opacity", 1);
          if (g)
            dogs.append("text").attr("class", `br-label br-coi${d.coi >= 0.0625 ? " high" : ""}`).attr("x", x).attr("y", y + 33).text(pct(d.coi))
              .style("opacity", 0).transition().delay(dur(t0 + 400)).duration(dur(400)).style("opacity", 1);
          if (p.sires.has(d.id)) {
            dogs.append("text").attr("class", "br-label br-sire").attr("x", x).attr("y", y - 34).text("Popular sire")
              .style("opacity", 0).transition().delay(dur(t0 + 1400)).duration(dur(400)).style("opacity", 1);
          }
        });
      });
    };

    // Step 5: the COI scale, with both breeds' last puppies placed on it.
    const showScale = () => {
      layer("scale");
      labels([]);
      scaleL.selectAll("*").remove();
      const x0 = 250, x1 = 950, max = 0.3;
      const x = (v: number) => x0 + (v / max) * (x1 - x0);
      const top = 150, bottom = 640;
      scaleL.append("text").attr("class", "br-label br-head").attr("x", 600).attr("y", 44).text("Coefficient of inbreeding (COI)");
      // The guideline zone: keep a litter's COI low, under about 5%.
      scaleL.append("rect").attr("class", "br-guide").attr("x", x(0)).attr("y", top).attr("width", x(0.05) - x(0)).attr("height", bottom - top);
      scaleL.append("text").attr("class", "br-label br-guide-t").attr("x", x(0) + 6).attr("y", bottom + 26).text("Recommended for dog breeding: under 5%");
      // Reference matings.
      const refs: [number, string, string][] = [[0, "Unrelated parents", "0%"], [0.0625, "First cousins", "6.25%"], [0.125, "Half-siblings", "12.5%"], [0.25, "Full siblings, or parent × puppy", "25%"]];
      refs.forEach(([v, name, val]) => {
        scaleL.append("line").attr("class", "br-ref").attr("x1", x(v)).attr("x2", x(v)).attr("y1", top - 4).attr("y2", bottom);
        const anchor = v === 0 ? "start" : v === 0.25 ? "middle" : "middle";
        scaleL.append("text").attr("class", "br-label br-ref-t").attr("x", x(v) + (v === 0 ? 4 : 0)).attr("y", top - 36).attr("text-anchor", anchor).text(name);
        scaleL.append("text").attr("class", "br-label br-ref-v").attr("x", x(v) + (v === 0 ? 4 : 0)).attr("y", top - 16).attr("text-anchor", anchor).text(val);
      });
      // The axis.
      scaleL.append("line").attr("class", "br-axis").attr("x1", x0).attr("x2", x1).attr("y1", bottom).attr("y2", bottom);
      [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3].forEach((v) =>
        scaleL.append("text").attr("class", "br-label br-tick").attr("x", x(v)).attr("y", bottom + 50).text(`${Math.round(v * 100)}%`));
      // Each breed's generation-3 puppies, in a block at their COI.
      const rows: [Way, number, string][] = [["careful", 300, "Careful breed"], ["risky", 500, "Risky breed"]];
      rows.forEach(([way, y, name], k) => {
        scaleL.append("text").attr("class", "br-label br-row").attr("x", 20).attr("y", y + 5).text(name);
        scaleL.append("text").attr("class", "br-label br-row br-row-n").attr("x", 20).attr("y", y + 25).text("Generation 3 puppies");
        const pups = sc.tree[way].gens[3];
        const groups = d3.groups(pups, (d) => d.coi);
        groups.forEach(([v, ds]) => {
          const cols = Math.min(ds.length, 2);
          ds.forEach((d, i) => {
            const c = i % cols, r = Math.floor(i / cols);
            const px = x(v) + (c - (cols - 1) / 2) * 38 + (v === 0 ? ((cols - 1) / 2) * 38 + 18 : 0);
            const py = y + (r - (Math.ceil(ds.length / cols) - 1) / 2) * 40;
            const dg = scaleL.append("g").datum(d).attr("class", "br-dog").attr("transform", tf([px, py], 0.3)).style("opacity", 0);
            drawDog(dg as unknown as d3.Selection<SVGGElement, Dog, SVGGElement, unknown>);
            dg.transition().delay(dur(300 + k * 700 + i * 60)).duration(dur(500)).attr("transform", tf([px, py], 1.05)).style("opacity", 1);
          });
        });
      });
    };

    // Step 6: both ways scaled up, side by side.
    const showPop = () => {
      layer(true);
      linksL.selectAll("*").remove();
      const pp = popRef.current;
      const L: [number, number] = [255, 420], R: [number, number] = [745, 420];
      const all = [...pp.careful, ...pp.risky];
      const pos = pack(all, (d) => (d.id.startsWith("qc") ? L : R), 24);
      setDogs(all, pos, { ms: 1100, from: () => [500, 430] });
      const n = (xs: Dog[]) => xs.filter(sick).length;
      labels([
        { x: L[0], y: 110, text: "Many breeds, many fathers", cls: "br-head" },
        { x: R[0], y: 110, text: "Few breeds, a popular sire", cls: "br-head" },
        { x: L[0], y: 700, text: `${n(pp.careful)} of ${pp.careful.length} sick · average COI ${avgPct(pp.careful)}` },
        { x: R[0], y: 700, text: `${n(pp.risky)} of ${pp.risky.length} sick · average COI ${avgPct(pp.risky)}` },
      ]);
    };

    const show = (s: Step) => {
      reset();
      if (s === 0) showCrowd();
      else if (s === 1) showPair();
      else if (s === 2) showMix();
      else if (s === 3) showTree(sc.tree.careful, "Many breeds, no close relatives");
      else if (s === 4) showTree(sc.tree.risky, "Two breeds and a popular sire");
      else if (s === 5) showScale();
      else showPop();
    };
    api.current = { show, reroll: () => stepRef.current === 1 && show(1), replay: () => stepRef.current === 2 && show(2), rerun: () => stepRef.current === 6 && show(6) };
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
      aria-label={`Simulation of dogs inheriting DNA from their parents: ${LABELS[step]}. Each dog is striped in the colours of its founding breeds; sick dogs are outlined in white, carriers in dotted white.`}
    />
  );
}
