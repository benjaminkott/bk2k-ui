import type { ReactiveController, ReactiveControllerHost } from "lit";
/**
 * Translations for every text the components render themselves (button names, announcements,
 * validation messages). Content the app passes in (labels, headings, slots) is the app's job.
 *
 * - The locale of a component is the `lang` of its closest ancestor (crossing shadow roots),
 *   else `<html lang>`, else "en". Lookup: exact tag ("de-AT"), then language ("de"), then English.
 * - Each element loads only the texts that it uses (src/i18n/parts/, `make texts`). It brings its English texts with
 *   its code: they are the fallback, the first paint and the server render. For each other language of the library,
 *   the element loads its part when the first text in that language renders. Then the element renders again.
 * - To show a language from the first paint, import its whole catalog, or bundle with the condition `bk-lang-<lang>`
 *   (each element then brings its texts in that language with its code):
 *
 *     import "@bk2k/ui/i18n/de.js";
 *
 * - In a bundle with the condition `bk-static` (USAGE.md), nothing loads late: English is a module of its own
 *   (`@bk2k/ui/i18n/en.js`), and the app imports the catalog of each language. A text that no loaded catalog
 *   contains shows its key.
 *
 * - Apps add languages or override single texts:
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
export type PluralMessage = {
    [K in Intl.LDMLPluralRule | `=${number}`]?: string;
} & {
    other: string;
    /** The parameter that holds the number (default `count`). */
    by?: string;
};
export type Params = Record<string, string | number>;
export type Message = string | PluralMessage | ((params: Params) => string | PluralMessage);
/** The English texts. They are built in, except in a bundle with the condition `bk-static` (USAGE.md). */
export declare const en: {
    showMore: string;
    showLess: string;
    timerLeft: string;
    timerEnded: string;
    offline: string;
    backOnline: string;
    qrCode: string;
    play: string;
    playMedia: string;
    cropFrame: string;
    cropHelp: string;
    cropHelpFree: string;
    cropStatusFree: string;
    cropStatus: string;
    close: string;
    dismiss: string;
    options: string;
    loading: string;
    more: string;
    selectAll: string;
    loadingMore: string;
    remove: string;
    removeItem: string;
    removed: string;
    restore: string;
    restoreItem: string;
    viewItem: string;
    selectItem: string;
    attachmentUploading: string;
    attachmentFailed: string;
    notifications: string;
    toastsMore: {
        one: string;
        other: string;
    };
    avatar: string;
    logo: string;
    moreCount: {
        one: string;
        other: string;
    };
    morePeople: string;
    presence_online: string;
    presence_away: string;
    presence_busy: string;
    presence_offline: string;
    avatarActive: string;
    progress: string;
    progressAmount: string;
    progressEta: string;
    breadcrumb: string;
    sites: string;
    footerLegal: string;
    required: string;
    optional: string;
    selectRequired: string;
    selectOption: string;
    invalidValue: string;
    checkRequired: string;
    emailInvalid: string;
    urlInvalid: string;
    patternInvalid: string;
    textTooShort: {
        by: string;
        one: string;
        other: string;
    };
    textTooLong: {
        by: string;
        one: string;
        other: string;
    };
    valueUnderflow: string;
    valueOverflow: string;
    stepInvalid: string;
    checkAtLeastOne: string;
    checkAtLeast: {
        by: string;
        one: string;
        other: string;
    };
    checkAtMost: {
        by: string;
        one: string;
        other: string;
    };
    errorSummaryHeading: string;
    errorSummaryEntry: string;
    dialog: string;
    confirm: string;
    cancel: string;
    imageViewer: string;
    imageEditor: string;
    editorCrop: string;
    editorAdjust: string;
    editorFilters: string;
    editorZoomIn: string;
    editorZoomOut: string;
    editorSize: string;
    editorLight: string;
    editorColour: string;
    editorEffects: string;
    editorHighlights: string;
    editorShadows: string;
    editorWarmth: string;
    editorVignette: string;
    editorBefore: string;
    editorAfter: string;
    editorFilterOriginal: string;
    editorFilterVivid: string;
    editorFilterWarm: string;
    editorFilterCool: string;
    editorFilterFade: string;
    editorFilterVintage: string;
    editorFilterMono: string;
    editorFilterNoir: string;
    editorTool: string;
    editorCompare: string;
    editorCompareEdited: string;
    editorCompareSlider: string;
    editorCompareSide: string;
    editorFormat: string;
    editorFormatFree: string;
    editorFormatSquare: string;
    editorRotateLeft: string;
    editorRotateRight: string;
    editorFlipX: string;
    editorFlipY: string;
    editorStraighten: string;
    editorBrightness: string;
    editorContrast: string;
    editorSaturation: string;
    editorUndo: string;
    editorRedo: string;
    editorReset: string;
    editorResetCrop: string;
    editorResetFilters: string;
    editorResetAdjust: string;
    editorResetFocus: string;
    editorFocus: string;
    editorFocusX: string;
    editorFocusY: string;
    editorFocusHint: string;
    editorFocusHelp: string;
    editorFormatOriginal: string;
    editorSwapRatio: string;
    editorStrength: string;
    editorTarget: string;
    editorTargetPicture: string;
    editorAuto: string;
    editorFollowFocus: string;
    editorTurn: string;
    editorHold: string;
    imageCompare: string;
    compareBefore: string;
    compareAfter: string;
    compareDivider: string;
    compareShown: string;
    compareShow: string;
    compareZoomHelp: string;
    previousImage: string;
    nextImage: string;
    zoomIn: string;
    zoomOut: string;
    zoomFit: string;
    zoomActual: string;
    zoomLevel: string;
    zoom: string;
    zoomAtMax: string;
    zoomAtMin: string;
    zoomInvalid: string;
    imageError: string;
    pictureRetry: string;
    openPicture: string;
    selectPicture: string;
    addPicture: string;
    imageCounter: string;
    openImage: string;
    video: string;
    pause: string;
    mute: string;
    captions: string;
    fullscreen: string;
    exitFullscreen: string;
    videoSeek: string;
    videoTime: string;
    videoError: string;
    transport: string;
    transportStart: string;
    transportBack: string;
    transportForward: string;
    transportEnd: string;
    audio: string;
    audioWaveform: string;
    audioEmpty: string;
    audioMark: string;
    audioMarkAt: string;
    audioError: string;
    audioLevel: string;
    audioQuiet: string;
    audioGood: string;
    audioLoud: string;
    sequence: string;
    sequencePosition: string;
    sequenceFrames: {
        one: string;
        other: string;
    };
    sequenceTracks: string;
    sequenceClipTimes: string;
    sequenceLocked: string;
    sequenceMuted: string;
    sequenceHidden: string;
    sequenceClip: string;
    sequenceWithin: string;
    sequenceMoments: string;
    sequenceFadeIn: string;
    sequenceFadeOut: string;
    sequenceFadeDown: string;
    sequenceFadeUp: string;
    sequenceBend: string;
    sequenceBendValue: string;
    sequenceClipHint: string;
    sequenceClipHintEnd: string;
    sequencePickedUpEnd: string;
    sequenceOnlyEnd: string;
    sequencePickedUp: {
        one: string;
        other: string;
    };
    sequenceTarget: string;
    sequenceStopsAt: string;
    sequenceStopsStart: string;
    sequenceStopsEnd: string;
    sequenceStopsShortest: string;
    sequenceAt: string;
    sequenceOnTrack: string;
    sequenceNoTrack: string;
    sequenceMovedTrack: {
        one: string;
        other: string;
    };
    sequenceStopsLimit: string;
    sequenceNoTarget: string;
    sequenceStopsMaterial: string;
    sequenceEdgeStart: string;
    sequenceEdgeEnd: string;
    sequenceStepEarlier: string;
    sequenceStepLater: string;
    sequenceSecondEarlier: string;
    sequenceSecondLater: string;
    sequenceToPosition: string;
    sequenceFinishFirst: string;
    sequenceMoved: {
        one: string;
        other: string;
    };
    sequenceTrimmed: {
        one: string;
        other: string;
    };
    sequenceStays: {
        one: string;
        other: string;
    };
    sequenceCancelled: {
        one: string;
        other: string;
    };
    sequenceInterrupted: {
        one: string;
        other: string;
    };
    sequenceInsertHere: string;
    sequenceInsert: {
        one: string;
        other: string;
    };
    sequenceInsertPickedUp: {
        one: string;
        other: string;
    };
    sequenceInserted: {
        one: string;
        other: string;
    };
    sequenceInsertedNew: {
        one: string;
        other: string;
    };
    sequenceInsertCancelled: {
        one: string;
        other: string;
    };
    sequenceMovedNew: {
        one: string;
        other: string;
    };
    sequenceNewTrack: string;
    sequenceNewTrackAbove: string;
    sequenceNewTrackBelow: string;
    sequenceNoPlace: string;
    sequenceReplaceHint: string;
    sequenceReplaceHere: string;
    sequenceReplaceNone: string;
    sequenceReplaced: string;
    sequenceGroup: {
        one: string;
        other: string;
    };
    sequenceGroupHint: string;
    transform: string;
    transformHint: string;
    transformHintLocked: string;
    transformInvalid: string;
    transformPlace: string;
    recorder: string;
    recordStart: string;
    recordAgain: string;
    recordStop: string;
    recordReady: string;
    recordStarting: string;
    recordRefused: string;
    recordRefusedHint: string;
    recordSoon: string;
    recordOn: string;
    recordRecorded: string;
    recordChecking: string;
    recordAccepted: string;
    recordRejected: string;
    recordTake: string;
    recordTakeOf: string;
    chooseDate: string;
    previousMonth: string;
    nextMonth: string;
    previousYear: string;
    nextYear: string;
    today: string;
    selectMonthYear: string;
    dateUnderflow: string;
    dateOverflow: string;
    dateInvalid: string;
    previousYears: string;
    nextYears: string;
    /** Letters of the default date placeholder; order and separator come from the locale. */
    dateFormatDay: string;
    dateFormatMonth: string;
    dateFormatYear: string;
    rangeStartDate: string;
    rangeEndDate: string;
    rangeStartChosen: string;
    rangeChosen: string;
    chooseDateRange: string;
    dateRangeInvalid: string;
    calendarLegend: string;
    calendarMonthMoveInstructions: string;
    calendarWeekMoveInstructions: string;
    calendarMovePickedUp: string;
    calendarMoveTarget: string;
    calendarMoved: string;
    calendarMoveCancelled: string;
    dateRangeRelativeInvalid: string;
    dateRangeOrder: string;
    recentRanges: string;
    startTime: string;
    endTime: string;
    cascadeColumn: string;
    cascadeBack: string;
    transferAvailable: string;
    transferChosen: string;
    transferAdd: string;
    transferAddAll: string;
    transferRemove: string;
    transferRemoveAll: string;
    transferMoveUp: string;
    transferMoveDown: string;
    transferMoved: {
        one: string;
        other: string;
    };
    transferReordered: string;
    weekView: string;
    weekPrevious: string;
    weekNext: string;
    eventsMore: {
        one: string;
        other: string;
    };
    eventsMoreLabel: {
        one: string;
        other: string;
    };
    eventCount: {
        one: string;
        other: string;
    };
    allDay: string;
    noEvents: string;
    chooseMonth: string;
    chooseWeek: string;
    monthInvalid: string;
    weekInvalid: string;
    monthUnderflow: string;
    monthOverflow: string;
    weekUnderflow: string;
    weekOverflow: string;
    weekOfYear: string;
    /** Letters of the week number in the placeholder of a week field. */
    dateFormatWeek: string;
    timeHours: string;
    timeMinutes: string;
    timeSeconds: string;
    timeDayPeriod: string;
    timeEmpty: string;
    timeInvalid: string;
    timeUnderflow: string;
    timeOverflow: string;
    timeStep: string;
    durationUnderflow: string;
    durationOverflow: string;
    durationStep: string;
    chooseColor: string;
    colorPicker: string;
    colorArea: string;
    colorArea2d: string;
    colorAreaValue: string;
    hue: string;
    alpha: string;
    colorValue: string;
    colorFormat: string;
    colorSwatches: string;
    colorSwatch: string;
    eyedropper: string;
    noColor: string;
    colorRequired: string;
    colorInvalid: string;
    moreInformation: string;
    carousel: string;
    slideOf: string;
    slidesOf: string;
    slides: string;
    previousSlide: string;
    nextSlide: string;
    goToSlide: string;
    pauseSlides: string;
    playSlides: string;
    rating: string;
    ratingOf: string;
    ratedOf: string;
    codeCharacter: string;
    resizeSheet: string;
    moveWindow: string;
    resizeWindow: string;
    share: string;
    copyLink: string;
    linkCopied: string;
    backToTop: string;
    switchOn: string;
    switchOff: string;
    week: string;
    weekNumber: string;
    weekNumberOf: string;
    tabs: string;
    menu: string;
    tabClose: string;
    tabCloseHint: string;
    menuItemRemove: string;
    menuItemRemoveHint: string;
    tabDot: string;
    chipGroupMore: {
        one: string;
        other: string;
    };
    chipGroupLess: string;
    buttonCount: string;
    buttonDot: string;
    contextMenu: string;
    collapseSidebar: string;
    expandSidebar: string;
    openNavigation: string;
    closeNavigation: string;
    skipToContent: string;
    mainNavigation: string;
    sidePanel: string;
    closePanel: string;
    resizePanel: string;
    navPanel: string;
    showNavPanel: string;
    hideNavPanel: string;
    resizeNavPanel: string;
    navGroupToggle: string;
    menuFilter: string;
    menuNoMatches: string;
    menuBar: string;
    tableOfContents: string;
    tabAdd: string;
    splitBack: string;
    openSearch: string;
    searchShortcut: string;
    alertInfo: string;
    alertSuccess: string;
    alertWarning: string;
    alertAttention: string;
    alertDanger: string;
    resizePane: string;
    resizeColumn: string;
    resizeRow: string;
    keypadAdd: string;
    keypadChange: string;
    keypadDelete: string;
    keyboardShortcuts: string;
    keyCtrl: string;
    keyAlt: string;
    keyShift: string;
    keyMeta: string;
    keyEnter: string;
    keyEscape: string;
    keySpace: string;
    keyTab: string;
    keyBackspace: string;
    keyDelete: string;
    keyCommand: string;
    keyOption: string;
    keyControl: string;
    shortcutPlaceholder: string;
    shortcutRequired: string;
    shortcutSet: string;
    shortcutRemoved: string;
    shortcutNeedsModifier: string;
    shortcutKeyUnusable: string;
    meter: string;
    edit: string;
    editItem: string;
    unsavedHeading: string;
    unsavedMessage: string;
    discardChanges: string;
    keepEditing: string;
    maskIncomplete: string;
    stepProgress: string;
    stepBack: string;
    stepNext: string;
    stepSubmit: string;
    searchFilters: {
        one: string;
        other: string;
    };
    searchQualifiers: string;
    searchSuggestions: string;
    save: string;
    valueRequired: string;
    actionFailed: string;
    decrease: string;
    increase: string;
    clear: string;
    showPassword: string;
    characterCount: string;
    characterCountLabel: ({ max }: Params) => string | PluralMessage;
    charactersLeft: {
        one: string;
        other: string;
    };
    valuesAtMost: {
        by: string;
        one: string;
        other: string;
    };
    valueCountLabel: ({ max }: Params) => string | PluralMessage;
    valuesLeft: {
        one: string;
        other: string;
    };
    comboboxLoading: string;
    comboboxNoResults: string;
    comboboxResults: {
        one: string;
        other: string;
    };
    comboboxSelected: string;
    comboboxAdd: string;
    rangeStart: string;
    rangeEnd: string;
    chartShowTable: string;
    chartShowChart: string;
    chartData: string;
    chartLegend: string;
    chartLegendLast: string;
    chartCategory: string;
    chartValue: string;
    chartTotal: string;
    chartShare: string;
    chartReference: string;
    chartNoData: string;
    chartMark: string;
    chartNoValue: string;
    chartCategoryDetail: string;
    chartTrend: string;
    chartSummary: string;
    chartRange: string;
    chartCount: string;
    chartMarkAt: string;
    chartMarkRange: string;
    chartPrevious: string;
    chartChange: string;
    chartBetter: string;
    chartWorse: string;
    chartSummaryBridge: {
        one: string;
        other: string;
        by: string;
    };
    diagramError: string;
    diagramZoom: string;
    diagramSignYes: string;
    diagramSignPartly: string;
    diagramSignNo: string;
    diagramSignUnknown: string;
    diagramSignDot: string;
    diagramSignRing: string;
    diagramSignPage: string;
    diagramSignPanel: string;
    diagramSignBoth: string;
    diagramSignForm: string;
    diagramSignBar: string;
    diagramSignNav: string;
    diagramSignDocheader: string;
    diagramSignAny: string;
    diagramNew: string;
    diagramChanged: string;
    chartResetZoom: string;
    chartSelectionStart: string;
    chartSelectionRange: string;
    chartZoomed: string;
    chartSize: string;
    chartGroup: string;
    chartPoint: string;
    chartLess: string;
    chartMore: string;
    chartDay: string;
    chartDate: string;
    chartStatus: string;
    chartDetail: string;
    chartStatusSuccess: string;
    chartStatusWarning: string;
    chartStatusDanger: string;
    chartStatusNeutral: string;
    chartCell: string;
    chartSummaryUp: string;
    chartSummaryDown: string;
    chartSummaryBetter: string;
    chartSummaryWorse: string;
    chartSummaryFlat: string;
    chartSummaryCategories: {
        one: string;
        other: string;
        by: string;
    };
    chartSummaryLayers: {
        one: string;
        other: string;
        by: string;
    };
    chartSummaryPoints: {
        one: string;
        other: string;
        by: string;
    };
    chartSummaryCells: {
        one: string;
        other: string;
        by: string;
    };
    chartSummaryDays: {
        one: string;
        other: string;
        by: string;
    };
    chartSummaryTracker: {
        one: string;
        other: string;
        by: string;
    };
    chartSummaryCompare: string;
    chartPart: string;
    chartStage: string;
    chartFunnelStep: string;
    chartFunnelOverall: string;
    chartFunnelFirst: string;
    chartFunnelMark: string;
    chartSummaryFunnel: {
        one: string;
        other: string;
        by: string;
    };
    chartSummaryMarks: string;
    chartValueUnit: string;
    chartBulletAbove: string;
    chartBulletBelow: string;
    chartBulletEqual: string;
    chartBulletBand: string;
    chartBulletRange: string;
    chartBulletDeviation: string;
    chartBulletSummaryValue: string;
    chartBulletSummary: string;
    chartBulletSummaryBand: string;
    statUp: string;
    statDown: string;
    statFlat: string;
    deltaUp: string;
    deltaDown: string;
    deltaNew: string;
    deltaRank: string;
    deltaRankUp: {
        one: string;
        other: string;
        by: string;
    };
    deltaRankDown: {
        one: string;
        other: string;
        by: string;
    };
    deltaRankSame: string;
    deltaRankNew: string;
    deltaRankTier: string;
    collapsePanel: string;
    expandPanel: string;
    content: string;
    folderBrowserTrail: string;
    folderBrowserRoot: string;
    folderBrowserHidden: string;
    folderBrowserUp: string;
    folderBrowserPlaces: string;
    folderBrowserNoMatches: string;
    folderBrowserPickItem: string;
    folderBrowserNew: string;
    folderBrowserName: string;
    folderBrowserCreate: string;
    folderBrowserCreating: string;
    folderBrowserNameEmpty: string;
    folderBrowserNameDots: string;
    folderBrowserNameSlash: string;
    folderBrowserList: string;
    folderBrowserEmpty: string;
    details: string;
    table: string;
    tableSortedAscending: string;
    tableSortedDescending: string;
    tableSelectRow: string;
    tableSelectAll: string;
    tableSelection: string;
    tableExpandRow: string;
    tableCollapseRow: string;
    tableExpandGroup: string;
    tableCollapseGroup: string;
    tableResizeColumn: string;
    tableColumnWidth: string;
    tableColumnWider: string;
    tableColumnNarrower: string;
    tableColumnReset: string;
    tableFilterColumn: string;
    tableFilterColumnActive: string;
    tableFilterApply: string;
    tableFilterClear: string;
    filtersActive: {
        "=0": string;
        one: string;
        other: string;
    };
    filterBarLabel: string;
    filterBarClear: string;
    tableColumnMenu: string;
    tableSortAscending: string;
    tableSortDescending: string;
    tableSortBy: string;
    tablePinStart: string;
    tablePinEnd: string;
    tableUnpin: string;
    tableMoveLeft: string;
    tableMoveRight: string;
    tableHideColumn: string;
    tableColumns: string;
    tableResetColumns: string;
    tableColumnHidden: string;
    tableColumnShown: string;
    tableColumnPinned: string;
    tableColumnUnpinned: string;
    tableColumnsReset: string;
    tableOrder: string;
    tableCopiedRows: {
        one: string;
        other: string;
    };
    tableCellChanged: string;
    tableYes: string;
    tableNo: string;
    tableRecommended: string;
    selectedCount: string;
    opensInNewTab: string;
    opensInNewTabNamed: string;
    unread: string;
    editModeOn: string;
    editModeOff: string;
    listSearchPlaceholder: string;
    listSearchLabel: string;
    listSearchResults: {
        one: string;
        other: string;
    };
    listSearchNone: string;
    listSearchReset: string;
    listSearchApply: string;
    clearSelection: string;
    selectionActions: string;
    commandPalette: string;
    openCommandPalette: string;
    commandPlaceholder: string;
    commandResults: string;
    commandNoResults: string;
    commandNoResultsFor: string;
    commandResultCount: {
        one: string;
        other: string;
    };
    commandRecent: string;
    commandNavigate: string;
    commandSelect: string;
    commandClose: string;
    stepDone: string;
    stepDoneChange: string;
    stepCurrent: string;
    stepPending: string;
    stepError: string;
    stepSkipped: string;
    stepCancelled: string;
    stepOutput: string;
    taskPending: string;
    taskRunning: string;
    taskWaiting: string;
    taskDone: string;
    taskError: string;
    taskSkipped: string;
    taskCancelled: string;
    pagination: string;
    previousPage: string;
    nextPage: string;
    pagerLabel: string;
    periodNavLabel: string;
    periodPrevious: string;
    periodNext: string;
    periodCurrent: string;
    pageNumber: string;
    pageOf: string;
    paginationSummary: string;
    loadMore: string;
    loadMoreCount: string;
    loadMoreAll: {
        one: string;
        other: string;
    };
    loadMoreRetry: string;
    paginationEmpty: string;
    copy: string;
    copied: string;
    copyFailed: string;
    copyItem: string;
    copyItemLabel: string;
    copyByHandHeading: string;
    copyByHandLabel: string;
    copyByHandKeys: string;
    copyByHandTouch: string;
    copyByHandDone: string;
    jsonCopyValue: string;
    jsonCopyPath: string;
    jsonShowText: string;
    jsonEntries: {
        by: string;
        one: string;
        other: string;
    };
    jsonItems: {
        by: string;
        one: string;
        other: string;
    };
    jsonShowMore: string;
    jsonInvalid: string;
    jsonSearch: string;
    jsonMatches: {
        by: string;
        "=0": string;
        one: string;
        other: string;
    };
    jsonMatchOf: string;
    jsonPreviousMatch: string;
    jsonNextMatch: string;
    jsonOnlyMatches: string;
    jsonExpandAll: string;
    jsonCollapseAll: string;
    jsonCopyAll: string;
    jsonView: string;
    jsonViewTree: string;
    jsonViewRaw: string;
    jsonValueView: string;
    jsonViewFormatted: string;
    jsonViewText: string;
    jsonViewTable: string;
    jsonSelected: string;
    jsonCharacters: {
        by: string;
        one: string;
        other: string;
    };
    fileDropPrompt: string;
    fileDropPromptMany: string;
    fileBrowse: string;
    fileBrowseMany: string;
    fileBrowseFolder: string;
    fileDropPromptFolders: string;
    fileList: string;
    fileRequired: string;
    fileTooLarge: string;
    fileRetryItem: string;
    fileCount: {
        one: string;
        other: string;
    };
    fileCountOf: {
        by: string;
        one: string;
        other: string;
    };
    fileRemoveAll: string;
    fileAdd: string;
    fileReplace: string;
    fileMoveItem: string;
    filesLeftOut: {
        one: string;
        other: string;
    };
    filesSelected: {
        "=0": string;
        one: string;
        other: string;
    };
    sortableInstructions: string;
    sortableHandle: string;
    sortablePickedUp: string;
    sortableMoved: string;
    sortableMovedList: string;
    sortableDropped: string;
    sortableDroppedList: string;
    sortableCancelled: string;
    sortableMoveUp: string;
    sortableMoveDown: string;
    sortableMoveTop: string;
    sortableMoveBottom: string;
    sortableMoveToList: string;
    sortableListN: string;
    treeInstructionsMove: string;
    treeInstructionsRename: string;
    treeInstructionsMoveRename: string;
    treeMovePickedUp: string;
    treeMoveBefore: string;
    treeMoveAfter: string;
    treeMoveInto: string;
    treeMovedBefore: string;
    treeMovedAfter: string;
    treeMovedInto: string;
    treeMoveCancelled: string;
    treeRenameField: string;
    sizeWider: string;
    sizeNarrower: string;
    sizeReset: string;
    sizeCollapse: string;
    sizeRestore: string;
    panGroup: string;
    panLeft: string;
    panRight: string;
    panUp: string;
    panDown: string;
    messageFromUser: string;
    messageFromAssistant: string;
    messageFromSystem: string;
    messageLabel: string;
    messageSending: string;
    messageWriting: string;
    messageNotSent: string;
    messageRetry: string;
    conversation: string;
    jumpToLatest: string;
    newMessages: {
        one: string;
        other: string;
    };
    pinnedPrompt: string;
    messageRail: string;
    messageRailItem: string;
    composerLabel: string;
    composerSend: string;
    composerStop: string;
    dictate: string;
    dictateStop: string;
    dictationRecording: string;
    composerCompletions: string;
    diffNew: string;
    diffDeleted: string;
    diffRenamed: string;
    diffRetry: string;
    diffAdded: string;
    diffRemoved: string;
    diffCounts: {
        by: string;
        one: string;
        other: string;
    };
    diffNoChanges: string;
    toolPending: string;
    toolRunning: string;
    toolWaiting: string;
    toolDone: string;
    toolError: string;
    toolDenied: string;
    toolInput: string;
    toolOutput: string;
    toolGroupFailed: {
        one: string;
        other: string;
    };
    approvalAllow: string;
    approvalDeny: string;
    approvalApproved: string;
    approvalDenied: string;
    reasoningBusy: string;
    reasoningDone: string;
    reasoningDoneNoTime: string;
    sourceN: string;
    sourceIndex: string;
    footnoteN: string;
    footnoteBack: string;
    footnoteAsOf: string;
    footnotes: string;
    feedbackLabel: string;
    feedbackGood: string;
    feedbackBad: string;
    branchesLabel: string;
    branchPrevious: string;
    branchNext: string;
    branchPosition: string;
    branchFirst: string;
    branchLast: string;
    composerTokenAdded: string;
    composerTokenRemoved: string;
    richTextToolbar: string;
    richTextBlock: string;
    richTextParagraph: string;
    richTextBold: string;
    richTextItalic: string;
    richTextCode: string;
    richTextLink: string;
    richTextHeading2: string;
    richTextHeading3: string;
    richTextQuote: string;
    richTextBulletedList: string;
    richTextNumberedList: string;
    richTextLinkAddress: string;
    richTextLinkApply: string;
    richTextLinkRemove: string;
    richTextLinkInvalid: string;
    richTextRequired: string;
    richTextTooLong: {
        by: string;
        one: string;
        other: string;
    };
    codeMarkedLines: string;
    codeLineRange: string;
    proseMarkdownView: string;
    proseMarkdownSource: string;
    proseMarkdownPreview: string;
    stackInternalFrames: {
        one: string;
        other: string;
    };
    waterfallStep: string;
    waterfallTime: string;
    waterfallDuration: string;
    waterfallRange: string;
    modelViewer: string;
    modelViewerHelp: string;
    modelViewerStepHelp: string;
    modelLoading: string;
    modelError: string;
    modelUnavailable: string;
    modelCounter: string;
    modelStatus: string;
    previousModel: string;
    nextModel: string;
    turnLeft: string;
    turnRight: string;
    tiltUp: string;
    tiltDown: string;
    resetView: string;
};
export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, Message>;
/** Adds a language or overrides single texts of one (merged into what is there). */
export declare function registerTranslations(locale: string, messages: Partial<Messages>): void;
/**
 * Adds the texts of one part of the library (src/i18n/parts/). A text that is there already stays: the app can
 * register its own texts before an element loads. Internal: the generated parts call it.
 */
