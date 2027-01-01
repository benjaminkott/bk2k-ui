import { html, nothing, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { imageLevels } from "../../../components/bk-chart-levels.js";
import { noImageEdits, type BkImageEditor, type ImageEdits } from "../../../components/bk-image-editor.js";
import type { BkDialog } from "../../../components/bk-dialog.js";
import type { BkImageAreas, ImageArea } from "../../../components/bk-image-areas.js";
import type { BkImageCrops, ImageCropItem } from "../../../components/bk-image-crops.js";
import type { BkImageStrip, ImageStripItem } from "../../../components/bk-image-strip.js";
import type { BkImageTile } from "../../../components/bk-image-tile.js";
import type { BkInputSlider } from "../../../components/bk-input-slider.js";
import type { BkImageCompare } from "../../../components/bk-image-compare.js";
import type { BkImageViewer } from "../../../components/bk-image-viewer.js";
import type { BkSegmented } from "../../../components/bk-segmented.js";
import { confirmDialog, promptDialog } from "../../../components/confirm.js";
import { toast } from "../../../components/bk-toast-group.js";
import { renderImageEdits } from "../../../image-edits.js";
import { colourCard } from "../../colour-card.js";
import { backgrounds, presets, profiles, sessions, valuesOf, type Picture, type Recipe, type Session } from "./sessions.js";
import "../../../components/bk-action-bar.js";
import "../../../components/bk-menu-context.js";
import "../../../components/bk-bar.js";
import "../../../components/bk-button.js";
import "../../../components/bk-button-value.js";
import "../../../components/bk-chart-levels.js";
import "../../../components/bk-checkbox.js";
import "../../../components/bk-checkbox-group.js";
import "../../../components/bk-chip.js";
import "../../../components/bk-dialog.js";
import "../../../components/bk-disclosure.js";
import "../../../components/bk-facts-item.js";
import "../../../components/bk-facts.js";
import "../../../components/bk-empty-state.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-icon.js";
import "../../../components/bk-image-areas.js";
import "../../../components/bk-image-compare.js";
import "../../../components/bk-image-crops.js";
import "../../../components/bk-image-editor.js";
import "../../../components/bk-image-strip.js";
import "../../../components/bk-image-tile.js";
import "../../../components/bk-image-viewer.js";
import "../../../components/bk-item.js";
import "../../../components/bk-item-group.js";
import "../../../components/bk-menu.js";
import "../../../components/bk-menu-divider.js";
import "../../../components/bk-menu-item.js";
import "../../../components/bk-menu-label.js";
import "../../../components/bk-menu-list.js";
import "../../../components/bk-nav.js";
import "../../../components/bk-nav-divider.js";
import "../../../components/bk-nav-item.js";
import "../../../components/bk-input-slider.js";
import "../../../components/bk-pane.js";
import "../../../components/bk-panel.js";
import "../../../components/bk-picture.js";
import "../../../components/bk-segmented.js";
import "../../../components/bk-segmented-item.js";
import "../../../components/bk-select.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-stage.js";
import "../../../components/bk-text.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/add.js";
import "../../../icons/set/arrow-back.js";
import "../../../icons/set/block.js";
import "../../../icons/set/check.js";
import "../../../icons/set/compare.js";
import "../../../icons/set/copy.js";
import "../../../icons/set/crop.js";
import "../../../icons/set/delete.js";
import "../../../icons/set/done-all.js";
import "../../../icons/set/download.js";
import "../../../icons/set/edit.js";
import "../../../icons/set/filter.js";
import "../../../icons/set/fit-screen.js";
import "../../../icons/set/grid.js";
import "../../../icons/set/more-vert.js";
import "../../../icons/set/palette.js";
import "../../../icons/set/photo-camera.js";
import "../../../icons/set/photo-library.js";
import "../../../icons/set/save.js";
import "../../../icons/set/star.js";
import "../../../icons/set/star-fill.js";
import "../../../icons/set/swap-horiz.js";
import "../../../icons/set/tune.js";
import "../../../icons/set/undo.js";
import "../../../icons/set/warning.js";
import "../../../icons/set/zoom-in.js";
// end of icons

/** One thing to do with pictures. `off`: not with these. */
interface Deed { icon: string; label: string; run(e: Event): void; /** Names to choose from: `run` gets none, `choose` the chosen one. */ names?: string[]; choose?(name?: string): void; off?: boolean; danger?: boolean }
type Filter = "all" | "pick" | "check" | "video";
/** How the library shows the pictures: all of them, one of them in Develop, or two beside each other. */
export type Mode = "grid" | "view" | "compare";
/** What the gallery needs from the app. */
interface App { paint(): void; /** The window is higher than wide: what is beside each other goes one above the other. */ tall(): boolean; /** As narrow as a phone. */ slim(): boolean; open(page: "camera" | "library"): void; use(picture: Picture): void }

const TRASH = "trash";
const FILTERS: [Filter, string][] = [["all", "All"], ["pick", "Picks"], ["check", "To check"], ["video", "Videos"]];
/** The user developed the picture. */
const developed = (p: Picture) => !!(p.edits || p.profile || p.background);
/** The light is too far from the reference, and the user did not correct it yet. */
const off = (p: Picture) => Math.abs(p.light ?? 0) > 0.5 && !developed(p) && p.flag !== "reject";
const fits: Record<Filter, (p: Picture) => boolean> = { all: () => true, pick: (p) => p.flag === "pick", check: off, video: (p) => !!p.length };
const far = (p: Picture) => `${Math.abs(p.light!).toFixed(1)} EV ${p.light! < 0 ? "dark" : "bright"}`;
const count = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
/** The developed picture, and nothing while it is not ready: a picture without its edits would be a wrong one. */
const smallOf = (p: Picture) => p.small ?? (p.take || developed(p) ? "" : p.photo);
const recipeOf = ({ edits, preset, base, profile, background }: Picture): Recipe => ({ edits, preset, base, profile, background });
/** The size of a shot of the demo. */
const widthOf = (p: Picture) => p.take?.crop?.width ?? 1536;
/** What the user copies from a picture to others. Masks and spots belong to one picture: they never come along. */
const PARTS: [string, string][] = [["adjust", "Adjust"], ["profile", "Colour profile"], ["crop", "Crop"], ["background", "Background"]];
/** Values of a list that no name can be. */
const NONE = "/";
/** Light around the middle, for the demo of a background. */
function light(canvas: HTMLCanvasElement, strength: number) {
  const { width, height } = canvas, paper = canvas.getContext("2d")!, shade = paper.createRadialGradient(width / 2, height / 2, height / 4, width / 2, height / 2, width / 1.8);
  shade.addColorStop(0, "rgb(255 255 255 / 0)");
  shade.addColorStop(1, `rgb(255 255 255 / ${strength})`);
  paper.globalCompositeOperation = "screen";
  paper.fillStyle = shade;
  paper.fillRect(0, 0, width, height);
  return canvas;
}
const load = async (src: string) => { const image = Object.assign(new Image(), { src }); await image.decode(); return image; };
const address = async (canvas: HTMLCanvasElement) => URL.createObjectURL((await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.9)))!);

