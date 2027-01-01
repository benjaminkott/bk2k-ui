import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { createRef, ref } from "lit/directives/ref.js";
import { confirmDialog } from "./confirm.js";
import type { BkImageEditor } from "./bk-image-editor.js";
import "./bk-image-editor.js";
import "./bk-select.js";
import { photos } from "../stories/photos.js";
import "./bk-button.js";
import "./bk-picture.js";
import "./bk-cluster.js";
import "./bk-dialog.js";
import "./bk-grid.js";
import "./bk-stack.js";

type Args = { formats: string; viewports: string; tools: string; levels?: boolean; tool?: string; label?: string; src?: string; crossorigin?: string };

/** A picture of its own: a landscape with clear parts, so every edit is easy to see. */
const picture = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <rect width="1200" height="800" fill="#cfe3f5"/><circle cx="880" cy="190" r="90" fill="#f4c542"/>
  <path d="M0 800V520l220-190 190 160 260-250 330 300 200-120v380z" fill="#6c8ea6"/><path d="M0 800V640l300-120 300 100 300-110 300 90v200z" fill="#41685a"/>
  <rect x="520" y="560" width="160" height="120" fill="#e8dcc4"/><path d="M500 560l100-80 100 80z" fill="#a24b3b"/></svg>`);

const meta = {
  title: "Forms/Image Editor",
  component: "bk-image-editor",
  parameters: { width: "xl" },
  args: { formats: "free original 1 4/3 16/9", viewports: "", tools: "crop filters adjust focus" },
  argTypes: {
    formats: { control: "select", options: ["free original 1 4/3 16/9", "free", "1 3/4 9/16"] },
    viewports: { control: "select", options: ["", "sm:4/5 md:4/3 lg:16/9"] },
    tools: { control: "select", options: ["crop filters adjust focus", "crop filters adjust", "crop"] },
    tool: { control: "inline-radio", options: ["crop", "filters", "adjust", "focus"] },
    levels: { control: false }, label: { control: false }, src: { control: false }, crossorigin: { control: false },
  },
  render: (a) => html`<bk-image-editor src=${picture} formats=${a.formats} viewports=${a.viewports} tools=${a.tools} tool=${a.tool ?? "crop"}></bk-image-editor>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Crop, turn, mirror and straighten a picture, give it a filter, adjust its light and colour, and set its focus. Undo and redo with the buttons or Ctrl + Z. */
export const Playground: Story = {};

/** `formats` limits the crop to the formats of the app, for example a square and two portrait formats. */
export const Formats: Story = {
  render: () => html`<bk-image-editor src=${picture} formats="1 3/4 9/16"></bk-image-editor>`,
};

/** `levels` shows the histogram over the sliders: it follows each change, so the user sees when light or dark parts lose their detail. */
export const Levels: Story = {
  render: () => html`<bk-image-editor levels tools="adjust filters crop" tool="adjust" src=${photos.ceramics.src}></bk-image-editor>`,
};

/**
 * `viewports` gives each viewport of a responsive picture its own crop. A viewport that the user did not crop takes the
 * largest crop of its ratio around the focus. The previews under the editor show each crop with `toBlob({ viewport })`.
 */
export const Viewports: Story = {
  render: () => {
    const editor = createRef<BkImageEditor>();
    const out = { sm: createRef<HTMLElement & { src: string }>(), md: createRef<HTMLElement & { src: string }>(), lg: createRef<HTMLElement & { src: string }>() };
    const update = async () => {
      for (const name of ["sm", "md", "lg"] as const) {
        const blob = await editor.value?.toBlob({ viewport: name, width: 320, type: "image/jpeg", quality: 0.85 });
        if (blob && out[name].value) out[name].value.src = URL.createObjectURL(blob);
      }
    };
    return html`<bk-stack>
      <bk-image-editor ${ref(editor)} src=${picture} viewports="sm:4/5 md:4/3 lg:16/9" tool="focus" @load=${update} @change=${update}></bk-image-editor>
      <bk-grid cols="3" min="xs" align="start">
        <bk-picture ${ref(out.sm)} alt="The crop for small screens"></bk-picture>
        <bk-picture ${ref(out.md)} alt="The crop for medium screens"></bk-picture>
        <bk-picture ${ref(out.lg)} alt="The crop for large screens"></bk-picture>
      </bk-grid>
    </bk-stack>`;
  },
};

/** `tools` limits the tools, in their order: here the crop and the focus of a picture for a profile. */
export const LimitedTools: Story = {
  render: () => html`<bk-image-editor src=${picture} tools="crop focus" formats="1 4/5"></bk-image-editor>`,
};

