import { html, render, type TemplateResult } from "lit";
import type { BkDialog } from "../../../components/bk-dialog.js";
import type { NavigateDetail } from "../../../internal/link.js";
import { themeNav } from "../theme-control.js";
import { toast, type ToastHandle } from "../../../components/bk-toast-group.js";
import { actionOf, FIRST, MODEL, WELL, type Key, type State, type Step } from "./data.js";
import { empty, keysPage, stepDialog } from "./keys.js";
import { lookOf, nameOf } from "./pad.js";
import { accessPage, generalPage, keypadsPage, overviewPage, voicePage } from "./pages.js";
import { setupPage } from "./setup.js";
// The look: base colours and knobs in one stylesheet, as an app keeps them in its bridge file.
import "./bk.css";
import "../../../components/bk-brand.js";
import "../../../components/bk-icon.js";
import "../../../components/bk-nav.js";
import "../../../components/bk-nav-item.js";
import "../../../components/bk-shell-app.js";
import "../../demo-logos/marblefinch.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/apps.js";
import "../../../icons/set/home.js";
import "../../../icons/set/keyboard.js";
import "../../../icons/set/mic.js";
import "../../../icons/set/settings.js";
import "../../../icons/set/visibility.js";
// end of icons

/** What is open on the page of the keys. It is not a setting of the user. */
export interface Ui {
  /** The display in its real size, else large to work on. */
  real: boolean;
  /** The chosen key. */
  key?: string;
  /** The deleted keys, the last one at the end. "Undo" brings it back. */
  deleted: Key[];
  tab: "does" | "looks";
  /** The state whose look the user changes: 0 is off, 1 is on. */
  side: 0 | 1;
  /** The steps of a hold, else of a press. */
  hold: boolean;
  /** The step that runs now. */
  running?: number;
  /** The dialog of a step: for a new key, or for a list of the chosen key. */
  flow?: { list: "new" | "press" | "hold"; /** The place of a new key. */ at?: number; step?: Step };
}

/** What the pages get: the state, and the ways to change it. */
export interface App {
  state: State;
  ui: Ui;
  set(change: Partial<State>): void;
  show(change: Partial<Ui>): void;
  go(to: string): void;
  /** Starts the download of the speech model, or continues it. */
  load(): void;
  /** A new id. */
  id(): string;
  /** Puts the step of the dialog where it belongs, and closes the dialog. */
  finish(step: Step): void;
  /** Adds the same key again, on the first empty place. */
  copy(key: Key): void;
  /** Deletes the key at once. The user can undo it, so there is no question before it. */
  remove(key: Key): void;
  /** Brings a deleted key back, the last one without `key`. */
  undo(key?: Key): void;
  /** Runs the steps of the key, as a press on the keypad does. */
  run(key: Key): void;
}

const PAGES: Record<string, [icon: string, name: string, page: (app: App) => TemplateResult]> = {
  overview: ["home", "Overview", overviewPage], keypads: ["keyboard", "Keypads", keypadsPage], keys: ["apps", "Keys", keysPage],
  voice: ["mic", "Dictation", voicePage], access: ["visibility", "What the keypad shows", accessPage], general: ["settings", "General", generalPage],
};

