import type { ReactNode } from "react";
import { MODERN_BREEDS } from "./history";
import AncientBreeds from "@/components/AncientBreeds";
import DigSites from "@/components/DigSites";
import Link from "next/link";
import { B, Clade, Term } from "@/components/Hints";

/**
 * Step text for the "Puppy" (about 5th-grade) and "Dog Genius" (scientist) reading levels
 * of the history of dogs (the home page). "Adult" uses each step's own body in steps.tsx.
 * Steps, timeline and visuals are the same at every level; only the words change.
 */
export const HISTORY_LEVEL_BODIES: Record<string, { puppy: ReactNode; pro: ReactNode }> = {};
const L = (id: string, puppy: ReactNode, pro: ReactNode) => {
  HISTORY_LEVEL_BODIES[id] = { puppy, pro };
};

const DATED = MODERN_BREEDS.length;
const STUDY_BREEDS = 161;
const Stats = ({ dated, undated }: { dated: ReactNode; undated: ReactNode }) => (
  <div className="hx-stats">
    <div>
      <span className="hx-num">{DATED}</span>
      <span>{dated}</span>
    </div>
    <div>
      <span className="hx-num muted">{STUDY_BREEDS - DATED}</span>
      <span>{undated}</span>
    </div>
  </div>
);

L(
  "modern",
  <>
    <p>
      Most dog breeds are pretty new. In 1859, people in England held the first dog show. Soon,
      clubs kept lists of every puppy&rsquo;s parents. After that, only dogs on a breed&rsquo;s
      list could have puppies in that breed.
    </p>
    <p>
      The timeline shows when some breeds began, from the <B c="JACK">Jack Russell terrier</B> in 1819 to the <B c="AHRT">American hairless terrier</B>{" "}
      in 1972. Tap a photo to read its story.
    </p>
    <Stats
      dated={<>breeds with a known birthday</>}
      undated={<>with <strong>no birthday on record</strong>. They grew slowly from village and farm dogs.</>}
    />
  </>,
  <>
    <p>
      Formal breeds are a 19th-century invention. The Kennel Club, founded in Britain in 1873
      as the world&rsquo;s first national breed registry, and the clubs that followed it keep
      written standards and <strong>studbooks</strong>: a dog is registered as purebred only if its
      parents are. Closing a studbook ends gene flow into the breed, so
      every later dog descends from a small founder group under strong selection. Parker et
      al. call this the Victorian breed explosion; it is why most breeds are genetically young,
      uniform within and sharply bounded from one another: most of the haplotype sharing within
      each clade dates to the last 200 years.
    </p>
    <p>
      Plotted: study breeds with a documented founding date, from the <B c="JACK">Jack Russell terrier</B> (1819) to the <B c="AHRT">American hairless terrier</B>{" "}
      (1972).
    </p>
    <Stats
      dated={<>breeds with a documented or approximate founding date</>}
      undated={<>of the study&rsquo;s {STUDY_BREEDS} breeds have <strong>no recorded founding</strong>: landraces formalized from older regional populations.</>}
    />
  </>,
);

L(
  "first",
  <>
    <p>
      Now go back 11,400 years, to when people first started farming. The new breeds squish into
      a thin line on the right. Dogs were the <strong>first animals people ever tamed</strong>. They
      lived with people before there were cows, sheep or wheat fields.
    </p>
    <p>
      A few kinds of dogs are much older than breed clubs. Some have a rough age on the timeline.
      Five are so old that no one knows when they began.
    </p>
    <AncientBreeds />
  </>,
  <>
    <p>
      At Holocene scale the modern breeds collapse into the last two centuries. The dog is the
      earliest domesticate: it lived with hunter-gatherers thousands of years before the Neolithic
      domestication of livestock and cereals (~11,400 years ago), and is the only animal known
      to have been domesticated during the Pleistocene.
    </p>
    <p>
      A minority of breeds carry ancestry that predates the Victorian expansion. Those with
      approximate origins (archaeology, iconography or ancient-DNA continuity) are plotted; five
      have no agreed date.
    </p>
    <AncientBreeds />
  </>,
);

L(
  "wolves",
  <>
    <p>
      Now go way back, to the Ice Age. Here&rsquo;s a surprise: dogs did <em>not</em> come from
      the <B c="WOLF">grey wolves</B> we see today. They came from a <strong>group of Ice Age wolves that is gone
      now</strong>. Dogs and wolves went separate ways between 40,000 and 27,000 years ago.
    </p>
    <p>
      Later it got so cold that most wolves died. The few that were left spread out again from
      near Alaska. So today&rsquo;s <B c="WOLF">grey wolf</B> is a dog&rsquo;s cousin, not its great-grandparent.
    </p>
    <p>
      Where did the first dogs live? Scientists still don&rsquo;t agree. Some say <strong>East
      Asia</strong>. Some say <strong>Siberia</strong>. Some say <strong>Europe</strong>.
    </p>
  </>,
  <>
    <p>
      Dogs do not descend from any living wolf population. In genome sequences, no extant wolf
      population is closer to dogs than any other; dogs and wolves are instead sister lineages
      that split from a <strong>now-extinct Late Pleistocene wolf population</strong>. A radiocarbon-dated,
      35,000-year-old wolf genome from the Taimyr Peninsula calibrates the mutation clock and
      puts that split ~40,000–27,000 years ago.
    </p>
    <p>
      Wolves then passed through a severe bottleneck near the Last Glacial Maximum (~25,000 years
      ago), and a lineage expanding out of Beringia replaced most others. So the <B c="WOLF">grey wolf</B>{" "}
      rooting the dog tree is a sister lineage, not an ancestor.
    </p>
    <p>
      Genomes from 72 ancient wolves show that all dogs derive mostly from an eastern
      wolf source, with extra Southwest Asian wolf ancestry in dogs of Southwest Asia, Africa
      and southern Europe: either two domestications or later gene flow from local wolves.
    </p>
  </>,
);

