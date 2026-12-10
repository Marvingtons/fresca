/**
 * All copy and data for the Fresca homepage. Edit text here, not in components.
 *
 * Anything marked `// DEMO:` is a placeholder until the client sends real info.
 *
 * IMAGE MAP (original client photo number → public/images/ file)
 * The prepare-*.mjs scripts write ungraded masters to assets/prepared/;
 * scripts/grade-images.mjs grades them and writes the AVIF/WebP/JPEG files the
 * site serves to public/images/g1/ (components/Photo.tsx). Photos come from the upscaled
 * versions in reference/upscaled/<n>.jpg (matched to the originals by
 * scripts/match-upscales.py) except the drawings/boards 21, 23, 24 and 25,
 * which use the originals. To swap a photo, replace the master in
 * assets/prepared/, keep the name, and run scripts/grade-images.mjs.
 *    1 → black-hood-kitchen.jpg            25 → lighting-ceiling-plan.jpg
 *    2 → black-hood-kitchen-island.jpg     26 → freestanding-tub-bath.jpg
 *    3 → navy-chair-great-room.jpg         29 → black-hex-shower.jpg
 *    4 → bay-window-dining.jpg             31 → navy-double-vanity.jpg
 *    5 → walnut-island-kitchen.jpg         32 → hammered-sink-bath.jpg
 *    6 → orb-chandelier-dining.jpg         34 → walnut-guest-bath.jpg (replaced)
 *    7 → blue-gray-island-kitchen.jpg (removed) 37 → blush-guest-bedroom.jpg
 *    9 → gloss-kitchen.jpg                 38 → reclaimed-wood-bedroom.jpg
 *   21 → kitchen-material-board.jpg        39 → bay-window-sitting-room.jpg
 *   23 → color-floor-plan.jpg (trimmed)    40 → iron-bed-bedroom.jpg
 *   24 → (removed: plan drawing instead)  41 → mosaic-fireplace-family-room.jpg
 *                                          42 → cognac-living-room.jpg (replaced, see below)
 *                                          43 → two-story-living-room.jpg
 *                                          44 → sectional-living-room.jpg
 *
 * Not on the site and deleted from public/images: 1 black-hood-kitchen,
 * 31 navy-double-vanity, 32 hammered-sink-bath, 38 reclaimed-wood-bedroom,
 * 34 walnut-guest-bath, 42 cognac-living-room, 7 blue-gray-island-kitchen (Karen
 * round 3: its orb pendant), and 5 walnut-island-kitchen, 40 iron-bed-bedroom,
 * 44 sectional-living-room (only shown by the old photo-tile intro, removed with
 * it); scripts/prepare-images.mjs would write them again.
 *
 * Karen's round 1 photos (assets/source/karen-round1/, prepared by
 * scripts/prepare-karen-round1.mjs, which also turns them upright):
 *   white-oak-ceiling-bedroom.jpg  replaces reclaimed-wood-bedroom in the work slider
 *   subway-tile-secondary-bath.jpg studio wall Pl. 03
 *   lantern-pendant-kitchen.jpg    was studio wall Pl. 05 until round 2 (removed
 *                                  from public/images)
 *   glass-pendants-crop.jpg        crop of black-hood-kitchen-island for the Approach "Light" panel
 *   del-mar-primary-bath.jpg, linen-coastal-bedroom.jpg  new work slider projects
 *
 * Karen's round 2 photos (assets/source/karen-round2/, 4032 px originals,
 * prepared by scripts/prepare-karen-round2.mjs):
 *   lantern-pendant-kitchen-wide.jpg   studio wall Pl. 05 (wider angle, same kitchen)
 *   cognac-linen-living-room-wide.jpg  Cognac and Linen Living Room slide, replaces 42
 *   stenciled-ceiling-guest-bath.jpg   studio wall Pl. 06, replaces 34 walnut-guest-bath.
 *                                      Same shot as Pl. 03's round 1 photo; Pl. 03
 *                                      needs its own (content/placeholders.ts).
 */

// Graded files from scripts/grade-images.mjs. "g1" is its GRADE: keep the two in step.
const img = (name: string) => `/images/g1/${name}.jpg`;

export type Photo = { src: string; alt: string };

// ───────── studio / contact details

