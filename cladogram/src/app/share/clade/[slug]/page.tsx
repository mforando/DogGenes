import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ShareRedirect from "@/components/ShareRedirect";
import { SHARE_CLADES, cladeOfSlug, SHARE_STEP, shareImage, sharePath, shareText } from "@/lib/share";
import { pageMeta } from "@/lib/seo";

type Params = { slug: string };

export const dynamicParams = false;
export function generateStaticParams(): Params[] {
  return SHARE_CLADES.map((id) => ({ slug: sharePath("clade", id).split("/")[3] }));
}

const idOf = (slug: string) => cladeOfSlug.get(slug);

/** A shareable clade: its own link preview, then on to the family tree with it pinned (lib/share.ts). */
export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const id = idOf((await params).slug);
  if (!id) return {};
  const t = shareText("clade", id);
  return {
    ...pageMeta({ title: t.title, description: t.description, path: sharePath("clade", id), image: shareImage("clade", id), imageAlt: `${t.title}: ${t.description}`, type: "website" }),
    // The same content lives on the family tree; these pages exist for their previews.
    robots: { index: false, follow: true },
  };
}

export default async function SharePage({ params }: { params: Promise<Params> }) {
  const id = idOf((await params).slug);
  if (!id) notFound();
  return <ShareRedirect kind="clade" id={id} step={SHARE_STEP} title={shareText("clade", id).title} />;
}
