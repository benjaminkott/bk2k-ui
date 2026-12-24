import { html, nothing } from "lit";
import { ref } from "lit/directives/ref.js";
import { pageTree, type PageNode } from "./data.js";
import "../../../components/bk-checkbox.js";
import "../../../components/bk-checkbox-group.js";
import "../../../components/bk-combobox.js";
import "../../../components/bk-fieldset.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-input-color.js";
import "../../../components/bk-input-date.js";
import "../../../components/bk-input-file.js";
import "../../../components/bk-input-text.js";
import "../../../components/bk-input-time.js";
import "../../../components/bk-radio.js";
import "../../../components/bk-radio-group.js";
import "../../../components/bk-select.js";
import "../../../components/bk-switch.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/description.js";
import "../../../icons/set/image.js";
import "../../../icons/set/link.js";
// end of icons

/*
 * The form of one content block ("Text and image"), in groups of fields. The inspector of the editor
 * shows the groups as tabs; the page "Edit block" shows them as cards. With `failed` the form is in
 * the state after a save that the server refused.
 */

/** Every page with the pages above it as the hint, for the link field. */
const pageOptions = (nodes: PageNode[] = pageTree, trail: string[] = []): unknown[] => nodes.flatMap((n) => [
  html`<option value=${n.id} data-icon=${n.icon ?? "description"} data-description=${trail.join(" › ") || nothing}>${n.title}</option>`,
  ...pageOptions(n.children ?? [], [...trail, n.title]),
]);

/** A file that is already chosen: the name and the size are what the field shows. */
const chosenImage = () => [new File([new Uint8Array(388_000)], "seedlings-in-pots.jpg", { type: "image/jpeg" })];

const text = "Label each pot with the name of the plant. Seedlings travel best in small pots or egg cartons. We have tables, labels and pens.";

export const textFields = (failed = false) => html`
  <bk-input-text name="heading" label="Heading" value=${failed ? "" : "What to bring"} required></bk-input-text>
  <bk-select name="level" label="Heading level" value="h2">
    <option value="h2">Heading 2</option><option value="h3">Heading 3</option><option value="h4">Heading 4</option><option value="none">Not a heading</option>
  </bk-select>
  <bk-input-text name="text" label="Text" multiline autogrow rows="4" max-rows="10" counter maxlength="600" value=${text}></bk-input-text>
  <bk-combobox name="link" label="Link" icon="link" clearable value="apply" placeholder="Search a page…" hint="The button under the text opens this page.">
    ${pageOptions()}
  </bk-combobox>`;

export const imageFields = (failed = false) => html`
  <bk-input-file name="image" label="Image" accept="image/*" hint="JPG, PNG or WebP, at most 5 MB." .files=${failed ? [] : chosenImage()} ?required=${failed}></bk-input-file>
  <bk-input-text name="alt" label="Alternative text" value=${failed ? "" : "Seedlings in small pots on a wooden table"} required
    hint="Says what the image shows, for people who cannot see it."></bk-input-text>`;

const backgrounds = [
  { color: "#ffffff", label: "White" }, { color: "#f3efe6", label: "Paper" }, { color: "#e3ecd9", label: "Leaf" },
  { color: "#f6dfc8", label: "Clay" }, { color: "#2f3a2c", label: "Moss" },
];

export const appearanceFields = () => html`
  <bk-radio-group name="position" label="Image position" variant="card" orientation="horizontal" value="end">
    <bk-radio value="start">Start</bk-radio><bk-radio value="end">End</bk-radio><bk-radio value="above">Above</bk-radio>
  </bk-radio-group>
  <bk-select name="width" label="Width" value="text">
    <option value="text" data-description="720 px">Text column</option><option value="page" data-description="1200 px">Page</option><option value="full">Full window</option>
  </bk-select>
  <bk-input-color name="background" label="Background" value="#f3efe6" clearable .swatches=${backgrounds}></bk-input-color>
  <bk-fieldset legend="Space" hint="The distance to the blocks around it.">
    <bk-grid>
      <bk-select name="space-before" label="Before" value="md"><option value="none">None</option><option value="sm">Small</option><option value="md">Medium</option><option value="lg">Large</option></bk-select>
      <bk-select name="space-after" label="After" value="lg"><option value="none">None</option><option value="sm">Small</option><option value="md">Medium</option><option value="lg">Large</option></bk-select>
    </bk-grid>
  </bk-fieldset>
  <bk-switch name="frame" description="A thin line around the image.">Frame</bk-switch>`;

export const accessFields = (failed = false) => html`
  <bk-switch name="visible" checked description="A hidden block stays in the editor.">Visible on the website</bk-switch>
  <bk-fieldset legend="Schedule" hint="Empty: the block shows at once and has no end."
    error=${failed ? "The block ends before it starts." : nothing}>
    <bk-grid>
      <bk-input-date name="start-date" label="Show from" value="2026-04-01" clearable></bk-input-date>
      <bk-input-time name="start-time" label="At" value="08:00"></bk-input-time>
    </bk-grid>
    <bk-grid>
      <bk-input-date name="end-date" label="Remove on" value=${failed ? "2026-03-19" : "2026-04-19"} clearable></bk-input-date>
      <bk-input-time name="end-time" label="At" value="18:00"></bk-input-time>
    </bk-grid>
  </bk-fieldset>
  <bk-checkbox-group name="groups" label="Visible for" description="No choice: for everyone.">
    <bk-checkbox value="members" checked>Members</bk-checkbox>
    <bk-checkbox value="volunteers" checked>Volunteers</bk-checkbox>
    <bk-checkbox value="board">Board</bk-checkbox>
  </bk-checkbox-group>
  <bk-radio-group name="languages" label="Languages" value="all">
    <bk-radio value="all" description="English, German and French.">All languages</bk-radio>
    <bk-radio value="default" description="Other languages show nothing here.">Only English</bk-radio>
  </bk-radio-group>
  <bk-combobox name="categories" label="Categories" multiple allow-custom .values=${["events", "spring"]} placeholder="Add a category…">
    <option value="events">Events</option><option value="spring">Spring</option><option value="members">Members</option><option value="news">News</option>
  </bk-combobox>`;

/** What the server answered to the save: messages for single fields. */
const serverErrors: Record<string, string> = {
  link: "The page “Apply for a plot” is in the trash. Choose another page.",
  "end-date": "Choose a date after 1 April 2026, the day the block starts to show.",
};

/**
 * Puts the form in the state after a failed save: the messages of the server on their fields, then
 * a check of the whole form, so every invalid field shows its message and the summary lists them.
 */
export const failedSave = ref((el) => {
  const form = el as HTMLFormElement | undefined;
  if (!form) return;
  type Field = HTMLElement & { updateComplete?: Promise<unknown>; setCustomValidity?: (message: string) => void };
  // The fields come into the form after this callback: wait for them, and for their first render.
  setTimeout(async () => {
    const fields = [...form.querySelectorAll<Field>("[name]")];
    await Promise.all(fields.map((f) => f.updateComplete));
    for (const f of fields) f.setCustomValidity?.(serverErrors[f.getAttribute("name")!] ?? "");
    form.reportValidity();
  });
});
