import { html, nothing, type TemplateResult } from "lit";
import { FOUND, MODEL, SHOWN, type State } from "./data.js";
import type { App } from "./frame.js";
import { summary } from "./keys.js";
import { padPicture } from "./pad.js";
import "../../../components/bk-alert.js";
import "../../../components/bk-button.js";
import "../../../components/bk-card.js";
import "../../../components/bk-chip.js";
import "../../../components/bk-empty-state.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-icon-tile.js";
import "../../../components/bk-item.js";
import "../../../components/bk-item-group.js";
import "../../../components/bk-page-header.js";
import "../../../components/bk-progress.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-switch.js";
import "../../../components/bk-text.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/add.js";
import "../../../icons/set/apps.js";
import "../../../icons/set/check.js";
import "../../../icons/set/download.js";
import "../../../icons/set/keyboard.js";
import "../../../icons/set/mic.js";
import "../../../icons/set/visibility.js";
import "../../../icons/set/warning.js";
// end of icons

const checked = (e: Event) => (e.target as HTMLInputElement).checked;

/** The download of the speech model, or what went wrong with it. */
const download = (app: App) => {
  const { voice } = app.state;
  if (voice.state === "loading") return html`<bk-card><bk-progress label="Speech model" value=${voice.loaded} max=${MODEL} unit="megabyte" show-value eta>You can close the window. The download goes on.</bk-progress></bk-card>`;
  if (voice.state === "failed") return html`<bk-alert tone="danger" heading="The download stopped">Check the connection to the internet. The part that is here stays.
    <bk-button slot="actions" size="sm" @click=${() => app.load()}>Try again</bk-button></bk-alert>`;
  return nothing;
};

/** Whether all is well, in one sentence, and the one thing to do. The first case that applies wins. */
function verdict(app: App): { icon: string; tone: string; heading: string; text: string; action?: TemplateResult } {
  const { keypads, voice, keys, allowed } = app.state;
  const action = (text: string, run: () => void) => html`<bk-button slot="actions" variant="solid" tone="accent" @click=${run}>${text}</bk-button>`;
  if (!keypads.length) return { icon: "keyboard", tone: "neutral", heading: "Connect a keypad", text: "Plug it into this computer, or choose one in your network.", action: action("Connect a keypad", () => app.go("#/setup")) };
  if (!keypads.some((k) => k.way)) return { icon: "warning", tone: "warning", heading: `${keypads[0].name} does not answer`, text: "Is the keypad on, and on the cable or in the same network?", action: action("Search again", () => app.set({ keypads: [FOUND[0]] })) };
  if (voice.state === "failed") return { icon: "warning", tone: "warning", heading: "The download stopped", text: "The keypad works. Dictation needs the rest of the speech model.", action: action("Try again", () => app.load()) };
  if (voice.state === "loading") return { icon: "download", tone: "neutral", heading: "Almost ready", text: "The keypad works. Dictation starts when the speech model is here." };
  if (allowed && !keys.length) return { icon: "keyboard", tone: "neutral", heading: "Choose your first key", text: "The keypad is connected, but it has no keys yet.", action: action("Choose a key", () => { app.go("#/keys"); app.show({ flow: { list: "new" } }); }) };
  return { icon: "check", tone: "success", heading: "All is well", text: `${keypads[0].name} is connected and ready.` };
}

/** One row for each topic. The normal state is quiet text. Only a state that needs the user has a chip. */
function topics({ keypads, voice, allowed, keys, shown }: State) {
  const there = keypads.some((k) => k.way);
  return [
    { page: "keypads", icon: "keyboard", name: "Keypads", text: keypads.map((k) => k.name).join(", ") || "None yet", state: there ? "Connected" : keypads.length ? "Not connected" : "", attention: !there && keypads.length > 0 },
    { page: "keys", icon: "apps", name: "Keys", text: allowed ? summary(keys) : "The keypad presses no keys", state: allowed ? "On" : "Off" },
    { page: "voice", icon: "mic", name: "Dictation", text: voice.state === "off" ? "Talk instead of typing" : "Hold a key and talk",
      state: { off: "Off", loading: "Loading", failed: "Stopped", ready: "On" }[voice.state], attention: voice.state === "failed" },
    { page: "access", icon: "visibility", name: "What the keypad shows", text: SHOWN.filter(([id]) => shown.includes(id)).map(([, , name]) => name).join(", ") || "Nothing of this computer", state: shown.length ? "On" : "Off" },
  ];
}

