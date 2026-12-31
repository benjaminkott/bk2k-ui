import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing, render, type TemplateResult } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { repeat } from "lit/directives/repeat.js";
import type { PartProgress, ProgressTracker } from "../../progress.js";
import { toast } from "../../components/bk-toast-group.js";
import type { BkLoadMore } from "../../components/bk-load-more.js";
import { photos } from "../photos.js";
import { renderFilm, scenes } from "../jobs.js";
import "../../components/bk-button.js";
import "../../components/bk-card.js";
import "../../components/bk-chip.js";
import "../../components/bk-cluster.js";
import "../../components/bk-float.js";
import "../../components/bk-grid.js";
import "../../components/bk-icon.js";
import "../../components/bk-image-tile.js";
import "../../components/bk-load-more.js";
import "../../components/bk-progress.js";
import "../../components/bk-skeleton.js";
import "../../components/bk-stack.js";
import "../../components/bk-tasks.js";
import "../../components/bk-tasks-item.js";
import "../../components/bk-tasks-tray.js";
import "../../components/bk-text.js";
import "../../components/bk-time-countdown.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
// end of icons

const meta = {
  title: "Patterns/Progress",
  parameters: {
    docs: {
      description: {
        component: `Work that runs for minutes on a server, with a report now and then.

- **One source.** \`trackProgress()\` takes what the server says and computes the whole. A bar, a tile and a toast follow the same tracker, so they never disagree. A late answer does not move a bar back.
- **Even steps.** Each bar has \`running\`: it moves evenly between the reports, and a band shows the work while the number stays the same.
- **One unit.** Count the smallest unit (pictures, not scenes). Then a long scene moves the whole more than a short one, and the time left is right.
- **Where it shows.** On the page of the job: a bar for the whole and a state on each tile. While the user works elsewhere: a \`bk-tasks-tray\` in the corner. For one short task: a toast.
- **Announce** the start, an error and the end. Never each step.
- **Keep the elements.** Set \`value\` on the same element. An element that the app makes again starts without a move.`,
      },
    },
  },
} satisfies Meta;
export default meta;

/** Renders `view` now and after each report. Lit keeps the elements, so the bars move and do not jump. */
const live = (film: (host: Element) => ProgressTracker, view: (film: ProgressTracker) => TemplateResult) => {
  const host = document.createElement("div"), tracker = film(host), draw = () => render(view(tracker), host);
  draw();
  tracker.subscribe(draw);
  return host;
};
const unit = (n: number, name: string) => new Intl.NumberFormat("en", { style: "unit", unit: name, unitDisplay: "long" }).format(n);
const left = (s?: number) => (s === undefined ? "" : ` · about ${s < 60 ? unit(Math.max(5, Math.ceil(s / 5) * 5), "second") : unit(Math.round(s / 60), "minute")} left`);
const count = (film: ProgressTracker, state: string) => film.parts.filter((p) => p.state === state).length;
const summary = (film: ProgressTracker) => [`${film.done} of ${film.parts.length} scenes`, count(film, "failed") ? `${count(film, "failed")} failed` : ""].filter(Boolean).join(" · ") + left(film.secondsLeft);
/** What works comes first, then what needs the user, what waits, and what is ready. */
const inOrder = (film: ProgressTracker) => (["running", "failed", "stopped", "waiting", "done"] as const).flatMap((s) => film.parts.filter((p) => p.state === s));
const place = (film: ProgressTracker, id: string) => film.parts.filter((p) => p.state === "waiting").findIndex((p) => p.id === id) + 1;

/** When each scene started: the tile shows the time since then. */
const since = new WeakMap<ProgressTracker, Map<string, string>>();
const started = (film: ProgressTracker, id: string) => {
  const times = since.get(film) ?? since.set(film, new Map()).get(film)!;
  return times.get(id) ?? times.set(id, new Date().toISOString()).get(id)!;
};