/** The formats that one picture goes out in. Without a place each one is as large as the picture lets it. */
const FORMATS: ImageCropItem[] = [{ id: "page", label: "4:3", ratio: "4/3" }, { id: "post", label: "4:5", ratio: "4/5" }, { id: "detail", label: "Detail", x: 0.3, y: 0.45, width: 0.42, height: 0.42 }];
/** The four corners of the colour card, as a first guess. */
const CARD: ImageArea[] = [{ id: "card", label: "", points: [{ x: 0.25, y: 0.22, label: "Top left" }, { x: 0.78, y: 0.24, label: "Top right" }, { x: 0.76, y: 0.8, label: "Bottom right" }, { x: 0.24, y: 0.72, label: "Bottom left" }] }];
const openDialog = (e: Event, name: string) => (e.currentTarget as Element).closest("bk-pane")!.querySelector<BkDialog>(`bk-dialog[data-dialog="${name}"]`)!.show();
const closeDialog = (e: Event) => (e.currentTarget as Element).closest<BkDialog>("bk-dialog")!.close();

/** The pictures of the app: the library of the sessions, and the view that goes through them, compares and develops them. */
export class Gallery {
  private sessions: Session[] = sessions();
  /** The session that shows, or the trash. */
  private place = this.sessions[0].id;
  private filter: Filter = "all";
  /** The number of pictures beside each other in a wide window. */
  private columns = 4;
  private selected = new Set<string>();
  /** The picture in Develop, and the one that it is compared with. */
  private current = "";
  private pinned = "";
  private mode: Mode = "grid";
  /** The user looks at a detail of the picture. */
  private zoomed = false;
  /** The user pressed "Select": on a touch screen no checkbox shows before. */
  private picking = false;
  /** Where the grid was when the user opened a picture, and that picture: the way back leads there. */
  private scrolled = 0;
  private opened = "";
  private presets = presets();
  /** The copied settings of a picture, and which of them the user gives to others. */
  private copied: (Recipe & { from: string; width: number }) | undefined;
  private ticks = ["adjust", "profile"];
  private targets: Picture[] = [];
  /** The crops of each picture that the user changed. */
  private formats = new Map<string, ImageCropItem[]>();
  private card = CARD;

  constructor(private app: App, mode?: Mode | "develop") {
    const { pictures } = this.sessions[0];
    this.show((mode === "view" ? pictures.find((p) => p.length)! : pictures[2]).id);
    if (mode) this.go(mode === "develop" ? "view" : mode);
  }

  // The pictures -----------------------------------------------------------------------------------------------------

  private get session(): Session {
    const trash = { id: TRASH, name: "Deleted pictures", when: "", pictures: this.sessions.flatMap((s) => s.pictures).filter((p) => p.trash) };
    return this.sessions.find((s) => s.id === this.place) ?? trash;
  }
  private get inPlace() { return this.session.pictures.filter((p) => !!p.trash === (this.place === TRASH)); }
  private get visible() { return this.inPlace.filter(fits[this.filter]); }
  private find(id: string) { return this.sessions.flatMap((s) => s.pictures).find((p) => p.id === id); }

  /** The camera took a picture: it is the newest one of the session of today. */
  add(subject: string, src: string, values: Picture["settings"], light?: number) {
    const today = this.sessions[0].pictures, id = String(Math.max(...this.sessions.flatMap((s) => s.pictures).map((p) => Number(p.id))) + 1).padStart(4, "0");
    const time = new Date().toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit", hour12: false });
    today.push({ id, subject, alt: subject, photo: src, time, settings: values, light });
  }

  private asked = new Set<string>();
  /** The shot as the demo has it: a detail of a photo, its profile and its background. An app has this file from its camera. */
  private async source(p: Picture, width?: number) {
    const { take, profile, background } = p, own = profiles.find((v) => v.name === profile)?.values;
    const first = renderImageEdits(await load(p.photo), take ?? {}, width ? { width } : {}), read = own ? renderImageEdits(first, own) : first;
    return background ? light(read, background === "White" ? 0.75 : 0.4) : read;
  }

  /** Makes the small picture, for the grid and the strip. */
  private async small(p: Picture) {
    if (p.small || this.asked.has(p.id) || !p.take && !developed(p)) return;
    this.asked.add(p.id);
    const was = recipeOf(p), canvas = renderImageEdits(await this.source(p), p.edits ?? {}, { width: 480 }), small = await address(canvas);
    if (!same(was, recipeOf(p))) return;
    p.small = small;
    this.app.paint();
  }

  /** Makes the large picture, the one with the edits, and its levels. */
  private async large(p: Picture) {
    const was = recipeOf(p), plain = !p.take && !p.profile && !p.background, full = p.full ?? (plain ? p.photo : await address(await this.source(p)));
    const image = await load(full), small = renderImageEdits(image, p.edits ?? {}, { width: 480 });
    const [shown, tile] = p.edits ? [await address(renderImageEdits(image, p.edits)), await address(small)] : [full, plain ? p.photo : await address(small)];
    // The user changed the picture again in the meantime: the next result counts.
    if (!same(was, recipeOf(p))) return;
    Object.assign(p, { full, shown, small: tile, levels: imageLevels(small.getContext("2d")!.getImageData(0, 0, small.width, small.height)) });
    // The demo waits as long as an app does for a RAW file.
    if (!p.sharp) setTimeout(() => { p.sharp = true; this.app.paint(); }, 1800);
    this.app.paint();
  }

