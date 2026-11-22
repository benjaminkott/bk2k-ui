/**
 * Typeahead for lists (APG): repeated presses of one letter cycle through items starting with it;
 * typing a word jumps to the first item starting with it. The buffer resets after 500ms.
 *
 *   private typeahead = new Typeahead();
 *   const i = this.typeahead.find(e.key, labels, activeIndex, (i) => !items[i].disabled);
 */
export class Typeahead {
    buffer = "";
    timer;
    /** True if `key` is a printable character typeahead should handle. */
    static accepts(e) {
        return e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;
    }
    get active() {
        return this.buffer.length > 0;
    }
    /** Index of the next match, or -1. */
    find(char, labels, from, enabled = () => true) {
        clearTimeout(this.timer);
        this.timer = setTimeout(() => (this.buffer = ""), 500);
        this.buffer += char.toLowerCase();
        const cycling = [...this.buffer].every((c) => c === this.buffer[0]);
        const needle = cycling ? this.buffer[0] : this.buffer;
        const n = labels.length;
        for (let k = 1; k <= n; k++) {
            const i = (from + (cycling ? k : k - 1) + n) % n;
            if (enabled(i) && labels[i].trim().toLowerCase().startsWith(needle))
                return i;
        }
        return -1;
    }
    reset() {
        clearTimeout(this.timer);
        this.buffer = "";
    }
}
//# sourceMappingURL=typeahead.js.map