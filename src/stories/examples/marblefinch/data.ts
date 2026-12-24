import { photos } from "../../photos.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/add.js";
import "../../../icons/set/apps.js";
import "../../../icons/set/bolt.js";
import "../../../icons/set/calendar.js";
import "../../../icons/set/call.js";
import "../../../icons/set/cloud.js";
import "../../../icons/set/code.js";
import "../../../icons/set/desktop-windows.js";
import "../../../icons/set/edit-note.js";
import "../../../icons/set/favorite.js";
import "../../../icons/set/folder.js";
import "../../../icons/set/home.js";
import "../../../icons/set/image.js";
import "../../../icons/set/keyboard.js";
import "../../../icons/set/language.js";
import "../../../icons/set/lightbulb.js";
import "../../../icons/set/link.js";
import "../../../icons/set/lock.js";
import "../../../icons/set/mail.js";
import "../../../icons/set/memory.js";
import "../../../icons/set/mic.js";
import "../../../icons/set/mic-off.js";
import "../../../icons/set/monitoring.js";
import "../../../icons/set/music-note.js";
import "../../../icons/set/newspaper.js";
import "../../../icons/set/notifications.js";
import "../../../icons/set/pause.js";
import "../../../icons/set/photo-camera.js";
import "../../../icons/set/play-arrow.js";
import "../../../icons/set/power-settings-new.js";
import "../../../icons/set/remove.js";
import "../../../icons/set/schedule.js";
import "../../../icons/set/settings.js";
import "../../../icons/set/skip-next.js";
import "../../../icons/set/skip-previous.js";
import "../../../icons/set/star.js";
import "../../../icons/set/stop.js";
import "../../../icons/set/terminal.js";
import "../../../icons/set/timer.js";
import "../../../icons/set/videocam.js";
import "../../../icons/set/volume-off.js";
import "../../../icons/set/volume-up.js";
import "../../../icons/set/wifi.js";
// end of icons

/** A keypad that the app found. `way`: how it is connected now. */
export interface Keypad { id: string; name: string; address: string; way?: "cable" | "wifi" }

/** One thing that a key does. `target`: the keys, the program, the address, the text, the command or the seconds. */
export interface Step { id: string; action: string; target: string }

/** What a key shows: an icon or a picture, and the light behind it ("" is dark). The app calls the key by its name, and the key shows the name only if the user wants it. */
export interface Look { icon: string; image?: string; name: string; light: string }

/** One key of the keypad. A key with two states has a second look, for the time that it is on. */
export interface Key {
  id: string;
  /** Its place on the display, row by row from 0. A place can be empty. */
  at: number;
  press: Step[];
  hold: Step[];
  looks: [off: Look, on: Look];
  two: boolean;
  /** The key shows its name. */
  named: boolean;
  /** What switches the key on (`SOURCES`). */
  source: string;
  on: boolean;
}

export type Grid = 3 | 4 | 5;

export type Voice = { state: "off" } | { state: "loading"; loaded: number } | { state: "failed"; loaded: number } | { state: "ready" };

export interface State {
  keypads: Keypad[];
  voice: Voice;
  /** The keypad may press the keys. */
  allowed: boolean;
  keys: Key[];
  /** The keys in a row and in a column of the display. */
  grid: Grid;
  /** What the keypad shows of this computer. */
  shown: string[];
  autostart: boolean;
}

/** The size of the speech model in megabytes. */
export const MODEL = 480;

export const FOUND: Keypad[] = [
  { id: "desk", name: "Desk", address: "On the cable", way: "cable" },
  { id: "meeting", name: "Meeting room", address: "192.0.2.24", way: "wifi" },
];

/** An action of the catalog: what the user finds in the search, and the look that a new key starts with. */
export interface Action {
  id: string;
  group: "Media" | "Computer" | "Your own" | "Order";
  name: string;
  description: string;
  icon: string;
  /** The field that the action needs. Without one it works at once. */
  field?: "shortcut" | "program" | "website" | "text" | "command" | "wait";
  keywords?: string[];
  /** A switch: the look while it is on, and what it follows. */
  on?: Look;
  source?: string;
}

