"use client";

import { useEffect, useRef, useState } from "react";
import faces from "@/data/faces.json";
import { motionPaused, useMotionPaused } from "@/lib/motion";
import { puppyGlyph } from "@/lib/puppyGlyph";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Each face's breed code, for its LilPuppies dog beside the name. */
const CODE: Record<string, string> = {
  "Grey wolf": "WOLF",
  "Golden Retriever": "GOLD",
  "German Shepherd": "GSD",
  "Siberian Husky": "HUSK",
  Beagle: "BEAG",
  Pug: "PUG",
  "Border Collie": "BORD",
  Boxer: "BOX",
  "Pembroke Welsh Corgi": "PEMB",
  Rottweiler: "ROTT",
  "Bernese Mountain Dog": "BMD",
};

/**
 * The one face named at time t, and how visible its name is. Mid-morph the old name fades out
 * over the first half and the new one fades in over the second, so only one breed shows at once.
 */
function labelAt(t: number): { name: string; opacity: number } {
  const segs = faces.segments;
  let i = 0;
  while (i + 1 < segs.length && segs[i + 1].start <= t) i++;
  const s = segs[i];
  if (s.kind === "hold") return { name: s.name, opacity: 1 };
  const from = segs[(i - 1 + segs.length) % segs.length].name;
  const end = i + 1 < segs.length ? segs[i + 1].start : faces.duration;
  const p = Math.min(1, Math.max(0, (t - s.start) / (end - s.start)));
  return { name: p < 0.5 ? from : s.name, opacity: Math.abs(p - 0.5) * 2 };
}

/**
 * The header's centerpiece: one grey wolf that evolves into ten dog breeds and back.
 * The video is pre-rendered by scripts/face-morph/render.py: each face has 12 hand-placed landmarks
 * (eyes, nose, mouth, head and cheeks), the in-between shapes are warped triangle by
 * triangle, and the blend lets coarse shape and colour change before fine fur detail, so
 * the in-between faces read as animals rather than a double exposure. It holds on the wolf
 * for reduced motion and only plays while the opening section is on screen.
 */
export default function FaceMorph() {
  const video = useRef<HTMLVideoElement>(null);
  const nameEl = useRef<HTMLParagraphElement>(null);
  const [label, setLabel] = useState(faces.segments[0].name);

  // Holds on the current face while animation is paused (or reduced motion is on).
  const paused = useMotionPaused();

  useEffect(() => {
    const v = video.current!;
    const show = (t: number, fade: boolean) => {
      const l = labelAt(t);
      setLabel(l.name); // React skips the render when the name hasn't changed
      // The fade is set straight on the element each frame rather than through React state.
      if (nameEl.current) nameEl.current.style.opacity = String(fade ? l.opacity : 1);
    };
    if (paused || motionPaused()) {
      v.pause();
      show(v.currentTime, false);
      return;
    }
    let raf = 0;
    const tick = () => {
      show(v.currentTime, true);
      raf = requestAnimationFrame(tick);
    };
    // Play only while the opening section is on screen; off screen the video and its label
    // loop stop completely, so the rest of the page scrolls without the decoder running.
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) {
        v.play().catch(() => {});
        raf = requestAnimationFrame(tick);
      } else v.pause();
    });
    io.observe(v.closest("header") ?? v);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      v.pause();
    };
  }, [paused]);

  return (
    <div className="face-morph">
      <div className="face-ring">
        <video
          ref={video}
          src={`${BASE}/${faces.video}`}
          poster={`${BASE}/${faces.poster}`}
          muted
          loop
          playsInline
          preload="auto"
          aria-label="A grey wolf's face evolving into ten dog breeds and back"
        />
      </div>
      <p ref={nameEl} className="face-name" aria-hidden>
        {puppyGlyph(CODE[label]) && <span className="face-glyph">{puppyGlyph(CODE[label])}</span>}
        {label}
      </p>
    </div>
  );
}
