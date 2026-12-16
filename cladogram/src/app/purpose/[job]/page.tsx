import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteNav } from "@/components/shared";
import PuppySwatch from "@/components/PuppySwatch";
import { breedPath, hasBreedPage } from "@/lib/breedLinks";
import { JOB_PAGES, jobBlurb, jobBreeds, jobPage, jobPath } from "@/lib/jobPages";
import { cladeVar } from "@/lib/palette";
import { pageMeta } from "@/lib/seo";
import { data } from "@/lib/tree";

type Params = { job: string };

export const dynamicParams = false;
export function generateStaticParams(): Params[] {
  return JOB_PAGES.map((j) => ({ job: j.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const job = jobPage((await params).job);
  if (!job) return {};
  // Placeholder pages: kept out of search results until they have their content.
  return {
    ...pageMeta({ title: `${job.name}: Dogs Bred for the Job`, description: jobBlurb(job.purpose), path: jobPath(job.slug), image: "og/purpose.png" }),
    robots: { index: false, follow: true },
  };
}

/** A job's own page, linked from its card in the Purpose tab's carousel. Placeholder for now: the job and its breeds. */
export default async function Page({ params }: { params: Promise<Params> }) {
  const job = jobPage((await params).job);
  if (!job) notFound();
  const codes = jobBreeds(job.purpose);
  return (
    <>
      <SiteNav />
      <main className="purpose breed-page job-page">
        <nav className="bp-crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link> <span aria-hidden>›</span> <Link href="/purpose/">Purpose</Link> <span aria-hidden>›</span>{" "}
          <span aria-current="page">{job.name}</span>
        </nav>
        <header className="pairs-head">
          <p className="eyebrow">Bred for a job</p>
          <h1>{job.name}</h1>
          <p className="pairs-lede">{jobBlurb(job.purpose)}</p>
        </header>

        <section className="pairs-section job-page-placeholder" aria-labelledby="soon-h">
          <h2 id="soon-h">More coming soon</h2>
          <p>
            This page is a placeholder. It will cover what {job.name.toLowerCase()} do for people, the traits their
            breeds were selected for, and what their DNA says about how they are related.
          </p>
        </section>

        <section className="pairs-section" aria-labelledby="breeds-h">
          <h2 id="breeds-h">
            The breeds <span className="job-breeds-n">{codes.length}</span>
          </h2>
          <ul className="bp-dir job-page-breeds">
            {codes.map((c) => {
              const name = data.breeds[c]?.name ?? c;
              const body = (
                <>
                  <PuppySwatch code={c} color={cladeVar(data.breeds[c]?.clade ?? null, c)} />
                  {name}
                </>
              );
              return (
                <li key={c}>
                  {hasBreedPage(c) ? (
                    <Link href={breedPath(c)} className="bp-link">
                      {body}
                    </Link>
                  ) : (
                    <span className="bp-link">{body}</span>
                  )}
                </li>
              );
            })}
          </ul>
          <p>
            <Link href="/purpose/" className="job-more">
              <span aria-hidden="true">←</span> Back to all the jobs
            </Link>
          </p>
        </section>
      </main>
    </>
  );
}
