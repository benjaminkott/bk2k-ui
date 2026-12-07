import type { Cover } from "./covers.js";

/* The content of the Lemonwave site: made up, with made-up artists. */

/** The links of the header. */
export const navigation = ["Home", "Releases", "Artists", "Journal", "Club"];

/** A release: a title, the artist, the format, the price and its cover. */
export type Release = { title: string; artist: string; format: string; price: string; cover: Cover };

/** The release of the hero and its tracks. */
export const featured = {
  title: "Long Summer", artist: "Alex Rivera", cover: "sunset" as Cover,
  tracks: [["April sun", "3:12"], ["Orange juice", "2:48"], ["A first date", "3:40"], ["By the water", "4:05"]],
};

/** The new arrivals. */
export const arrivals: Release[] = [
  { title: "Always summer", artist: "The Tides", format: "EP", price: "€24", cover: "sunset" },
  { title: "Sea and salt", artist: "Marine", format: "LP", price: "€29", cover: "waves" },
  { title: "Holidays", artist: "Les Palmes", format: "EP", price: "€22", cover: "palms" },
  { title: "Pink clouds", artist: "Nuage", format: "LP", price: "€29", cover: "clouds" },
];

/** The playlists of the club. */
export const playlists: { name: string; text: string; tracks: number; cover: Cover }[] = [
  { name: "Breakfast in the sun", text: "Slow songs for a late morning.", tracks: 24, cover: "orange" },
  { name: "Night drive", text: "Synths and long roads after dark.", tracks: 31, cover: "dusk" },
  { name: "Beach radio", text: "Sixties pop with a lot of reverb.", tracks: 40, cover: "waves" },
];

/** The columns of links in the footer. */
export const footerLinks = [
  { label: "Shop", links: ["Releases", "Artists", "Gift cards", "Shipping"] },
  { label: "Club", links: ["Join the club", "Playlists", "Listening nights"] },
  { label: "Label", links: ["About", "Journal", "Send us a demo", "Contact"] },
];

/** The catalogue: the new arrivals and the older releases. */
export const catalogue: Release[] = [
  ...arrivals,
  { title: "Breakfast club", artist: "Petit Matin", format: "7\"", price: "€12", cover: "orange" },
  { title: "Night drive", artist: "Les Phares", format: "LP", price: "€31", cover: "dusk" },
  { title: "Low tide", artist: "Marine", format: "EP", price: "€22", cover: "waves" },
  { title: "Second summer", artist: "The Tides", format: "LP", price: "€29", cover: "sunset" },
];

/** The formats of the catalogue, for the filter. */
export const formats = ["All", "LP", "EP", "7\""];

/** The release of its own page: the formats to choose, the tracks with their length, the credits. */
export const record = {
  title: "Long Summer", artist: "Alex Rivera", cover: "sunset" as Cover, year: 2026, label: "Lemonwave", catalogueNo: "LMW-014",
  text: "Ten songs written on a balcony above the harbour, recorded in one week with the windows open. Warm organs, a nylon guitar and a voice that takes its time.",
  formats: [
    { value: "lp", label: "LP", description: "180 g vinyl, orange", price: "€29" },
    { value: "cd", label: "CD", description: "In a card sleeve", price: "€15" },
    { value: "digital", label: "Digital", description: "Lossless files", price: "€9" },
  ],
  tracks: [["April sun", "3:12"], ["Orange juice", "2:48"], ["A first date", "3:40"], ["By the water", "4:05"], ["Postcards", "2:59"],
    ["Slow boat", "3:33"], ["The last ferry", "4:21"], ["Sunday, again", "3:02"], ["Salt in your hair", "3:27"], ["Long summer", "5:10"]],
  credits: [["Written by", "Alex Rivera"], ["Produced by", "Sam Okafor"], ["Mixed by", "Noor Haddad"], ["Sleeve", "Mina Park"]],
};

/** An artist: a name, a short line, the number of releases and the cover of the newest record. */
export type Artist = { name: string; line: string; releases: number; cover: Cover };

