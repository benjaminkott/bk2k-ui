import { html, nothing } from "lit";
import { fact, openDialog } from "./form.js";
import { logo } from "./stage.js";
import "../../../components/bk-alert.js";
import "../../../components/bk-button.js";
import "../../../components/bk-card.js";
import "../../../components/bk-chart-line.js";
import "../../../components/bk-chart-sparkline.js";
import "../../../components/bk-chart-stacked-bar.js";
import "../../../components/bk-checkbox.js";
import "../../../components/bk-checkbox-group.js";
import "../../../components/bk-chip.js";
import "../../../components/bk-cluster.js";
import "../../../components/bk-dialog.js";
import "../../../components/bk-facts.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-icon-tile.js";
import "../../../components/bk-link.js";
import "../../../components/bk-meter.js";
import "../../../components/bk-page-header.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-stat.js";
import "../../../components/bk-table.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/bolt.js";
import "../../../icons/set/dns.js";
import "../../../icons/set/local-fire-department.js";
import "../../../icons/set/memory.js";
import "../../../icons/set/restart-alt.js";
import "../../../icons/set/sd-card.js";
import "../../../icons/set/wifi.js";
// end of icons

/*
 * The state of the device: a small board with a microcontroller, 320 kB of fast memory, 8 MB of external memory and 16 MB
 * of storage. The values are invented and fixed, so each run of the visual check shows the same page. An app loads them
 * again every few seconds (BUILDING.md, "Live data").
 */

/** A part of a limit. From 75 % the bar warns, from 90 % it is critical. */
const usage = (label: string, used: number, total: number, text: string, note: unknown = nothing) => html`<bk-meter label=${label} min="0" max=${total}
  value=${used} low=${total * 0.75} high=${total * 0.9} optimum="0" show-value value-text=${text}>${note}</bk-meter>`;

const CORE_0 = [22, 24, 31, 28, 26, 35, 48, 62, 58, 44, 39, 36, 33, 41, 52, 47, 38, 34, 31, 34];
const CORE_1 = [41, 44, 40, 43, 58, 61, 49, 45, 42, 44, 57, 63, 51, 46, 43, 45, 59, 60, 48, 46];
const FREE = [146, 145, 146, 141, 128, 126, 139, 143, 142, 143, 129, 124, 138, 142, 141, 140, 127, 125, 137, 138];
const HEAT = [46, 46, 46, 47, 47, 47, 48, 48, 48, 48, 49, 49, 48, 48, 48, 48, 48, 48, 48, 48];
const SIGNAL = [80, 81, 83, 82, 82, 79, 78, 80, 82, 83, 83, 82, 81, 82, 82, 80, 81, 82, 83, 82];
const POWER = [1.3, 1.3, 1.2, 1.3, 1.5, 1.6, 1.4, 1.3, 1.3, 1.3, 1.5, 1.6, 1.4, 1.3, 1.3, 1.3, 1.5, 1.5, 1.3, 1.3];
const clock = (i: number) => `14:${30 + Math.floor((i * 6) / 60)}:${String((i * 6) % 60).padStart(2, "0")}`;
const LOAD = CORE_0.map((first, i) => ({ at: clock(i), first, second: CORE_1[i] }));
const MEMORY = FREE.map((free, i) => ({ at: clock(i), free }));

const FIGURES = [
  { label: "Processor", icon: "memory", value: 40, unit: "%", note: "2 cores, 240 MHz", trend: CORE_0 },
  { label: "Memory", icon: "dns", value: 57, unit: "%", note: "138 kB of 320 kB free", trend: FREE.map((f) => 320 - f) },
  { label: "Storage for files", icon: "sd-card", value: 93, unit: "%", note: "0.5 MB of 7 MB free", trend: [84, 84, 85, 86, 86, 88, 89, 90, 91, 93] },
  { label: "Temperature", icon: "local-fire-department", value: 48, unit: "°C", note: "The limit is 85 °C", trend: HEAT },
  { label: "Wi-Fi", icon: "wifi", value: -52, unit: "dBm", note: "Strong, channel 6", trend: SIGNAL },
  { label: "Power", icon: "bolt", value: 1.3, unit: "W", note: "5.1 V, 256 mA from USB", trend: POWER },
] as const;

