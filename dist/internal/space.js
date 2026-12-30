function space(value, fallback) {
  if (!value)
    return fallback;
  if (value === "0")
    return "0";
  return /^\d+$/.test(value) ? `var(--bk-space-${value})` : value;
}
export {
  space
};
//# sourceMappingURL=space.js.map
