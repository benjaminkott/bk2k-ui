import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-bar.js";
import "./bk-button.js";
import "./bk-code.js";
import "./bk-divider.js";
import "./bk-grid.js";
import "./bk-input-rich.js";
import "./bk-input-text.js";
import "./bk-prose.js";
import "./bk-stack.js";
import "./bk-toolbar.js";

type Args = { label: string; hint: string; error: string; placeholder: string; value: string; size: string; format: string; required: boolean; optional: boolean; disabled: boolean; readonly: boolean; maxlength?: number };

const NOTES = `<h2>Release notes</h2><p>The export now runs in the <strong>background</strong>. You can <em>close the page</em> while it runs.</p><ul><li>Exports keep the order of the table.</li><li>The file name holds the date, for example <code>orders-2026-12-04.csv</code>.</li></ul><p>Read more in the <a href="https://example.com/docs">documentation</a>.</p>`;

const meta = {
  title: "Forms/Input Rich",
  component: "bk-input-rich",
  parameters: { width: "lg" },
  args: { label: "Description", hint: "Bold, italic, links, headings, quotes and lists.", error: "", placeholder: "What is this about?", value: "", size: "md", format: "html", required: false, optional: false, disabled: false, readonly: false },
  argTypes: {
    // maxlength acts with counter: see the Counter story.
    maxlength: { control: false },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    format: { control: "inline-radio", options: ["html", "markdown"] },
    value: { control: "text" },
  },
  render: (a) => html`<bk-input-rich label=${a.label} hint=${a.hint} error=${a.error} placeholder=${ifDefined(a.placeholder || undefined)}
    .value=${a.value} size=${a.size} format=${a.format} ?required=${a.required} ?optional=${a.optional} ?disabled=${a.disabled} ?readonly=${a.readonly}></bk-input-rich>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A rich text field with a control for each property. */
export const Playground: Story = {};

/** `size` sets the text size and the size of the toolbar buttons. */
export const Sizes: Story = {
  render: () => html`<bk-stack>
    <bk-input-rich size="sm" label="Small" placeholder="Small text"></bk-input-rich>
    <bk-input-rich label="Medium" placeholder="Medium text"></bk-input-rich>
    <bk-input-rich size="lg" label="Large" placeholder="Large text"></bk-input-rich>
  </bk-stack>`,
};

/**
 * The value is clean HTML. The field and `bk-prose` use the same styles, so the text looks the
 * same when the app shows it. Edit the text: the preview below follows the `input` event.
 */
export const Value: Story = {
  render: () => {
    const show = (e: Event) => {
      const field = e.currentTarget as HTMLElement & { value: string };
      const prose = field.parentElement!.querySelector("bk-prose")!;
      prose.html = field.value;
    };
    return html`<bk-stack>
      <bk-input-rich label="Release notes" .value=${NOTES} @input=${show}></bk-input-rich>
      <bk-prose .html=${NOTES}></bk-prose>
    </bk-stack>`;
  },
};

/**
 * The app can replace the built-in toolbar in the `toolbar` slot. An element with `data-command`
 * runs the command and gets `pressed` while the format is active. Leave out what the app does not need.
 */
export const CustomToolbar: Story = {
  render: () => html`<bk-input-rich label="Comment" placeholder="Write a comment">
    <bk-toolbar slot="toolbar" label="Formatting">
      <bk-button variant="ghost" size="sm" icon="format-bold" label="Bold" data-command="bold"></bk-button>
      <bk-button variant="ghost" size="sm" icon="format-italic" label="Italic" data-command="italic"></bk-button>
      <bk-divider></bk-divider>
      <bk-button variant="ghost" size="sm" icon="link" label="Link" data-command="link"></bk-button>
    </bk-toolbar>
  </bk-input-rich>`,
};

/**
 * Markdown at the start of a paragraph formats it: type `## ` for a heading, `- ` for a bulleted
 * list, `1. ` for a numbered list and `> ` for a quote. Ctrl+B, Ctrl+I and Ctrl+K (⌘ on Apple
 * devices) make bold, italic and a link.
 */
export const MarkdownShortcuts: Story = {
  args: { label: "Notes", hint: "Type ## and a space for a heading.", placeholder: "Start with ## or -" },
};

/**
 * With `format="markdown"` the value is Markdown: the field shows the text formatted, the app
 * reads and sets Markdown. Edit the text: the code below follows the `input` event.
 */
export const MarkdownValue: Story = {
  render: () => {
    const md = "## Release notes\n\nThe export runs in the **background**. Read the [documentation](https://example.com/docs).\n\n- Exports keep the order of the table.\n- The file name holds the date, for example `orders.csv`.";
    const show = (e: Event) => {
      const field = e.currentTarget as HTMLElement & { value: string };
      field.parentElement!.querySelector("bk-code")!.textContent = field.value;
    };
    return html`<bk-stack>
      <bk-input-rich label="Release notes" format="markdown" .value=${md} @input=${show}></bk-input-rich>
      <bk-code language="markdown" wrap>${md}</bk-code>
    </bk-stack>`;
  },
};

/**
 * `maxlength` limits the characters of the text without the markup, and `counter` shows `12 / 80` below the box. The counter turns to
 * the warning colour from 90 % and to the danger colour at the limit. A longer text makes the field invalid (`tooLong`).
 */
export const Counter: Story = {
  render: () => html`<bk-stack>
    <bk-input-rich label="Notes" counter maxlength="120" .value=${"<p>Print with <strong>0.2 mm</strong> layers.</p>"}></bk-input-rich>
    <bk-input-rich label="Nearly full" counter maxlength="27" .value=${"<p>Print with <strong>0.2 mm</strong> layers!</p>"}></bk-input-rich>
    <bk-input-rich label="At the limit" counter maxlength="25" .value=${"<p>Print with <strong>0.2 mm</strong> layers.</p>"}></bk-input-rich>
  </bk-stack>`,
};

/**
 * `readonly` keeps the text selectable but not editable. `disabled` also takes the field out of the tab order and out of the form.
 */
export const ReadonlyAndDisabled: Story = {
  render: () => html`<bk-stack>
    <bk-input-rich label="Read only" readonly .value=${"<p>The text is <strong>read only</strong>.</p>"}></bk-input-rich>
    <bk-input-rich label="Disabled" disabled .value=${"<p>The field is <em>disabled</em>.</p>"}></bk-input-rich>
  </bk-stack>`,
};

/** The states of the field and of a button in its toolbar. */
export const States: Story = {
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="320px" class="demo-grid-start">
    <bk-input-rich label="Default" placeholder="Text"></bk-input-rich>
    <bk-input-rich data-state="hover" data-state-part="[part='editor']" label="Hover" placeholder="Text"></bk-input-rich>
    <bk-input-rich data-state="focus" data-state-part="[part='editor']" label="Focus" placeholder="Text"></bk-input-rich>
    <bk-input-rich label="Invalid" error="Enter some text." placeholder="Text"></bk-input-rich>
    <bk-input-rich label="Disabled" disabled placeholder="Text"></bk-input-rich>
    <bk-input-rich label="Required" required placeholder="Text"></bk-input-rich>
    <bk-input-rich label="Optional" optional placeholder="Text"></bk-input-rich>
    <bk-input-rich data-state="hover" data-state-part="button[part='control']" label="Toolbar button hover" placeholder="Text"></bk-input-rich>
    <bk-input-rich data-state="focus" data-state-part="button[part='control']" label="Toolbar button focus" placeholder="Text"></bk-input-rich>
  </bk-grid>`,
};

/** In a form the field sends its HTML under its `name`, with the other fields. */
export const InAForm: Story = {
  render: () => html`<form @submit=${(e: SubmitEvent) => e.preventDefault()}>
    <bk-stack>
      <bk-input-text name="title" label="Title" required value="Export in the background"></bk-input-text>
      <bk-input-rich name="body" label="Text" required placeholder="What changed?"></bk-input-rich>
      <bk-bar><bk-button slot="end" type="submit" variant="solid" tone="accent">Publish</bk-button></bk-bar>
    </bk-stack>
  </form>`,
};

/** The labels of the toolbar and the messages follow the language of the page. */
export const Localized: Story = {
  render: () => html`<div lang="de"><bk-input-rich label="Beschreibung" placeholder="Worum geht es?"></bk-input-rich></div>`,
};
