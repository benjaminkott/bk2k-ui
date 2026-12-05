import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { createRef, ref } from "lit/directives/ref.js";
import type { BkInputFile } from "./bk-input-file.js";
import "./bk-input-file.js";
import "./bk-bar.js";
import "./bk-button.js";
import "./bk-stack.js";

type Args = { maxSize?: number; maxFiles?: number; variant?: string; sortable?: boolean; label: string; hint: string; accept: string; size: "sm" | "md" | "lg"; multiple: boolean; required: boolean; disabled: boolean };

const meta = {
  title: "Forms/Input File",
  component: "bk-input-file",
  args: { label: "Attachments", hint: "PNG, JPG or PDF, up to 10 MB each", accept: "image/png,image/jpeg,.pdf", size: "md", multiple: true, required: false, disabled: false },
  argTypes: { maxSize: { control: false }, maxFiles: { control: false }, variant: { control: false }, sortable: { control: false } },
  parameters: { width: "md" },
  render: (a) => html`<bk-input-file name="attachments" label=${a.label} hint=${a.hint} accept=${a.accept} size=${a.size}
    ?multiple=${a.multiple} ?required=${a.required} ?disabled=${a.disabled}></bk-input-file>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A small picture as an SVG file: the row shows it as a thumbnail. */
const picture = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#9bb7d4"/><circle cx="58" cy="22" r="9" fill="#f4e3a1"/><path d="M0 80 L28 40 L46 62 L58 50 L80 80 Z" fill="#4d7a5a"/></svg>`;

const sampleFiles = () => [
  new File([new Uint8Array(482_000)], "site-plan.pdf", { type: "application/pdf" }),
  new File([picture], "garden.svg", { type: "image/svg+xml" }),
  new File([new Uint8Array(2_350_000)], "front-view-with-a-rather-long-file-name.jpg", { type: "image/jpeg" }),
  new File([new Uint8Array(912)], "notes.txt", { type: "text/plain" }),
];

/** Pictures in other colours, for the tiles. */
const scene = (sky: string, hill: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="${sky}"/><circle cx="58" cy="22" r="9" fill="#f4e3a1"/><path d="M0 80 L28 40 L46 62 L58 50 L80 80 Z" fill="${hill}"/></svg>`;
const images = () => [
  new File([picture], "garden.svg", { type: "image/svg+xml" }),
  new File([scene("#e8c6a8", "#9a5b3c")], "dunes.svg", { type: "image/svg+xml" }),
  new File([scene("#c9c2e6", "#5b4f8a")], "dusk.svg", { type: "image/svg+xml" }),
];

/** A drop zone for files, with a control for each property. */
export const Playground: Story = {};

/** `size` sets the padding, text size and icon size of the zone. */
export const Sizes: Story = {
  render: () => html`<bk-stack>
    <bk-input-file label="Small" size="sm"></bk-input-file>
    <bk-input-file label="Medium" size="md"></bk-input-file>
    <bk-input-file label="Large" size="lg"></bk-input-file>
  </bk-stack>`,
};

/** The chosen files show as a list below the zone. An image shows as a thumbnail; a click on it fires `select`. A JPEG without content keeps the icon. */
export const WithFiles: Story = {
  name: "With files",
  render: () => html`<bk-input-file name="files" label="Documents" multiple .files=${sampleFiles()}></bk-input-file>`,
};

/** Without `multiple` a new file replaces the chosen one. The default slot changes the prompt. */
export const Single: Story = {
  render: () => html`<bk-input-file name="reference" label="Reference image" accept="image/*">Drop, paste or</bk-input-file>`,
};

/** `folders`: the zone takes folders too. A dropped or chosen folder gives all its files, and each keeps its path. */
export const Folders: Story = {
  render: () => html`<bk-input-file name="site" label="Site" hint="A folder with an index.html, or single files" folders></bk-input-file>`,
};

/** `max-files` limits the number of files. The field takes only as many as it has free places. The footer shows the number and removes all files. */
export const MaxFiles: Story = {
  name: "Max files",
  render: () => html`<bk-input-file name="references" label="Reference images" accept="image/*" multiple max-files="4" .files=${sampleFiles().slice(1, 3)}></bk-input-file>`,
};

/** `paste="page"`: a paste anywhere on the page adds the files. A paste into a text field stays there when the clipboard holds text too. */
export const PastePage: Story = {
  name: "Paste page",
  render: () => html`<bk-input-file name="images" label="Images" accept="image/*" multiple paste="page">Drop, paste or</bk-input-file>`,
};

/** The `actions` slot takes other sources of files, as buttons in the look of the browse button. The app gives the chosen files to `addFiles()`. */
export const Actions: Story = {
  render: () => {
    const field = createRef<BkInputFile>();
    return html`<bk-input-file ${ref(field)} name="images" label="Images" accept="image/*" multiple max-files="4">
      <button slot="actions" type="button" @click=${() => field.value?.addFiles([new File([picture], "from-gallery.svg", { type: "image/svg+xml" })])}>Choose from the gallery</button>
    </bk-input-file>`;
  },
};

/**
 * The `preview` slot shows a preview of the chosen file in the zone, in place of the icon. The field then shows no list.
 * The app makes the preview in `change` and uploads the files itself. The zone still accepts a drop, and a new file replaces the old one.
 */
export const Preview: Story = {
  render: () => {
    const field = createRef<BkInputFile>();
    const show = (e: Event) => {
      const el = e.currentTarget as BkInputFile;
      const old = el.querySelector<HTMLImageElement>("img[slot='preview']");
      if (old) { URL.revokeObjectURL(old.src); old.remove(); }
      const f = el.files[0];
      if (!f) return;
      const img = document.createElement("img");
      img.slot = "preview";
      img.className = "demo-h-short";
      img.alt = f.name;
      img.src = URL.createObjectURL(f);
      el.append(img);
    };
    return html`<bk-input-file ${ref(field)} name="image" label="Image" accept="image/*" @change=${show}>
      <button slot="actions" type="button" @click=${() => field.value?.addFiles([new File([picture], "sample.svg", { type: "image/svg+xml" })])}>Use a sample image</button>
    </bk-input-file>`;
  },
};

/** `variant="tiles"` shows the files as tiles in place of the zone. The add tile opens the file dialog. The tiles take dropped and pasted files too. */
export const Tiles: Story = {
  render: () => html`<bk-stack>
    <bk-input-file name="references" label="Reference images" accept="image/*" variant="tiles" multiple max-files="4" .files=${images().slice(0, 2)}></bk-input-file>
    <bk-input-file name="documents" label="Documents" variant="tiles" multiple .files=${sampleFiles()}></bk-input-file>
    <bk-input-file name="source" label="Source image" accept="image/*" variant="tiles" .files=${images().slice(2)}></bk-input-file>
  </bk-stack>`,
};

/** `sortable`: the number on each tile shows its position and moves the tile. Drag it, or press Space and the arrow keys. A click on it opens a menu of moves. */
export const Sortable: Story = {
  render: () => {
    const field = createRef<BkInputFile>();
    return html`<bk-input-file ${ref(field)} name="references" label="Reference images" hint="The first image leads" accept="image/*"
      variant="tiles" multiple sortable max-files="4" paste="page" .files=${images()}>
      Drop, paste or
      <button slot="actions" type="button" @click=${() => field.value?.addFiles([new File([scene("#bfe0d0", "#2f6b52")], "meadow.svg", { type: "image/svg+xml" })])}>From the gallery</button>
    </bk-input-file>`;
  },
};

/** `setFileState()` shows the upload of each file in the look of `bk-attachment`: a progress bar with the percentage, `done`, or `failed` with its error and a retry button. The app uploads; the field reports. */
export const UploadProgress: Story = {
  name: "Upload progress",
  render: () => {
    const files = sampleFiles();
    const field = createRef<BkInputFile>();
    const run = (f: File, fail: boolean) => {
      let p = 0;
      const tick = setInterval(() => {
        p += 0.1;
        if (fail && p >= 0.5) { clearInterval(tick); field.value?.setFileState(f, { state: "failed", error: "The connection was lost" }); }
        else if (p >= 1) { clearInterval(tick); field.value?.setFileState(f, { state: "done" }); }
        else field.value?.setFileState(f, { state: "uploading", progress: p });
      }, 400);
    };
    return html`<bk-stack>
      <bk-input-file ${ref(field)} label="Documents" multiple .files=${files}
        @retry=${(e: CustomEvent<{ file: File }>) => { field.value?.setFileState(e.detail.file, { state: "uploading", progress: 0 }); run(e.detail.file, false); }}></bk-input-file>
      <bk-button @click=${() => files.forEach((f, i) => { field.value?.setFileState(f, { state: "uploading", progress: 0 }); run(f, i === 2); })}>Start upload</bk-button>
    </bk-stack>`;
  },
};

/** `max-size` (in bytes): a larger file stays in the list and the field reports its size limit until the file is removed. */
export const MaxSize: Story = {
  name: "Max size",
  render: () => html`<bk-input-file name="files" label="Documents" hint="Up to 1 MB each" multiple max-size="1000000" .files=${sampleFiles()}></bk-input-file>`,
};

/** The drop zone at rest, under the pointer and with keyboard focus; then a disabled zone, which does not react, also with a file. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-input-file label="At rest"></bk-input-file>
    <bk-input-file label="Hover" data-state="hover"></bk-input-file>
    <bk-input-file label="Focus" data-state="focus"></bk-input-file>
    <bk-input-file label="Disabled, hover" disabled data-state="hover" data-state-still></bk-input-file>
    <bk-input-file label="Disabled with a file" disabled multiple .files=${sampleFiles().slice(0, 1)}></bk-input-file>
    <bk-input-file label="Tiles, add tile under the pointer" variant="tiles" multiple .files=${images().slice(0, 1)} data-state="hover" data-state-part=".add"></bk-input-file>
    <bk-input-file label="Tiles, add tile with focus" variant="tiles" multiple .files=${images().slice(0, 1)} data-state="focus" data-state-part=".add"></bk-input-file>
  </bk-stack>`,
};

/** In a form: `required` blocks the submit until a file is chosen; reset clears the list. */
export const InAForm: Story = {
  name: "In a form",
  render: () => html`<form @submit=${(e: SubmitEvent) => e.preventDefault()}>
    <bk-stack>
      <bk-input-file name="cv" label="CV" accept=".pdf" hint="A PDF file" required></bk-input-file>
      <bk-bar><bk-button slot="end" type="reset" variant="ghost">Reset</bk-button><bk-button slot="end" type="submit" variant="solid" tone="accent">Send</bk-button></bk-bar>
    </bk-stack>
  </form>`,
};
