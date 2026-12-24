import { html, nothing } from "lit";
import { fact, openDialog } from "./form.js";
import type { BkSegmented } from "../../../components/bk-segmented.js";
import "../../../components/bk-alert.js";
import "../../../components/bk-bar.js";
import "../../../components/bk-button.js";
import "../../../components/bk-card.js";
import "../../../components/bk-chip.js";
import "../../../components/bk-code.js";
import "../../../components/bk-dialog.js";
import "../../../components/bk-facts.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-icon-tile.js";
import "../../../components/bk-input-file.js";
import "../../../components/bk-item.js";
import "../../../components/bk-item-group.js";
import "../../../components/bk-page-header.js";
import "../../../components/bk-progress.js";
import "../../../components/bk-segmented.js";
import "../../../components/bk-segmented-item.js";
import "../../../components/bk-select.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-switch.js";
import "../../../components/bk-text.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/archive.js";
import "../../../icons/set/check.js";
import "../../../icons/set/check-circle.js";
import "../../../icons/set/delete.js";
import "../../../icons/set/download.js";
import "../../../icons/set/error.js";
import "../../../icons/set/history.js";
import "../../../icons/set/restart-alt.js";
import "../../../icons/set/update.js";
import "../../../icons/set/warning.js";
import "../../../icons/set/wifi.js";
import "../../../icons/set/wifi-off.js";
// end of icons

/* The pages for the care of the device: the firmware, the backup, the reset and the log. */

export interface UpdateState { progress?: number; done?: boolean }
interface UpdatesOptions { update: UpdateState; install: () => void; go: (to: string) => void }

const NEWS = [["Night", "The screen can show only the clock."], ["Network", "It finds the Wi-Fi again after a restart of the router."], ["Store", "The previews load faster."]] as const;

const firmware = ({ update, install }: UpdatesOptions) => update.done
  ? html`<bk-alert tone="success" heading="Tilewick 4.3 is installed">The screen restarted at 14:32. All apps are on.</bk-alert>`
  : html`<bk-card heading="Tilewick 4.3 is available" description="1.9 MB, 12 May 2026" level="2">
    <bk-icon-tile slot="start" icon="update" tone="accent"></bk-icon-tile>
    <bk-stack>
      <bk-item-group label="What is new" divided>${NEWS.map(([name, text]) => html`<bk-item icon="check" description=${text}>${name}</bk-item>`)}</bk-item-group>
      ${update.progress === undefined ? nothing : html`<bk-progress label=${update.progress < 60 ? "Loading the firmware" : "Writing the firmware"} value=${update.progress} max="100" show-value></bk-progress>
        <bk-text variant="small" muted>Do not pull the cable. The screen restarts at the end.</bk-text>`}
    </bk-stack>
    <bk-button slot="footer" variant="solid" tone="accent" icon="download" ?disabled=${update.progress !== undefined} @click=${install}>Install</bk-button>
  </bk-card>`;

const confirm = (name: string, heading: string, text: string, label: string, danger: boolean, then?: () => void) => html`<bk-dialog data-dialog=${name} size="sm" role=${danger ? "alertdialog" : nothing} heading=${heading}
  @close=${(e: CustomEvent<{ returnValue?: string }>) => { if ((e.target as HTMLDialogElement).returnValue === "yes") then?.(); }}>
  <p>${text}</p>
  <bk-button slot="footer" data-close value="cancel">Cancel</bk-button>
  <bk-button slot="footer" data-close value="yes" variant="solid" tone=${danger ? "danger" : "accent"}>${label}</bk-button>
</bk-dialog>`;

