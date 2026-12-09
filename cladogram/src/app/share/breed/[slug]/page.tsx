import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ShareRedirect from "@/components/ShareRedirect";
import { codeOfSlug } from "@/lib/breedLinks";
import { SHARE_BREEDS, SHARE_STEP, shareImage, sharePath, shareText } from "@/lib/share";
import { pageMeta } from "@/lib/seo";

type Params = { slug: string };

export const dynamicParams = false;
export function generateStaticParams(): Params[] {
  return SHARE_BREEDS.map((id) => ({ slug: sharePath("breed", id).split("/")[3] }));
}

const idOf = (slug: string) => codeOfSlug.get(slug);

/** A shareable breed: its own link preview, then on to the family tree with it pinned (lib/share.ts). */
export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const id = idOf((await params).slug);
  if (!id) return {};
  const t = shareText("breed", id);
  return {
    ...pageMeta({ title: t.title, description: t.description, path: sharePath("breed", id), image: shareImage("breed", id), imageAlt: `${t.title}: ${t.description}`, type: "website" }),
    // The same content lives on the family tree; these pages exist for their previews.
    robots: { index: false, follow: true },
  };
}

export default async function SharePage({ params }: { params: Promise<Params> }) {
  const id = idOf((await params).slug);
  if (!id) notFound();
  return <ShareRedirect kind="breed" id={id} step={SHARE_STEP} title={shareText("breed", id).title} />;
}
