import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "../components/bk-alert.js";
import "../components/bk-button.js";
import "../components/bk-cluster.js";
import "../components/bk-facts.js";
import "../components/bk-facts-item.js";
import "../components/bk-input-text.js";
import "../components/bk-stack.js";

const meta = {
  title: "Foundations/Content Guidelines",
  parameters: {
    docs: {
      description: {
        component: `How the text in an interface reads. The library translates its own texts (i18n.ts); these rules are for the texts an app writes.

### Buttons say what happens
- Start with a verb: *Save*, *Create project*, *Delete 3 files*. Not *OK*, *Yes*, *Submit*.
- Name the object when the verb alone is unclear: *Export report*, not *Export*.
- The button of a dialog repeats the verb of the question: "Delete the project?" → *Delete project* and *Cancel*.
- A destructive action has \`tone="danger"\` and a verb that says what goes: *Delete*, *Remove*, *Revoke*.

### Error messages help to fix the problem
- Say what is wrong and how to fix it: "Enter an email address in the form name@example.com".
- Do not blame the user, and do not show codes or stack traces. Keep a code for support in a detail line at most.
- Put the message at the field (\`error\`), and list all errors of a form in \`bk-error-summary\`.
- Validate when the user leaves a field or submits, not while they type (*Patterns/Validation Timing*).

### Sentence case everywhere
- Headings, labels, buttons, menu items and tabs use sentence case: *Create new project*, not *Create New Project*.
- Proper names keep their capitals. Do not write a label in capitals; \`--bk-label-transform\` does that for a look.
- Labels have no colon and no full stop. Sentences in hints and messages end with a full stop.

### Numbers and dates come from Intl
- Format every number, date, time, duration and size in the locale of the element: \`Intl.NumberFormat\`, \`Intl.DateTimeFormat\`, \`Intl.RelativeTimeFormat\`, the elements \`bk-number\` and \`bk-time\`, or the helpers of \`@bk2k/ui/format.js\`.
- Do not build a plural with \`count === 1 ? … : …\`. A text that depends on a number is a plural message: \`{ one: "{count} file", other: "{count} files" }\`. The library picks the form with \`Intl.PluralRules\` for the language.
- Write times relative where the moment matters (*3 minutes ago*, \`bk-time-relative\`), absolute where the date matters (an invoice date, \`bk-time\`).`,
      },
    },
  },
} satisfies Meta;
export default meta;

const now = new Date("2026-06-15T10:00:00Z");
const formats = (locale: string) => [
  ["Number", new Intl.NumberFormat(locale).format(1234567.891)],
  ["Currency", new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" }).format(1299.5)],
  ["Percent", new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 }).format(0.425)],
  ["Date", new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(now)],
  ["Relative", new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(-1, "day")],
];

/** The same values in three locales: the app passes numbers and dates, Intl writes them. */
export const NumbersAndDates: StoryObj = {
  render: () => html`<bk-cluster align="start">${["en-US", "de-DE", "fr-FR"].map((locale) => html`<bk-stack>
    <strong class="demo-text">${locale}</strong>
    <bk-facts>${formats(locale).map(([k, v]) => html`<bk-facts-item label=${k}>${v}</bk-facts-item>`)}</bk-facts>
  </bk-stack>`)}</bk-cluster>`,
};

/** An error message at its field: what is wrong and how to fix it. */
export const ErrorMessages: StoryObj = {
  parameters: { width: "md" },
  render: () => html`<bk-input-text label="Email" type="email" value="alex.rivera@" error="Enter an email address in the form name@example.com."></bk-input-text>`,
};

/** Do: the buttons repeat the verb of the question and name what happens. */
export const DoButtonLabels: StoryObj = {
  name: "Do: verbs that say what happens",
  render: () => html`<bk-alert tone="danger" heading="Delete the project?">The project and its 12 files are deleted for everyone.
    <bk-button slot="actions">Cancel</bk-button>
    <bk-button slot="actions" variant="solid" tone="danger">Delete project</bk-button>
  </bk-alert>`,
};

/** Don't: "Yes" and "No" make the user read the question again, and they do not say what happens. */
export const DontButtonLabels: StoryObj = {
  name: "Don't: yes and no",
  render: () => html`<bk-alert tone="danger" heading="Delete the project?">The project and its 12 files are deleted for everyone.
    <bk-button slot="actions">No</bk-button>
    <bk-button slot="actions" variant="solid" tone="danger">Yes</bk-button>
  </bk-alert>`,
};
