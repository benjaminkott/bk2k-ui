/** Helpers for a change against a previous value, shared by bk-stat and bk-delta. */
import { numberFormat } from "../charts/format.js";
/** The direction of the change `d`: its sign. */
export function deltaDirection(d) {
    return d > 0 ? "up" : d < 0 ? "down" : "flat";
}
/** The meaning of a direction. Up is good, unless `inverted` (costs, latency, error rate). */
export function deltaTone(dir, inverted) {
    return dir === "flat" ? "flat" : (dir === "up") !== inverted ? "good" : "bad";
}
/**
 * Formats a change in `locale`. The default is up to one decimal. `sign` is the Intl `signDisplay`:
 * `exceptZero` gives "+12", `never` gives "12" for a mark that shows the direction.
 */
export function formatDelta(locale, d, opts = {}, sign = "exceptZero") {
    try {
        return numberFormat(locale, { maximumFractionDigits: 1, ...opts, signDisplay: sign }).format(d);
    }
    catch {
        return String(d);
    }
}
/** Returns true when `notation="compact"` shortens the number `n`: from 10,000 on, a smaller number shows in full. */
export function shortens(n, compact) {
    return compact && Math.abs(n) >= 10_000;
}
/**
 * Formats a figure in `locale`. `compact` shortens a number from 10,000 (12.9K); a smaller number
 * shows in full. `opts` replaces the default options.
 */
export function formatFigure(locale, n, compact, opts) {
    const options = opts ?? (shortens(n, compact) ? { notation: "compact", maximumFractionDigits: 1 } : { maximumFractionDigits: 2 });
    try {
        return numberFormat(locale, options).format(n);
    }
    catch {
        return String(n);
    }
}
//# sourceMappingURL=delta.js.map