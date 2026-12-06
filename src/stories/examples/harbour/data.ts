import { photos, type Photo } from "../../photos.js";

/* The content of the Harbour House site: a small hotel on a rocky coast that does not exist. */

export type Room = { name: string; photo: Photo; text: string; guests: number; size: number; price: number; view: string };

export const rooms: Room[] = [
  { name: "Sea room", photo: photos.roomSea, guests: 2, size: 28, price: 240, view: "Sea",
    text: "A large window to the bay, a bed of white linen and an oak floor that is warm in the morning sun." },
  { name: "Garden room", photo: photos.roomGarden, guests: 2, size: 32, price: 210, view: "Garden",
    text: "A glass door opens to a small walled garden of grasses. The quietest room of the house." },
  { name: "Loft suite", photo: photos.roomLoft, guests: 3, size: 46, price: 360, view: "Sea and sky",
    text: "Under the old roof beams: a freestanding bath, a reading chair and a skylight for the stars." },
];

/** The things to do: each one a photo, a heading and a short text. */
export const experiences: { heading: string; photo: Photo; text: string }[] = [
  { heading: "The tidal pool", photo: photos.pool, text: "A swim in the rocks below the house, at any tide and in any season." },
  { heading: "The cliff path", photo: photos.walk, text: "Twelve kilometres of path through the dunes to the next village and back." },
  { heading: "The sauna", photo: photos.sauna, text: "Wood-fired every afternoon, with a window to the grey sea." },
  { heading: "The harbour", photo: photos.boats, text: "Go out with the boats at six, and have the catch for dinner." },
];

/** The stories of the journal. */
export const stories: { heading: string; photo: Photo; date: string; minutes: number; topic: string; lead: string }[] = [
  { heading: "Out with the boats at six", photo: photos.boats, date: "2026-11-14", minutes: 6, topic: "The coast",
    lead: "A morning on the water with the last three fishing boats of the village." },
  { heading: "Cups for the long table", photo: photos.ceramics, date: "2026-10-28", minutes: 4, topic: "Makers",
    lead: "Every cup in the house comes from one small kiln, ten kilometres inland." },
  { heading: "What the tide leaves", photo: photos.pool, date: "2026-10-02", minutes: 5, topic: "The coast",
    lead: "The tidal pool fills twice a day. A guide to what lives in it." },
  { heading: "Breakfast until noon", photo: photos.breakfast, date: "2026-09-18", minutes: 3, topic: "The kitchen",
    lead: "Why we bring breakfast to the room, and what is on the tray." },
];

/** What a guest said. */
export const review = {
  quote: "We came for two nights and stayed five. The sea is in every window, and nobody asks you to be anywhere.",
  name: "Alex Rivera",
  byline: "Stayed in the Sea room, October 2026",
};

/** The footer of the site, in columns. */
export const footerLinks = [
  { label: "Stay", links: ["Rooms", "Offers", "Gift cards", "Gallery"] },
  { label: "The house", links: ["Kitchen", "Sauna", "Journal", "How to get here"] },
  { label: "Help", links: ["Questions", "Change a booking", "Accessibility", "Contact"] },
];

/** A price for one night in euros. */
export const price = (value: number) => new Intl.NumberFormat("en", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(value);