  /** Gives a picture another recipe. Its old picture stays until the new one is ready. */
  private set(p: Picture, recipe: Recipe) {
    if (p.profile !== recipe.profile || p.background !== recipe.background) Object.assign(p, { full: undefined, sharp: false });
    Object.assign(p, { edits: undefined, preset: undefined, base: undefined, profile: undefined, background: undefined }, recipe);
    void this.large(p);
    this.app.paint();
  }

  /** Changes pictures, and says so once. Undo leaves alone what the user changed since. */
  private change(list: Picture[], next: (p: Picture) => Recipe, text: string) {
    const was = list.map((p) => [p, recipeOf(p)] as const);
    for (const p of list) this.set(p, next(p));
    const now = list.map(recipeOf);
    toast(text, { duration: 8000, action: { label: "Undo", onClick: () => {
      const mine = was.filter(([p], i) => same(recipeOf(p), now[i])), kept = was.length - mine.length;
      for (const [p, recipe] of mine) this.set(p, recipe);
      if (kept) toast(`${count(kept, "picture")} changed since, left as ${kept === 1 ? "it is" : "they are"}`, { tone: "warning" });
    } } });
  }

  // What the user does -----------------------------------------------------------------------------------------------

  private visit(place: string) {
    this.place = place;
    this.filter = "all";
    this.mode = "grid";
    this.scrolled = 0;
    this.opened = "";
    this.clear();
    this.app.open("library");
  }

  /** Ends the selection. */
  private clear() {
    this.selected.clear();
    this.picking = false;
  }

  /** Back to the same place of the grid. The picture that was open has the ring and the focus. */
  async back() {
    if (this.mode === "grid") return;
    this.opened = this.current;
    this.go("grid");
    const sheet = document.querySelector<HTMLElement>(".driftdeck .sheet"), tiles = [...sheet?.querySelectorAll("bk-image-tile") ?? []];
    await Promise.all(tiles.map((t) => t.updateComplete));
    if (!sheet) return;
    sheet.scrollTop = this.scrolled;
    const tile = tiles.find((t) => t.current);
    tile?.scrollIntoView({ block: "nearest" });
    tile?.focus({ preventScroll: true });
  }

  private async newSession() {
    const name = await promptDialog({ heading: "New session", label: "Name", confirmLabel: "Create" });
    if (!name) return;
    const id = `session-${Date.now()}`;
    this.sessions.unshift({ id, name, when: "Today", pictures: [] });
    this.visit(id);
  }
  private async rename(session: Session) {
    const name = await promptDialog({ heading: "Rename session", label: "Name", value: session.name, confirmLabel: "Rename" });
    if (name) session.name = name;
    this.app.paint();
  }

  private show(id: string) {
    this.current = id;
    if (this.mode !== "compare") this.zoomed = false;
    const p = this.find(id);
    if (p && !p.shown) void this.large(p);
  }

  private go(mode: Mode) {
    const list = this.visible;
    if (mode !== "grid" && !list.some((p) => p.id === this.current) && list.length) this.show(list[0].id);
    this.mode = mode;
    this.zoomed = false;
    this.clear();
    if (mode === "compare") {
      // The picture that shows stays; the next one comes beside it.
      const now = list.findIndex((p) => p.id === this.current);
      this.pinned = this.current;
      const next = list[now + 1] ?? list[now - 1];
      if (next) this.show(next.id);
    } else this.pinned = "";
    this.app.paint();
  }

  private compare(a: string, b: string) {
    this.selected.clear();
    this.mode = "compare";
    this.pinned = a;
    void this.large(this.find(a)!);
    this.show(b);
    this.app.paint();
  }

  private step(by: number) {
    const list = this.visible, now = list.findIndex((p) => p.id === this.current);
    const next = list[Math.min(list.length - 1, Math.max(0, now + by))];
    if (next) this.show(next.id);
  }

  /** A key of the library, from any place of the page. */
  key(key: "next" | "previous" | "pick" | "reject" | "compare") {
    const chosen = this.inPlace.filter((p) => this.selected.has(p.id)), p = this.find(this.current), flag = key === "pick" || key === "reject";
    if (this.mode === "grid") {
      if (key === "compare" && chosen.length === 2) this.compare(chosen[0].id, chosen[1].id);
      else if (flag && chosen.length) this.flag(chosen, key);
      else return false;
      return true;
    }
    if (!p) return false;
    if (key === "compare") this.go(this.mode === "compare" ? "view" : "compare");
    else if (flag) this.flag(chosen.length ? chosen : [p], key);
    else this.step(key === "next" ? 1 : -1);
    this.app.paint();
    return true;
  }

  private flag(list: Picture[], flag: Picture["flag"]) {
    const has = list.every((p) => p.flag === flag);
    for (const p of list) p.flag = has ? undefined : flag;
    this.app.paint();
  }

  private trash(list: Picture[], trash: boolean) {
    // The large picture goes too: the nearest one that stays comes in its place.
    const row = this.visible, at = row.findIndex((p) => p.id === this.current), stays = (p: Picture) => !list.includes(p);
    const next = row.slice(at).find(stays) ?? row.slice(0, Math.max(0, at)).findLast(stays);
    if (at >= 0 && !stays(row[at])) { if (next) this.show(next.id); else this.mode = "grid"; }
    for (const p of list) p.trash = trash;
    this.clear();
    this.app.paint();
    if (trash) toast(`${count(list.length, "picture")} deleted`, { action: { label: "Undo", onClick: () => this.trash(list, false) } });
  }

  private async remove(list: Picture[]) {
    if (!(await confirmDialog({ heading: `Delete ${count(list.length, "picture")} for good?`, message: "You cannot undo this.", confirmLabel: "Delete", danger: true }))) return;
    for (const s of this.sessions) s.pictures = s.pictures.filter((p) => !list.includes(p));
    this.clear();
    this.mode = "grid";
    this.app.paint();
  }

  // The library ------------------------------------------------------------------------------------------------------

  /** All pictures of the session show: the sessions are beside them. */
  get all() { return this.mode === "grid"; }

