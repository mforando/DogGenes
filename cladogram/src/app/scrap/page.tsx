import type { Metadata } from "next";
import { SiteNav } from "@/components/shared";
import { Term } from "@/components/Hints";
import SelectionExplainer from "@/components/SelectionExplainer";
import { Lv } from "@/lib/readingLevel";
import { abs } from "@/lib/site";

const TITLE = "Scrap";
const DESCRIPTION = "Work in progress: drafts and experiments that aren't part of the site yet.";

// Drafts: reachable from the footer, but kept out of search results and the sitemap.
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: abs("/scrap/") },
  robots: { index: false, follow: false },
};

/**
 * A scrap page for work in progress. Add drafts below as their own <section>s; move them to a
 * real tab once they're ready.
 */
export default function ScrapPage() {
  return (
    <>
      <SiteNav />
      <main className="purpose scrap-page">
        <header className="pairs-head">
          <p className="eyebrow">Scrap</p>
          <h1>Work in progress</h1>
          <p className="pairs-lede">Drafts and experiments that aren’t part of the site yet. Things here may be unfinished, wrong or gone tomorrow.</p>
        </header>
        {/* Moved from the Health tab: the selection simulation (the Breeding tab now tells this story). */}
        <section className="pairs-section hl-breeding scrap-item" id="breeding" aria-labelledby="breeding-h">
          <h2 id="breeding-h">How breeding spreads a hidden disease</h2>
          <p className="pairs-lede">
            <Lv
              puppy={
                <>
                  For most of their history, dogs changed the way wild animals do: the world decided
                  which pups grew up and had puppies. Breeds were made by <strong>people picking which
                  dogs got to have puppies</strong>, choosing for one look. Try it yourself, and watch
                  what happens to a hidden disease:
                </>
              }
              pro={
                <>
                  Breeds were produced by a different regime from the one that shaped dogs for most of
                  their history: strong artificial selection on a few traits, small founder groups,
                  closed studbooks and heavy use of popular sires, which spreads one male&rsquo;s genes
                  through a breed and reduces its genetic diversity. The simulation contrasts the two
                  regimes, including the hitchhiking of a recessive disease variant:
                </>
              }
            >
              For most of their history, dogs changed the way wild animals do. Breeds were made by a
              different process: <strong>people choosing which dogs had puppies</strong>, selecting for a
              few traits and then closing the studbooks. That leaves a distinct mark in their{" "}
              <Term id="dna">DNA</Term>, and lets a hidden disease spread. The simulation below shows the
              difference.
            </Lv>
          </p>
          <SelectionExplainer />
        </section>
      </main>
    </>
  );
}
