import type { Metadata } from "next";
import PurposeOldPage from "@/components/PurposeOldPage";
import { pageMeta } from "@/lib/seo";

const TITLE = "Dog Breeds by Job: What the DNA Says (earlier version)";
const DESCRIPTION = "The earlier Purpose analysis: breeds by job and family, a job explorer with the family tree, a map and photos, and which jobs were crossbred the most.";

// A working copy of the old Purpose analysis, kept while its parts move to other tabs: not indexed
// and not in the sitemap.
export const metadata: Metadata = {
  ...pageMeta({ title: TITLE, description: DESCRIPTION, path: "/purpose_old/", image: "og/purpose.png" }),
  robots: { index: false, follow: true },
};

export default function Page() {
  return <PurposeOldPage />;
}
