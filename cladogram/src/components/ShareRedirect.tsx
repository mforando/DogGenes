"use client";

import { useEffect } from "react";
import { STEPS } from "@/lib/steps";

/**
 * A share page's body. Link-preview crawlers don't run scripts, so they stay and read the page's
 * card; people are sent on to the family tree with the breed or family pinned (at the step the
 * link was shared from, when it names one), and the link is there if scripts are off.
 */
export default function ShareRedirect({ kind, id, step, title }: { kind: "breed" | "clade"; id: string; step: string; title: string }) {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const href = `${base}/tree/?step=${step}&pin=${kind}:${encodeURIComponent(id)}`;
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get("step");
    const at = asked && STEPS.some((s) => s.id === asked) ? asked : step;
    window.location.replace(`${base}/tree/?step=${at}&pin=${kind}:${encodeURIComponent(id)}`);
  }, [base, kind, id, step]);
  return (
    <main className="share-redirect">
      <p className="share-redirect-mark">DOGS</p>
      <h1>{title}</h1>
      <p>
        Opening the dog breed family tree… <a href={href}>Go now</a>
      </p>
    </main>
  );
}