/** The whole app. `start` is the address that it opens with, `ui` what is open, `look` a class with other knobs, `state` what differs from a computer where all is well. It is its own router, so the address of the preview stays. */
export function marblefinch(start: string, state: Partial<State> = {}, ui: Partial<Ui> = {}, look = "") {
  const classes = `marblefinch ${look}`;
  const root = document.createElement("div");
  let address = start;
  let next = 1;
  let timer = false;
  /** The download goes on while the app is there, on every page. */
  const tick = () => {
    timer = false;
    const { voice } = app.state;
    if (voice.state !== "loading" || !root.isConnected) return;
    app.set({ voice: voice.loaded + 4 < MODEL ? { state: "loading", loaded: voice.loaded + 4 } : { state: "ready" } });
    wait();
  };
  const wait = () => { if (!timer) { timer = true; setTimeout(tick, 200); } };
  const toasts = new Map<string, ToastHandle>();
  /** The focus stays on the keypad after a key came or went, so the user goes on with the keyboard. */
  const focusPlace = (at: number) => void root.querySelector("bk-keypad")?.focusPlace(at);
  const app: App = {
    state: { ...(start.startsWith("#/setup") ? FIRST : WELL), ...state },
    ui: { deleted: [], tab: "does", side: 0, hold: false, real: false, ...ui },
    set: (change) => { app.state = { ...app.state, ...change }; draw(); },
    go: (to) => { address = to; draw(); window.scrollTo({ top: 0 }); },
    load: () => { const { voice } = app.state; app.set({ voice: { state: "loading", loaded: "loaded" in voice ? voice.loaded : 0 } }); wait(); },
    id: () => `new-${next++}`,
    show: (change) => { app.ui = { ...app.ui, ...change }; draw(); },
    finish: (step) => {
      const { flow, key } = app.ui;
      if (!flow) return;
      const a = actionOf(step.action);
      if (flow.list === "new") {
        // A new key starts with the name, the icon and the states of its action. It shows the name only where the icon does not say enough. So it is ready at once.
        const off = { icon: a.icon, name: a.field === "program" ? step.target : a.name, light: "" };
        const made: Key = { id: app.id(), at: flow.at ?? 0, press: [step], hold: [], looks: [off, a.on ?? off], two: !!a.on, named: !!a.field, source: a.source ?? "press", on: false };
        app.set({ keys: [...app.state.keys, made] });
        app.show({ flow: undefined, key: made.id, tab: "does", side: 0, hold: false });
        return;
      }
      const { list } = flow;
      const put = (all: Step[]) => (all.some((s) => s.id === step.id) ? all.map((s) => (s.id === step.id ? step : s)) : [...all, step]);
      app.set({ keys: app.state.keys.map((k) => (k.id === key ? { ...k, [list]: put(k[list]) } : k)) });
      app.show({ flow: undefined });
    },
    copy: (key) => {
      const { keys, grid } = app.state;
      if (keys.length >= grid ** 2) return;
      const made = { ...key, id: app.id(), at: empty(keys) };
      app.set({ keys: [...keys, made] });
      app.show({ key: made.id, hold: false });
      focusPlace(made.at);
    },
    remove: (key) => {
      const keys = app.state.keys.filter((k) => k.id !== key.id);
      app.set({ keys });
      app.show({ deleted: [...app.ui.deleted, key], key: app.ui.key === key.id ? keys[0]?.id : app.ui.key });
      toasts.set(key.id, toast(`“${nameOf(lookOf(key))}” is deleted.`, { action: { label: "Undo", onClick: () => app.undo(key) } }));
      focusPlace(key.at);
    },
    undo: (key = app.ui.deleted.at(-1)) => {
      const { keys, grid } = app.state;
      if (!key || !app.ui.deleted.includes(key)) return;
      if (keys.length >= grid ** 2) { toast("The display has no empty place for the key.", { tone: "warning" }); return; }
      const free = key.at < grid ** 2 && !keys.some((k) => k.at === key.at);
      const back = { ...key, at: free ? key.at : empty(keys) };
      app.set({ keys: [...keys, back] });
      app.show({ deleted: app.ui.deleted.filter((k) => k !== key), key: key.id, side: key.on ? 1 : 0, hold: false });
      toasts.get(key.id)?.close();
      focusPlace(back.at);
    },
    run: ({ id, two, on, ...key }) => {
      const count = key[app.ui.hold ? "hold" : "press"].length;
      const at = (i: number) => {
        if (!root.isConnected) return;
        if (i < count) { app.show({ running: i }); setTimeout(() => at(i + 1), 600); return; }
        if (two) app.set({ keys: app.state.keys.map((k) => (k.id === id ? { ...k, on: !on } : k)) });
        app.show({ running: undefined, side: two && !on ? 1 : 0 });
        toast("This computer did it.", { tone: "success" });
      };
      at(0);
    },
  };
  const draw = () => {
    const [, page, step] = address.split("/");
    if (page === "setup") { render(setupPage(app, step), root); return; }
    const [, , show] = PAGES[page] ?? PAGES.overview;
    render(html`<bk-shell-app class=${classes} data-bk-scope breakpoint="sm">
      <bk-brand slot="sidebar-header" href="#/overview"><bk-icon slot="start" name="demo-marblefinch-accent"></bk-icon>Marblefinch</bk-brand>
      <bk-nav slot="sidebar" label="Topics">${Object.entries(PAGES).map(([id, [icon, name]]) => html`<bk-nav-item href=${`#/${id}`} icon=${icon} ?current=${id === page}>${name}</bk-nav-item>`)}</bk-nav>
      ${themeNav()}
      ${show(app)}
      ${stepDialog(app)}
    </bk-shell-app>`, root);
    const dialog = root.querySelector<BkDialog>(`bk-dialog[data-dialog="step"]`);
    if (dialog) dialog.open = true;
  };
  root.addEventListener("navigate", (e) => {
    const { hash } = new URL((e as CustomEvent<NavigateDetail>).detail.href, location.href);
    if (!hash.startsWith("#/")) return;
    e.preventDefault();
    app.go(hash);
  });
  app.ui.key ??= app.state.keys[0]?.id;
  draw();
  return root;
}