export const site = {
  name: "Fresca Interior Design",
  shortName: "Fresca",
  // Brand first, then the services and the place (62 characters).
  title: "Fresca Interior Design | Kitchen and Bath Design, Solana Beach",
  // Karen's tagline and service list, under 155 characters.
  description:
    "Beautiful spaces begin with thoughtful planning. Kitchen, bath and whole home design by Karen Onofrey in Solana Beach and North County San Diego.",
  // Made at build from the hero poster by scripts/make-og-image.mjs.
  ogImage: {
    url: "/og-image.jpg",
    width: 1200,
    height: 630,
    alt: "Fresca, interior design in Solana Beach, over a white kitchen with a black range hood, marble island and three glass pendants",
  },
  location: "Solana Beach, California",
  // label on the page, href for tap-to-call, intl in structured data. Same number.
  phone: { label: "858.750.0665", href: "tel:+18587500665", intl: "+1-858-750-0665" },
  email: "frescainteriordesign@gmail.com",
  instagram: { handle: "fresca.interior.design", href: "https://www.instagram.com/fresca.interior.design/" },
  legalName: "Fresca Interior Design, LLC",
};

/** Karen's service list, as in the page description. */
export const services = ["Kitchen design", "Bath design", "Whole home design"];

/**
 * Places served: the cities Karen has named through her projects, plus the wider
 * region. Shown in the contact section and used as areaServed in the structured
 * data. Waiting on Karen to confirm or extend (docs/COPY-FOR-KAREN.md).
 */
export const serviceArea = {
  cities: ["Solana Beach", "Del Mar", "Carmel Valley"],
  region: "North County San Diego",
};

export const founder = {
  name: "Karen Onofrey",
  initials: "KO",
  role: "Founder and Principal Designer",
};

// ───────── navigation

// Header links (desktop row and the drawer under 1024px), in this order.
export const navLinks = [
  { href: "#work", label: "Work" },
  { href: "#approach", label: "Approach" },
  { href: "#testimonials", label: "Testimonials" },
  { href: "#about-us", label: "About" },
  { href: "#contact", label: "Contact" },
];

export const footerLinks = [
  { href: "#about", label: "Studio" },
  { href: "#work", label: "Projects" },
  { href: "#process", label: "Process" },
  { href: "#faq", label: "FAQ" },
];

// `short` replaces the label in the header under 701px: below that the full label
// comes within 16px of the one-line logo (which starts at 600px).
export const cta = { href: "#contact", label: "Book a consultation", short: "Enquire" };

// ───────── hero

/** The gold brush stroke that draws under the last word of the hero headline
 *  as the preloader's ring fades (components/Hero.tsx). false: no underline,
 *  and the headline's markup is as it was without it. */
export const HERO_UNDERLINE = true;

export const hero = {
  // No longer shown in the hero (which shows site.location under the tagline);
  // still used by the OG image (scripts/make-og-image.mjs) and llms.txt.
  eyebrow: ["Interior design", "Solana Beach"],
  /** Read before the visual headline by screen readers and search engines. */
  srPrefix: "Interior design in Solana Beach:",
  lines: ["Interiors that", "feel fresh."], // second line is italic
  text: "Beautiful spaces begin with thoughtful planning.",
  /** The point the preloader's ring frames at 2.95s, as percentages of the hero
   *  frame (the poster, and the film's first second, which match). The media moves
   *  to put it at the centre at 1.2x, clamped so it always covers the screen
   *  (components/preloaderController.ts). Candidates: docs/screens/release-1-1/. */
  ringFocus: { x: 41.7, y: 46 },
  // The hero still is the film's poster (content/media.ts); this describes it.
  image: {
    // The Pl. 01 kitchen (Solana Beach).
    alt: "Kitchen in Solana Beach with white shaker cabinets, a black range hood, a marble island and three glass pendants",
  },
};

// ───────── studio wall (exhibition layout)
// Desktop (1024px and up): plates on the site's 12-column grid, a landscape plate
// 5.5 columns wide and a portrait one 4, never taller than 70% of the screen.
// They alternate left and right; each starts when the one before is about half
// past, and never before the plate above it on its side (and that plate's
// caption) has ended. The words sit beside a plate, on the side away from it.
// All of it is in app/globals.css (.wall [data-place]); `place` names the spot.
// speed is the drift multiplier. `right` items align right in the single column
// under 1024px. Order = mobile order (unchanged under 1024px).

