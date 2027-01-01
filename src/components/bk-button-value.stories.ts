import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-button-value.js";
import type { BkButtonValue, ValueStepDetail } from "./bk-button-value.js";
import "./bk-cluster.js";
import "./bk-grid.js";
import "./bk-menu-item.js";
import "./bk-menu.js";

type Args = { label: string; value: string; note: string; size: string; align: string; pressed: boolean; pending: boolean; refused: string; readonly: boolean; disabled: boolean; steppable?: boolean };

const meta = {
  title: "Actions/Button Value",
  component: "bk-button-value",
  args: { label: "Shutter", value: "1/125", note: "", size: "md", align: "start", pressed: false, pending: false, refused: "", readonly: false, disabled: false },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    align: { control: "inline-radio", options: ["start", "center", "end"] },
    steppable: { control: false },
  },
  render: (a) => html`<bk-button-value label=${a.label} value=${a.value} note=${ifDefined(a.note || undefined)} size=${a.size} align=${a.align}
    ?pressed=${a.pressed} ?pending=${a.pending} .refused=${a.refused} ?readonly=${a.readonly} ?disabled=${a.disabled}></bk-button-value>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A value under its name. */
export const Playground: Story = {};

/** The three sizes. */
export const Sizes: Story = {
  render: () => html`<bk-cluster align="end">
    <bk-button-value size="sm" label="Mode" value="Manual"></bk-button-value>
    <bk-button-value label="Mode" value="Manual"></bk-button-value>
    <bk-button-value size="lg" label="Mode" value="Manual"></bk-button-value>
  </bk-cluster>`,
};

/** A value that the device sets itself is `readonly`, with a `note` after the name. */
export const SetByTheDevice: Story = {
  render: () => html`<bk-cluster><bk-button-value label="Shutter" note="Auto" value="1/125" readonly></bk-button-value><bk-button-value label="Aperture" value="f/8" pressed></bk-button-value></bk-cluster>`,
};

/** With `steppable` the mouse wheel on the button changes the value. */
export const Steppable: Story = {
  render: () => {
    const sizes = ["100", "200", "400", "800", "1600", "3200"];
    return html`<bk-button-value label="ISO" value="400" steppable @step=${(e: CustomEvent<ValueStepDetail>) => {
      const button = e.currentTarget as BkButtonValue, to = sizes.indexOf(button.value) + e.detail.steps;
      button.value = sizes[Math.min(sizes.length - 1, Math.max(0, to))];
    }}></bk-button-value>`;
  },
};

/** The device answers later. Turn the wheel, or click: a value on its way has a dotted line, and a short wait shows nothing. The device refuses 3200. */
export const AnswersLater: Story = {
  render: () => {
    const sizes = ["100", "200", "400", "800", "1600", "3200"];
    let real = "800", timer = 0;
    const go = (button: BkButtonValue, steps: number) => {
      const to = sizes.indexOf(button.value) + steps;
      Object.assign(button, { value: sizes[Math.min(sizes.length - 1, Math.max(0, to))], refused: "", pending: true });
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (button.value === "3200") Object.assign(button, { value: real, refused: "3200" });
        real = button.value;
        button.pending = false;
      }, 900);
    };
    return html`<bk-button-value label="ISO" value="800" steppable @click=${(e: Event) => go(e.currentTarget as BkButtonValue, 1)}
      @step=${(e: CustomEvent<ValueStepDetail>) => go(e.currentTarget as BkButtonValue, e.detail.steps)}></bk-button-value>`;
  },
};

/** It opens a menu like every other button. */
export const OpensAMenu: Story = {
  render: () => html`<bk-menu label="Flash"><bk-button-value slot="trigger" label="Flash" value="Off"></bk-button-value>
    <bk-menu-item type="radio" name="flash" checked>Off</bk-menu-item><bk-menu-item type="radio" name="flash">On</bk-menu-item></bk-menu>`,
};

/** The states with the pointer and the keyboard. */
export const States: Story = {
  render: () => html`<bk-cluster>
    <bk-button-value label="Rest" value="1/125"></bk-button-value>
    <bk-button-value label="Hover" value="1/125" data-state="hover"></bk-button-value>
    <bk-button-value label="Active" value="1/125" data-state="active"></bk-button-value>
    <bk-button-value label="Focus" value="1/125" data-state="focus"></bk-button-value>
    <bk-button-value label="Pressed" value="1/125" pressed></bk-button-value>
    <bk-button-value label="Pending" value="1/125" pending></bk-button-value>
    <bk-button-value label="Refused" value="1/125" refused="1/8000"></bk-button-value>
    <bk-button-value label="Read only" value="1/125" readonly></bk-button-value>
    <bk-button-value label="Disabled" value="1/125" disabled></bk-button-value>
  </bk-cluster>`,
};

/** The component tokens change the colours and the sizes. */
export const Tokens: Story = {
  render: () => html`<bk-button-value label="ISO" value="400" pressed style="--bk-button-value-active: var(--bk-warning-text); --bk-button-value-size: var(--bk-type-h1)"></bk-button-value>`,
};
