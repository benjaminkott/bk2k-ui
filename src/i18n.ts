import type { ReactiveController, ReactiveControllerHost } from "lit";

/**
 * Translations for every text the components render themselves (button names, announcements,
 * validation messages, ...). Content the app passes in (labels, headings, slots) is the app's job.
 *
 * - The locale of a component is the `lang` of its closest ancestor (crossing shadow roots),
 *   else `<html lang>`, else "en". Lookup: exact tag ("de-AT"), then language ("de"), then English.
 * - English and German ship with the library. Apps add languages or override single texts:
 *
 *     import { registerTranslations } from "@bk2k/ui/i18n.js";
 *     registerTranslations("fr", { close: "Fermer", dismiss: "Ignorer" });
 *     registerTranslations("de", { notifications: "Mitteilungen" }); // override one text
 *
 * - Changing `<html lang>` or registering translations re-renders every component.
 * - Per-instance attributes (`close-label`, `remove-label`, ...) still win over the catalog.
 *
 * Messages are strings with {placeholders}, or functions for plurals and the like.
 */
export type Message = string | ((params: Record<string, string | number>) => string);

const en = {
  // generic
  close: "Close",
  dismiss: "Dismiss",
  options: "Options",
  loading: "Loading",
  more: "More",
  // chip
  remove: "Remove",
  removeItem: "Remove {item}",
  viewItem: "View {item}",
  attachmentUploading: "Uploading",
  attachmentFailed: "Could not attach the file",
  // toaster
  notifications: "Notifications",
  // avatar
  avatar: "Avatar",
  logo: "Logo",
  moreCount: "{count} more",
  presence_online: "online",
  presence_away: "away",
  presence_busy: "busy",
  presence_offline: "offline",
  // progress
  progress: "Progress",
  // page header
  breadcrumb: "Breadcrumb",
  // select / validation
  required: "required",
  optional: "optional",
  selectRequired: "Please select an item in the list.",
  selectOption: "Please select one of these options.",
  invalidValue: "Please enter a valid value.",
  // checkbox group / error summary
  checkAtLeastOne: "Please check at least one option.",
  checkAtLeast: "Please check at least {min} options.",
  checkAtMost: "Please check no more than {max} options.",
  errorSummaryHeading: "There is a problem",
  errorSummaryEntry: "{label}: {message}",
  // dialog
  dialog: "Dialog",
  confirm: "Confirm",
  cancel: "Cancel",
  // lightbox
  imageViewer: "Image viewer",
  previousImage: "Previous image",
  nextImage: "Next image",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  zoomFit: "Fit to view",
  zoomActual: "Actual size",
  zoomLevel: "Zoom level",
  imageError: "The image could not be loaded.",
  imageCounter: "{index} of {total}",
  openImage: "Open image {index}",
  // date picker
  chooseDate: "Choose date",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  previousYear: "Previous year",
  nextYear: "Next year",
  today: "Today",
  selectMonthYear: "Select month and year",
  dateUnderflow: "Please choose {date} or later.",
  dateOverflow: "Please choose {date} or earlier.",
  dateInvalid: "Please enter a valid date.",
  previousYears: "Earlier years",
  nextYears: "Later years",
  /** Letters of the default date placeholder; order and separator come from the locale. */
  dateFormatDay: "dd",
  dateFormatMonth: "mm",
  dateFormatYear: "yyyy",
  // date range (calendar range mode, date range picker)
  rangeStartDate: "start date",
  rangeEndDate: "end date",
  rangeStartChosen: "Start date {date}. Now choose the end date.",
  rangeChosen: "Chosen: {range}",
  chooseDateRange: "Choose date range",
  dateRangeInvalid: "Please enter a start and an end date.",
  // time field
  timeHours: "Hours",
  timeMinutes: "Minutes",
  timeSeconds: "Seconds",
  timeDayPeriod: "AM/PM",
  timeEmpty: "empty",
  timeInvalid: "Please enter a complete time.",
  timeUnderflow: "Please choose {time} or later.",
  timeOverflow: "Please choose {time} or earlier.",
  timeStep: "Please choose a valid time, e.g. {time}.",
  // colour picker
  chooseColor: "Choose colour",
  colorPicker: "Colour picker",
  colorArea: "Saturation and brightness",
  colorArea2d: "2D slider",
  colorAreaValue: "saturation {saturation}, brightness {brightness}",
  hue: "Hue",
  alpha: "Opacity",
  colorValue: "Colour value",
  colorSwatches: "Swatches",
  colorSwatch: "Colour {value}",
  eyedropper: "Pick a colour from the screen",
  noColor: "No colour",
  colorRequired: "Please choose a colour.",
  colorInvalid: "Please enter a valid colour.",
  // tabs / menu / popover / tooltip
  tabs: "Tabs",
  menu: "Menu",
  contextMenu: "Context menu",
  // app shell / nav
  collapseSidebar: "Collapse sidebar",
  expandSidebar: "Expand sidebar",
  openNavigation: "Open navigation",
  closeNavigation: "Close navigation",
  skipToContent: "Skip to content",
  mainNavigation: "Main navigation",
  sidePanel: "Side panel",
  closePanel: "Close panel",
  resizePanel: "Resize side panel",
  navGroupToggle: "{label} items",
  menuFilter: "Filter",
  menuNoMatches: "No matches",
  // alert
  alertInfo: "Information",
  alertSuccess: "Success",
  alertWarning: "Warning",
  alertAttention: "Needs your attention",
  alertDanger: "Error",
  // split
  resizePane: "Resize pane {index}",
  resizeColumn: "Resize column {index}",
  // shortcuts / kbd
  keyboardShortcuts: "Keyboard shortcuts",
  keyCtrl: "Ctrl",
  keyAlt: "Alt",
  keyShift: "Shift",
  keyMeta: "Win",
  keyEnter: "Enter",
  keyEscape: "Esc",
  keySpace: "Space",
  keyTab: "Tab",
  keyBackspace: "Backspace",
  keyDelete: "Del",
  keyCommand: "Command",
  keyOption: "Option",
  keyControl: "Control",
  // meter
  meter: "Meter",
  // inline edit
  edit: "Edit",
  editItem: "Edit {item}",
  save: "Save",
  valueRequired: "Please enter a value.",
  // number field
  decrease: "Decrease",
  increase: "Increase",
  // input
  clear: "Clear",
  showPassword: "Show password",
  characterCount: "{count} / {max}",
  characterCountLabel: ({ count, max }: Record<string, string | number>) => (max === "" ? `${count} characters` : `${count} of ${max} characters`),
  charactersLeft: ({ count, left }: Record<string, string | number>) => (count === 1 ? "1 character left" : `${left} characters left`),
  // combobox
  comboboxLoading: "Loading…",
  comboboxNoResults: "No results",
  comboboxResults: ({ count }: Record<string, string | number>) => (count === 1 ? "1 result" : `${count} results`),
  comboboxSelected: "Selected: {items}",
  comboboxAdd: "Add “{query}”",
  // range slider: names of the two thumbs and fields
  rangeStart: "Minimum",
  rangeEnd: "Maximum",
  // charts
  chartShowTable: "Show as table",
  chartShowChart: "Show as chart",
  chartData: "Chart data",
  chartLegend: "Legend",
  chartCategory: "Category",
  chartValue: "Value",
  chartTotal: "Total",
  chartShare: "Share",
  chartReference: "Reference",
  chartNoData: "No data",
  chartMark: "{category}, {series}: {value}",
  chartTrend: "Trend",
  chartSummary: "{label}: minimum {min}, maximum {max}, last {last}",
  chartRange: "Range",
  chartCount: "Count",
  statUp: "Up",
  statDown: "Down",
  statFlat: "No change",
  // panel / columns / command palette
  collapsePanel: "Collapse panel",
  expandPanel: "Expand panel",
  content: "Content",
  folderBrowserTrail: "Current folder",
  folderBrowserPlaces: "Go to",
  folderBrowserGoTo: "Go to {place}",
  folderBrowserList: "Folders in {folder}",
  folderBrowserEmpty: "No folders in here.",
  details: "Details",
  table: "Table",
  commandPalette: "Command palette",
  openCommandPalette: "Open command palette",
  commandPlaceholder: "Search or run a command…",
  commandResults: "Results",
  commandNoResults: "No results",
  commandNoResultsFor: "No results for “{query}”",
  commandResultCount: "{count} results",
  commandRecent: "Recent",
  commandNavigate: "to navigate",
  commandSelect: "to select",
  commandClose: "to close",
  // steps
  stepDone: "completed",
  stepCurrent: "current",
  stepPending: "pending",
  stepError: "failed",
  // pagination
  pagination: "Pagination",
  previousPage: "Previous",
  nextPage: "Next",
  pageNumber: "Page {page}",
  pageOf: "Page {page} of {pages}",
  paginationSummary: "{from}–{to} of {total}",
  paginationEmpty: "No items",
  // code
  copy: "Copy",
  copied: "Copied",
  // file drop
  fileDropPrompt: "Drop a file here or",
  fileDropPromptMany: "Drop files here or",
  fileBrowse: "choose a file",
  fileBrowseMany: "choose files",
  fileBrowseFolder: "choose a folder",
  fileDropPromptFolders: "Drop files or folders here or",
  fileList: "Chosen files",
  fileRequired: "Please choose a file.",
  filesSelected: ({ count }: Record<string, string | number>) => (count === 0 ? "No file chosen" : count === 1 ? "1 file chosen" : `${count} files chosen`),
  // sortable
  sortableInstructions: "Press Space or Enter to pick up. Use the arrow keys to move, Space or Enter to drop, Escape to cancel.",
  sortableHandle: "Move {item}",
  sortablePickedUp: "Picked up {item}. Position {position} of {total}.",
  sortableMoved: "{item}, position {position} of {total}.",
  sortableMovedList: "{item}, in {list}, position {position} of {total}.",
  sortableDropped: "Dropped {item}. Position {position} of {total}.",
  sortableDroppedList: "Dropped {item} in {list}. Position {position} of {total}.",
  sortableCancelled: "Movement cancelled. {item} is back at position {position} of {total}.",
  // chat: message, message list, composer
  messageFromUser: "You",
  messageFromAssistant: "Assistant",
  messageFromSystem: "System",
  messageLabel: "{author}, {time}",
  messageSending: "Sending…",
  messageWriting: "Writing…",
  messageNotSent: "Not sent",
  messageRetry: "Retry",
  conversation: "Conversation",
  jumpToLatest: "Jump to latest",
  newMessages: ({ count }: Record<string, string | number>) => (count === 1 ? "1 new message" : `${count} new messages`),
  pinnedPrompt: "Your message",
  composerLabel: "Message",
  composerSend: "Send",
  composerStop: "Stop",
  composerCompletions: "Suggestions",
  diffNew: "new",
  diffDeleted: "deleted",
  diffAdded: "added",
  diffRemoved: "removed",
  diffCounts: ({ added, removed }: Record<string, string | number>) => `${added} ${added === 1 ? "line" : "lines"} added, ${removed} removed`,
  diffNoChanges: "No line changes",
};