/**
 * `place` names the piece's spot on the desktop wall (1024px and up), set in
 * app/globals.css (.wall [data-place]): plates p1 to p7 alternate left and
 * right, each top computed from the plates above it, so the layout holds at
 * any window size.
 */
type WallWord = { kind: "word"; text: string; italic?: boolean; place: string; speed: number; right?: boolean };
type WallPlate = {
  kind: "plate";
  no: string;
  title: string;
  /** Only locations Karen supplied. Leave out when she hasn't given one. */
  city?: string;
  /** What the photo shows: the room type, plus the city where Karen gave one. */
  alt: string;
  /** Optional note shown under the title in the label's small type. */
  caption?: string;
  src: string;
  ratio: string;
  place: string;
  /** Drift multiplier. Plates on the same side share one, so their spacing never closes. */
  speed: number;
  right?: boolean;
  /** "top": the photo's top edge stays in the frame as it drifts (for a ceiling
   *  that is the point of the photo). Default drift can hide up to 16% of the top. */
  focus?: "top";
  /** `sizes` includes how much wider the crop shows the photo than the plate, so
   *  1x screens get a file that is sharp after the crop. Only Pl. 01: the wide
   *  kitchen photo is shown about 1.34x the plate's width (docs/PERF.md). */
  cropSizes?: true;
};
type WallText = { kind: "text"; text: string; link?: { href: string; label: string }; place: string; speed: number; maxWidth: string };
export type WallItem = WallWord | WallPlate | WallText;

export const studio = {
  srHeading: "A fresh home, considered.",
  caption: ["(01) The studio", "Index of rooms · 01–07"],
  /** Drift distance per unit of speed, as a fraction of the viewport height. */
  drift: 0.24,
  items: [
    // Words and the first paragraph share one speed, so they keep their spacing as they drift.
    { kind: "word", text: "A fresh", place: "w-fresh", speed: 0.85 }, // beside Pl. 01, to its right
    {
      kind: "plate", no: "Pl. 01", title: "Modern Coastal Kitchen", city: "Solana Beach",
      alt: "Kitchen in Solana Beach with white shaker cabinets, a black range hood, a marble island and three glass pendants",
      src: img("black-hood-kitchen-island"), ratio: "4/3", place: "p1", speed: 1.2, cropSizes: true,
      caption: "Glass pendants ×3",
    },
    {
      kind: "plate", no: "Pl. 02", title: "Blush Primary Bedroom", city: "Carmel Valley",
      alt: "Primary bedroom in Carmel Valley with a blush channel-tufted headboard, white quilt and upholstered bench",
      src: img("blush-guest-bedroom"), ratio: "3/4", place: "p2", speed: 1.6, right: true,
    },
    { kind: "word", text: "home,", place: "w-home", speed: 0.85, right: true }, // beside Pl. 03, to its right
    {
      kind: "plate", no: "Pl. 03", title: "Coastal Secondary Bath", city: "San Diego",
      // No city here: CLAUDE.md keeps "San Diego" to service-area phrasing.
      alt: "Secondary bathroom with a white subway tile shower, wood vanity, black fixtures and a stenciled ceiling",
      caption: "A look at the completed space before the final layers of furnishings and accessories.",
      src: img("subway-tile-secondary-bath"), ratio: "3/4", place: "p3", speed: 1.2,
    },
    {
      kind: "text",
      text: "Fresca is a residential design studio in Solana Beach. I design kitchens, baths and whole homes around how you actually live in them.",
      place: "t-studio", // directly under "considered."
      speed: 0.85,
      maxWidth: "330px",
    },
    {
      kind: "plate", no: "Pl. 04", title: "Two-Story Living Room", city: "Carmel Valley",
      alt: "Two-story living room in Carmel Valley with tall windows, a linen sectional and wood armchairs",
      src: img("two-story-living-room"), ratio: "3/4", place: "p4", speed: 1.6, right: true,
      caption: "Linen sectional",
    },
    { kind: "word", text: "considered.", italic: true, place: "w-considered", speed: 0.85 }, // beside Pl. 04, to its left
    {
      kind: "plate", no: "Pl. 05", title: "Kitchen with Lantern Pendant",
      alt: "Kitchen with a brass cage pendant over a black island, white shaker cabinets, black appliances and a geometric tile backsplash",
      src: img("lantern-pendant-kitchen-wide"), ratio: "4/3", place: "p5", speed: 1.2,
      caption: "Brass cage pendant",
    },
    {
      kind: "plate", no: "Pl. 06", title: "Guest Bath with Stenciled Ceiling", city: "Solana Beach",
      alt: "Guest bathroom in Solana Beach with a star-stenciled ceiling, a walk-in shower in vertical white tile, an oak vanity and black fixtures",
      src: img("stenciled-ceiling-guest-bath"), ratio: "3/4", place: "p6", speed: 1.6, right: true,
      focus: "top", // the stenciled ceiling is the point of the photo
    },
    {
      kind: "plate", no: "Pl. 07", title: "Bay Window Dining",
      alt: "Dining room with a round table in a bay window under a glass pendant chandelier",
      src: img("bay-window-dining"), ratio: "3/4", place: "p7", speed: 1.2,
    },
    {
      kind: "text",
      text: "As the principal designer, I carry every project from the first walkthrough to installation day, so the finished room looks the way it did on paper.",
      link: { href: "#work", label: "View selected work" },
      place: "t-principal", // beside Pl. 07, to its right
      speed: 1,
      maxWidth: "330px",
    },
  ] satisfies WallItem[] as WallItem[],
};

