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
export async function audioPeaks(source: string | URL | Blob | ArrayBuffer | AudioBuffer, options: AudioPeaksOptions = {}): Promise<AudioPeaksResult> {
  const sound = source instanceof AudioBuffer ? source : await decode(await bytes(source, options.signal));
  const count = Math.max(1, Math.floor(options.count ?? 600));
  const peaks = new Array<number>(count).fill(0);
  const size = sound.length / count;
  let top = 0;
  for (let c = 0; c < sound.numberOfChannels; c++) {
    const data = sound.getChannelData(c);
    for (let i = 0; i < count; i++) {
      // Each part has at least one sample, also when the sound has fewer samples than parts.
      const from = Math.min(data.length - 1, Math.floor(i * size)), to = Math.max(from + 1, Math.floor((i + 1) * size));
      let peak = peaks[i];
      for (let n = from; n < to; n++) {
        const v = Math.abs(data[n]);
        if (v > peak) peak = v;
      }
      peaks[i] = peak;
      if (peak > top) top = peak;
    }
  }
  return { peaks: top > 0 ? peaks.map((v) => v / top) : peaks, duration: sound.duration };
}

async function bytes(source: string | URL | Blob | ArrayBuffer, signal?: AbortSignal): Promise<ArrayBuffer> {
  if (source instanceof ArrayBuffer) return source.slice(0); // decodeAudioData detaches its buffer
  if (source instanceof Blob) return source.arrayBuffer();
  const response = await fetch(source, { signal });
  if (!response.ok) throw new Error(`Cannot load the sound: ${response.status}`);
  return response.arrayBuffer();
}

function decode(data: ArrayBuffer): Promise<AudioBuffer> {
  // An offline context decodes without an output device and without a gesture of the user.
  return new OfflineAudioContext(1, 1, 44100).decodeAudioData(data);
}
