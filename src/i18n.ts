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
 * Messages are strings with {placeholders}. A message that depends on a number is a plural message:
 * one text per `Intl.PluralRules` category of the language (`zero`, `one`, `two`, `few`, `many`,
 * `other`; `other` is required), and exact values (`"=0"`) before the categories. The number is the
 * parameter `count`, or the one that `by` names:
 *
 *     registerTranslations("pl", { comboboxResults: { one: "{count} wynik", few: "{count} wyniki", many: "{count} wyników", other: "{count} wyniku" } });
 *     registerTranslations("fr", { filesSelected: { "=0": "Aucun fichier", one: "{count} fichier", other: "{count} fichiers" } });
 *
 * The category comes from the language of the catalog that has the message (French: 0 and 1 are
 * `one`). A function message returns a string or a plural message (for texts that change otherwise).
 */
export type PluralMessage = { [K in Intl.LDMLPluralRule | `=${number}`]?: string } & {
  other: string;
  /** The parameter that holds the number (default `count`). */
  by?: string;
};
type Params = Record<string, string | number>;
export type Message = string | PluralMessage | ((params: Params) => string | PluralMessage);

const en = {
  // generic
  close: "Close",
  dismiss: "Dismiss",
  options: "Options",
  loading: "Loading…",
  more: "More",
  // option lists, trees, chip groups
  selectAll: "Select all",
  loadingMore: "Loading more…",
  // chip
  remove: "Remove",
  removeItem: "Remove {item}",
  viewItem: "View {item}",
  attachmentUploading: "Uploading…",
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
  checkAtLeast: { by: "min", one: "Please check at least {min} option.", other: "Please check at least {min} options." },
  checkAtMost: { by: "max", one: "Please check no more than {max} option.", other: "Please check no more than {max} options." },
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
  // popover help, carousel, rating, code input, sheet, switch, calendar
  moreInformation: "More information",
  carousel: "Carousel",
  slideOf: "Slide {n} of {m}",
  slides: "Slides",
  previousSlide: "Previous slide",
  nextSlide: "Next slide",
  goToSlide: "Go to slide {n}",
  pauseSlides: "Pause automatic slide show",
  playSlides: "Start automatic slide show",
  rating: "Rating",
  ratingOf: "{value} of {max}",
  codeCharacter: "Character {n} of {m}",
  resizeSheet: "Drag or tap to resize, drag down to close",
  switchOn: "On",
  switchOff: "Off",
  week: "Week",
  weekNumber: "Wk",
  weekNumberOf: "Week {n}",
  // tabs / menu / popover / tooltip
  tabs: "Tabs",
  menu: "Menu",
  tabClose: "Close {item}",
  tabCloseHint: "Press Delete to close",
  buttonCount: "{count} new",
  buttonDot: "New activity",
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
  characterCountLabel: ({ max }: Params): string | PluralMessage => (max === "" ? { one: "{count} character", other: "{count} characters" } : "{count} of {max} characters"),
  charactersLeft: { one: "{left} character left", other: "{left} characters left" },
  // combobox
  comboboxLoading: "Loading…",
  comboboxNoResults: "No results",
  comboboxResults: { one: "{count} result", other: "{count} results" },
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
  tableSortedAscending: "Sorted by {column}, ascending",
  tableSortedDescending: "Sorted by {column}, descending",
  tableSelectRow: "Select {row}",
  tableSelectAll: "Select all rows",
  tableSelection: "Selection",
  tableExpandRow: "Expand row",
  tableCollapseRow: "Collapse row",
  tableResizeColumn: "Resize column {column}",
  tableColumnWidth: "{width} pixels",
  tableColumnWider: "Wider",
  tableColumnNarrower: "Narrower",
  tableColumnReset: "Reset width",
  selectedCount: "{count} selected",
  clearSelection: "Clear selection",
  selectionActions: "Actions for the selection",
  commandPalette: "Command palette",
  openCommandPalette: "Open command palette",
  commandPlaceholder: "Search or run a command…",
  commandResults: "Results",
  commandNoResults: "No results",
  commandNoResultsFor: "No results for “{query}”",
  commandResultCount: { one: "{count} result", other: "{count} results" },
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
  fileTooLarge: "{name} is larger than {max}.",
  fileRetryItem: "Retry {item}",
  filesSelected: { "=0": "No file chosen", one: "{count} file chosen", other: "{count} files chosen" },
  // sortable
  sortableInstructions: "Press Space or Enter to pick up. Use the arrow keys to move, Space or Enter to drop, Escape to cancel.",
  sortableHandle: "Move {item}",
  sortablePickedUp: "Picked up {item}. Position {position} of {total}.",
  sortableMoved: "{item}, position {position} of {total}.",
  sortableMovedList: "{item}, in {list}, position {position} of {total}.",
  sortableDropped: "Dropped {item}. Position {position} of {total}.",
  sortableDroppedList: "Dropped {item} in {list}. Position {position} of {total}.",
  sortableCancelled: "Movement cancelled. {item} is back at position {position} of {total}.",
  sortableMoveUp: "Move up",
  sortableMoveDown: "Move down",
  sortableMoveTop: "Move to top",
  sortableMoveBottom: "Move to bottom",
  sortableMoveToList: "Move to {list}",
  sortableListN: "list {n}",
  tilesMoveEarlier: "Move earlier",
  tilesMoveLater: "Move later",
  sizeWider: "Wider",
  sizeNarrower: "Narrower",
  sizeReset: "Reset size",
  sizeCollapse: "Collapse",
  sizeRestore: "Restore",
  panGroup: "Pan the image",
  panLeft: "Pan left",
  panRight: "Pan right",
  panUp: "Pan up",
  panDown: "Pan down",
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
  newMessages: { one: "{count} new message", other: "{count} new messages" },
  pinnedPrompt: "Your message",
  composerLabel: "Message",
  composerSend: "Send",
  composerStop: "Stop",
  composerCompletions: "Suggestions",
  diffNew: "new",
  diffDeleted: "deleted",
  diffAdded: "added",
  diffRemoved: "removed",
  diffCounts: { by: "added", one: "{added} line added, {removed} removed", other: "{added} lines added, {removed} removed" },
  diffNoChanges: "No line changes",
};