export const ACTIONS: Action[] = [
  { id: "play", group: "Media", name: "Play or pause", description: "Music or video", icon: "play-arrow", keywords: ["music", "stop"], source: "music", on: { icon: "pause", name: "Pause", light: "3" } },
  { id: "next", group: "Media", name: "Next title", description: "Goes to the next title", icon: "skip-next", keywords: ["music", "skip"] },
  { id: "louder", group: "Media", name: "Louder", description: "One step", icon: "volume-up", keywords: ["volume", "sound"] },
  { id: "mute", group: "Media", name: "Sound off", description: "Speakers off and on", icon: "volume-up", keywords: ["mute", "volume"], source: "sound", on: { icon: "volume-off", name: "Sound is off", light: "8" } },
  { id: "microphone", group: "Computer", name: "Microphone", description: "Off and on", icon: "mic", keywords: ["mute", "call"], source: "microphone", on: { icon: "mic-off", name: "Muted", light: "8" } },
  { id: "screenshot", group: "Computer", name: "Screenshot", description: "A picture of the screen", icon: "photo-camera", keywords: ["picture", "capture"] },
  { id: "lock", group: "Computer", name: "Lock", description: "Locks the computer", icon: "lock", keywords: ["sleep", "away"] },
  { id: "shortcut", group: "Your own", name: "Press a shortcut", description: "In the program in front", icon: "keyboard", field: "shortcut", keywords: ["keys", "hotkey"] },
  { id: "program", group: "Your own", name: "Start a program", description: "Or bring it to the front", icon: "apps", field: "program", keywords: ["app", "open", "launch"] },
  { id: "website", group: "Your own", name: "Open a website", description: "In your browser", icon: "language", field: "website", keywords: ["link", "browser"] },
  { id: "text", group: "Your own", name: "Write a text", description: "One that you use often", icon: "edit-note", field: "text", keywords: ["snippet", "type"] },
  { id: "command", group: "Your own", name: "Run a command", description: "Or a script", icon: "terminal", field: "command", keywords: ["script", "shell"] },
  { id: "wait", group: "Order", name: "Wait", description: "Before the next step", icon: "timer", field: "wait", keywords: ["pause", "delay"] },
];

export const actionOf = (id: string) => ACTIONS.find((a) => a.id === id)!;

/** The colours of the light in a key: category colours of the library (`--bk-hue-1` to `--bk-hue-8`), the `hue` of a key. */
export const LIGHTS: [id: string, colour: string, name: string][] = ([["8", "Red"], ["2", "Orange"], ["4", "Yellow"], ["3", "Green"], ["1", "Blue"], ["7", "Violet"]] as const)
  .map(([n, name]) => [n, `var(--bk-hue-${n})`, name]);

/** What switches a key with two states on. */
export const SOURCES: [id: string, name: string][] = [
  ["press", "Each press switches it"], ["microphone", "While the microphone is off"], ["sound", "While the sound is off"],
  ["music", "While music plays"], ["program", "While its program runs"],
];

export const PROGRAMS = ["Calculator", "Files", "Mail", "Music", "Notes", "Photos", "Terminal", "Text editor"];

