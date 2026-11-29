import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing, render } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "../../components/bk-button.js";
import "../../components/bk-card.js";
import "../../components/bk-chip.js";
import "../../components/bk-cluster.js";
import "../../components/bk-input-text.js";
import "../../components/bk-stack.js";
import "../../components/bk-steps.js";
import "../../components/bk-steps-item.js";

const meta = {
  title: "Patterns/Steps",
  parameters: {
    width: "lg",
    docs: {
      description: {
        component: `Steps that the user can open. One element, three uses:

- **Wizard.** A row of steps above a form. A done step is a link back. A step that is not ready waits (\`disabled\`). The app listens to the cancelable \`select\` event and calls \`preventDefault()\` while the form is invalid.
- **Task list.** A vertical list. Each task has a status text in \`end\` and opens its page.
- **Path.** The stages of a record (Lead, Qualified, Won). The current stage is \`aria-current="step"\`.`,
      },
    },
  },
} satisfies Meta;
export default meta;

const STEPS = ["Account", "Address", "Review"];

/** A wizard: the done step goes back, the next step waits until the street is filled in (`select` is cancelable). */
export const Wizard: StoryObj = {
  render: () => {
    const root = document.createElement("div");
    let current = 0;
    let street = "";
    const ready = (step: number) => step !== 1 || street.trim().length > 0;
    const go = (to: number) => {
      if (to < 0 || to >= STEPS.length || (to > current && !(to === current + 1 && ready(current)))) return;
      current = to;
      draw();
    };
    const draw = () => render(html`<bk-card heading=${STEPS[current]}>
      <bk-stack>
        <bk-steps label="Checkout" orientation="horizontal" @select=${(e: CustomEvent<{ position: number }>) => { e.preventDefault(); go(e.detail.position - 1); }}>
          ${STEPS.map((name, i) => html`<bk-steps-item heading=${name} selectable state=${i < current ? "done" : i === current ? "current" : "pending"}
            ?disabled=${i > current && !(i === current + 1 && ready(current))}></bk-steps-item>`)}
        </bk-steps>
        ${current === 1 ? html`<bk-input-text label="Street" .value=${street} @input=${(e: Event) => { street = (e.target as HTMLInputElement).value; draw(); }}></bk-input-text>` : nothing}
      </bk-stack>
      <bk-cluster slot="footer">
        <bk-button variant="ghost" ?disabled=${current === 0} @click=${() => go(current - 1)}>Back</bk-button>
        <bk-button variant="solid" tone="accent" ?disabled=${current === STEPS.length - 1 || !ready(current)} @click=${() => go(current + 1)}>Next</bk-button>
      </bk-cluster>
    </bk-card>`, root);
    draw();
    return root;
  },
};

const TASKS = [
  { name: "Check your answers", status: "Completed", state: "done", tone: "success" },
  { name: "Upload documents", status: "In progress", state: "current", tone: "info" },
  { name: "Add a payment method", status: "Not started", state: "pending", tone: "neutral" },
  { name: "Submit the application", status: "Cannot start yet", state: "pending", tone: "neutral", disabled: true },
] as const;

/** A task list: vertical steps, each with a status in `end`; a task that cannot start yet is disabled. */
export const TaskList: StoryObj = {
  parameters: { width: "md" },
  render: () => html`<bk-card heading="Application: 2 of 4 tasks started">
    <bk-steps label="Tasks">
      ${TASKS.map((t) => html`<bk-steps-item heading=${t.name} state=${t.state} href=${ifDefined("disabled" in t ? undefined : "#" + t.name.toLowerCase().replace(/\W+/g, "-"))}
        ?disabled=${"disabled" in t}>
        <bk-chip slot="end" size="sm" tone=${t.tone}>${t.status}</bk-chip>
      </bk-steps-item>`)}
    </bk-steps>
  </bk-card>`,
};

/** A path: the stages of a record, read as a row; the current stage is the step the record is in. */
export const Path: StoryObj = {
  render: () => html`<bk-steps label="Stage" orientation="horizontal">
    <bk-steps-item state="done" heading="Lead" selectable></bk-steps-item>
    <bk-steps-item state="done" heading="Qualified" selectable></bk-steps-item>
    <bk-steps-item state="current" heading="Proposal" selectable></bk-steps-item>
    <bk-steps-item heading="Won" selectable></bk-steps-item>
  </bk-steps>`,
};