export const updatesPage = (o: UpdatesOptions) => html`<bk-stack>
  <bk-page-header heading="Updates and backup" description=${`Tilewick ${o.update.done ? "4.3" : "4.2"} is on the screen.`}>
    ${o.update.done ? nothing : html`<bk-chip slot="badges" dot tone="accent">Update available</bk-chip>`}
  </bk-page-header>
  <bk-grid ratio="1:1" min="lg">
    <bk-stack>
      ${firmware(o)}
      <bk-card heading="Automatic updates" level="2"><bk-stack>
        <bk-switch label="Install updates at night" description="Between 03:00 and 04:00. The screen is off for about one minute." label-position="start" checked></bk-switch>
        <bk-switch label="Update the apps too" label-position="start" checked></bk-switch>
        <bk-select label="Versions" value="stable" hint="Early versions can have faults."><option value="stable">Finished versions</option><option value="early">Early versions too</option></bk-select>
      </bk-stack></bk-card>
      <bk-card heading="Firmware from a file" description="For a screen without a connection to the internet" level="2">
        <bk-input-file label="Firmware" accept=".bin" hint="A file with the ending .bin, up to 3 MB"></bk-input-file>
      </bk-card>
    </bk-stack>
    <bk-stack>
      <bk-card heading="Versions on the screen" description="The screen keeps two versions. If a new one does not start, it goes back by itself" level="2">
        <bk-item-group label="Versions on the screen" divided>
          <bk-item icon="check-circle" description="Since 3 May 2026">${o.update.done ? "Tilewick 4.3" : "Tilewick 4.2"}<bk-chip slot="end" size="sm" dot tone="success">In use</bk-chip></bk-item>
          <bk-item icon="history" description="The version before">${o.update.done ? "Tilewick 4.2" : "Tilewick 4.1"}<bk-button slot="end" size="sm" @click=${(e: Event) => openDialog(e, "back")}>Go back</bk-button></bk-item>
        </bk-item-group>
      </bk-card>
      <bk-card heading="Backup" description="The settings, the apps and their sign-ins" level="2">
        <bk-button slot="actions" size="sm" icon="download">Save a backup</bk-button>
        <bk-stack>
          <bk-switch label="Make a backup every night" description="On the SD card. The screen keeps the last 7." label-position="start" checked></bk-switch>
          <bk-item-group label="Backups" divided>${[["Today, 02:00", "84 kB"], ["Yesterday, 02:00", "84 kB"], ["12 May 2026, 02:00", "81 kB"]].map(([when, size]) => html`<bk-item icon="archive" description=${size}>${when}
            <bk-button slot="end" size="sm" aria-label=${`Restore the backup: ${when}`} @click=${(e: Event) => openDialog(e, "restore")}>Restore</bk-button></bk-item>`)}</bk-item-group>
          <bk-input-file label="Restore from a file" accept=".json"></bk-input-file>
        </bk-stack>
      </bk-card>
      <bk-card heading="Restart and reset" level="2"><bk-item-group label="Restart and reset" divided>
        <bk-item icon="restart-alt" description="The settings stay.">Restart<bk-button slot="end" size="sm" @click=${(e: Event) => openDialog(e, "restart")}>Restart</bk-button></bk-item>
        <bk-item icon="wifi-off" description="The screen starts its own network.">Forget the Wi-Fi<bk-button slot="end" size="sm" @click=${(e: Event) => openDialog(e, "forget")}>Forget</bk-button></bk-item>
        <bk-item icon="delete" description="All apps, settings and files are gone.">Factory settings<bk-button slot="end" size="sm" tone="danger" @click=${(e: Event) => openDialog(e, "reset")}>Reset</bk-button></bk-item>
      </bk-item-group></bk-card>
    </bk-stack>
  </bk-grid>
  ${confirm("back", "Go back to the version before?", "The screen restarts. The settings and the apps stay.", "Go back", false)}
  ${confirm("restore", "Restore this backup?", "It replaces the settings and the apps that are on the screen now.", "Restore", false)}
  ${confirm("restart", "Restart the screen?", "The screen is off for about 10 seconds.", "Restart", false)}
  ${confirm("forget", "Forget the Wi-Fi?", "This page closes. Connect to the network “Tilewick-01 setup” to choose a new one.", "Forget", true, () => o.go("#/start"))}
  ${confirm("reset", "Reset the screen?", "This deletes all apps, settings and files on the screen. You cannot undo it.", "Reset", true, () => o.go("#/start"))}
</bk-stack>`;

/* ---- Log ---- */

export type Level = "all" | "warning" | "error";
const LINES = [
  ["14:18:30", "info", "paylark", "2 sources, 310 ms"], ["14:19:44", "warning", "wifi", "Connection lost. Next try in 2 s"],
  ["14:19:47", "info", "wifi", "Connected to Harbour Office, channel 6, -52 dBm"], ["14:19:47", "info", "wifi", "Address 192.0.2.40"],
  ["14:19:48", "info", "broker", "Connected to broker.example.com:8883"], ["14:20:00", "info", "system", "Free memory 141 kB, largest block 88 kB"],
  ["14:21:05", "info", "time", "Synced with time.example.com, 38 ms"], ["14:21:12", "info", "screen", "Brightness 62 %, 310 lx"],
  ["14:22:40", "warning", "bramblecart", "192.0.2.50 does not answer. Next try in 60 s"], ["14:23:40", "warning", "bramblecart", "192.0.2.50 does not answer. Next try in 120 s"],
  ["14:25:02", "info", "button", "Right button, press: next app"], ["14:26:18", "error", "noonpetal", "192.0.2.42: 401, the sign-in is not valid"],
  ["14:26:18", "warning", "noonpetal", "No more tries until the password changes"], ["14:28:00", "warning", "storage", "Files: 0.5 MB of 7 MB free"],
  ["14:30:00", "info", "system", "Free memory 138 kB, largest block 86 kB"], ["14:31:12", "info", "tallyway", "2 sources, 270 ms"],
] as const;
const esc = "\u001b";
const COLOUR = { info: "2", warning: "33", error: "31" } as const;

export const logPage = (level: Level, choose: (level: Level) => void) => {
  const lines = LINES.filter(([, l]) => level === "all" || l === "error" || l === level);
  return html`<bk-stack>
    <bk-page-header heading="Log" description="The last lines of the screen. The oldest line is first.">
      <bk-button slot="actions" icon="download">Save the log</bk-button>
    </bk-page-header>
    <bk-bar>
      <bk-segmented aria-label="Level" .value=${level} @change=${(e: Event) => choose((e.currentTarget as BkSegmented).value as Level)}>
        <bk-segmented-item value="all">All</bk-segmented-item><bk-segmented-item value="warning">Warnings</bk-segmented-item><bk-segmented-item value="error">Errors</bk-segmented-item>
      </bk-segmented>
      <bk-text slot="end" variant="small" muted>${lines.length === 1 ? "1 line" : `${lines.length} lines`}</bk-text>
    </bk-bar>
    <bk-code variant="terminal" ansi wrap copyable>${lines.map(([at, l, from, text]) => `${esc}[2m${at}${esc}[0m ${esc}[${COLOUR[l]}m${l.padEnd(7)}${esc}[0m ${from.padEnd(11)} ${text}`).join("\n")}</bk-code>
    <bk-card heading="What the log contains" level="2"><bk-stack>
      <bk-select label="Detail" value="info" hint="More detail makes the screen slower."><option value="error">Errors only</option><option value="info">Normal</option><option value="debug">All details</option></bk-select>
      <bk-switch label="Keep the log on the SD card" description="Without it, the log is gone after a restart." label-position="start"></bk-switch>
      <bk-facts min="2xs">${fact("Last restart", "3 May 2026")}${fact("Reason", "Update")}${fact("Faults this month", "None")}</bk-facts>
    </bk-stack></bk-card>
  </bk-stack>`;
};
