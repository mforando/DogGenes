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
 * middle. Hover (or tap, or focus) a job, a breed or a family's band to follow its lines. In the
 * Purpose tab's scroller, `highlight` lights the job the reader is on.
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
  return { breeds, jobs, total, rOf };
}


export default function JobNetwork({ highlight = null }: { highlight?: PurposeId | null }) {
  const host = useRef<HTMLDivElement>(null);
  // The job the scroller is on: lit while nothing is hovered, and again once a hover ends.
  const highlightRef = useRef(highlight);
  highlightRef.current = highlight;
  const api = useRef<{ rest: () => void; hovering: () => boolean; legend: (fam: string | null, at?: DOMRect, touch?: boolean) => void } | null>(null);
  // Phones: the names around the ring would be too small to read, so the chart zooms to the ring
  // and leaves them out; a tap on a dot or a job names it.
  const narrow = useMedia("(max-width: 640px)");

  useEffect(() => {
    const el = host.current!;
    const { breeds, jobs, total, rOf } = layout();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const jobOf = new Map(jobs.map((j) => [j.id, j]));
    const famName = (f: string) => FAMILIES.find((x) => x.id === f)?.name ?? "No family";
    /** A band's name: its family, or for a breed in no family group, the breed. */
    const famLabel = (bs: Breed[]) => (bs[0].fam === "_none" ? `${bs[0].name} (no family group)` : `${famName(bs[0].fam)} family`);
    /** A family's jobs with how many of its breeds do each, most first. */
    const famJobs = (bs: Breed[]) => d3.rollups(bs, (v) => v.length, (b) => b.job).sort((a, b) => b[1] - a[1]);

    const legend = el.parentElement?.querySelector<HTMLUListElement>(".jn-legend") ?? null;
    const svg = d3
      .select(el)
      .append("svg")
      .attr("viewBox", narrow ? `${C - R - 16} ${C - R - 16} ${2 * (R + 16)} ${2 * (R + 16)}` : `0 0 ${S} ${S}`)
      .classed("jn-narrow", narrow)
      // Desktop: the drawing sits at the top of its box (level with the first step), not centred in it.
      .attr("preserveAspectRatio", narrow ? "xMidYMid meet" : "xMidYMin meet")
      .attr("role", "group")
      .attr("aria-label", `Network of ${jobs.length} dog jobs and ${breeds.length} breeds. Breeds sit on a ring in family-tree order; each job is a circle sized by its number of breeds, linked to each of its breeds.`);
    const tip = d3.select(el).append("div").attr("class", "tip").attr("role", "status");

    // Family arcs just outside the breeds' dots: the families of the tree, in its order.
    const step = (Math.PI * 2) / total;
    // Breeds in no family group are each a group of their own (they sit apart on the ring).
    const famKey = (b: Breed) => (b.fam === "_none" ? `_none:${b.code}` : b.fam);
    const fams = d3.groups(breeds, famKey);
    const arc = d3.arc<{ a0: number; a1: number }>().innerRadius(R + 7).outerRadius(R + 10).startAngle((d) => d.a0).endAngle((d) => d.a1);
    const famArc = ([, bs]: [string, Breed[]]) => ({ a0: bs[0].a + Math.PI / 2 - step * 0.4, a1: bs[bs.length - 1].a + Math.PI / 2 + step * 0.4 });
    const bands = svg
      .append("g")
      .attr("class", "jn-fams")
      .attr("transform", `translate(${C},${C})`)
      .selectAll("path")
      .data(fams)
      .join("path")
      .attr("d", (d) => arc(famArc(d)))
      .style("fill", ([, bs]) => cladeVar(bs[0].fam === "_none" ? null : bs[0].fam, bs[0].code));

    // Links, edge-bundled: each job's lines to one family run together to a hub just inside that
    // family's stretch of the ring, then fan out to its breeds (a bundle curve through job edge, hub
    // and breed). The hub sits at the family's middle angle.
    const hubOf = new Map(
      fams.map(([f, bs]) => {
        const a = Math.atan2(d3.mean(bs, (b) => Math.sin(b.a))!, d3.mean(bs, (b) => Math.cos(b.a))!);
        return [f, { x: C + (R - 62) * Math.cos(a), y: C + (R - 62) * Math.sin(a) }];
      }),
    );
    const bundle = d3.line<[number, number]>().curve(d3.curveBundle.beta(0.85));
    /** A breed's line, starting at the edge of its job's circle at radius r. */
    const linkD = (b: Breed, r: number) => {
      const j = jobOf.get(b.job)!;
      const h = hubOf.get(famKey(b))!;
      const dx = h.x - j.x!, dy = h.y - j.y!, d = Math.hypot(dx, dy) || 1;
      const start: [number, number] = [j.x! + (dx / d) * r, j.y! + (dy / d) * r];
      const end: [number, number] = [C + (R - 5) * Math.cos(b.a), C + (R - 5) * Math.sin(b.a)];
      return bundle([start, [h.x, h.y], end]);
    };
    const linksBase = svg.append("g").attr("class", "jn-links");
    const links = linksBase
      .selectAll("path")
      .data(breeds)
      .join("path")
      .attr("d", (b) => linkD(b, jobOf.get(b.job)!.r))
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

    // A wider, invisible target over each family's band (drawn over the breeds' targets, which
    // keep the dots and names either side of it).
    const hitArc = d3.arc<{ a0: number; a1: number }>().innerRadius(R + 4).outerRadius(R + 15).startAngle((d) => d.a0).endAngle((d) => d.a1);
    const famHits = svg
      .append("g")
      .attr("class", "jn-fam-hits")
      .attr("transform", `translate(${C},${C})`)
      .selectAll("path")
      .data(fams)
      .join("path")
      .attr("class", "jn-fam-hit")
      .attr("d", (d) => hitArc(famArc(d)))
      .attr("tabindex", 0)
      .attr("role", "button")
      .attr("aria-label", ([, bs]) => `${famLabel(bs)}: ${bs.length} breeds; ${famJobs(bs).map(([j, n]) => `${jobOf.get(j)!.name} ${n}`).join(", ")}`);

    // Jobs: a circle per job, its name inside.
    const jobsBase = svg.append("g").attr("class", "jn-jobs");
    const jobG = jobsBase
      .selectAll("g")
      .data(jobs)
      .join("g")
      .attr("class", "jn-job")
      .attr("transform", (j) => `translate(${j.x},${j.y})`)
      .attr("tabindex", 0)
      .attr("role", "button")
      .attr("aria-label", (j) => `${j.name}: ${j.n} breeds in ${j.families} ${j.families === 1 ? "family" : "families"}`);
    jobG.append("circle").attr("r", (j) => j.r);
    // Each job keeps the name it has at full size; when a family hover shrinks its circle too small
    // for that name, the name moves just below the circle instead of being swapped for a shorter one.
    const fullName = (j: Job) => (j.r > 46 ? j.name.replace(" & ancient types", "").replace(", draft & rescue", " & draft") : j.short);
    const jobLabel = jobG.append("text").attr("class", "jn-job-name").attr("dy", "0.35em").text(fullName);
    const textW = new Map<PurposeId, number>();
    jobLabel.each(function (j) {
      textW.set(j.id, (this as SVGTextElement).getComputedTextLength());
    });
    const label = (sel: d3.Selection<SVGTextElement, Job, SVGGElement, unknown>, r: (j: Job) => number) => {
      const out = (j: Job) => r(j) < j.r && textW.get(j.id)! > 2 * r(j) - 10;
      sel.classed("outside", out).attr("y", (j) => (out(j) ? r(j) + 15 : 0));
    };

    // The dark layer over the inner circle while a breed or a family is hovered: what it takes in
    // (its lines and jobs) is lifted above it, everything else stays underneath.
    svg.append("circle").attr("class", "jn-overlay").attr("cx", C).attr("cy", C).attr("r", R - 6);
    const linksTop = svg.append("g").attr("class", "jn-links jn-links-top");
    const jobsTop = svg.append("g").attr("class", "jn-jobs jn-jobs-top");

    /** Resize the jobs (null: back to their full counts), moving their lines' ends with them. */
    let sized: Map<PurposeId, number> | null = null;
    const resize = (counts: Map<PurposeId, number> | null) => {
      if (!counts && !sized) return;
      sized = counts;
      const r = (j: Job) => (counts?.has(j.id) ? Math.max(8, rOf(counts.get(j.id)!)) : j.r);
      const t = d3.transition().duration(still ? 0 : 280).ease(d3.easeCubicOut);
      jobG.select("circle").transition(t).attr("r", (j) => r(j as Job));
      label(jobLabel, r);
      links.transition(t).attr("d", (b) => linkD(b, r(jobOf.get(b.job)!)));
    };

    // Hover: light up one job's (or one breed's) lines, breeds and job; dim the rest.
    const breedLine = (n: number) => `${n} breed${n === 1 ? "" : "s"}`;
    /** Light up one job, one breed or one family: the breeds it takes in, their lines and their jobs. */
    const focus = (job: PurposeId | null, code: string | null, fam: string | null = null, step = false) => {
      // The scroller's job (no hover): the other jobs, their lines and their breeds are hidden.
      svg.classed("jn-step", step && !!job);
      const inFam = (b: Breed) => (fam === "_none" ? b.fam === "_none" : famKey(b) === fam);
      const lit = (b: Breed) => (fam ? inFam(b) : code ? b.code === code : b.job === job);
      const litBreeds = breeds.filter((b) => (job || code || fam) && lit(b));
      const litJobs = new Set(litBreeds.map((b) => b.job));
      // A job hovered: the rest fade. A breed or a family hovered: the dark layer covers the rest.
      const dark = !!(code || fam);
      svg.classed("jn-focus", !!job).classed("jn-dark", dark).classed("jn-any", !!(job || code || fam));
      links.classed("on", lit).each(function (b) {
        (dark && lit(b) ? linksTop : linksBase).node()!.appendChild(this as SVGPathElement);
      });
      breedG.classed("on", lit);
      jobG.classed("on", (j) => litJobs.has(j.id)).each(function (j) {
        (dark && litJobs.has(j.id) ? jobsTop : jobsBase).node()!.appendChild(this as SVGGElement);
      });
      bands.classed("on", ([f]) => breeds.some((b) => famKey(b) === f && lit(b)));
      // The legend lights the families of whatever is lit.
      const litFams = new Set(litBreeds.map((b) => b.fam));
      legend?.querySelectorAll("li").forEach((li) => li.classList.toggle("on", litFams.has(li.dataset.fam!)));
      legend?.classList.toggle("lit", litFams.size > 0);
      // A family hovered: its jobs take the size of that family's count alone.
      resize(fam ? new Map(d3.rollups(litBreeds, (v) => v.length, (b) => b.job)) : null);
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
    let hovering = false;
    /** Back to the scroller's job (or to nothing) once a hover ends. */
    const rest = () => focus(highlightRef.current, null, null, true);
    // The legend: a family's name does what its band does (the tooltip sits to the name's left).
    let touched = false;
    const legendHover = (fam: string | null, at?: DOMRect, touch = false) => {
      if (!fam) {
        if (!touched) clear();
        return;
      }
      touched = touch;
      showFam([fam, breeds.filter((b) => b.fam === fam)]);
      if (at) {
        const t = tip.classed("on", true).node() as HTMLElement;
        place({ clientX: at.left - t.offsetWidth - 28, clientY: at.top - 10 });
      }
    };
    api.current = { rest, hovering: () => hovering, legend: legendHover };
    const showJob = (j: Job) => {
      hovering = true;
      focus(j.id, null);
      tip.html(`<strong>${j.name}</strong><div class="tip-sub">${breedLine(j.n)} in ${j.families} ${j.families === 1 ? "family" : "families"}</div>`);
    };
    const showBreed = (b: Breed) => {
      hovering = true;
      focus(null, b.code);
      tip.html(`<strong>${b.name}</strong><div class="tip-sub">${b.fam === "_none" ? "No family group" : `${famName(b.fam)} family`} · ${jobOf.get(b.job)!.name}</div>`);
    };
    const showFam = ([f, bs]: [string, Breed[]]) => {
      hovering = true;
      focus(null, null, f);
      const list = famJobs(bs).map(([j, n]) => `${jobOf.get(j)!.name} ${n}`).join(" · ");
      tip.html(`<strong>${f === "_none" ? "No family group" : famLabel(bs)}</strong><div class="tip-sub">${breedLine(bs.length)}: ${list}</div>`);
    };
    const clear = () => {
      hovering = false;
      rest();
      tip.classed("on", false);
    };
    // A touch "leaves" as soon as the finger lifts: keep what it tapped until the next tap elsewhere.
    const leave = (ev: PointerEvent) => {
      if (ev.pointerType !== "touch") clear();
    };
    const outside = (ev: PointerEvent) => {
      const t = ev.target as Element;
      if (!t.closest?.(".jn-job, .jn-breed, .jn-fam-hit, .jn-legend li")) {
        touched = false;
        clear();
      }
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
    famHits
      .on("pointerenter", (ev, d) => { showFam(d); place(ev); })
      .on("pointermove", (ev) => place(ev))
      .on("pointerleave", leave)
      .on("focus", function (_, d) {
        showFam(d);
        const r = (this as SVGPathElement).getBoundingClientRect();
        place({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 });
      })
      .on("blur", clear);

    rest();

    // Fit the drawing tightly to what it shows (desktop): the ring and every name, measured once the
    // label font has loaded. The box then takes that shape, so no side is padded for another side's
    // longer names.
    let alive = true;
    const fit = () => {
      if (!alive) return;
      if (narrow) {
        el.style.aspectRatio = "";
        return;
      }
      const node = svg.node()!;
      const inv = node.getScreenCTM()?.inverse();
      if (!inv) return;
      let x0 = C - R - 16, y0 = C - R - 16, x1 = C + R + 16, y1 = C + R + 16;
      const pt = node.createSVGPoint();
      breedG.select<SVGTextElement>("text").each(function () {
        const r = this.getBoundingClientRect();
        for (const [cx, cy] of [[r.left, r.top], [r.right, r.bottom]]) {
          pt.x = cx;
          pt.y = cy;
          const q = pt.matrixTransform(inv);
          x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y);
        }
      });
      const pad = 4;
      x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
      svg.attr("viewBox", `${x0} ${y0} ${x1 - x0} ${y1 - y0}`);
      el.style.aspectRatio = `${x1 - x0} / ${y1 - y0}`;
      // The scroller sizes the network's column from its shape and the legend's width (large
      // screens: the network is as tall as the screen, and the steps take whatever width is left).
      const scroller = el.closest<HTMLElement>(".job-scrolly");
      scroller?.style.setProperty("--jn-ar", String((x1 - x0) / (y1 - y0)));
      if (legend) scroller?.style.setProperty("--jn-leg", `${Math.ceil(legend.offsetWidth)}px`);
    };
    fit();
    document.fonts?.ready.then(fit);

    return () => {
      alive = false;
      api.current = null;
      document.removeEventListener("pointerdown", outside);
      svg.remove();
      tip.remove();
    };
  }, [narrow]);

  // The scroller moved to another job: light it, unless the reader is hovering something.
  useEffect(() => {
    if (api.current && !api.current.hovering()) api.current.rest();
  }, [highlight]);

  return (
    <div className="job-network-wrap">
      <div ref={host} className="job-network" />
      {/* Desktop only: the families' colours, in the ring's clockwise order from the top. Hover (or
          focus) a family to light it up, as its band on the ring does. */}
      <ul className="jn-legend" aria-label="Family colours">
        {FAMILIES.map((f) => (
          <li
            key={f.id}
            data-fam={f.id}
            tabIndex={0}
            role="button"
            aria-label={`${f.id === "_none" ? "Breeds in no family group" : `${f.name} family`}: show its breeds and their jobs`}
            onPointerEnter={(e) => api.current?.legend(f.id, e.currentTarget.getBoundingClientRect(), e.pointerType === "touch")}
            onPointerLeave={(e) => e.pointerType !== "touch" && api.current?.legend(null)}
            onFocus={(e) => api.current?.legend(f.id, e.currentTarget.getBoundingClientRect())}
            onBlur={() => api.current?.legend(null)}
          >
            <i style={{ background: cladeVar(f.id === "_none" ? null : f.id) }} aria-hidden="true" />
            {f.id === "_none" ? "No family group" : f.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
