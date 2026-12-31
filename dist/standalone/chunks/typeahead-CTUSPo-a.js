// dist/internal/typeahead.js
var e = class {
	buffer = "";
	timer;
	static accepts(e) {
		return e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;
	}
	get active() {
		return this.buffer.length > 0;
	}
	find(e, t, n, r = () => !0) {
		clearTimeout(this.timer), this.timer = setTimeout(() => this.buffer = "", 500), this.buffer += e.toLowerCase();
		let i = [...this.buffer].every((e) => e === this.buffer[0]), a = i ? this.buffer[0] : this.buffer, o = t.length;
		for (let e = 1; e <= o; e++) {
			let s = (n + (i ? e : e - 1) + o) % o;
			if (r(s) && t[s].trim().toLowerCase().startsWith(a)) return s;
		}
		return -1;
	}
	reset() {
		clearTimeout(this.timer), this.buffer = "";
	}
};
export { e as t };