// ───────── project showcase

/**
 * Every slide is cropped into one 4:3 frame that is never wider than the
 * smallest source can fill (components/ProjectShowcase.tsx), so no photo is
 * enlarged. `focus` is the object-position for the crop, or "top" to pin the
 * photo's top edge in the frame, through the scroll zoom and the slide wipe too.
 */
export type ShowcaseProject = {
  title: string;
  city?: string;
  image: Photo & { focus?: string };
};

export const showcase = {
  eyebrow: "(02) Selected work",
  projects: [
    {
      title: "Coastal Blue Family Room",
      city: "Del Mar",
      image: { src: img("mosaic-fireplace-family-room"), alt: "Family room in Del Mar with a mosaic fireplace and blue art" },
    },
    {
      title: "Cognac and Linen Living Room",
      city: "Solana Beach",
      // Karen's round 2 photo, full size, so it fills the slide like the others.
      image: { src: img("cognac-linen-living-room-wide"), alt: "Vaulted living room in Solana Beach with two cognac leather sofas, woven chairs, a patterned rug, a gray fireplace and tall windows" },
    },
    {
      title: "Canyon View Sleek Modern Kitchen",
      city: "Solana Beach",
      image: { src: img("gloss-kitchen"), alt: "Modern kitchen in Solana Beach with white gloss cabinets and charcoal counters" },
    },
    {
      title: "Primary Bedroom with White Oak Ceiling",
      city: "Del Mar",
      // focus "top": the white oak ceiling is the point of the photo.
      image: { src: img("white-oak-ceiling-bedroom"), alt: "Primary bedroom in Del Mar with a white oak ceiling, gray upholstered bed and woven bench", focus: "top" },
    },
    {
      title: "Primary Bathroom with Custom Cabinetry",
      city: "Del Mar",
      image: { src: img("del-mar-primary-bath"), alt: "Primary bathroom in Del Mar with oak vanity cabinetry, black sconces and a freestanding tub", focus: "50% 70%" },
    },
    {
      title: "Linen Coastal Bedroom",
      city: "Del Mar",
      image: { src: img("linen-coastal-bedroom"), alt: "Bedroom in Del Mar with a linen upholstered headboard, rustic nightstand and round shell mirror", focus: "50% 55%" },
    },
  ] as ShowcaseProject[],
};

// ───────── promises (working with us)

/** A row shows a photo (`focus` is its object-position in the 16:10 frame) or the plan drawing. */
type PromiseRow = { title: string; text: string } & ({ image: Photo & { focus?: string } } | { plan: true });

