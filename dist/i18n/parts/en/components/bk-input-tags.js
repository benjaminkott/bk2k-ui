import { registerTextPart } from "../../../../i18n.js";
registerTextPart("en", "components/bk-input-tags", {
  clear: "Clear",
  remove: "Remove",
  removed: "Removed",
  valueCountLabel: ({ max }) => max === "" ? { one: "{count} value", other: "{count} values" } : "{count} of {max} values",
  valueRequired: "Enter a value.",
  valuesAtMost: { by: "max", one: "Enter at most {max} value.", other: "Enter at most {max} values." },
  valuesLeft: { one: "{left} value left", other: "{left} values left" }
});
//# sourceMappingURL=bk-input-tags.js.map
