import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, render } from "lit";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-cluster.js";
import "./bk-grid.js";
import "./bk-keypad.js";
import "./bk-keypad-key.js";
import "./bk-kbd.js";
import "./bk-stack.js";
import "./bk-text.js";
import { photos } from "../stories/photos.js";
import type { BkKeypad, KeypadAddDetail, KeypadKey, KeypadKeyDetail, KeypadMoveDetail } from "./bk-keypad.js";

type Args = { columns: number; rows?: number; editable: boolean; realSize: boolean; off: boolean; selected: string; label: string };

const keys: KeypadKey[] = [
  { id: "play", place: 0, icon: "pause", label: "Pause", hue: "3" },
  { id: "mic", place: 1, icon: "mic-off", label: "Muted", hue: "8", showLabel: true },
  { id: "shot", place: 2, icon: "photo-camera", label: "Screenshot" },
  { id: "start", place: 3, icon: "bolt", label: "Start the day", hue: "1", showLabel: true },
  { id: "photos", place: 4, image: photos.coast.src, label: "Photos" },
  { id: "lock", place: 8, icon: "lock", label: "Lock" },
];
const icons = keys.map((k) => ({ ...k, showLabel: false }));

/** An app around an editable keypad: it keeps the keys and changes them in the events. */
const app = (start: KeypadKey[], { columns = 3, label = "Keys" } = {}) => {
  const root = document.createElement("div");
  let all = start;
  let selected: string | undefined = start[0]?.id;
  let next = 1;
  let deleted: KeypadKey | undefined;
  const pad = () => root.querySelector<BkKeypad>("bk-keypad")!;
  const undo = () => {
    if (!deleted || all.some((k) => k.place === deleted!.place)) return;
    const back = deleted;
    all = [...all, back];
    [selected, deleted] = [back.id, undefined];
    draw();
    void pad().focusPlace(back.place);
  };
  const draw = () => render(html`<bk-stack>
    <bk-keypad editable label=${label} columns=${columns} .keys=${all} .selected=${selected}
      @select=${(e: CustomEvent<KeypadKeyDetail>) => { selected = e.detail.key.id; draw(); }}
      @add=${(e: CustomEvent<KeypadAddDetail>) => { const key: KeypadKey = { id: `new-${next++}`, place: e.detail.place, icon: "star", label: "New key" }; all = [...all, key]; selected = key.id; draw(); void pad().focusPlace(key.place); }}
      @move=${(e: CustomEvent<KeypadMoveDetail>) => { const { key, from, to, other } = e.detail; all = all.map((k) => k.id === key.id ? { ...k, place: to } : k.id === other?.id ? { ...k, place: from } : k); draw(); }}
      @remove=${(e: CustomEvent<KeypadKeyDetail>) => { deleted = e.detail.key; all = all.filter((k) => k.id !== deleted!.id); draw(); }}></bk-keypad>
    <bk-cluster><bk-text variant="small" muted><bk-kbd size="sm" keys="Delete"></bk-kbd> deletes the key in focus.</bk-text>
      <bk-button size="sm" variant="ghost" icon="undo" ?disabled=${!deleted} @click=${undo}>Undo</bk-button></bk-cluster>
  </bk-stack>`, root);
  draw();
  return root;
};

