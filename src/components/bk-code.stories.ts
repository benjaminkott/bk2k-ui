import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-code.js";
import "./bk-button.js";
import "./bk-stack.js";

type Args = { variant: string; language: string; heading: string; tone: string; wrap: boolean; copyable: boolean; verbatim: boolean; highlight?: string; level?: number; startLine?: number; ansi?: boolean };

const sample = `import { toast } from "@bk2k/ui";

export async function save(form: HTMLFormElement) {
  const response = await fetch(form.action, { method: "post", body: new FormData(form) });
  toast(response.ok ? "Saved" : "Could not save the changes, the server answered with an error", { tone: response.ok ? "success" : "danger" });
}`;

const meta = {
  title: "Display/Code",
  component: "bk-code",
  args: { variant: "block", language: "TypeScript", heading: "", tone: "neutral", wrap: false, copyable: true },
  argTypes: {
    variant: { control: "inline-radio", options: ["block", "terminal", "plain"] }, tone: { control: "inline-radio", options: ["neutral", "danger"] }, verbatim: { control: false },
    level: { control: false }, startLine: { control: false }, ansi: { control: false }, highlight: { control: false },
  },
  parameters: { width: "lg" },
  render: (a) => html`<bk-code variant=${a.variant} language=${a.language} heading=${a.heading} tone=${a.tone} ?wrap=${a.wrap} ?copyable=${a.copyable}>${sample}</bk-code>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** A one-line command: without `language` the copy button sits in the corner. */
export const Command: Story = {
  render: () => html`<bk-code copyable>npm install @bk2k/ui</bk-code>`,
};

/** `variant="terminal"` is dark in both themes, like a real terminal. */
export const Terminal: Story = {
  render: () => html`<bk-code variant="terminal" copyable>
    $ make check
    tsc --noEmit
    vitest run
     ✓ src/components/bk-code.test.ts (4 tests)
     ✓ src/components/bk-tree.test.ts (9 tests)
    Test Files  2 passed (2)
  </bk-code>`,
};

/** `variant="plain"` has no background, no border and no inline padding: the output of a task in a list (`bk-tasks-item`). */
export const Plain: Story = {
  render: () => html`<bk-code variant="plain" line-numbers>
    Current runner version: 2.338.2
    Prepare workflow directory
    Download action repository actions/checkout
    Complete job name: Build
  </bk-code>`,
};

/** `label` is a caption in the header ("Command", "Result"); `tone="danger"` marks output that failed. */
const highlightedTs = [
  `<span class="hljs-keyword">import</span> { html } <span class="hljs-keyword">from</span> <span class="hljs-string">"lit"</span>;`,
  ``,
  `<span class="hljs-comment">// The app highlights, the block shows it.</span>`,
  `<span class="hljs-keyword">export</span> <span class="hljs-keyword">function</span> <span class="hljs-title">greet</span>(name: <span class="hljs-built_in">string</span>, times = <span class="hljs-number">2</span>) {`,
  `  <span class="hljs-keyword">return</span> html\`&lt;p&gt;<span class="hljs-string">Hello</span> \${name}&lt;/p&gt;\`;`,
  `}`,
].join("\n");

const highlightedYaml = [
  `<span class="hljs-attr">name:</span> <span class="hljs-string">Deploy</span>`,
  `<span class="hljs-attr">on:</span>`,
  `  <span class="hljs-attr">push:</span>`,
  `    <span class="hljs-attr">branches:</span> [<span class="hljs-string">main</span>]`,
  `<span class="hljs-attr">jobs:</span>`,
  `  <span class="hljs-attr">build:</span>`,
  `    <span class="hljs-attr">runs-on:</span> <span class="hljs-string">ubuntu-latest</span> <span class="hljs-comment"># one runner</span>`,
].join("\n");

/**
 * Highlighted code: the app runs its highlighter and sets `html` to the result (the class names of highlight.js).
 * The colours are tokens that follow the theme, also on the dark terminal. Copy gives the plain text.
 */
export const Highlighted: Story = {
  argTypes: { variant: { control: false }, language: { control: false }, heading: { control: false }, tone: { control: false }, wrap: { control: false }, copyable: { control: false } },
  render: () => html`<bk-stack>
    <bk-code language="TypeScript" copyable .html=${highlightedTs}></bk-code>
    <bk-code language="YAML" copyable .html=${highlightedYaml}></bk-code>
    <bk-code variant="terminal" language="YAML" .html=${highlightedYaml}></bk-code>
  </bk-stack>`,
};

/** `heading` captions a block ("Command", "Result"); `tone="danger"` marks output that failed. */
export const HeadingAndTone: Story = {
  name: "Heading and tone",
  render: () => html`<bk-stack>
    <bk-code heading="Command" wrap>$ npm test</bk-code>
    <bk-code heading="Add a language or change wording" language="ts" copyable>document.documentElement.lang = "fr";</bk-code>
    <bk-code heading="Result" tone="danger" wrap>FAIL src/api.test.ts › saves the form
Expected 200, received 500</bk-code>
  </bk-stack>`,
};

