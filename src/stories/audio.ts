// Demo sound for stories and tests: the loudness of a spoken word, and a short sound file made from it. All of it is
// calculated, so stories and tests need no files and no microphone.

/** The loudness of a spoken sentence: `count` values from 0 to 1, the same for the same `seed`. Each syllable starts fast and fades. */
export function demoPeaks(count = 240, seed = 1): number[] {
  const noise = (i: number) => { const v = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453; return v - Math.floor(v); };
  const smooth = (x: number) => { const i = Math.floor(x), f = x - i; return noise(i) + (noise(i + 1) - noise(i)) * f * f * (3 - 2 * f); };
  const syllables: [start: number, length: number, loud: number][] = [];
  for (let t = 0.12, k = 0; t < 0.78; k++) {
    const length = 0.07 + 0.11 * noise(k + 50);
    syllables.push([t, length, 0.35 + 0.6 * noise(k + 70)]);
    t += length * (0.75 + 0.5 * noise(k + 90));
  }
  return Array.from({ length: count }, (_, i) => {
    const t = i / count;
    let v = 0.015 + 0.02 * smooth(t * 60);
    for (const [start, length, loud] of syllables) {
      const x = (t - start) / length;
      if (x > 0) v = Math.max(v, loud * Math.min(1, x * 5) * Math.exp(-((Math.max(0, x - 0.3) * 1.7) ** 2)) * (0.72 + 0.28 * smooth(t * 110)));
    }
    return Math.min(1, v);
  });
}

/** A WAV file (8 kHz, mono) with the loudness of `peaks`, as a data URL. */
export function demoSound(peaks: readonly number[], seconds: number): string {
  const rate = 8000, n = Math.round(rate * seconds);
  const bytes = new Uint8Array(44 + n), view = new DataView(bytes.buffer);
  const text = (at: number, s: string) => { for (let i = 0; i < s.length; i++) bytes[at + i] = s.charCodeAt(i); };
  text(0, "RIFF"); view.setUint32(4, 36 + n, true); text(8, "WAVEfmt "); view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); view.setUint16(22, 1, true); view.setUint32(24, rate, true); view.setUint32(28, rate, true);
  view.setUint16(32, 1, true); view.setUint16(34, 8, true); text(36, "data"); view.setUint32(40, n, true);
  for (let i = 0; i < n; i++) {
    const t = i / rate, a = peaks[Math.floor((i / n) * peaks.length)] ?? 0;
    bytes[44 + i] = 128 + Math.round(60 * a * (Math.sin(2 * Math.PI * 150 * t) * 0.6 + Math.sin(2 * Math.PI * 450 * t) * 0.4));
  }
  let raw = "";
  for (const b of bytes) raw += String.fromCharCode(b);
  return `data:audio/wav;base64,${btoa(raw)}`;
}

/** Calls `push` with the next value of `peaks` in each frame, until they end. It returns the function that stops it. */
export function playPeaks(peaks: readonly number[], push: (value: number) => void, end: () => void = () => {}, rate = 60): () => void {
  const start = performance.now();
  let done = 0, frame = 0;
  const step = () => {
    const due = Math.min(peaks.length, Math.floor(((performance.now() - start) / 1000) * rate));
    while (done < due) push(peaks[done++]);
    if (done < peaks.length) frame = requestAnimationFrame(step);
    else end();
  };
  frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
}
