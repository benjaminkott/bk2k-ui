// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/book-2.js";
import "../../../icons/set/coffee.js";
import "../../../icons/set/description.js";
import "../../../icons/set/edit-note.js";
import "../../../icons/set/group.js";
import "../../../icons/set/history.js";
import "../../../icons/set/image.js";
import "../../../icons/set/inventory.js";
import "../../../icons/set/link.js";
import "../../../icons/set/location-on.js";
import "../../../icons/set/palette.js";
import "../../../icons/set/photo-library.js";
import "../../../icons/set/star.js";
// end of icons
// Sample data of the Library example: collections of entries. The names are generic; no real product or person.

export type Kind = "note" | "article" | "book" | "image" | "link";

/** The name and the icon of each kind of entry. */
export const kinds: Record<Kind, { label: string; icon: string }> = {
  note: { label: "Note", icon: "edit-note" },
  article: { label: "Article", icon: "description" },
  book: { label: "Book", icon: "book-2" },
  image: { label: "Image", icon: "image" },
  link: { label: "Link", icon: "link" },
};

export interface Entry {
  title: string;
  kind: Kind;
  tags: string[];
  by: string;
  /** The day the entry came into the collection (ISO). */
  added: string;
  favourite?: boolean;
}

export interface Collection {
  id: string;
  name: string;
  icon: string;
  description: string;
  entries: Entry[];
}

export interface CollectionGroup {
  label: string;
  collections: Collection[];
}

/** The views across all collections, above the groups of the navigation. */
export const views = [
  { id: "all", name: "All entries", icon: "inventory" },
  { id: "recent", name: "Recently added", icon: "history" },
  { id: "favourites", name: "Favourites", icon: "star" },
] as const;

export const groups: CollectionGroup[] = [
  {
    label: "My collections",
    collections: [
      {
        id: "field-notes", name: "Field notes", icon: "edit-note", description: "Observations from the walks along the river, sorted by season.",
        entries: [
          { title: "Herons at the old weir", kind: "note", tags: ["Birds", "Spring"], by: "Alex Rivera", added: "2026-12-04", favourite: true },
          { title: "Water level after the storm", kind: "image", tags: ["River"], by: "Alex Rivera", added: "2026-12-02" },
          { title: "Mosses on the north bank", kind: "note", tags: ["Plants"], by: "Ada Lindholm", added: "2026-11-28" },
          { title: "A guide to winter tracks", kind: "book", tags: ["Animals", "Winter"], by: "Alex Rivera", added: "2026-11-20" },
          { title: "Map of the footpaths", kind: "link", tags: ["Maps"], by: "Ken Takeda", added: "2026-11-14" },
          { title: "First frost on the meadow", kind: "image", tags: ["Winter"], by: "Alex Rivera", added: "2026-11-09", favourite: true },
          { title: "How rivers change their course", kind: "article", tags: ["River", "Reading"], by: "Grace Holt", added: "2026-10-30" },
        ],
      },
      {
        id: "recipes", name: "Recipes", icon: "coffee", description: "Dishes that work on a weekday evening, and a few for guests.",
        entries: [
          { title: "Lentil soup with lemon", kind: "note", tags: ["Soup", "Quick"], by: "Alex Rivera", added: "2026-12-01", favourite: true },
          { title: "Bread with a slow rise", kind: "article", tags: ["Baking"], by: "Margaret Hale", added: "2026-11-18" },
          { title: "Roast vegetables for six", kind: "note", tags: ["Guests"], by: "Alex Rivera", added: "2026-11-02" },
          { title: "The basics of fermentation", kind: "book", tags: ["Reading"], by: "Radia Patel", added: "2026-10-12" },
        ],
      },
      {
        id: "reading-list", name: "Reading list", icon: "book-2", description: "Books and long articles to read next.",
        entries: [
          { title: "The quiet history of maps", kind: "book", tags: ["History"], by: "Alex Rivera", added: "2026-11-30" },
          { title: "Notes on attention", kind: "article", tags: ["Essays"], by: "Grace Holt", added: "2026-11-22" },
          { title: "A year in the garden", kind: "book", tags: ["Plants"], by: "Alex Rivera", added: "2026-11-05", favourite: true },
          { title: "Why we keep collections", kind: "article", tags: ["Essays"], by: "Alan Tran", added: "2026-10-19" },
          { title: "Letters from the coast", kind: "book", tags: ["Travel"], by: "Alex Rivera", added: "2026-09-27" },
        ],
      },
      {
        id: "travel-journal", name: "Travel journal", icon: "location-on", description: "Places, routes and the small things to remember.",
        entries: [
          { title: "Ferry times to the islands", kind: "link", tags: ["Routes"], by: "Alex Rivera", added: "2026-11-11" },
          { title: "Harbour at dawn", kind: "image", tags: ["Coast"], by: "Alex Rivera", added: "2026-10-03", favourite: true },
          { title: "Three days in the hills", kind: "note", tags: ["Hiking"], by: "Ken Takeda", added: "2026-09-15" },
        ],
      },
      {
        id: "photographs", name: "Photographs", icon: "photo-library", description: "The best pictures of each month.",
        entries: [
          { title: "Lights in the old town", kind: "image", tags: ["City"], by: "Alex Rivera", added: "2026-12-03" },
          { title: "Autumn colours", kind: "image", tags: ["Autumn"], by: "Alex Rivera", added: "2026-10-21" },
          { title: "Clouds over the bay", kind: "image", tags: ["Coast"], by: "Barbara Lang", added: "2026-09-08" },
        ],
      },
    ],
  },
  {
    label: "Shared with you",
    collections: [
      {
        id: "research-papers", name: "Research papers", icon: "description", description: "Papers that the reading group discusses this term.",
        entries: [
          { title: "Patterns of seed dispersal", kind: "article", tags: ["Plants", "Week 1"], by: "Radia Patel", added: "2026-11-26" },
          { title: "Long-term changes in rivers", kind: "article", tags: ["River", "Week 2"], by: "Grace Holt", added: "2026-11-19" },
          { title: "Data set of the bird count", kind: "link", tags: ["Birds", "Data"], by: "Alan Tran", added: "2026-11-12" },
        ],
      },
      {
        id: "team-handbook", name: "Team handbook", icon: "group", description: "How the team works, plans and shares its notes.",
        entries: [
          { title: "How we plan a quarter", kind: "article", tags: ["Planning"], by: "Margaret Hale", added: "2026-11-24" },
          { title: "Templates for meeting notes", kind: "note", tags: ["Meetings"], by: "Barbara Lang", added: "2026-11-03" },
        ],
      },
      {
        id: "design-references", name: "Design references", icon: "palette", description: "Layouts, colours and type that the team likes.",
        entries: [
          { title: "Colour studies for the autumn issue", kind: "image", tags: ["Colour"], by: "Ada Lindholm", added: "2026-11-29" },
          { title: "A short guide to type pairs", kind: "article", tags: ["Type"], by: "Ada Lindholm", added: "2026-11-16" },
          { title: "Grid systems in print", kind: "book", tags: ["Layout"], by: "Ken Takeda", added: "2026-10-25" },
        ],
      },
    ],
  },
];

export const collections = groups.flatMap((g) => g.collections);
