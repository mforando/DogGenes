import { BREED_CODES, slugOf } from "./breedLinks";
import { data } from "./tree";
import { slugify } from "./site";

/**
 * Share links for a breed or family pinned on the family tree.
 *
 * Link previews (Facebook, X, LinkedIn, Slack, iMessage...) come from the HTML a URL returns,
 * and a static host returns the same HTML whatever the query string says, so /tree/?pin=… can
 * only ever preview as the family tree. Each breed and family therefore gets its own small page
 * (/share/breed/boxer/, /share/clade/terrier/) carrying its own title, description and card
 * image (public/og/share/, made by scripts/build-share-cards.mjs); a visitor who opens one is
 * sent straight on to the tree with that breed or family pinned.
 */

export type ShareKind = "breed" | "clade";

export const SHARE_BREEDS = BREED_CODES;
export const SHARE_CLADES = Object.keys(data.clades);
export const cladeSlug = (clade: string) => slugify(data.clades[clade]);
export const cladeOfSlug = new Map(SHARE_CLADES.map((c) => [cladeSlug(c), c]));

const slugFor = (kind: ShareKind, id: string) => (kind === "breed" ? slugOf(id) : cladeSlug(id));
/** The share page's path. */
export const sharePath = (kind: ShareKind, id: string) => `/share/${kind}/${slugFor(kind, id)}/`;
/** Its card image, under public/. */
export const shareImage = (kind: ShareKind, id: string) => `og/share/${kind}/${slugFor(kind, id)}.jpg`;
/** Where the share page sends visitors: the tree, at the family-groups step, with it pinned. */
export const SHARE_STEP = "clades";
export const shareTarget = (kind: ShareKind, id: string, step = SHARE_STEP) => `/tree/?step=${step}&pin=${kind}:${id}`;

/** The preview's title and description (also the card's heading and explainer). */
export function shareText(kind: ShareKind, id: string) {
  if (kind === "clade") {
    const name = data.clades[id];
    // No breed count: the family panel on the card counts the chord diagram's grouping, which
    // differs from the tree's for a few families (Poodle: 8 there, 6 on the tree).
    return {
      kicker: "Dog breed family tree",
      title: `The ${name} family`,
      description: `Dog breeds that descend from one shared ancestor, lit up on a DNA family tree of 161 breeds, with the family's own tree and the families it shares DNA with.`,
    };
  }
  const b = data.breeds[id];
  const place = b.clade ? `its place in the ${data.clades[b.clade]} family` : "its place as a loner outside any family group";
  return {
    kicker: "Dog breed family tree",
    title: `Where the ${b.name} fits`,
    description: `Find the ${b.name} on a DNA family tree of 161 dog breeds: its branch, ${place}, and the breeds it shares DNA with.`,
  };
}
