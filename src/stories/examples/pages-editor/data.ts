// Sample data of the example "Pages": the editing backend of the website of a fictional community garden.
// All names are invented. Images are generated SVGs (picture() in ../data.ts), so the stories need no network.

export const site = { name: "Mossbank Community Garden", domain: "garden.example.com" };

/* ---------------------------------------------------------------- page tree */

export interface PageNode {
  id: string;
  title: string;
  icon?: string;
  /** The page is not on the website. */
  hidden?: boolean;
  children?: PageNode[];
}

/** The page that the editor shows. */
export const currentPage = { id: "plant-swap", title: "Spring plant swap", path: ["Home", "Events"], url: "/events/spring-plant-swap" };

export const pageTree: PageNode[] = [
  {
    id: "home", title: "Home", icon: "home", children: [
      { id: "about", title: "About the garden", children: [{ id: "story", title: "Our story" }, { id: "volunteers", title: "Volunteers" }] },
      { id: "visit", title: "Visit", children: [{ id: "hours", title: "Opening hours" }, { id: "directions", title: "Getting here" }] },
      {
        id: "events", title: "Events", children: [
          { id: "plant-swap", title: "Spring plant swap" },
          { id: "seed-library", title: "Seed library evening" },
          { id: "harvest", title: "Harvest festival", hidden: true },
        ],
      },
      { id: "plots", title: "Plots and membership", children: [{ id: "apply", title: "Apply for a plot" }, { id: "waiting-list", title: "Waiting list", hidden: true }] },
      { id: "news", title: "News" },
      { id: "contact", title: "Contact" },
    ],
  },
  { id: "legal", title: "Footer pages", icon: "folder", children: [{ id: "imprint", title: "Imprint" }, { id: "privacy", title: "Privacy" }] },
];

/* ---------------------------------------------------------------- content blocks */

export interface BlockType {
  id: string;
  label: string;
  icon: string;
  tone: "neutral" | "accent" | "info" | "success" | "warning";
  group: string;
  description: string;
}

/** The content elements that an editor can add to a page, in the groups of the picker: three in each group, one row. */
export const blockTypes: BlockType[] = [
  { id: "text", label: "Text", icon: "subject", tone: "neutral", group: "Text", description: "A heading and a text." },
  { id: "text-image", label: "Text and image", icon: "view-sidebar", tone: "neutral", group: "Text", description: "A text with an image beside it." },
  { id: "quote", label: "Quote", icon: "chat-bubble", tone: "neutral", group: "Text", description: "A sentence that stands out, with its source." },
  { id: "hero", label: "Hero", icon: "star", tone: "accent", group: "Media", description: "A large image with a heading and a button." },
  { id: "gallery", label: "Image gallery", icon: "photo-library", tone: "accent", group: "Media", description: "Several images in a grid, with a viewer." },
  { id: "download", label: "Downloads", icon: "download", tone: "accent", group: "Media", description: "A list of files to download." },
  { id: "event", label: "Event details", icon: "calendar", tone: "info", group: "Lists and data", description: "Date, time and place of one event." },
  { id: "faq", label: "Questions and answers", icon: "help", tone: "info", group: "Lists and data", description: "Questions that open their answers." },
  { id: "news-list", label: "News list", icon: "view-agenda", tone: "info", group: "Lists and data", description: "The latest news of a category." },
  { id: "form", label: "Form", icon: "assignment-turned-in", tone: "success", group: "Forms", description: "A form that sends an email or stores the entries." },
  { id: "newsletter", label: "Newsletter sign-up", icon: "mail", tone: "success", group: "Forms", description: "One field for an email address." },
  { id: "search", label: "Search", icon: "search", tone: "success", group: "Forms", description: "A field that searches the website." },
  { id: "cta", label: "Call to action", icon: "bolt", tone: "warning", group: "Special", description: "A short text with one button." },
  { id: "html", label: "Plain HTML", icon: "code", tone: "warning", group: "Special", description: "Markup that goes to the page as it is." },
  { id: "divider", label: "Divider", icon: "remove", tone: "warning", group: "Special", description: "A line or a space between two blocks." },
];

export const blockType = (id: string) => blockTypes.find((t) => t.id === id)!;

export interface Block {
  id: string;
  type: string;
  title: string;
  /** What the block shows, as a short text. */
  preview: string;
  state?: "hidden" | "draft";
  /** Hues of the images of the block. */
  images?: number[];
}

export const blocks: Block[] = [
  { id: "b1", type: "hero", title: "Spring plant swap", preview: "Saturday, 18 April · 10:00 to 14:00 · Main lawn and garden shed", images: [130] },
  { id: "b2", type: "text", title: "Bring a plant, take a plant", preview: "Every spring we swap seedlings, cuttings and seeds. Bring what you have too much of, and take home something new. No money changes hands." },
  { id: "b3", type: "text-image", title: "What to bring", preview: "Label each pot with the name of the plant. Seedlings travel best in small pots or egg cartons. We have tables, labels and pens.", images: [95] },
  { id: "b4", type: "event", title: "Date and place", preview: "18 April 2026, 10:00 to 14:00 · Mossbank Community Garden, 12 Orchard Lane" },
  { id: "b5", type: "gallery", title: "Last year's swap", preview: "6 images", state: "draft", images: [150, 40, 200, 95, 300, 20] },
  { id: "b6", type: "faq", title: "Good to know", preview: "5 questions: Do I need to be a member? · Can I bring houseplants? · What if it rains?" },
  { id: "b7", type: "form", title: "Reserve a table", preview: "4 fields · sends to events@example.com", state: "hidden" },
  { id: "b8", type: "cta", title: "Become a member", preview: "A plot of your own from 4 euros a month. Button: Apply for a plot" },
];