export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, Message>;

const de: Messages = {
  close: "Schließen",
  dismiss: "Ausblenden",
  options: "Optionen",
  loading: "Lädt…",
  more: "Mehr",
  selectAll: "Alle auswählen",
  loadingMore: "Weitere werden geladen …",
  remove: "Entfernen",
  removeItem: "{item} entfernen",
  viewItem: "{item} ansehen",
  attachmentUploading: "Wird hochgeladen…",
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
  checkAtLeast: { by: "min", one: "Bitte wähle mindestens {min} Option.", other: "Bitte wähle mindestens {min} Optionen." },
  checkAtMost: { by: "max", one: "Bitte wähle höchstens {max} Option.", other: "Bitte wähle höchstens {max} Optionen." },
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
  tabClose: "{item} schließen",
  tabCloseHint: "Mit Entf schließen",
  buttonCount: "{count} neu",
  buttonDot: "Neue Aktivität",
  contextMenu: "Kontextmenü",
  moreInformation: "Weitere Informationen",
  carousel: "Karussell",
  slideOf: "Folie {n} von {m}",
  slides: "Folien",
  previousSlide: "Vorherige Folie",
  nextSlide: "Nächste Folie",
  goToSlide: "Zu Folie {n}",
  pauseSlides: "Automatische Wiedergabe anhalten",
  playSlides: "Automatische Wiedergabe starten",
  rating: "Bewertung",
  ratingOf: "{value} von {max}",
  codeCharacter: "Zeichen {n} von {m}",
  resizeSheet: "Ziehen oder Tippen zum Ändern der Größe, nach unten ziehen zum Schließen",
  switchOn: "An",
  switchOff: "Aus",
  week: "Woche",
  weekNumber: "KW",
  weekNumberOf: "Kalenderwoche {n}",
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
  characterCountLabel: ({ max }) => (max === "" ? "{count} Zeichen" : "{count} von {max} Zeichen"),
  charactersLeft: "{left} Zeichen übrig",
  comboboxLoading: "Wird geladen …",
  comboboxNoResults: "Keine Treffer",
  comboboxResults: "{count} Treffer",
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
  tableSortedAscending: "Sortiert nach {column}, aufsteigend",
  tableSortedDescending: "Sortiert nach {column}, absteigend",
  tableSelectRow: "{row} auswählen",
  tableSelectAll: "Alle Zeilen auswählen",
  tableSelection: "Auswahl",
  tableExpandRow: "Zeile aufklappen",
  tableCollapseRow: "Zeile zuklappen",
  tableResizeColumn: "Breite von Spalte {column} ändern",
  tableColumnWidth: "{width} Pixel",
  tableColumnWider: "Breiter",
  tableColumnNarrower: "Schmaler",
  tableColumnReset: "Breite zurücksetzen",
  selectedCount: "{count} ausgewählt",
  clearSelection: "Auswahl aufheben",
  selectionActions: "Aktionen für die Auswahl",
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
  fileTooLarge: "{name} ist größer als {max}.",
  fileRetryItem: "{item} erneut versuchen",
  filesSelected: { "=0": "Keine Datei ausgewählt", one: "{count} Datei ausgewählt", other: "{count} Dateien ausgewählt" },
  sortableInstructions: "Leertaste oder Eingabetaste zum Aufnehmen. Mit den Pfeiltasten verschieben, mit Leertaste oder Eingabetaste ablegen, mit Escape abbrechen.",
  sortableHandle: "{item} verschieben",
  sortablePickedUp: "{item} aufgenommen. Position {position} von {total}.",
  sortableMoved: "{item}, Position {position} von {total}.",
  sortableMovedList: "{item}, in {list}, Position {position} von {total}.",
  sortableDropped: "{item} abgelegt. Position {position} von {total}.",
  sortableDroppedList: "{item} in {list} abgelegt. Position {position} von {total}.",
  sortableCancelled: "Verschieben abgebrochen. {item} ist wieder an Position {position} von {total}.",
  sortableMoveUp: "Nach oben",
  sortableMoveDown: "Nach unten",
  sortableMoveTop: "An den Anfang",
  sortableMoveBottom: "Ans Ende",
  sortableMoveToList: "In {list} verschieben",
  sortableListN: "Liste {n}",
  tilesMoveEarlier: "Früher einordnen",
  tilesMoveLater: "Später einordnen",
  sizeWider: "Breiter",
  sizeNarrower: "Schmaler",
  sizeReset: "Größe zurücksetzen",
  sizeCollapse: "Einklappen",
  sizeRestore: "Wiederherstellen",
  panGroup: "Bild verschieben",
  panLeft: "Nach links verschieben",
  panRight: "Nach rechts verschieben",
  panUp: "Nach oben verschieben",
  panDown: "Nach unten verschieben",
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
  newMessages: { one: "{count} neue Nachricht", other: "{count} neue Nachrichten" },
  pinnedPrompt: "Ihre Nachricht",
  composerLabel: "Nachricht",
  composerSend: "Senden",
  composerStop: "Stoppen",
  composerCompletions: "Vorschläge",
  diffNew: "neu",
  diffDeleted: "gelöscht",
  diffAdded: "hinzugefügt",
  diffRemoved: "entfernt",
  diffCounts: { by: "added", one: "{added} Zeile hinzugefügt, {removed} entfernt", other: "{added} Zeilen hinzugefügt, {removed} entfernt" },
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

const pluralRules = new Map<string, Intl.PluralRules>();
/** The plural category of `n` in `locale` ("one", "few", ...), with cached rules. */
export function pluralCategory(locale: string, n: number): Intl.LDMLPluralRule {
  let rules = pluralRules.get(locale);
  if (!rules) {
    try {
      rules = new Intl.PluralRules(locale);
    } catch {
      rules = new Intl.PluralRules("en");
    }
    pluralRules.set(locale, rules);
  }
  return rules.select(n);
}

/** The text of a plural message for the number in `params` (exact value, then category, then `other`). */
function pluralText(msg: PluralMessage, locale: string, params: Params): string {
  const n = Number(params[msg.by ?? "count"]);
  if (!Number.isFinite(n)) return msg.other;
  return msg[`=${n}`] ?? msg[pluralCategory(locale, n)] ?? msg.other;
}

/** Translates `key` for `locale`, filling {placeholders} from `params`. Plural messages pick their form in the language of their catalog. */
export function translate(locale: string, key: MessageKey, params: Params = {}): string {
  const tag = locale.toLowerCase();
  const lang = tag.split("-")[0];
  const [msg, from] = ([[catalogs.get(tag)?.[key], tag], [catalogs.get(lang)?.[key], lang], [en[key] as Message, "en"]] as [Message | undefined, string][])
    .find(([m]) => m !== undefined)!;
  const resolved = typeof msg === "function" ? msg(params) : msg!;
  const text = typeof resolved === "string" ? resolved : pluralText(resolved, from, params);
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
