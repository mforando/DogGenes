"use client";

import { useCallback, useRef, useState, type ReactNode } from "react";
import { useMotionPaused } from "@/lib/motion";
import { Lv } from "@/lib/readingLevel";
import { B } from "./Hints";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

type Scene = { file: string; job: string; alt: string; adult: ReactNode; puppy: ReactNode };

/** Seven breeds at seven of the jobs on this page (each breed's job is the one the page gives it). */
const SCENES: Scene[] = [
  {
    file: "herder",
    job: "Herders",
    alt: "At dusk in a hilly pasture, a shepherd with a staff gestures as a black-and-white Border Collie works a small flock of sheep.",
    adult: (
      <>
        A <B c="BORD">Border Collie</B> working sheep for a shepherd. <strong>Herders</strong> move a flock by circling,
        crouching and staring, steering the sheep wherever the shepherd wants them.
      </>
    ),
    puppy: (
      <>
        A <B c="BORD">Border Collie</B> helps a shepherd. Its job is <strong>herding</strong>: it runs around the sheep and
        stares at them to move them where the shepherd wants.
      </>
    ),
  },
  {
    file: "flock-guardian",
    job: "Flock guardians",
    alt: "On a high mountain plain below snowy peaks, a huge black-and-tan Tibetan Mastiff stands between a family and a brown bear, barking it away.",
    adult: (
      <>
        A <B c="TIBM">Tibetan Mastiff</B> standing up to a bear. <strong>Flock guardians</strong> were bred to live with
        the herds and fend off wolves, bears and other predators on their own.
      </>
    ),
    puppy: (
      <>
        A <B c="TIBM">Tibetan Mastiff</B> keeps a family safe from a bear. Its job is <strong>guarding the flock</strong>:
        these big, brave dogs live with the animals and scare wild animals away.
      </>
    ),
  },
  {
    file: "sled-dog",
    job: "Sled dogs",
    alt: "At sunset in a snowy forest, a team of grey-and-white huskies pulls a wooden sled and its fur-hooded driver across the snow.",
    adult: (
      <>
        A team of <B c="HUSK">Siberian Huskies</B> pulling a sled. <strong>Sled dogs</strong> were bred to haul people and loads over
        long distances through snow and deep cold.
      </>
    ),
    puppy: (
      <>
        <B c="HUSK">Siberian Huskies</B> pull a sled through the snow. Their job is <strong>pulling sleds</strong>: they can run
        for hours in the freezing cold.
      </>
    ),
  },
  {
    file: "scent-hound",
    job: "Scent hounds",
    alt: "On a wet city street at night, a police officer holds the long lead of a Bloodhound that sniffs along the pavement.",
    adult: (
      <>
        A <B c="BLDH">Bloodhound</B> tracking for the police. <strong>Scent hounds</strong> follow a trail by nose, often for
        hours; bloodhounds are still used to find missing people.
      </>
    ),
    puppy: (
      <>
        A <B c="BLDH">Bloodhound</B> helps a police officer. Its job is <strong>following smells</strong>: its nose can follow
        a person&rsquo;s trail for hours.
      </>
    ),
  },
  {
    file: "gun-dog",
    job: "Gun dogs",
    alt: "In a moonlit field, a white-and-black speckled English Setter walks ahead of a hunter carrying a gun.",
    adult: (
      <>
        An <B c="ESET">English Setter</B> out with a hunter. <strong>Gun dogs</strong> find birds for hunters: a setter
        sniffs one out, then freezes low to the ground to show where it&rsquo;s hiding.
      </>
    ),
    puppy: (
      <>
        An <B c="ESET">English Setter</B> goes hunting with a person. Its job is <strong>finding birds</strong>: it sniffs
        one out, then holds very still to show the hunter where it is.
      </>
    ),
  },
  {
    file: "terrier",
    job: "Ratters & terriers",
    alt: "In a sunny meadow, a small tan, black and white terrier noses into a hedgerow as rats scurry out of a nest.",
    adult: (
      <>
        A <B c="JACK">Jack Russell Terrier</B> hunting rats in a hedgerow. <strong>Ratters and terriers</strong> were bred
        to rid farms of rats and to dig foxes and badgers out of their dens.
      </>
    ),
    puppy: (
      <>
        A <B c="JACK">Jack Russell Terrier</B> hunts for rats in the bushes. Its job is <strong>catching rats</strong>:
        terriers are small, brave dogs made to chase pests out of their holes.
      </>
    ),
  },
  {
    file: "companion",
    job: "Companions",
    alt: "A Bulldog sleeps on a person's lap in a cozy room, a fire burning in the fireplace behind it.",
    adult: (
      <>
        A <B c="BULD">Bulldog</B> asleep on a lap. <strong>Companions</strong> are bred mainly to be good company. The
        Bulldog started out as a bull-baiting dog, but has been a companion for well over a century.
      </>
    ),
    puppy: (
      <>
        A <B c="BULD">Bulldog</B> naps on a lap by the fire. Its job is <strong>being a friend</strong>: companion dogs
        are made to keep people company.
      </>
    ),
  },
];

