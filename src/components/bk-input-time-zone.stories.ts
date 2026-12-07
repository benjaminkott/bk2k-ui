import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-input-time-zone.js";
import "./bk-grid.js";

type Args = { label: string; hint: string; error: string; value: string; locale: string; size: string; required: boolean; disabled: boolean; readonly: boolean; max?: number; debounce?: number; enterKeyHint?: string; emptyText?: string; separators?: string };

const meta = {
  title: "Forms/Input Time Zone",
  component: "bk-input-time-zone",
  parameters: { width: "sm" },
  args: { label: "Time zone", hint: "Type a city, a name or an offset.", error: "", value: "Europe/Berlin", locale: "en-GB", size: "md", required: false, disabled: false, readonly: false },
  argTypes: {
    max: { control: false }, debounce: { control: false }, separators: { control: false }, enterKeyHint: { control: false }, emptyText: { control: false }, size: { control: "inline-radio", options: ["sm", "md", "lg"] }, locale: { control: "select", options: ["en-GB", "en-US", "de-DE", "fr-FR", "ja-JP"] } },
  render: (a) => html`<bk-input-time-zone name="tz" label=${a.label} hint=${a.hint} error=${ifDefined(a.error || undefined)} value=${a.value}
    locale=${a.locale} size=${a.size} ?required=${a.required} ?disabled=${a.disabled} ?readonly=${a.readonly}></bk-input-time-zone>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A combobox of the time zones of the browser. Each option shows its offset and the time there. */
export const Playground: Story = {};

/** Without a `value` the field starts with the zone of the browser. */
export const BrowserZone: Story = {
  name: "Browser zone",
  render: () => html`<bk-input-time-zone label="Time zone" hint="The zone of this browser."></bk-input-time-zone>`,
};

/** Sizes, a required field, an error and a disabled field. */
export const States: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-grid min="240px" class="demo-grid-start">
    <bk-input-time-zone label="Default" value="Asia/Tokyo"></bk-input-time-zone>
    <bk-input-time-zone label="Small" size="sm" value="Asia/Tokyo"></bk-input-time-zone>
    <bk-input-time-zone label="Required" required value=""></bk-input-time-zone>
    <bk-input-time-zone label="Invalid" error="Pick a zone for the meeting." value="UTC"></bk-input-time-zone>
    <bk-input-time-zone label="Disabled" disabled value="UTC"></bk-input-time-zone>
  </bk-grid>`,
};

/** The zone names, offsets and times follow `locale`, else the language of the page. */
export const Localized: Story = {
  render: () => html`<div lang="de"><bk-input-time-zone label="Zeitzone" value="Europe/Berlin" locale="de-DE" hint="Stadt, Name oder Abweichung eingeben."></bk-input-time-zone></div>`,
};
