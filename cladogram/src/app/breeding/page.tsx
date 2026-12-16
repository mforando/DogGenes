import type { Metadata } from "next";
import BreedingStory from "@/components/BreedingStory";
import JsonLd, { article, breadcrumbs } from "@/components/JsonLd";
import { pageMeta } from "@/lib/seo";

const TITLE = "How a Dog Breed Is Made: Mixing, Family Lines and Hidden Disease";
const DESCRIPTION = "Watch puppies inherit a mix of their parents’ DNA, then build a breed two ways and see why few family lines and a popular sire make hidden diseases more common.";

export const metadata: Metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: "/breeding/", image: "og/health.png" });

export default function Page() {
  return (
    <>
      <JsonLd
        data={[
          article({ headline: TITLE, description: DESCRIPTION, path: "/breeding/", image: "og/health.png" }),
          breadcrumbs([["How a breed is made", "/breeding/"]]),
        ]}
      />
      <BreedingStory />
    </>
  );
}