/**
 * Under the Purpose tab's intro: a carousel of seven animated scenes (public/purpose/*.gif), each
 * faded into the page like the Evolution tab's campfire scene, with a caption naming the breed and
 * its job. Only the selected job, in the middle, moves; the others sit either side as grey, faded
 * stills (their first frames). Arrows, dots, a swipe or drag, the arrow keys, or a click on a
 * neighbour change it. With motion paused or reduced, the selected job is a still too.
 */
export default function JobScenes() {
  const still = useMotionPaused();
  const [sel, setSel] = useState(0);
  const [drag, setDrag] = useState(0); // px the track has been dragged, while a drag is on
  const start = useRef<{ x: number; id: number } | null>(null);
  const moved = useRef(false); // a drag just ended: don't treat its pointer-up as a click
  const go = useCallback((i: number) => setSel(Math.max(0, Math.min(SCENES.length - 1, i))), []);

  const onDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    start.current = { x: e.clientX, id: e.pointerId };
    moved.current = false;
  };
  const onMove = (e: React.PointerEvent) => {
    const st = start.current;
    if (!st || st.id !== e.pointerId) return;
    const dx = e.clientX - st.x;
    if (!moved.current && Math.abs(dx) > 6) {
      moved.current = true;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
    if (moved.current) setDrag(dx);
  };
  const onUp = (e: React.PointerEvent) => {
    const st = start.current;
    start.current = null;
    if (!st || !moved.current) return;
    const dx = e.clientX - st.x;
    setDrag(0);
    if (dx < -50) go(sel + 1);
    else if (dx > 50) go(sel - 1);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") go(sel + 1);
    else if (e.key === "ArrowLeft") go(sel - 1);
    else return;
    e.preventDefault();
  };

  return (
    <section className="job-carousel" aria-roledescription="carousel" aria-label="Dogs at work" onKeyDown={onKey}>
      <div
        className={`job-viewport${drag ? " dragging" : ""}`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <div className="job-track" style={{ "--sel": sel, "--drag": `${drag}px` } as React.CSSProperties}>
          {SCENES.map((s, i) => {
            const on = i === sel;
            return (
              <figure
                key={s.file}
                className={`job-scene${on ? " is-selected" : ""}`}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${SCENES.length}: ${s.job}`}
                aria-current={on ? "true" : undefined}
                onClickCapture={(e) => {
                  // A drag isn't a click; a click on a neighbour selects it (its links wait until it's selected).
                  if (moved.current || !on) {
                    e.preventDefault();
                    e.stopPropagation();
                  }
                  if (!moved.current && !on) go(i);
                }}
                onFocus={() => !on && go(i)}
              >
                <img
                  className="job-scene-img"
                  src={`${BASE}/purpose/${s.file}.${on && !still ? "gif" : "jpg"}`}
                  width={640}
                  height={360}
                  alt={s.alt}
                  draggable={false}
                />
                <figcaption>
                  <Lv puppy={s.puppy}>{s.adult}</Lv>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
      <div className="job-nav">
        <button type="button" className="job-arrow" onClick={() => go(sel - 1)} disabled={sel === 0} aria-label="Previous job">
          ←
        </button>
        <div className="job-dots" role="tablist" aria-label="Jobs">
          {SCENES.map((s, i) => (
            <button
              key={s.file}
              type="button"
              role="tab"
              aria-selected={i === sel}
              aria-label={s.job}
              title={s.job}
              className={i === sel ? "on" : ""}
              onClick={() => go(i)}
            />
          ))}
        </div>
        <button type="button" className="job-arrow" onClick={() => go(sel + 1)} disabled={sel === SCENES.length - 1} aria-label="Next job">
          →
        </button>
      </div>
    </section>
  );
}
