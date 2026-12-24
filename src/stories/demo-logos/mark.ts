import { registerIcons } from "../../icons/registry.js";

/*
 * The demo logos: the marks of invented apps for the stories, the patterns and the examples. Each logo is a module
 * of its own (`demo-logos/paylark.ts`) that registers it: an example imports the logos that it shows. `demo-logos.ts` has all of them. The images are generated and
 * then traced to vectors. They are not in the package: `src/stories/` is not in the build. `Examples/Demo Logos` shows
 * all of them. A mark has three shades of one colour: the light planes, the dark planes and the shadow where a plane folds.
 * Each logo has four forms:
 *
 * - The colour of the text: `<bk-icon-tile icon="demo-paylark">`. For lists, a navigation, small sizes.
 * - The accent of the theme: `<bk-icon slot="start" name="demo-paylark-accent">`. For the brand of an app.
 * - Two colours of the theme, the accent for the light side and the text for the dark side: `name="demo-paylark-duo"`. For the brand of an app.
 * - Its own colours, an app icon that is the same in each theme: `<bk-logo src=${demoLogo("paylark")}>`. Some icons have one
 *   colour. Others have two (`second`).
 */
export interface Mark { hue: number; second?: number; ground: keyof typeof GROUNDS; light: string; shadow: string; dark: string }

/** The shades of an app icon, as lightness and chroma: the ground, the light planes, the dark planes, the fold, the fold in a second colour. */
const GROUNDS = {
  solid: ["0.52 0.18", "1 0", "0.86 0.07", "0.72 0.12", "0.85 0.16"],
  light: ["0.95 0.03", "0.68 0.16", "0.4 0.14", "0.54 0.17", "0.78 0.17"],
  bright: ["0.87 0.17", "0.56 0.12", "0.33 0.08", "0.44 0.1", "0.62 0.2"],
  deep: ["0.27 0.07", "0.86 0.1", "0.7 0.15", "0.56 0.14", "0.8 0.16"],
} as const;

const marks = new Map<string, Mark>();

/** The light planes reach below the dark ones, so no gap shows between them. */
const planes = (mark: Mark, light: string, shadow: string, dark: string) =>
  [[light, mark.light], [shadow, mark.shadow], [dark, mark.dark]].map(([paint, d]) => `<path fill-rule="evenodd" ${paint} d="${d}"/>`).join("");
const svg = (content: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${content}</svg>`;
const fill = (colour: string, opacity = 1) => `fill="${colour}" fill-opacity="${opacity}"`;
/** The shades of one colour on any ground. */
const shades = (mark: Mark, colour: string) => svg(planes(mark, fill(colour, 0.5), fill(colour, 0.75), fill(colour)));
/** The light planes and the folds in the accent, the dark planes in the colour of the text. */
const duo = (mark: Mark) => svg(planes(mark, fill("var(--bk-accent-text)", 0.5), fill("var(--bk-accent-text)"), fill("currentColor")));

/** Registers the three icons of a mark: `demo-<name>`, `demo-<name>-accent` and `demo-<name>-duo`. */
export function registerDemoLogo(name: string, mark: Mark): Mark {
  marks.set(name, mark);
  registerIcons({
    [`demo-${name}`]: shades(mark, "currentColor"),
    [`demo-${name}-accent`]: shades(mark, "var(--bk-accent-text)"),
    [`demo-${name}-duo`]: duo(mark),
  });
  return mark;
}

/** The address of the app icon in its own colours, for an `<img>`, a `bk-logo` or a `bk-picture`. The module of the logo must be loaded. */
export const demoLogo = (name: string) => {
  const mark = marks.get(name);
  if (!mark) throw new Error(`No code loaded the demo logo "${name}". Import src/stories/demo-logos/${name}.ts.`);
  const [ground, light, dark, fold, second] = GROUNDS[mark.ground].map((shade, i) => `fill="oklch(${shade} ${i === 4 ? mark.second : mark.hue})"`);
  return `data:image/svg+xml,${encodeURIComponent(svg(`<rect width="24" height="24" rx="5.5" ${ground}/><g transform="translate(3.6 3.6) scale(.7)">${planes(mark, light, mark.second === undefined ? fold : second, dark)}</g>`))}`;
};
