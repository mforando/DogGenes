import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/shared";
import { abs } from "@/lib/site";

const TITLE = "Donate";
const DESCRIPTION =
  "DogGenes is a non-profit project. If you enjoyed it, please consider a donation to one of these dog rescues.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: abs("/donate/") },
};

type Org = {
  name: string;
  site: string;
  donate: string;
  /** Short facts, each from the organization's own site (see `sources`). */
  facts: { label: string; value: string }[];
  about: string;
  /** The pages the profile was written from (kept as a record; not shown on the page). */
  sources: string[];
};

/** Organizations readers are invited to support. Profiles use only what each group says about itself. */
const ORGS: Org[] = [
  {
    name: "Above and Beyond English Setter Rescue",
    site: "https://esrescue.org/",
    donate:
      "https://www.paypal.com/donate?token=9k4_tl2E9ocy1Hwrr-6duQFiUucyY2j0mcMp3_69h4P2KuYqrJWD-FH5XA69HEbLxZcuTIaewmfdy-OA&locale.x=en_US",
    about:
      "A volunteer-run, foster-based rescue for English Setters and Setter mixes who have been surrendered, abandoned, neglected or abused. Every dog in its care is vetted, spayed or neutered and evaluated by a foster volunteer before adoption, and the rescue stays in touch with adopters afterwards to offer support and advice. It receives no state or federal funding: it runs entirely on donations.",
    facts: [
      { label: "Founded", value: "2004" },
      { label: "Dogs rescued", value: "More than 3,500" },
      { label: "Where", value: "Based in Havertown, Pennsylvania, with foster homes across the US and Canada" },
      { label: "Status", value: "Non-profit 501(c)(3) charity" },
    ],
    sources: ["https://esrescue.org/", "https://esrescue.org/mission/"],
  },
  {
    name: "New Beginnings International Sporting Dog Rescue",
    site: "https://www.newbeginningsrescue.org/",
    donate: "https://www.newbeginningsrescue.org/donate",
    about:
      "Rescues abandoned, neglected and abused sporting dogs (setters, Brittanys and other spaniels, pointers and retrievers) from harsh conditions in Greece and other countries where hunting dogs are often discarded or mistreated. The rescue provides shelter, vaccinations, medical treatment and rehabilitation, then its volunteers transport the dogs to countries where they can find loving, permanent homes.",
    facts: [
      { label: "Dogs", value: "Setters, Brittanys, spaniels, pointers and retrievers" },
      { label: "Rescues from", value: "Greece and the Mediterranean, and more recently Türkiye and Serbia" },
      { label: "Adopts to", value: "The US, Canada, the UK and Europe" },
      { label: "Mailing address", value: "Chelsea, Michigan" },
    ],
    sources: ["https://www.newbeginningsrescue.org/", "https://www.newbeginningsrescue.org/about-our-rescue"],
  },
  {
    name: "Dog CEO API",
    site: "https://dog.ceo/dog-api",
    donate: "https://buymeacoffee.com/elliottlan",
    about:
      "A free collection of open-source dog pictures, which it calls the internet's biggest, and the source of many of the breed photos on this site. Its original images come from the Stanford Dogs Dataset, and dog owners can add photos of their own dogs through GitHub. Donations help pay its hosting bills and keep it free for everyone to use.",
    facts: [
      { label: "Used here for", value: "Breed photos across this site" },
      { label: "Images from", value: "The Stanford Dogs Dataset, plus photos sent in by dog owners" },
      { label: "Cost", value: "Free to access and use" },
      { label: "Donations go to", value: "Hosting bills" },
    ],
    sources: ["https://dog.ceo/dog-api", "https://dog.ceo/dog-api/about"],
  },
];

export default function Page() {
  return (
    <>
      <SiteNav />
      <main className="purpose donate-page">
        <header className="pairs-head">
          <p className="eyebrow">Donate</p>
          <h1>Support <span className="donate-mark">dogs</span></h1>
          <p className="pairs-lede">
            This project is completely non-profit. There are no ads, no paywall and nothing for sale. I built it to explore
            AI-assisted web development, to brush up on my scrollytelling and data visualization skills, to try out new
            data visualization and interaction techniques, and to learn more about dogs.
          </p>
          <p className="pairs-lede">
            It still took a lot of work. If you found it interesting, I&rsquo;d encourage you to donate to one of the
            organizations below.
          </p>
          <p className="pairs-lede donate-note">
            <em>Please note, I am not affiliated with any of the organizations below.</em>
          </p>
        </header>

        <h2 className="about-h">Where to give</h2>
        <ul className="donate-orgs">
          {ORGS.map((o) => (
            <li key={o.name} className="donate-org">
              <h3>{o.name}</h3>
              <p className="donate-about">{o.about}</p>
              <dl className="donate-facts">
                {o.facts.map((f) => (
                  <div key={f.label}>
                    <dt>{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="donate-actions">
                <a className="donate-btn" href={o.donate} target="_blank" rel="noopener noreferrer">
                  Donate to {o.name} <span aria-hidden>→</span>
                </a>
                <a className="donate-site" href={o.site} target="_blank" rel="noopener noreferrer">
                  Visit their website
                </a>
              </p>
            </li>
          ))}
        </ul>

        <p className="about-links">
          Donations go straight to the organization. DogGenes never sees or handles them.{" "}
          <Link href="/about/">About Me &amp; My Dogs →</Link>
        </p>
      </main>
    </>
  );
}
