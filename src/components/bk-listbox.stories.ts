import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { toast } from "./bk-toast-group.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-listbox.js";
import "./bk-stack.js";
import "./bk-grid.js";
import "./bk-swatch.js";
import type { ListboxOption } from "./bk-listbox.js";

type Args = { label: string; hint: string; error: string; value: string; multiple: boolean; size: string; required: boolean; disabled: boolean; selectAll?: boolean };

const roles = html`
  <option value="viewer" data-icon="visibility" data-description="Can open and read">Viewer</option>
  <option value="commenter" data-icon="mail" data-description="Can also leave feedback">Commenter</option>
  <option value="editor" data-icon="edit" data-description="Can change content">Editor</option>
  <option value="owner" data-icon="lock" data-description="Only one per project" disabled>Owner</option>`;

const meta = {
  title: "Forms/Listbox",
  component: "bk-listbox",
  args: { label: "Role", hint: "", error: "", value: "commenter", multiple: false, size: "md", required: false, disabled: false },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
   
    // Only with `multiple`: the Select All story shows it.
    selectAll: { control: false },
  },
  render: (a) => html`<bk-listbox label=${a.label} hint=${a.hint} error=${a.error} value=${a.value} size=${a.size}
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

/** `<optgroup>` makes labelled groups; options without descriptions stay one line. */
export const Groups: Story = {
  render: () => html`<bk-listbox label="Model" value="medium">
    <optgroup label="Hosted">
      <option value="large" data-description="Most capable">Large</option>
      <option value="medium" data-description="Balanced">Medium</option>
      <option value="small" data-description="Fastest">Small</option>
    </optgroup>
    <optgroup label="Other"><option value="local">Local</option></optgroup>
  </bk-listbox>`,
  parameters: { width: "sm" },
};

/**
 * `data-meta` puts quiet text at the end of a row, `data-badge` a short tag, `data-status` a status
 * dot before the label. The dot only adds colour: the description says the status in words.
 */
export const MetaAndBadges: Story = {
  name: "Meta, badges and status",
  render: () => html`<bk-listbox label="Send to">
    <option value="fix-login" data-status="attention" data-description="Needs you" data-meta="Assistant · web">fix-login</option>
    <option value="docs-sync" data-status="info" data-description="Working" data-meta="Codex · docs">docs-sync</option>
    <option value="release" data-icon="description" data-badge="skill">/release-notes</option>
    <option value="review" data-icon="search" data-badge="project">/review</option>
  </bk-listbox>`,
  parameters: { width: "md" },
};

/** `multiple`: Space toggles, Shift+arrows extend, Ctrl/⌘+A selects all; submitted as one entry per value. */
export const Multiple: Story = {
  render: () => html`<bk-listbox label="Notify me about" multiple name="notify"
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

/** `select-all` with `multiple`: a row on top chooses all enabled options or none; its check shows all, some (a dash) or none. */
export const SelectAll: Story = {
  name: "Select all",
  render: () => html`<bk-listbox label="Notify me about" multiple select-all name="notify" .values=${["comments"]}>
    <option value="comments" data-icon="mail">Comments</option>
    <option value="mentions" data-icon="person">Mentions</option>
    <option value="shares" data-icon="link">Shares</option>
    <option value="billing" data-icon="lock" disabled>Billing (admins only)</option>
  </bk-listbox>`,
  parameters: { width: "sm" },
};

const people = Array.from({ length: 10_000 }, (_, i) => ({ value: `u${i + 1}`, label: `Member ${String(i + 1).padStart(5, "0")}`, description: `member${i + 1}@example.com` }));

/** 10 000 options: above 100 the list renders only the rows in view and scrolls inside `--bk-listbox-max-height`; the keyboard reaches every row. */
export const LongList: Story = {
  name: "Long list",
  render: () => html`<bk-listbox label="Member" value="u5000" .options=${people}></bk-listbox>`,
  parameters: { width: "sm" },
};

/** A fake server: 30 more rows a second after the end comes into view, 120 rows in all. */
const loadMore = (e: CustomEvent<{ count: number }>) => {
  const list = e.target as HTMLElement & { options: { value: string; label: string }[]; loading: boolean };
  if (list.options.length >= 120) {
    e.preventDefault();
    return;
  }
  list.loading = true;
  setTimeout(() => {
    const from = list.options.length;
    list.options = [...list.options, ...Array.from({ length: 30 }, (_, i) => ({ value: `r${from + i + 1}`, label: `Report ${from + i + 1}` }))];
    list.loading = false;
  }, 1000);
};

/** `loadmore` fires when the end of the list comes into view; `loading` shows a skeleton row while the next rows load. */
export const LoadMore: Story = {
  name: "Load more",
  render: () => html`<bk-listbox label="Report" style="--bk-listbox-max-height: 240px" @loadmore=${loadMore}
    .options=${Array.from({ length: 30 }, (_, i) => ({ value: `r${i + 1}`, label: `Report ${i + 1}` }))}></bk-listbox>`,
  parameters: { width: "sm" },
};

/** 36 colours, one for each 10 degrees of hue. */
const hues: ListboxOption[] = Array.from({ length: 36 }, (_, i) => ({ value: `oklch(0.65 0.15 ${i * 10})`, label: `Hue ${i * 10}°` }));
/** The app draws the label part of a row: here a swatch of the colour before the label text. */
const swatchRow = (o: ListboxOption, label: unknown) => html`<bk-cluster><bk-swatch size="xs" shape="circle" color=${o.value}></bk-swatch><span>${label}</span></bk-cluster>`;

/**
 * `renderOption` draws the label part of each row, for example each font of a font picker in its own face, or a swatch
 * before the name of a colour. The row keeps its role, selection mark and keys; typing still matches the label text
 * (type "Hue 2"). Above 100 options the rows keep a fixed height: the content must fit in it.
 */
export const CustomRows: Story = {
  name: "Custom rows",
  render: () => html`<bk-listbox label="Colour" value="oklch(0.65 0.15 30)" style="--bk-listbox-max-height: 240px" .options=${hues} .renderOption=${swatchRow}></bk-listbox>`,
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
      <bk-listbox label="Select all (some)" multiple select-all .values=${["b"]}>${one("Option")}</bk-listbox>
      <bk-listbox label="Loading" loading>${one("Option")}</bk-listbox>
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
        <option value="free" data-description="1 project">Free</option>
        <option value="pro" data-description="Unlimited projects">Pro</option>
        <option value="team" data-description="Shared workspaces">Team</option>
      </bk-listbox>
      <bk-cluster>
        <bk-button type="submit" variant="solid" tone="accent">Submit</bk-button>
        <bk-button type="reset">Reset</bk-button>
      </bk-cluster>
    </bk-stack>
  </form>`,
};
