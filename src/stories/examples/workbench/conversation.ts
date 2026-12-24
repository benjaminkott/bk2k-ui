import { html, nothing } from "lit";
import { demoLogo } from "../../demo-logos/mark.js";
import { toast } from "../../../components/bk-toast-group.js";
import type { BkButton } from "../../../components/bk-button.js";
import type { BkSplit } from "../../../components/bk-split.js";
import { picture } from "../data.js";
import { activity, changes, e2eOutput, filesRead, minutesAgo, models, plan, replyCause, replyDiscount, replyFixed, tasks, today, unitTests, type Task } from "./data.js";
import "../../../components/bk-attachment.js";
import "../../../components/bk-bar.js";
import "../../../components/bk-button.js";
import "../../../components/bk-card.js";
import "../../../components/bk-chip.js";
import "../../../components/bk-cluster.js";
import "../../../components/bk-code.js";
import "../../../components/bk-code-diff.js";
import "../../../components/bk-composer.js";
import "../../../components/bk-disclosure.js";
import "../../../components/bk-divider.js";
import "../../../components/bk-facts.js";
import "../../../components/bk-facts-item.js";
import "../../../components/bk-icon.js";
import "../../../components/bk-lines.js";
import "../../../components/bk-logo.js";
import "../../../components/bk-menu.js";
import "../../../components/bk-menu-divider.js";
import "../../../components/bk-menu-item.js";
import "../../../components/bk-menu-label.js";
import "../../../components/bk-message.js";
import "../../../components/bk-message-list.js";
import "../../../components/bk-meter.js";
import "../../../components/bk-pane.js";
import "../../../components/bk-panel.js";
import "../../../components/bk-prose.js";
import "../../../components/bk-spinner.js";
import "../../../components/bk-split.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-steps.js";
import "../../../components/bk-steps-item.js";
import "../../../components/bk-text.js";
import "../../../components/bk-time-relative.js";
import "../../../components/bk-timeline.js";
import "../../../components/bk-timeline-item.js";
import "../../../components/bk-tree.js";
import "../../../components/bk-tree-item.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/alt-route.js";
import "../../../icons/set/archive.js";
import "../../../icons/set/attach-file.js";
import "../../../icons/set/check.js";
import "../../../icons/set/check-circle.js";
import "../../../icons/set/chevron-down.js";
import "../../../icons/set/close.js";
import "../../../icons/set/copy.js";
import "../../../icons/set/delete.js";
import "../../../icons/set/description.js";
import "../../../icons/set/edit.js";
import "../../../icons/set/edit-note.js";
import "../../../icons/set/external.js";
import "../../../icons/set/folder-open.js";
import "../../../icons/set/help.js";
import "../../../icons/set/lock.js";
import "../../../icons/set/lock-open.js";
import "../../../icons/set/more-horiz.js";
import "../../../icons/set/neurology.js";
import "../../../icons/set/replay.js";
import "../../../icons/set/terminal.js";
import "../../../icons/set/view-sidebar.js";
import "../../../icons/set/visibility.js";
// end of icons

/* ---------------------------------------------------------------- the log */

/** The actions of a reply show on hover or focus. `shown`: they always show (the last full reply). */
const actions = (shown = false) => html`<bk-button variant="ghost" slot="actions" icon="copy" label="Copy" size="sm" data-reveal=${shown ? "false" : nothing}></bk-button>
  <bk-button variant="ghost" slot="actions" icon="replay" label="Try again" size="sm" data-reveal=${shown ? "false" : nothing}></bk-button>`;

const answered = (e: Event) => void toast(`Answer sent: ${(e.currentTarget as HTMLElement).textContent?.trim()}`, { tone: "success" });

/** A question of the assistant: it waits for the user, so it is a card in the tone `attention` with the answers as buttons. */
export const question = () => html`<bk-card tone="attention" heading="How does the discount apply?" level="2">
  <bk-icon slot="start" name="help" tone="attention"></bk-icon>
  <bk-chip slot="actions" size="sm" tone="attention" dot>Waits for you</bk-chip>
  <bk-stack>
    <bk-text variant="small" muted>The invoices of the backoffice apply it to each line. The cart applies it to the sum.</bk-text>
    <bk-lines>
      <bk-button block align="start" variant="solid" tone="accent" @click=${answered}>To each line, as the invoices do</bk-button>
      <bk-button block align="start" @click=${answered}>To the sum, and I change the invoices in a second task</bk-button>
      <bk-button block align="start" @click=${answered}>Something else: I tell the Assistant what to do</bk-button>
    </bk-lines>
  </bk-stack>
</bk-card>`;

