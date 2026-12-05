/**
 * @deprecated Deprecated in this release, removed in the next. The tone of an app is the voice of the app. Import
 * `@bk2k/ui/i18n/de.js` and override the texts of your tone with `registerTranslations("de", {...})`.
 * USAGE.md lists the keys that address the user.
 *
 * The German texts in the informal form ("du"), for an app that addresses its users with "du". Import this module
 * instead of `de.js`; it registers the same locale "de":
 *
 *     import "@bk2k/ui/i18n/de-du.js";
 *
 * Only the messages that address the user differ from `de.js`. `registerTranslations("de", …)` overrides single texts after it.
 */
import { registerTranslations } from "../i18n.js";
import { de } from "./de.js";
export const deDu = {
    ...de,
    offline: "Du bist offline. Die App speichert deine Änderungen, sobald die Verbindung wieder da ist.",
    selectRequired: "Wähle einen Eintrag aus der Liste.",
    selectOption: "Wähle eine dieser Optionen.",
    invalidValue: "Gib einen gültigen Wert ein.",
    checkRequired: "Wähle diese Option, um fortzufahren.",
    emailInvalid: "Gib eine E-Mail-Adresse ein, zum Beispiel name@example.com.",
    urlInvalid: "Gib eine Webadresse ein, zum Beispiel https://example.com.",
    patternInvalid: "Gib den Wert im verlangten Format ein.",
    textTooShort: { by: "min", one: "Gib mindestens {min} Zeichen ein.", other: "Gib mindestens {min} Zeichen ein." },
    textTooLong: { by: "max", one: "Gib höchstens {max} Zeichen ein.", other: "Gib höchstens {max} Zeichen ein." },
    valueUnderflow: "Gib {min} oder mehr ein.",
    valueOverflow: "Gib {max} oder weniger ein.",
    stepInvalid: "Gib einen gültigen Wert ein, zum Beispiel {low} oder {high}.",
    checkAtLeastOne: "Wähle mindestens eine Option.",
    checkAtLeast: { by: "min", one: "Wähle mindestens {min} Option.", other: "Wähle mindestens {min} Optionen." },
    checkAtMost: { by: "max", one: "Wähle höchstens {max} Option.", other: "Wähle höchstens {max} Optionen." },
    editorFocusHint: "Setze den Punkt auf den Teil des Bildes, den jeder Ausschnitt behält.",
    dateUnderflow: "Wähle den {date} oder später.",
    dateOverflow: "Wähle den {date} oder früher.",
    dateInvalid: "Gib ein gültiges Datum ein.",
    rangeStartChosen: "Startdatum {date}. Wähle jetzt das Enddatum.",
    dateRangeInvalid: "Gib ein Start- und ein Enddatum ein.",
    dateRangeRelativeInvalid: "Gib zwei Daten oder einen relativen Zeitraum wie now-15m bis now ein.",
    timeInvalid: "Gib eine vollständige Uhrzeit ein.",
    timeUnderflow: "Wähle {time} oder später.",
    timeOverflow: "Wähle {time} oder früher.",
    timeStep: "Wähle eine gültige Uhrzeit, zum Beispiel {time}.",
    colorRequired: "Wähle eine Farbe.",
    colorInvalid: "Gib eine gültige Farbe ein.",
    zoomInvalid: "Gib eine gültige Zoomstufe in Prozent ein.",
    alertAttention: "Erfordert deine Aufmerksamkeit",
    maskIncomplete: "Gib den vollständigen Wert ein.",
    valueRequired: "Gib einen Wert ein.",
    chartSelectionRange: "Bereich {from} bis {to}. Drücke Enter zum Übernehmen oder Escape zum Abbrechen.",
    chartLegendLast: "Blende eine andere Reihe ein, bevor du diese ausblendest.",
    taskWaiting: "wartet auf dich",
    fileRequired: "Wähle eine Datei aus.",
    filesLeftOut: { one: "{count} Datei lässt sich nicht hinzufügen. Entferne eine Datei, um Platz zu schaffen.", other: "{count} Dateien lassen sich nicht hinzufügen. Entferne Dateien, um Platz zu schaffen." },
    sortableInstructions: "Drücke die Leertaste oder die Eingabetaste, um das Element aufzunehmen. Verschiebe es mit den Pfeiltasten. Drücke die Leertaste oder die Eingabetaste zum Ablegen oder Escape zum Abbrechen.",
    messageFromUser: "Du",
    pinnedPrompt: "Deine Nachricht",
    toolWaiting: "Wartet auf dich",
    approvalApproved: "Du hast erlaubt",
    approvalDenied: "Du hast abgelehnt",
    richTextLinkInvalid: "Gib eine Webadresse, eine E-Mail-Adresse oder einen Pfad ein.",
    richTextRequired: "Gib einen Text ein.",
    richTextTooLong: { by: "max", one: "Gib höchstens {max} Zeichen ein.", other: "Gib höchstens {max} Zeichen ein." },
    modelViewerHelp: "Zieh das Modell, oder dreh und kipp es mit den Pfeiltasten. Scroll oder drück Plus und Minus zum Zoomen. Pos1 setzt die Ansicht zurück.",
};
console.warn("@bk2k/ui/i18n/de-du.js is deprecated and goes in the next release: import \"@bk2k/ui/i18n/de.js\" and override the texts of your tone with registerTranslations(\"de\", {...}). USAGE.md lists the keys that address the user.");
registerTranslations("de", deDu);
//# sourceMappingURL=de-du.js.map