  /** The sessions stand in the panel beside the page; on a phone they are in a drawer. */
  panel(): TemplateResult {
    /** The first pick of a session stands for it. */
    const cover = (s: Session) => {
      const own = s.pictures.filter((p) => !p.trash), p = own.find((v) => v.flag === "pick") ?? own[0];
      if (p) void this.small(p);
      return html`<bk-picture slot="start" class="cover" ratio="1" src=${p && smallOf(p) || nothing} alt=""></bk-picture>`;
    };
    const go = (id: string) => (e: Event) => { e.preventDefault(); this.visit(id); }, lost = this.sessions.flatMap((s) => s.pictures).filter((p) => p.trash).length;
    return html`<bk-panel slot="nav-panel" heading="Sessions">
      <bk-nav label="Sessions">
        ${this.sessions.map((s) => html`<bk-nav-item href="#" description=${s.when} count=${s.pictures.filter((p) => !p.trash).length} ?current=${this.place === s.id} @click=${go(s.id)}>${cover(s)}${s.name}</bk-nav-item>`)}
        ${lost || this.place === TRASH ? html`<bk-nav-divider></bk-nav-divider>
          <bk-nav-item href="#" icon="delete" count=${lost || nothing} ?current=${this.place === TRASH} @click=${go(TRASH)}>Deleted pictures</bk-nav-item>` : nothing}
      </bk-nav>
      <bk-button slot="footer" full icon="add" @click=${() => this.newSession()}>New session</bk-button></bk-panel>`;
  }

  private tile(p: Picture) {
    void this.small(p);
    return html`<bk-image-tile ratio="3/2" clickable selectable label=${`${p.subject} ${p.id}`} class=${p.flag === "reject" ? "rejected" : ""} src=${smallOf(p)} alt=${p.alt}
      ?current=${this.opened === p.id} ?selecting=${this.picking || this.selected.size > 0} .selected=${this.selected.has(p.id)}
      @change=${(e: Event) => { if ((e.target as BkImageTile).selected) this.selected.add(p.id); else this.selected.delete(p.id); this.app.paint(); }}
      @open=${() => { this.show(p.id); this.go("view"); }}>
      ${p.flag ? html`<bk-icon slot="end" name=${p.flag === "pick" ? "star-fill" : "block"} label=${p.flag === "pick" ? "Pick" : "Rejected"}></bk-icon>` : nothing}
      ${off(p) ? html`<bk-chip slot="bottom-start" variant="media" size="sm" dot tone="warning">${far(p)}</bk-chip>` : nothing}
      ${p.length ? html`<span slot="bottom-end">${p.length}</span>` : developed(p) ? html`<bk-icon slot="bottom-end" name="tune" label="Edited"></bk-icon>` : nothing}
      <bk-bar slot="caption"><bk-text variant="small">${p.subject}</bk-text><bk-text slot="end" variant="small" muted>${p.id}</bk-text></bk-bar>
    </bk-image-tile>`;
  }

  /** What the user can do with one or more pictures: the same in the bar of the grid, the bar of the strip and the menu of the strip. */
  private deeds(list: Picture[], from?: Picture): Deed[] {
    if (this.place === TRASH) return [{ icon: "undo", label: "Restore", run: () => this.trash(list, false) }, { icon: "delete", label: "Delete for good", run: () => void this.remove(list), danger: true }];
    const photos = list.filter((p) => !p.length), source = from ?? (list.length === 1 ? list[0] : undefined);
    return [
      { icon: "star", label: "Pick", run: () => this.flag(list, "pick") }, { icon: "block", label: "Reject", run: () => this.flag(list, "reject") },
      { icon: "copy", label: source && list.length > 1 ? `Copy settings of ${source.id}` : "Copy settings", off: !source || !!source.length, run: () => this.copy(source!) },
      { icon: "tune", label: "Paste settings…", off: !this.copied || !photos.length, run: (e) => this.ask(e, list) },
      { icon: "palette", label: "Apply preset", off: !photos.length, run: () => undefined, names: this.presets.map((v) => v.name), choose: (name) => this.apply(list, name) },
      { icon: "compare", label: "Compare", off: list.length !== 2, run: () => this.compare(list[0].id, list[1].id) },
      { icon: "download", label: "Download", run: () => { this.clear(); this.app.paint(); toast(`${count(list.length, "picture")} saved`, { tone: "success" }); } },
      { icon: "delete", label: "Delete", run: () => this.trash(list, true), danger: true },
    ];
  }

  /** Gives the pictures the light and the colour of a preset. Their crop, background, profile and spots stay. */
  private apply(list: Picture[], name?: string) {
    const photos = list.filter((p) => !p.length), out = list.length - photos.length, values = this.presets.find((v) => v.name === name)?.values ?? valuesOf(noImageEdits);
    const own = photos.filter((p) => this.edited(p)).length;
    this.change(photos, (p) => {
      const edits = { ...p.edits ?? noImageEdits, ...values };
      return { ...recipeOf(p), preset: name, base: name ? { ...values } : undefined, edits: same(edits, noImageEdits) ? undefined : edits };
    }, `${name ?? "Standard"}: ${count(photos.length, "picture")} changed${own ? `, ${own} had own changes` : ""}${out ? `, ${count(out, "video")} left out` : ""}`);
    this.clear();
    this.app.paint();
  }
  /** The user changed the light or the colour after the preset. */
  private edited(p: Picture) { return !same(valuesOf(p.edits ?? noImageEdits), p.base ?? valuesOf(noImageEdits)); }

