import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, render, type TemplateResult } from "lit";
import "../../components/bk-alert.js";
import "../../components/bk-button.js";
import "../../components/bk-card.js";
import "../../components/bk-cluster.js";
import "../../components/bk-progress.js";
import "../../components/bk-skeleton.js";
import "../../components/bk-stack.js";
import "../../components/bk-stat.js";
import "../../components/bk-stat-group.js";

type Phase = "computing" | "slow" | "failed" | "ready";
const phases: Phase[] = ["computing", "slow", "failed", "ready"];

const meta = {
  title: "Patterns/Computing Data",
  parameters: {
    docs: {
      description: {
        component: `The server computes the data when the page asks for it. The first answer says \`{ computing: true }\`. The page shows a placeholder in the shape of the result and asks again until the data is there.

The pattern uses existing elements: \`bk-skeleton\`, \`bk-progress\`, \`bk-alert\`, \`bk-button\` and \`aria-busy\`. The texts belong to the app. The recipe is in BUILDING.md, "Data that the server computes".

The demo steps through the phases with a button. It starts no timer.`,
      },
    },
  },
} satisfies Meta;
export default meta;

const shape = () => html`<bk-stat-group>
  <bk-skeleton variant="block" size="sm"></bk-skeleton>
  <bk-skeleton variant="block" size="sm"></bk-skeleton>
  <bk-skeleton variant="block" size="sm"></bk-skeleton>
</bk-stat-group>`;

const body = (phase: Phase, retry: () => void): TemplateResult => {
  if (phase === "ready")
    return html`<bk-stat-group divided>
      <bk-stat label="Visits" value="12840"></bk-stat>
      <bk-stat label="Signups" value="318"></bk-stat>
      <bk-stat label="Conversion" value="2.5%"></bk-stat>
    </bk-stat-group>`;
  if (phase === "failed")
    return html`<bk-alert tone="danger" heading="Cannot calculate the figures">
      The calculation took too long. Your data is safe.
      <bk-button slot="actions" size="sm" icon="refresh" @click=${retry}>Try again</bk-button>
    </bk-alert>`;
  return html`<bk-stack>
    ${shape()}
    ${phase === "computing"
      ? html`<bk-progress label="Progress of the calculation" value="35" show-value>Calculating the figures. This can take a minute.</bk-progress>`
      : html`<bk-progress label="Progress of the calculation">Still calculating. You can leave this page. The figures are here when you come back.</bk-progress>`}
  </bk-stack>`;
};

const status: Record<Phase, string> = {
  computing: "",
  slow: "",
  failed: "",
  ready: "The figures are ready.",
};

function demo(start: Phase) {
  const host = document.createElement("div");
  let phase = start;
  const draw = () => {
    const next = phases[(phases.indexOf(phase) + 1) % phases.length];
    render(
      html`<bk-card heading="Traffic" level="2" aria-busy=${phase === "computing" || phase === "slow" ? "true" : "false"}>
        <bk-stack>
          ${body(phase, () => { phase = "computing"; draw(); })}
          <span role="status" class="demo-sr-only">${status[phase]}</span>
        </bk-stack>
        <bk-button slot="footer" size="sm" @click=${() => { phase = next; draw(); }}>Show next phase: ${next}</bk-button>
      </bk-card>`,
      host,
    );
  };
  draw();
  return host;
}

/** The phases in order. Click the button to step through them. */
export const Playground: StoryObj<{ phase: Phase }> = {
  args: { phase: "computing" },
  argTypes: { phase: { control: "inline-radio", options: phases } },
  parameters: { width: "lg" },
  render: (args) => demo(args.phase),
};

/** The server answers `{ computing: true }`. The placeholder has the shape of the result and a note says what happens. */
export const Computing: StoryObj = { parameters: { width: "lg" }, render: () => demo("computing") };

/** After some time the note is calmer and says that the user can leave and come back. */
export const Slow: StoryObj = { parameters: { width: "lg" }, render: () => demo("slow") };

/** The app gives up after the timeout. The alert says what happened and offers to try again. */
export const Failed: StoryObj = { parameters: { width: "lg" }, render: () => demo("failed") };

/** The data is there. The region is not busy, and a live region says it once. */
export const Ready: StoryObj = { parameters: { width: "lg" }, render: () => demo("ready") };
