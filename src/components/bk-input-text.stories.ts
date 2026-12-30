import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-button-copy.js";
import "./bk-icon.js";
import "./bk-button.js";
import "./bk-input-text.js";
import type { BkInputText, InputTextDictateDetail } from "./bk-input-text.js";
import { SPOKEN, spokenLevels, startDictation, stopDictation } from "../stories/dictation.js";
import "./bk-select.js";
import "./bk-cluster.js";
import "./bk-stack.js";
import "./bk-grid.js";

type Args = { label: string; hint: string; error: string; placeholder: string; value: string; type: string; size: string; icon?: string; required: boolean; disabled: boolean; readonly: boolean; multiline: boolean; mono: boolean; clearable?: boolean; autogrow?: boolean; maxRows?: number; rows?: number; mask?: string; enterKeyHint?: string; shortcut?: string; dictation?: string; dictateLabel?: string; dictateStopLabel?: string };

const meta = {
  title: "Forms/Input Text",
  component: "bk-input-text",
  args: { label: "Project name", hint: "Shown in the sidebar and in shared links.", error: "", placeholder: "My project", value: "", type: "text", size: "md", required: false, disabled: false, readonly: false, multiline: false, mono: false },
  argTypes: {
    // shortcut sets aria-keyshortcuts on the input: no visible change.
    shortcut: { control: false },
    rows: { control: false },
    mask: { control: "text" },
    enterKeyHint: { control: "select", options: ["", "enter", "done", "go", "next", "previous", "search", "send"] },
    // The text types only: numbers, dates, times, colours, files and choices have their own components.
    type: { control: "select", options: ["text", "email", "password", "search", "url", "tel"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    // Shown in their own stories: the Playground field is empty (no clear button) and single-line (no autogrow).
    clearable: { control: false },
    autogrow: { control: false },
    maxRows: { control: false },
    // Empty: the field offers no dictation.
    dictation: { control: "select", options: ["", "ready", "starting", "recording", "finishing"] },
  },
  render: (a) => html`<bk-input-text class="demo-w-sm" label=${a.label} hint=${a.hint} error=${a.error} placeholder=${a.placeholder}
    value=${a.value} type=${a.type} size=${a.size} icon=${ifDefined(a.icon || undefined)}
    mask=${ifDefined(a.mask || undefined)} dictation=${ifDefined(a.dictation || undefined)} .levels=${spokenLevels(60)} enterkeyhint=${ifDefined(a.enterKeyHint || undefined)}
    ?required=${a.required} ?disabled=${a.disabled} ?readonly=${a.readonly} ?multiline=${a.multiline} ?mono=${a.mono}></bk-input-text>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A text field with a control for each property. */
export const Playground: Story = {};

/** `size` sets the height of the field. */
export const Sizes: Story = {
  render: () => html`<bk-stack class="demo-w-sm">
    <bk-input-text size="sm" placeholder="Small"></bk-input-text>
    <bk-input-text placeholder="Medium"></bk-input-text>
    <bk-input-text size="lg" placeholder="Large"></bk-input-text>
  </bk-stack>`,
};

/** `error` shows a message and marks the field as invalid. */
export const WithError: Story = { name: "With error", args: { value: "x", error: "Use at least 3 characters." } };

/** `type="search"` with an icon makes a search field. */
export const Search: Story = { args: { label: "", hint: "", type: "search", icon: "search", placeholder: "Search projects…" } };

/** The one large search of a start page: `size="lg"` with tokens for the height, the shape, the text and the icon. See `Patterns/Start Search` for the results and the arrow keys. */
export const LargeSearch: Story = {
  name: "Large search",
  parameters: { width: "lg" },
  render: () => html`<bk-input-text type="search" size="lg" clearable aria-label="Search projects" placeholder="Search projects…" value="Website"
    style="--bk-field-height-lg: 4.25rem; --bk-field-padding-lg: var(--bk-space-5); --bk-field-radius: var(--bk-radius-full); --bk-field-icon-size: var(--bk-icon-lg); --bk-input-font-size: var(--bk-text-xl)"></bk-input-text>`,
};

/** `mono` shows the value in the monospace font: codes, keys, IDs. */
export const Mono: Story = {
  render: () => html`<bk-stack class="demo-w-sm">
    <bk-input-text label="API key" value="sk_live_51Hx9T2eZvKYlo2C0a1b2c3d" readonly mono>
      <bk-button-copy slot="end" label="Copy key" size="sm"></bk-button-copy>
    </bk-input-text>
    <bk-input-text label="OpenSCAD source" multiline mono value="cube([20, 10, 5]);
translate([0, 0, 5]) cylinder(h = 10, r = 3);"></bk-input-text>
  </bk-stack>`,
};

/** `multiline` renders a text area. */
export const Multiline: Story = { args: { label: "Description", hint: "", multiline: true, placeholder: "What is this about?" } };

/** The `start` and `end` slots take an icon or a small control. */
export const Slots: Story = {
  render: () => html`<bk-stack class="demo-w-sm">
    <bk-input-text label="Share link" value="https://example.com/demo" readonly>
      <bk-button-copy slot="end" label="Copy link" size="sm"></bk-button-copy>
    </bk-input-text>
    <bk-input-text label="Email" type="email" value="ada@example.com"><bk-icon slot="start" name="mail"></bk-icon></bk-input-text>
  </bk-stack>`,
};

/**
 * `clearable` adds a clear button while the field has a value. It is not in the tab order: Escape
 * clears a search field (with or without `clearable`), select all and delete clears any field.
 */
export const Clearable: Story = {
  render: () => html`<bk-stack class="demo-w-sm">
    <bk-input-text type="search" clearable aria-label="Search projects" placeholder="Search projects…" value="atlas"></bk-input-text>
    <bk-input-text label="Customer" clearable value="Northcart GmbH"></bk-input-text>
  </bk-stack>`,
};

/**
 * A password field always has a toggle that shows the password as plain text (`aria-pressed`).
 * It keeps the caret and the selection. Form reset hides the password again.
 */
export const Password: Story = {
  render: () => html`<bk-stack class="demo-w-sm">
    <bk-input-text type="password" label="Password" value="correct horse" autocomplete="current-password"></bk-input-text>
  </bk-stack>`,
};

/**
 * `prefix` and `suffix` show fixed text next to the value: a URL scheme, a domain, a handle sign.
 * Screen readers get it as part of the description. For icons and buttons use the `start` and
 * `end` slots. For amounts with a currency or a unit use `bk-input-number`, which has the same
 * `prefix` and `suffix`.
 */
export const PrefixSuffix: Story = {
  name: "Prefix and suffix",
  render: () => html`<bk-stack class="demo-w-sm">
    <bk-input-text label="Website" type="url" prefix="https://" placeholder="example.com"></bk-input-text>
    <bk-input-text label="Handle" prefix="@" value="ada"></bk-input-text>
    <bk-input-text label="Subdomain" prefix="https://" suffix=".example.com" value="studio"></bk-input-text>
  </bk-stack>`,
};

/**
 * `counter` shows the number of characters below the box: `12 / 80` with `maxlength`. Screen
 * readers hear the number of characters left once at 90 % and once at the limit. The counter turns to the warning colour from 90 %
 * of `maxlength` and to the danger colour at the limit.
 */
export const Counter: Story = {
  render: () => html`<bk-stack class="demo-w-sm">
    <bk-input-text label="Title" counter maxlength="60" value="Parametric cable clip"></bk-input-text>
    <bk-input-text label="Summary" multiline counter maxlength="140" hint="Shown in search results."
      value="A cable clip for desks and shelves. Set the cable diameter and the board thickness, and print it without supports."></bk-input-text>
    <bk-input-text label="Nearly full" counter maxlength="20" value="Cable clip, 8 mm w."></bk-input-text>
    <bk-input-text label="At the limit" counter maxlength="20" value="Cable clip, 8 mm wide"></bk-input-text>
  </bk-stack>`,
};

/** `autogrow` lets a multiline field grow with its content from `rows` lines (default 2) up to `max-rows`, then it scrolls. */
export const Autogrow: Story = {
  render: () => html`<bk-stack class="demo-w-sm">
    <bk-input-text label="Comment" multiline autogrow max-rows="6" placeholder="Write a comment…"></bk-input-text>
    <bk-input-text label="Notes" multiline autogrow max-rows="4" value="Line one
Line two
Line three
Line four
Line five
Line six"></bk-input-text>
  </bk-stack>`,
};

/** Starts or stops the invented recording of a field. */
const onDictate = (e: CustomEvent<InputTextDictateDetail>) => (e.detail.active ? startDictation : stopDictation)(e.currentTarget as BkInputText);

/**
 * `dictation="ready"` shows a microphone button at the end of the box. The button fires `dictate`. The app records and sets
 * `dictation`, `value` and `levels`. The text shows in italics while the user speaks, with a waveform before the button.
 * The button then stops the dictation, and the text stays in the field for a check. Press a microphone button: the page
 * plays an invented recording. An app uses the microphone and a speech model.
 * The first field has one line and grows with the text (`multiline autogrow rows="1"`): the button stays on the first line.
 */
export const Dictation: Story = {
  parameters: { width: "md" },
  render: () => html`<bk-stack>
    <bk-input-text label="Your answer" multiline autogrow rows="1" max-rows="6" placeholder="Type or dictate your answer…" dictation="ready" @dictate=${onDictate}></bk-input-text>
    <bk-input-text label="Subject" placeholder="Type or dictate the subject…" dictation="ready" @dictate=${onDictate}></bk-input-text>
  </bk-stack>`,
};

/**
 * A button in the `end` slot of a field with several lines sits like the buttons of the field: on the first line, with the same size and
 * the same gaps. The last button is as far from the end of the box as from its top. The size of the field sets the size of the button.
 */
export const DictationWithButtons: Story = {
  name: "Dictation with buttons",
  parameters: { width: "md" },
  render: () => {
    const text = SPOKEN.slice(0, 6).join(" ");
    const attach = html`<bk-button slot="end" type="file" variant="ghost" size="sm" icon="attach-file" label="Attach a file"></bk-button>`;
    return html`<bk-stack>
      <bk-input-text label="Your answer" multiline autogrow rows="1" max-rows="6" placeholder="Type or dictate your answer…" dictation="ready" @dictate=${onDictate}>${attach}</bk-input-text>
      <bk-input-text label="Recording" multiline autogrow rows="1" dictation="recording" placeholder="Listening…" .levels=${spokenLevels(400)}>${attach}</bk-input-text>
      <bk-input-text label="Several lines" multiline autogrow rows="1" dictation="ready" clearable .value=${`${SPOKEN.join(" ")}\n${SPOKEN.join(" ")}`}>${attach}</bk-input-text>
      <bk-input-text label="Small" size="sm" multiline autogrow rows="1" dictation="recording" .value=${text} .levels=${spokenLevels(400)}>${attach}</bk-input-text>
      <bk-input-text label="Large" size="lg" multiline autogrow rows="1" dictation="recording" .value=${text} .levels=${spokenLevels(400)}>${attach}</bk-input-text>
      <bk-input-text label="Copy" multiline autogrow rows="1" readonly value="https://example.com/a/b/"><bk-button-copy slot="end"></bk-button-copy></bk-input-text>
    </bk-stack>`;
  },
};

/**
 * The states of `dictation`: the app offers it, waits for the microphone, records before the first word, records, and waits
 * for the last words. Then a field with several lines, the three sizes, a field with one line, a disabled field and a narrow
 * field: there the waveform gives its room to the text, and a field that is still narrower shows none.
 */
export const DictationStates: Story = {
  name: "Dictation states",
  parameters: { width: "md" },
  render: () => {
    const text = SPOKEN.slice(0, 6).join(" ");
    return html`<bk-stack>
      <bk-input-text label="Ready" multiline autogrow rows="1" dictation="ready" placeholder="Type or dictate your answer…"></bk-input-text>
      <bk-input-text label="Starting" multiline autogrow rows="1" dictation="starting" placeholder="Type or dictate your answer…"></bk-input-text>
      <bk-input-text label="Recording, before the first word" multiline autogrow rows="1" dictation="recording" placeholder="Listening…" .levels=${spokenLevels(30, 5)}></bk-input-text>
      <bk-input-text label="Recording" multiline autogrow rows="1" dictation="recording" .value=${text} .levels=${spokenLevels(400)}></bk-input-text>
      <bk-input-text label="Finishing" multiline autogrow rows="1" dictation="finishing" .value=${SPOKEN.join(" ")} .levels=${spokenLevels(400)}></bk-input-text>
      <bk-input-text label="Several lines" multiline autogrow rows="1" max-rows="6" dictation="ready" clearable .value=${`${SPOKEN.join(" ")}\n${SPOKEN.join(" ")}`}></bk-input-text>
      <bk-input-text label="Small" size="sm" multiline autogrow rows="1" dictation="recording" .value=${text} .levels=${spokenLevels(400)}></bk-input-text>
      <bk-input-text label="Large" size="lg" multiline autogrow rows="1" dictation="recording" .value=${text} .levels=${spokenLevels(400)}></bk-input-text>
      <bk-input-text label="One line" dictation="recording" clearable .value=${text} .levels=${spokenLevels(400)}></bk-input-text>
      <bk-input-text label="One line, small" size="sm" dictation="ready" .value=${text}></bk-input-text>
      <bk-input-text label="Disabled" multiline autogrow rows="1" dictation="ready" disabled .value=${text}></bk-input-text>
      <bk-input-text class="demo-w-sm" label="Narrow" multiline autogrow rows="1" dictation="recording" .value=${text} .levels=${spokenLevels(400)}></bk-input-text>
    </bk-stack>`;
  },
};

/** `mask` adds the fixed text while the user types: `9` is a digit, `a` a letter, `*` any character. The form value stays raw, `formattedValue` is the text in the box. */
export const Mask: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-stack>
    <bk-input-text name="card" label="Card number" hint="The form value is the digits only." mask="9999 9999 9999 9999" placeholder="0000 0000 0000 0000"></bk-input-text>
    <bk-input-text name="phone" label="Phone" type="tel" mask="(999) 999-9999" value="5551234567"></bk-input-text>
    <bk-input-text name="plate" label="Plate" mask="aa-99-aa" mono></bk-input-text>
  </bk-stack>`,
};

/** `enterkeyhint` names the Enter key of the phone keyboard: `search`, `send`, `go`, `next`, `done`. */
export const EnterKeyHint: Story = {
  name: "Enter key hint",
  parameters: { width: "sm" },
  render: () => html`<bk-stack>
    <bk-input-text label="Search" type="search" enterkeyhint="search"></bk-input-text>
    <bk-input-text label="Email" type="email" enterkeyhint="next"></bk-input-text>
    <bk-input-text label="Message" multiline enterkeyhint="send"></bk-input-text>
  </bk-stack>`,
};

/** `--bk-field-width` gives every form field a fixed width, for example in a row of filters. The field never gets wider than its container. */
export const FieldWidth: Story = {
  name: "Field width",
  render: () => html`<bk-cluster>
    <bk-input-text style="--bk-field-width: 15rem" type="search" icon="search" placeholder="Search projects…" aria-label="Search projects"></bk-input-text>
    <bk-select style="--bk-field-width: 8.75rem" aria-label="Status" value="all">
      <option value="all">All</option><option value="active">Active</option><option value="archived">Archived</option>
    </bk-select>
  </bk-cluster>`,
};

/** The `hint` slot takes rich content, for example inline code or a link. It replaces the `hint` text, and the input takes it as its description. */
export const RichHint: Story = {
  name: "Rich hint",
  parameters: { width: "sm" },
  render: () => html`<bk-input-text label="Slug" value="storage-boxes" mono>
    <span slot="hint">Lowercase letters, digits and hyphens: <code>storage-boxes</code></span>
  </bk-input-text>`,
};

/**
 * `label-position="start"` puts the label before the box on one row, centred on the box. Hint and error stay below the box.
 * `--bk-field-label-width` sets the width of the label column, so the boxes of a form line up.
 */
export const LabelPosition: Story = {
  name: "Label position",
  parameters: { width: "md" },
  render: () => html`<bk-stack>
    <bk-input-text label-position="start" label="Name" value="Alex Rivera"></bk-input-text>
    <bk-input-text label-position="start" label="Email" type="email" value="alex@example.com" hint="We send the invoices to this address."></bk-input-text>
    <bk-input-text label-position="start" label="Website" required error="Enter a web address."></bk-input-text>
    <bk-input-text label-position="start" label="Notes" multiline></bk-input-text>
  </bk-stack>`,
};

/** Every field exposes `:state(touched)`, `:state(dirty)`, `:state(user-invalid)` and `:state(user-valid)`. Here the app shows the error colour only for `user-invalid`: type, then leave the field. */
export const FieldStates: Story = {
  name: "Field states",
  parameters: { width: "sm" },
  render: () => html`<bk-stack>
    <bk-input-text class="demo-user-states" label="Email" type="email" required value="name@" hint="Type an address, then leave the field."></bk-input-text>
    <bk-input-text class="demo-user-states" label="Display name" value="Alex Rivera" required hint="Changed fields get an accent border."></bk-input-text>
  </bk-stack>`,
};

/** Hover, keyboard focus (focus-within ring on the box), invalid, disabled and required side by side, and the clear, reveal and dictation buttons. The clear button is not in the tab order, so it has no focus cell. */
export const States: Story = {
  name: "States",
  render: () => html`<bk-grid min="sm" align="start">
    <bk-input-text label="Default" placeholder="Text"></bk-input-text>
    <bk-input-text data-state="hover" label="Hover" placeholder="Text"></bk-input-text>
    <bk-input-text data-state="focus" label="Focus" placeholder="Text"></bk-input-text>
    <bk-input-text label="Invalid" error="Something is wrong." placeholder="Text"></bk-input-text>
    <bk-input-text label="Disabled" disabled placeholder="Text"></bk-input-text>
    <bk-input-text label="Required" required placeholder="Text"></bk-input-text>
    <bk-input-text label="Optional" optional placeholder="Text"></bk-input-text>
    <bk-input-text data-state="hover" data-state-part=".clear" label="Clear button hover" clearable value="Text"></bk-input-text>
    <bk-input-text data-state="active" data-state-part=".clear" label="Clear button pressed" clearable value="Text"></bk-input-text>
    <bk-input-text data-state="hover" data-state-part=".reveal" label="Reveal hover" type="password" value="secret"></bk-input-text>
    <bk-input-text data-state="focus" data-state-part=".reveal" label="Reveal focus" type="password" value="secret"></bk-input-text>
    <bk-input-text data-state="hover" data-state-part=".dictate" label="Dictation button hover" dictation="ready" value="Text"></bk-input-text>
    <bk-input-text data-state="focus" data-state-part=".dictate" label="Dictation button focus" dictation="ready" value="Text"></bk-input-text>
    <bk-input-text data-state="active" data-state-part=".dictate" label="Dictation button pressed" dictation="ready" value="Text"></bk-input-text>
    <bk-input-text data-state="hover" data-state-part=".dictate" label="Stop button hover" dictation="recording" value="Text"></bk-input-text>
  </bk-grid>`,
};
