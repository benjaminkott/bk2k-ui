import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-attachment.js";
import "./bk-cluster.js";
import "./bk-composer.js";
import "./bk-button.js";
import "./bk-stack.js";
import "./bk-text.js";

type Args = { name: string; image: boolean; state: string; error: string; progress?: number; retryable?: boolean };

/** A small demo picture as a data URL: a sky and a hill. */
const photo = (hue: number) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100" width="160" height="100">
  <rect width="160" height="100" fill="hsl(${hue} 70% 78%)"/><circle cx="118" cy="30" r="12" fill="hsl(${hue + 50} 95% 92%)"/>
  <path d="M0 78 Q40 46 80 70 T160 60 V100 H0Z" fill="hsl(${hue + 180} 35% 38%)"/></svg>`)}`;

const meta = {
  title: "Conversation/Attachment",
  component: "bk-attachment",
  args: { name: "screenshot.png", image: true, state: "", error: "" },
  argTypes: {
    image: { description: "Demo: set `src` to a picture (thumbnail) or leave it empty (file)." },
    state: { control: "inline-radio", options: ["", "uploading", "failed"] },
    progress: { control: false },
    retryable: { control: false },
  },
  render: (a) => html`<bk-attachment name=${a.name} src=${a.image ? photo(200) : ""} state=${a.state} error=${a.error}></bk-attachment>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A file attachment; change its kind and state with the controls. */
export const Playground: Story = {};

/** An image is a thumbnail, any other file its icon and name; a long name ends in an ellipsis. */
export const ImagesAndFiles: Story = {
  name: "Images and files",
  render: () => html`<bk-cluster>
    <bk-attachment name="landscape.png" src=${photo(200)}></bk-attachment>
    <bk-attachment name="sunset.jpg" src=${photo(20)}></bk-attachment>
    <bk-attachment name="notes.md"></bk-attachment>
    <bk-attachment name="a-very-long-file-name-from-the-export-2026-11-19.csv"></bk-attachment>
  </bk-cluster>`,
};

/** `progress` (0 to 1) replaces the spinner with a bar along the bottom edge and the percentage; `retryable` adds a retry button to a failed file. */
export const UploadProgress: Story = {
  name: "Upload progress",
  render: () => html`<bk-cluster>
    <bk-attachment name="report.pdf" state="uploading" progress="0.35"></bk-attachment>
    <bk-attachment name="landscape.png" src=${photo(200)} state="uploading" progress="0.7"></bk-attachment>
    <bk-attachment name="backup.zip" state="failed" error="The connection was lost." retryable></bk-attachment>
  </bk-cluster>`,
};

/** While it uploads the tile is veiled with a spinner; a failed one has the danger border, the error is its tooltip. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-cluster>
      <bk-attachment name="landscape.png" src=${photo(200)} state="uploading"></bk-attachment>
      <bk-attachment name="report.pdf" state="uploading"></bk-attachment>
      <bk-attachment name="huge.mov" src=${photo(300)} state="failed" error="The file is larger than 20 MB."></bk-attachment>
      <bk-attachment name="secret.key" state="failed" error="This kind of file can't be attached."></bk-attachment>
    </bk-cluster>
    <bk-cluster>
      <bk-attachment data-state="hover" data-state-part=".thumb" name="Hover" src=${photo(200)}></bk-attachment>
      <bk-attachment data-state="active" data-state-part=".thumb" name="Pressed" src=${photo(200)}></bk-attachment>
      <bk-attachment data-state="focus" data-state-part=".thumb" name="Focus" src=${photo(200)}></bk-attachment>
    </bk-cluster>
  </bk-stack>`,
};

/** In a composer: the attachments in its `header` slot, above the field. */
export const InAComposer: Story = {
  name: "In a composer",
  parameters: { width: "lg" },
  render: () => html`<bk-composer placeholder="Write a message…" attached>
    <bk-cluster slot="header">
      <bk-attachment name="landscape.png" src=${photo(200)}></bk-attachment>
      <bk-attachment name="notes.md"></bk-attachment>
    </bk-cluster>
    <bk-button variant="ghost" slot="start" icon="attach-file" label="Attach files"></bk-button>
  </bk-composer>`,
};
