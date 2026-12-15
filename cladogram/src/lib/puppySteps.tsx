import type { ReactNode } from "react";
import { data } from "./tree";
import MissingLinkFigure from "@/components/MissingLinkFigure";
import { B, Clade, Term } from "@/components/Hints";
import type { FamilyTreeProps } from "@/components/FamilyTree";

/**
 * The family tree story for the Puppy reading level (about 5th grade): eight short steps, each
 * showing a small, traditional family tree of a few breeds instead of the full circle of 161.
 * Every tree is the study's own tree pruned to those breeds (FamilyTree.tsx, subtree.ts).
 * Facts are the ones the Adult story uses (Parker et al. 2017).
 */
export type PuppyStep = {
  id: string;
  kicker: string;
  title: string;
  body: ReactNode;
  /** The tree in the figure (the last step picks a family instead). */
  tree?: Omit<FamilyTreeProps, "onHover" | "focus">;
  /** The last step: pick any family to see its tree. */
  picker?: boolean;
};

const dogs = data.stats.dogs.toLocaleString("en-US");

/** The first tree: the wild cousins, the basenji, and every other breed as one branch. */
const MEET: PuppyStep["tree"] = {
  codes: ["GDJK", "WOLF", "BSJI", "GOLD"],
  labels: { GOLD: "All the other breeds" },
  notes: { GOLD: "like this Golden Retriever" },
  title: "The golden jackal, the grey wolf, the basenji, and all the other breeds",
};