/** The whole conversation: two turns, the steps of the assistant between its replies, a running step and the open question. */
export const messages = () => html`
  <bk-message from="user" author="You" time=${today(14, 2)}>The order total is one cent off for some carts with a discount code. Find the cause. The export of last week's orders is attached.</bk-message>
  <bk-message author="Assistant" time=${today(14, 2)}>
    <bk-disclosure variant="thread" size="sm" faint label="Thought for 6 seconds"><bk-icon slot="start" name="neurology"></bk-icon>
      One cent off points to rounding. The total is a floating point number, so I look at where it is rounded and in which order.</bk-disclosure>
    <bk-disclosure size="sm" label="Read 3 files"><bk-icon slot="start" name="description"></bk-icon><bk-code>${filesRead}</bk-code></bk-disclosure>
    <bk-prose .html=${replyCause}></bk-prose>
    ${actions()}
  </bk-message>
  <bk-message from="user" author="You" time=${today(14, 9)}>Good. Fix it that way and run the checkout tests before I review the change.</bk-message>
  <bk-message author="Assistant" time=${today(14, 9)}>
    <bk-prose .html=${replyFixed}></bk-prose>
    <bk-disclosure label="Changed 2 files" open><bk-icon slot="start" name="edit-note"></bk-icon><bk-code-diff .files=${changes}></bk-code-diff></bk-disclosure>
    <bk-disclosure label="Ran the unit tests"><bk-icon slot="start" name="terminal"></bk-icon>
      <bk-text slot="end" variant="small" tone="success">23 passed</bk-text>
      <bk-code variant="terminal">${unitTests}</bk-code></bk-disclosure>
    ${actions(true)}
  </bk-message>
  <bk-message from="system"><bk-icon name="check-circle"></bk-icon> Checkpoint saved</bk-message>
  <bk-message author="Assistant" time=${today(14, 12)}>
    <bk-prose .html=${replyDiscount}></bk-prose>
    <bk-disclosure label="Running the checkout tests" open><bk-icon slot="start" name="terminal"></bk-icon>
      <bk-spinner slot="end" variant="pulse" label="Running"></bk-spinner><bk-text slot="end" variant="small" faint tabular>42 s</bk-text>
      <bk-code variant="terminal" live>${e2eOutput}</bk-code></bk-disclosure>
  </bk-message>
  ${question()}`;

/* ---------------------------------------------------------------- the composer */

const sent = (e: CustomEvent<{ value: string }>) => void toast(`Sent: “${e.detail.value || "2 files"}”`, { tone: "success" });
const removed = (e: Event) => (e.target as HTMLElement).remove();

const modelMenu = (current: string) => html`<bk-menu slot="end" placement="top-end">
  <bk-button slot="trigger" variant="ghost" size="sm" icon-end="chevron-down">${current}</bk-button>
  <bk-menu-label>Model</bk-menu-label>
  ${models.map((m) => html`<bk-menu-item type="radio" name="model" value=${m.value} description=${m.hint} ?checked=${m.label === current}>${m.label}</bk-menu-item>`)}
</bk-menu>`;

/**
 * The composer of the main conversation: two files wait in `header`, the toolbar holds the attach
 * button and the mode at the start, the context meter and the model at the end. `busy`: a turn runs.
 */
