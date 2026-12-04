/* What every layout shares: where it draws, what it returns, and the one
   emphasis a drawing can spend. */
import { CLAIM } from './paint.js';
export class Context {
    name;
    claim;
    /** The drawing is for a slide's room: every layout sets its controls,
        rows and gaps tighter, and its type at the same sizes. */
    dense;
    /** The share of its stated height a screen of a sketch takes. A slide
        lowers it where the drawing is too tall for the room. */
    squeeze = 1;
    spent = '';
    kind = '';
    /** A part of a composed drawing whose legend a later part repeats draws none. */
    legend = true;
    /** The box of each control with an id, where the drawing last set it: the ends of a join. */
    places = new Map();
    constructor(name, claim = 'accent', dense = false) {
        this.name = name;
        this.claim = CLAIM[claim];
        this.dense = dense;
    }
    /** The page's metric, or the slide's where the drawing is dense. */
    pick(page, slide) {
        return this.dense ? slide : page;
    }
    /** The claim colour, for the one part the drawing is about, or for
        peers of one kind that make the same claim. A part of another kind
        that asks for it is an error, because two claims are two drawings. */
    emphasis(kind, what) {
        if (this.spent && this.kind !== kind)
            throw new Error(`${this.name}: ${what} is a second emphasis after ${this.spent} — one claim: one part, or peers of one kind`);
        if (!this.spent)
            [this.spent, this.kind] = [what, kind];
        return this.claim;
    }
    /** One way to draw. A refusal takes back the claim it spent, so the next
        way starts where this one did. */
    attempt(way) {
        const [spent, kind] = [this.spent, this.kind];
        try {
            return way();
        }
        catch (error) {
            [this.spent, this.kind] = [spent, kind];
            throw error;
        }
    }
    fail(message) {
        throw new Error(`${this.name}: ${message}`);
    }
}
//# sourceMappingURL=context.js.map