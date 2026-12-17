/** One citation line: what it is, where to find it, and its license. */
export type Cite = { text: string; url: string; license: string };

const C = {
  parker: {
    text: "Parker H.G. et al. (2017). Genomic analyses reveal the influence of geographic origin, migration, and hybridization on modern dog breed development. Cell Reports 19(4):697–708, with supplementary data",
    url: "https://doi.org/10.1016/j.celrep.2017.03.079",
    license: "CC BY 4.0",
  },
  dogceo: {
    text: "Dog photos: Dog CEO API, images from the Stanford Dogs Dataset (ImageNet)",
    url: "https://dog.ceo/dog-api/",
    license: "non-commercial research & education",
  },
  commons: {
    text: "More breed photos: Wikimedia Commons contributors; photographer and license for each in SOURCES.md",
    url: "https://github.com/mforando/DogGenes/blob/main/SOURCES.md#wikimedia-commons-photo-credits",
    license: "CC BY / CC BY-SA / CC0 / public domain",
  },
  breedHistories: {
    text: "Breed founding dates, origins and original jobs: standard breed-club histories (e.g. American Kennel Club)",
    url: "https://www.akc.org/dog-breeds/",
    license: "© the breed clubs; facts only, not openly licensed"
  },
  naturalEarth: {
    text: "Map outlines: Natural Earth via world-atlas",
    url: "https://www.naturalearthdata.com/",
    license: "public domain",
  },
  wikiDomestication: { text: "Wikipedia: Domestication of the dog", url: "https://en.wikipedia.org/wiki/Domestication_of_the_dog", license: "CC BY-SA 4.0" },
  wikiGlacial: { text: "Wikipedia: Last Glacial Period; Last Glacial Maximum", url: "https://en.wikipedia.org/wiki/Last_Glacial_Period", license: "CC BY-SA 4.0" },
  wikiBonn: { text: "Wikipedia: Bonn–Oberkassel dog", url: "https://en.wikipedia.org/wiki/Bonn%E2%80%93Oberkassel_dog", license: "CC BY-SA 4.0" },
  wikiPaleo: { text: "Wikipedia: Paleolithic dog", url: "https://en.wikipedia.org/wiki/Paleolithic_dog", license: "CC BY-SA 4.0" },
  wikiBreeds: { text: "Wikipedia breed articles (Siberian Husky, Chow Chow, Basenji, Saluki, Shar Pei, Lhasa Apso and others): ancient-breed origin dates (every article listed, A to Z by breed)", url: "/sources/breeds/", license: "CC BY-SA 4.0" },
  parker2004: { text: "Parker H.G. et al. (2004). Genetic structure of the purebred domestic dog. Science 304(5674):1160–1164", url: "https://doi.org/10.1126/science.1097406", license: "© AAAS; not openly licensed" },
  rosenberg: { text: "Rosenberg N.A. et al. (2002). Genetic structure of human populations. Science 298(5602):2381–2385", url: "https://doi.org/10.1126/science.1078311", license: "© AAAS; not openly licensed" },
  boyko: { text: "Boyko A.R. et al. (2010). A simple genetic architecture underlies morphological variation in dogs. PLOS Biology 8(8):e1000451", url: "https://doi.org/10.1371/journal.pbio.1000451", license: "CC0 1.0" },
  yengo: { text: "Yengo L. et al. (2022). A saturated map of common genetic variants associated with human height. Nature 610:704–712", url: "https://doi.org/10.1038/s41586-022-05275-y", license: "CC BY 4.0" },
  wolfPhoto: {
    text: "Grey wolf portrait (\"Loup gris (Canis lupus)\") by Clément Bardot, Wikimedia Commons; cropped and morphed into ten Dog CEO dog photos (the morph video is shared under the same license)",
    url: "https://commons.wikimedia.org/wiki/File:Loup_gris_(Canis_lupus_).jpg",
    license: "CC BY-SA 4.0",
  },
  silhouettes: {
    text: "Gorilla and human silhouettes from \"Comparison of size of western gorilla (Gorilla gorilla) and human\" by The Nature Box, Wikimedia Commons; rearranged",
    url: "https://commons.wikimedia.org/wiki/File:Comparison_of_size_of_western_gorilla_(Gorilla_gorilla)_and_human.svg",
    license: "CC BY-SA 4.0",
  },
  resnet: {
    text: "He K. et al. (2016). Deep residual learning for image recognition (ResNet-50), via torchvision's pretrained IMAGENET1K_V2 weights",
    url: "https://pytorch.org/vision/stable/models/generated/torchvision.models.resnet50.html",
    license: "torchvision: BSD-3-Clause",
  },
  stanfordDogs: {
    text: "Khosla A. et al. (2011). Novel dataset for fine-grained image categorization: Stanford Dogs (ImageNet)",
    url: "http://vision.stanford.edu/aditya86/ImageNetDogs/",
    license: "non-commercial research & education",
  },
  akc: { text: "American Kennel Club: Most Popular Dog Breeds, annual rankings 2021–2025", url: "https://www.akc.org/most-popular-breeds/", license: "© American Kennel Club; rankings used as facts, not openly licensed" },
  tidytuesday: { text: "AKC breed rankings 2013–2020, compiled by K. Kakey and the R4DS TidyTuesday project (2022-02-01)", url: "https://github.com/rfordatascience/tidytuesday/tree/main/data/2022/2022-02-01", license: "CC0 (compilation)" },
  wikiTopBreeds: { text: "Wikipedia: Beagle, Poodle and American Cocker Spaniel (years at #1); AKC: Top Ten Breeds of the 1940s", url: "https://www.akc.org/expert-advice/lifestyle/did-you-know/top-ten-breeds-of-the-1940s/", license: "CC BY-SA 4.0 (Wikipedia)" },
  omia: { text: "OMIA: Online Mendelian Inheritance in Animals (University of Sydney)", url: "https://omia.org/", license: "CC BY" },
  donner: {
    text: "Donner J. et al. (2018). Frequency and distribution of 152 genetic disease variants in over 100,000 mixed breed and purebred dogs. PLOS Genetics 14(4):e1007361; data on Dryad",
    url: "https://doi.org/10.1371/journal.pgen.1007361",
    license: "CC BY 4.0 / CC0",
  },
  brown: {
    text: "Brown E.A. et al. (2017). FGF4 retrogene on CFA12 is responsible for chondrodystrophy and intervertebral disc disease in dogs. PNAS 114(43):11476–11481",
    url: "https://doi.org/10.1073/pnas.1709082114",
    license: "PNAS open access license",
  },
  marchant: {
    text: "Marchant T.W. et al. (2017). Canine brachycephaly is associated with a retrotransposon-mediated missplicing of SMOC2. Current Biology",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5462623",
    license: "CC BY 4.0",
  },
  karmi: {
    text: "Karmi N. et al. (2010), Am. J. Vet. Res.; Bannasch D. et al. (2008), PLOS Genetics: hyperuricosuria (SLC2A9)",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5551899",
    license: "© the publishers; not openly licensed"
  },
  dogwellnet: { text: "DogWellNet (International Partnership for Dogs)", url: "https://dogwellnet.com/", license: "© International Partnership for Dogs; not openly licensed" },
  dap: { text: "Dog Aging Project open data", url: "https://dogagingproject.org/open_data_access/", license: "Dog Aging Project data-use terms" },
  nyc: {
    text: "NYC Dog Licensing Dataset, NYC Department of Health and Mental Hygiene (NYC Open Data); modified for this site",
    url: "https://data.cityofnewyork.us/Health/NYC-Dog-Licensing-Dataset/nu7n-tubp",
    license: "NYC Open Data Terms of Use",
  },
  toronto: {
    text: "Licensed Dog and Cat Names; Licensed Dogs and Cats Reports; Licensed Dogs and Cats. City of Toronto Open Data (dogs only). Contains information licensed under the Open Government Licence – Toronto",
    url: "https://open.toronto.ca/dataset/licensed-dog-and-cat-names/",
    license: "Open Government Licence – Toronto",
  },
  torontoCensus: {
    text: "Statistics Canada, 2021 Census (custom tabulation): ethnic or cultural origin, via City of Toronto Ward Profiles (25-Ward Model). Contains information licensed under the Open Government Licence – Toronto",
    url: "https://open.toronto.ca/dataset/ward-profiles-25-ward-model/",
    license: "Open Government Licence – Toronto",
  },
  acsAncestry: {
    text: "U.S. Census Bureau, American Community Survey 2020–2024 5-year estimates, table B04006 (people reporting ancestry), New York city, via Census Reporter",
    url: "https://censusreporter.org/tables/B04006/",
    license: "public domain (U.S. government work)",
  },
  monroe: {
    text: "Monroe B.L., Colaresi M.P., Quinn K.M. (2008). Fightin' Words. Political Analysis 16(4):372–403 (method)",
    url: "https://doi.org/10.1093/pan/mpn018",
    license: "© Cambridge University Press; method only, not openly licensed"
  },
  wikiFacts: {
    text: "Breed history and facts in the tooltips (a short description, a line of history, origin, height and weight): Wikipedia contributors, each breed's English Wikipedia article (every article listed, A to Z by breed); quoted and shortened",
    url: "/sources/breeds/",
    license: "CC BY-SA 4.0",
  },
  wikiDogTypes: {
    text: "Wikipedia: Herding dog; Livestock guardian dog; Sled dog; Scent hound; Gun dog; Terrier; Companion dog (the jobs and requirements under each scene); shortened and paraphrased",
    url: "https://en.wikipedia.org/wiki/Herding_dog",
    license: "CC BY-SA 4.0",
  },
  wikiCOI: {
    text: "Wikipedia: Coefficient of inbreeding; Coefficient of relationship (what COI measures, how it is worked out from a pedigree, the reference values, and the under-5% guideline for dogs); paraphrased",
    url: "https://en.wikipedia.org/wiki/Coefficient_of_inbreeding",
    license: "CC BY-SA 4.0",
  },
  wikiInbreeding: {
    text: "Wikipedia: Inbreeding; Popular sire effect; Dog breeding (carriers and recessive disease, the popular sire, pedigree analyses and genetic testing); paraphrased",
    url: "https://en.wikipedia.org/wiki/Popular_sire_effect",
    license: "CC BY-SA 4.0",
  },
  wikiDoodle: { text: "Wikipedia: Goldendoodle (a Golden Retriever × Poodle cross, the example of a planned two-breed mix)", url: "https://en.wikipedia.org/wiki/Goldendoodle", license: "CC BY-SA 4.0" },
  breedingGlyphs: {
    text: "Golden Retriever and Poodle silhouettes (LilPuppies font), traced from Dog CEO API photos (Stanford Dogs Dataset, ImageNet)",
    url: "https://github.com/mforando/DogGenes/blob/main/SOURCES.md#6d-breeding-tab-how-a-breed-is-made",
    license: "non-commercial research & education; not Creative Commons",
  },
  fciNewBreed: {
    text: "FCI Internal Rules, Enclosure 5: FCI procedure for the international recognition of a new breed (provisional and definitive), as amended by the FCI General Assembly, 2019; requirements paraphrased",
    url: "https://www.fci.be/medias/FCI-REG-ROI-PNR-ANN-005-en-17065.pdf",
    license: "© FCI; facts paraphrased, not Creative Commons",
  },
  petcoSiblings: {
    text: "Petco Pet Education, vet Q&A: \"My dog had puppies with her brother. Will they have health issues?\" (intact littermates can mate; keep them apart while the female is in heat, or spay or neuter); paraphrased",
    url: "https://www.petco.com/pet-education/dog/vet-qa/dog-inbreeding-puppies-health-issues",
    license: "© Petco; fact paraphrased, not Creative Commons",
  },
  breedingSim: {
    text: "The breeding simulation (DNA blocks, disease gene, pedigrees and COI) is this site's own simplified model, not real dog DNA",
    url: "https://github.com/mforando/DogGenes/blob/main/cladogram/src/lib/breeding.ts",
    license: "original work for this site; no outside data",
  },
  pudding: { text: "Layout inspired by The Pudding, “Every Outdoor Basketball Court in the U.S.A.” (2024)", url: "https://pudding.cool/2024/09/courts/", license: "© The Pudding; design inspiration only, not openly licensed" },
} satisfies Record<string, Cite>;


