import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { toast } from "./bk-toast-group.js";
import type { BkChip } from "./bk-chip.js";
import type { BkInputTags, InputTagsAddDetail, InputTagsRemoveDetail } from "./bk-input-tags.js";
import "./bk-button.js";
import "./bk-chip.js";
import "./bk-cluster.js";
import "./bk-grid.js";
import "./bk-input-tags.js";
import "./bk-stack.js";

type Args = {
  label: string; hint: string; error: string; placeholder?: string; values: string[]; size: string;
  max?: number; counter: boolean; clearable: boolean; required: boolean; disabled: boolean; readonly: boolean;
  /** Manifest rows without a control (no visible effect in the Playground). */
  separators?: string;
};

const meta = {
  title: "Forms/Input Tags",
  component: "bk-input-tags",
  parameters: { width: "sm" },
  args: {
    label: "Tags", hint: "Press Enter or comma to add a tag.", error: "", placeholder: "Add a tag", values: ["design", "forms"], size: "md",
    counter: false, clearable: false, required: false, disabled: false, readonly: false,
  },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    values: { control: "object" },
    max: { control: { type: "number", min: 1 } },
    separators: { control: false },
  },
  render: (a) => html`<bk-input-tags label=${a.label} hint=${a.hint} error=${a.error} size=${a.size} .values=${a.values}
      placeholder=${ifDefined(a.placeholder)} max=${ifDefined(a.max)} ?counter=${a.counter} ?clearable=${a.clearable} ?required=${a.required} ?disabled=${a.disabled}
      ?readonly=${a.readonly}></bk-input-tags>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

const submit = (e: SubmitEvent) => {
  e.preventDefault();
  const data = new FormData(e.target as HTMLFormElement);
  toast(`Submitted: ${JSON.stringify([...data.entries()])}`, { tone: "success" });
};

/** A text field for a list of tags, with a control for each property. */
export const Playground: Story = {};

/** `size` sets the height of the field and of its chips. */
export const Sizes: Story = {
  render: () => html`<bk-stack>
    <bk-input-tags size="sm" label="Small" .values=${["design", "forms"]}></bk-input-tags>
    <bk-input-tags label="Medium" .values=${["design", "forms"]}></bk-input-tags>
    <bk-input-tags size="lg" label="Large" .values=${["design", "forms"]}></bk-input-tags>
  </bk-stack>`,
};

/** `separators=" "`: a typed space ends a tag, and a pasted text splits at each white space. For one-word tags. */
export const Separators: Story = {
  render: () => html`<bk-input-tags label="Labels" separators=" " hint="Press Space or Enter to add a label." .values=${["bug", "forms"]}></bk-input-tags>`,
};

const topics = ["design", "forms", "tokens", "layout", "charts", "icons", "motion", "themes", "docs", "tests", "colour", "type"];

/**
 * `max` sets the highest number of tags, and `counter` shows the count. The field keeps the tags over the limit: it is
 * not valid until the user removes them.
 */
export const Limit: Story = {
  render: () => html`<bk-stack>
    <bk-input-tags label="Below the limit" max="10" counter hint="Add up to 10 tags." .values=${topics.slice(0, 3)}></bk-input-tags>
    <bk-input-tags label="Near the limit" max="10" counter hint="Add up to 10 tags." .values=${topics.slice(0, 9)}></bk-input-tags>
    <bk-input-tags label="Over the limit" max="10" counter error="Enter at most 10 values." .values=${topics}></bk-input-tags>
    <bk-input-tags label="Without a limit" counter .values=${topics.slice(0, 3)}></bk-input-tags>
  </bk-stack>`,
};

/* The diff of the tags of a record: the app controls the slotted chips. */
const onAdd = (e: CustomEvent<InputTagsAddDetail>) => {
  const field = e.currentTarget as BkInputTags;
  const value = e.detail.value;
  // A removed tag comes back; a new tag is an added chip.
  const removed = [...field.querySelectorAll<BkChip>("bk-chip[removed]")].find((c) => c.textContent?.trim() === value);
  if (removed) {
    removed.removed = false;
    return;
  }
  const chip = document.createElement("bk-chip");
  chip.tone = "success";
  chip.removable = true;
  chip.textContent = value;
  field.append(chip);
};
const onRemove = (e: CustomEvent<InputTagsRemoveDetail>) => {
  // Backspace and the remove button of a chip: the field fires `remove` with `detail.chip`.
  const chip = e.detail.chip!;
  // An added tag goes away; a tag of the record stays as a removed chip.
  if (chip.tone === "success") chip.remove();
  else chip.removed = true;
};
const onRestore = (e: Event) => {
  (e.target as BkChip).removed = false;
};

/**
 * Slotted chips show the diff of the tags of a record. The app handles `add`, `remove` and `restore`: a new tag is an
 * added chip (`tone="success"`), and a removed tag stays as a `removed` chip with a restore button. The value contains
 * only the chips that are not `removed`.
 */
export const Diff: Story = {
  render: () => html`<bk-input-tags label="Tags" placeholder="Add a tag" hint="The field marks new tags and removed tags."
      @add=${onAdd} @remove=${onRemove} @restore=${onRestore}>
    <bk-chip removable>design</bk-chip>
    <bk-chip removable>forms</bk-chip>
    <bk-chip removable removed>legacy</bk-chip>
    <bk-chip removable tone="success">tokens</bk-chip>
  </bk-input-tags>`,
};

/** Hover, keyboard focus, tags, invalid, disabled, read-only and required side by side. */
export const States: Story = {
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="sm">
    <bk-input-tags label="Default" placeholder="Add a tag"></bk-input-tags>
    <bk-input-tags data-state="hover" label="Hover" placeholder="Add a tag"></bk-input-tags>
    <bk-input-tags data-state="focus" label="Focus" placeholder="Add a tag"></bk-input-tags>
    <bk-input-tags label="Tags" clearable .values=${["design", "forms"]}></bk-input-tags>
    <bk-input-tags label="Invalid" placeholder="Add a tag" error="Add at least one tag."></bk-input-tags>
    <bk-input-tags label="Disabled" disabled .values=${["design"]}></bk-input-tags>
    <bk-input-tags label="Read-only" readonly .values=${["design"]}></bk-input-tags>
    <bk-input-tags label="Required" required placeholder="Add a tag"></bk-input-tags>
  </bk-grid>`,
};

/** Form-associated: one entry for each value. Reset restores the first values. */
export const InAForm: Story = {
  name: "In a form",
  render: () => html`<form @submit=${submit}>
    <bk-stack>
      <bk-input-tags label="Tags" name="tags" required placeholder="Add a tag" .values=${["design"]}></bk-input-tags>
      <bk-input-tags label="Reviewers" name="reviewers" placeholder="Paste a list of addresses"
        hint="Commas, semicolons or line breaks separate the addresses."></bk-input-tags>
      <bk-cluster>
        <bk-button type="submit" variant="solid" tone="accent">Submit</bk-button>
        <bk-button type="reset">Reset</bk-button>
      </bk-cluster>
    </bk-stack>
  </form>`,
};

/** The chips name their remove buttons in the language of the page, and the required message is German. */
export const Localized: Story = {
  render: () => html`<div lang="de">
    <bk-input-tags label="Schlagwörter" required clearable placeholder="Schlagwort hinzufügen" .values=${["Entwurf", "Formulare"]}></bk-input-tags>
  </div>`,
};
