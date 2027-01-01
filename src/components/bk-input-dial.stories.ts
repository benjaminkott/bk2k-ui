import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-button.js";
import "./bk-button-value.js";
import "./bk-cluster.js";
import "./bk-grid.js";
import "./bk-input-dial.js";
import type { BkInputDial, DialOption } from "./bk-input-dial.js";
import "./bk-stack.js";

const SPEEDS: DialOption[] = [30, 40, 50, 60, 80, 100, 125, 160, 200, 250, 320, 400, 500, 640, 800, 1000].map((n, i) => ({ value: `1/${n}`, major: i % 3 === 0 }));
const TEMPERATURES: DialOption[] = Array.from({ length: 23 }, (_, i) => 2800 + i * 200)
  .map((k) => ({ value: String(k), label: `${k} K`, major: k % 1000 === 0, color: `color-mix(in oklab, var(--bk-info-solid) ${Math.round(((7200 - k) / 4400) * 100)}%, var(--bk-warning-solid))` }));
const MODES: DialOption[] = ["Single", "Zone", "Face"].map((value) => ({ value, major: true }));

type Args = { label: string; hint: string; value: string; size: string; pending: boolean; refused: string; disabled: boolean };

const meta = {
  title: "Forms/Input Dial",
  component: "bk-input-dial",
  parameters: { width: "sm" },
  args: { label: "Shutter", hint: "", value: "1/125", size: "md", pending: false, refused: "", disabled: false },
  argTypes: {
    refused: { control: "select", options: ["", ...SPEEDS.map((o) => o.value)] },
    value: { control: "select", options: SPEEDS.map((o) => o.value) },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
  render: (a) => html`<bk-input-dial label=${a.label} hint=${a.hint} .options=${SPEEDS} .value=${a.value} size=${a.size} ?pending=${a.pending} .refused=${a.refused} ?disabled=${a.disabled}></bk-input-dial>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Drag the strip, press a value or use the arrow keys. */
export const Playground: Story = {};

/** The three heights. */
export const Sizes: Story = {
  render: () => html`<bk-stack>
    <bk-input-dial size="sm" label="Small" .options=${SPEEDS} value="1/60"></bk-input-dial>
    <bk-input-dial label="Medium" .options=${SPEEDS} value="1/125"></bk-input-dial>
    <bk-input-dial size="lg" label="Large" .options=${SPEEDS} value="1/250"></bk-input-dial>
  </bk-stack>`,
};

/** A device answers later. A value on its way has a dotted line. A value that the device refused is struck through, and the old one stays. */
export const AnswersLater: Story = {
  render: () => html`<bk-stack>
    <bk-input-dial label="On its way" .options=${SPEEDS} value="1/125" pending></bk-input-dial>
    <bk-input-dial label="Refused" .options=${SPEEDS} value="1/125" refused="1/160"></bk-input-dial>
  </bk-stack>`,
};

/** With a `color` for each value, a line shows how the values run from one colour to the other. */
export const ColouredValues: Story = {
  render: () => html`<bk-input-dial label="White balance" .options=${TEMPERATURES} value="5200"></bk-input-dial>`,
};

/** A list with a few names. */
export const FewValues: Story = {
  render: () => html`<bk-input-dial label="Focus" .options=${MODES} value="Zone"></bk-input-dial>`,
};

/** One dial for several values: a row of `<bk-button-value>` chooses which one it changes. */
export const WithValueButtons: Story = {
  render: () => {
    const values: Record<string, { options: DialOption[]; value: string }> = {
      Shutter: { options: SPEEDS, value: "1/125" }, White: { options: TEMPERATURES, value: "5200" }, Focus: { options: MODES, value: "Single" },
    };
    const text = (k: string) => values[k].options.find((o) => o.value === values[k].value)?.label ?? values[k].value;
    const choose = (e: Event) => {
      const button = (e.target as Element).closest("bk-button-value");
      if (!button) return;
      const root = button.closest("bk-stack")!, dial = root.querySelector<BkInputDial>("bk-input-dial")!;
      root.querySelectorAll("bk-button-value").forEach((b) => (b.pressed = b === button));
      Object.assign(dial, values[button.dataset.key!], { ariaLabel: button.label });
    };
    const turn = (e: Event) => {
      const button = (e.target as Element).closest("bk-stack")!.querySelector<HTMLElement & { value: string }>("bk-button-value[pressed]")!;
      values[button.dataset.key!].value = (e.target as BkInputDial).value;
      button.value = text(button.dataset.key!);
    };
    return html`<bk-stack>
      <bk-grid min="2xs" @click=${choose}>${Object.keys(values).map((k, i) => html`<bk-button-value data-key=${k} label=${k === "White" ? "White balance" : k} value=${text(k)} ?pressed=${i === 0}></bk-button-value>`)}</bk-grid>
      <bk-input-dial aria-label="Shutter" .options=${SPEEDS} value="1/125" @input=${turn}></bk-input-dial>
    </bk-stack>`;
  },
};

/** Keyboard focus and the disabled dial. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-input-dial label="Rest" .options=${SPEEDS} value="1/125"></bk-input-dial>
    <bk-input-dial label="Focus" data-state="focus" data-state-part="[role=slider]" .options=${SPEEDS} value="1/125"></bk-input-dial>
    <bk-input-dial label="Disabled" disabled .options=${SPEEDS} value="1/125"></bk-input-dial>
  </bk-stack>`,
};

/** The dial submits its value with the form and resets to its `value` attribute. */
export const InAForm: Story = {
  render: () => html`<form @submit=${(e: Event) => e.preventDefault()}><bk-stack>
    <bk-input-dial name="shutter" label="Shutter" hint="Shorter times stop a movement." .options=${SPEEDS} value="1/125"></bk-input-dial>
    <bk-cluster><bk-button type="submit" variant="solid" tone="accent">Save</bk-button><bk-button type="reset">Reset</bk-button></bk-cluster>
  </bk-stack></form>`,
};

/** The component tokens change the colours, the distance of the values and the height. */
export const Tokens: Story = {
  render: () => html`<bk-input-dial label="Shutter" .options=${SPEEDS} value="1/125"
    style="--bk-input-dial-active: var(--bk-warning-text); --bk-input-dial-step: calc(2 * var(--bk-space-10)); --bk-input-dial-bg: var(--bk-surface-2)"></bk-input-dial>`,
};
