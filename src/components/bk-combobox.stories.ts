import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { toast } from "./bk-toast-group.js";
import type { BkCombobox, ComboboxAddDetail, ComboboxOption } from "./bk-combobox.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-combobox.js";
import "./bk-kbd.js";
import "./bk-grid.js";
import "./bk-stack.js";
import "./bk-swatch.js";

type Args = {
  label: string; hint: string; error: string; placeholder?: string; value: string; size: string; layout?: string;
  multiple: boolean; clearable: boolean; required: boolean; disabled: boolean; readonly: boolean;
  /** Manifest rows without a control (no visible effect in the Playground). */
  allowCustom?: boolean; loading?: boolean; max?: number; debounce?: number; emptyText?: string; query?: string; separators?: string;
};

const cities = html`
  <option value="ber">Berlin</option>
  <option value="cph">Copenhagen</option>
  <option value="lis">Lisbon</option>
  <option value="mad">Madrid</option>
  <option value="mal">Malmö</option>
  <option value="mun">München</option>
  <option value="par">Paris</option>
  <option value="vie">Vienna</option>
  <option value="zrh">Zürich</option>
`;

const meta = {
  title: "Forms/Combobox",
  component: "bk-combobox",
  parameters: { width: "sm" },
  args: {
    label: "City", hint: "Type to filter the list.", error: "", placeholder: "Search a city…", value: "", size: "md",
    multiple: false, clearable: false, required: false, disabled: false, readonly: false,
  },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    layout: { control: false }, allowCustom: { control: false }, loading: { control: false }, max: { control: false }, debounce: { control: false },
    emptyText: { control: false }, query: { control: false }, separators: { control: false },
  },
  render: (a) => html`<bk-combobox label=${a.label} hint=${a.hint} error=${a.error} value=${a.value} size=${a.size}
      placeholder=${ifDefined(a.placeholder)} ?multiple=${a.multiple} ?clearable=${a.clearable}
      ?required=${a.required} ?disabled=${a.disabled} ?readonly=${a.readonly}>${cities}</bk-combobox>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

const countries = ["Austria", "Belgium", "Croatia", "Czechia", "Denmark", "Estonia", "Finland", "France", "Germany", "Greece",
  "Hungary", "Iceland", "Ireland", "Italy", "Latvia", "Lithuania", "Luxembourg", "Netherlands", "Norway", "Poland",
  "Portugal", "Romania", "Slovakia", "Slovenia", "Spain", "Sweden", "Switzerland"];

/** A fake server: answers after 600 ms, and stops when the combobox aborts an outdated call. */
const searchCountries = (query: string, signal: AbortSignal) => new Promise<ComboboxOption[]>((resolve, reject) => {
  const timer = setTimeout(() => {
    const q = query.toLowerCase();
    resolve(countries.filter((c) => c.toLowerCase().includes(q)).slice(0, 8).map((c) => ({ value: c.slice(0, 3).toUpperCase(), label: c })));
  }, 600);
  signal.addEventListener("abort", () => {
    clearTimeout(timer);
    reject(signal.reason);
  });
});

const submit = (e: SubmitEvent) => {
  e.preventDefault();
  const data = new FormData(e.target as HTMLFormElement);
  toast(`Submitted: ${JSON.stringify([...data.entries()])}`, { tone: "success" });
};

/** A text field with a list of suggestions, with a control for each property. */
export const Playground: Story = {};

/** `size` sets the height of the field. */
export const Sizes: Story = {
  render: () => html`<bk-stack>
    <bk-combobox size="sm" label="Small" value="ber">${cities}</bk-combobox>
    <bk-combobox label="Medium" value="ber">${cities}</bk-combobox>
    <bk-combobox size="lg" label="Large" value="ber">${cities}</bk-combobox>
    <bk-combobox size="sm" label="Small tags" multiple .values=${["ber", "lis"]}>${cities}</bk-combobox>
    <bk-combobox label="Medium tags" multiple .values=${["ber", "lis"]}>${cities}</bk-combobox>
    <bk-combobox size="lg" label="Large tags" multiple .values=${["ber", "lis"]}>${cities}</bk-combobox>
  </bk-stack>`,
};

/** Matching ignores case and diacritics ("malmo" finds Malmö) and needs every typed word; the combobox marks the matched text. Icons and descriptions come from `data-icon` and `data-description`. */
export const Search: Story = {
  render: () => html`<bk-combobox label="Person" placeholder="Name or role…" icon="search" clearable>
    <option value="ada" data-icon="person" data-description="Engineering">Ada Lindholm</option>
    <option value="ana" data-icon="person" data-description="Design">Ana Müller</option>
    <option value="bjo" data-icon="person" data-description="Support">Björn Åkesson</option>
    <option value="cle" data-icon="person" data-description="Sales">Clémence Dubois</option>
    <option value="gra" data-icon="person" data-description="Engineering">Grace Holt</option>
    <option value="zoe" data-icon="person" data-description="Marketing" disabled>Zoë Martín</option>
  </bk-combobox>`,
};

/** `type="search"` gives the combobox the look of a search field: a magnifier at the start, no chevron, and a clear button while it has text. The role stays `combobox`. A `bk-kbd` in the `end` slot shows a shortcut. */
export const SearchField: Story = {
  name: "Search field",
  render: () => html`<bk-combobox type="search" aria-label="Search" placeholder="Search people…">
    <bk-kbd slot="end" size="sm" keys="Mod+K"></bk-kbd>
    <option value="ada" data-icon="person" data-description="Engineering">Ada Lindholm</option>
    <option value="ana" data-icon="person" data-description="Design">Ana Müller</option>
    <option value="gra" data-icon="person" data-description="Engineering">Grace Holt</option>
  </bk-combobox>`,
};

/** `optgroup` groups the options under a heading. */
export const Groups: Story = {
  render: () => html`<bk-combobox label="Time zone" value="Europe/Berlin">
    <optgroup label="Europe">
      <option>Europe/Berlin</option><option>Europe/Lisbon</option><option>Europe/London</option><option>Europe/Zurich</option>
    </optgroup>
    <optgroup label="America">
      <option>America/New_York</option><option>America/Chicago</option><option>America/Los_Angeles</option>
    </optgroup>
  </bk-combobox>`,
};

/** `search` loads the options: it runs debounced while you type and when the list opens, with a loading row; the combobox aborts outdated calls. Type "xyz" for the empty row. */
export const Async: Story = {
  render: () => html`<bk-combobox label="Country" placeholder="Search a country…" icon="search" .search=${searchCountries}></bk-combobox>`,
};

/** `allow-custom`: text that matches no option becomes the value (Enter or blur). */
export const CustomValues: Story = {
  name: "Custom values",
  render: () => html`<bk-combobox label="Department" allow-custom value="Research" placeholder="Pick or type…"
      hint="Pick a department or type a new one.">
    <option>Design</option><option>Engineering</option><option>Marketing</option><option>Sales</option>
  </bk-combobox>`,
};

/** `multiple`: chosen values are tags; the list stays open and marks them. Backspace in the empty field removes the last tag. `max` limits the count. */
export const Multiple: Story = {
  render: () => html`<bk-combobox label="Cities" multiple max="4" clearable hint="Up to four cities." placeholder="Add a city…">
    <option value="ber" selected>Berlin</option>
    <option value="cph">Copenhagen</option>
    <option value="lis" selected>Lisbon</option>
    <option value="mad">Madrid</option>
    <option value="mal">Malmö</option>
    <option value="par">Paris</option>
    <option value="zrh">Zürich</option>
  </bk-combobox>`,
};

/** `multiple` + `allow-custom` is a tag input: Enter or a comma adds the typed text; the options are suggestions. */
export const Tags: Story = {
  name: "Tags (free keywords)",
  render: () => html`<bk-combobox label="Keywords" multiple allow-custom placeholder="Add a keyword…" hint="Press Enter or comma to add."
      .values=${["design", "tokens"]}>
    <option>accessibility</option><option>components</option><option>design</option><option>forms</option><option>tokens</option>
  </bk-combobox>`,
};

/** Refuses free text that is not an e-mail address: cancels `add` and shows `error`. */
const checkAddress = (e: CustomEvent<ComboboxAddDetail>) => {
  const field = e.currentTarget as BkCombobox;
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.detail.value);
  if (!valid) e.preventDefault();
  field.error = valid ? "" : `“${e.detail.value}” is not an e-mail address. Correct it or remove it.`;
};

/**
 * People: an option with `data-avatar` shows the picture of a person (empty: the initials of its label), `data-description` the address.
 * With `multiple` and `allow-custom` a pasted list of addresses gives one tag for each. `separators=", ;"` ends an
 * address at a typed comma, space or semicolon. Tab takes the highlighted person. The page cancels `add` for text that is
 * not an address: the text stays in the field, and `error` tells why. Type "kim" and press Enter.
 */
export const People: Story = {
  name: "People (addresses)",
  render: () => html`<bk-combobox label="Share with" multiple allow-custom separators=", ;" placeholder="Name or address…"
      hint="Paste several addresses at once." .values=${["mina@example.com"]} @add=${checkAddress}>
    <option value="mina@example.com" data-avatar="" data-description="mina@example.com">Mina Okafor</option>
    <option value="jonas@example.com" data-avatar="" data-description="jonas@example.com">Jonas Lindqvist</option>
    <option value="priya@example.com" data-avatar="" data-description="priya@example.com">Priya Raman</option>
    <option value="alex@example.com" data-avatar="" data-description="alex@example.com">Alex Rivera</option>
  </bk-combobox>`,
};

/**
 * `autoselect`: while you type, the first person that matches is highlighted, so Enter and Tab take them, as an
 * address field that completes names does. Type "pr" and press Enter. A text that matches nobody ("kim@example.com")
 * is added as it is.
 */
export const PeopleAutoselect: Story = {
  name: "People (autoselect)",
  render: () => html`<bk-combobox label="Share with" multiple allow-custom autoselect separators=", ;" placeholder="Name or address…"
      @add=${checkAddress}>
    <option value="mina@example.com" data-avatar="" data-description="mina@example.com">Mina Okafor</option>
    <option value="jonas@example.com" data-avatar="" data-description="jonas@example.com">Jonas Lindqvist</option>
    <option value="priya@example.com" data-avatar="" data-description="priya@example.com">Priya Raman</option>
    <option value="alex@example.com" data-avatar="" data-description="alex@example.com">Alex Rivera</option>
  </bk-combobox>`,
};

/** 10 000 options: typing filters them in the locale of the page, and the list renders only the rows in view. */
export const LongList: Story = {
  name: "Long list",
  render: () => html`<bk-combobox label="Member" placeholder="Search 10 000 members…"
    .options=${Array.from({ length: 10_000 }, (_, i) => ({ value: `u${i + 1}`, label: `Member ${String(i + 1).padStart(5, "0")}`, description: `member${i + 1}@example.com` }))}></bk-combobox>`,
};

/**
 * `renderOption` draws the label part of each row: here a swatch before the name of the colour. `label` is the label
 * with the matched text marked, so the marks stay. The filter matches the label text, and the field shows it.
 */
export const CustomRows: Story = {
  name: "Custom rows",
  render: () => html`<bk-combobox label="Colour" placeholder="Search 360 colours…"
    .options=${Array.from({ length: 360 }, (_, h) => ({ value: `oklch(0.65 0.15 ${h})`, label: `Hue ${h}°` }))}
    .renderOption=${(o: ComboboxOption, label: unknown) => html`<bk-cluster><bk-swatch size="xs" shape="circle" color=${o.value}></bk-swatch><span>${label}</span></bk-cluster>`}></bk-combobox>`,
};

const tiles: [value: string, label: string][] = [["star", "Star"], ["favorite", "Heart"], ["language", "Web"], ["folder", "Folder"], ["code", "Program"],
  ["terminal", "Terminal"], ["keyboard", "Keyboard"], ["desktop-windows", "Desktop"], ["calendar", "Calendar"], ["notifications", "Bell"],
  ["schedule", "Clock"], ["music-note", "Music"], ["volume-up", "Sound"], ["mic", "Microphone"], ["mic-off", "Microphone off"], ["videocam", "Video"],
  ["photo-camera", "Camera"], ["lock", "Lock"], ["lightbulb", "Lamp"], ["home", "House"], ["settings", "Settings"], ["cloud", "Cloud"]];

/**
 * `layout="grid"` shows the options as tiles with the icon above the label: a field to choose an icon. Typing filters
 * the tiles, the arrow keys move in both directions, and the box shows the icon of the choice. The app gives the list.
 */
export const Grid: Story = {
  name: "Grid (choose an icon)",
  render: () => html`<bk-combobox label="Icon" layout="grid" value="mic" placeholder="Search an icon…">
    ${tiles.map(([value, label]) => html`<option value=${value} data-icon=${value}>${label}</option>`)}
  </bk-combobox>`,
};

/** Hover, keyboard focus (focus-within ring on the box), value, tags, invalid, disabled, read-only and required side by side. */
export const States: Story = {
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="sm">
    <bk-combobox label="Default" placeholder="Search…">${cities}</bk-combobox>
    <bk-combobox data-state="hover" label="Hover" placeholder="Search…">${cities}</bk-combobox>
    <bk-combobox data-state="focus" label="Focus" placeholder="Search…">${cities}</bk-combobox>
    <bk-combobox label="Value" value="zrh" clearable>${cities}</bk-combobox>
    <bk-combobox label="Tags" multiple .values=${["ber", "par"]}>${cities}</bk-combobox>
    <bk-combobox label="Invalid" placeholder="Search…" error="Choose a city from the list.">${cities}</bk-combobox>
    <bk-combobox label="Disabled" value="ber" disabled>${cities}</bk-combobox>
    <bk-combobox label="Read-only" value="ber" readonly>${cities}</bk-combobox>
    <bk-combobox label="Required" required placeholder="Search…">${cities}</bk-combobox>
  </bk-grid>`,
};

/** Form-associated: one entry for a single value, one entry per value with `multiple`; reset restores the initial values. */
export const InAForm: Story = {
  name: "In a form",
  render: () => html`<form @submit=${submit}>
    <bk-stack>
      <bk-combobox label="City" name="city" required placeholder="Search a city…">${cities}</bk-combobox>
      <bk-combobox label="Also visiting" name="visits" multiple .values=${["par"]}>${cities}</bk-combobox>
      <bk-combobox label="Tags" name="tags" multiple allow-custom placeholder="Add a tag…"></bk-combobox>
      <bk-cluster>
        <bk-button type="submit" variant="solid" tone="accent">Submit</bk-button>
        <bk-button type="reset">Reset</bk-button>
      </bk-cluster>
    </bk-stack>
  </form>`,
};
