import { puppyGlyph } from "./puppyGlyph";

/**
 * A toy genetics model for the Breeding tab: how a puppy mixes its parents, and how the way a breed
 * is founded changes how often a hidden recessive disease turns up.
 *
 * Each dog has four DNA "blocks", each from one of six founding family lines (drawn as four stripes in
 * that line's colour and pattern), a body shape (a Golden Retriever or a Poodle silhouette)
 * and two copies of one disease gene. A puppy takes each block, its shape and one disease copy from its
 * mother or its father at random. One copy of the disease gene does nothing (a carrier); two make
 * the dog sick. Everything is seeded, so the page tells the same story on every visit.
 */

/**
 * The six founding lines: three unrelated Golden Retriever families and three Poodle families, as
 * when breeders build a doodle breed. Each line is one colour and pattern on the page, and each breed
 * one LilPuppies silhouette (traced from Dog CEO photos; credited in citations.ts and SOURCES.md).
 */
export const BREEDS = [
  { code: "SPOO", breed: "Poodle", name: "Poodle family 1" },
  { code: "GOLD", breed: "Golden Retriever", name: "Golden Retriever family 2" },
  { code: "SPOO", breed: "Poodle", name: "Poodle family 2" },
  { code: "SPOO", breed: "Poodle", name: "Poodle family 3" },
  { code: "GOLD", breed: "Golden Retriever", name: "Golden Retriever family 1" },
  { code: "GOLD", breed: "Golden Retriever", name: "Golden Retriever family 3" },
].map((b) => ({ ...b, glyph: puppyGlyph(b.code)! }));
export const LINES = BREEDS.length;
const BLOCKS = 4;

export type Dog = {
  id: string;
  /** Generation (0: founders). */
  g: number;
  glyph: string;
  /** The founding line of each DNA block. */
  blocks: number[];
  /** The two copies of the disease gene: true is the faulty one. */
  dis: [boolean, boolean];
  male: boolean;
  mom?: string;
  dad?: string;
  /** Share of each founding line in the dog's ancestry. */
  anc: number[];
  /**
   * Coefficient of inbreeding (Wright's F): the chance that the two copies of a gene the dog
   * carries are the same ancestor's copy, inherited down both sides of its family. Measured back
   * to the founders, who count as unrelated.
   */
  coi: number;
  momD?: Dog;
  dadD?: Dog;
  /** Which parent each DNA block came from (0: mother, 1: father); founders have none. */
  from?: number[];
};

export const sick = (d: Dog) => d.dis[0] && d.dis[1];
export const carrier = (d: Dog) => d.dis[0] !== d.dis[1];

/** Seeded random numbers (mulberry32). */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
type Rand = () => number;
const pick = <T,>(xs: T[], r: Rand) => xs[Math.floor(r() * xs.length)];
function shuffle<T>(xs: T[], r: Rand) {
  const a = xs.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}


function founder(line: number, r: Rand, id: string, faulty: boolean, male: boolean): Dog {
  const anc = new Array(LINES).fill(0);
  anc[line] = 1;
  return { id, g: 0, glyph: BREEDS[line].glyph, blocks: new Array(BLOCKS).fill(line), dis: [faulty, false], male, anc, coi: 0 };
}

/** A puppy of `mom` and `dad`. */
export function breed(mom: Dog, dad: Dog, r: Rand, id: string, g: number, male = r() < 0.5): Dog {
  // Same draws, in the same order, as always (the seeded stories depend on it): shape, then each block.
  const glyph = r() < 0.5 ? mom.glyph : dad.glyph;
  const from = mom.blocks.map(() => (r() < 0.5 ? 0 : 1));
  return {
    id,
    g,
    glyph,
    blocks: from.map((f, i) => (f ? dad.blocks[i] : mom.blocks[i])),
    from,
    dis: [mom.dis[r() < 0.5 ? 0 : 1], dad.dis[r() < 0.5 ? 0 : 1]],
    male,
    mom: mom.id,
    dad: dad.id,
    anc: mom.anc.map((x, i) => (x + dad.anc[i]) / 2),
    coi: kinship(mom, dad),
    momD: mom,
    dadD: dad,
  };
}

