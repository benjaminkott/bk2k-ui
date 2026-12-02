import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-code-stack.js";
import "./bk-stack.js";
import "./bk-message-tool.js";

type Args = { trace: string; internal: string; copyable: boolean; error?: string };

const jsTrace = `TypeError: Cannot read properties of undefined (reading 'id')
    at saveOrder (src/orders/save.ts:12:18)
    at submit (src/orders/form.ts:40:3)
    at callHandler (node_modules/framework/dist/events.js:118:9)
    at dispatch (node_modules/framework/dist/events.js:76:5)
    at flush (node_modules/framework/dist/scheduler.js:210:7)
    at processTicksAndRejections (node:internal/process/task_queues:95:5)`;

const pyTrace = `Traceback (most recent call last):
  File "/app/orders/views.py", line 31, in create
    order = save(form)
  File "/usr/lib/python3.12/site-packages/framework/db.py", line 88, in save
    raise IntegrityError(msg)
IntegrityError: duplicate key value violates unique constraint "orders_pkey"`;

const meta = {
  title: "Display/Code Stack",
  component: "bk-code-stack",
  parameters: { width: "xl" },
  args: { trace: jsTrace, internal: "", copyable: true },
  argTypes: { trace: { control: "text" }, error: { control: false } },
  render: (a) => html`<bk-code-stack .trace=${a.trace} internal=${a.internal || undefined} ?copyable=${a.copyable}></bk-code-stack>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** The error, the frames of the app's own code, and the library frames folded into one line. */
export const Playground: Story = {};

/** A Python traceback: each frame keeps its code line. */
export const Python: Story = {
  render: () => html`<bk-code-stack copyable .trace=${pyTrace}></bk-code-stack>`,
};

/** The copy button at rest, under the pointer, pressed and with keyboard focus. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-code-stack .trace=${jsTrace} copyable></bk-code-stack>
    <bk-code-stack .trace=${jsTrace} copyable data-state="hover" data-state-part="button[part='control']"></bk-code-stack>
    <bk-code-stack .trace=${jsTrace} copyable data-state="active" data-state-part="button[part='control']"></bk-code-stack>
    <bk-code-stack .trace=${jsTrace} copyable data-state="focus" data-state-part="button[part='control']"></bk-code-stack>
  </bk-stack>`,
};

/** The result of a tool call that failed. */
export const InAToolCall: Story = {
  render: () => html`<bk-message-tool name="run_tests" state="error"><bk-code-stack slot="output" copyable .trace=${jsTrace}></bk-code-stack></bk-message-tool>`,
};