L(
  "fossils",
  <>
    <p>
      The oldest bones that everyone agrees came from a dog were found in <strong>Erralla,
      Spain</strong>. They are about 17,500 years old. In Germany, a puppy was buried with two
      people about 14,200 years ago. The puppy had been very sick, and someone took care of it.
    </p>
    <DigSites />
    <p>
      Some even older skulls look a bit like a dog&rsquo;s. But scientists argue about them.
      Skulls that clearly look like a dog&rsquo;s show up about 11,000 years ago.
    </p>
  </>,
  <>
    <p>
      The earliest generally accepted dog remains are from <strong>Erralla, Spain</strong> (~17,500
      years ago). At <strong>Bonn-Oberkassel</strong>, a juvenile dog was buried with two humans
      ~14,200 years ago. Its teeth record a severe canine distemper infection at about 19–23
      weeks that it survived for weeks, which would have required nursing: the oldest undisputed
      joint burial, and evidence that people cared for dogs, not just used them.
    </p>
    <DigSites />
    <p>
      Putative Paleolithic dogs from Goyet, Belgium (~36,000 years) and Razboinichya Cave,
      Altai (~33,300 years) have shortened, broadened snouts, but whether these are dogs or
      unusual wolves is disputed. Goyet&rsquo;s mitochondrial <Term id="dna">DNA</Term> falls outside both modern dogs and
      wolves, consistent with an extinct wolf lineage or a failed early domestication.{" "}
      Unambiguously dog-like skulls appear ~11,000 years ago.
    </p>
  </>,
);

L(
  "how",
  <>
    <p>
      How did a wild wolf turn into a dog? Scientists have a few ideas. Maybe brave, calm wolves
      came close to people&rsquo;s camps to eat scraps. Maybe wolves and people hunted the same
      reindeer and became a team. Maybe people shared extra meat with wolves in the long winters.
    </p>
    <p>
      The <Term id="dna">DNA</Term> shows what changed most: how dogs <strong>act</strong>. Dogs got genes that help them stay
      calm and friendly. When you and your dog look into each other&rsquo;s eyes, both of your
      brains make a feel-good chemical called oxytocin.
    </p>
  </>,
  <>
    <p>
      Three non-exclusive models compete. In the <strong>commensal</strong> pathway, less fearful wolves
      exploited human refuse and selected themselves for tameness. In the <strong>partnership</strong> model,
      wolves and hunter-gatherers hunted together and defended each other. In the <strong>provisioning</strong> model, people
      fed wolves the lean meat they could not eat themselves in Ice Age winters, when a
      protein-only diet is toxic to humans but not to wolves.
    </p>
    <p>
      Genome scans comparing dogs with wolves find selection mostly on <strong>behavioral</strong> and
      metabolic genes: neural development, and fat and starch digestion. Dogs carry extra copies
      of <em>AMY2B</em>, the pancreatic amylase gene, an adaptation to starch from early farming.{" "}
      And mutual gaze raises oxytocin in both dog and owner.
    </p>
  </>,
);

L(
  "lineages",
  <>
    <p>
      By the end of the Ice Age, 11,700 years ago, there were already at least <strong>five big dog
      families</strong>. Scientists found old dogs near the <Clade id="Mediterranean">Mediterranean</Clade> Sea, in Russia, in Siberia and
      in the Americas. The fifth family is the New Guinea singing dog, which is still alive today.
    </p>
    <p>
      Breeds came much later, and in a different way. In nature, the world decides which pups
      grow up and have puppies. Breeds were made by <strong>people picking which dogs got to have
      puppies</strong>. That can make dogs sick: see how on the <Link href="/breeding/">Breeding</Link> tab.
    </p>
  </>,
  <>
    <p>
      Ancient dog genomes show that by the Pleistocene–Holocene transition (~11,700 years ago)
      at least <strong>five lineages</strong> had already diverged: Levantine, Karelian, Baikal, ancient
      American and the New Guinea singing dog. Early American dogs share an origin with
      early Siberian dogs, and were almost entirely replaced after European contact.
    </p>
    <p>
      Breeds are recent formalizations of that structure, produced by a different regime: strong
      artificial selection on a few traits, small founder groups, closed studbooks and heavy use
      of popular sires, which spreads one male&rsquo;s genes through a breed and reduces its genetic
      diversity. The result is breeds that are uniform within and share recent
      ancestry mostly with breeds of the same clade, which makes a breed tree a poor
      analogue of a species phylogeny. The <Link href="/breeding/">Breeding</Link> tab simulates
      careful and popular-sire breeding and what they mean for inherited disease.
    </p>
  </>,
);