/**
 * The coefficient of kinship of two dogs: the chance that a gene copy picked at random from each
 * is the same ancestor's copy. A puppy's COI is its parents' kinship. Standard recursion: go up
 * through the younger dog's parents; a dog with itself is ½(1 + its own COI); founders are unrelated.
 */
const kinMemo = new WeakMap<Dog, Map<Dog, number>>();
export function kinship(a: Dog, b: Dog): number {
  if (a === b) return 0.5 * (1 + a.coi);
  if (a.g > b.g) [a, b] = [b, a];
  const memo = kinMemo.get(a) ?? new Map<Dog, number>();
  kinMemo.set(a, memo);
  const hit = memo.get(b);
  if (hit !== undefined) return hit;
  const k = b.momD && b.dadD ? 0.5 * (kinship(a, b.momD) + kinship(a, b.dadD)) : 0;
  memo.set(b, k);
  return k;
}
/** How a careful breeder ranks a pairing: the puppies' COI first, then (to break ties) shared breeds. */
const pairCost = (a: Dog, b: Dog) => kinship(a, b) + 0.001 * a.anc.reduce((s, x, i) => s + Math.min(x, b.anc[i]), 0);

/** The founding line a puppy's block came through from one parent (its first block that matches). */
export const passedLine = (child: Dog, parent: Dog) => {
  const i = child.blocks.findIndex((b, k) => b === parent.blocks[k]);
  return parent.blocks[i < 0 ? 0 : i];
};


// ---------- the crowd: eight lines, then random mixing ----------

export const CROWD_PER_LINE = 16;

/** 96 founders, 16 of each breed; about one in eight carries the disease gene. */
export function crowd(seed = 11): Dog[] {
  const r = rng(seed);
  const out: Dog[] = [];
  for (let line = 0; line < LINES; line++)
    for (let k = 0; k < CROWD_PER_LINE; k++) out.push(founder(line, r, `c${line}-${k}`, r() < 0.125, k % 2 === 0));
  return out;
}

/** Random mating for `gens` generations at a constant size: the generations, founders first. */
export function mixGenerations(pop: Dog[], gens: number, seed = 5): Dog[][] {
  const r = rng(seed);
  const out = [pop];
  for (let g = 1; g <= gens; g++) {
    const prev = out[g - 1];
    const moms = prev.filter((d) => !d.male);
    const dads = prev.filter((d) => d.male);
    out.push(prev.map((_, i) => breed(pick(moms, r), pick(dads, r), r, `m${g}-${i}`, g, i % 2 === 0)));
  }
  return out;
}

// ---------- building a breed: a small family tree, two ways ----------

/**
 * A family tree: its generations, the popular sires (risky), and the accident (careful): a brother
 * and sister from one litter, left together unneutered, who mated (`accident`: their ids) and the
 * puppies they had (`accidentPups`).
 */
export type Pedigree = { gens: Dog[][]; sires: Set<string>; accident: string[]; accidentPups: Set<string> };
export type Way = "careful" | "risky";

/**
 * Eight founders, then three generations of four litters of two (a son and a daughter).
 * Careful: founders from all six families, and every pairing the one with the lowest COI for the
 * puppies (the least related pair) available. Risky: the same eight founders (passed in), and a
 * popular sire (a male carrier, unknowingly) who fathers three of the four litters; his son takes
 * over in the next generation.
 */
