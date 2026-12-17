"use client";

import { memo, useMemo, type ReactNode } from "react";
import { useMotionPaused } from "@/lib/motion";
import { Lv } from "@/lib/readingLevel";
import { B, useBreedHint } from "./Hints";
import Link from "next/link";
import PuppySwatch from "./PuppySwatch";
import PawPrint from "./PawPrint";
import { data } from "@/lib/tree";
import { cladeVar } from "@/lib/palette";
import { breedPath, hasBreedPage } from "@/lib/breedLinks";
import { jobBreeds, jobPage, jobPath } from "@/lib/jobPages";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** duties: the work dogs of this kind do for people. needs: the traits breeds of this kind were
 *  selected for (each from the kind's English Wikipedia article, CC BY-SA 4.0). */
type Scene = { file: string; slug: string; job: string; alt: string; adult: ReactNode; puppy: ReactNode; duties: string[]; needs: string[] };

/** Seven breeds at seven of the jobs on this page (each breed's job is the one the page gives it). */
export const SCENES: Scene[] = [
  {
    file: "herder",
    slug: "herders",
    job: "Herders",
    alt: "At dusk in a hilly pasture, a shepherd with a staff gestures as a black-and-white Border Collie works a small flock of sheep.",
    adult: (
      <>
        A <B c="BORD">Border Collie</B> working sheep for a shepherd. <strong>Herders</strong> move a flock by circling,
        crouching and staring, steering the sheep wherever the shepherd wants them.
      </>
    ),
    puppy: (
      <>
        A <B c="BORD">Border Collie</B> helps a shepherd. Its job is <strong>herding</strong>: it runs around the sheep and
        stares at them to move them where the shepherd wants.
      </>
    ),
    duties: [
      "Gathering sheep, cattle, goats and even reindeer, and moving them wherever the shepherd wants",
      "Keeping animals off crops and out of danger (Border Collies have even cleared geese from airports)",
      "Guarding the herd from wild predators, the first herd dogs’ main job",
      "Police, military and search-and-rescue work, for the bigger shepherd breeds",
    ],
    needs: [
      "Strength and stamina to run for hours",
      "A lean, muscular, agile build",
      "Sharp eyesight and hearing",
      "Thick paw pads, strong claws and a weatherproof coat",
      "A hunter’s stalk, softened: steering the stock with a hard stare or a nip at the heels, never harming it",
    ],
  },
  {
    file: "flock-guardian",
    slug: "flock-guardians",
    job: "Flock guardians",
    alt: "On a high mountain plain below snowy peaks, a huge black-and-tan Tibetan Mastiff stands between a family and a brown bear, barking it away.",
    adult: (
      <>
        A <B c="TIBM">Tibetan Mastiff</B> standing up to a bear. <strong>Flock guardians</strong> were bred to live with
        the herds and fend off wolves, bears and other predators on their own.
      </>
    ),
    puppy: (
      <>
        A <B c="TIBM">Tibetan Mastiff</B> keeps a family safe from a bear. Its job is <strong>guarding the flock</strong>:
        these big, brave dogs live with the animals and scare wild animals away.
      </>
    ),
    duties: [
      "Living with the flock day and night, usually sheep and goats",
      "Driving off wolves, bears and other predators, by barking first and fighting if it must",
      "Guarding farms and property",
      "Newer jobs too, like protecting colonies of penguins from foxes",
    ],
    needs: [
      "Trustworthy with the animals it guards",
      "Attentive and protective",
      "A large, strong body (lighter and shorter in hot countries)",
      "A dense, water-repellent coat",
      "Independent enough to work without a person nearby",
      "Bonds with the flock as a young puppy",
    ],
  },
  {
    file: "sled-dog",
    slug: "sled-dogs",
    job: "Sled dogs",
    alt: "At sunset in a snowy forest, a team of grey-and-white huskies pulls a wooden sled and its fur-hooded driver across the snow.",
    adult: (
      <>
        A team of <B c="HUSK">Siberian Huskies</B> pulling a sled. <strong>Sled dogs</strong> were bred to haul people and loads over
        long distances through snow and deep cold.
      </>
    ),
    puppy: (
      <>
        <B c="HUSK">Siberian Huskies</B> pull a sled through the snow. Their job is <strong>pulling sleds</strong>: they can run
        for hours in the freezing cold.
      </>
    ),
    duties: [
      "Hauling people, supplies and mail across snow and ice (Alaska delivered mail by dog sled until 1963)",
      "Carrying medicine: the 1925 relay that rushed diphtheria serum to Nome",
      "Polar expeditions and Arctic patrols",
      "Taking hunters and fishers out on the ice, in Greenland",
      "Racing and tourist rides today",
    ],
    needs: [
      "Endurance for long days in the cold",
      "Strength to pull a loaded sled",
      "A middle size, about 20 to 25 kg, so it doesn’t overheat while pulling",
      "Tough, webbed feet",
      "A thick double coat",
      "Speed too, for racing dogs, which are bred lighter",
    ],
  },
  {
    file: "scent-hound",
    slug: "scent-hounds",
    job: "Scent hounds",
    alt: "On a wet city street at night, a police officer holds the long lead of a Bloodhound that sniffs along the pavement.",
    adult: (
      <>
        A <B c="BLDH">Bloodhound</B> tracking for the police. <strong>Scent hounds</strong> follow a trail by nose, often for
        hours; bloodhounds are still used to find missing people.
      </>
    ),
    puppy: (
      <>
        A <B c="BLDH">Bloodhound</B> helps a police officer. Its job is <strong>following smells</strong>: its nose can follow
        a person&rsquo;s trail for hours.
      </>
    ),
    duties: [
      "Tracking animals for hunters by smell, often as a pack",
      "Baying, so the hunter can tell when the animal is cornered or up a tree",
      "Trailing people: bloodhounds are still used to find missing people",
    ],
    needs: [
      "One of the most sensitive noses of any dog",
      "Long, drooping ears, a big nasal cavity and loose lips",
      "Endurance more than speed",
      "A loud voice: they are bred to bark and bay on the trail",
      "A tail held high on the scent, often white-tipped so hunters can see it",
    ],
  },
  {
    file: "gun-dog",
    slug: "gun-dogs",
    job: "Gun dogs",
    alt: "In a moonlit field, a white-and-black speckled English Setter walks ahead of a hunter carrying a gun.",
    adult: (
      <>
        An <B c="ESET">English Setter</B> out with a hunter. <strong>Gun dogs</strong> find birds for hunters: a setter
        sniffs one out, then freezes low to the ground to show where it&rsquo;s hiding.
      </>
    ),
    puppy: (
      <>
        An <B c="ESET">English Setter</B> goes hunting with a person. Its job is <strong>finding birds</strong>: it sniffs
        one out, then holds very still to show the hunter where it is.
      </>
    ),
    duties: [
      "Finding birds and other game for hunters",
      "Pointing: freezing to show where a bird is hiding (pointers and setters)",
      "Flushing game out of cover (spaniels)",
      "Retrieving shot birds, even from water (retrievers and water dogs)",
    ],
    needs: [
      "Inborn skill at its specialty: pointing, flushing or retrieving",
      "Steady next to the bang of a gun",
      "Willing to work closely with a hunter",
    ],
  },
  {
    file: "terrier",
    slug: "terriers",
    job: "Ratters & terriers",
    alt: "In a sunny meadow, a small tan, black and white terrier noses into a hedgerow as rats scurry out of a nest.",
    adult: (
      <>
        A <B c="JACK">Jack Russell Terrier</B> hunting rats in a hedgerow. <strong>Ratters and terriers</strong> were bred
        to rid farms of rats and to dig foxes and badgers out of their dens.
      </>
    ),
    puppy: (
      <>
        A <B c="JACK">Jack Russell Terrier</B> hunts for rats in the bushes. Its job is <strong>catching rats</strong>:
        terriers are small, brave dogs made to chase pests out of their holes.
      </>
    ),
    duties: [
      "Killing rats and other vermin on farms",
      "Following foxes and badgers underground and driving them out",
      "Finding and bolting foxes for mounted hunts",
      "Mostly companions today",
    ],
    needs: [
      "Small, wiry and quick (from about 3 kg up to an Airedale’s 25)",
      "Game and fearless",
      "Tenacity and courage (some were crossed with fighting breeds to add more)",
      "Loyal and affectionate with its owners",
    ],
  },
  {
    file: "companion",
    slug: "companions",
    job: "Companions",
    alt: "A Bulldog sleeps on a person's lap in a cozy room, a fire burning in the fireplace behind it.",
    adult: (
      <>
        A <B c="BULD">Bulldog</B> asleep on a lap. <strong>Companions</strong> are bred mainly to be good company. The
        Bulldog started out as a bull-baiting dog, but has been a companion for well over a century.
      </>
    ),
    puppy: (
      <>
        A <B c="BULD">Bulldog</B> naps on a lap by the fire. Its job is <strong>being a friend</strong>: companion dogs
        are made to keep people company.
      </>
    ),
    duties: [
      "Keeping people company: a companion’s main job",
      "Emotional support",
      "Watchdogs and palace dogs in the past (Lhasa Apsos, Pekingese and Pugs)",
    ],
    needs: [
      "A small size, for many: easy to keep at home",
      "A friendly nature",
      "Looks people loved, like the Pekingese’s lion-like air or the Pug’s wrinkled face",
      "Often shrunk down from bigger working dogs (the Pomeranian came from a sled-type dog)",
    ],
  },
];

/**
 * A job's animated scene on its own page (/purpose/<slug>/), the same picture as its step in the
 * Purpose tab's scroller: the GIF, or its first frame while motion is paused or reduced.
 */
export function JobSceneImage({ slug }: { slug: string }) {
  const still = useMotionPaused();
  const s = SCENES.find((x) => x.slug === slug);
  if (!s) return null;
  return (
    <img
      className="job-scene-img job-page-img"
      src={`${BASE}/purpose/${s.file}.${still ? "jpg" : "gif"}`}
      width={640}
      height={360}
      alt={s.alt}
    />
  );
}

/**
 * One job as a step of the Purpose tab's scroller: its name, its animated scene (public/purpose/*.gif,
 * faded into the page like the Evolution tab's campfire), a caption naming the breed, what the job
 * is and asks of a dog, its breeds and a link to its page. Only the step being read animates; the
 * others show the scene's first frame, as does every step with motion paused or reduced.
 * Memoized: hovering the network re-renders the page, not the steps.
 */
export const JobStep = memo(function JobStep({
  s,
  i,
  n,
  active,
  stepRef,
}: {
  s: Scene;
  i: number;
  n: number;
  active: boolean;
  stepRef: (i: number) => (el: HTMLElement | null) => void;
}) {
  const still = useMotionPaused();
  const ref = useMemo(() => stepRef(i), [stepRef, i]);
  return (
    <section ref={ref} data-index={i} id={s.slug} className={`step job-step${active ? " is-active" : ""}`} aria-labelledby={`h-${s.slug}`}>
      <div className="card job-scene">
        <p className="kicker">
          <PawPrint className="step-paw" />
          Job {i} of {n}
          <PawPrint className="step-paw step-paw-end" />
        </p>
        <h2 id={`h-${s.slug}`} className="job-scene-title">
          {s.job}
        </h2>
        <img
          className="job-scene-img"
          src={`${BASE}/purpose/${s.file}.${active && !still ? "gif" : "jpg"}`}
          width={640}
          height={360}
          alt={s.alt}
          loading={i > 2 ? "lazy" : undefined}
        />
        <p className="job-caption">
          <Lv puppy={s.puppy}>{s.adult}</Lv>
        </p>
        <div className="job-spec">
          <p className="job-spec-h">The job</p>
          <ul className="job-spec-list">
            {s.duties.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <p className="job-spec-h">Requirements</p>
          <ul className="job-spec-list">
            {s.needs.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
        <JobBreeds slug={s.slug} />
      </div>
    </section>
  );
});

/**
 * The foot of a job's card: every study breed in the job's category as its LilPuppies dog in its
 * family's colour (in family-tree order), then a button to the job's own page. Hovering an icon
 * opens the breed's card (photo, family and facts, as on the other tabs); a click goes to the
 * breed's page. The icons stay out of the tab order (the job's page lists the same breeds as
 * links); the button is the card's one stop.
 */
function JobBreeds({ slug }: { slug: string }) {
  const job = jobPage(slug)!;
  const codes = jobBreeds(job.purpose);
  const hint = useBreedHint();
  return (
    <div className="job-breeds">
      <p className="job-spec-h">
        The breeds <span className="job-breeds-n">{codes.length}</span>
      </p>
      <ul className="job-breed-icons" aria-label={`${codes.length} breeds in this job`}>
        {codes.map((c) => {
          const name = data.breeds[c]?.name ?? c;
          const icon = <PuppySwatch code={c} color={cladeVar(data.breeds[c]?.clade ?? null, c)} />;
          return (
            <li
              key={c}
              onPointerEnter={(e) => e.pointerType === "mouse" && hint.show(c, e.currentTarget)}
              onPointerLeave={(e) => e.pointerType === "mouse" && hint.hide(c)}
              onClick={() => hint.hide(c)}
            >
              {hasBreedPage(c) ? (
                <Link href={breedPath(c)} aria-label={name} tabIndex={-1}>
                  {icon}
                </Link>
              ) : (
                <span role="img" aria-label={name}>
                  {icon}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <Link href={jobPath(slug)} className="job-more">
        Learn more about {job.name.toLowerCase()} <span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}
