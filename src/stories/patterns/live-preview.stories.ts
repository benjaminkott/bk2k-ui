import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, render } from "lit";
import "../../components/bk-alert.js";
import "../../components/bk-bar.js";
import "../../components/bk-brand.js";
import "../../components/bk-button.js";
import "../../components/bk-card.js";
import "../../components/bk-grid.js";
import "../../components/bk-icon.js";
import "../../components/bk-input-number.js";
import "../../components/bk-input-text.js";
import "../../components/bk-nav.js";
import "../../components/bk-nav-item.js";
import "../../components/bk-page-header.js";
import "../../components/bk-shell-app.js";
import "../../components/bk-stack.js";
import "../../components/bk-status-dot.js";
import "../../components/bk-surface.js";
import "../../components/bk-switch.js";
import "../../components/bk-text.js";
import "../demo-logos.js";
import { SCREENS, stage, type Screen } from "../stage.js";

type Args = { screen: Screen; backdrop: boolean };

const meta = {
  title: "Patterns/Live Preview",
  parameters: {
    layout: "fullscreen",
    stage: "full",
    docs: {
      description: {
        component: `A form with a preview that follows each input (BUILDING.md, "Form with live preview"). The document scrolls, not a part of the page.

- **Preview.** \`<div data-sticky="always">\` is the first item of a \`<bk-grid ratio reversed align="start">\`. On a wide screen it stays in view at the end. On a narrow screen it stays above the fields, directly below the header.
- **Main action.** \`<bk-bar sticky>\` after the grid, in the same \`bk-stack\`. It stays above the bottom navigation, and stands under the last field at the end.
- **Connection.** A soft \`bk-alert\` with a \`bk-status-dot\` says whether the device is there.
- **Backdrop.** \`--bk-app-bg\` with \`--bk-backdrop-line\` draws calm dots behind all pages.`,
      },
    },
  },
  args: { screen: "full", backdrop: false },
  argTypes: { screen: { control: "inline-radio", options: [...SCREENS] } },
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

function page({ screen, backdrop }: Args) {
  const root = document.createElement("div");
  const label = { title: "Spare keys", detail: "Shelf 4" };
  const set = (key: keyof typeof label) => (e: Event) => { label[key] = (e.target as HTMLInputElement).value; draw(); };
  const draw = () => render(stage(html`<bk-shell-app nav-placement="bottom" class=${backdrop ? "demo-dots" : ""}>
    <bk-brand slot="header" href="#"><bk-icon slot="start" name="demo-tallyway-accent"></bk-icon>Tallyway</bk-brand>
    <bk-nav slot="nav" orientation="horizontal" label="Main">
      <bk-nav-item href="#labels" icon="label" current>Labels</bk-nav-item>
      <bk-nav-item href="#lists" icon="menu">Lists</bk-nav-item>
      <bk-nav-item href="#settings" icon="settings">Settings</bk-nav-item>
    </bk-nav>
    <bk-stack>
      <bk-page-header heading="Edit label" description="The preview follows each input."></bk-page-header>
      <bk-grid ratio="2:3" min="md" align="start" reversed>
        <div data-sticky="always">
          <bk-surface padding="lg" class="demo-center">
            <bk-stack><bk-text variant="h2">${label.title || "Title"}</bk-text><bk-text muted>${label.detail || "Detail"}</bk-text></bk-stack>
          </bk-surface>
        </div>
        <bk-stack>
          <bk-card heading="Content" level="2">
            <bk-stack>
              <bk-input-text label="Title" .value=${label.title} @input=${set("title")}></bk-input-text>
              <bk-input-text label="Detail" .value=${label.detail} @input=${set("detail")}></bk-input-text>
              <bk-input-text label="Note" multiline></bk-input-text>
            </bk-stack>
          </bk-card>
          <bk-card heading="Size" level="2">
            <bk-stack>
              <bk-input-number label="Width in millimetres" value="40" min="10" max="100"></bk-input-number>
              <bk-input-number label="Height in millimetres" value="14" min="10" max="50"></bk-input-number>
              <bk-switch>Turn the label</bk-switch>
            </bk-stack>
          </bk-card>
          <bk-card heading="Print" level="2">
            <bk-stack>
              <bk-input-number label="Copies" value="1" min="1" max="99"></bk-input-number>
              <bk-input-text label="Name of the job" value="Label 1"></bk-input-text>
              <bk-switch>Cut after each label</bk-switch>
            </bk-stack>
          </bk-card>
        </bk-stack>
      </bk-grid>
      <bk-bar sticky>
        <bk-alert variant="soft" tone="success" live><bk-status-dot slot="icon" tone="success"></bk-status-dot>Office printer connected</bk-alert>
        <bk-button slot="end" variant="solid" tone="accent" icon="printer">Print label</bk-button>
      </bk-bar>
    </bk-stack>
  </bk-shell-app>`, screen), root);
  draw();
  return root;
}

/** Change the title: the preview follows. Scroll the page: the preview and the main action stay in view. */
export const Playground: Story = { render: page };

/** On a phone the preview stays above the fields, and the action stays above the bottom navigation. */
export const Mobile: Story = { args: { screen: "phone" }, render: page };

/** Calm dots behind all pages: `--bk-app-bg` with a pattern in `--bk-backdrop-line` over the page colour. */
export const Backdrop: Story = { args: { backdrop: true }, render: page };
