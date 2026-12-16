import type React from "react";

/**
 * Small inline icons for the Breeding intro's "The birds and the bees" heading: a songbird and a
 * honeybee, drawn for this site. Decorative (the words say it), so hidden from screen readers.
 * Both take the text colour.
 */
export function BirdIcon({ className = "inline-icon" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      {/* a round songbird facing right: tail, body, head, beak, eye and wing */}
      <path d="M7.4 14.2 2 11.6l1.6 4.6 4.6.4Z" />
      <ellipse cx="11.2" cy="14.6" rx="5.6" ry="4.6" />
      <circle cx="15.6" cy="9.6" r="3.4" />
      <path d="M18.6 8.8 22 9.9l-3.2 1.2Z" />
      <circle cx="16.4" cy="9" r="0.8" fill="var(--bg, #000)" />
      <path d="M7.6 13.4c1.6-.3 3.6.2 5.2 1.6-1.9 1.2-4.1 1.2-5.2-1.6Z" fill="var(--bg, #000)" fillOpacity="0.45" />
    </svg>
  );
}

export function BeeIcon({ className = "inline-icon" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      {/* two wings */}
      <ellipse cx="9.3" cy="7.4" rx="3.1" ry="4.2" transform="rotate(-28 9.3 7.4)" fill="currentColor" fillOpacity="0.45" />
      <ellipse cx="14.2" cy="6.9" rx="2.6" ry="3.7" transform="rotate(22 14.2 6.9)" fill="currentColor" fillOpacity="0.45" />
      {/* striped body, head and sting */}
      <ellipse cx="11.6" cy="15" rx="6.2" ry="4.2" fill="currentColor" />
      <path d="M9.4 11.2v7.6M12.3 10.9v8.2" stroke="var(--bg, #000)" strokeWidth="1.5" />
      <circle cx="18.9" cy="13.8" r="2.4" fill="currentColor" />
      <path d="M5.6 15.3 3 16.2l2.7.6" fill="currentColor" />
    </svg>
  );
}

/**
 * A faint dotted flight path trailing behind an icon (to its left): a gentle wave for the bird,
 * a single loop for the bee. Decorative.
 */
export function Flying({ kind, children }: { kind: "bird" | "bee"; children: React.ReactNode }) {
  const d =
    kind === "bird"
      ? "M2 13C8 5 14 5 20 10S32 15 38 8"
      : "M2 12C7 6 13 4 16 8S13 15 10 12 13 3 20 6 30 14 38 8";
  return (
    <span className="flying">
      <svg className="flight-trail" viewBox="0 0 40 18" aria-hidden="true" focusable="false">
        <path d={d} />
      </svg>
      {children}
    </span>
  );
}
