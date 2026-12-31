/** Options of `audioPeaks()`. */
export interface AudioPeaksOptions {
    /** Number of values (default 600). Give more values than the widest waveform has bars: each bar shows the loudest value of its part. */
    count?: number;
    /** Stops the load of an address. */
    signal?: AbortSignal;
}
/** The result of `audioPeaks()`. */
export interface AudioPeaksResult {
    /** The loudest amplitude of each part of the sound, from 0 to 1. The loudest part of the sound is 1. */
    peaks: number[];
    /** Length of the sound in seconds. */
    duration: number;
}
/**
 * Reads the picture of a sound for `bk-audio-player` and `bk-audio-waveform`: the `peaks` and the `duration`.
 *
 *   const { peaks, duration } = await audioPeaks("/sounds/take-7.mp3");
 *   player.peaks = peaks;
 *   player.duration = duration;
 *
 * The source is the address of a sound file, a `Blob` (a recording, a file of the user), an `ArrayBuffer` with the bytes of
 * a file or a decoded `AudioBuffer`. The function loads and decodes the whole file in the browser. So call it for the
 * sounds that the page shows, and keep the result. A server that makes the sound can calculate the same values once and
 * send them with the entry: then the page loads no file to draw it.
 *
 * The promise rejects when the load fails or when the browser cannot decode the file.
 */
export declare function audioPeaks(source: string | URL | Blob | ArrayBuffer | AudioBuffer, options?: AudioPeaksOptions): Promise<AudioPeaksResult>;
//# sourceMappingURL=audio-peaks.d.ts.map