const tile = (film: ProgressTracker, part: PartProgress) => {
  const scene = scenes.find((s) => s.id === part.id)!, { state, value, size } = part, n = place(film, part.id);
  return html`<bk-image-tile ratio="16/9" src=${scene.picture} alt=${scene.name} state-placement="bottom" tone=${state === "failed" ? "danger" : nothing} ?running=${state === "running"}>
    ${state === "waiting" ? html`<span slot="state">${n === 1 ? "Next" : `Waits · ${n}`}</span><small slot="state">${size} pictures</small>` : nothing}
    ${state === "running" ? html`<span slot="state">${value ? `Picture ${value} of ${size}` : "Starting…"}</span><small slot="state"><bk-time-countdown from=${started(film, part.id)}></bk-time-countdown></small>
      <bk-progress slot="state" size="sm" running hide-label label=${scene.name} value=${ifDefined(value || undefined)} max=${size}></bk-progress>` : nothing}
    ${state === "failed" ? html`<span slot="state">Out of memory</span>
      <bk-button slot="state" size="sm" variant="outline" icon="refresh" @click=${() => { since.get(film)?.delete(part.id); film.restart(part.id); }}>Try again</bk-button>` : nothing}
    <span slot="caption">${scene.name}</span>
  </bk-image-tile>`;
};

/** The scenes as rows, in the order that matters now. */
const rows = (film: ProgressTracker) => html`<bk-tasks label="Scenes" divided>${repeat(inOrder(film), (p) => p.id, (p) => {
    const scene = scenes.find((s) => s.id === p.id)!, n = place(film, p.id);
    return html`<bk-tasks-item heading=${scene.name} state=${({ waiting: "pending", failed: "error", stopped: "cancelled" } as Record<string, string>)[p.state] ?? p.state}
      description=${p.state === "waiting" ? (n === 1 ? "Next" : `Number ${n} in the queue`) : p.state === "running" ? (p.value ? `Picture ${p.value} of ${p.size}` : "Starting…") : p.state === "failed" ? "Out of memory" : nothing}>
      <img slot="start" src=${scene.picture} alt="">
      ${p.state === "done" ? html`<span slot="end">${p.size} pictures</span>` : nothing}
      ${p.state === "running" ? html`<bk-progress slot="progress" size="sm" hide-label running label=${scene.name} value=${ifDefined(p.value || undefined)} max=${p.size}></bk-progress>` : nothing}
      ${p.state === "failed" ? html`<bk-button slot="actions" size="sm" variant="soft" icon="refresh" label="Try again: ${scene.name}" @click=${() => film.restart(p.id)}></bk-button>` : nothing}
    </bk-tasks-item>`;
  })}</bk-tasks>`;

/** The page of the job: the whole over the tiles, and the state on each tile. The third scene fails once, and "Try again" puts it back in the queue. */
export const Tiles: StoryObj = {
  parameters: { width: "2xl" },
  render: () => live((host) => renderFilm(host, { fail: "house", start: { harbour: 48, tide: 60 } }), (film) => html`<bk-stack>
    <bk-progress label="Rendering the film" show-value .parts=${film.parts} ?running=${film.state === "running"}>${summary(film)}</bk-progress>
    <bk-grid min="sm">${film.parts.map((p) => tile(film, p))}</bk-grid>
  </bk-stack>`),
};

/** The user works on another page: the tray in the corner shows the whole. Open it for the single scenes. */
export const Tray: StoryObj = {
  parameters: { stage: "tablet" },
  render: () => live((host) => renderFilm(host, { fail: "tide", start: { harbour: 48, tide: 31 } }), (film) => html`<bk-card heading="Settings"><bk-text>The film renders while you work here.</bk-text></bk-card>
    <bk-float>
      <bk-tasks-tray heading=${film.state === "done" ? "The film is ready" : "Rendering the film"} summary=${summary(film)} tone=${count(film, "failed") ? "danger" : film.state === "done" ? "success" : "neutral"}>
        ${film.state === "running" ? html`<img slot="start" src=${scenes.find((x) => x.id === inOrder(film)[0].id)!.picture} alt="">` : film.state === "done" ? html`<bk-icon slot="start" name="check-circle"></bk-icon>` : nothing}
        ${film.state === "done" ? html`<bk-button slot="actions" size="sm" variant="soft">Open</bk-button>` : nothing}
        <bk-progress slot="progress" size="sm" hide-label label="All scenes" .parts=${film.parts} ?running=${film.state === "running"}></bk-progress>
        ${rows(film)}
      </bk-tasks-tray>
    </bk-float>`),
};