export declare function registerDefaults(locale: string, messages: Partial<Messages>): void;
/** Waits for the texts that load now. Resolves to true when it waited. Internal: `settled()` of testing.ts calls it. */
export declare function textsLoaded(): Promise<boolean>;
/** Registers the texts of one module in one language (a generated part). A text that the app registered stays. Internal. */
export declare function registerTextPart(locale: string, _module: string, messages: Partial<Messages>): void;
/** Marks the whole catalog of a language as registered (`@bk2k/ui/i18n/<lang>.js`). Internal. */
export declare function registerCompleteCatalog(locale: string, messages: Partial<Messages>): void;
/** The locale an element renders in: closest [lang] up through shadow hosts, else `<html lang>`, else "en". */
export declare function localeOf(el: Element): string;
/** The plural category of `n` in `locale` ("one", "few", ...), with cached rules. */
export declare function pluralCategory(locale: string, n: number): Intl.LDMLPluralRule;
/** The keys that no loaded catalog contained. The tests fail on one: a module did not bring a text that it uses (`make texts`). */
export declare const missingTexts: Set<string>;
/** Translates `key` for `locale`, filling {placeholders} from `params`. Plural messages pick their form in the language of their catalog. */
export declare function translate(locale: string, key: MessageKey, params?: Params): string;
/**
 * Reactive controller for components: `this.i18n.t("close")`. Re-renders the host when
 * translations or `<html lang>` change.
 */
export declare class LocalizeController implements ReactiveController {
    private readonly host;
    private readonly update;
    constructor(host: ReactiveControllerHost & HTMLElement);
    hostConnected(): void;
    hostDisconnected(): void;
    /** The locale during a render: it asks for many texts, and each question walks up the page. */
    private known;
    private rendering;
    hostUpdate(): void;
    hostUpdated(): void;
    /** The host's current locale. */
    get locale(): string;
    t(key: MessageKey, params?: Record<string, string | number>): string;
}
//# sourceMappingURL=i18n.d.ts.map