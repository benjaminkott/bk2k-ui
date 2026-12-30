import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import type { BkSelect, HighlightDetail } from "./bk-select.js";
import "./bk-grid.js";
import "./bk-select.js";
import "./bk-cluster.js";
import "./bk-stack.js";
import "./bk-text.js";

type Args = { collapse?: string; label: string; hint: string; error: string; placeholder?: string; value: string; size: string; required: boolean; disabled: boolean;
  /** Manifest rows without a control (no visible effect in the Playground). */
  multiple?: boolean; selectAll?: boolean; loading?: boolean; sheet?: string;
};

const meta = {
  title: "Forms/Select",
  component: "bk-select",
  args: { label: "Role", hint: "Commenters can also leave feedback.", error: "", value: "viewer", size: "md", required: false, disabled: false },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    // The Multiple story shows it: with one value the box looks the same.
    multiple: { control: false },
    // Only in the open list on a narrow screen: the Sheet story shows it.
    sheet: { control: false },
    // Needs a size container; the Collapse story shows it.
    collapse: { control: false },
    // Only with `multiple`, and in the open list: the Select All and Long List stories show them.
    selectAll: { control: false }, loading: { control: false },
  },
  render: (a) => html`<bk-select class="demo-w-sm" label=${a.label} hint=${a.hint} error=${a.error} value=${a.value} size=${a.size}
      placeholder=${ifDefined(a.placeholder)} ?required=${a.required} ?disabled=${a.disabled}>
    <option value="viewer">Viewer</option>
    <option value="commenter">Commenter</option>
    <option value="owner" disabled>Owner</option>
  </bk-select>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A select with a styled popup, with a control for each property. */
export const Playground: Story = {};
/** `placeholder` shows a text while nothing is chosen. */
export const Placeholder: Story = { args: { value: "", placeholder: "Choose a role…", required: true } };

/** `options` takes an array when the options come from data. */
export const FromData: Story = {
  name: "Options from data",
  render: () => html`<bk-select class="demo-w-sm" label="Language" value="de"
    .options=${[{ value: "en", label: "English" }, { value: "de", label: "Deutsch" }, { value: "fr", label: "Français" }]}></bk-select>`,
};

/** `optgroup` groups the options under a heading. */
export const Groups: Story = {
  render: () => html`<bk-select class="demo-w-sm" label="Model" icon="settings">
    <optgroup label="Hosted">
      <option>Large</option><option selected>Medium</option><option>Small</option>
    </optgroup>
    <optgroup label="Other"><option>Local</option></optgroup>
  </bk-select>`,
};

/** `data-icon` and `data-description` on an `<option>`: an icon and a second line in the list (the box shows the label). */
export const RichOptions: Story = {
  name: "Icons and descriptions",
  render: () => html`<bk-select class="demo-w-sm" label="Role" value="commenter">
    <option value="viewer" data-icon="visibility" data-description="Can open and read">Viewer</option>
    <option value="commenter" data-icon="mail" data-description="Can also leave feedback">Commenter</option>
    <option value="editor" data-icon="edit" data-description="Can change content">Editor</option>
    <option value="owner" data-icon="lock" data-description="Only one per project" disabled>Owner</option>
  </bk-select>`,
};

/**
 * `highlight` tells which option the pointer or the arrow keys are on, before the user chooses. The app shows
 * `detail.value ?? select.value`: the text size follows the list, and Escape brings the chosen size back.
 */
export const LivePreview: Story = {
  name: "Live preview",
  render: () => {
    const show = (e: Event) => {
      const select = e.currentTarget as BkSelect;
      const value = e.type === "highlight" ? (e as CustomEvent<HighlightDetail>).detail.value : undefined;
      select.parentElement!.querySelector("bk-text")!.setAttribute("variant", value ?? select.value);
    };
    return html`<bk-stack>
      <bk-text variant="h2" level="2">A morning at the harbour</bk-text>
      <bk-select class="demo-w-sm" label="Text size" value="h2" @highlight=${show} @change=${show}>
        <option value="h1">Extra large</option><option value="h2">Large</option><option value="h3">Medium</option><option value="body">Normal</option>
      </bk-select>
    </bk-stack>`;
  },
};

/** `multiple`: the list stays open while you toggle options; the box lists the chosen labels. The form gets one entry per value. */
export const Multiple: Story = {
  render: () => html`<bk-select class="demo-w-sm" label="Notify" placeholder="Nobody" multiple>
    <option value="owner" selected>Owner</option>
    <option value="editors" selected>Editors</option>
    <option value="commenters">Commenters</option>
    <option value="viewers">Viewers</option>
  </bk-select>`,
};

/** `select-all` with `multiple`: a row on top of the list chooses all enabled options or none; its check shows all, some (a dash) or none. */
export const SelectAll: Story = {
  name: "Select all",
  render: () => html`<bk-select class="demo-w-sm" label="Notify" placeholder="Nobody" multiple select-all>
    <option value="owner" selected>Owner</option>
    <option value="editors">Editors</option>
    <option value="commenters">Commenters</option>
    <option value="viewers" disabled>Viewers</option>
  </bk-select>`,
};

/** 10 000 options: the list renders only the rows in view; the keyboard reaches every option (End, PageDown, typing). */
export const LongList: Story = {
  name: "Long list",
  render: () => html`<bk-select class="demo-w-sm" label="Member" value="u5000"
    .options=${Array.from({ length: 10_000 }, (_, i) => ({ value: `u${i + 1}`, label: `Member ${String(i + 1).padStart(5, "0")}` }))}></bk-select>`,
};

/** `clearable`: a clear button shows while a value is chosen. It is not in the tab order. With `multiple` it empties all values. */
export const Clearable: Story = {
  render: () => html`<bk-stack class="demo-w-sm">
    <bk-select label="Role" placeholder="Choose a role…" value="viewer" clearable>
      <option value="viewer">Viewer</option><option value="commenter">Commenter</option><option value="editor">Editor</option>
    </bk-select>
    <bk-select label="Notify" placeholder="Nobody" multiple clearable>
      <option value="owner" selected>Owner</option><option value="editors" selected>Editors</option><option value="viewers">Viewers</option>
    </bk-select>
  </bk-stack>`,
};

/** `prefix` and `suffix`: short fixed text next to the value. It is not part of the value. */
export const PrefixSuffix: Story = {
  name: "Prefix and suffix",
  render: () => html`<bk-stack class="demo-w-sm">
    <bk-select label="Price" prefix="€" value="10">
      <option value="5">5.00</option><option value="10">10.00</option><option value="20">20.00</option>
    </bk-select>
    <bk-select label="Retention" suffix="days" value="30">
      <option value="7">7</option><option value="30">30</option><option value="90">90</option>
    </bk-select>
    <bk-select label="Site" prefix="https://" suffix=".example.com" value="share">
      <option value="share">share</option><option value="view">view</option>
    </bk-select>
  </bk-stack>`,
};

const opts = html`<option value="v">Viewer</option><option value="e">Editor</option>`;

/** Hover, keyboard focus (focus-within ring on the box), invalid, disabled and required side by side. */
/** Below `--bk-sheet-below` (default 40rem) the list opens as a bottom sheet over a scrim; `sheet="always"` shows it on every width. */
export const Sheet: Story = {
  render: () => html`<bk-select class="demo-w-sm" label="Role" value="editor" sheet="always">
    <option value="admin">Admin</option><option value="editor">Editor</option><option value="viewer">Viewer</option></bk-select>`,
};

/** `collapse`: in a narrow size container the box folds to its icon and chevron (drag the corner of the dashed box). The chosen option stays the accessible value and the tooltip. */
export const Collapse: Story = {
  render: () => html`<bk-stack align="start"><div class="demo-container demo-container-resize">
    <bk-cluster>
      <bk-select aria-label="Sort by" value="activity" size="sm" icon="sort" collapse>
        <option value="activity">Last activity</option><option value="name">Name</option><option value="size">Size</option>
      </bk-select>
      <bk-select aria-label="View" value="grid" size="sm" icon="dashboard" collapse="sm">
        <option value="grid">Grid</option><option value="list">List</option>
      </bk-select>
    </bk-cluster>
  </div>
  <div class="demo-container demo-fw-md">
    <bk-select aria-label="Sort by" value="activity" size="sm" icon="sort" collapse>
      <option value="activity">Last activity</option><option value="name">Name</option>
    </bk-select>
  </div></bk-stack>`,
};

/** `fit`: the box is as wide as its longest option, so no option is cut, also in a row of controls or a table cell. */
export const Fit: Story = {
  render: () => html`<bk-cluster>
    <bk-select aria-label="Show" value="all" size="sm" fit>
      <option value="all">All</option><option value="values">Only values after the cut</option>
    </bk-select>
    <bk-select aria-label="Period" value="year" size="sm" fit>
      <option value="year">Year</option><option value="quarter">Quarter</option><option value="month">Month</option>
    </bk-select>
  </bk-cluster>`,
};

/** The `hint` slot takes rich content, for example inline code. It replaces the `hint` text, and the select takes it as its description. */
export const RichHint: Story = {
  name: "Rich hint",
  render: () => html`<bk-select class="demo-w-sm" label="Storage" value="boxes">
    <option value="boxes">Storage boxes</option><option value="shelves">Shelves</option>
    <span slot="hint">The slug of the first one is <code>storage-boxes</code>.</span>
  </bk-select>`,
};

/** `label-position="start"` puts the label before the box on one row, centred on the box. Hint and error stay below the box. */
export const LabelPosition: Story = {
  name: "Label position",
  parameters: { width: "md" },
  render: () => html`<bk-stack>
    <bk-select label-position="start" label="Role" value="viewer" hint="Commenters can also leave feedback.">
      <option value="viewer">Viewer</option><option value="commenter">Commenter</option>
    </bk-select>
    <bk-select label-position="start" label="Language" value="en">
      <option value="en">English</option><option value="de">Deutsch</option>
    </bk-select>
    <bk-select label-position="start" size="sm" label="Theme" value="auto">
      <option value="auto">Automatic</option><option value="light">Light</option>
    </bk-select>
  </bk-stack>`,
};

/** Every cell shows the state a real pointer or Tab gives. */
export const States: Story = {
  name: "States",
  render: () => html`<bk-grid min="sm">
    <bk-select label="Default">${opts}</bk-select>
    <bk-select data-state="hover" label="Hover">${opts}</bk-select>
    <bk-select data-state="focus" label="Focus">${opts}</bk-select>
    <bk-select label="Invalid" error="Something is wrong.">${opts}</bk-select>
    <bk-select label="Disabled" disabled>${opts}</bk-select>
    <bk-select label="Required" required>${opts}</bk-select>
  </bk-grid>`,
};
