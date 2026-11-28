import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-drop-target.js";
import type { BkDropTarget } from "./bk-drop-target.js";
import "./bk-chip.js";
import "./bk-empty-state.js";
import "./bk-stack.js";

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