export const composer = (t: Task) => html`<bk-composer slot="footer" busy attached label="Message to the Assistant"
    placeholder="Add to the running turn…" @send=${sent} @stop=${() => toast("Stopped", { tone: "warning" })} @remove=${removed}>
  <bk-attachment slot="header" name="cart-total.png" src=${picture(200, 320, 200)}></bk-attachment>
  <bk-attachment slot="header" name="orders-week-46.csv"></bk-attachment>
  <bk-button variant="ghost" slot="start" icon="attach-file" label="Attach files" size="sm"></bk-button>
  <bk-menu slot="start" placement="top-start">
    <bk-button slot="trigger" variant="ghost" size="sm" icon="lock" icon-end="chevron-down" collapse>Asks before changes</bk-button>
    <bk-menu-label>Changes</bk-menu-label>
    <bk-menu-item type="radio" name="mode" icon="lock" description="Every change to a file waits for you" checked>Asks before changes</bk-menu-item>
    <bk-menu-item type="radio" name="mode" icon="lock-open" description="Files change at once, commands wait">Edits on its own</bk-menu-item>
    <bk-menu-item type="radio" name="mode" icon="visibility" description="Reads and plans, changes nothing">Plans only</bk-menu-item>
  </bk-menu>
  <bk-meter slot="end" variant="ring" value="42" max="100" low="70" high="90" optimum="0" label="Context used" show-value></bk-meter>
  ${modelMenu(t.model)}
</bk-composer>`;

/** The small composer of a tile. */
export const paneComposer = (t: Task) => html`<bk-composer slot="footer" ?busy=${t.status === "running"} label="Message in ${t.title}"
    placeholder=${t.status === "running" ? "Add to the running turn…" : "Reply…"} @send=${sent}>
  <bk-button variant="ghost" slot="start" icon="attach-file" label="Attach files" size="sm"></bk-button>
  ${modelMenu(t.model)}
</bk-composer>`;

/* ---------------------------------------------------------------- the details column */

const split = (el: Element) => el.closest<BkSplit>("bk-split");

/** The button in the head shows or hides the details column: the last pane of the split. */
const toggleDetails = (e: Event) => {
  const s = split(e.currentTarget as Element);
  if (s?.lastElementChild) s.toggle(s.lastElementChild);
};
const closeDetails = (e: Event) => {
  const s = split(e.currentTarget as Element);
  if (s?.lastElementChild) s.toggle(s.lastElementChild, false);
};
/** Keeps the button in step when the column opens or closes, also by itself (it starts closed while it floats). */
export const syncDetails = (e: Event) => {
  const s = e.currentTarget as BkSplit;
  const button = s.querySelector<BkButton>("[data-wb-details]");
  if (button) button.pressed = !s.lastElementChild?.hasAttribute("data-collapsed");
};

const changedFiles = html`<bk-tree aria-label="Changed files">
  <bk-tree-item label="src" icon="folder-open" expanded>
    <bk-tree-item label="cart" icon="folder-open" expanded>
      <bk-tree-item label="total.ts" icon="description" selected><bk-text slot="end" variant="small" mono muted>+3 −3</bk-text></bk-tree-item>
      <bk-tree-item label="total.test.ts" icon="description"><bk-chip slot="end" size="sm" tone="success">New</bk-chip></bk-tree-item>
    </bk-tree-item>
  </bk-tree-item>
</bk-tree>`;

