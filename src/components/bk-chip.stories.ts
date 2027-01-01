import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { toast } from "./bk-toast-group.js";
import "./bk-button.js";
import "./bk-chip.js";
import type { BkChip } from "./bk-chip.js";
import "./bk-chip-group.js";
import "./bk-cluster.js";
import "./bk-fieldset.js";
import "./bk-grid.js";
import "./bk-stack.js";
import "./bk-text.js";
import "./bk-item.js";
import "./bk-item-group.js";
import { photos } from "../stories/photos.js";

type Args = { label: string; tone: string; hue?: string; variant: string; size: string; icon?: string; dot: boolean; removable: boolean; removed: boolean; href?: string; target?: string; rel?: string; download?: string; copyText?: string; overflow?: string };
const hues = ["1", "2", "3", "4", "5", "6", "7", "8"];
const tones = ["neutral", "accent", "success", "warning", "danger", "attention", "info"];
const filters = ["Open", "In review", "Done", "Archived"];
/** The stories of `bk-chip-group` render fixed chips: the controls of the single chip do nothing there. */
const fixed = { tone: { control: false }, hue: { control: false }, variant: { control: false }, size: { control: false }, dot: { control: false }, removable: { control: false }, removed: { control: false }, label: { control: false }, icon: { control: false }, href: { control: false } } as const;