const meta = {
  title: "Display/Keypad",
  component: "bk-keypad",
  subcomponents: { "bk-keypad-key": "bk-keypad-key" },
  args: { columns: 3, editable: false, realSize: false, off: false, selected: "", label: "The keypad shows Pause, Muted, Screenshot and 3 more keys" },
  argTypes: {
    columns: { control: "inline-radio", options: [3, 4, 5] },
    rows: { control: { type: "number", min: 1, max: 5 } },
    selected: { control: "select", options: ["", ...keys.map((k) => k.id)] },
    // The name of the picture. It does not show on the screen.
    label: { control: false },
  },
  parameters: { width: "md" },
  render: (a) => html`<bk-keypad label=${a.label} columns=${a.columns} .rows=${a.rows} ?editable=${a.editable} ?real-size=${a.realSize} ?off=${a.off} .selected=${a.selected} .keys=${keys}></bk-keypad>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A picture of the device, with a control for each property. */
export const Playground: Story = {};

/** The grid is fixed, and each place can be empty. Set `rows` for a display that is not square. */
export const Columns: Story = {
  parameters: { width: "xl" },
  render: () => html`<bk-grid min="xs">
    <bk-keypad label="3 × 3 keys" .keys=${keys}></bk-keypad>
    <bk-keypad label="4 × 4 keys" columns="4" .keys=${icons}></bk-keypad>
    <bk-keypad label="5 × 3 keys" columns="5" rows="3" .keys=${icons}></bk-keypad>
  </bk-grid>`,
};

/**
 * `editable`: click a key to choose it, drag it to another place, or click an empty place for a new key. Two keys change places,
 * and no other key moves. Delete, Backspace or the button on the key deletes it. The app keeps the keys and can undo.
 */
export const Editable: Story = { render: () => app(keys) };

/** No keys yet: each place adds one. */
export const Empty: Story = { render: () => app([]) };

/** `real-size`: as large as the device. The user sees what is readable on the desk. From 4 keys in a row, a name is too small. */
export const RealSize: Story = {
  name: "Real size",
  render: () => html`<bk-stack>
    <bk-keypad real-size label="3 × 3 keys in the real size" .keys=${keys}></bk-keypad>
    <bk-keypad real-size columns="4" label="4 × 4 keys in the real size" .keys=${icons}></bk-keypad>
  </bk-stack>`,
};

/** `bk-keypad-key` alone: the picture of one key, for example beside its name. Each part is a share of the width. */
export const OneKey: Story = {
  name: "One key",
  render: () => html`<bk-cluster>
    <bk-keypad-key icon="mic-off" label="Muted" hue="8"></bk-keypad-key>
    <bk-keypad-key icon="lock" label="Lock" style="--bk-keypad-key-size: var(--bk-space-16)"></bk-keypad-key>
    <bk-keypad-key icon="bolt" label="Start the day" show-label hue="1" style="--bk-keypad-key-size: calc(var(--bk-space-16) * 2)"></bk-keypad-key>
    <bk-keypad-key image=${photos.coast.src} label="Photos" show-label style="--bk-keypad-key-size: calc(var(--bk-space-16) * 2)"></bk-keypad-key>
  </bk-cluster>`,
};

/** `off`: the device has no power. Then the chosen key, the key under the pointer, and the focus on a key and on its buttons. */
export const States: Story = {
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="sm">
    <bk-keypad off label="A keypad that is off" .keys=${keys}></bk-keypad>
    <bk-keypad editable label="Chosen" selected="mic" .keys=${keys}></bk-keypad>
    <bk-keypad editable label="Pointer on a key" .keys=${keys} data-state="hover" data-state-part="bk-keypad-key[label='Lock']"></bk-keypad>
    <bk-keypad editable label="Focus on a key" .keys=${keys} data-state="focus" data-state-part="[data-sortable-label='Lock']"></bk-keypad>
    <bk-keypad editable label="Focus on an empty place" .keys=${keys} data-state="focus" data-state-part="button[aria-label='New key on place 6']"></bk-keypad>
  </bk-grid>`,
};

/** In a container: the keypad keeps its own dark case. */
export const InACard: Story = {
  name: "In a card",
  render: () => html`<bk-card heading="Desk" description="Connected over the cable"><bk-keypad label="The keys of the keypad Desk" .keys=${keys}></bk-keypad></bk-card>`,
};

/** The corners of the keys follow `--bk-radius-scale`. Tokens set the light of the case. */
export const Tokens: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-grid min="xs">
    <bk-keypad label="Square corners" data-bk-scope style="--bk-radius-scale: 0" .keys=${keys}></bk-keypad>
    <bk-keypad label="Round keys, more space" style="--bk-keypad-key-radius: 50%; --bk-keypad-gap: var(--bk-space-4)" .keys=${icons}></bk-keypad>
  </bk-grid>`,
};