export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, Message>;

const de: Messages = {
  close: "Schließen",
  dismiss: "Ausblenden",
  options: "Optionen",
  loading: "Wird geladen",
  more: "Mehr",
  remove: "Entfernen",
  removeItem: "{item} entfernen",
  viewItem: "{item} ansehen",
  attachmentUploading: "Wird hochgeladen",
  attachmentFailed: "Die Datei konnte nicht angehängt werden",
  notifications: "Benachrichtigungen",
  avatar: "Avatar",
  logo: "Logo",
  moreCount: "{count} weitere",
  presence_online: "online",
  presence_away: "abwesend",
  presence_busy: "beschäftigt",
  presence_offline: "offline",
  progress: "Fortschritt",
  breadcrumb: "Brotkrumen-Navigation",
  required: "Pflichtfeld",
  optional: "optional",
  selectRequired: "Bitte wähle einen Eintrag aus der Liste.",
  selectOption: "Bitte wähle eine dieser Optionen.",
  invalidValue: "Bitte gib einen gültigen Wert ein.",
  checkAtLeastOne: "Bitte wähle mindestens eine Option.",
  checkAtLeast: "Bitte wähle mindestens {min} Optionen.",
  checkAtMost: "Bitte wähle höchstens {max} Optionen.",
  errorSummaryHeading: "Es gibt ein Problem",
  errorSummaryEntry: "{label}: {message}",
  dialog: "Dialog",
  confirm: "Bestätigen",
  cancel: "Abbrechen",
  imageViewer: "Bildansicht",
  previousImage: "Vorheriges Bild",
  nextImage: "Nächstes Bild",
  zoomIn: "Vergrößern",
  zoomOut: "Verkleinern",
  zoomFit: "Einpassen",
  zoomActual: "Originalgröße",
  zoomLevel: "Zoomstufe",
  imageError: "Das Bild konnte nicht geladen werden.",
  imageCounter: "{index} von {total}",
  openImage: "Bild {index} öffnen",
  chooseDate: "Datum wählen",
  previousMonth: "Vorheriger Monat",
  nextMonth: "Nächster Monat",
  previousYear: "Vorheriges Jahr",
  nextYear: "Nächstes Jahr",
  today: "Heute",
  selectMonthYear: "Monat und Jahr wählen",
  dateUnderflow: "Bitte wähle den {date} oder später.",
  dateOverflow: "Bitte wähle den {date} oder früher.",
  dateInvalid: "Bitte gib ein gültiges Datum ein.",
  previousYears: "Frühere Jahre",
  nextYears: "Spätere Jahre",
  dateFormatDay: "TT",
  dateFormatMonth: "MM",
  dateFormatYear: "JJJJ",
  rangeStartDate: "Startdatum",
  rangeEndDate: "Enddatum",
  rangeStartChosen: "Startdatum {date}. Wähle jetzt das Enddatum.",
  rangeChosen: "Gewählt: {range}",
  chooseDateRange: "Zeitraum wählen",
  dateRangeInvalid: "Bitte gib ein Start- und ein Enddatum ein.",
  timeHours: "Stunden",
  timeMinutes: "Minuten",
  timeSeconds: "Sekunden",
  timeDayPeriod: "Vormittag/Nachmittag",
  timeEmpty: "leer",
  timeInvalid: "Bitte gib eine vollständige Uhrzeit ein.",
  timeUnderflow: "Bitte wähle {time} oder später.",
  timeOverflow: "Bitte wähle {time} oder früher.",
  timeStep: "Bitte wähle eine gültige Uhrzeit, z. B. {time}.",
  chooseColor: "Farbe wählen",
  colorPicker: "Farbwähler",
  colorArea: "Sättigung und Helligkeit",
  colorArea2d: "2D-Schieberegler",
  colorAreaValue: "Sättigung {saturation}, Helligkeit {brightness}",
  hue: "Farbton",
  alpha: "Deckkraft",
  colorValue: "Farbwert",
  colorSwatches: "Farbfelder",
  colorSwatch: "Farbe {value}",
  eyedropper: "Farbe vom Bildschirm aufnehmen",
  noColor: "Keine Farbe",
  colorRequired: "Bitte wählen Sie eine Farbe.",
  colorInvalid: "Bitte geben Sie eine gültige Farbe ein.",
  tabs: "Tabs",
  menu: "Menü",
  contextMenu: "Kontextmenü",
  collapseSidebar: "Seitenleiste einklappen",
  expandSidebar: "Seitenleiste ausklappen",
  openNavigation: "Navigation öffnen",
  closeNavigation: "Navigation schließen",
  skipToContent: "Zum Inhalt springen",
  mainNavigation: "Hauptnavigation",
  sidePanel: "Seitenbereich",
  closePanel: "Bereich schließen",
  resizePanel: "Größe des Seitenbereichs ändern",
  navGroupToggle: "Einträge in {label}",
  menuFilter: "Filtern",
  menuNoMatches: "Keine Treffer",
  alertInfo: "Information",
  alertSuccess: "Erfolg",
  alertWarning: "Warnung",
  alertAttention: "Erfordert Ihre Aufmerksamkeit",
  alertDanger: "Fehler",
  resizePane: "Größe von Bereich {index} ändern",
  resizeColumn: "Breite von Spalte {index} ändern",
  keyboardShortcuts: "Tastenkürzel",
  keyCtrl: "Strg",
  keyAlt: "Alt",
  keyShift: "Umschalt",
  keyMeta: "Win",
  keyEnter: "Eingabe",
  keyEscape: "Esc",
  keySpace: "Leertaste",
  keyTab: "Tab",
  keyBackspace: "Rücktaste",
  keyDelete: "Entf",
  keyCommand: "Befehl",
  keyOption: "Wahl",
  keyControl: "Control",
  meter: "Messanzeige",
  edit: "Bearbeiten",
  editItem: "{item} bearbeiten",
  save: "Speichern",
  valueRequired: "Bitte gib einen Wert ein.",
  decrease: "Verringern",
  increase: "Erhöhen",
  clear: "Leeren",
  showPassword: "Passwort anzeigen",
  characterCount: "{count} / {max}",
  characterCountLabel: ({ count, max }) => (max === "" ? `${count} Zeichen` : `${count} von ${max} Zeichen`),
  charactersLeft: ({ count, left }) => (count === 1 ? "1 Zeichen übrig" : `${left} Zeichen übrig`),
  comboboxLoading: "Wird geladen …",
  comboboxNoResults: "Keine Treffer",
  comboboxResults: ({ count }) => (count === 1 ? "1 Treffer" : `${count} Treffer`),
  comboboxSelected: "Ausgewählt: {items}",
  comboboxAdd: "„{query}“ hinzufügen",
  rangeStart: "Minimum",
  rangeEnd: "Maximum",
  chartShowTable: "Als Tabelle anzeigen",
  chartShowChart: "Als Diagramm anzeigen",
  chartData: "Diagrammdaten",
  chartLegend: "Legende",
  chartCategory: "Kategorie",
  chartValue: "Wert",
  chartTotal: "Summe",
  chartShare: "Anteil",
  chartReference: "Referenz",
  chartNoData: "Keine Daten",
  chartMark: "{category}, {series}: {value}",
  chartTrend: "Verlauf",
  chartSummary: "{label}: Minimum {min}, Maximum {max}, zuletzt {last}",
  chartRange: "Bereich",
  chartCount: "Anzahl",
  statUp: "Gestiegen",
  statDown: "Gesunken",
  statFlat: "Unverändert",
  collapsePanel: "Bereich einklappen",
  expandPanel: "Bereich ausklappen",
  content: "Inhalt",
  folderBrowserTrail: "Aktueller Ordner",
  folderBrowserPlaces: "Gehe zu",
  folderBrowserGoTo: "Zu {place} wechseln",
  folderBrowserList: "Ordner in {folder}",
  folderBrowserEmpty: "Hier sind keine Ordner.",
  details: "Details",
  table: "Tabelle",
  commandPalette: "Befehlspalette",
  openCommandPalette: "Befehlspalette öffnen",
  commandPlaceholder: "Suchen oder Befehl ausführen …",
  commandResults: "Ergebnisse",
  commandNoResults: "Keine Treffer",
  commandNoResultsFor: "Keine Treffer für „{query}“",
  commandResultCount: "{count} Treffer",
  commandRecent: "Zuletzt verwendet",
  commandNavigate: "zum Navigieren",
  commandSelect: "zum Auswählen",
  commandClose: "zum Schließen",
  stepDone: "abgeschlossen",
  stepCurrent: "aktuell",
  stepPending: "ausstehend",
  stepError: "fehlgeschlagen",
  pagination: "Seitennavigation",
  previousPage: "Zurück",
  nextPage: "Weiter",
  pageNumber: "Seite {page}",
  pageOf: "Seite {page} von {pages}",
  paginationSummary: "{from}–{to} von {total}",
  paginationEmpty: "Keine Einträge",
  copy: "Kopieren",
  copied: "Kopiert",
  fileDropPrompt: "Datei hier ablegen oder",
  fileDropPromptMany: "Dateien hier ablegen oder",
  fileBrowse: "auswählen",
  fileBrowseMany: "auswählen",
  fileBrowseFolder: "Ordner auswählen",
  fileDropPromptFolders: "Dateien oder Ordner hier ablegen oder",
  fileList: "Ausgewählte Dateien",
  fileRequired: "Bitte wählen Sie eine Datei aus.",
  filesSelected: ({ count }) => (count === 0 ? "Keine Datei ausgewählt" : count === 1 ? "1 Datei ausgewählt" : `${count} Dateien ausgewählt`),
  sortableInstructions: "Leertaste oder Eingabetaste zum Aufnehmen. Mit den Pfeiltasten verschieben, mit Leertaste oder Eingabetaste ablegen, mit Escape abbrechen.",
  sortableHandle: "{item} verschieben",
  sortablePickedUp: "{item} aufgenommen. Position {position} von {total}.",
  sortableMoved: "{item}, Position {position} von {total}.",
  sortableMovedList: "{item}, in {list}, Position {position} von {total}.",
  sortableDropped: "{item} abgelegt. Position {position} von {total}.",
  sortableDroppedList: "{item} in {list} abgelegt. Position {position} von {total}.",
  sortableCancelled: "Verschieben abgebrochen. {item} ist wieder an Position {position} von {total}.",
  messageFromUser: "Sie",
  messageFromAssistant: "Assistent",
  messageFromSystem: "System",
  messageLabel: "{author}, {time}",
  messageSending: "Wird gesendet…",
  messageWriting: "Schreibt…",
  messageNotSent: "Nicht gesendet",
  messageRetry: "Erneut senden",
  conversation: "Unterhaltung",
  jumpToLatest: "Zur neuesten Nachricht",
  newMessages: ({ count }) => (count === 1 ? "1 neue Nachricht" : `${count} neue Nachrichten`),
  pinnedPrompt: "Ihre Nachricht",
  composerLabel: "Nachricht",
  composerSend: "Senden",
  composerStop: "Stoppen",
  composerCompletions: "Vorschläge",
  diffNew: "neu",
  diffDeleted: "gelöscht",
  diffAdded: "hinzugefügt",
  diffRemoved: "entfernt",
  diffCounts: ({ added, removed }) => `${added} ${added === 1 ? "Zeile" : "Zeilen"} hinzugefügt, ${removed} entfernt`,
  diffNoChanges: "Keine Zeilen geändert",
};

