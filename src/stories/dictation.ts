// An invented dictation for the stories of the fields with `dictation` (`bk-composer`, `bk-input-text`). An app
// uses the microphone and a speech model, and sets `dictation`, `value` and `levels` in the same way.

/** The field of a dictation, as the stories use it. */
export interface DictationDemoField {
  value: string;
  levels: readonly number[];
  dictation: "ready" | "starting" | "recording" | "finishing" | undefined;
  readonly isConnected: boolean;
}

/** The loudness of invented speech: words with pauses between them. */
export const loudness = (i: number) => (i % 47 < 12 ? 0 : 0.25 + 0.6 * Math.abs(Math.sin(i * 1.7) * Math.cos(i / 5)));

/** The words of the invented recording. */
export const SPOKEN = "Please add a button for the microphone, and show me that the recording runs. Then run the tests again.".split(" ");

/** The levels of a recording that runs for some time. */
export const spokenLevels = (count: number, from = 0) => Array.from({ length: count }, (_, i) => loudness(i + from));

const timers = new WeakMap<DictationDemoField, number>();

/** Stops the invented recording. The text stays in the field. */
export function stopDictation(field: DictationDemoField) {
  clearInterval(timers.get(field));
  field.dictation = "ready";
}

/** Plays the invented recording: the words arrive after the text of the field, with the loudness of each moment. */
export function startDictation(field: DictationDemoField) {
  const before = field.value.trim();
  let tick = 0;
  field.levels = [];
  field.dictation = "recording";
  clearInterval(timers.get(field));
  timers.set(field, window.setInterval(() => {
    if (!field.isConnected) return clearInterval(timers.get(field));
    tick++;
    field.levels = [...field.levels.slice(-400), loudness(tick + 12)];
    field.value = [before, ...SPOKEN.slice(0, Math.floor(tick / 4))].filter(Boolean).join(" ");
  }, 100));
}