function pedigree(way: Way, seed: number, founders?: Dog[]): Pedigree | null {
  const r = rng(seed);
  const p = way === "careful" ? "pc" : "pr";
  let g0 = founders;
  if (!g0) {
    // All six families, plus two more founders from two of them; founders alternate male, female.
    const lines = shuffle([...shuffle([...Array(LINES).keys()], r), ...shuffle([...Array(LINES).keys()], r).slice(0, 2)], r);
    const carriers = new Set(shuffle([0, 1, 2, 3, 4, 5, 6, 7], r).slice(0, 2));
    g0 = lines.map((line, i) => founder(line, r, `${p}0-${i}`, carriers.has(i), i % 2 === 0));
  }
  const gens = [g0];
  const sires = new Set<string>();
  let accident: string[] = [];
  let sire: Dog | null = way === "risky" ? (g0.find((d) => d.male && carrier(d)) ?? null) : null;
  if (way === "risky" && !sire) return null;
  for (let g = 1; g <= 3; g++) {
    const prev = gens[g - 1];
    const males = prev.filter((d) => d.male);
    const females = shuffle(prev.filter((d) => !d.male), r);
    let pairs: [Dog, Dog][];
    if (way === "careful") {
      const free = new Set(males);
      pairs = [];
      let fs = females;
      // The last generation: one litter's brother and sister were never separated or neutered, and mated.
      if (g === 3) {
        const k = Math.floor(r() * 4);
        const bro = prev[2 * k], sis = prev[2 * k + 1];
        pairs.push([sis, bro]);
        free.delete(bro);
        fs = females.filter((f) => f !== sis);
        accident = [sis.id, bro.id];
      }
      pairs.push(...fs.map((f): [Dog, Dog] => {
        const m = [...free].sort((a, b) => pairCost(f, a) - pairCost(f, b))[0];
        free.delete(m);
        return [f, m];
      }));
    } else {
      sires.add(sire!.id);
      const others = males.filter((m) => m !== sire);
      pairs = females.map((f, i) => [f, i < 3 ? sire! : pick(others.length ? others : males, r)]);
    }
    const next: Dog[] = [];
    pairs.forEach(([mom, dad], i) => {
      next.push(breed(mom, dad, r, `${p}${g}-${2 * i}`, g, true));
      next.push(breed(mom, dad, r, `${p}${g}-${2 * i + 1}`, g, false));
    });
    gens.push(next);
    // His successor: one of his sons, chosen for looks (the gene can't be seen).
    if (way === "risky") sire = pick(next.filter((d) => d.male && d.dad === sire!.id), r) ?? sire;
  }
  const accidentPups = new Set(gens[3].filter((d) => d.mom === accident[0] && d.dad === accident[1]).map((d) => d.id));
  return { gens, sires, accident, accidentPups };
}

// ---------- scaled up: 60 dogs, ten generations ----------

/**
 * Careful: all six families, and each mother is paired with whichever of six random males gives the
 * puppy the lowest COI.
 * Risky: three lines, and one popular sire (a carrier) fathers half of every generation, his son
 * taking over each time. Both start with the same six carriers in 60 dogs.
 */
function population(way: Way, seed: number, n = 60, gens = 10): Dog[] {
  const r = rng(seed);
  const p = way === "careful" ? "qc" : "qr";
  const nl = way === "careful" ? LINES : 3;
  const lineOf = shuffle([...Array(LINES).keys()], r).slice(0, nl);
  const carriers = new Set(shuffle([...Array(n).keys()].slice(1), r).slice(0, way === "careful" ? 6 : 5));
  if (way === "risky") carriers.add(0); // the popular sire
  let pop = [...Array(n).keys()].map((i) => founder(lineOf[i % nl], r, `${p}0-${i}`, carriers.has(i), i % 2 === 0));
  let sire = pop[0];
  for (let g = 1; g <= gens; g++) {
    const moms = pop.filter((d) => !d.male);
    const dads = pop.filter((d) => d.male);
    const others = shuffle(dads.filter((d) => d !== sire), r).slice(0, 3);
    const next = pop.map((_, i) => {
      const mom = pick(moms, r);
      let dad: Dog;
      if (way === "careful") dad = shuffle(dads, r).slice(0, 6).sort((a, b) => pairCost(mom, a) - pairCost(mom, b))[0];
      else dad = r() < 0.5 ? sire : pick(others, r);
      return breed(mom, dad, r, `${p}${g}-${i}`, g, i % 2 === 0);
    });
    if (way === "risky") sire = pick(next.filter((d) => d.male && d.dad === sire.id), r) ?? pick(next.filter((d) => d.male), r);
    pop = next;
  }
  return pop;
}

export type Scenario = {
  crowd: Dog[];
  mix: Dog[][];
  tree: Record<Way, Pedigree>;
  pop: Record<Way, Dog[]>;
};

/**
 * The page's story, from the first seeds that tell it typically: random mixing keeps sick dogs
 * rare; the careful breed has none in its last generation and the risky one several; scaled up,
 * the careful way has at most one sick dog in 60 and the risky way many.
 */