/** The pill: a small button while it is closed. Its ring shows the whole, its text what the user must know. */
export const SmallTray: StoryObj = {
  name: "Small tray",
  parameters: { stage: "tablet" },
  render: () => live((host) => renderFilm(host, { fail: "tide", start: { harbour: 48, tide: 31 } }), (film) => html`<bk-card heading="Settings"><bk-text>The film renders while you work here.</bk-text></bk-card>
    <bk-float>
      <bk-tasks-tray variant="pill" heading="Rendering the film" summary=${film.state === "done" ? "Ready" : [`${film.done} of ${film.parts.length}`, count(film, "failed") ? `${count(film, "failed")} failed` : ""].filter(Boolean).join(" · ")}
        tone=${count(film, "failed") ? "danger" : film.state === "done" ? "success" : "neutral"}>
        ${film.state === "done" ? html`<bk-icon slot="start" name="check-circle"></bk-icon>` : html`<bk-progress slot="start" variant="ring" hide-label label="All scenes" ?running=${film.state === "running"} value=${film.value} max=${film.max}></bk-progress>`}
        <bk-progress slot="progress" size="sm" hide-label label="All scenes" .parts=${film.parts} ?running=${film.state === "running"}></bk-progress>
        ${rows(film)}
      </bk-tasks-tray>
    </bk-float>`),
};

/** The scenes as a list: for a narrow column, or when the names matter more than the pictures. A row moves to its new place. */
export const Rows: StoryObj = {
  parameters: { width: "md" },
  render: () => live((host) => renderFilm(host, { fail: "tide", start: { harbour: 48, tide: 31 } }), (film) => html`<bk-stack>
    <bk-progress label="Rendering the film" show-value .parts=${film.parts} ?running=${film.state === "running"}>${summary(film)}</bk-progress>
    <div style="--bk-tasks-item-media-size: var(--bk-space-12); --bk-tasks-item-media-ratio: 16/9">${rows(film)}</div>
  </bk-stack>`),
};

/** One job on its own page: the preview gets better while it works, and the steps say where it is. */
export const OneJob: StoryObj = {
  name: "One job",
  parameters: { width: "xl" },
  render: () => live((host) => renderFilm(host, { start: { harbour: 48, tide: 90, house: 57 } }), (film) => {
    const part = film.part("house")!, works = part.state !== "done";
    return html`<bk-grid ratio="3:2" align="start">
      <bk-image-tile ratio="16/9" src=${photos.coast.src} alt="House on the cliff" state-placement="bottom" ?running=${works}>
        ${works ? html`<span slot="state">Picture ${part.value} of ${part.size}</span><small slot="state">${Math.round((part.value / part.size) * 100)}%</small>
          <bk-progress slot="state" size="sm" running hide-label label="House on the cliff" value=${part.value} max=${part.size}></bk-progress>` : nothing}
      </bk-image-tile>
      <bk-card heading="House on the cliff">
        ${works ? html`<bk-button slot="actions" size="sm" variant="soft">Cancel</bk-button>` : html`<bk-button slot="actions" size="sm">Open</bk-button>`}
        <bk-tasks label="Steps">
          <bk-tasks-item state="done" heading="Prepare the scene"><span slot="end">00:04</span></bk-tasks-item>
          <bk-tasks-item state="done" heading="Load the materials"><span slot="end">00:12</span></bk-tasks-item>
          <bk-tasks-item state=${works ? "running" : "done"} heading="Render the pictures">${works ? html`<bk-time-countdown slot="end" from=${started(film, "house")}></bk-time-countdown>` : html`<span slot="end">01:24</span>`}
            ${works ? html`<bk-progress slot="progress" size="sm" running hide-label label="Render the pictures" value=${part.value} max=${part.size}></bk-progress>` : nothing}</bk-tasks-item>
          <bk-tasks-item state=${works ? "pending" : "done"} heading="Join the film"></bk-tasks-item>
        </bk-tasks>
      </bk-card>
    </bk-grid>`;
  }),
};

/** Several jobs at once: one card for each, with the same bar everywhere. The failed job says what to do. */
export const SeveralJobs: StoryObj = {
  name: "Several jobs",
  parameters: { width: "2xl" },
  render: () => {
    const p = (...list: [number, number, "done" | "running" | "failed" | "waiting"][]) => list.map(([size, value, state]) => ({ size, value, state }));
    const job = (name: string, text: string, parts: ReturnType<typeof p>, picture: string, action: TemplateResult) => html`<bk-card heading=${name}>
      <img slot="media" src=${picture} alt="">
      <bk-progress label=${name} hide-label .parts=${parts} ?running=${parts.some((x) => x.state === "running")}>${text}</bk-progress>
      ${action}
    </bk-card>`;
    return html`<bk-grid min="sm">
      ${job("Coast film", "2 of 5 scenes · about 3 minutes left", p([48, 48, "done"], [90, 90, "done"], [150, 96, "running"], [60, 0, "waiting"], [120, 0, "waiting"]), photos.coast.src, html`<bk-button slot="footer" size="sm" variant="soft">Cancel</bk-button>`)}
      ${job("Table book", "1 of 4 chapters failed: out of memory", p([60, 60, "done"], [80, 80, "done"], [120, 44, "failed"], [70, 70, "done"]), photos.dining.src, html`<bk-button slot="footer" size="sm" icon="refresh">Try again</bk-button>`)}
      ${job("Ceramics shop", "Waits for the coast film", p([40, 0, "waiting"], [40, 0, "waiting"], [40, 0, "waiting"]), photos.ceramics.src, html`<bk-button slot="footer" size="sm" variant="soft">Cancel</bk-button>`)}
    </bk-grid>`;
  },
};

