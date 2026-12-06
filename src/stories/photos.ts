// Photos for the examples and the stories that need a real picture: a made-up hotel on a rocky coast.
// The images are generated and contain no people, no text and no brands. Vite gives each file a URL.

import boats from "./photos/boats.webp";
import breakfast from "./photos/breakfast.webp";
import ceramics from "./photos/ceramics.webp";
import coast from "./photos/coast.webp";
import dining from "./photos/dining.webp";
import pool from "./photos/pool.webp";
import roomGarden from "./photos/room-garden.webp";
import roomLoft from "./photos/room-loft.webp";
import roomSea from "./photos/room-sea.webp";
import sauna from "./photos/sauna.webp";
import texture from "./photos/texture.webp";
import walk from "./photos/walk.webp";

/** A photo with a text that describes it (the `alt` when the photo has a meaning). */
export type Photo = { src: string; alt: string };

/** The photos, each with a description. Use `alt=""` where a photo only decorates. */
export const photos = {
  coast: { src: coast, alt: "A low stone house with lit windows on a grassy cliff above the sea at dusk" },
  roomSea: { src: roomSea, alt: "A bright bedroom with white linen and a large window to the sea" },
  roomGarden: { src: roomGarden, alt: "A calm bedroom with a glass door to a garden of tall grasses" },
  roomLoft: { src: roomLoft, alt: "An attic suite under a wooden roof with a freestanding bath" },
  dining: { src: dining, alt: "A terrace table with fish, bread and greens at sunset, the sea behind" },
  pool: { src: pool, alt: "A tidal pool in dark rocks, with mist over the sea in the early morning" },
  walk: { src: walk, alt: "A path through dune grass towards the sea under a grey sky" },
  ceramics: { src: ceramics, alt: "Hand-made ceramic cups and a jug on a linen cloth" },
  boats: { src: boats, alt: "Three wooden fishing boats in a small harbour at low tide" },
  texture: { src: texture, alt: "Ripples of sand at low tide, seen from above" },
  sauna: { src: sauna, alt: "A wooden sauna with a wide window to the grey sea" },
  breakfast: { src: breakfast, alt: "A breakfast tray with coffee, bread and berries on a bed" },
} satisfies Record<string, Photo>;
