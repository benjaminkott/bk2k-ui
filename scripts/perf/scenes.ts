// Large data and long gestures: what a user does in a full app. scripts/perf-scenes.mjs measures each step.
import { html, render, type TemplateResult } from "lit";
import "../../src/index.js";
import "../../src/icons/core.js";
import { adoptTokens } from "../../src/tokens.js";

type Step = [name: string, times: number, run: (i: number) => unknown];
interface Scene { template: () => TemplateResult; steps: Step[]; width?: string }

const list = (n: number) => Array.from({ length: n }, (_, i) => i);
const $ = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const deep = (root: Element, selector: string) => root.shadowRoot!.querySelector<HTMLElement>(selector)!;
const at = (el: Element) => { const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
const pointer = (el: Element, type: string, x: number, y: number) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, cancelable: true, pointerId: 1, pointerType: "mouse", isPrimary: true, button: type === "pointermove" ? -1 : 0, buttons: type === "pointerup" ? 0 : 1, clientX: x, clientY: y }));
const key = (el: Element, name: string) => el.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, composed: true, cancelable: true }));
const picture = (i: number) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90"><rect width="160" height="90" fill="hsl(${i * 37 % 360} 60% 50%)"/></svg>`)}`;

const PER_TRACK = 34;
const peaks = list(1200).map((i) => Math.abs(Math.sin(i / 7) * Math.cos(i / 31)));
const clip = (t: number, i: number) => html`<bk-sequence-clip value=${`c${t}-${i}`} start=${i * 4} end=${i * 4 + 3.6} .pictures=${t < 2 ? list(8).map(picture) : []} tone=${(["accent", "success", "warning", "neutral"] as const)[t % 4]}>Clip ${i + 1}${t === 4 ? html`<bk-audio-waveform slot="media" variant="wave" duration="3.6" .peaks=${peaks}></bk-audio-waveform>` : ""}</bk-sequence-clip>`;
let from = { x: 0, y: 0 };
const rows = list(1000).map((i) => ({ id: `r${i}`, name: `Record ${i}`, amount: (i * 7919) % 1000, state: i % 3 ? "Active" : "Paused" }));
let shownRows = rows;
const showTable = () => render(scenes.table.template(), $("main"));

