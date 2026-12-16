"use client";

import Link from "next/link";
import { HintProvider, useBreedHint } from "./Hints";
import PuppySwatch from "./PuppySwatch";
import { breedPath, hasBreedPage } from "@/lib/breedLinks";
import { cladeVar } from "@/lib/palette";
import { data } from "@/lib/tree";

/**
 * A job page's breeds: each breed's LilPuppies dog and name. Hovering one (or focusing it with the
 * keyboard) opens the same breed card as a breed's name in the Evolution story: its photo, family
 * and facts. A click (or tap) still goes to the breed's own page.
 */
export default function JobBreedList({ codes }: { codes: string[] }) {
  return (
    <HintProvider>
      <List codes={codes} />
    </HintProvider>
  );
}

function List({ codes }: { codes: string[] }) {
  const hint = useBreedHint();
  return (
    <ul className="bp-dir job-page-breeds">
      {codes.map((c) => {
        const name = data.breeds[c]?.name ?? c;
        const body = (
          <>
            <PuppySwatch code={c} color={cladeVar(data.breeds[c]?.clade ?? null, c)} />
            {name}
          </>
        );
        const events = {
          onPointerEnter: (e: React.PointerEvent<HTMLElement>) => e.pointerType === "mouse" && hint.show(c, e.currentTarget),
          onPointerLeave: (e: React.PointerEvent<HTMLElement>) => e.pointerType === "mouse" && hint.hide(c),
          onFocus: (e: React.FocusEvent<HTMLElement>) => hint.show(c, e.currentTarget),
          onBlur: () => hint.hide(c),
          onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => e.key === "Escape" && hint.hide(c),
        };
        return (
          <li key={c}>
            {hasBreedPage(c) ? (
              <Link href={breedPath(c)} className="bp-link" {...events}>
                {body}
              </Link>
            ) : (
              <span className="bp-link" tabIndex={0} {...events}>
                {body}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