export const promises = {
  eyebrow: "(03) Working with us",
  // Karen's words, verbatim. Second line is italic.
  heading: ["A thoughtful process, with open communication every step of the way", "from the first conversation to the finishing touches."],
  intro:
    "A successful remodel begins with a thoughtful plan. By addressing design details, selections, and budgets upfront, we create a clear path forward before construction begins.",
  rows: [
    {
      title: "You'll always talk to me",
      text: "I measure your kitchen and I sign off the tile. No account managers, no hand-offs between people who have never seen your house.",
      image: { src: img("freestanding-tub-bath"), alt: "Bathroom with a freestanding tub in a gray tile alcove" },
    },
    {
      title: "Drawn before it's bought",
      text: "Floor plans, mood boards, and a schedule of selections and specifications are created and signed before a single item is ordered.",
      // An inline line drawing (components/PlanIllustration.tsx) instead of a photo.
      plan: true,
    },
    {
      title: "A budget you can read",
      text: "Every selection lives on one priced list. If you swap a faucet or upgrade a slab, you see the new total before anything moves.",
      image: { src: img("black-hex-shower"), alt: "Bathroom with a glass shower, white picket tile, matte black fixtures and a black hexagon tile floor", focus: "50% 62%" }, // fixtures and the hex floor both in the 16:10 crop
    },
    {
      title: "I'm there for the last walkthrough",
      text: "I check in on site during construction and walk the finished room with you, punch list in hand.",
      image: { src: img("bay-window-sitting-room"), alt: "Sitting room with bay windows and fireplace" },
    },
  ] as PromiseRow[],
};

// ───────── approach: one room, start to finish (components/Approach.tsx)

export type ApproachMaterial = {
  name: string;
  /** A close-up photo. When set it replaces the drawn texture on the tile. */
  image?: Photo;
};

export const approach = {
  eyebrow: "(04) Approach",
  heading: ["Plan the space,", "then make it beautiful."],
  /**
   * One real project in five steps: Karen's media room turned guest bedroom.
   * Photos are her phone photos (assets/one-room/, graded by
   * scripts/grade-images.mjs). To use her originals, replace the three files
   * there, keep the names, and run the script.
   */
  oneRoom: {
    steps: [
      { title: "Concept", text: "Every room starts with a feeling and a handful of materials. I settle both before anything is bought." },
      { title: "Layout", text: "The plan comes first: where the bed sits, how you walk around it, and what the door opens onto." },
      { title: "Furniture" },
      { title: "Lighting", text: "Three layers of light, so the room works at noon and at night." },
      { title: "The room", text: "This media room turned guest bedroom was designed, sourced, and installed in just three weeks." },
    ],
    /** 01 Concept: the tray, in this order (the tile shapes are fixed in components/approachPlan.ts). */
    materials: [
      { name: "Linen" },
      { name: "Wall colour" },
      { name: "Woven shade" },
      { name: "Cane" },
      { name: "Carpet" },
      { name: "Iron" },
    ] as ApproachMaterial[],
    /** Karen's words, one entry per masked line. The quotation marks are added on the page. */
    brief: { label: "The brief", lines: ["Modern coastal, upscale, warm,", "inviting, and cozy."] },
    /** 02 Layout. Estimates read from Karen's drawing (docs/COPY-FOR-KAREN.md). */
    dimensions: { width: "12 FT 7 IN", depth: "10 FT 1 IN" },
    /** 03 Furniture, in the order the pieces are set down. */
    furniture: [
      { name: "Queen bed", note: "Linen, black metal frame", size: "62 × 84½ in." },
      { name: "Nightstands, a pair", note: "Cane fronts", size: "20 × 16 in." },
      { name: "Writing desk", note: "Black, cane drawers", size: "45 × 18 in." },
      { name: "Accent stool", note: "Iron and rope", size: "24 × 18 in." },
      { name: "Luggage rack", note: "Natural bamboo", size: "27 × 17 in." },
      { name: "Six-drawer dresser", note: "Narrow, to save floor", size: "52 × 16 in." },
    ],
    /** 04 Lighting, in the order they switch on. */
    fixtures: [
      { key: "A", name: "Ceiling fixture", note: "Linen drum, dimmable" },
      { key: "B", name: "Bedside lamps, a pair", note: "Rattan, touch control" },
      { key: "C", name: "Desk lamp", note: "Linen shade" },
    ],
    lampsOn: {
      photo: { src: img("one-room-lamps-on"), alt: "Two rattan bedside lamps lit on either side of a bed with a black metal headboard, under a framed paper-cut print" },
      caption: "The bedside lamps, on",
    },
    /** 05 The room. */
    before: { src: img("one-room-before"), alt: "The room before: a media room with a leather sofa and loveseat, a wood coffee table and a dark media cabinet" },
    after: { src: img("one-room-after"), alt: "The finished guest bedroom: a queen bed in white linen, a woven shade over the window, a black writing desk and a rattan lamp" },
    compareLabel: "Before and after",
    caption: "Guest bedroom",
    /** The 15 is a count from Karen's boards (docs/COPY-FOR-KAREN.md). */
    figures: [
      { value: 3, label: "Weeks" },
      { value: 1, label: "Room" },
      { value: 15, label: "Pieces sourced" },
    ],
    cta: { label: "Want a plan like this for your room?", href: "#contact" },
  },
};

