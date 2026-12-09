"use client";

import { Fragment } from "react";
import { useUrlState } from "@/lib/urlState";
import Link from "next/link";
import OUTLINES from "@/data/aboutOutlines.json";
import { breedPath, hasBreedPage } from "@/lib/breedLinks";
import { cladeVar } from "@/lib/palette";
import { puppyGlyph } from "@/lib/puppyGlyph";
import { data } from "@/lib/tree";
import { useActiveStep } from "./shared";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/**
 * A photo in public/about/: the dog cut out of its background. William's photo is his whole pack
 * (`under`), with him drawn again on top so the glow and outline pick out just him.
 */
export type AboutPhoto = {
  file: string;
  alt: string;
  caption: string;
  under?: string;
};
/**
 * A dog's breed: study breed codes, one per part of a mix; a part that's one of several breeds is
 * a list of them ("Redbone Coonhound or Rhodesian Ridgeback"). A breed outside the study is named
 * here and drawn with a stand-in breed's dog (`lookalike`).
 */
export type OtherBreed = { name: string; lookalike: string };
export type BreedPart = string | string[] | OtherBreed;
/**
 * A dog in the laptop "scene" (AboutScene): its picture's height as a share of the scene's (the
 * dogs stand in a row on one ground line, spread across the page), and where its breed label goes.
 */
export type ScenePlace = {
  h: number;
  label: "right" | "left" | "below" | "above";
  labelAt?: number;
};
export type AboutDog = {
  name: string;
  photo: AboutPhoto;
  breeds?: BreedPart[];
  scene: ScenePlace;
};
type Outline = {
  w: number;
  h: number;
  scale: number;
  margin: number;
  d: string;
};

/**
 * The About page's dogs as a small scroller: the photos stay put on the left (on top, on phones)
 * and cross-fade to whichever dog's text is passing the middle of the screen on the right.
 */