/** `verbatim` shows output as it is: the blank first line and the shared indentation stay. */
export const Verbatim: Story = {
  render: () => html`<bk-stack>
    <bk-code heading="Default">${"\n    indented\n      more"}</bk-code>
    <bk-code heading="Verbatim" verbatim>${"\n    indented\n      more"}</bk-code>
  </bk-stack>`,
};

/** `wrap` breaks long lines instead of scrolling sideways. */
export const Wrap: Story = {
  render: () => html`<bk-stack>
    <bk-code language="TypeScript">${sample}</bk-code>
    <bk-code language="TypeScript" wrap>${sample}</bk-code>
  </bk-stack>`,
};

/** `--bk-code-max-height` caps the height; the block scrolls. */
export const MaxHeight: Story = {
  name: "Max height",
  render: () => html`<bk-code language="Log" style="--bk-code-max-height: 10rem">${Array.from({ length: 30 }, (_, i) => `[12:00:${String(i).padStart(2, "0")}] request ${i + 1} served in ${20 + ((i * 7) % 40)} ms`).join("\n")}</bk-code>`,
};

/** `live`: growing output keeps its end in view, like `tail -f`, until the reader scrolls up. */
export const Live: Story = {
  render: () => html`<bk-code variant="terminal" live wrap style="--bk-code-max-height: 10rem">${Array.from({ length: 30 }, (_, i) => `[12:00:${String(i).padStart(2, "0")}] rebuilt in ${80 + ((i * 13) % 90)} ms`).join("\n")}</bk-code>`,
};

/**
 * A file header and lines: `heading` is the file name (long names wrap), the `actions` slot puts
 * buttons in the header. `line-numbers` from `start-line`; `highlight` marks lines. A selection and the copy button
 * take the code without the numbers.
 */
export const LinesAndHeader: Story = {
  name: "Lines and header",
  render: () => html`<bk-code language="TypeScript" heading="src/features/orders/components/checkout/main.ts" line-numbers start-line="11" highlight="12-13" copyable>
    const total = sum(items);
    const tax = total * rate;
    submit(total, tax);
    log("submitted");
    <bk-button slot="actions" variant="ghost" size="sm" icon="external" label="Open the file"></bk-button>
  </bk-code>`,
};

/** `ansi` reads terminal output with escape codes: colours show in the text colours of the tones, other codes go. The copy button copies plain text. */
export const Ansi: Story = {
  name: "ANSI colours",
  render: () => html`<bk-code variant="terminal" ansi verbatim copyable>${"$ make check\n\x1b[32m✓\x1b[0m typecheck\n\x1b[32m✓\x1b[0m 412 tests \x1b[2m(3.9 s)\x1b[0m\n\x1b[33m!\x1b[0m 2 warnings\n\x1b[1;31m✗\x1b[0m build: \x1b[31mcannot find module ./bk-chart.js\x1b[0m\n\x1b[36minfo\x1b[0m see \x1b[4m.run/build.log\x1b[0m"}</bk-code>`,
};


/** A click that meets a refused clipboard: the browser rejects the copy for the next two seconds. */
const blockClipboard = {
  capture: true,
  handleEvent() {
    const write = navigator.clipboard.writeText;
    const exec = document.execCommand;
    navigator.clipboard.writeText = () => Promise.reject(new Error("The clipboard is blocked."));
    document.execCommand = () => false;
    setTimeout(() => {
      navigator.clipboard.writeText = write;
      document.execCommand = exec;
    }, 500);
  },
};

/**
 * When the browser refuses the copy, the block fires a cancelable `copyfailed`, and a dialog shows the code for a copy by
 * hand. Click the button: the story blocks the clipboard. A listener that cancels `copyfailed` gets the error mark in the
 * danger tone instead (the second block).
 */
export const CopyFailed: Story = {
  name: "Copy failed",
  render: () => html`<bk-stack>
    <bk-code copyable @click=${blockClipboard}>npm install @bk2k/ui</bk-code>
    <bk-code copyable @click=${blockClipboard} @copyfailed=${(e: Event) => e.preventDefault()}>npm install @bk2k/ui</bk-code>
  </bk-stack>`,
};

/** The copy button under the pointer, pressed and with keyboard focus; then the code block with keyboard focus, where the keyboard scrolls it. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-code copyable>npm install</bk-code>
    <bk-code copyable data-state="hover" data-state-part="button[part='control']">npm install</bk-code>
    <bk-code copyable data-state="active" data-state-part="button[part='control']">npm install</bk-code>
    <bk-code copyable data-state="focus" data-state-part="button[part='control']">npm install</bk-code>
    <bk-code data-state="focus" data-state-part="pre">npm install</bk-code>
  </bk-stack>`,
};
