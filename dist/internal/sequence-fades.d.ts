/** The two fades of a clip: their lengths, and how far each line bends. */
export interface SequenceFades {
    fadeIn: number;
    fadeOut: number;
    /** -1 to 1. 0 is a straight line. */
    fadeInBend: number;
    fadeOutBend: number;
}
/**
 * How loud a fade is at one place: `t` goes from 0 (silence) to 1 (full), `bend` from -1 to 1. `0` is a straight line. A positive bend is
 * louder on the way, a negative one is quieter. The app uses it for its sound, so the user hears the line of the clip.
 */
export declare function fadeGain(t: number, bend?: number): number;
/** The bend of a line that is `gain` loud in its middle: the other way round of `fadeGain(0.5, bend)`. */
export declare function bendAt(gain: number): number;
/** The fades of a clip as they show: two that need more than its length get shorter together, so their lines meet and never cross. */
export declare function fitFades<T extends SequenceFades>(fades: T, length: number): T;
/**
 * The fades of a pause after a trim. The user moves one upper end, and the silence keeps its two times. An end that goes past them
 * takes them along.
 */
export declare function trimFades<T extends SequenceFades>(fades: T, old: {
    start: number;
    end: number;
}, now: {
    start: number;
    end: number;
}): T;
/**
 * The lines of the fades in a box of 100 by 100, with silence at the bottom. `line` is the loudness over the whole clip. `quiet` is the area
 * above the fades. A pause goes down and up again, another clip comes up and goes down.
 */
export declare function fadePaths({ fadeIn, fadeOut, fadeInBend, fadeOutBend }: SequenceFades, length: number, pause: boolean): {
    line: string;
    quiet: string;
};
//# sourceMappingURL=sequence-fades.d.ts.map