  private copy(p: Picture) {
    this.copied = { ...recipeOf(p), from: `${p.subject} ${p.id}`, width: widthOf(p) };
    this.app.paint();
    toast("Settings copied", { tone: "success", duration: 2000 });
  }
  /** Opens the choice of what the pictures get. */
  private ask(e: Event, list: Picture[]) {
    this.targets = list;
    openDialog(e, "paste");
    this.app.paint();
  }
  private paste() {
    const { copied, ticks } = this, photos = this.targets.filter((p) => !p.length), out = this.targets.length - photos.length;
    if (!copied) return;
    const from = copied.edits ?? noImageEdits, { crop, ratio, rotate, flipX, flipY, angle, focus, viewports } = from;
    this.change(photos, (p) => {
      const own = recipeOf(p), scale = widthOf(p) / copied.width, px = (n: number) => Math.floor(n * scale);
      const edits: ImageEdits = { ...own.edits ?? noImageEdits, ...(ticks.includes("adjust") ? valuesOf(from) : {}),
        ...(ticks.includes("crop") ? { crop: crop && { x: px(crop.x), y: px(crop.y), width: px(crop.width), height: px(crop.height) }, ratio, rotate, flipX, flipY, angle, focus, viewports } : {}) };
      return { ...own, edits: same(edits, noImageEdits) ? undefined : edits, ...(ticks.includes("adjust") ? { preset: copied.preset, base: copied.base } : {}),
        ...(ticks.includes("profile") ? { profile: copied.profile } : {}), ...(ticks.includes("background") ? { background: copied.background } : {}) };
    }, `${count(photos.length, "picture")} changed${out ? `, ${count(out, "video")} left out` : ""}`);
    this.clear();
    this.app.paint();
  }
  private pasteDialog() {
    const photos = this.targets.filter((p) => !p.length), own = photos.filter(developed).length;
    return html`<bk-dialog data-dialog="paste" size="sm" heading=${`Paste to ${count(photos.length, "picture")}`}><bk-stack>
        <bk-checkbox-group label=${`From ${this.copied?.from ?? ""}`} .value=${this.ticks} @change=${(e: Event) => { this.ticks = [...(e.currentTarget as HTMLElement & { value: string[] }).value]; this.app.paint(); }}>
          ${PARTS.map(([key, label]) => html`<bk-checkbox value=${key}>${label}</bk-checkbox>`)}</bk-checkbox-group>
        ${own ? html`<bk-text variant="small" muted>${own === 1 ? "1 picture has settings" : `${own} pictures have settings`} already. What you tick replaces them. You can undo it.</bk-text>` : nothing}</bk-stack>
      <bk-button slot="footer" variant="ghost" @click=${closeDialog}>Cancel</bk-button>
      <bk-button slot="footer" variant="solid" ?disabled=${!this.ticks.length} @click=${(e: Event) => { closeDialog(e); this.paste(); }}>Paste</bk-button></bk-dialog>`;
  }
  private bar(list: Picture[], sticky: boolean, from?: Picture) {
    return html`<bk-action-bar ?sticky=${sticky} count=${list.length} @close=${() => { this.clear(); this.app.paint(); }}>
      ${this.deeds(list, from).map((d) => (d.names ? html`<bk-menu label=${d.label} placement="top"><bk-button slot="trigger" size="sm" variant="ghost" collapse="lg" icon=${d.icon} ?disabled=${d.off ?? false}>${d.label}</bk-button>${this.names(d)}</bk-menu>`
        : html`<bk-button size="sm" variant="ghost" collapse="lg" icon=${d.icon} ?disabled=${d.off ?? false} @click=${d.run}>${d.label}</bk-button>`))}</bk-action-bar>`;
  }
  /** The choices of an action, in a menu or in a submenu. */
  private names(d: Deed) {
    return html`<bk-menu-item @click=${() => d.choose!()}>Standard</bk-menu-item><bk-menu-divider></bk-menu-divider>${d.names!.map((name) => html`<bk-menu-item @click=${() => d.choose!(name)}>${name}</bk-menu-item>`)}`;
  }
  private item(d: Deed) {
    return d.names ? html`<bk-menu-item icon=${d.icon} ?disabled=${d.off ?? false}>${d.label}<bk-menu-list slot="submenu" label=${d.label}>${this.names(d)}</bk-menu-list></bk-menu-item>`
      : html`<bk-menu-item icon=${d.icon} tone=${d.danger ? "danger" : "neutral"} ?disabled=${d.off ?? false} @click=${d.run}>${d.label}</bk-menu-item>`;
  }

  /** One row over the pictures, the same for the grid, one picture and the comparison. In Develop it is in the bar of the editor. */
  private head(list: Picture[]) {
    const { session, mode } = this, trash = this.place === TRASH, all = this.inPlace;
    if (mode === "grid") return html`<div class="head">
      <div class="name"><bk-button variant="ghost" size="sm" data-nav-panel-toggle></bk-button><bk-text variant="h4" level="1" overflow="ellipsis">${session.name}</bk-text>
        ${trash ? nothing : html`<bk-button variant="ghost" size="sm" icon="edit" label="Rename session" @click=${() => this.rename(session)}></bk-button>`}</div>
      ${!trash && all.length ? html`<bk-segmented class="filter" aria-label="Show" size="sm" .value=${this.filter} @change=${(e: Event) => { this.filter = (e.target as BkSegmented).value as Filter; this.clear(); this.app.paint(); }}>
        ${FILTERS.map(([key, label]) => html`<bk-segmented-item value=${key} count=${key === "all" ? nothing : all.filter(fits[key]).length}>${label}</bk-segmented-item>`)}</bk-segmented>` : nothing}
      <div class="tools">${list.length ? html`<bk-input-slider class="size" size="sm" aria-label="Size of the pictures" min="3" max="8" step="1" .value=${11 - this.columns} @input=${(e: Event) => { this.columns = 11 - (e.target as BkInputSlider).value; this.app.paint(); }}></bk-input-slider>
        <bk-button class="select" variant="ghost" size="sm" @click=${() => { if (this.picking || this.selected.size) this.clear(); else this.picking = true; this.app.paint(); }}>${this.picking || this.selected.size ? "Done" : "Select"}</bk-button>` : nothing}</div>
    </div>`;
    const { title, tools } = this.parts(list);
    return html`<div class="head">${title}${tools}</div>`;
  }

