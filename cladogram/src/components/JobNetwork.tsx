"use client";

import { useEffect, useRef } from "react";
import * as d3 from "d3";
import { data, ringOrder } from "@/lib/tree";
import { cladeVar } from "@/lib/palette";
import { FAMILIES, PURPOSES, SUMMARIES, familyOf, type PurposeId } from "@/lib/purpose";
import { useMedia } from "./shared";

/**
 * Jobs and breeds as a network (after the New York Times' "How World Cup players are connected",
 * 2014): every breed sits on an outer ring in the circular family tree's order, coloured by its
 * family, and every job is a circle inside the ring, sized by its number of breeds, with a line to
 * each of its breeds. A force layout pulls each job toward its breeds, so a job bred within one
 * family sits near that part of the ring and a job spread across many families lands near the
 * middle. Hover (or tap, or focus) a job or a breed to follow its lines.
 *
 * The layout is worked out once, up front (no animation); a hover only switches classes.
 */

const S = 1000; // viewBox size
const C = S / 2;
const R = 318; // the breeds' ring
const GAP = 1.4; // extra slots of space between neighbouring families on the ring

/** Each breed's place in the circular family tree's leaf order (its first appearance). */
const RING_INDEX = new Map<string, number>();
ringOrder.forEach((c, i) => {
  if (!RING_INDEX.has(c)) RING_INDEX.set(c, i);
});

type Breed = { code: string; name: string; fam: string; job: PurposeId; a: number; x: number; y: number };
type Job = d3.SimulationNodeDatum & { id: PurposeId; name: string; short: string; n: number; r: number; families: number; codes: string[] };

function layout() {
  // Breeds in ring order, family by family, with a small gap between families.
  // SUMMARIES lists each job's breeds in ring order; merge them back into one ring order.
  const list = SUMMARIES.flatMap((s) => s.codes.map((c) => ({ c, job: s.id })));
  const ringCodes = [...list].sort((a, b) => RING_INDEX.get(a.c)! - RING_INDEX.get(b.c)!);
  let slot = 0;
  let prev = "";
  const slots: number[] = [];
  for (const { c } of ringCodes) {
    const f = familyOf(c);
    if (prev && f !== prev) slot += GAP;
    slots.push(slot);
    slot += 1;
    prev = f;
  }
  const total = slot + GAP; // the gap between the last family and the first
  const breeds: Breed[] = ringCodes.map(({ c, job }, i) => {
    const a = (slots[i] / total) * Math.PI * 2 - Math.PI / 2; // start at the top, go clockwise
    return { code: c, name: data.breeds[c]?.name ?? c, fam: familyOf(c), job, a, x: C + R * Math.cos(a), y: C + R * Math.sin(a) };
  });
  const byCode = new Map(breeds.map((b) => [b.code, b]));

  const maxN = Math.max(...SUMMARIES.map((s) => s.codes.length));
  const rOf = d3.scaleSqrt().domain([0, maxN]).range([0, 74]);
  const jobs: Job[] = SUMMARIES.map((s) => {
    const p = PURPOSES.find((x) => x.id === s.id)!;
    // Start each job at the average position of its breeds (pulled in from the ring).
    const mx = d3.mean(s.codes, (c) => byCode.get(c)!.x)!;
    const my = d3.mean(s.codes, (c) => byCode.get(c)!.y)!;
    return { id: s.id, name: p.name, short: p.short, n: s.codes.length, r: rOf(s.codes.length), families: s.families.length, codes: s.codes, x: mx, y: my };
  });
  // Each job is pulled toward its breeds' average position (pulled a little inward), kept off the
  // other jobs and inside the ring.
  const target = new Map(jobs.map((j) => [j.id, { x: C + (j.x! - C) * 0.82, y: C + (j.y! - C) * 0.82 }]));
  const sim = d3
    .forceSimulation(jobs)
    .force("x", d3.forceX<Job>((j) => target.get(j.id)!.x).strength(0.12))
    .force("y", d3.forceY<Job>((j) => target.get(j.id)!.y).strength(0.12))
    .force("collide", d3.forceCollide<Job>((j) => j.r + 10).strength(1).iterations(3))
    .stop();
  for (let i = 0; i < 400; i++) {
    sim.tick();
    for (const j of jobs) {
      // Keep the whole circle inside the ring, clear of the breeds' dots.
      const dx = j.x! - C, dy = j.y! - C;
      const d = Math.hypot(dx, dy), max = R - j.r - 26;
      if (d > max) {
        j.x = C + (dx / d) * max;
        j.y = C + (dy / d) * max;
      }
    }
  }
  return { breeds, jobs, total };
}


