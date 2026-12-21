import { describe, expect, it } from "vitest";
import { audioPeaks } from "./audio-peaks.js";
import { demoSound } from "../stories/audio.js";

/** Two seconds of sound: silent, loud, half as loud, silent. */
const SHAPE = [0, 1, 0.5, 0];
const sound = () => demoSound(SHAPE, 2);
const quarter = (peaks: readonly number[], n: number) => {
  // The middle of the quarter: the file has no exact edge between two parts.
  const size = peaks.length / 4, part = peaks.slice(Math.round(n * size + size * 0.2), Math.round((n + 1) * size - size * 0.2));
  return { min: Math.min(...part), max: Math.max(...part) };
};

describe("audioPeaks", () => {
  it("reads the peaks and the length from the address of a sound file", async () => {
    const { peaks, duration } = await audioPeaks(sound(), { count: 80 });
    expect(peaks).toHaveLength(80);
    expect(duration).toBeCloseTo(2, 1);
    expect(Math.max(...peaks)).toBe(1);
    expect(Math.min(...peaks)).toBeGreaterThanOrEqual(0);
    expect(quarter(peaks, 0).max).toBeLessThan(0.05);
    expect(quarter(peaks, 1).min).toBeGreaterThan(0.6);
    expect(quarter(peaks, 2).min).toBeGreaterThan(0.3);
    expect(quarter(peaks, 2).max).toBeLessThan(0.62);
    expect(quarter(peaks, 3).max).toBeLessThan(0.05);
  });

  it("gives 600 values by default and reads a Blob, an ArrayBuffer and a decoded sound", async () => {
    const blob = await (await fetch(sound())).blob();
    const fromBlob = await audioPeaks(blob);
    expect(fromBlob.peaks).toHaveLength(600);
    const buffer = await blob.arrayBuffer();
    const fromBuffer = await audioPeaks(buffer, { count: 40 });
    // The app can use its buffer again.
    expect(buffer.byteLength).toBeGreaterThan(0);
    const decoded = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(buffer.slice(0));
    const fromDecoded = await audioPeaks(decoded, { count: 40 });
    expect(fromDecoded.peaks).toEqual(fromBuffer.peaks);
    expect(fromDecoded.duration).toBe(fromBuffer.duration);
  });

  it("takes the loudest channel of each part and scales a quiet sound to 1", async () => {
    const context = new OfflineAudioContext(2, 8, 8000);
    const buffer = context.createBuffer(2, 8, 8000);
    buffer.getChannelData(0).set([0, 0, 0.1, -0.2, 0, 0, 0, 0]);
    buffer.getChannelData(1).set([0, 0, 0, 0, 0, -0.4, 0, 0]);
    const { peaks, duration } = await audioPeaks(buffer, { count: 4 });
    expect(peaks.map((v) => Math.round(v * 100) / 100)).toEqual([0, 0.5, 1, 0]);
    expect(duration).toBeCloseTo(0.001, 6);
    // More parts than samples: each part reads one sample.
    expect((await audioPeaks(buffer, { count: 16 })).peaks).toHaveLength(16);
    // A silent sound stays at 0.
    expect((await audioPeaks(context.createBuffer(1, 8, 8000), { count: 2 })).peaks).toEqual([0, 0]);
  });

  it("rejects for a file that is not a sound, for an address that fails and for an aborted load", async () => {
    await expect(audioPeaks(new Blob(["not a sound"]))).rejects.toThrow();
    await expect(audioPeaks("/no-such-sound.wav")).rejects.toThrow();
    const stop = new AbortController();
    stop.abort();
    await expect(audioPeaks(sound(), { signal: stop.signal })).rejects.toThrow();
  });
});