/** The artists of the label. */
export const artists: Artist[] = [
  { name: "Alex Rivera", line: "Songs from a balcony above the harbour.", releases: 3, cover: "sunset" },
  { name: "The Tides", line: "A four-piece with two organs and no bass.", releases: 4, cover: "orange" },
  { name: "Marine", line: "Sixties pop with a lot of reverb.", releases: 2, cover: "waves" },
  { name: "Les Palmes", line: "Bossa nova for cold countries.", releases: 2, cover: "palms" },
  { name: "Nuage", line: "Soft synths and a choir of three.", releases: 2, cover: "clouds" },
  { name: "Petit Matin", line: "Short songs for the morning.", releases: 2, cover: "dusk" },
];

/** The next concerts of the artist of the artist page. */
export const concerts = [
  { date: "2027-01-16", city: "Lisbon", venue: "The Old Cinema", state: "Tickets" },
  { date: "2027-01-23", city: "Lyon", venue: "Salle du Port", state: "Tickets" },
  { date: "2027-02-06", city: "Hamburg", venue: "Harbour Hall", state: "Sold out" },
  { date: "2027-02-14", city: "London", venue: "The Glasshouse", state: "Tickets" },
];

/** An article of the journal. */
export type Article = { title: string; category: string; date: string; minutes: number; excerpt: string; cover: Cover };

/** The articles of the journal, the newest first. */
export const articles: Article[] = [
  { title: "How we press a record", category: "Label", date: "2026-11-28", minutes: 6, cover: "orange",
    excerpt: "From the lacquer to the sleeve: a day at the pressing plant with the test pressings of Long Summer." },
  { title: "A week with the windows open", category: "Studio", date: "2026-11-14", minutes: 5, cover: "sunset",
    excerpt: "Alex Rivera recorded the new album in seven days, with the sound of the harbour on every track." },
  { title: "Ten records for a grey Sunday", category: "Playlists", date: "2026-10-30", minutes: 3, cover: "clouds",
    excerpt: "Our selectors chose the records that make a cold day warm. Side A only." },
  { title: "Why the sleeve matters", category: "Design", date: "2026-10-12", minutes: 4, cover: "palms",
    excerpt: "Mina Park draws every cover by hand first. She explains the sun, the sea and the palms." },
];

/** The parts of the article of the article page. */
export const articleBody = [
  { id: "lacquer", heading: "The lacquer", text: ["Every record starts as a soft disc of lacquer. A needle cuts the groove while the music plays, in one pass, with no second try.", "The engineer listens to each side three times before the cut. A loud bass can throw the needle out of the groove."] },
  { id: "stamper", heading: "The stamper", text: ["The plant makes a metal copy of the lacquer: the stamper. It presses up to a thousand records before it wears.", "Our orange vinyl needs a slower press. The colour mixes in the hot puck before the press closes."] },
  { id: "test", heading: "The test pressing", text: ["Five test pressings come back to the label. We play them on three different turntables, in three rooms.", "Only when all of us agree does the plant press the full run."] },
];

/** The memberships of the club. */
export const memberships = [
  { value: "listener", name: "Listener", price: "€9", unit: "a month", text: "The mixes of the club and early access to every release.", includes: ["Monthly mix", "Early access", "10% off in the shop"] },
  { value: "collector", name: "Collector", price: "€24", unit: "a month", text: "One record of the month at your door, before anyone else.", includes: ["Record of the month", "Monthly mix", "Early access", "15% off in the shop"], recommended: true },
  { value: "patron", name: "Patron", price: "€240", unit: "a year", text: "Every release of the year, signed, and two listening nights.", includes: ["Every release, signed", "Two listening nights", "Monthly mix", "20% off in the shop"] },
];

/** The questions about the club. */
export const clubQuestions = [
  ["When does my record arrive?", "We send the record of the month in the first week of the month. It arrives in two to five days."],
  ["Can I pause the club?", "Yes. You can pause for up to three months in your account, at any time."],
  ["Do you ship outside the EU?", "Yes, to most countries. The shipping costs show in the checkout."],
];