/** One task that the user started here: a toast with a bar. It stays until the task ends, then it says the result. */
export const InAToast: StoryObj = {
  name: "In a toast",
  render: () => {
    const start = () => {
      const t = toast("Preparing 12 files", { heading: "Export", progress: null, actions: [{ label: "Cancel", onClick: () => clearInterval(timer) }] });
      let file = 0;
      const timer = setInterval(() => {
        file++;
        if (file <= 12) t.progress(file / 12, `File ${file} of 12`);
        else { clearInterval(timer); t.update("12 files are ready.", { heading: "Export", tone: "success", action: { label: "Download", onClick: () => {} } }); }
      }, 1200);
    };
    return html`<bk-button @click=${start}>Export 12 files</bk-button>`;
  },
};

/** A grid that loads in parts: skeletons keep the place, and the end says how much is there. The third part fails once. */
export const LoadingMore: StoryObj = {
  name: "Loading more",
  parameters: { width: "xl" },
  render: () => {
    const all = Object.values(photos), host = document.createElement("div"), total = 40;
    let have = 8, loading = false, error = "", tries = 0;
    const next = (e: Event) => {
      if ((e.target as BkLoadMore).loading) return;
      loading = true; error = "";
      draw();
      setTimeout(() => {
        loading = false;
        if (have === 24 && !tries++) error = "Cannot load the next pictures. Check your connection.";
        else have = Math.min(total, have + 8);
        draw();
      }, 1500);
    };
    const draw = () => render(html`<bk-grid min="2xs">${Array.from({ length: Math.min(total, have + (loading ? 8 : 0)) }, (_, i) => i < have
        ? html`<bk-image-tile src=${all[i % all.length].src} alt=${all[i % all.length].alt}></bk-image-tile>`
        : html`<bk-skeleton variant="block" style="--bk-skeleton-height: auto; --bk-skeleton-aspect-ratio: 1; --bk-skeleton-radius: var(--bk-radius-container, var(--bk-radius-lg)); --bk-skeleton-bg: var(--bk-layer-sunken-bg)"></bk-skeleton>`)}</bk-grid>
      <bk-load-more count=${have} total=${total} ?loading=${loading} error=${error || nothing} @loadmore=${next}></bk-load-more>`, host);
    draw();
    return host;
  },
};