export function overviewPage(app: App) {
  const v = verdict(app);
  const { keys, keypads, allowed } = app.state;
  return html`<bk-stack>
    <bk-page-header heading=${v.heading} description=${v.text}>
      <bk-icon-tile slot="start" size="lg" icon=${v.icon} tone=${v.tone}></bk-icon-tile>${v.action ?? nothing}
    </bk-page-header>
    ${app.state.voice.state === "loading" ? download(app) : nothing}
    <bk-grid class="overview" ratio="3:2" min="md" align="start">
    <bk-item-group label="Topics" surface divided>
      ${topics(app.state).map((t) => html`<bk-item href=${`#/${t.page}`} description=${t.text}>
        <bk-icon-tile slot="start" icon=${t.icon}></bk-icon-tile>${t.name}
        ${!t.state ? nothing : t.attention
          ? html`<bk-chip slot="end" size="sm" tone="warning" dot>${t.state}</bk-chip>`
          : html`<bk-text slot="end" variant="small" muted>${t.state}</bk-text>`}
      </bk-item>`)}
    </bk-item-group>
    ${padPicture(app, keys, `The keypad shows ${summary(keys)}`, { off: !keypads.some((k) => k.way) || !allowed })}
    </bk-grid>
  </bk-stack>`;
}

const WAYS = { cable: "Connected over the cable", wifi: "Connected over the Wi-Fi" };

export function keypadsPage(app: App) {
  const { keypads } = app.state;
  const add = (solid = false) => html`<bk-button slot="actions" icon="add" variant=${solid ? "solid" : "outline"} tone=${solid ? "accent" : "neutral"} @click=${() => app.go("#/setup")}>Connect a keypad</bk-button>`;
  return html`<bk-stack>
    <bk-page-header heading="Keypads" description="A keypad on the cable connects by itself.">${keypads.length ? add() : nothing}</bk-page-header>
    ${keypads.length
      ? html`<bk-item-group label="Keypads" surface divided>${keypads.map((k) => html`<bk-item description=${k.way ? WAYS[k.way] : "Not connected"}>
          <bk-icon-tile slot="start" icon="keyboard"></bk-icon-tile>${k.name}
          ${k.way ? nothing : html`<bk-chip slot="end" size="sm" tone="warning" dot>Not connected</bk-chip>`}
          <bk-button slot="end" size="sm" @click=${() => app.set({ keypads: keypads.filter((x) => x !== k) })}>Disconnect</bk-button>
        </bk-item>`)}</bk-item-group>`
      : html`<bk-empty-state icon="keyboard" heading="No keypad yet">Plug one into this computer, or choose one in your network.${add(true)}</bk-empty-state>`}
  </bk-stack>`;
}

export function voicePage(app: App) {
  const { voice } = app.state;
  const on = voice.state !== "off";
  return html`<bk-stack>
    <bk-page-header heading="Dictation" description="Hold a key, say the text, and the app writes it."></bk-page-header>
    ${download(app)}
    <bk-card><bk-switch label="Dictation" description=${voice.state === "ready" ? "The speech model is on this computer. No sound leaves it."
      : on ? "Starts when the speech model is here. Your voice stays on this computer." : `Loads ${MODEL} MB once. Your voice stays on this computer.`} .checked=${on}
      @change=${(e: Event) => (checked(e) ? app.load() : app.set({ voice: { state: "off" } }))}></bk-switch></bk-card>
  </bk-stack>`;
}

export function accessPage(app: App) {
  const { shown } = app.state;
  return html`<bk-stack>
    <bk-page-header heading="What the keypad shows" description="The keypad gets only what is on here."></bk-page-header>
    <bk-item-group label="What the keypad shows" surface divided>${SHOWN.map(([id, icon, name, description]) => html`<bk-item description=${description}>
      <bk-icon-tile slot="start" icon=${icon}></bk-icon-tile>${name}
      <bk-switch slot="end" aria-label=${name} .checked=${shown.includes(id)}
        @change=${(e: Event) => app.set({ shown: checked(e) ? [...shown, id] : shown.filter((x) => x !== id) })}></bk-switch>
    </bk-item>`)}</bk-item-group>
  </bk-stack>`;
}

export const generalPage = (app: App) => html`<bk-stack>
  <bk-page-header heading="General" description="Marblefinch 2.4"></bk-page-header>
  <bk-card><bk-switch label="Start with the computer" description="The keypad works only while Marblefinch runs." .checked=${app.state.autostart}
    @change=${(e: Event) => app.set({ autostart: checked(e) })}></bk-switch></bk-card>
  <bk-item-group label="Setup" surface><bk-item description="Nothing is deleted.">Go through the setup again
    <bk-button slot="end" size="sm" @click=${() => app.go("#/setup")}>Start</bk-button></bk-item></bk-item-group>
</bk-stack>`;