export const PUPPY_STEPS: PuppyStep[] = [
  {
    id: "meet",
    kicker: "Meet the family",
    title: "A family tree for dogs",
    tree: MEET,
    body: (
      <>
        <p>
          Scientists checked the <Term id="dna">DNA</Term> of {dogs} dogs from 161 breeds. Then they drew a family tree, like
          one you might draw for your own family. Read it from left to right. Where two lines join, there was a shared
          grandparent long, long ago.
        </p>
        <p>
          Dogs&rsquo; closest wild cousins are <B c="WOLF">grey wolves</B>. The <B c="GDJK">golden jackal</B> is a more
          distant cousin. The <B c="BSJI">basenji</B>, a very old breed from Africa, branched off before all the other breeds.
        </p>
      </>
    ),
  },
  {
    id: "cousins",
    kicker: "Closest cousins",
    title: "Follow the lines to where they meet",
    tree: {
      codes: ["GOLD", "FCR", "LAB", "NEWF", "CCRT", "IWSP"],
      notes: { FCR: "almost a twin", LAB: "a cousin", NEWF: "a distant cousin" },
      pair: ["GOLD", "FCR"],
      title: "The retriever family",
    },
    body: (
      <>
        <p>
          How close are two breeds? Follow their lines to the left until they meet. That spot stands for a shared
          ancestor. The sooner the lines meet, the closer the family.
        </p>
        <p>
          The <B c="GOLD">Golden Retriever</B> and the <B c="FCR">Flat-coated Retriever</B> meet almost right away: they are
          almost twins. The <B c="LAB">Labrador</B> is a cousin. The <B c="NEWF">Newfoundland</B> is a distant cousin.
        </p>
        <p className="puppy-try">Tap any two dogs to see where their lines meet.</p>
      </>
    ),
  },
  {
    id: "fool",
    kicker: "Looks can fool you",
    title: "Two hounds, two different families",
    tree: {
      codes: ["DACH", "BEAG", "BASS", "BLDH", "AFGH", "SALU", "AZWK"],
      pair: ["DACH", "AFGH"],
      title: "Sniffing hounds and fast hounds",
    },
    body: (
      <>
        <p>
          The <B c="DACH">Dachshund</B> and the <B c="AFGH">Afghan hound</B> are both called hounds. So they must be close
          family, right? Wrong! Their lines only meet way back.
        </p>
        <p>
          The Dachshund belongs to the sniffing hounds, with the <B c="BEAG">Beagle</B> and the <B c="BASS">Basset Hound</B>.
          The Afghan belongs to a different family, with the <B c="SALU">Saluki</B>.
        </p>
      </>
    ),
  },
  {
    id: "place",
    kicker: "Same place, different jobs",
    title: "Where a dog came from mattered most",
    tree: {
      codes: ["SALU", "AFGH", "AZWK", "SLOU", "GPYR", "ANAT", "KUVZ", "KOMO"],
      notes: { SALU: "fast hunter", AFGH: "fast hunter", GPYR: "sheep guard", ANAT: "sheep guard" },
      pair: ["SALU", "GPYR"],
      title: "Part of the Mediterranean family: fast hunters and sheep guards",
    },
    body: (
      <>
        <p>
          Breeds that share a recent ancestor form a <Term id="clade">family</Term>. This is part of the{" "}
          <Clade id="Mediterranean">Mediterranean</Clade> family, from the lands around the Mediterranean Sea.
        </p>
        <p>
          It has speedy, skinny hunters like the <B c="SALU">Saluki</B> and big, fluffy sheep guards like the{" "}
          <B c="GPYR">Great Pyrenees</B>. People made both kinds of dogs from the same local dogs. Where a dog came from
          mattered more than its job.
        </p>
      </>
    ),
  },
  {
    id: "travel",
    kicker: "Dogs that traveled",
    title: "From Britain to the other side of the world",
    tree: {
      codes: ["BORD", "KELP", "COLL", "SSHP", "AUSS", "AUCD", "OES"],
      notes: { KELP: "Australia", AUCD: "Australia", AUSS: "made in the USA" },
      pair: ["KELP", "BORD"],
      title: "Herding dogs from Britain, and the dogs that traveled",
    },
    body: (
      <>
        <p>
          Most breeds in the study come from Europe, because the idea of official breeds started in Britain. Some dogs went
          with settlers to new places.
        </p>
        <p>
          The <B c="KELP">Kelpie</B> was made in Australia, but its closest family is the <B c="BORD">Border Collie</B> from
          Britain. These herding dogs are all part of the <Clade id="UKRural">UK Rural</Clade> family.
        </p>
      </>
    ),
  },
  {
    id: "mixed",
    kicker: "Breeds that got mixed",
    title: "Some breeds share DNA from other breed families",
    tree: {
      codes: ["GOLD", "FCR", "LAB", "ISET", "ESET", "GORD", "AIRT"],
      links: [
        ["GOLD", "ISET"],
        ["GOLD", "ESET"],
        ["GOLD", "AIRT"],
      ],
      title: "The Golden Retriever shares DNA with two setters and the Airedale Terrier",
    },
    body: (
      <>
        <p>
          A family tree only shows branches splitting apart. But people also mix breeds to make new ones. A dashed line
          means two breeds share big pieces of DNA from a mix not long ago.
        </p>
        <p>
          The <B c="GOLD">Golden Retriever</B> shares DNA with two setters, the <B c="ISET">Irish Setter</B> and the{" "}
          <B c="ESET">English Setter</B>, and with the <B c="AIRT">Airedale Terrier</B>, even though they&rsquo;re in other
          families.
        </p>
      </>
    ),
  },
  {
    id: "missing",
    kicker: "The missing link",
    title: "Ancestors no one has ever seen",
    tree: { ...MEET, ghost: { label: "Ice Age wolves (the missing link)", sisterOf: ["BSJI", "GOLD"] } },
    body: (
      <>
        <p>
          Every spot where two lines meet stands for an ancestor no one has ever seen. Scientists only had DNA from dogs
          alive today, so they worked backward. In the story of people, these unknown ancestors are called{" "}
          <strong>missing links</strong>.
        </p>
        <figure className="ml-fig">
          <MissingLinkFigure />
          <figcaption>
            People didn&rsquo;t come from gorillas. People and gorillas share an ancestor from 8 to 10 million years ago.
            No one has found it yet. Silhouettes: The Nature Box,{" "}
            <a href="https://commons.wikimedia.org/wiki/File:Comparison_of_size_of_western_gorilla_(Gorilla_gorilla)_and_human.svg">
              CC BY-SA 4.0
            </a>
            , rearranged.
          </figcaption>
        </figure>
        <p>Dogs have a missing link too: the old wolves that dogs came from. If scientists found their DNA, they would join the tree here.</p>
      </>
    ),
  },
  {
    id: "families",
    kicker: "Your turn",
    title: "Pick a dog family",
    picker: true,
    body: (
      <p>
        Almost every breed belongs to one of 23 families. Pick a family to see its family tree. Point at a dog to meet it.
      </p>
    ),
  },
];

/**
 * Steps of the Adult story (and retired ids) mapped to the nearest Puppy step, so a link or a
 * switch of reading level lands in the right place. Each Puppy id maps to an Adult step that maps
 * back to it (the page first renders at the Adult level). Links that pin a family or a breed
 * (share links) open the family picker instead; see PuppyStory.tsx.
 */
export const PUPPY_ALIASES: Record<string, string> = {
  ring: "meet",
  root: "meet",
  wedge: "cousins",
  twig: "cousins", // a removed Puppy step: old links land on the next one
  forks: "cousins",
  support: "cousins",
  neighbors: "fool",
  rotate: "fool",
  clades: "place",
  geography: "travel",
  split: "families",
  "missing-links": "missing",
  "c-blocks": "mixed",
  "c-order": "mixed",
  "c-ribbon": "mixed",
  "c-threshold": "mixed",
  "c-width": "mixed",
  "c-hubs": "mixed",
  "c-color": "mixed",
  "c-pug": "mixed",
  "c-populations": "mixed",
  "c-silent": "mixed",
  bundle: "mixed",
  crossings: "mixed",
  "full-chart": "families",
};