/** The icons for a key, each with the name that the user searches for. */
export const ICONS: [icon: string, name: string][] = [
  ["star", "Star"], ["favorite", "Heart"], ["language", "Web"], ["folder", "Folder"], ["code", "Program"], ["terminal", "Terminal"],
  ["keyboard", "Keyboard"], ["desktop-windows", "Screen"], ["calendar", "Calendar"], ["mail", "Mail"], ["notifications", "Bell"], ["newspaper", "News"],
  ["schedule", "Clock"], ["music-note", "Music"], ["play-arrow", "Play"], ["pause", "Pause"], ["stop", "Stop"],
  ["skip-next", "Next"], ["skip-previous", "Previous"], ["volume-up", "Sound"], ["volume-off", "Sound off"], ["add", "Plus"], ["remove", "Minus"],
  ["mic", "Microphone"], ["mic-off", "Microphone off"], ["videocam", "Video"], ["photo-camera", "Camera"], ["lock", "Lock"], ["power-settings-new", "Power"],
  ["bolt", "Flash"], ["edit-note", "Note"], ["apps", "Programs"], ["image", "Picture"], ["timer", "Timer"], ["lightbulb", "Lamp"], ["home", "House"], ["settings", "Settings"], ["monitoring", "Chart"], ["cloud", "Cloud"],
];

/** What the keypad can show of this computer. */
export const SHOWN: [id: string, icon: string, name: string, description: string][] = [
  ["load", "memory", "Load of the computer", "Processor and memory, as numbers"],
  ["music", "music-note", "What plays now", "The title and the artist"],
  ["calendar", "calendar", "Next appointment", "The time and the title, for the next 24 hours"],
];

const key = (id: string, off: Look, press: [action: string, target?: string][], more: Partial<Key> & { onLook?: Look } = {}): Key => {
  const { onLook, ...rest } = more;
  return { id, at: 0, press: press.map(([action, target = ""], i) => ({ id: `${id}-${i}`, action, target })), hold: [], looks: [off, onLook ?? { ...off }], two: !!onLook, named: false, source: "press", on: false, ...rest };
};

/** Puts the keys on places: the given ones, else one after the other. */
const placed = (keys: Key[], places: number[] = []) => keys.map((k, i) => ({ ...k, at: places[i] ?? i }));

export const KEYS: Key[] = placed([
  key("music", { icon: "play-arrow", name: "Play", light: "" }, [["play"]], { source: "music", onLook: { icon: "pause", name: "Pause", light: "3" }, hold: [{ id: "music-h", action: "next", target: "" }] }),
  key("mic", { icon: "mic", name: "Microphone", light: "" }, [["shortcut", "Ctrl+Shift+M"]], { source: "microphone", on: true, named: true, onLook: { icon: "mic-off", name: "Muted", light: "8" } }),
  key("shot", { icon: "photo-camera", name: "Screenshot", light: "" }, [["screenshot"]]),
  key("start", { icon: "bolt", name: "Start the day", light: "1" }, [["program", "Mail"], ["wait", "2"], ["website", "example.com/today"], ["program", "Notes"]], { named: true }),
  key("photos", { icon: "image", image: photos.coast.src, name: "Photos", light: "" }, [["program", "Photos"]]),
  key("lock", { icon: "lock", name: "Lock", light: "" }, [["lock"]]),
], [0, 1, 2, 3, 4, 8]);

/** Six more keys, for a display with 4 × 4 or 5 × 5. */
export const MORE: Key[] = placed([
  ...KEYS,
  key("next", { icon: "skip-next", name: "Next title", light: "" }, [["next"]]),
  key("louder", { icon: "volume-up", name: "Louder", light: "" }, [["louder"]]),
  key("notes", { icon: "edit-note", name: "Notes", light: "4" }, [["program", "Notes"]], { named: true }),
  key("backup", { icon: "terminal", name: "Backup", light: "" }, [["command", "backup --now"]], { named: true }),
  key("lamp", { icon: "lightbulb", name: "Lamp", light: "" }, [["website", "lamp.example.com"]], { on: true, onLook: { icon: "lightbulb", name: "Lamp on", light: "4" } }),
  key("call", { icon: "videocam", name: "Call", light: "3" }, [["program", "Mail"]]),
]);

export const FIRST: State = { keypads: [], voice: { state: "off" }, allowed: true, keys: KEYS.slice(0, 3), grid: 3, shown: ["load"], autostart: true };
export const WELL: State = { keypads: FOUND, voice: { state: "ready" }, allowed: true, keys: KEYS, grid: 3, shown: ["load", "music"], autostart: true };
