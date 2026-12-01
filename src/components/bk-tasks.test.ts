import { afterEach, describe, expect, it } from "vitest";
import "./bk-tasks.js";
import "./bk-tasks-item.js";
import type { BkTasks } from "./bk-tasks.js";
import type { BkTasksItem } from "./bk-tasks-item.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount<T extends HTMLElement>(markup: string): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  await settle();
  return host.firstElementChild as T;
}
const internals = (el: Element) => (el as unknown as { internals: ElementInternals }).internals;
const row = (el: Element) => el.shadowRoot!.querySelector<HTMLElement>(".row")!;
const content = (el: Element) => el.shadowRoot!.querySelector<HTMLElement>(".content")!;

afterEach(() => {
  document.body.innerHTML = "";
  document.documentElement.lang = "";
});

const history = `<bk-tasks label="Jobs" divided>
  <bk-tasks-item state="done" heading="Deploy" description="2 days ago" level="3"><span slot="end">3:41</span><pre>ok</pre></bk-tasks-item>
  <bk-tasks-item state="running" heading="Import"><span slot="end">0:08</span>
    <bk-tasks label="Steps">
      <bk-tasks-item state="done" heading="Read"><span slot="end">0:01</span></bk-tasks-item>
      <bk-tasks-item state="running" heading="Write" open><span slot="end">0:07</span><pre>…</pre></bk-tasks-item>
    </bk-tasks>
  </bk-tasks-item>
  <bk-tasks-item state="pending" heading="Warm up"></bk-tasks-item>
</bk-tasks>`;

describe("bk-tasks", () => {
  it("is a named list of list items; a hairline separates the rows with divided", async () => {
    const list = await mount<BkTasks>(history);
    const items = [...list.children] as BkTasksItem[];
    expect(internals(list).role).toBe("list");
    expect(internals(list).ariaLabel).toBe("Jobs");
    expect(items.map((i) => internals(i).role)).toEqual(["listitem", "listitem", "listitem"]);
    expect(getComputedStyle(items[0]).borderBlockStartWidth).toBe("0px");
    expect(getComputedStyle(items[1]).borderBlockStartWidth).not.toBe("0px");
    list.divided = false;
    await list.updateComplete;
    expect(getComputedStyle(items[1]).borderBlockStartWidth).toBe("0px");
  });

  it("a row with content is a disclosure button that announces the state; a row without content is text", async () => {
    const list = await mount<BkTasks>(history);
    const [deploy, , warm] = [...list.children] as BkTasksItem[];
    const button = row(deploy);
    expect(button.localName).toBe("button");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(button.textContent!.replace(/\s+/g, " ")).toContain("Deploy, done");
    expect(deploy.shadowRoot!.querySelector('[role="heading"]')!.getAttribute("aria-level")).toBe("3");
    expect(content(deploy).hidden).toBe(true);
    const events: ToggleEvent[] = [];
    deploy.addEventListener("toggle", (e) => events.push(e as ToggleEvent));
    button.click();
    await deploy.updateComplete;
    expect(deploy.open).toBe(true);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(content(deploy).hidden).toBe(false);
    expect(events.map((e) => e.newState)).toEqual(["open"]);
    expect(row(warm).localName).toBe("div");
    expect(row(warm).textContent!.replace(/\s+/g, " ")).toContain("Warm up, queued");
  });

  it("the ends and the chevrons of a list in a row line up with the row's", async () => {
    const list = await mount<BkTasks>(history);
    const job = list.children[1] as BkTasksItem;
    job.open = true;
    await job.updateComplete;
    const [read, write] = [...job.querySelectorAll("bk-tasks-item")] as BkTasksItem[];
    const right = (el: Element, sel: string) => el.shadowRoot!.querySelector(sel)!.getBoundingClientRect().right;
    const left = (el: Element, sel: string) => el.shadowRoot!.querySelector(sel)!.getBoundingClientRect().left;
    expect(Math.abs(right(job, ".chevron") - right(write, ".chevron"))).toBeLessThan(1);
    expect(Math.abs(right(job, ".end") - right(read, ".end"))).toBeLessThan(1);
    expect(Math.abs(left(job, ".title") - left(read, ".symbol"))).toBeLessThan(1);
  });

  it("a list in a wrapper in the content lines up too", async () => {
    const list = await mount<BkTasks>(`<bk-tasks label="Jobs">
      <bk-tasks-item state="done" heading="Job" open><span slot="end">1:00</span>
        <div><bk-tasks label="Steps"><bk-tasks-item state="done" heading="Step"><span slot="end">0:30</span><pre>ok</pre></bk-tasks-item></bk-tasks></div>
      </bk-tasks-item>
    </bk-tasks>`);
    const job = list.firstElementChild as BkTasksItem;
    const step = job.querySelector("bk-tasks-item")!;
    const right = (el: Element) => el.shadowRoot!.querySelector(".chevron")!.getBoundingClientRect().right;
    expect(Math.abs(right(job) - right(step))).toBeLessThan(1);
  });

  it("Arrow keys, Home and End move between the rows that open", async () => {
    const list = await mount<BkTasks>(`<bk-tasks label="Jobs">
      <bk-tasks-item heading="A"><pre>a</pre></bk-tasks-item>
      <bk-tasks-item heading="B"></bk-tasks-item>
      <bk-tasks-item heading="C"><pre>c</pre></bk-tasks-item>
    </bk-tasks>`);
    const [a, , c] = [...list.children] as BkTasksItem[];
    const key = (k: string) => row(document.activeElement as Element).dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true }));
    a.focus();
    expect(document.activeElement).toBe(a);
    key("ArrowDown");
    expect(document.activeElement).toBe(c);
    key("Home");
    expect(document.activeElement).toBe(a);
    key("End");
    expect(document.activeElement).toBe(c);
  });

  it("speaks German; state-text replaces the state word", async () => {
    document.documentElement.lang = "de";
    const list = await mount<BkTasks>(`<bk-tasks label="Aufgaben"><bk-tasks-item state="waiting" heading="Freigabe"></bk-tasks-item>
      <bk-tasks-item state="error" heading="Import" state-text="3 Zeilen fehlerhaft"></bk-tasks-item></bk-tasks>`);
    const [wait, error] = [...list.children];
    expect(row(wait).textContent!.replace(/\s+/g, " ")).toContain("Freigabe, wartet auf Sie");
    expect(row(error).textContent!.replace(/\s+/g, " ")).toContain("Import, 3 Zeilen fehlerhaft");
  });

  it("each state has its own symbol", async () => {
    const states = ["pending", "waiting", "done", "error", "skipped", "cancelled"];
    const list = await mount<BkTasks>(`<bk-tasks label="S">${states.map((s) => `<bk-tasks-item state="${s}" heading="${s}"></bk-tasks-item>`).join("")}
      <bk-tasks-item state="running" heading="r"></bk-tasks-item></bk-tasks>`);
    const names = [...list.children].slice(0, -1).map((i) => i.shadowRoot!.querySelector(".symbol bk-icon")!.getAttribute("name"));
    expect(new Set(names).size).toBe(states.length);
    expect(list.lastElementChild!.shadowRoot!.querySelector(".symbol bk-spinner")).not.toBeNull();
  });
});
