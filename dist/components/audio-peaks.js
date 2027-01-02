async function audioPeaks(source, options = {}) {
  const sound = source instanceof AudioBuffer ? source : await decode(await bytes(source, options.signal));
  const count = Math.max(1, Math.floor(options.count ?? 600));
  const peaks = new Array(count).fill(0);
  const size = sound.length / count;
  let top = 0;
  for (let c = 0; c < sound.numberOfChannels; c++) {
    const data = sound.getChannelData(c);
    for (let i = 0; i < count; i++) {
      const from = Math.min(data.length - 1, Math.floor(i * size)), to = Math.max(from + 1, Math.floor((i + 1) * size));
      let peak = peaks[i];
      for (let n = from; n < to; n++) {
        const v = Math.abs(data[n]);
        if (v > peak)
          peak = v;
      }
      peaks[i] = peak;
      if (peak > top)
        top = peak;
    }
  }
  return { peaks: top > 0 ? peaks.map((v) => v / top) : peaks, duration: sound.duration };
}
async function bytes(source, signal) {
  if (source instanceof ArrayBuffer)
    return source.slice(0);
  if (source instanceof Blob)
    return source.arrayBuffer();
  const response = await fetch(source, { signal });
  if (!response.ok)
    throw new Error(`Cannot load the sound: ${response.status}`);
  return response.arrayBuffer();
}
function decode(data) {
  return new OfflineAudioContext(1, 1, 44100).decodeAudioData(data);
}
export {
  audioPeaks
};
//# sourceMappingURL=audio-peaks.js.map