const scenes: Record<string, Scene> = {
  sequence: {
    template: () => html`<bk-sequence duration=${PER_TRACK * 4} zoom="0.5" snap>${list(5).map((t) => html`<bk-sequence-track label=${`Track ${t + 1}`}>${list(PER_TRACK).map((i) => clip(t, i))}</bk-sequence-track>`)}</bk-sequence>`,
    steps: [
      ["zoom in", 20, () => { ($("bk-sequence") as HTMLElement & { zoom: number }).zoom *= 1.08; }],
      ["zoom out", 30, () => { ($("bk-sequence") as HTMLElement & { zoom: number }).zoom /= 1.08; }],
      ["scroll", 30, (i) => { deep($("bk-sequence"), ".scroller").scrollLeft = i * 40; }],
      ["play", 30, (i) => { ($("bk-sequence") as HTMLElement & { time: number }).time = i / 10; }],
      ["press", 1, () => { deep($("bk-sequence"), ".scroller").scrollLeft = 0; const el = $("bk-sequence-clip[value=c0-1]"); from = at(el); pointer(el, "pointerdown", from.x, from.y); }],
      ["drag", 30, (i) => pointer($("bk-sequence-clip[value=c0-1]"), "pointermove", from.x + i * 5, from.y)],
      ["drop", 1, () => pointer($("bk-sequence-clip[value=c0-1]"), "pointerup", from.x + 150, from.y)],
    ],
  },
  table: {
    template: () => html`<bk-table selection="multiple" sortable sticky-header style="max-block-size: 600px"><table><thead><tr><th data-key="name" data-sort>Name</th><th data-key="amount" data-type="number" data-sort>Amount</th><th data-key="state">State</th></tr></thead>
      <tbody>${shownRows.map((r) => html`<tr data-key=${r.id}><td>${r.name}</td><td>${r.amount}</td><td>${r.state}</td></tr>`)}</tbody></table></bk-table>`,
    steps: [
      ["select a row", 10, (i) => { ($("bk-table") as HTMLElement & { selectedKeys: string[] }).selectedKeys = [`r${i}`]; }],
      ["change a cell", 10, (i) => { shownRows = shownRows.map((r, k) => (k === i ? { ...r, amount: r.amount + 1 } : r)); showTable(); }],
      ["scroll", 20, (i) => { deep($("bk-table"), ".scroller").scrollTop = i * 300; }],
      ["filter", 4, (i) => { shownRows = rows.filter((r) => r.amount % (i + 2) === 0); showTable(); }],
    ],
  },
  listbox: {
    template: () => html`<bk-listbox label="Items" .options=${list(10000).map((i) => ({ value: `v${i}`, label: `Item ${i}` }))}></bk-listbox>`,
    steps: [
      ["arrow keys", 30, (i) => { const el = deep($("bk-listbox"), "[role=listbox]"); if (!i) el.focus(); key(el, "ArrowDown"); }],
      ["scroll", 30, (i) => { deep($("bk-listbox"), "[role=listbox]").scrollTop = i * 500; }],
    ],
  },
  combobox: {
    template: () => html`<bk-combobox label="Place" .options=${list(3000).map((i) => ({ value: `v${i}`, label: `Place ${i}` }))}></bk-combobox>`,
    steps: [
      ["open", 1, () => { const input = deep($("bk-combobox"), "input") as HTMLInputElement; input.focus(); input.click(); }],
      ["type", 8, (i) => { const input = deep($("bk-combobox"), "input") as HTMLInputElement; input.value = `Place ${"12345678".slice(0, i % 4 + 1)}`; input.dispatchEvent(new InputEvent("input", { bubbles: true, composed: true })); }],
    ],
  },
  tree: {
    template: () => html`<bk-tree label="Files">${list(20).map((a) => html`<bk-tree-item value=${`a${a}`} expanded>Folder ${a}${list(25).map((b) => html`<bk-tree-item value=${`a${a}b${b}`}>File ${b}</bk-tree-item>`)}</bk-tree-item>`)}</bk-tree>`,
    steps: [
      ["arrow keys", 20, (i) => { const items = document.querySelectorAll<HTMLElement>("bk-tree-item"); if (!i) items[0].focus(); key(document.activeElement ?? items[0], "ArrowDown"); }],
      ["close and open", 6, (i) => { const item = document.querySelectorAll("bk-tree > bk-tree-item")[i >> 1] as HTMLElement & { expanded: boolean }; item.expanded = !item.expanded; }],
    ],
  },
  messages: {
    template: () => html`<bk-message-list label="Chat" style="block-size: 600px">${list(300).map((i) => html`<bk-message author=${i % 2 ? "user" : "assistant"} id=${`m${i}`}><p>Message ${i} with a few words of text in it.</p></bk-message>`)}</bk-message-list>`,
    steps: [
      ["add a message", 10, () => { const el = document.createElement("bk-message"); el.innerHTML = "<p>One more message.</p>"; $("bk-message-list").append(el); }],
      ["text that streams in", 30, () => { $("bk-message-list").lastElementChild!.querySelector("p")!.append(" more words"); }],
    ],
  },
  chart: {
    template: () => html`<bk-chart-line label="Values" x-key="x" .series=${[{ key: "a", label: "A" }, { key: "b", label: "B" }]} .data=${list(1000).map((x) => ({ x, a: Math.sin(x / 40) * 50 + 60, b: Math.cos(x / 30) * 40 + 60 }))}></bk-chart-line>`,
    steps: [["point", 40, (i) => { const el = $("bk-chart-line"), r = el.getBoundingClientRect(), target = el.shadowRoot!.elementFromPoint(r.x + 80 + i * 15, r.y + 120) ?? el; pointer(target, "pointermove", r.x + 80 + i * 15, r.y + 120); }]],
  },
  form: {
    template: () => html`<form>${list(40).map((i) => html`<bk-field label=${`Field ${i}`}><bk-input-text name=${`f${i}`}></bk-input-text></bk-field><bk-select label=${`Choice ${i}`} .options=${list(8).map((k) => ({ value: `${k}`, label: `Choice ${k}` }))}></bk-select><bk-checkbox>Yes ${i}</bk-checkbox>`)}</form>`,
    steps: [["type", 20, (i) => { const el = deep($("bk-input-text"), "input") as HTMLInputElement; el.value += String(i); el.dispatchEvent(new InputEvent("input", { bubbles: true, composed: true })); }]],
  },
};

const frame = () => new Promise<void>((r) => requestAnimationFrame(() => setTimeout(r)));
let longest = 0;
new PerformanceObserver((entries) => { for (const e of entries.getEntries()) longest = Math.max(longest, e.duration); }).observe({ type: "long-animation-frame", buffered: false });

adoptTokens();
Object.assign(window, { __scenes: {
  names: () => Object.entries(scenes).map(([name, { steps }]) => ({ name, steps: steps.map(([step, times]) => ({ step, times })) })),
  async open(name: string) { longest = 0; render(scenes[name].template(), $("main")); await frame(); await frame(); await frame(); return longest; },
  async run(name: string, k: number) { longest = 0; const [, times, run] = scenes[name].steps[k]; for (let i = 0; i < times; i++) { run(i); await frame(); } await frame(); return longest; },
  close() { render(html``, $("main")); },
} });
