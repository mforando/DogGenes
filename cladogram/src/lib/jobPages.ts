import { PURPOSES, SUMMARIES, type PurposeId } from "./purpose";

/**
 * The jobs in the Purpose tab's carousel, each with a page of its own at /purpose/<slug>/. Each is
 * one of the page's job categories (the sled-dog scene stands for "Sled, draft & rescue").
 */
export type JobPage = { slug: string; purpose: PurposeId; name: string };

export const JOB_PAGES: JobPage[] = [
  { slug: "herders", purpose: "herd", name: "Herders" },
  { slug: "flock-guardians", purpose: "flock", name: "Flock guardians" },
  { slug: "sled-dogs", purpose: "work", name: "Sled, draft & rescue dogs" },
  { slug: "scent-hounds", purpose: "scent", name: "Scent hounds" },
  { slug: "gun-dogs", purpose: "gun", name: "Gun dogs" },
  { slug: "terriers", purpose: "vermin", name: "Ratters & terriers" },
  { slug: "companions", purpose: "companion", name: "Companions" },
];

export const jobPath = (slug: string) => `/purpose/${slug}/`;
export const jobPage = (slug: string) => JOB_PAGES.find((j) => j.slug === slug);
/** The breeds in a job's category, in the order the family tree draws them. */
export const jobBreeds = (purpose: PurposeId) => SUMMARIES.find((s) => s.id === purpose)!.codes;
export const jobBlurb = (purpose: PurposeId) => PURPOSES.find((p) => p.id === purpose)!.blurb;