export default function AboutScroller({ dogs }: { dogs: AboutDog[] }) {
  const { active, stepRef } = useActiveStep();
  return (
    <div className="about-scroller">
      <div className="about-stage" aria-hidden>
        {dogs.map(({ name, photo }, i) => (
          <div key={name} className={`about-frame${i === active ? " on" : ""}`}>
            <DogPhoto p={photo} id={`s-${name.toLowerCase()}`} />
          </div>
        ))}
      </div>
      <ol className="about-steps">
        {dogs.map(({ name, photo, breeds }, i) => (
          <li
            key={name}
            ref={stepRef(i)}
            data-index={i}
            className={i === active ? "on" : undefined}
          >
            <h3>{name}</h3>
            <p>{photo.caption}</p>
            {breeds && <Breeds parts={breeds} />}
            {/* The photo for screen readers, beside its text (the stage on the left is hidden from them). */}
            <span className="sr-only">Photo: {photo.alt}.</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/**
 * Laptops: every dog on screen at once, standing in a row across the full page width. Hovering
 * (or tabbing to) a dog brings it forward, fades the others and shows its name large in the
 * corner; each dog has its breeds' LilPuppies dogs and names beside it.
 */
export function AboutScene({ dogs }: { dogs: AboutDog[] }) {
  // ?dog=<name>: the dog highlighted (hovered, or opened from a shared link).
  const [on, setOn] = useUrlState<string | null>("dog", null, (raw) => (dogs.some((d) => d.name === raw) ? raw : undefined), (v) => v ?? "");
  const dog = dogs.find((d) => d.name === on);
  return (
    <div className={`about-scene${on ? " has-on" : ""}`}>
      <div className="about-scene-name" aria-live="polite">
        {dog ? (
          <>
            <p className="about-scene-big">{dog.name}</p>
            <p className="about-scene-cap">{dog.photo.caption}</p>
          </>
        ) : (
          <p className="about-scene-hint">Hover over a dog to meet them.</p>
        )}
      </div>
      {dogs.map((d) => {
        const sc = d.scene;
        return (
          <div
            key={d.name}
            className={`about-dog${on === d.name ? " on" : ""} label-${sc.label}`}
            style={{ height: `calc(var(--scene-h) * ${sc.h})`, aspectRatio: aspect(d.photo) }}
            tabIndex={0}
            role="group"
            aria-label={`${d.name}: ${d.photo.alt}`}
            onFocus={() => setOn(d.name)}
            onBlur={() => setOn(null)}
          >
            <DogPhoto p={d.photo} id={`c-${d.name.toLowerCase()}`} onHit={(hit) => setOn(hit ? d.name : null)} />
            {d.breeds && (
              <div className="about-dog-label" style={sc.labelAt != null ? { top: `${sc.labelAt * 100}%` } : undefined}>
                <Breeds parts={d.breeds} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** A photo's width over its height, as drawn (outline margin included). */
const aspect = (p: AboutPhoto) => {
  const o = (OUTLINES as Record<string, Outline>)[p.under ?? p.file];
  return `${o.w + 2 * o.margin} / ${o.h + 2 * o.margin}`;
};

/** A dog's breed or mix: each breed's LilPuppies dog (in its family's color) and name. */
function Breeds({ parts }: { parts: BreedPart[] }) {
  const mix = parts.length > 1;
  const other = (b: OtherBreed) => (
    <span className="about-breed" key={b.name}>
      <span
        className="about-breed-dog"
        style={{ color: cladeVar(null) }}
        aria-hidden
      >
        {puppyGlyph(b.lookalike)}
      </span>
      {b.name}
    </span>
  );
  const one = (code: string) => {
    const b = data.breeds[code];
    const g = puppyGlyph(code);
    const name = hasBreedPage(code) ? (
      <Link href={breedPath(code)}>{b.name}</Link>
    ) : (
      b.name
    );
    return (
      <span className="about-breed" key={code}>
        {g && (
          <span
            className="about-breed-dog"
            style={{ color: cladeVar(b.clade, code) }}
            aria-hidden
          >
            {g}
          </span>
        )}
        {name}
      </span>
    );
  };
  return (
    <>
      <p className="about-breeds">
        <span className="about-breeds-k">{mix ? "Mix" : "Purebred"}</span>
        {parts.map((p, i) => (
          <Fragment key={i}>
            {i > 0 && <span className="about-breeds-j"> + </span>}
            {Array.isArray(p) ? (
              <span className="about-breed-alt">
                {p.map((c, k) => (
                  <Fragment key={c}>
                    {k > 0 && <span className="about-breeds-j"> or </span>}
                    {one(c)}
                  </Fragment>
                ))}
              </span>
            ) : typeof p === "object" ? (
              other(p)
            ) : (
              one(p)
            )}
          </Fragment>
        ))}
      </p>
    </>
  );
}

/** One dog: the photo (over its pack, for William), a soft glow, then the outline on top. */
function DogPhoto({ p, id, onHit }: { p: AboutPhoto; id: string; onHit?: (hit: boolean) => void }) {
  const {
    w,
    h,
    scale: s,
    margin: m,
    d,
  } = (OUTLINES as Record<string, Outline>)[p.under ?? p.file];
  const src = (f: string) => `${BASE}/about/${f}`;
  return (
    <svg
      className="about-photo"
      viewBox={`${-m} ${-m} ${w + 2 * m} ${h + 2 * m}`}
      width={Math.round((w + 2 * m) * s)}
      height={Math.round((h + 2 * m) * s)}
    >
      <defs>
        <filter id={`glow-${id}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={5 / s} />
        </filter>
      </defs>
      {p.under && <image href={src(p.under)} width={w} height={h} />}
      <path
        className="about-glow"
        d={d}
        strokeWidth={9 / s}
        filter={`url(#glow-${id})`}
      />
      <image href={src(p.file)} width={w} height={h} />
      <path className="about-line" d={d} strokeWidth={1.6 / s} />
      {/* The scene's hover target: the dog's own outline, not its whole picture. */}
      {onHit && <path className="about-hit" d={d} onPointerEnter={() => onHit(true)} onPointerLeave={() => onHit(false)} />}
    </svg>
  );
}