const meta = {
  title: "Display/Chip",
  component: "bk-chip",
  subcomponents: { BkChipGroup: "bk-chip-group" },
  args: { label: "Published", tone: "success", variant: "soft", size: "md", dot: true, removable: false, removed: false },
  argTypes: {
    // copy-text acts on a copy chip: see the Copy story.
    copyText: { control: false },
    tone: { control: "inline-radio", options: tones },
    hue: { control: "inline-radio", options: [undefined, ...hues] },
    variant: { control: "inline-radio", options: ["soft", "solid", "outline", "dashed", "text", "media"] },
    overflow: { control: "inline-radio", options: [undefined, "ellipsis", "wrap"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    target: { control: false }, rel: { control: false }, download: { control: false },
  },
  render: (a) => html`<bk-chip tone=${a.tone} hue=${ifDefined(a.hue)} variant=${a.variant} size=${a.size} icon=${ifDefined(a.icon || undefined)} ?dot=${a.dot} ?removable=${a.removable} ?removed=${a.removed} href=${ifDefined(a.href || undefined)} overflow=${ifDefined(a.overflow || undefined)}>${a.label}</bk-chip>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** `variant` (soft, solid, outline, text) and `tone` combine freely. `text` is a plain status label: no fill, no border, no inline padding. */
export const VariantsAndTones: Story = {
  name: "Variants × tones",
  render: () => html`<bk-stack>
    ${["soft", "solid", "outline", "text"].map((variant) => html`<bk-cluster>${tones.map((t) => html`<bk-chip tone=${t} variant=${variant}>${t}</bk-chip>`)}</bk-cluster>`)}
  </bk-stack>`,
};

/** Category colours: identity (a label, a project), not meaning. `hue` wins over `tone`. */
export const Hues: Story = {
  render: () => html`<bk-stack>
    ${["soft", "solid", "outline"].map((variant) => html`<bk-cluster>${hues.map((h) => html`<bk-chip hue=${h} variant=${variant}>Hue ${h}</bk-chip>`)}</bk-cluster>`)}
  </bk-stack>`,
};

/** The three sizes, each with a remove button. */
export const Sizes: Story = {
  render: () => html`<bk-cluster align="center">
    <bk-chip size="sm" tone="accent" removable>Small</bk-chip>
    <bk-chip tone="accent" removable>Medium</bk-chip>
    <bk-chip size="lg" tone="accent" removable>Large</bk-chip>
  </bk-cluster>`,
};

/** `end` is a slot after the text and the `count`. Use it for rich content, for example a coloured rank. An empty slot uses no space. A `copy` chip includes its text in the accessible name. */
export const EndSlot: Story = {
  name: "End slot",
  argTypes: fixed,
  render: () => html`<bk-cluster align="center">
    <bk-chip tone="accent">Bracket <strong slot="end">#3</strong></bk-chip>
    <bk-chip count="12">Calibration <strong slot="end">#1</strong></bk-chip>
    <bk-chip copy variant="outline">Spool holder <strong slot="end">#7</strong></bk-chip>
    <bk-chip tone="success" variant="text" dot removable>Online <strong slot="end">#2</strong></bk-chip>
  </bk-cluster>`,
};

const onPicture = (src: string, content: unknown) => html`<div class="demo-chip-photo"><img src=${src} alt="">${content}</div>`;

/** `variant="media"` lies on a picture: the dark fill and the light text are the same in both themes. `tone` and `hue` colour the dot. Here on a black, a white and a busy picture. */
export const OnMedia: Story = {
  name: "On media",
  argTypes: fixed,
  parameters: { width: "lg" },
  render: () => html`<bk-stack>
    ${["black", "white", ""].map((shade) => html`<div class="demo-chip-photo ${shade ? `demo-chip-photo-${shade}` : ""}">
      ${shade ? "" : html`<img src=${photos.texture.src} alt="">`}
      <bk-cluster align="center">
        <bk-chip variant="media">Draft</bk-chip>
        <bk-chip variant="media" tone="danger" dot>Live</bk-chip>
        <bk-chip variant="media" tone="success" dot size="sm">Online</bk-chip>
        <bk-chip variant="media" icon="visibility-off" size="lg">Private</bk-chip>
        <bk-chip variant="media" count="12">Photos</bk-chip>
        <bk-chip variant="media" removable>Harbour</bk-chip>
        <bk-chip variant="media" href="#">Spec.pdf</bk-chip>
        <bk-chip variant="media" copy>A-204</bk-chip>
        <bk-chip variant="media" selected>Chosen</bk-chip>
        <bk-chip variant="media" removed removable>Old</bk-chip>
      </bk-cluster>
    </div>`)}
    ${onPicture(photos.coast.src, html`<bk-chip variant="media">On a photo</bk-chip>`)}
  </bk-stack>`,
};

const sentence = "Draft of 1200 words with three pictures, ready for review on Friday afternoon";

/** `overflow="wrap"`: a label that is a sentence breaks into lines. The chip grows in height and does not get wider than its container. */
export const Wrap: Story = {
  argTypes: fixed,
  parameters: { width: "xs" },
  render: () => html`<bk-stack align="start">
    ${(["sm", "md", "lg"] as const).map((size) => html`<bk-chip overflow="wrap" size=${size} tone="accent" removable>${sentence}</bk-chip>`)}
    <bk-chip overflow="wrap" icon="description" href="#">${sentence}</bk-chip>
    <bk-chip overflow="wrap" tone="warning" dot variant="outline" count="3">${sentence}</bk-chip>
    <bk-chip overflow="wrap" copy style="--bk-chip-radius: var(--bk-radius-full)">${sentence}</bk-chip>
    <bk-chip overflow="wrap">Short label</bk-chip>
    <bk-chip overflow="wrap" dir="rtl" removable icon="description">טיוטה עם שלוש תמונות, מוכנה לבדיקה ביום שישי אחרי הצהריים</bk-chip>
  </bk-stack>`,
};

/** `inline`: a chip in a line of text. The line is as high as a line without a chip, here in the titles of two rows. */
export const Inline: Story = {
  argTypes: fixed,
  parameters: { width: "sm" },
  render: () => html`<bk-item-group surface divided label="Releases">
    <bk-item description="Published today">Release 2 <bk-chip inline size="sm" tone="accent">New</bk-chip></bk-item>
    <bk-item description="Published in May">Release 1</bk-item>
  </bk-item-group>`,
};

/** `--bk-chip-border` draws a border on any variant: a soft chip with a fine tone ring. */
export const Border: Story = {
  render: () => html`<bk-cluster>
    <bk-chip tone="accent" style="--bk-chip-border: var(--bk-accent-solid)">v13.4</bk-chip>
    <bk-chip style="--bk-chip-border: var(--bk-line-mid)">Draft</bk-chip>
  </bk-cluster>`,
};

/** `--bk-chip-font-family` sets the font of the chip. A revision number, a hash or a key uses the monospace font, so the digits line up. */
export const Monospace: Story = {
  argTypes: fixed,
  render: () => html`<bk-cluster align="center" style="--bk-chip-font-family: var(--bk-font-mono)">
    <bk-chip>#12</bk-chip>
    <bk-chip tone="accent">#13</bk-chip>
    <bk-chip variant="outline">a1b2c3d</bk-chip>
    <bk-chip size="sm" count="3">#9</bk-chip>
  </bk-cluster>`,
};

/** `icon` puts an icon before the label. */
export const WithIcon: Story = { name: "With icon", args: { label: "Private", tone: "neutral", icon: "visibility-off", dot: false } };

/** `overflow="ellipsis"` lets a chip get narrower than its text. In a `bk-cluster nowrap` the chip gives way and the rest of the row keeps its width. */
export const Truncate: Story = {
  parameters: { width: "xs" },
  argTypes: { tone: { control: false }, variant: { control: false }, size: { control: false }, dot: { control: false }, removable: { control: false }, label: { control: false }, icon: { control: false } },
  render: () => html`<bk-cluster nowrap>
    <bk-chip overflow="ellipsis" icon="smart-toy">A model with a long name that does not fit this row</bk-chip>
    <bk-text variant="small" muted overflow="nowrap">128k tokens</bk-text>
  </bk-cluster>`,
};

/** With `href` a chip is a real link: middle click, "open in a new tab" and the focus ring work; `target="_blank"` adds hidden text for screen readers. */
export const Links: Story = {
  argTypes: { tone: { control: false }, variant: { control: false }, size: { control: false }, dot: { control: false }, removable: { control: false }, label: { control: false }, icon: { control: false }, href: { control: false } },
  render: () => html`<bk-cluster>
    <bk-chip href="https://example.com/spec.pdf" icon="description">Spec.pdf</bk-chip>
    <bk-chip href="https://example.com/tickets/142" tone="accent">Ticket 142</bk-chip>
    <bk-chip href="https://docs.example.com" target="_blank" icon="external">docs.example.com</bk-chip>
    <bk-chip href="https://example.com/spec.pdf" download="spec.pdf" removable>Download</bk-chip>
  </bk-cluster>`,
};

/** `copy` makes the chip a copy button for tags that the user pastes elsewhere. A click, Enter or Space copies `copy-text` (default: the chip text) and the icon shows a check for two seconds. `count` shows a number at the end. `variant="dashed"` marks a suggestion. */
export const Copy: Story = {
  argTypes: fixed,
  render: () => html`<bk-cluster>
    <bk-chip copy count="12">Bracket</bk-chip>
    <bk-chip copy count="7" copy-text="#calibration">Calibration</bk-chip>
    <bk-chip copy variant="dashed" count="3" tone="accent">Filament test</bk-chip>
    <bk-chip copy variant="dashed">Spool holder</bk-chip>
  </bk-cluster>`,
};

/** `removable` adds a remove button. The chip fires `remove`, and the app takes the chip away. In a `bk-chip-group` the tags are one Tab stop: ←/→ move, Backspace or Delete fires `remove`, and the next chip takes the focus. */
export const Removable: Story = {
  argTypes: fixed,
  render: () => html`<bk-chip-group label="Keywords" @remove=${(e: Event) => (e.target as HTMLElement).remove()}>
    ${["accessibility", "components", "design", "forms", "tokens"].map((t) => html`<bk-chip removable>${t}</bk-chip>`)}
  </bk-chip-group>`,
};

/** `removed` keeps a taken-out chip on the page, for example in a diff of tags: struck through, muted, with a hidden "Removed" for screen readers. With `removable`, the button restores the chip and fires `restore`; Backspace or Delete in a group does the same. The app clears `removed`. New tags use a tone. */
export const Removed: Story = {
  argTypes: fixed,
  name: "Removed",
  render: () => html`<bk-chip-group label="Keywords" @remove=${(e: Event) => ((e.target as BkChip).removed = true)} @restore=${(e: Event) => ((e.target as BkChip).removed = false)}>
    ${["accessibility", "components"].map((t) => html`<bk-chip removable>${t}</bk-chip>`)}
    ${["themes", "motion"].map((t) => html`<bk-chip removable tone="success">${t}</bk-chip>`)}
    ${["design", "forms"].map((t) => html`<bk-chip removable removed>${t}</bk-chip>`)}
    <bk-chip removable removed variant="dashed">tokens</bk-chip>
    <bk-chip removed variant="text">plain</bk-chip>
  </bk-chip-group>`,
};

/** `bk-chip-group selection="multiple"`: filter chips are toggle buttons (`aria-pressed`). Space, Enter or a click chooses. */
export const Filters: Story = {
  argTypes: fixed,
  render: () => html`<bk-chip-group label="Status" selection="multiple" .values=${["open", "in review"]}>
    ${filters.map((f) => html`<bk-chip value=${f.toLowerCase()}>${f}</bk-chip>`)}
  </bk-chip-group>`,
};

/** `bk-chip-group selection="single"`: the user chooses one of the chips, a listbox of options (`aria-selected`). */
export const SingleChoice: Story = {
  argTypes: fixed,
  name: "Single choice",
  render: () => html`<bk-chip-group label="Period" selection="single" value="week">
    <bk-chip value="day">Today</bk-chip><bk-chip value="week">This week</bk-chip><bk-chip value="month">This month</bk-chip>
  </bk-chip-group>`,
};

/** `max` shows the first chips and a "+N more" button. The button expands the group and becomes "Show less". A group with `max` + 1 chips shows all of them. */
export const Max: Story = {
  argTypes: fixed,
  parameters: { width: "sm" },
  render: () => html`<bk-stack>
    <bk-chip-group label="Keywords" max="3">
      ${["accessibility", "components", "design", "forms", "tokens", "themes", "motion"].map((t) => html`<bk-chip>${t}</bk-chip>`)}
    </bk-chip-group>
    <bk-chip-group label="Keywords, one over the limit" max="3">
      ${["accessibility", "components", "design", "forms"].map((t) => html`<bk-chip>${t}</bk-chip>`)}
    </bk-chip-group>
  </bk-stack>`,
};

/** `nowrap` keeps the chips in one row that scrolls sideways. The row fades out on a side that hides chips, and the chosen chip is in the view. */
export const OneRow: Story = {
  argTypes: fixed,
  name: "One row",
  parameters: { width: "sm" },
  render: () => html`<bk-chip-group nowrap label="Control" selection="single" value="contrast">
    ${["Exposure", "White balance", "Saturation", "Brightness", "Contrast", "Blacks", "Sharpness"].map((t) => html`<bk-chip value=${t.toLowerCase()}>${t}</bk-chip>`)}
  </bk-chip-group>`,
};

/** Hover, pressed and keyboard focus on the remove button and on a link chip (the chip border shows focus too). In a group: a filter chip, a chosen chip, a removable tag with focus, and a disabled group. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-cluster align="center">
      <bk-chip removable>Default</bk-chip>
      <bk-chip removable data-state="hover">Hover</bk-chip>
      <bk-chip removable data-state="active">Pressed</bk-chip>
      <bk-chip removable data-state="focus">Focus</bk-chip>
      <bk-chip removable tone="accent" variant="solid" data-state="focus">Focus (solid)</bk-chip>
      <bk-chip removable removed>Removed</bk-chip>
      <bk-chip removable removed data-state="hover">Removed hover</bk-chip>
      <bk-chip removable removed data-state="focus">Removed focus</bk-chip>
      <bk-chip href="#">Link</bk-chip>
      <bk-chip href="#" data-state="hover" data-state-part="a">Link hover</bk-chip>
      <bk-chip href="#" data-state="active" data-state-part="a">Link pressed</bk-chip>
      <bk-chip href="#" data-state="focus" data-state-part="a">Link focus</bk-chip>
    </bk-cluster>
    <div class="demo-chip-photo demo-chip-photo-white">
      <bk-cluster align="center">
        <bk-chip variant="media" href="#">Link</bk-chip>
        <bk-chip variant="media" href="#" data-state="hover" data-state-part="a">Link hover</bk-chip>
        <bk-chip variant="media" href="#" data-state="active" data-state-part="a">Link pressed</bk-chip>
        <bk-chip variant="media" href="#" data-state="focus" data-state-part="a">Link focus</bk-chip>
        <bk-chip variant="media" removable>Remove</bk-chip>
        <bk-chip variant="media" removable data-state="focus">Remove focus</bk-chip>
      </bk-cluster>
    </div>
    <bk-grid min="sm" align="start">
      <bk-chip-group label="Rest" selection="multiple"><bk-chip>Rest</bk-chip></bk-chip-group>
      <bk-chip-group label="Hover" selection="multiple"><bk-chip data-state="hover">Hover</bk-chip></bk-chip-group>
      <bk-chip-group label="Pressed" selection="multiple"><bk-chip data-state="active">Pressed</bk-chip></bk-chip-group>
      <bk-chip-group label="Focus" selection="multiple"><bk-chip data-state="focus">Keyboard focus</bk-chip></bk-chip-group>
      <bk-chip-group label="Chosen" selection="multiple" .values=${["Chosen"]}><bk-chip>Chosen</bk-chip></bk-chip-group>
      <bk-chip-group label="Chosen, focus" selection="single" value="Chosen"><bk-chip data-state="focus">Chosen</bk-chip></bk-chip-group>
      <bk-chip-group label="Tag"><bk-chip removable data-state="focus">Tag, focus</bk-chip></bk-chip-group>
      <bk-chip-group label="Disabled" selection="multiple" disabled .values=${["On"]}><bk-chip>On</bk-chip><bk-chip>Off</bk-chip></bk-chip-group>
    </bk-grid>
  </bk-stack>`,
};

const submit = (e: SubmitEvent) => {
  e.preventDefault();
  const data = new FormData(e.target as HTMLFormElement);
  toast(`Submitted: ${JSON.stringify([...data.entries()])}`, { tone: "success" });
};

/** With `selection`, a `bk-chip-group` is a form field: `name`, one entry for each chosen chip, `required` and reset. The fieldset gives it a visible legend. */
export const InAForm: Story = {
  argTypes: fixed,
  name: "In a form",
  parameters: { width: "md" },
  render: () => html`<form @submit=${submit}>
    <bk-stack>
      <bk-fieldset legend="Topics">
        <bk-chip-group name="topics" label="Topics" selection="multiple" required>
          ${["Design", "Code", "Writing", "Operations"].map((t) => html`<bk-chip value=${t.toLowerCase()}>${t}</bk-chip>`)}
        </bk-chip-group>
      </bk-fieldset>
      <bk-cluster>
        <bk-button type="submit" variant="solid" tone="accent">Submit</bk-button>
        <bk-button type="reset">Reset</bk-button>
      </bk-cluster>
    </bk-stack>
  </form>`,
};

/** `--bk-chip-transform` and `--bk-chip-tracking` set small uppercase labels. */
export const Tokens: Story = {
  render: () => html`<bk-cluster style="--bk-chip-transform: uppercase; --bk-chip-tracking: var(--bk-tracking-label)">
    <bk-chip tone="success">Active</bk-chip>
    <bk-chip tone="warning">Pending</bk-chip>
    <bk-chip>Draft</bk-chip>
  </bk-cluster>`,
};