  /** The start of the row (the way back and the name) and its end (what the user can do with the picture). */
  private parts(list: Picture[]) {
    const { session, mode } = this, trash = this.place === TRASH, p = this.find(this.current);
    const zoom = (e: Event) => {
      const page = (e.currentTarget as Element).closest(".develop")!, viewer = page.querySelector<BkImageViewer>("bk-image-viewer"), pair = page.querySelector<BkImageCompare>("bk-image-compare");
      this.zoomed = !this.zoomed;
      if (viewer) { if (this.zoomed) viewer.view = { zoom: 3, x: 0.5, y: 0.5 }; else viewer.resetZoom(); }
      if (pair) { if (this.zoomed) pair.view = { zoom: 3, x: 0.5, y: 0.5 }; else pair.resetZoom(); }
      this.app.paint();
    };
    const photo = mode === "view" && p && !p.length && !trash, deeds = p ? this.deeds([p]).filter((d) => !["Pick", "Reject", "Apply preset", "Compare", "Download"].includes(d.label)) : [];
    const title = html`<div class="name"><bk-button variant="ghost" size="sm" icon="arrow-back" label=${`Back to ${session.name}`} @click=${() => this.back()}></bk-button>
        <bk-text variant="h4" level="1" overflow="ellipsis">${mode === "compare" ? "Compare" : p?.subject}</bk-text> <bk-text variant="small" muted>${mode === "compare" ? p?.subject : `${p?.id} · ${list.indexOf(p!) + 1} of ${list.length}`}</bk-text>
        ${photo && !p.sharp ? html`<bk-text class="follows" variant="small" muted role="status">Sharp picture follows…</bk-text>` : nothing}</div>`, tools = html`<div class="tools">${photo ? this.flags(p) : html`<bk-button variant="ghost" size="sm" icon=${this.zoomed ? "fit-screen" : "zoom-in"} label=${this.zoomed ? "Whole picture" : "See the details"} @click=${zoom}></bk-button>`}
        ${mode === "view" && p ? html`<bk-menu label="Picture" placement="bottom-end"><bk-button slot="trigger" variant="ghost" size="sm" icon="more-vert" label="More for the picture"></bk-button>
          <bk-menu-label>${p.settings.shutter} · ${p.settings.aperture} · ISO ${p.settings.iso}</bk-menu-label>
          ${trash ? nothing : html`<bk-menu-item icon="photo-camera" @click=${() => this.app.use(p)}>Use these camera settings</bk-menu-item>
            <bk-menu-item icon="compare" ?disabled=${list.length < 2} @click=${() => this.go("compare")}>Compare with the next one</bk-menu-item><bk-menu-divider></bk-menu-divider>`}
          ${deeds.map((d) => this.item(d))}</bk-menu>` : nothing}
        ${photo ? html`<bk-button size="sm" variant="solid" collapse icon="download" @click=${(e: Event) => openDialog(e, "formats")}>Export</bk-button>` : nothing}</div>`;
    return { title, tools };
  }

  page(): TemplateResult {
    const list = this.visible, p = this.find(this.current), trash = this.place === TRASH, empty = !trash && !this.inPlace.length;
    if (this.mode !== "grid" && p) {
      const photo = this.mode === "view" && !p.length && !trash;
      return html`<bk-pane class="camera-page" label=${photo ? "Develop" : "Library"}><div class="develop" data-bk-scope>
        ${photo && !this.app.slim() ? nothing : this.head(list)}${photo ? this.editor(p, list) : html`<div class="picture ${this.mode}">${this.mode === "view" ? this.one(p, list) : this.two(p)}</div>`}${this.strip(list)}</div>
        ${photo ? this.dialogs(p) : nothing}${this.pasteDialog()}</bk-pane>`;
    }
    return html`<bk-pane class="camera-page" label="Library"><div class="develop" data-bk-scope>${this.head(list)}
      <div class="sheet" @scroll=${(e: Event) => { this.scrolled = (e.currentTarget as Element).scrollTop; }}>${list.length ? html`<bk-grid cols=${this.columns}>${repeat(list, (v) => v.id, (v) => this.tile(v))}</bk-grid>${this.bar(this.inPlace.filter((p) => this.selected.has(p.id)), true)}`
        : html`<bk-empty-state icon=${trash ? "delete" : "photo-library"} heading=${trash ? "No deleted pictures" : empty ? "No pictures yet" : "No pictures here"}>${trash ? "You restored or removed all of them." : empty ? "The next picture of the camera comes here." : "No picture of this session fits the filter."}
          ${trash ? nothing : empty ? html`<bk-button slot="actions" variant="solid" @click=${() => this.app.open("camera")}>Open the camera</bk-button>` : html`<bk-button slot="actions" @click=${() => { this.filter = "all"; this.app.paint(); }}>Show all</bk-button>`}</bk-empty-state>`}</div></div>${this.pasteDialog()}</bk-pane>`;
  }

  private flags(p: Picture, named = false) {
    const button = (key: "pick" | "reject", icon: string, label: string) => html`<bk-button variant="ghost" size=${named ? "md" : "sm"} icon=${icon} label=${named ? nothing : `${label} ${p.id}`} .pressed=${p.flag === key} @click=${() => this.flag([p], key)}>${named ? label : nothing}</bk-button>`;
    return html`${button("reject", "block", "Reject")}${button("pick", p.flag === "pick" ? "star-fill" : "star", "Pick")}`;
  }
  private line(p: Picture, other?: Picture) {
    const { shutter, aperture, iso } = p.settings, from = other?.settings;
    const part = (text: string, same: boolean) => html`<span class=${same ? "" : "differs"}>${text}</span>`;
    return html`<bk-text variant="small" muted class="line">${part(shutter, !from || from.shutter === shutter)} · ${part(aperture, !from || from.aperture === aperture)} · ${part(`ISO ${iso}`, !from || from.iso === iso)}</bk-text>`;
  }
  private light(p: Picture) {
    return p.light === undefined ? nothing : html`<bk-chip size="sm" dot tone=${off(p) ? "warning" : "success"}>${off(p) ? far(p) : "Matches the reference"}</bk-chip>`;
  }

  /** A video or a deleted picture, which Develop cannot correct: its decision under it, and beside it what the camera did and what the check says. */
  private one(p: Picture, list: Picture[]) {
    const src = p.shown ?? p.photo, at = list.indexOf(p), value = (label: string, text: string) => html`<bk-button-value readonly label=${label} value=${text}></bk-button-value>`;
    return html`<bk-image-viewer immersive pageable ?first=${!at} ?last=${at === list.length - 1} .items=${[{ src: smallOf(p) || p.photo, full: src, alt: p.alt }]}
        @viewchange=${(e: CustomEvent<{ zoom: number }>) => { const zoomed = e.detail.zoom > 1.01; if (zoomed !== this.zoomed) { this.zoomed = zoomed; this.app.paint(); } }}
        @page=${(e: CustomEvent<{ direction: string }>) => this.key(e.detail.direction === "next" ? "next" : "previous")}></bk-image-viewer>
      <aside class="details"><bk-chart-levels .levels=${p.levels}></bk-chart-levels>
        <div class="three">${value("Shutter", p.settings.shutter)}${value("Aperture", p.settings.aperture)}${value("ISO", p.settings.iso)}</div>
        <bk-facts min="2xs"><bk-facts-item label="Taken">${this.session.when}, ${p.time}</bk-facts-item><bk-facts-item label="Lens">50 mm</bk-facts-item><bk-facts-item label="White balance">5200 K</bk-facts-item><bk-facts-item label="File">${p.length ? "MP4, 4K 25" : "RAW, 1,536 × 1,024"}</bk-facts-item></bk-facts>
        <div>${this.light(p)}</div>
        <bk-button full icon="photo-camera" @click=${() => this.app.use(p)}>Use these settings</bk-button></aside>
      <div class="decide"><span class="side">${this.line(p)}</span>${this.flags(p, true)}<span class="side"></span></div>`;
  }

