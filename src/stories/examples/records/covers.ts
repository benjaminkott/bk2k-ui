/*
 * The covers of the releases as pictures: make-covers.mjs draws them from the art in art.ts. A cover is a square with
 * the round corners of a sleeve; a sleeve shows the cover with its record half out of it (3:2, a transparent ground).
 */
import type { Cover } from "./art.js";
import clouds from "./covers/clouds.webp";
import cloudsSleeve from "./covers/clouds-sleeve.webp";
import dusk from "./covers/dusk.webp";
import duskSleeve from "./covers/dusk-sleeve.webp";
import orange from "./covers/orange.webp";
import orangeSleeve from "./covers/orange-sleeve.webp";
import palms from "./covers/palms.webp";
import palmsSleeve from "./covers/palms-sleeve.webp";
import sunset from "./covers/sunset.webp";
import sunsetSleeve from "./covers/sunset-sleeve.webp";
import waves from "./covers/waves.webp";
import wavesSleeve from "./covers/waves-sleeve.webp";

export type { Cover } from "./art.js";

const covers: Record<Cover, string> = { clouds, dusk, orange, palms, sunset, waves };
const sleeves: Record<Cover, string> = { clouds: cloudsSleeve, dusk: duskSleeve, orange: orangeSleeve, palms: palmsSleeve, sunset: sunsetSleeve, waves: wavesSleeve };

/** The URL of a cover: a square picture. */
export const cover = (name: Cover) => covers[name];

/** The URL of a sleeve with its record half out of it. */
export const sleeve = (name: Cover) => sleeves[name];
