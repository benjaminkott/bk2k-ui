import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-drop-target.js";
import type { BkDropTarget } from "./bk-drop-target.js";
import "./bk-chip.js";
import "./bk-empty-state.js";
import "./bk-stack.js";
import "./bk-cluster.js";
import "./bk-text.js";

const TYPE = "application/x-demo-session";
type Args = { disabled: boolean; accept?: string; effect?: string };

const start = (e: DragEvent) => {
  e.dataTransfer!.setData(TYPE, (e.currentTarget as HTMLElement).textContent!.trim());
  e.dataTransfer!.effectAllowed = "move";
};

const meta = {
  title: "Drag & Drop/Drop Target",
  component: "bk-drop-target",
  args: { disabled: false },
  argTypes: { accept: { control: false }, effect: { control: false } },
  parameters: { width: "lg" },
  render: (a) => html`<bk-stack>
    <bk-chip draggable="true" icon="drag-indicator" @dragstart=${start}>Review the design</bk-chip>
    <bk-drop-target accept=${TYPE} ?disabled=${a.disabled}
      @drop=${(e: DragEvent) => { (e.currentTarget as BkDropTarget).querySelector("bk-empty-state")!.heading = `Added: ${e.dataTransfer!.getData(TYPE)}`; }}>
      <bk-empty-state variant="dashed" icon="view-column" heading="This group is empty.">Drag the session above into the group.</bk-empty-state>
    </bk-drop-target>
  </bk-stack>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** An area that accepts dropped files. */
export const Playground: Story = {};

const GROUP = "application/x-demo-track";
const startGroup = (e: DragEvent) => {
  e.dataTransfer!.setData(GROUP, (e.currentTarget as HTMLElement).textContent!.trim());
  e.dataTransfer!.effectAllowed = "move";
};
const heading = (e: Event) => (e.currentTarget as BkDropTarget).querySelector("bk-empty-state")!;

/**
 * One target can accept several types and show which one is over it. Each accepted type of the drag is a state
 * (`:state(receiving-application-x-demo-track)`), and `receivingTypes` lists the types. Here the text names what the
 * drop does.
 */
export const Types: Story = {
  argTypes: { disabled: { control: false } },
  render: () => html`<bk-stack>
    <bk-cluster>
      <bk-chip draggable="true" icon="drag-indicator" @dragstart=${start}>Review the design</bk-chip>
      <bk-chip draggable="true" icon="drag-indicator" tone="info" @dragstart=${startGroup}>Research track</bk-chip>
    </bk-cluster>
    <bk-drop-target accept="${TYPE} ${GROUP}"
      @dragover=${(e: DragEvent) => {
        const types = (e.currentTarget as BkDropTarget).receivingTypes;
        heading(e).heading = types.includes(GROUP) ? "Drop to put the track before this one." : types.length ? "Drop to add the session." : "Design track";
      }}
      @dragleave=${(e: DragEvent) => { if (!(e.currentTarget as BkDropTarget).receivingTypes.length) heading(e).heading = "Design track"; }}
      @drop=${(e: DragEvent) => { heading(e).heading = e.dataTransfer!.types.includes(GROUP) ? `Moved: ${e.dataTransfer!.getData(GROUP)}` : `Added: ${e.dataTransfer!.getData(TYPE)}`; }}>
      <bk-empty-state variant="dashed" icon="view-column" heading="Design track">Drag a session or another track onto this track.</bk-empty-state>
    </bk-drop-target>
  </bk-stack>`,
};

/**
 * `scope="page"` receives a drag anywhere on the page. Its content is the overlay that shows while the user drags files
 * over the page. Drag a file from your computer onto this page.
 */
export const Page: Story = {
  argTypes: { disabled: { control: false } },
  render: () => html`<bk-stack>
    <bk-text muted>Drag a file from your computer onto this page to upload a new revision.</bk-text>
    <bk-drop-target scope="page" accept="Files" effect="copy"
      @drop=${(e: DragEvent) => {
        const names = [...e.dataTransfer!.files].map((f) => f.name).join(", ");
        (e.currentTarget as Element).previousElementSibling!.textContent = `New revision: ${names}`;
      }}>Drop the files to upload a new revision of Quarterly report.</bk-drop-target>
  </bk-stack>`,
};

/** While an accepted drag is over it, a dashed outline marks the whole place to drop. */
export const Receiving: Story = {
  argTypes: { disabled: { control: false } },
  render: () => html`<bk-drop-target accept=${TYPE}>
    <bk-empty-state icon="view-column" heading="This group is empty.">Drop the session to add it.</bk-empty-state>
  </bk-drop-target>`,
  play: async ({ canvasElement }) => {
    const target = canvasElement.querySelector("bk-drop-target")!;
    const dataTransfer = new DataTransfer();
    dataTransfer.setData(TYPE, "Review the design");
    target.dispatchEvent(new DragEvent("dragenter", { dataTransfer, bubbles: true, composed: true, cancelable: true }));
  },
};