  /** Two pictures with one zoom. The first one stays; the strip and the arrow keys change the second one. */
  private two(p: Picture) {
    const src = (v: Picture) => v.shown ?? (smallOf(v) || v.photo), best = this.find(this.pinned) ?? p;
    const about = (v: Picture, role: string, other: Picture) => html`<div class="about"><span class="who"><bk-text strong>${role}</bk-text> <bk-text variant="small" muted>${v.id}</bk-text></span>${this.line(v, other)}
      <span class="flags">${v === p && p !== best ? html`<bk-button class="swap" variant="ghost" size="sm" icon="swap-horiz" label="Make it the best one" @click=${() => { this.pinned = p.id; this.show(best.id); this.app.paint(); }}></bk-button>` : nothing}${this.flags(v)}</span></div>`;
    return html`<div class="pair"><bk-image-compare variant=${this.app.tall() ? "stacked" : "side"} shaped zoomable immersive label="Two pictures" before-src=${src(best)} before-alt=${best.alt} before-label="Best"
        after-src=${src(p)} after-alt=${p.alt} after-label="Candidate" @viewchange=${(e: CustomEvent<{ zoom: number }>) => { const zoomed = e.detail.zoom > 1.01; if (zoomed !== this.zoomed) { this.zoomed = zoomed; this.app.paint(); } }}></bk-image-compare></div>
      <div class="abouts">${about(best, "Best", p)}${about(p, "Candidate", best)}</div>`;
  }

  // Develop ----------------------------------------------------------------------------------------------------------

  private strip(list: Picture[]) {
    for (const p of list) void this.small(p);
    const items = list.map((p): ImageStripItem => ({
      value: p.id, src: smallOf(p), alt: `${p.subject} ${p.id}`, muted: p.flag === "reject",
      marks: [...(p.length ? [{ text: p.length, label: `Video ${p.length}` }] : []), ...(off(p) ? [{ icon: "warning", label: far(p) }] : []), ...(developed(p) ? [{ icon: "tune", label: "Edited" }] : []),
        ...(p.flag ? [{ icon: p.flag === "pick" ? "star-fill" : "block", label: p.flag === "pick" ? "Pick" : "Rejected" }] : [])],
    }));
    const chosen = list.filter((p) => this.selected.has(p.id)), now = this.find(this.current), target = chosen.length ? chosen : now ? [now] : [];
    return html`<div class="strip"><bk-menu-context label="Pictures"><bk-image-strip slot="target" selectable label="Pictures of the session" .items=${items} .value=${this.current} .pinned=${this.pinned} .selected=${chosen.map((p) => p.id)} @change=${(e: Event) => {
        const { value, selected } = e.target as BkImageStrip;
        this.selected = new Set(selected);
        if (value !== this.current) this.show(value);
        this.app.paint();
      }}></bk-image-strip>
      ${chosen.length ? nothing : html`<bk-menu-item icon="done-all" @click=${() => { if (now) this.selected.add(now.id); this.app.paint(); }}>Select</bk-menu-item><bk-menu-divider></bk-menu-divider>`}
      ${this.deeds(target, chosen.length > 1 ? now : undefined).map((d) => this.item(d))}</bk-menu-context>
      ${this.bar(chosen, false, chosen.length > 1 ? now : undefined)}</div>`;
  }

  private editor(p: Picture, list: Picture[]) {
    // A phone has no room for both bars in one row.
    const bar = this.app.slim() ? undefined : this.parts(list);
    return html`<bk-image-editor class=${p.sharp ? "" : "quick"} levels tools="adjust crop" tool="adjust" panel-label="Preset" label=${`Edit ${p.subject} ${p.id}`} src=${p.full ?? nothing} .edits=${p.edits ?? noImageEdits}
      @change=${(e: CustomEvent<ImageEdits>) => { if (e.target === e.currentTarget) this.set(p, { ...recipeOf(p), edits: { ...(e.currentTarget as BkImageEditor).edits } }); }}>
      ${bar ? html`<div class="start" slot="start">${bar.title}</div><div class="end" slot="actions">${bar.tools}</div>` : nothing}
      ${this.presetRow(p)}
      ${this.row("Colour profile", p.profile, "Camera", profiles.map((v) => v.name), (profile) => this.set(p, { ...recipeOf(p), profile }), html`<bk-menu placement="bottom-end" label="Colour profile"><bk-button slot="trigger" variant="ghost" size="sm" icon="more-vert" label="More for the colour profile"></bk-button>
        <bk-menu-item icon="palette" @click=${(e: Event) => openDialog(e, "card")}>Read a colour card…</bk-menu-item></bk-menu>`)}
      ${this.row("Background", p.background, "As it is", backgrounds, (background) => this.set(p, { ...recipeOf(p), background }))}
      ${p.spots?.length ? html`<bk-disclosure slot="panel" class="spots" label="Spots"><bk-text slot="end" variant="small" muted>${p.spots.length}</bk-text>
        <bk-item-group label="Spots">${p.spots.map((name) => html`<bk-item>${name}<bk-button slot="end" variant="ghost" size="sm" icon="delete" label=${`Remove ${name}`} @click=${() => this.unspot(p, name)}></bk-button></bk-item>`)}</bk-item-group></bk-disclosure>` : nothing}
    </bk-image-editor>`;
  }
  private unspot(p: Picture, name: string) {
    const was = p.spots!;
    p.spots = was.filter((v) => v !== name);
    this.app.paint();
    toast(`${name} removed`, { action: { label: "Undo", onClick: () => { p.spots = was.filter((v) => v === name || p.spots!.includes(v)); this.app.paint(); } } });
  }
  /** One choice over the sliders: its name, what it is, and what the user can do with it. */
  private row(label: string, value: string | undefined, none: string, names: string[], choose: (name?: string) => void, menu: unknown = nothing, edited?: boolean) {
    return html`<div slot="panel" class="source ${edited === undefined ? "" : "long"}"><bk-text variant="small" muted>${label}</bk-text><bk-text class="edited" variant="small">${edited ? "Edited" : nothing}</bk-text>
      <bk-select size="sm" aria-label=${label} .value=${value ?? NONE} @change=${(e: Event) => { const next = (e.currentTarget as HTMLElement & { value: string }).value; choose(next === NONE ? undefined : next); }}>
        <option value=${NONE}>${none}</option>${value && !names.includes(value) ? html`<option value=${value} disabled>${value}</option>` : nothing}${names.map((name) => html`<option value=${name}>${name}</option>`)}</bk-select>${menu}</div>`;
  }