/** The buttons of the app go in the `actions` slot. "Save" calls `toBlob()`: the result shows under the editor. */
export const Save: Story = {
  render: () => {
    const editor = createRef<BkImageEditor>();
    const result = createRef<HTMLElement & { src: string }>();
    const save = async () => {
      const blob = await editor.value?.toBlob({ type: "image/jpeg", quality: 0.9 });
      if (blob && result.value) result.value.src = URL.createObjectURL(blob);
    };
    return html`<bk-stack>
      <bk-image-editor ${ref(editor)} src=${picture}>
        <bk-button slot="actions" variant="solid" tone="accent" @click=${save}>Save</bk-button>
      </bk-image-editor>
      <bk-picture ${ref(result)} alt="The edited picture" class="demo-w-sm"></bk-picture>
    </bk-stack>`;
  },
};

/** `tool` opens the editor in a tool: the filters with a preview of the crop in each, or the adjustments. The picture keeps its place in every tool. */
export const Tools: Story = {
  render: () => html`<bk-stack>
    <bk-image-editor tool="filters" src=${picture}></bk-image-editor>
    <bk-image-editor tool="adjust" src=${picture}></bk-image-editor>
  </bk-stack>`,
};

/**
 * The slot `panel` puts controls of the app over the sliders of Adjust. They have the edges of the sliders and no surface. On a narrow surface
 * they are the first name in the row (`panel-label`), in the place of the slider.
 */
export const PanelOfTheApp: Story = {
  name: "Panel of the app",
  render: () => html`<bk-stack>${[false, true].map((narrow) => html`<div class=${narrow ? "demo-w-sm" : ""}><bk-image-editor levels tool="adjust" panel-label="Preset" src=${picture}>
    <bk-select slot="panel" label="Preset" label-position="start" size="sm"><option>Standard</option><option>Soft light</option></bk-select>
    <bk-select slot="panel" label="Profile" label-position="start" size="sm"><option>Camera</option><option>Studio lamp</option></bk-select>
  </bk-image-editor></div>`)}</bk-stack>`,
};

/** On a narrow surface the panel stands under the picture and the tools move to a bar at the bottom. Every tool takes the same height, so the picture does not jump. */
export const Narrow: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-stack>
    <bk-image-editor src=${picture}></bk-image-editor>
    <bk-image-editor tool="adjust" src=${picture}></bk-image-editor>
  </bk-stack>`,
};

/**
 * In a `<bk-dialog bare size="full">`: the editor brings its own frame and fills the dialog (`--bk-image-editor-height: 100%`). "Save" calls `toBlob()` and closes the dialog. "Cancel" and Esc
 * ask before they drop changes: `modified` says if there are any.
 */
export const InADialog: Story = {
  render: () => {
    const dialog = createRef<HTMLElement & { open: boolean }>();
    const editor = createRef<BkImageEditor>();
    const result = createRef<HTMLElement & { src: string }>();
    const save = async () => {
      const blob = await editor.value?.toBlob({ type: "image/jpeg", quality: 0.9 });
      if (blob && result.value) result.value.src = URL.createObjectURL(blob);
      if (dialog.value) dialog.value.open = false;
    };
    const cancel = async (e: Event) => {
      if (!editor.value?.modified) return;
      e.preventDefault();
      const drop = await confirmDialog({ heading: "Discard the changes?", message: "The picture keeps its last saved state.", confirmLabel: "Discard", danger: true });
      if (drop && dialog.value) dialog.value.open = false;
    };
    return html`<bk-stack>
      <bk-cluster>
        <bk-button @click=${() => dialog.value && (dialog.value.open = true)}>Edit the picture</bk-button>
      </bk-cluster>
      <bk-picture ${ref(result)} src=${picture} alt="The picture" class="demo-w-sm"></bk-picture>
      <bk-dialog ${ref(dialog)} bare size="full" heading="Edit the picture" @cancel=${cancel}>
        <bk-image-editor ${ref(editor)} src=${picture} viewports="sm:4/5 lg:16/9" style="--bk-image-editor-height: 100%">
          <bk-button slot="actions" variant="ghost" data-close value="cancel">Cancel</bk-button>
          <bk-button slot="actions" variant="solid" tone="accent" @click=${save}>Save</bk-button>
        </bk-image-editor>
      </bk-dialog>
    </bk-stack>`;
  },
};

/** The built-in texts in German. */
export const Localized: Story = {
  render: () => html`<bk-image-editor lang="de" src=${picture}></bk-image-editor>`,
};