let cached: Scenario | null = null;
export function scenario(): Scenario {
  if (cached) return cached;
  const c = crowd();
  // Random mixing: the first seed whose last generation has a sick dog or two (rare, but it happens).
  let mix = mixGenerations(c, 5);
  for (let s = 1; s < 5000; s++) {
    const m = mixGenerations(c, 5, s);
    const n = m[5].filter(sick).length;
    if (n >= 1 && n <= 2) { mix = m; break; }
  }
  let tree: Record<Way, Pedigree> | null = null;
  for (let s = 1; s < 5000 && !tree; s++) {
    const careful = pedigree("careful", s)!;
    const risky = pedigree("risky", s, careful.gens[0]);
    if (!risky) continue;
    const last = (t: Pedigree) => t.gens[3].filter(sick).length;
    if (careful.gens.flat().every((d) => !sick(d) && (careful.accidentPups.has(d.id) || d.coi <= 0.0625)) && last(risky) >= 3 && foundersLeft(risky.gens[3]) <= foundersLeft(careful.gens[3]) - 4) tree = { careful, risky };
  }
  let pop: Record<Way, Dog[]> | null = null;
  for (let s = 1; s < 5000 && !pop; s++) {
    const careful = population("careful", s);
    const risky = population("risky", s);
    const ns = risky.filter(sick).length;
    if (careful.filter(sick).length <= 1 && careful.filter(carrier).length >= 4 && ns >= 8 && ns <= 16) pop = { careful, risky };
  }
  cached = { crowd: c, mix, tree: tree!, pop: pop! };
  return cached;
}

/** A fresh run of the scaled-up comparison, unseeded (the "Run again" button). */
export function rerunPopulations(): Record<Way, Dog[]> {
  const s = Math.floor(Math.random() * 1e9);
  return { careful: population("careful", s), risky: population("risky", s + 1) };
}

/** One of Wright's paths behind a dog's COI: up from its father to a shared ancestor and down to its mother. */
export type WrightPath = {
  /** The shared ancestor. */
  anc: Dog;
  /** The father's side: the father, then each dog up to (and including) the ancestor. */
  sire: Dog[];
  /** The mother's side, the same way. */
  dam: Dog[];
  /** Generations from the father (n₁) and from the mother (n₂) up to the ancestor. */
  n1: number;
  n2: number;
  /** This path's share of the COI: (½)^(n₁ + n₂ + 1) × (1 + F_A). */
  term: number;
};

/**
 * Wright's path method: every path that runs up from a dog's father to an ancestor he shares with
 * its mother and back down to her, with no dog on it twice. The terms add up to the dog's COI
 * (the same number the kinship recursion above gives).
 */
export function wrightPaths(x: Dog): WrightPath[] {
  const s = x.dadD, d = x.momD;
  if (!s || !d) return [];
  // Every line up from a dog: itself, then through either parent, to each of its ancestors.
  const ups = (a: Dog): Dog[][] => {
    const out: Dog[][] = [[a]];
    for (const p of [a.dadD, a.momD]) if (p) for (const q of ups(p)) out.push([a, ...q]);
    return out;
  };
  const dams = ups(d);
  const out: WrightPath[] = [];
  for (const p1 of ups(s)) {
    const anc = p1[p1.length - 1];
    const seen = new Set(p1);
    for (const p2 of dams) {
      if (p2[p2.length - 1] !== anc || p2.slice(0, -1).some((q) => seen.has(q))) continue;
      const n1 = p1.length - 1, n2 = p2.length - 1;
      out.push({ anc, sire: p1, dam: p2, n1, n2, term: 0.5 ** (n1 + n2 + 1) * (1 + anc.coi) });
    }
  }
  return out.sort((a, b) => b.term - a.term);
}

/** The founder a dog's DNA block `i` came from: follow the block up through whichever parent passed it on. */
export function founderOf(d: Dog, i: number): Dog {
  return d.from && d.momD && d.dadD ? founderOf(d.from[i] ? d.dadD : d.momD, i) : d;
}

/** How many different founders' DNA is still found among these dogs: a simple measure of diversity. */
export function foundersLeft(dogs: Dog[]): number {
  return new Set(dogs.flatMap((d) => d.blocks.map((_, i) => founderOf(d, i)))).size;
}