const USERS = [
  { id: "noonpetal", name: "Noonpetal", cpu: 6.2, memory: 64, storage: 210 },
  { id: "tallyway", name: "Tallyway", cpu: 4.1, memory: 58, storage: 120 },
  { id: "paylark", name: "Paylark", cpu: 2.6, memory: 42, storage: 140 },
  { id: "bramblecart", name: "Bramblecart", cpu: 0.8, memory: 24, storage: 90 },
  { id: "inkwhistle", name: "Inkwhistle", cpu: 0.3, memory: 18, storage: 180 },
] as const;

const figures = () => html`<bk-grid cols="3" min="xs">${FIGURES.map((f) => html`<bk-card>
  <bk-stat label=${f.label} value=${f.value} unit=${f.unit} note=${f.note}>
    <bk-icon-tile slot="start" icon=${f.icon}></bk-icon-tile>
    <bk-chart-sparkline slot="chart" label=${`${f.label} in the last two minutes`} .values=${[...f.trend]}></bk-chart-sparkline>
  </bk-stat>
</bk-card>`)}</bk-grid>`;

const load = () => html`<bk-grid cols="2">
  <bk-card heading="Load" description="The last two minutes, in percent" level="2">
    <bk-chart-line bare variant="area" x="at" x-type="category" min="0" .data=${LOAD}
      .series=${[{ key: "first", label: "Core 1, network" }, { key: "second", label: "Core 2, screen" }]}></bk-chart-line>
  </bk-card>
  <bk-card heading="Free memory" description="The last two minutes, in kB. A line that falls for hours is a fault of an app" level="2">
    <bk-chart-line bare variant="area" x="at" x-type="category" min="0" .data=${MEMORY} .series=${[{ key: "free", label: "Free" }]}></bk-chart-line>
  </bk-card>
</bk-grid>`;

const MB = { style: "unit", unit: "megabyte", maximumFractionDigits: 1 } as const;
const KB = { style: "unit", unit: "kilobyte", maximumFractionDigits: 0 } as const;

const parts = () => html`<bk-grid cols="2">
  <bk-card heading="Fast memory" description="182 kB of 320 kB in use" level="2"><bk-stack>
    <bk-chart-stacked-bar show="amount" max="320" rest-label="Free" .valueFormat=${KB}
      .data=${[{ label: "System", value: 96 }, { label: "Wi-Fi", value: 54 }, { label: "Apps", value: 32 }]}></bk-chart-stacked-bar>
    <bk-facts min="2xs">${fact("Largest free block", "86 kB")}${fact("Lowest today", "71 kB free")}</bk-facts>
  </bk-stack></bk-card>
  <bk-card heading="External memory" description="3.1 MB of 8 MB in use" level="2"><bk-stack>
    <bk-chart-stacked-bar show="amount" max="8" rest-label="Free" .valueFormat=${MB}
      .data=${[{ label: "Pictures", value: 1.6 }, { label: "Screen", value: 0.9 }, { label: "Fonts", value: 0.4 }, { label: "Apps", value: 0.2 }]}></bk-chart-stacked-bar>
    <bk-facts min="2xs">${fact("Pictures on the screen", "2 buffers")}${fact("Lowest today", "4.2 MB free")}</bk-facts>
  </bk-stack></bk-card>
  <bk-card heading="Storage" description="16 MB on the board" level="2">
    <bk-button slot="actions" size="sm" @click=${(e: Event) => openDialog(e, "clean")}>Clean up</bk-button>
    <bk-stack>
      ${usage("Files", 6.5, 7, "93 %", "6.5 MB of 7 MB, pictures and fonts")}${usage("Firmware", 1.9, 3, "63 %", "1.9 MB of 3 MB. A second area has the version before")}
      ${usage("Apps", 0.74, 2, "37 %", "740 kB of 2 MB")}${usage("Settings", 0.1, 1, "10 %", "84 kB of 1 MB")}
    </bk-stack>
  </bk-card>
  <bk-card heading="SD card" description="4.8 GB of 32 GB in use" level="2">
    <bk-chip slot="actions" size="sm" dot tone="success">Ready</bk-chip>
    <bk-stack>
      ${usage("Space", 4.8, 32, "15 %", "Pictures, backups and the log")}
      <bk-facts min="2xs">${fact("Read", "18 MB/s")}${fact("Write", "9 MB/s")}${fact("Format", "FAT32")}${fact("Faults", "None")}</bk-facts>
    </bk-stack>
  </bk-card>
</bk-grid>`;