// ───────── testimonials

/**
 * (05) Testimonials: Karen's three client testimonials, word for word, with two
 * edits for her to confirm (docs/COPY-FOR-KAREN.md): "vison" corrected to
 * "vision" in Shannon's, and the third pull starts with a capital T (mid-sentence
 * in the source). `pull` is one sentence from `body`, shown large; it appears
 * again inside the body on purpose. No Review or AggregateRating structured
 * data: there are no ratings, and self-published reviews are not eligible.
 */
export const testimonials = {
  eyebrow: "(05) Testimonials",
  heading: "Kind words.",
  items: [
    {
      name: "Grant and Sep R.",
      pull: "We never start a design project without a call to Karen.",
      body: "Karen is without question the most talented designer we’ve ever worked with in North County. Her expert sense of design has touched every aspect of our home both inside and out. Karen is reliable, trustworthy and always works within our budget. Above all, she is truly a joy to work with and always brings a smile. We never start a design project without a call to Karen.",
    },
    {
      name: "Shannon K.",
      pull: "Karen can take a mere bookshelf and make it look like a piece of art.",
      body: "What sets Karen Onofrey apart from other designers is that no project is too big or too small. Karen can take a mere bookshelf and make it look like a piece of art. She can transform a kitchen into a beautiful yet functional focal point of a house. Karen takes the stress away from any decorating or renovation project because she listens to your vision and then creates a design that is better than what you imagined… and within budget! And she accomplishes all this with an unflappable and unfailingly kind demeanor. With Karen, you know you will get the best project possible.",
    },
    {
      name: "Michelle and Brad S.",
      pull: "The end results look as though we spent much more than we did.",
      body: "We had the pleasure of working with Karen for a project to redecorate our entire downstairs. The thought of this project was very overwhelming as it included two living rooms, the kitchen, the dining room, a powder room, and a guest room. Karen made the process a breeze. She was patient with us as we made decisions, but also kept the project moving along as we had a timeframe that we wanted to be finished by. She adhered to our budget, but the end results look as though we spent much more than we did. We are now thrilled to walk into our home and see a beautifully decorated space that reflects our family so well.",
    },
  ],
};

// ───────── about stack

export const about = {
  eyebrow: "(06) About",
  heading: ["About", "Fresca."],
  /**
   * The quotable answer: what Fresca is, who runs it, where, and what it does.
   * Built only from facts on the site, and used word for word as the business
   * description in the structured data (lib/structured-data.ts), llms.txt and
   * llms-full.txt. Waiting on Karen to confirm (docs/COPY-FOR-KAREN.md).
   */
  text: `${site.name} is a residential design studio in ${site.location}, run by ${founder.name}, ${founder.role}. The studio designs kitchens, baths and whole homes.`,
  /**
   * 4:5 portrait slot, off until Karen sends a headshot: set `enabled` to true
   * then. While it is off the paragraph and facts take its columns. The photo
   * here is a stand-in: the Pl. 06 guest bath, same file as the studio wall.
   * `placeholder` shows under it in terracotta, in development only
   * (content/placeholders.ts).
   */
  portrait: {
    enabled: false as boolean,
    src: img("stenciled-ceiling-guest-bath"),
    alt: "Guest bathroom in Solana Beach with a star-stenciled ceiling, a walk-in shower in vertical white tile, an oak vanity and black fixtures",
    placeholder: "[PLACEHOLDER: About portrait of Karen, 4:5]",
  },
  /** Under the portrait. */
  portraitCaption: `${founder.name}, Solana Beach`,
  /**
   * Facts strip under the paragraph. A value that is still a [PLACEHOLDER: ...]
   * hides its whole row until it is filled (content/placeholders.ts).
   */
  facts: [
    { label: "Studio", value: site.location },
    { label: "Work", value: "Kitchens, baths and whole homes" },
    { label: "Serving", value: `${serviceArea.cities.join(", ")} and North County` },
    { label: "Founded", value: "[PLACEHOLDER: year founded]" },
  ],
  /**
   * Detail crops of existing plate photos: materials, not rooms. No new files:
   * each is scaled `zoom` times about `focus` (also its object-position). At 180px
   * a zoom never shows more CSS pixels than the source has (1200px wide for the
   * bath, 1600 for the kitchen, 2880 for the living room), so nothing is upscaled;
   * on a 2x screen the bath and kitchen crops are below full density.
   */
  details: [
    {
      src: img("stenciled-ceiling-guest-bath"), focus: "60% 6%", zoom: 5,
      alt: "Detail of the star-stenciled ceiling in the Solana Beach guest bath",
    },
    {
      src: img("lantern-pendant-kitchen-wide"), focus: "82% 40%", zoom: 6,
      alt: "Detail of the geometric tile backsplash in the lantern pendant kitchen",
    },
    {
      src: img("cognac-linen-living-room-wide"), focus: "86% 68%", zoom: 5,
      alt: "Detail of a woven armchair with a striped throw beside a cognac leather sofa in the Solana Beach living room",
    },
  ],
  detailsCaption: "Details from recent projects",
};

