import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { toast } from "./bk-toast-group.js";
import "./bk-button.js";
import "./bk-chip.js";
import "./bk-chip-group.js";
import "./bk-cluster.js";
import "./bk-fieldset.js";
import "./bk-grid.js";
import "./bk-stack.js";

type Args = { selection?: string; disabled: boolean; label?: string; required?: boolean };

const filters = ["Open", "In review", "Done", "Archived"];

const meta = {
  title: "Display/Chip Group",
  component: "bk-chip-group",
  args: { selection: "multiple", disabled: false },
  argTypes: {
    selection: { control: "inline-radio", options: ["single", "multiple"] },
    // The accessible name and a required choice show nothing on screen.
    label: { control: false }, required: { control: false },
  },
  render: (a) => html`<bk-chip-group label="Status" selection=${ifDefined(a.selection || undefined)} ?disabled=${a.disabled}>
    ${filters.map((f) => html`<bk-chip value=${f.toLowerCase()}>${f}</bk-chip>`)}
  </bk-chip-group>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Filter chips with a control for each property. */
export const Playground: Story = {};

/** Removable tags: one Tab stop, ←/→ move, Backspace or Delete fires the chip's `remove`; the next chip takes the focus. */
export const Removable: Story = {
  render: () => html`<bk-chip-group label="Keywords" @remove=${(e: Event) => (e.target as HTMLElement).remove()}>
    ${["accessibility", "components", "design", "forms", "tokens"].map((t) => html`<bk-chip removable>${t}</bk-chip>`)}
  </bk-chip-group>`,
};

/** `selection="multiple"`: filter chips are toggle buttons (`aria-pressed`); Space, Enter or a click chooses. */
export const Filters: Story = {
  render: () => html`<bk-chip-group label="Status" selection="multiple" .values=${["open", "in review"]}>
    ${filters.map((f) => html`<bk-chip value=${f.toLowerCase()}>${f}</bk-chip>`)}
  </bk-chip-group>`,
};

/** `selection="single"`: one of the chips, a listbox of options (`aria-selected`). */
export const SingleChoice: Story = {
  name: "Single choice",
  render: () => html`<bk-chip-group label="Period" selection="single" value="week">
    <bk-chip value="day">Today</bk-chip><bk-chip value="week">This week</bk-chip><bk-chip value="month">This month</bk-chip>
  </bk-chip-group>`,
};

/** Hover, pressed and keyboard focus on a filter chip, a chosen chip, a removable tag with focus, and a disabled group. */
export const States: Story = {
  render: () => html`<bk-grid min="200px" class="demo-grid-start">
    <bk-chip-group label="Rest" selection="multiple"><bk-chip>Rest</bk-chip></bk-chip-group>
    <bk-chip-group label="Hover" selection="multiple"><bk-chip data-state="hover">Hover</bk-chip></bk-chip-group>
    <bk-chip-group label="Pressed" selection="multiple"><bk-chip data-state="active">Pressed</bk-chip></bk-chip-group>
    <bk-chip-group label="Focus" selection="multiple"><bk-chip data-state="focus">Keyboard focus</bk-chip></bk-chip-group>
    <bk-chip-group label="Chosen" selection="multiple" .values=${["Chosen"]}><bk-chip>Chosen</bk-chip></bk-chip-group>
    <bk-chip-group label="Chosen, focus" selection="single" value="Chosen"><bk-chip data-state="focus">Chosen</bk-chip></bk-chip-group>
    <bk-chip-group label="Tag"><bk-chip removable data-state="focus">Tag, focus</bk-chip></bk-chip-group>
    <bk-chip-group label="Disabled" selection="multiple" disabled .values=${["On"]}><bk-chip>On</bk-chip><bk-chip>Off</bk-chip></bk-chip-group>
  </bk-grid>`,
};

const submit = (e: SubmitEvent) => {
  e.preventDefault();
  const data = new FormData(e.target as HTMLFormElement);
  toast(`Submitted: ${JSON.stringify([...data.entries()])}`, { tone: "success" });
};

/** With `selection` the group is a form field: `name`, one entry per chosen chip, `required`, reset; the fieldset gives it a visible legend. */
export const InAForm: Story = {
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
