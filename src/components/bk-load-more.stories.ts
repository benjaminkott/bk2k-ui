import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-load-more.js";
import "./bk-stack.js";

type Args = { count: number; total?: number; loading: boolean; complete: boolean; auto: boolean; error?: string; label?: string };

const meta = {
  title: "Navigation/Load More",
  component: "bk-load-more",
  args: { count: 48, total: 120, loading: false, complete: false, auto: false },
  argTypes: { auto: { control: false } },
  parameters: { width: "md" },
  render: (a) => html`<bk-load-more count=${a.count} total=${ifDefined(a.total)} ?loading=${a.loading} ?complete=${a.complete} error=${ifDefined(a.error || undefined)} label=${ifDefined(a.label || undefined)}></bk-load-more>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** The end of a grid or a list that loads in parts. The pattern `Patterns/Progress` shows it with a grid of pictures. */
export const Playground: Story = {};

/** Loading, an unknown total, an error and the end. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-load-more count="48" total="120" loading></bk-load-more>
    <bk-load-more count="48" label="Older messages"></bk-load-more>
    <bk-load-more count="48" total="120" error="Cannot load the next pictures. Check your connection."></bk-load-more>
    <bk-load-more count="120" total="120"></bk-load-more>
  </bk-stack>`,
};

/** In German, with the numbers of the locale. */
export const Localized: Story = { render: () => html`<div lang="de"><bk-load-more count="1200" total="4800"></bk-load-more></div>` };