const users = () => html`<bk-grid ratio="2:1">
  <bk-card heading="Use by app" description="The app that uses the most is first" level="2"><bk-table flush responsive="cards" label="Use by app">
    <table>
      <thead><tr>
        <th scope="col" data-card="title">App</th><th scope="col" data-card="block">Processor</th>
        <th scope="col" data-type="number">Memory</th><th scope="col" data-type="number">Storage</th>
      </tr></thead>
      <tbody>${USERS.map((u) => html`<tr>
        <td><bk-cluster nowrap>${logo(u.id, "sm", null)}<bk-link href=${`#/apps/${u.id}`}>${u.name}</bk-link></bk-cluster></td>
        <td><bk-meter tone="accent" aria-label=${`Processor, ${u.name}`} max="10" value=${u.cpu} show-value value-text=${`${u.cpu} %`}></bk-meter></td>
        <td data-type="number">${u.memory} kB</td><td data-type="number">${u.storage} kB</td>
      </tr>`)}</tbody>
    </table>
  </bk-table></bk-card>
  <bk-card heading="Device" description="tilewick-01" level="2">
    <bk-facts layout="rows">
      ${fact("Version", "Tilewick 4.2")}${fact("Board", "Revision C")}${fact("Screen", "480 × 480, 4 inch")}${fact("Frames", "58 each second")}
      ${fact("Last restart", "3 May, update")}${fact("Serial number", "TW-0001-0042")}
    </bk-facts>
  </bk-card>
</bk-grid>`;

export const devicePage = () => html`<bk-stack>
  <bk-page-header heading="Device" description="tilewick-01, on for 11 days and 4 hours">
    <bk-icon-tile slot="start" size="lg" icon="memory"></bk-icon-tile>
    <bk-chip slot="badges" dot tone="danger">1 problem</bk-chip>
    <bk-button slot="actions" icon="restart-alt" @click=${(e: Event) => openDialog(e, "restart")}>Restart</bk-button>
  </bk-page-header>
  <bk-alert tone="danger" heading="The storage for files is almost full">0.5 MB are free. Clean up, or move the pictures to the SD card.</bk-alert>
  ${figures()}${load()}${parts()}${users()}
  <bk-dialog data-dialog="clean" size="sm" heading="Clean up the storage?" description="You get about 3.4 MB.">
    <bk-checkbox-group label="Delete">
      <bk-checkbox value="pictures" checked description="2.6 MB. The apps load them again.">Loaded pictures</bk-checkbox>
      <bk-checkbox value="fonts" checked description="0.8 MB">Fonts that no app uses</bk-checkbox>
    </bk-checkbox-group>
    <bk-button slot="footer" data-close value="cancel">Cancel</bk-button>
    <bk-button slot="footer" data-close value="clean" variant="solid" tone="accent">Clean up</bk-button>
  </bk-dialog>
  <bk-dialog data-dialog="restart" size="sm" heading="Restart the screen?">
    <p>The screen is off for about 10 seconds. The settings stay.</p>
    <bk-button slot="footer" data-close value="cancel">Cancel</bk-button>
    <bk-button slot="footer" data-close value="restart" variant="solid" tone="accent">Restart</bk-button>
  </bk-dialog>
</bk-stack>`;