export const CITES: Record<keyof typeof C, Cite> = C;
export type CiteKey = keyof typeof CITES;


/** Sources cited on each page (keyed by route, without the base path). */
const BY_PAGE: Record<string, CiteKey[]> = {
  "/": ["wolfPhoto", "wikiFacts", "wikiDomestication", "wikiGlacial", "wikiBonn", "wikiPaleo", "wikiBreeds", "breedHistories", "parker", "parker2004", "rosenberg", "boyko", "yengo", "dogceo", "commons", "naturalEarth"],
  "/tree": ["parker", "breedHistories", "wikiFacts", "dogceo", "commons", "silhouettes"],
  "/purpose": ["parker", "breedHistories", "wikiFacts", "wikiDogTypes", "dogceo", "commons"],
  "/explorer": ["dogceo", "commons", "parker", "breedHistories", "wikiFacts", "pudding"],
  "/health": ["parker", "omia", "wikiFacts", "donner", "brown", "marchant", "karmi", "dogwellnet", "dap", "dogceo", "commons"],
  "/names": ["nyc", "toronto", "wikiFacts", "torontoCensus", "acsAncestry", "monroe", "parker", "dogceo", "commons"],
  "/game": ["dogceo", "stanfordDogs", "resnet", "akc"],
  "/sources/breeds": ["wikiFacts"],
  "/about": [],
  "/donate": [],
  "/scrap": [],
  "/breeding": ["wikiCOI", "wikiInbreeding", "wikiDoodle", "fciNewBreed", "petcoSiblings", "breedingGlyphs", "breedingSim"],
  "/popularity": ["akc", "tidytuesday", "wikiFacts", "wikiTopBreeds", "parker", "dogceo", "commons"],
};

/** Breed pages (/breeds/…) draw on the study, Wikipedia, the AKC and NYC licensing data. */
const BREED_CITES: CiteKey[] = ["parker", "wikiFacts", "akc", "nyc", "dogceo", "commons"];

/** Job pages (/purpose/<job>/): breeds by job (breed histories), with families from the study. */
const JOB_CITES: CiteKey[] = ["breedHistories", "parker", "commons"];

/** The page's route without the base path or a trailing slash. */
export const routeOf = (pathname: string) => pathname.replace(/\/+$/, "") || "/";

/** The source keys a page lists in its footer, in order. */
export function pageCiteKeys(pathname: string): CiteKey[] {
  const path = routeOf(pathname);
  if (path.startsWith("/purpose/")) return JOB_CITES; // the job pages
  return BY_PAGE[path] ?? (path.startsWith("/breeds") ? BREED_CITES : BY_PAGE["/"]);
}
