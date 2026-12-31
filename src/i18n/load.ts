/** Loads the whole catalog of a language, for a page in that language that does not import it. English comes with each element. */
export const languageLoaders: Readonly<Record<string, () => Promise<unknown>>> = {
  de: () => import("./de.js"),
};
