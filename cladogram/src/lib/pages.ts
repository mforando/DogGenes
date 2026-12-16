/**
 * The site's tabs, in reading order: the nav lists them in this order, and the end of each tab
 * hands the reader on to the next one (ChapterNext.tsx). The order follows the argument: where
 * dogs came from, how breeds are related, what they were bred for, why that matters for health,
 * which breeds are popular and what a boom does to them, then the lighter tabs (names, the photo wall, the game).
 */
export type SitePage = {
  href: string;
  /** Short label for the nav, so all eight fit on one line. */
  label: string;
  /** The tab's full title, on the "Next" card. */
  title: string;
  /** One line on what the tab offers, shown when it's next. */
  tagline: string;
};

export const PAGES: SitePage[] = [
  { href: "/", label: "Evolution", title: "The evolution of dogs", tagline: "40,000 years, from Ice Age wolves to the first breeds." },
  { href: "/breeding", label: "Breeding", title: "How a breed is made", tagline: "Mix two dogs, then build a breed two ways: why more family lines mean healthier puppies." },
  { href: "/tree", label: "Family Tree", title: "The dog breed family tree", tagline: "How 161 breeds are related, read from one DNA family tree." },
  { href: "/purpose", label: "Purpose", title: "Bred for purpose", tagline: "What each breed was bred to do, and whether its DNA agrees." },
  { href: "/purpose_old", label: "Purpose (old)", title: "Bred for purpose: the earlier version", tagline: "Breeds by job and family, a job explorer, and which jobs were crossbred most." },
  { href: "/health", label: "Health", title: "Health & heredity", tagline: "Why the family tree matters for dog health: tracing hidden diseases between breeds." },
  { href: "/popularity", label: "Popularity", title: "The most popular breeds", tagline: "Which breeds Americans love most, and what a boom does to a breed." },
  { href: "/names", label: "Names", title: "How we name our dogs", tagline: "What 276,903 New York dogs are called, and the names that give a breed away." },
  { href: "/explorer", label: "Explorer", title: "The Breed Explorer", tagline: "18,006 dog photos in one wall: sort them by family, job or region." },
  { href: "/game", label: "Game", title: "The dog breed game", tagline: "Name the breed in each photo, and see if you can beat the AI." },
];

/** The tab at a pathname (with or without a trailing slash), if it is one. */
export const pageIndex = (path: string) => PAGES.findIndex((p) => p.href === (path.replace(/(.)\/+$/, "$1") || "/"));
