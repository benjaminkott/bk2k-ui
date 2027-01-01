import type { DialOption } from "../../../components/bk-input-dial.js";
import { photos } from "../../photos.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/arrow-back.js";
import "../../../icons/set/arrow-down.js";
import "../../../icons/set/arrow-forward.js";
import "../../../icons/set/arrow-up.js";
import "../../../icons/set/arrows-apart.js";
import "../../../icons/set/arrows-inward.js";
import "../../../icons/set/info.js";
import "../../../icons/set/rotate-left.js";
import "../../../icons/set/rotate-right.js";
import "../../../icons/set/tilt-down.js";
import "../../../icons/set/tilt-up.js";
import "../../../icons/set/zoom-in.js";
import "../../../icons/set/zoom-out.js";
// end of icons

const list = (text: string, prefix: string, full: string): DialOption[] => text.split(" ").map((n) => ({ value: prefix + n, major: full.split(" ").includes(n) }));
/** A number with its sign and one decimal place. */
export const signed = (n: number) => new Intl.NumberFormat("en", { signDisplay: "exceptZero", minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(n);

/** The settings of the camera and the values that each one can have. */
export const settings = {
  shutter: { label: "Shutter", options: list("4 5 6 8 10 13 15 20 25 30 40 50 60 80 100 125 160 200 250 320 400 500 640 800 1000 1250 1600 2000 2500 3200 4000", "1/", "4 8 15 30 60 125 250 500 1000 2000 4000") },
  aperture: { label: "Aperture", options: list("2.8 3.2 3.5 4 4.5 5 5.6 6.3 7.1 8 9 10 11 13 14 16 18 20 22", "f/", "2.8 4 5.6 8 11 16 22") },
  iso: { label: "ISO", options: list("100 125 160 200 250 320 400 500 640 800 1000 1250 1600 2000 2500 3200 6400", "", "100 200 400 800 1600 3200 6400") },
  mode: { label: "Mode", options: list("M Av Tv P", "", "M Av Tv P") },
  white: { label: "White balance", options: Array.from({ length: 23 }, (_, i): DialOption => ({ value: `${2800 + i * 200} K`, major: i % 5 === 1, color: `oklch(0.8 0.1 ${i < 12 ? 250 : 75} / ${Math.abs(i - 12) / 12})` })) },
  focus: { label: "Focus", options: list("1-point Zone Face", "", "1-point Zone Face") },
  flash: { label: "Flash", options: list("Off On", "", "Off On") },
  zoom: { label: "Zoom", options: list("0.5 0.7 1 1.5 2 2.5 3 4 5", "", "0.5 1 2 3 5").map((o): DialOption => ({ ...o, value: `${o.value}×` })) },
  light: { label: "Exposure", options: Array.from({ length: 19 }, (_, i): DialOption => ({ value: signed((i - 9) / 3), major: i % 3 === 0 })) },
};
export type Setting = keyof typeof settings;

/** The settings that the camera chooses itself in each mode. */
export const automatic: Record<string, Setting[]> = { M: [], Av: ["shutter"], Tv: ["aperture"], P: ["shutter", "aperture"] };

/** The pictures of the session. A picture with a reference gets help with the position and a check. */
export const shots = [
  { name: "Cups", photo: photos.ceramics, reference: true, at: [66, 62] },
  { name: "Coast", photo: photos.coast, reference: false, at: [63, 46] },
  { name: "Pool", photo: photos.pool, reference: false, at: [50, 62] },
  { name: "Boats", photo: photos.boats, reference: false, at: [50, 60] },
];

/** What the user puts right at the tripod, one after the other: `off` is the way to the goal at the start. */
export const moves = [
  { name: "Zoom", words: ["Zoom in", "Zoom out"], icons: ["zoom-in", "zoom-out"], unit: " mm", goal: 45, off: -3, range: 6 },
  { name: "Level", words: ["Roll left", "Roll right"], icons: ["rotate-left", "rotate-right"], unit: "°", goal: 0, off: 1.8, range: 4 },
  { name: "Tilt", words: ["Tilt up", "Tilt down"], icons: ["tilt-up", "tilt-down"], unit: "°", goal: 16, off: -3, range: 8 },
  { name: "Height", words: ["Raise", "Lower"], icons: ["arrow-up", "arrow-down"], unit: " cm", goal: 20, off: 6, range: 12 },
  { name: "Distance", words: ["Move back", "Move closer"], icons: ["arrows-apart", "arrows-inward"], unit: " cm", goal: 62, off: 4, range: 8 },
  { name: "Position", words: ["Move right", "Move left"], icons: ["arrow-forward", "arrow-back"], unit: " cm", goal: 0, off: 2, range: 5 },
];

/** What a camera can report, with what the user can do. */
export const states = {
  ready: { label: "Ready", tone: "success", text: "", action: "" },
  connecting: { label: "Connecting", tone: "info", text: "The live picture starts in a moment.", action: "" },
  asleep: { label: "Asleep", tone: "warning", text: "Press its shutter button halfway. It wakes up and connects by itself.", action: "" },
  unplugged: { label: "Not found", tone: "danger", text: "Check the cable, and that the camera is on. It connects by itself.", action: "" },
  released: { label: "Not in use", tone: "neutral", text: "", action: "" },
  offline: { label: "Service stopped", tone: "danger", text: "Start the service on the computer. This page connects by itself.", action: "" },
} as const;
export type CameraState = keyof typeof states;

/** One camera of the app: what it shows, its settings, and what it answers. */
export interface Rig {
  id: string;
  name: string;
  /** How its picture differs from the photo: the shape, how near it is, and the place it looks at, in percent. */
  shape: number;
  near: number;
  from: [number, number];
  /** The values in the large row, and the ones under it. A phone has a zoom and no aperture. */
  large: Setting[];
  small: Setting[];
  state: CameraState;
  /** The user wants it in the next picture of all cameras. */
  inShot: boolean;
  left: number;
  charge: number;
  /** What the user wants. It is in the camera a moment later (`real`), or the camera refuses it (`refused`). */
  values: Record<Setting, string>;
  real: Record<Setting, string>;
  refused: Partial<Record<Setting, string>>;
  sending: boolean;
  chosen: Setting;
  at: { x: number; y: number; status: "idle" | "seeking" | "locked" | "failed" };
  /** Why the user has to decide about the focus: the camera finds nothing, or a picture waits for it. */
  lost?: "focus" | "shot";
  busy: boolean;
  /** The last shot: its light in thirds of a step, and the settings that it had. */
  last: { light: number; of: string };
  /** The settings before the camera restarted with others. */
  before?: Record<Setting, string>;
}

const start = { shutter: "1/125", aperture: "f/8", iso: "100", mode: "M", white: "5200 K", focus: "1-point", flash: "Off", zoom: "1×", light: "0.0" };
/** The settings that change the light: a new one makes the exposure of the last shot out of date. */
export const lightOf = (v: Record<Setting, string>) => `${v.shutter} ${v.aperture} ${v.iso}`;
const camera = (own: Pick<Rig, "id" | "name"> & Partial<Rig>): Rig => ({
  shape: 3 / 2, near: 1, from: [50, 50], large: ["shutter", "aperture", "iso"], small: ["mode", "white", "focus", "flash"], state: "released", inShot: true, left: 412, charge: 78,
  values: { ...start }, real: { ...start }, refused: {}, sending: false, chosen: "shutter", at: { x: 50, y: 50, status: "locked" }, busy: false, last: { light: 0, of: lightOf(start) }, ...own,
});
/** The cameras that the app knows. */
export const cameras = () => [
  camera({ id: "main", name: "Main" }),
  camera({ id: "side", name: "Side", near: 1.5, from: [82, 40], left: 268, charge: 64 }),
  camera({ id: "phone", name: "Phone", shape: 3 / 4, near: 1.15, from: [38, 70], large: ["shutter", "iso", "zoom"], small: ["white", "focus", "flash"], left: 1840, charge: 91 }),
];
/** The lens of the demo camera does not open that far: it refuses these values. */
export const refuses: Partial<Record<Setting, string[]>> = { aperture: ["f/2.8", "f/3.2"] };