/** All states next to each other, without a server: choose a look, a palette, a shape and a density in the toolbar to see them in the style of an app. */
export const AllStates: StoryObj = {
  name: "All states",
  parameters: { width: "2xl" },
  render: () => {
    const state = (name: string, src: string, content: TemplateResult, tone?: string, running = false) => html`<bk-image-tile ratio="16/9" src=${src || nothing} alt=${name} tone=${tone ?? nothing} ?running=${running}>${content}<span slot="caption">${name}</span></bk-image-tile>`;
    const tiles = html`
      ${state("Waits", photos.walk.src, html`<bk-progress slot="state" variant="ring" waiting hide-label label="Waits"><span slot="center">2</span></bk-progress><span slot="state">In the queue</span><small slot="state">120 pictures</small>`)}
      ${state("Starts", photos.dining.src, html`<bk-progress slot="state" variant="ring" running hide-label label="Starts"></bk-progress><span slot="state">Starting…</span><small slot="state">0:04</small>`, undefined, true)}
      ${state("Works", photos.coast.src, html`<bk-progress slot="state" variant="ring" running show-value value="64" hide-label label="Works"></bk-progress><span slot="state">Rendering</span><small slot="state">Picture 96 of 150 · 1:24</small>`, undefined, true)}
      ${state("Failed", photos.pool.src, html`<span slot="state">Out of memory</span><small slot="state">Stopped at picture 31 of 90</small><bk-button slot="state" size="sm" variant="outline" icon="refresh">Try again</bk-button>`, "danger")}
      ${state("Stopped", photos.ceramics.src, html`<bk-icon slot="state" name="close"></bk-icon><span slot="state">Stopped</span>`)}
      ${state("Ready", photos.boats.src, html``)}
      ${state("Waits, no picture", "", html`<bk-progress slot="state" variant="ring" waiting hide-label label="Waits"><span slot="center">3</span></bk-progress><span slot="state">In the queue</span><small slot="state">36 pictures</small>`)}
      ${state("Works, no picture", "", html`<bk-progress slot="state" variant="ring" running show-value value="40" hide-label label="Works"></bk-progress><span slot="state">Rendering</span><small slot="state">Step 12 of 30 · 0:18</small>`, undefined, true)}`;
    const parts = [[48, 48, "done"], [90, 31, "failed"], [150, 96, "running"], [60, 0, "waiting"], [120, 0, "waiting"], [36, 0, "waiting"]].map(([size, value, state]) => ({ size, value, state }));
    const live = html`${[photos.coast, photos.dining, photos.pool].map((p, i) => html`<bk-image-tile ratio=${["1", "3/4", "16/9"][i]} running src=${p.src} alt="Portrait ${i}"><bk-progress slot="state" variant="ring" running show-value value=${[64, 30, 82][i]} hide-label label="Works"></bk-progress><span slot="state">Rendering</span><small slot="state">Step ${[18, 9, 24][i]} of 30</small></bk-image-tile>`)}
      <bk-image-tile ratio="1" src=${photos.walk.src} alt="The first look"><bk-chip slot="bottom-start" variant="media" tone="accent">Step 21 of 30</bk-chip><bk-progress slot="bottom" size="sm" hide-label running label="Works" value="70"></bk-progress></bk-image-tile>`;
    const line = (name: string, src: string, content: TemplateResult, tone?: string, running = false) => html`<bk-image-tile ratio="16/9" state-placement="bottom" src=${src} alt=${name} tone=${tone ?? nothing} ?running=${running}>${content}<span slot="caption">${name}</span></bk-image-tile>`;
    const bottom = html`
      ${line("Waits, picture visible", photos.walk.src, html`<span slot="state">Next</span><small slot="state">120 pictures</small>`)}
      ${line("Works, picture visible", photos.coast.src, html`<span slot="state">Picture 96 of 150</span><small slot="state">1:24</small><bk-progress slot="state" size="sm" hide-label running label="Works" value="64"></bk-progress>`, undefined, true)}
      ${line("Failed, picture visible", photos.pool.src, html`<span slot="state">Out of memory</span><bk-button slot="state" size="sm" variant="outline" icon="refresh">Try again</bk-button>`, "danger")}
      ${line("Ready", photos.boats.src, html``)}`;
    const row = (state: string, heading: string, src: string, description: string, content: TemplateResult | typeof nothing = nothing) => html`<bk-tasks-item state=${state} heading=${heading} description=${description || nothing}><img slot="start" src=${src} alt="">${content}</bk-tasks-item>`;
    const ready = (heading: string, src: string, time: string) => row("done", heading, src, "", html`<span slot="end">${time}</span>`);
    // The list fits the words of its tray: a failed scene, scenes that work and wait, or all ready.
    const scenes = (tone: string) => html`<bk-tasks label="Scenes" divided>
      ${tone === "success" ? ready("House on the cliff", photos.coast.src, "2:10") : row("running", "House on the cliff", photos.coast.src, "Picture 96 of 150", html`<bk-progress slot="progress" size="sm" hide-label running label="House on the cliff" value="96" max="150"></bk-progress>`)}
      ${tone === "danger" ? row("error", "Tidal pool", photos.pool.src, "Out of memory", html`<bk-button slot="actions" size="sm" variant="soft" icon="refresh" label="Try again: Tidal pool"></bk-button>`) : ready("Tidal pool", photos.pool.src, "0:58")}
      ${tone === "success" ? ready("Dunes", photos.walk.src, "1:04") : row("pending", "Dunes", photos.walk.src, "Next")}
      ${tone === "success" ? ready("Terrace table", photos.dining.src, "1:12") : row("pending", "Terrace table", photos.dining.src, "2nd in the queue")}
      ${tone === "success" ? ready("Workshop", photos.ceramics.src, "0:41") : row("pending", "Workshop", photos.ceramics.src, "3rd in the queue")}
      ${ready("Harbour", photos.boats.src, "0:52")}
    </bk-tasks>`;
    const tray = (tone: string, open: boolean) => html`<bk-tasks-tray heading="Rendering the film" summary=${tone === "danger" ? "1 of 6 scenes · 1 failed" : "2 of 6 scenes · about 3 minutes left"} tone=${tone} ?open=${open}>
      ${open ? nothing : html`<img slot="start" src=${photos.coast.src} alt="">`}
      <bk-progress slot="progress" size="sm" hide-label running label="All scenes" .parts=${tone === "danger" ? parts : parts.map((p) => (p.state === "failed" ? { ...p, value: p.size, state: "done" } : p))}></bk-progress>
      ${scenes(tone)}
    </bk-tasks-tray>`;
    const part = (heading: string, content: TemplateResult) => html`<bk-stack><bk-text variant="h4"><h2>${heading}</h2></bk-text>${content}</bk-stack>`;
    const small = html`${[["Waits", photos.walk.src, ""], ["Works", photos.coast.src, "running"], ["Failed", photos.pool.src, "failed"], ["Ready", photos.boats.src, "done"]].map(([name, src, is]) => html`<bk-image-tile ratio="1" src=${src} alt=${name} tone=${is === "failed" ? "danger" : nothing} ?running=${is === "running"}>
      ${is === "" ? html`<bk-progress slot="state" variant="ring" waiting hide-label label=${name}><span slot="center">2</span></bk-progress>` : is === "running" ? html`<bk-progress slot="state" variant="ring" running show-value value="64" hide-label label=${name}></bk-progress>` : is === "failed" ? html`<bk-button slot="state" size="sm" variant="outline" icon="refresh" label="Try again"></bk-button>` : nothing}</bk-image-tile>`)}`;
    return html`<bk-stack>
      ${part("The whole", html`<bk-progress label="Rendering the film" show-value running .parts=${parts}>1 of 6 scenes · 1 failed · about 3 minutes left</bk-progress>`)}
      ${part("Tiles, the picture stays visible", html`<bk-grid min="sm">${bottom}</bk-grid>`)}
      ${part("Tiles, the state in the middle", html`<bk-grid min="sm">${tiles}</bk-grid>`)}
      ${part("Other sizes and ratios", html`<bk-grid min="xs">${live}</bk-grid><bk-grid min="2xs">${small}</bk-grid>`)}
      ${part("Trays", html`<bk-grid min="md"><div>${tray("danger", true)}</div><bk-stack>
        ${tray("neutral", false)}
        <bk-tasks-tray heading="The film is ready" summary="6 scenes in 7 minutes" tone="success"><bk-icon slot="start" name="check-circle"></bk-icon><bk-button slot="actions" size="sm" variant="soft">Open</bk-button>${scenes("success")}</bk-tasks-tray>
        <bk-cluster>
          <bk-tasks-tray variant="pill" heading="Rendering the film" summary="2 of 6"><bk-progress slot="start" variant="ring" running hide-label label="All scenes" value="40"></bk-progress>${scenes("neutral")}</bk-tasks-tray>
          <bk-tasks-tray variant="pill" heading="Rendering the film" summary="1 failed" tone="danger"><bk-progress slot="start" variant="ring" running hide-label label="All scenes" value="70"></bk-progress>${scenes("danger")}</bk-tasks-tray>
          <bk-tasks-tray variant="pill" heading="The film is ready" summary="Ready" tone="success"><bk-icon slot="start" name="check-circle"></bk-icon>${scenes("success")}</bk-tasks-tray>
        </bk-cluster></bk-stack></bk-grid>`)}
      ${part("The end of a list", html`<bk-grid min="sm"><bk-load-more count="48" total="120"></bk-load-more><bk-load-more count="48" total="120" loading></bk-load-more>
        <bk-load-more count="48" total="120" error="Cannot load the next pictures."></bk-load-more><bk-load-more count="120" total="120"></bk-load-more></bk-grid>`)}
      ${part("Toasts", html`<bk-cluster><bk-button @click=${() => {
        toast("File 5 of 12", { heading: "Export", progress: 0.42, actions: [{ label: "Cancel", onClick: () => {} }] });
        toast("Packing the pictures", { heading: "Backup", progress: null });
        toast("12 files are ready.", { heading: "Export", tone: "success", duration: 0, action: { label: "Download", onClick: () => {} } });
        toast("The disk is full after 7 of 12 files.", { heading: "Export", tone: "danger", duration: 0, action: { label: "Try again", onClick: () => {} } });
      }}>Show the toasts</bk-button></bk-cluster>`)}
    </bk-stack>`;
  },
};