/** The block that the inspector shows. */
export const selectedBlock = blocks[2];

/* ---------------------------------------------------------------- media */

export const media = [
  { name: "plant-swap-tables.jpg", hue: 130, size: "412 kB", pixels: "2400 × 1600", used: 3, changed: "2026-04-02", by: "Alex Rivera" },
  { name: "seedlings-in-pots.jpg", hue: 95, size: "388 kB", pixels: "2400 × 1600", used: 2, changed: "2026-04-02", by: "Alex Rivera" },
  { name: "garden-shed.jpg", hue: 30, size: "1.2 MB", pixels: "3600 × 2400", used: 1, changed: "2026-03-28", by: "Mina Okafor" },
  { name: "raised-beds-summer.jpg", hue: 150, size: "964 kB", pixels: "3000 × 2000", used: 4, changed: "2026-03-21", by: "Sam Carter" },
  { name: "harvest-festival-2025.jpg", hue: 40, size: "1.6 MB", pixels: "4000 × 2667", used: 0, changed: "2026-03-14", by: "Mina Okafor" },
  { name: "watering-cans.jpg", hue: 200, size: "276 kB", pixels: "1800 × 1200", used: 1, changed: "2026-03-09", by: "Noor Haddad" },
  { name: "bee-on-lavender.jpg", hue: 280, size: "532 kB", pixels: "2400 × 1600", used: 2, changed: "2026-02-27", by: "Sam Carter" },
  { name: "compost-workshop.jpg", hue: 20, size: "701 kB", pixels: "2400 × 1600", used: 1, changed: "2026-02-20", by: "Noor Haddad" },
  { name: "tomato-seedlings.jpg", hue: 10, size: "344 kB", pixels: "2000 × 1333", used: 0, changed: "2026-02-11", by: "Alex Rivera" },
  { name: "garden-map.png", hue: 170, size: "188 kB", pixels: "1600 × 1200", used: 5, changed: "2026-01-30", by: "Mina Okafor" },
  { name: "volunteers-spring.jpg", hue: 320, size: "1.1 MB", pixels: "3600 × 2400", used: 2, changed: "2026-01-18", by: "Sam Carter" },
  { name: "winter-beds.jpg", hue: 230, size: "618 kB", pixels: "2400 × 1600", used: 0, changed: "2026-01-06", by: "Noor Haddad" },
];

/** The images that are selected when the media library opens. */
export const selectedMedia = new Set(["seedlings-in-pots.jpg", "garden-shed.jpg"]);

/* ---------------------------------------------------------------- history */

export const versions = [
  { n: 7, by: "Alex Rivera", time: "2026-04-14T09:42", what: "Changed the hero and the date", state: "In review", tone: "info", current: true },
  { n: 6, by: "Alex Rivera", time: "2026-04-13T16:05", what: "Added the block “Reserve a table”", state: "Draft", tone: "neutral" },
  { n: 5, by: "Mina Okafor", time: "2026-04-10T11:20", what: "Published", state: "Published", tone: "success" },
  { n: 4, by: "Mina Okafor", time: "2026-04-10T10:58", what: "Approved the changes of Sam Carter", state: "Approved", tone: "neutral" },
  { n: 3, by: "Sam Carter", time: "2026-04-08T14:31", what: "New text “What to bring”", state: "Draft", tone: "neutral" },
  { n: 2, by: "Noor Haddad", time: "2026-03-30T08:15", what: "Added the gallery of last year", state: "Draft", tone: "neutral" },
  { n: 1, by: "Alex Rivera", time: "2026-03-27T13:02", what: "Created the page from the page “Seed library evening”", state: "Draft", tone: "neutral" },
] as const;

/** The same blocks of version 5 (published) and version 7 (in review), as plain text. */
export const compare = [
  {
    path: "Hero · Spring plant swap",
    before: "Heading: Spring plant swap\nSubline: Saturday, 11 April · 10:00 to 13:00\nPlace: Main lawn\nButton: Reserve a table\nImage: plant-swap-tables.jpg",
    after: "Heading: Spring plant swap\nSubline: Saturday, 18 April · 10:00 to 14:00\nPlace: Main lawn and garden shed\nButton: Reserve a table\nImage: plant-swap-tables.jpg",
  },
  {
    path: "Text and image · What to bring",
    before: "Label each pot with the name of the plant.\nSeedlings travel best in small pots.\nWe have tables and labels.",
    after: "Label each pot with the name of the plant.\nSeedlings travel best in small pots or egg cartons.\nWe have tables, labels and pens.\nPlease leave diseased plants at home.",
  },
  {
    path: "Event details · Date and place",
    before: "Date: 11 April 2026\nTime: 10:00 to 13:00\nPlace: Mossbank Community Garden, 12 Orchard Lane",
    after: "Date: 18 April 2026\nTime: 10:00 to 14:00\nPlace: Mossbank Community Garden, 12 Orchard Lane",
  },
  {
    path: "Form · Reserve a table",
    before: "",
    after: "Name (required)\nEmail (required)\nNumber of plants\nMessage\nSends to: events@example.com",
  },
];