const catalogs = new Map<string, Partial<Messages>>([["en", en], ["de", de]]);
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((fn) => fn());

/** Adds a language or overrides single texts of one (merged into what is there). */
export function registerTranslations(locale: string, messages: Partial<Messages>) {
  const key = locale.toLowerCase();
  catalogs.set(key, { ...catalogs.get(key), ...messages });
  notify();
}

/** The locale an element renders in: closest [lang] up through shadow hosts, else `<html lang>`, else "en". */
export function localeOf(el: Element): string {
  let node: Node | null = el;
  while (node) {
    if (node instanceof Element) {
      const lang = node.getAttribute("lang");
      if (lang) return lang;
    }
    node = node.parentNode ?? (node instanceof ShadowRoot ? node.host : null);
  }
  return globalThis.document?.documentElement.lang || "en";
}

/** Translates `key` for `locale`, filling {placeholders} from `params`. */
export function translate(locale: string, key: MessageKey, params: Record<string, string | number> = {}): string {
  const tag = locale.toLowerCase();
  const msg = catalogs.get(tag)?.[key] ?? catalogs.get(tag.split("-")[0])?.[key] ?? en[key];
  const text = typeof msg === "function" ? msg(params) : msg;
  return text.replace(/\{(\w+)\}/g, (_, p) => String(params[p] ?? `{${p}}`));
}

// <html lang> changes re-render everything (the usual way an app switches language).
if (typeof MutationObserver !== "undefined" && globalThis.document) {
  new MutationObserver(notify).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
}

/**
 * Reactive controller for components: `this.i18n.t("close")`. Re-renders the host when
 * translations or `<html lang>` change.
 */
export class LocalizeController implements ReactiveController {
  private readonly host: ReactiveControllerHost & HTMLElement;
  private readonly update = () => this.host.requestUpdate();

  constructor(host: ReactiveControllerHost & HTMLElement) {
    this.host = host;
    host.addController(this);
  }

  hostConnected() {
    listeners.add(this.update);
  }

  hostDisconnected() {
    listeners.delete(this.update);
  }

  /** The host's current locale. */
  get locale() {
    return localeOf(this.host);
  }

  t(key: MessageKey, params?: Record<string, string | number>) {
    return translate(this.locale, key, params);
  }
}