  // Presets: a preset has light and colour only, never a crop, a background or a spot -----------------------------------

  private presetRow(p: Picture) {
    const now = valuesOf(p.edits ?? noImageEdits), kept = this.presets.find((v) => v.name === p.preset), edited = this.edited(p);
    const choose = (name?: string) => {
      const values = this.presets.find((v) => v.name === name)?.values ?? valuesOf(noImageEdits), next = { ...recipeOf(p), preset: name, base: name ? { ...values } : undefined, edits: { ...p.edits ?? noImageEdits, ...values } };
      if (edited) this.change([p], () => next, "Your changes are replaced"); else this.set(p, next);
    };
    return this.row("Preset", p.preset, "Standard", this.presets.map((v) => v.name), choose, html`<bk-menu placement="bottom-end" label="Preset"><bk-button slot="trigger" variant="ghost" size="sm" icon="more-vert" label="More for the preset"></bk-button>
      <bk-menu-item icon="add" @click=${() => this.savePreset(p)}>Save as new…</bk-menu-item>
      <bk-menu-item icon="save" ?disabled=${!kept || same(now, kept.values)} @click=${() => this.updatePreset(p)}>Update preset</bk-menu-item>
      <bk-menu-item icon="edit" ?disabled=${!kept} @click=${() => this.renamePreset(p.preset!)}>Rename…</bk-menu-item>
      <bk-menu-divider></bk-menu-divider><bk-menu-item icon="delete" tone="danger" ?disabled=${!kept} @click=${() => this.deletePreset(p.preset!)}>Delete</bk-menu-item></bk-menu>`, edited);
  }
  private taken = (own?: string) => (name: string) => name !== own && this.presets.some((v) => v.name.toLowerCase() === name.toLowerCase()) ? "There is a preset with this name. Choose another name." : null;
  private async savePreset(p: Picture) {
    const values = valuesOf(p.edits ?? noImageEdits), name = await promptDialog({ heading: "New preset", label: "Name", hint: "It saves the light and the colour, not the crop or the background.", confirmLabel: "Save", validate: this.taken() });
    if (!name) return;
    this.presets = [...this.presets, { name, values }];
    Object.assign(p, { preset: name, base: values });
    this.app.paint();
  }
  /** The pictures have copies: no finished picture changes. */
  private updatePreset(p: Picture) {
    const was = this.presets, name = p.preset, base = p.base, values = valuesOf(p.edits ?? noImageEdits);
    this.presets = was.map((v) => (v.name === name ? { name, values } : v));
    p.base = values;
    this.app.paint();
    toast(`"${name}" updated. Other pictures stay as they are.`, { duration: 8000, action: { label: "Undo", onClick: () => { this.presets = was; if (p.preset === name) p.base = base; this.app.paint(); } } });
  }
  private async renamePreset(old: string) {
    const name = await promptDialog({ heading: "Rename preset", label: "Name", value: old, confirmLabel: "Rename", validate: this.taken(old) });
    if (!name) return;
    this.presets = this.presets.map((v) => (v.name === old ? { ...v, name } : v));
    for (const p of [...this.sessions.flatMap((s) => s.pictures), ...(this.copied ? [this.copied] : [])]) if (p.preset === old) p.preset = name;
    this.app.paint();
  }
  private deletePreset(name: string) {
    const was = this.presets;
    this.presets = was.filter((v) => v.name !== name);
    this.app.paint();
    toast(`"${name}" deleted. The pictures keep its values.`, { duration: 8000, action: { label: "Undo", onClick: () => { this.presets = was; this.app.paint(); } } });
  }

  /** Several crops of one picture, and the corners of a colour card: each one is a layer over its picture. */
  private dialogs(p: Picture) {
    const crops = this.formats.get(p.id) ?? FORMATS;
    return html`<bk-dialog data-dialog="formats" size="lg" heading="Export formats" description="Press a name to choose a crop. Drag it, or drag a corner.">
        <bk-stage ratio="3/2"><img src=${p.full ?? p.photo} alt=${p.alt}><bk-image-crops slot="overlay" .crops=${crops} value="page"
          @change=${(e: Event) => { this.formats.set(p.id, (e.target as BkImageCrops).crops); }}></bk-image-crops></bk-stage>
        <bk-button slot="footer" variant="ghost" @click=${(e: Event) => { const el = (e.currentTarget as Element).closest("bk-dialog")!.querySelector("bk-image-crops")!; this.formats.delete(p.id); el.crops = FORMATS; }}>Reset</bk-button>
        <bk-button slot="footer" variant="solid" @click=${(e: Event) => { closeDialog(e); toast(`${count(crops.length, "picture")} exported`, { tone: "success" }); }}>Export ${count(crops.length, "picture")}</bk-button>
      </bk-dialog>
      <bk-dialog data-dialog="card" size="lg" heading="Read a colour card" description="Put the points on the corners of the card. The arrow keys move a point in small steps.">
        <bk-stage ratio="3/2"><img src=${colourCard} alt="A colour card on a grey table"><bk-image-areas slot="overlay" fixed value="card" label="Corners of the colour card" .areas=${this.card}
          @change=${(e: Event) => { this.card = (e.target as BkImageAreas).areas; }}></bk-image-areas></bk-stage>
        <bk-button slot="footer" variant="ghost" @click=${closeDialog}>Cancel</bk-button>
        <bk-button slot="footer" variant="solid" @click=${(e: Event) => { closeDialog(e); toast("The colours of the session follow the card", { tone: "success" }); }}>Use these colours</bk-button>
      </bk-dialog>`;
  }
}