export default function JobNetwork() {
  const host = useRef<HTMLDivElement>(null);
  // Phones: the names around the ring would be too small to read, so the chart zooms to the ring
  // and leaves them out; a tap on a dot or a job names it.
  const narrow = useMedia("(max-width: 640px)");

  useEffect(() => {
    const el = host.current!;
    const { breeds, jobs, total } = layout();
    const jobOf = new Map(jobs.map((j) => [j.id, j]));
    const famName = (f: string) => FAMILIES.find((x) => x.id === f)?.name ?? "No family";

    const svg = d3
      .select(el)
      .append("svg")
      .attr("viewBox", narrow ? `${C - R - 16} ${C - R - 16} ${2 * (R + 16)} ${2 * (R + 16)}` : `0 0 ${S} ${S}`)
      .classed("jn-narrow", narrow)
      .attr("role", "group")
      .attr("aria-label", `Network of ${jobs.length} dog jobs and ${breeds.length} breeds. Breeds sit on a ring in family-tree order; each job is a circle sized by its number of breeds, linked to each of its breeds.`);
    const tip = d3.select(el).append("div").attr("class", "tip").attr("role", "status");

    // Family arcs just outside the breeds' dots: the families of the tree, in its order.
    const step = (Math.PI * 2) / total;
    const fams = d3.groups(breeds, (b) => b.fam);
    const arc = d3.arc<{ a0: number; a1: number }>().innerRadius(R + 7).outerRadius(R + 10).startAngle((d) => d.a0).endAngle((d) => d.a1);
    svg
      .append("g")
      .attr("class", "jn-fams")
      .attr("transform", `translate(${C},${C})`)
      .selectAll("path")
      .data(fams)
      .join("path")
      .attr("d", ([, bs]) => arc({ a0: bs[0].a + Math.PI / 2 - step * 0.4, a1: bs[bs.length - 1].a + Math.PI / 2 + step * 0.4 }))
      .style("fill", ([f, bs]) => cladeVar(f === "_none" ? null : f, bs[0].code));

    // Links: from each job's edge to each of its breeds.
    const links = svg
      .append("g")
      .attr("class", "jn-links")
      .selectAll("line")
      .data(breeds)
      .join("line")
      .each(function (b) {
        const j = jobOf.get(b.job)!;
        const dx = b.x - j.x!, dy = b.y - j.y!, d = Math.hypot(dx, dy) || 1;
        d3.select(this)
          .attr("x1", j.x! + (dx / d) * j.r)
          .attr("y1", j.y! + (dy / d) * j.r)
          .attr("x2", b.x - (dx / d) * 4)
          .attr("y2", b.y - (dy / d) * 4);
      })
      .style("stroke", (b) => cladeVar(b.fam === "_none" ? null : b.fam, b.code));

    // Breeds: a dot on the ring and the name outside it, reading outward.
    const breedG = svg
      .append("g")
      .attr("class", "jn-breeds")
      .selectAll("g")
      .data(breeds)
      .join("g")
      .attr("class", "jn-breed");
    breedG
      .append("circle")
      .attr("cx", (b) => b.x)
      .attr("cy", (b) => b.y)
      .attr("r", 4)
      .style("fill", (b) => cladeVar(b.fam === "_none" ? null : b.fam, b.code));
    breedG
      .append("text")
      .attr("class", "jn-name")
      .attr("transform", (b) => {
        const deg = (b.a * 180) / Math.PI;
        const flip = Math.cos(b.a) < 0;
        const x = C + (R + 16) * Math.cos(b.a), y = C + (R + 16) * Math.sin(b.a);
        return `translate(${x},${y}) rotate(${flip ? deg + 180 : deg})`;
      })
      .attr("text-anchor", (b) => (Math.cos(b.a) < 0 ? "end" : "start"))
      .attr("dy", "0.33em")
      .text((b) => b.name);
    // A wider, invisible target over each breed's dot and name.
    breedG
      .append("path")
      .attr("class", "jn-hit")
      .attr("d", (b) => {
        const a0 = b.a - step * 0.5, a1 = b.a + step * 0.5, r0 = R - 8, r1 = R + 150;
        const p = (r: number, a: number) => `${C + r * Math.cos(a)},${C + r * Math.sin(a)}`;
        return `M${p(r0, a0)}L${p(r1, a0)}L${p(r1, a1)}L${p(r0, a1)}Z`;
      });

    // Jobs: a circle per job, its short name and number of breeds inside.
    const jobG = svg
      .append("g")
      .attr("class", "jn-jobs")
      .selectAll("g")
      .data(jobs)
      .join("g")
      .attr("class", "jn-job")
      .attr("transform", (j) => `translate(${j.x},${j.y})`)
      .attr("tabindex", 0)
      .attr("role", "button")
      .attr("aria-label", (j) => `${j.name}: ${j.n} breeds in ${j.families} ${j.families === 1 ? "family" : "families"}`);
    jobG.append("circle").attr("r", (j) => j.r);
    jobG
      .append("text")
      .attr("class", "jn-job-name")
      .attr("dy", (j) => (j.r > 34 ? "-0.15em" : "0.35em"))
      .text((j) => (j.r > 46 ? j.name.replace(" & ancient types", "").replace(", draft & rescue", " & draft") : j.short));
    jobG
      .filter((j) => j.r > 34)
      .append("text")
      .attr("class", "jn-job-n")
      .attr("dy", "1.15em")
      .text((j) => j.n);

    // Hover: light up one job's (or one breed's) lines, breeds and job; dim the rest.
    const breedLine = (n: number) => `${n} breed${n === 1 ? "" : "s"}`;
    const focus = (job: PurposeId | null, code: string | null) => {
      svg.classed("jn-focus", !!(job || code));
      links.classed("on", (b) => (code ? b.code === code : b.job === job));
      breedG.classed("on", (b) => (code ? b.code === code : b.job === job));
      jobG.classed("on", (j) => j.id === (code ? breeds.find((b) => b.code === code)!.job : job));
    };
    const place = (ev: { clientX: number; clientY: number }) => {
      tip.classed("on", true);
      const box = el.getBoundingClientRect();
      const t = tip.node() as HTMLElement;
      const maxX = Math.min(box.width, window.innerWidth - box.left) - t.offsetWidth - 8;
      tip
        .style("left", `${Math.max(-box.left + 8, Math.min(ev.clientX - box.left + 14, maxX))}px`)
        .style("top", `${ev.clientY - box.top + 14}px`);
    };
    const showJob = (j: Job) => {
      focus(j.id, null);
      tip.html(`<strong>${j.name}</strong><div class="tip-sub">${breedLine(j.n)} in ${j.families} ${j.families === 1 ? "family" : "families"}</div>`);
    };
    const showBreed = (b: Breed) => {
      focus(null, b.code);
      tip.html(`<strong>${b.name}</strong><div class="tip-sub">${famName(b.fam)} family · ${jobOf.get(b.job)!.name}</div>`);
    };
    const clear = () => {
      focus(null, null);
      tip.classed("on", false);
    };
    // A touch "leaves" as soon as the finger lifts: keep what it tapped until the next tap elsewhere.
    const leave = (ev: PointerEvent) => {
      if (ev.pointerType !== "touch") clear();
    };
    const outside = (ev: PointerEvent) => {
      const t = ev.target as Element;
      if (!t.closest?.(".jn-job, .jn-breed")) clear();
    };
    document.addEventListener("pointerdown", outside);
    jobG
      .on("pointerenter", (ev, j) => { showJob(j); place(ev); })
      .on("pointermove", (ev) => place(ev))
      .on("pointerleave", leave)
      .on("focus", function (_, j) {
        showJob(j);
        const r = (this as SVGGElement).getBoundingClientRect();
        place({ clientX: r.right - 10, clientY: r.top + r.height / 2 });
      })
      .on("blur", clear);
    breedG
      .on("pointerenter", (ev, b) => { showBreed(b); place(ev); })
      .on("pointermove", (ev) => place(ev))
      .on("pointerleave", leave);

    return () => {
      document.removeEventListener("pointerdown", outside);
      svg.remove();
      tip.remove();
    };
  }, [narrow]);

  return <div ref={host} className="job-network" />;
}
