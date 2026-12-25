/*
 * The numbers of the logo scheme. The demo logos (`mark.ts`) and `scripts/logo-set.mjs` use them. Node loads this
 * module without a build: keep it free of imports and of TypeScript syntax that node cannot remove.
 */

/** The shades of an app icon, as lightness and chroma: the ground, the light planes, the dark planes, the fold, the fold in a second colour. */
export const GROUNDS = {
  solid: ["0.52 0.18", "1 0", "0.86 0.07", "0.72 0.12", "0.85 0.16"],
  light: ["0.95 0.03", "0.68 0.16", "0.4 0.14", "0.54 0.17", "0.78 0.17"],
  bright: ["0.87 0.17", "0.56 0.12", "0.33 0.08", "0.44 0.1", "0.62 0.2"],
  deep: ["0.27 0.07", "0.86 0.1", "0.7 0.15", "0.56 0.14", "0.8 0.16"],
} as const;

/** The opacities of the light planes, the fold and the dark planes of a mark in one colour. */
export const OPACITIES = [0.5, 0.75, 1] as const;

/** The app icon on a grid of 24: the radius of the tile and the size of the mark on it. */
export const TILE = { radius: 5.5, scale: 0.7 } as const;