// ───────── founder quote

export const quote = {
  text: "“Your home should be a place you walk into and think, ‘How lucky am I to live here?’”",
};

// ───────── FAQ

export const faq = {
  eyebrow: "(07) FAQ",
  heading: "Before you call",
  items: [
    {
      q: "What's included in an interior design project?",
      a: "A full project includes a measured floor plan, a materials and finishes board, a lighting plan, and a product list with every item specified. Smaller projects can include only the pieces you need.",
    },
    {
      q: "Do you manage the remodel, or just the design?",
      a: "I design and document the project, then work alongside your contractor through construction. If you don’t have a contractor yet, I can recommend ones I have worked with before.",
    },
    {
      q: "How do you charge for interior design?",
      a: "Every project is unique, and my approach to pricing reflects that. Design services are offered at an hourly rate or a flat project fee, depending on the scope and needs of your project. My goal is to provide a thoughtful, transparent approach that aligns with your design goals and budget.",
    },
    {
      q: "Can you design just one room?",
      a: "Absolutely! Whether you’re refreshing a single room or redesigning an entire home, I welcome projects of all sizes. My approach is tailored to your specific needs, style, and budget, with the goal of creating a space that feels both beautiful and functional.",
    },
  ],
};

// ───────── footer / contact

export const contact = {
  eyebrow: "(08) Get in touch",
  heading: ["Let's talk about", "your home."], // second line is italic
  text: "Please tell me about your project. I reply personally within two business days.",
  serviceArea: { label: "Service area", text: `${serviceArea.cities.join(", ")} and ${serviceArea.region}.` },
  fields: { name: "Name", email: "Email", message: "About your project" },
  submit: "Send inquiry",
  sending: "Sending…",
  thanks: "Thank you. I’ll be in touch within two business days.",
  error: "Something went wrong sending your message. Please try again, or email me directly.",
};

// ───────── privacy page

export const privacy = {
  title: "Privacy | Fresca Interior Design",
  description: "How Fresca Interior Design handles the details you send through the inquiry form.",
  eyebrow: "Privacy",
  heading: "Your details",
  back: "Back to the site",
  link: { href: "/privacy", label: "Privacy" },
  formNote: "I only use your details to reply to you.",
  sections: [
    {
      title: "Who collects it",
      body: [`${site.legalName}, Solana Beach, California.`],
    },
    {
      title: "What the form collects",
      body: ["Your name, your email address and your message. Nothing else."],
    },
    {
      title: "Why",
      body: [
        "To reply to your inquiry. Your message is emailed to me. It is not sold or shared with anyone.",
      ],
    },
    {
      title: "Cookies",
      body: ["This site sets no tracking cookies."],
    },
    {
      title: "Deleting your details",
      body: [`Email ${site.email} and ask, and your details will be deleted.`],
    },
  ],
};

// ───────── 404

export const notFound = {
  title: "Page not found | Fresca Interior Design",
  heading: "Page not found",
  home: "Back to the home page",
};
