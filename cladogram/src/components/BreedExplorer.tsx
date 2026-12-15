"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import * as d3 from "d3";
import ExplorerMosaic, { type Arrange } from "./ExplorerMosaic";
import { SiteNav } from "./shared";
import { BREEDS, EX, JOB_GROUPS, photoUrl } from "@/lib/explorer";
import { cladeVar } from "@/lib/palette";
import { Lv } from "@/lib/readingLevel";
import { Term } from "./Hints";
import { oneOf, useUrlState } from "@/lib/urlState";

const fmt = d3.format(",");
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const ARRANGE: { id: Arrange; label: string }[] = [
  { id: "mosaic", label: "Mosaic" },
  { id: "cluster", label: "Clustered" },
  { id: "family", label: "Family" },
  { id: "job", label: "Job" },
  { id: "region", label: "Region" },
  { id: "color", label: "Photo color" },
];
const byName = [...BREEDS].sort((a, b) => a.name.localeCompare(b.name));

/** CSS for drawing one thumbnail straight out of a sprite sheet. */
function spriteStyle(tile: number, size: number) {
  const sheet = Math.floor(tile / EX.perSheet);
  const slot = tile % EX.perSheet;
  const k = size / EX.tile;
  return {
    width: size,
    height: size,
    backgroundImage: `url(${BASE}/explorer/sheet-${sheet}.jpg)`,
    backgroundSize: `${EX.cols * EX.tile * k}px auto`,
    backgroundPosition: `-${(slot % EX.cols) * EX.tile * k}px -${Math.floor(slot / EX.cols) * EX.tile * k}px`,
  };
}

function Drawer({
  sel,
  onClose,
  onPhoto,
}: {
  sel: { breed: number; photo: number };
  onClose: () => void;
  onPhoto: (p: number) => void;
}) {
  const b = BREEDS[sel.breed];
  const [loaded, setLoaded] = useState(false);
  const url = photoUrl(b, sel.photo);
  useEffect(() => setLoaded(false), [url]);
  const job = JOB_GROUPS.find((j) => j.id === b.job)!.name;
  const color = b.family.startsWith("_") ? cladeVar(null) : cladeVar(b.family);

  return (
    <aside className="ex-drawer" aria-label={`${b.name} photos`}>
      <div className="ex-drawer-top">
        <p className="ex-count">
          Photo {sel.photo + 1} of {b.files.length}
        </p>
        <button type="button" className="ex-close" onClick={onClose} aria-label="Close">
          ✕
        </button>
      </div>
      <div className={`ex-photo${loaded ? " loaded" : ""}`}>
        <img src={url} alt={`${b.name}, photo ${sel.photo + 1}`} referrerPolicy="no-referrer" onLoad={() => setLoaded(true)} />
        <button type="button" className="ex-prev" onClick={() => onPhoto((sel.photo - 1 + b.files.length) % b.files.length)} aria-label="Previous photo">‹</button>
        <button type="button" className="ex-next" onClick={() => onPhoto((sel.photo + 1) % b.files.length)} aria-label="Next photo">›</button>
      </div>
      <h2>{b.name}</h2>
      <dl className="ex-facts">
        <dt>Family</dt>
        <dd>
          <i style={{ background: color }} aria-hidden />
          {b.familyName}
        </dd>
        <dt>Original job</dt>
        <dd>{job}</dd>
        <dt>From</dt>
        <dd>
          {b.place}
          {b.place !== b.country && b.country !== "Designer cross" && b.country !== "Mixed breed" ? `, ${b.country}` : ""}
        </dd>
      </dl>
      {!b.code && b.family !== "_wild" && (
        <p className="ex-note">
          <Lv
            puppy={<>Scientists didn&rsquo;t test this breed&rsquo;s <Term id="dna">DNA</Term> in the 2017 study, so it isn&rsquo;t on the family tree.</>}
            pro={<>Not sampled in Parker et&nbsp;al. 2017, so it has no position in the <Term id="dna">genomic</Term> phylogeny.</>}
          >
            This breed wasn&rsquo;t sampled in the 2017 <Term id="dna">DNA</Term> study, so it isn&rsquo;t on the family tree.
          </Lv>
        </p>
      )}
      {b.family === "_wild" && <p className="ex-note"><Lv puppy="A wild cousin of dogs, not a dog breed. It’s in the photo collection anyway." pro="A wild canid, not a domestic breed; included in the Dog CEO collection.">A wild relative of dogs, not a dog breed. The Dog CEO collection includes it.</Lv></p>}
      <p className="ex-strip-h">All {b.files.length} photos</p>
      <ul className="ex-strip">
        {b.files.map((_, k) => (
          <li key={k}>
            <button
              type="button"
              className={k === sel.photo ? "on" : ""}
              onClick={() => onPhoto(k)}
              aria-label={`Photo ${k + 1}`}
              style={spriteStyle(b.start + k, 46)}
            />
          </li>
        ))}
      </ul>
    </aside>
  );
}

