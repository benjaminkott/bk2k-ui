import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { toast } from "./bk-toaster.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-listbox.js";
import "./bk-stack.js";
import "./bk-grid.js";

type Args = { label: string; hint: string; error: string; value: string; multiple: boolean; size: string; density: string; required: boolean; disabled: boolean };

const roles = html`
  <option value="viewer" data-icon="visibility" data-hint="Can open and read">Viewer</option>
  <option value="commenter" data-icon="mail" data-hint="Can also leave feedback">Commenter</option>
  <option value="editor" data-icon="edit" data-hint="Can change content">Editor</option>
  <option value="owner" data-icon="lock" data-hint="Only one per project" disabled>Owner</option>`;

const meta = {
  title: "Forms/Listbox",
  component: "bk-listbox",
  args: { label: "Role", hint: "", error: "", value: "commenter", multiple: false, size: "md", density: "default", required: false, disabled: false },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    density: { control: "inline-radio", options: ["compact", "default", "comfortable"] },
  },
  render: (a) => html`<bk-listbox label=${a.label} hint=${a.hint} error=${a.error} value=${a.value} size=${a.size} density=${a.density}
    ?multiple=${a.multiple} ?required=${a.required} ?disabled=${a.disabled}>${roles}</bk-listbox>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

const submit = (e: SubmitEvent) => {
  e.preventDefault();
  const data = new FormData(e.target as HTMLFormElement);
  toast(`Submitted: ${JSON.stringify([...data.entries()])}`, { tone: "success" });
};

/** An inline list of options with a control for each property. */
export const Playground: Story = { parameters: { width: "sm" } };

/** `size` sets the height of the rows. */
export const Sizes: Story = {
  render: () => html`<bk-cluster align="start">
    ${["sm", "md", "lg"].map((size) => html`<div class="demo-fw-xs">
      <bk-listbox label=${`Size ${size}`} size=${size} value="b">
        <option value="a">Alpha</option><option value="b">Bravo</option><option value="c">Charlie</option>
      </bk-listbox>
    </div>`)}
  </bk-cluster>`,
};

/** `density` sets the space around the rows. */
export const Density: Story = {
  render: () => html`<bk-cluster align="start">
    ${["compact", "default", "comfortable"].map((d) => html`<div class="demo-fw-xs">
      <bk-listbox label=${d} density=${d} value="b">
        <option value="a">Alpha</option><option value="b">Bravo</option><option value="c">Charlie</option>
      </bk-listbox>
    </div>`)}
  </bk-cluster>`,
};

/** `<optgroup>` makes labelled groups; options without hints stay one line. */
export const Groups: Story = {
  render: () => html`<bk-listbox label="Model" value="medium">
    <optgroup label="Hosted">
      <option value="large" data-hint="Most capable">Large</option>
      <option value="medium" data-hint="Balanced">Medium</option>
      <option value="small" data-hint="Fastest">Small</option>
    </optgroup>
    <optgroup label="Other"><option value="local">Local</option></optgroup>
  </bk-listbox>`,
  parameters: { width: "sm" },
};

/**
 * `data-meta` puts quiet text at the end of a row, `data-badge` a short tag, `data-status` a status
 * dot before the label. The dot only adds colour: the hint says the status in words.
 */
export const MetaAndBadges: Story = {
  name: "Meta, badges and status",
  render: () => html`<bk-listbox label="Send to">
    <option value="fix-login" data-status="attention" data-hint="Needs you" data-meta="Assistant · web">fix-login</option>
    <option value="docs-sync" data-status="info" data-hint="Working" data-meta="Codex · docs">docs-sync</option>
    <option value="release" data-icon="description" data-badge="skill">/release-notes</option>
    <option value="review" data-icon="search" data-badge="project">/review</option>
  </bk-listbox>`,
  parameters: { width: "md" },
};

/** `multiple`: Space toggles, Shift+arrows extend, Ctrl/⌘+A selects all; submitted as one entry per value. */
export const Multiple: Story = {
  render: () => html`<bk-listbox label="Notify me about" multiple name="notify" density="compact"
    .values=${["comments", "mentions"]}>
    <option value="comments" data-icon="mail">Comments</option>
    <option value="mentions" data-icon="person">Mentions</option>
    <option value="shares" data-icon="link">Shares</option>
    <option value="uploads" data-icon="upload">Uploads</option>
    <option value="billing" data-icon="lock" disabled>Billing (admins only)</option>
  </bk-listbox>`,
  parameters: { width: "sm" },
};

/** A scrolling list: `--bk-listbox-max-height`. */
export const Scrolling: Story = {
  render: () => html`<bk-listbox label="Time zone" value="Europe/Berlin" style="--bk-listbox-max-height:220px"
    .options=${Intl.supportedValuesOf("timeZone").slice(200, 260).map((z) => ({ value: z, label: z.replace(/_/g, " ") }))}></bk-listbox>`,
  parameters: { width: "sm" },
};

/**
 * Hover and pressed (per option), keyboard focus (ring on the highlighted option), selected,
 * disabled options, invalid and a disabled list.
 */
export const States: Story = {
  render: () => {
    const one = (label: string) => html`<option value="a">${label}</option><option value="b">Selected</option>`;
    return html`<bk-grid min="200px" class="demo-grid-start">
      <bk-listbox label="Rest" value="b">${one("Rest")}</bk-listbox>
      <bk-listbox data-state="hover" data-state-part="[role=option]" label="Hover" value="b">${one("Hovered")}</bk-listbox>
      <bk-listbox data-state="active" data-state-part="[role=option]" label="Pressed" value="b">${one("Pressed")}</bk-listbox>
      <bk-listbox data-state="focus" label="Keyboard focus" value="b">${one("Option")}</bk-listbox>
      <bk-listbox label="Disabled option" value="b"><option disabled>Disabled</option><option value="b">Selected</option></bk-listbox>
      <bk-listbox label="Invalid" error="Pick one of these.">${one("Option")}</bk-listbox>
      <bk-listbox label="Disabled" disabled value="b">${one("Option")}</bk-listbox>
    </bk-grid>`;
  },
};

/** In a form: required, submits the chosen value. */
export const InAForm: Story = {
  name: "In a form (required)",
  parameters: { width: "sm" },
  render: () => html`<form @submit=${submit}>
    <bk-stack>
      <bk-listbox label="Plan" name="plan" required hint="Pick one to continue.">
        <option value="free" data-hint="1 project">Free</option>
        <option value="pro" data-hint="Unlimited projects">Pro</option>
        <option value="team" data-hint="Shared workspaces">Team</option>
      </bk-listbox>
      <bk-cluster>
        <bk-button type="submit" variant="solid" tone="accent">Submit</bk-button>
        <bk-button type="reset">Reset</bk-button>
      </bk-cluster>
    </bk-stack>
  </form>`,
};
