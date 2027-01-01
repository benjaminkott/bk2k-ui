import type { ImageLevels } from "../../../components/bk-chart-levels.js";
import { noImageEdits, type ImageEdits } from "../../../components/bk-image-editor.js";
import { photos } from "../../photos.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/contrast.js";
// end of icons

/** What Develop does with the light and the colour. */
export type Values = Pick<ImageEdits, "brightness" | "contrast" | "highlights" | "shadows" | "saturation" | "warmth" | "vignette">;
export const valuesOf = ({ brightness, contrast, highlights, shadows, saturation, warmth, vignette }: Values): Values => ({ brightness, contrast, highlights, shadows, saturation, warmth, vignette });
const values = (some: Partial<Values>) => ({ ...valuesOf(noImageEdits), ...some });
/** Values with a name. A picture gets a copy of them: a later change of the preset changes no picture. */
export interface Preset { name: string; values: Values }
export const presets = (): Preset[] => [
  { name: "Soft light", values: values({ brightness: 8, contrast: -12, highlights: -18, shadows: 20 }) },
  { name: "Clear day", values: values({ contrast: 14, saturation: 12, warmth: -8 }) },
  { name: "Evening", values: values({ brightness: -6, warmth: 24, vignette: 20 }) },
];
/** How the app reads the colours of the camera: it belongs to the light of the place, not to the look of a picture. */
export const profiles: { name: string; values: Partial<Values> }[] = [{ name: "Studio lamp", values: { warmth: -22 } }, { name: "Window light", values: { warmth: 12, saturation: 6 } }];
/** What is behind the subject, in two steps. */
export const backgrounds = ["Even", "White"];

/** How a picture is developed. */
export interface Recipe {
  /** What the user changed in Develop. */
  edits?: ImageEdits;
  /** The name of the preset, and the copy of its values that the picture started from. */
  preset?: string;
  base?: Values;
  profile?: string;
  background?: string;
}

/** One picture of a session. */
export interface Picture extends Recipe {
  id: string;
  /** What the picture shows: the pictures of a subject are a group. */
  subject: string;
  alt: string;
  /** The photo, and what the camera did with it: the demo has one photo for several shots. */
  photo: string;
  take?: Partial<ImageEdits>;
  time: string;
  settings: { shutter: string; aperture: string; iso: string };
  /** Brighter (above 0) or darker than the reference, in steps of the exposure. Without a reference: undefined. */
  light?: number;
  flag?: "pick" | "reject";
  /** A video: its length. */
  length?: string;
  trash?: boolean;
  /** The small places that the user repaired. */
  spots?: string[];
  /** The quick picture stands for the sharp one: a RAW file needs some seconds. */
  sharp?: boolean;
  /** Made from the photo: a small picture, the picture with its profile, and the one with the edits. */
  small?: string;
  full?: string;
  shown?: string;
  levels?: ImageLevels;
}
export interface Session { id: string; name: string; when: string; pictures: Picture[] }

type Extra = Partial<Omit<Picture, "settings">>;
let number = 361;
const shot = (subject: string, photo: { src: string; alt: string }, time: string, values: string, extra: Extra = {}): Picture => {
  const [shutter, aperture, iso] = values.split(" ");
  return { id: String(number++).padStart(4, "0"), subject, photo: photo.src, alt: photo.alt, time, settings: { shutter: `1/${shutter}`, aperture: `f/${aperture}`, iso }, ...extra };
};
/** A detail of the photo: the camera stood closer. The photos have 1536 × 1024 pixels. */
const close = (x: number, y: number, width: number) => ({ crop: { x, y, width, height: Math.round(width / 1.5) } });

/** The sessions, the newest first. Each call makes new ones, so each example starts the same. */
export const sessions = (): Session[] => {
  number = 361;
  const old: Session[] = [
    { id: "sand", name: "Sand and grass", when: "28 November", pictures: [
      shot("Sand", photos.texture, "08:12", "250 8 100", { flag: "pick" }), shot("Sand", photos.texture, "08:13", "320 8 100", { take: close(300, 200, 900) }),
      shot("Path", photos.walk, "08:31", "200 11 100", { flag: "pick" }), shot("Path", photos.walk, "08:32", "125 11 100", { take: { brightness: 35 } })] },
    { id: "breakfast", name: "Breakfast menu", when: "3 December", pictures: [
      shot("Tray", photos.breakfast, "07:40", "60 4 400", { light: 0, flag: "pick" }), shot("Tray", photos.breakfast, "07:42", "60 4 400", { light: 0.1, take: close(380, 180, 840) }),
      shot("Terrace", photos.dining, "17:05", "80 2.8 800", { light: -0.9, take: { brightness: -45 } }), shot("Terrace", photos.dining, "17:06", "40 2.8 800", { light: 0, flag: "pick" })] },
    { id: "rooms", name: "Guest rooms", when: "12 December", pictures: [
      shot("Sea room", photos.roomSea, "10:02", "60 8 200", { light: 0, flag: "pick" }), shot("Sea room", photos.roomSea, "10:04", "60 8 200", { light: 0.1, take: close(500, 300, 900) }),
      shot("Garden room", photos.roomGarden, "10:31", "30 8 200", { light: 0.8, take: { brightness: 40 } }), shot("Garden room", photos.roomGarden, "10:33", "50 8 200", { light: 0, flag: "pick" }),
      shot("Loft", photos.roomLoft, "11:10", "40 8 400", { light: 0 }), shot("Sauna", photos.sauna, "11:46", "50 5.6 400", { light: -0.2, flag: "pick" }), shot("Sauna", photos.sauna, "11:47", "50 5.6 400", { length: "0:18" })] },
  ];
  return [{ id: "today", name: "Table and coast", when: "Today", pictures: [
    shot("Cups", photos.ceramics, "14:02", "320 8 100", { light: -1.3, take: { brightness: -55 }, flag: "reject" }),
    shot("Cups", photos.ceramics, "14:03", "80 8 100", { light: 0.7, take: { brightness: 40 } }),
    shot("Cups", photos.ceramics, "14:04", "125 8 100", { light: 0, flag: "pick", preset: "Soft light", base: presets()[0].values, edits: { ...noImageEdits, ...presets()[0].values }, spots: Array.from({ length: 18 }, (_, i) => `Spot ${i + 1}`) }),
    shot("Cups", photos.ceramics, "14:06", "125 8 100", { light: 0.1, take: close(560, 330, 900) }),
    shot("Cups", photos.ceramics, "14:07", "125 8 100", { light: 0, take: close(180, 420, 840) }),
    shot("Table", photos.dining, "14:40", "60 4 400", { light: -0.8, take: { brightness: -40 } }),
    shot("Table", photos.dining, "14:41", "30 4 400", { light: 0, flag: "pick" }),
    shot("Coast", photos.coast, "15:12", "125 11 200"),
    shot("Coast", photos.coast, "15:13", "80 11 200", { take: { brightness: 30 }, flag: "pick" }),
    shot("Coast", photos.coast, "15:15", "125 11 200", { length: "0:24" }),
    shot("Pool", photos.pool, "15:38", "160 10 200", { flag: "pick" }),
    shot("Pool", photos.pool, "15:39", "160 10 200", { take: close(240, 260, 1000) }),
    shot("Boats", photos.boats, "16:04", "200 8 160"),
    shot("Boats", photos.boats, "16:05", "200 8 160", { take: close(420, 300, 860) }),
  ] }, ...old.reverse()];
};