export default function BreedExplorer() {
  // The photo mosaic is the opening view on every screen.
  // Shareable in the URL: ?view=<arrangement>, tree=0 (no family tree over the clusters),
  // q=<breed searched> and photo=<breed folder>:<n> (the photo open in the drawer).
  const [arrange, setArrange] = useUrlState<Arrange>("view", "mosaic", oneOf(ARRANGE.map((a) => a.id)));
  const [showTree, setShowTree] = useUrlState<boolean>("tree", true, (raw) => (raw === "0" ? false : undefined), (v) => (v ? "1" : "0"));
  const [size, setSize] = useState(22);
  // Phones: smaller photos in the grid views, so the wall is about a third as long to scroll
  // (the mosaic fits the screen at this size; the Size slider still works).
  useEffect(() => {
    if (window.innerWidth < 700) setSize(14);
  }, []);
  const [loaded, setLoaded] = useState(0);
  const [query, setQuery] = useUrlState("q", "");
  const [sel, setSel] = useUrlState<{ breed: number; photo: number } | null>(
    "photo",
    null,
    (raw) => {
      const i = raw.lastIndexOf(":");
      const b = BREEDS.find((x) => x.path === raw.slice(0, i));
      const n = Number(raw.slice(i + 1));
      return b && Number.isInteger(n) && n >= 0 && n < b.files.length ? { breed: b.index, photo: n } : undefined;
    },
    (v) => (v ? `${BREEDS[v.breed].path}:${v.photo}` : ""),
  );

  const spotlight = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return byName.find((b) => b.name.toLowerCase() === q)?.index
      ?? byName.find((b) => b.name.toLowerCase().includes(q))?.index ?? null;
  }, [query]);

  const open = useCallback((breed: number, photo: number) => setSel({ breed, photo }), []);

  // Arrow keys flip through the open breed's photos; Escape closes.
  useEffect(() => {
    if (!sel) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      const n = BREEDS[sel.breed].files.length;
      if (e.key === "Escape") setSel(null);
      else if (e.key === "ArrowRight") setSel({ ...sel, photo: (sel.photo + 1) % n });
      else if (e.key === "ArrowLeft") setSel({ ...sel, photo: (sel.photo - 1 + n) % n });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sel]);

  const done = loaded >= EX.total;

  return (
    <>
      <SiteNav />
      <main className={`explorer${sel ? " has-drawer" : ""}`}>
        {/* The page is just the controls and the photo wall; the heading stays for screen readers and search. */}
        <h1 className="sr-only">Breed Explorer: {fmt(EX.total)} dog photos in one wall</h1>

        <div className="ex-bar" role="toolbar" aria-label="Arrange the photos">
          <div className="seg ex-seg">
            <span>Arrange by</span>
            {ARRANGE.map((a) => (
              <button key={a.id} type="button" aria-pressed={arrange === a.id} onClick={() => setArrange(a.id)}>
                {a.label}
              </button>
            ))}
          </div>
          <label className="ex-size">
            <span>Size</span>
            <input
              type="range"
              min={12}
              max={48}
              step={2}
              value={size}
              disabled={arrange === "cluster" || arrange === "mosaic"}
              onChange={(e) => setSize(+e.target.value)}
              aria-label="Photo size"
            />
          </label>
          {arrange === "cluster" && (
            <label className="check ex-tree">
              <input type="checkbox" checked={showTree} onChange={(e) => setShowTree(e.target.checked)} /> Family tree
            </label>
          )}
          <label className="ex-search">
            <span className="sr-only">Find a breed</span>
            <input
              type="search"
              list="ex-breeds"
              placeholder="Find a breed…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <datalist id="ex-breeds">
              {byName.map((b) => (
                <option key={b.path} value={b.name} />
              ))}
            </datalist>
          </label>
          {spotlight != null && (
            <button type="button" className="ex-open" onClick={() => open(spotlight, 0)}>
              Open {BREEDS[spotlight].name} ({BREEDS[spotlight].files.length})
            </button>
          )}
          <p className={`ex-loading${done ? " done" : ""}`} aria-live="polite">
            {done ? `${fmt(EX.total)} photos` : `Loading ${fmt(loaded)} of ${fmt(EX.total)} photos`}
            <span className="ex-loadbar" aria-hidden>
              <span style={{ width: `${(loaded / EX.total) * 100}%` }} />
            </span>
          </p>
        </div>

        <ExplorerMosaic
          arrange={arrange}
          tileSize={size}
          spotlight={spotlight}
          selected={sel}
          onOpen={open}
          onProgress={setLoaded}
          showTree={showTree}
        />

        {sel && <Drawer sel={sel} onClose={() => setSel(null)} onPhoto={(p) => setSel({ ...sel, photo: p })} />}

        <footer className="pairs-foot ex-foot">
          {/* Credits stay in full at every reading level; Puppy and Dog Genius add a line. */}
          <Lv
            puppy={
              <p>
                How to use it: pick a way to sort the photos at the top. Click any photo to see
                that breed up close, with all its pictures. Dogs from the same family get the same
                color.
              </p>
            }
            pro={
              <p>
                &ldquo;Clustered&rdquo; lays the photos out like the radial tree: each breed takes its
                angle from the Parker et&nbsp;al. 2017 neighbor-joining cladogram and its distance
                from the grey-wolf hub from how early its lineage branches. Breeds the study
                didn&rsquo;t sample sit beside their closest sampled breed, a placement by breed
                history, not by DNA.
              </p>
            }
          >
            {null}
          </Lv>
          <p>
            Photos: the <a href="https://dog.ceo/dog-api/">Dog CEO API</a>, built on the
            Stanford Dogs dataset, shown as small thumbnails and loaded at full size when opened.
            Families come from Parker et&nbsp;al. 2017 for the breeds it sampled. Jobs and origins
            come from standard breed histories. &ldquo;Photo color&rdquo; sorts by the average
            color at the center of each photo, which is usually the dog but sometimes the grass.
          </p>
        </footer>
      </main>
    </>
  );
}