/** The side column of a conversation: the plan, the facts, what happened last and the files that changed. */
export const details = (t: Task) => html`<bk-panel heading="Details" description=${t.title} level="2"
    data-collapsible="toggle" data-keep-size data-size="lg" data-min="md" data-max="xl">
  <bk-button variant="ghost" slot="actions" size="sm" icon="close" label="Close the details" @click=${closeDetails}></bk-button>
  <bk-stack>
    <bk-lines>
      <bk-bar>
        <bk-text variant="eyebrow" level="3">Plan</bk-text>
        <bk-text slot="end" variant="small" muted tabular>${t.done} of ${t.steps}</bk-text>
      </bk-bar>
      <bk-steps label="Plan">
        ${plan.map((p) => html`<bk-steps-item state=${p.state} heading=${p.heading} description=${"description" in p ? p.description : nothing}>
          ${"end" in p ? html`<bk-text slot="end" variant="small" faint tabular>${p.end}</bk-text>` : nothing}
        </bk-steps-item>`)}
      </bk-steps>
    </bk-lines>
    <bk-divider></bk-divider>
    <bk-lines>
      <bk-text variant="eyebrow" level="3">Facts</bk-text>
      <bk-facts min="2xs">
        <bk-facts-item label="Project">${t.project}</bk-facts-item>
        <bk-facts-item label="Model">${t.model}</bk-facts-item>
        <bk-facts-item label="Branch" wide><bk-text variant="inherit" mono>${t.branch}</bk-text></bk-facts-item>
        <bk-facts-item label="Started"><bk-time-relative datetime=${minutesAgo(16)}></bk-time-relative></bk-facts-item>
        <bk-facts-item label="Cost">$0.84</bk-facts-item>
        <bk-facts-item label="Context" wide><bk-meter size="sm" value="42" max="100" low="70" high="90" optimum="0" aria-label="Context used">84,200 of 200,000 tokens</bk-meter></bk-facts-item>
      </bk-facts>
    </bk-lines>
    <bk-divider></bk-divider>
    <bk-lines>
      <bk-text variant="eyebrow" level="3">Activity</bk-text>
      <bk-timeline label="Activity">
        ${activity.map((a) => html`<bk-timeline-item heading=${a.heading} tone=${a.tone} ?current=${"current" in a}>
          <bk-time-relative slot="end" datetime=${minutesAgo(a.ago)}></bk-time-relative>
        </bk-timeline-item>`)}
      </bk-timeline>
    </bk-lines>
    <bk-divider></bk-divider>
    <bk-lines>
      <bk-bar>
        <bk-text variant="eyebrow" level="3">Changed files</bk-text>
        <bk-text slot="end" variant="small" muted tabular>2</bk-text>
      </bk-bar>
      ${changedFiles}
    </bk-lines>
  </bk-stack>
  <bk-bar slot="footer">
    <bk-button size="sm" icon="external">Open the branch</bk-button>
    <bk-button slot="end" size="sm" variant="solid" tone="accent" icon="check">Review the change</bk-button>
  </bk-bar>
</bk-panel>`;

/* ---------------------------------------------------------------- the conversation */

const head = (t: Task, open: boolean) => html`<bk-bar slot="header">
  <bk-cluster nowrap>
    <bk-logo name=${t.project} src=${demoLogo(t.project)} size="sm" decorative></bk-logo>
    <bk-text variant="h3" level="1" overflow="ellipsis" data-bar-uncut>${t.title}</bk-text>
    <bk-text variant="small" muted mono overflow="ellipsis" data-bar-priority="1">${t.branch}</bk-text>
  </bk-cluster>
  <bk-chip slot="end" size="sm" tone="info" data-bar-priority="2"><bk-spinner slot="start" variant="pulse"></bk-spinner>Working</bk-chip>
  <bk-button variant="ghost" slot="end" size="sm" icon="terminal" label="Terminal" data-bar-priority="3"></bk-button>
  <bk-button variant="ghost" slot="end" size="sm" icon="view-sidebar" label="Details" data-wb-details .pressed=${open} @click=${toggleDetails}></bk-button>
  <bk-menu slot="end" placement="bottom-end">
    <bk-button variant="ghost" slot="trigger" size="sm" icon="more-horiz" label="More"></bk-button>
    <bk-menu-item icon="edit">Rename</bk-menu-item>
    <bk-menu-item icon="alt-route">Branch off a new task</bk-menu-item>
    <bk-menu-item icon="archive">Archive</bk-menu-item>
    <bk-menu-divider></bk-menu-divider>
    <bk-menu-item icon="delete" tone="danger">Delete</bk-menu-item>
  </bk-menu>
</bk-bar>`;

/**
 * The main screen: the conversation fills the workspace, the details are a column of the split.
 * The column keeps its width (`data-keep-size`) and opens only from its button
 * (`data-collapsible="toggle"`). In a narrow split it floats over the conversation and starts closed.
 */
export const conversation = (opts: { details?: boolean } = {}) => {
  const t = tasks[0];
  const open = !!opts.details;
  return html`<bk-split sizes=${open ? "7 3" : "1 0"} float-below="lg" @resize=${syncDetails} @change=${syncDetails}>
    <bk-pane class="wb-chat" label="Conversation" data-min="lg">
      ${head(t, open)}
      <bk-message-list pin-prompt label="Conversation: ${t.title}">${messages()}</bk-message-list>
      ${composer(t)}
    </bk-pane>
    ${details(t)}
  </bk-split>`;
};
