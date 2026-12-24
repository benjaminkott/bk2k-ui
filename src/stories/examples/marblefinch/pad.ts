import { html } from "lit";
import type { BkKeypad, KeypadAddDetail, KeypadKey, KeypadKeyDetail, KeypadMoveDetail } from "../../../components/bk-keypad.js";
import { matchesKeys } from "../../../shortcuts.js";
import { ICONS, type Key, type Look } from "./data.js";
import type { App } from "./frame.js";
import "../../../components/bk-keypad.js";
import "../../../components/bk-keypad-key.js";

/** With more keys in a row a name is too small to read, so the display shows only icons. */
export const NAMES_UP_TO = 3;

/** The look that a key has now: the second one while it is on. */
export const lookOf = (k: Key) => k.looks[k.two && k.on ? 1 : 0];

/** What to call a key. A key without a name has the name of its icon. */
export const nameOf = (l: Look) => l.name || (ICONS.find(([icon]) => icon === l.icon)?.[1] ?? "Key");

/** One key as it looks now, beside its name. In a narrow window the keypad is out of view while the user changes the key. */
export const keyPicture = (l: Look) => html`<bk-keypad-key slot="start" .icon=${l.icon} .image=${l.image} .hue=${(l.light || undefined) as KeypadKey["hue"]}></bk-keypad-key>`;

/** A key for the keypad, with the look that it shows. */
const drawn = (app: App, k: Key, l = lookOf(k)): KeypadKey => ({ id: k.id, place: k.at, label: nameOf(l), icon: l.icon, image: l.image, hue: (l.light || undefined) as KeypadKey["hue"],
  showLabel: k.named && !!l.name && app.state.grid <= NAMES_UP_TO });

/** The display as it stands on the desk. `off`: it has no light. `real`: in its real size. It is a picture, so it has one name. */
export const padPicture = (app: App, keys: Key[], label: string, { off = false, real = false } = {}) =>
  html`<bk-keypad label=${label} columns=${app.state.grid} ?off=${off} ?real-size=${real} .keys=${keys.map((k) => drawn(app, k))}></bk-keypad>`;

/** The display to work on: drag a key to another place, click it to change it, or click an empty place to fill it. */
export const padEditor = (app: App) => {
  const { keys } = app.state;
  const find = (id?: string) => keys.find((k) => k.id === id);
  const choose = ({ detail }: CustomEvent<KeypadKeyDetail>) => { const k = find(detail.key.id)!; app.show({ key: k.id, side: k.on ? 1 : 0, hold: false }); };
  const move = ({ detail: { key, from, to, other } }: CustomEvent<KeypadMoveDetail>) =>
    app.set({ keys: keys.map((k) => (k.id === key.id ? { ...k, at: to } : k.id === other?.id ? { ...k, at: from } : k)) });
  /** The shortcuts of the app. The keypad itself deletes a key. */
  const press = (e: KeyboardEvent) => {
    const k = find((e.currentTarget as BkKeypad).focusedKey);
    if (matchesKeys(e, "Mod+Z")) app.undo();
    else if (k && matchesKeys(e, "Mod+D")) app.copy(k);
    else return;
    e.preventDefault();
  };
  return html`<bk-keypad editable label="Keys" columns=${app.state.grid} .selected=${app.ui.key} .keys=${keys.map((k) => drawn(app, k, k.id === app.ui.key && k.two ? k.looks[app.ui.side] : undefined))}
    @select=${choose} @move=${move} @remove=${({ detail }: CustomEvent<KeypadKeyDetail>) => app.remove(find(detail.key.id)!)}
    @add=${({ detail: { place } }: CustomEvent<KeypadAddDetail>) => app.show({ flow: { list: "new", at: place } })} @keydown=${press}></bk-keypad>`;
};
