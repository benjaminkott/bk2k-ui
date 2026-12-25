import { registerTextPart } from "../../../../i18n.js";
registerTextPart("de", "components/bk-input-tags", {
  clear: "Leeren",
  remove: "Entfernen",
  removed: "Entfernt",
  valueCountLabel: ({ max }) => max === "" ? { one: "{count} Wert", other: "{count} Werte" } : "{count} von {max} Werten",
  valueRequired: "Geben Sie einen Wert ein.",
  valuesAtMost: { by: "max", one: "Geben Sie h\xF6chstens {max} Wert ein.", other: "Geben Sie h\xF6chstens {max} Werte ein." },
  valuesLeft: { one: "{left} Wert \xFCbrig", other: "{left} Werte \xFCbrig" }
});
//# sourceMappingURL=bk-input-tags.js.map
