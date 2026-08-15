/**
 * Verse — Music Theory Engine
 *
 * Pure, deterministic, zero-dependency music theory utilities.
 * All functions are side-effect free and unit-testable.
 *
 * Do NOT import React or any UI library here.
 */

export const CHROMATIC_NOTES = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
] as const;

export type ChromaticNote = (typeof CHROMATIC_NOTES)[number];

/** Enharmonic alias map — flat → sharp for internal use */
const FLAT_TO_SHARP: Record<string, ChromaticNote> = {
  Db: "C#",
  Eb: "D#",
  Fb: "E",
  Gb: "F#",
  Ab: "G#",
  Bb: "A#",
  Cb: "B",
};

/** Normalise a note name (accepts flats, sharps, unicode ♭/♯) to internal sharp representation */
export function normaliseNote(note: string): ChromaticNote {
  const cleaned = note.trim().replace("♭", "b").replace("♯", "#").replace(/\s+/, "");
  const upper = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  return FLAT_TO_SHARP[upper] ?? (upper as ChromaticNote);
}

/** Returns the chromatic pitch class index (0–11) */
export function pitchClass(note: ChromaticNote): number {
  return CHROMATIC_NOTES.indexOf(note);
}

/** Semitone distance between two pitch classes (always 0–11) */
export function semitonesBetween(from: ChromaticNote, to: ChromaticNote): number {
  return (pitchClass(to) - pitchClass(from) + 12) % 12;
}

/** Transposes a ChromaticNote by semitones */
export function transposeChromaticNote(note: ChromaticNote, semitones: number): ChromaticNote {
  const currentIdx = pitchClass(note);
  const newIdx = (((currentIdx + semitones) % 12) + 12) % 12;
  return CHROMATIC_NOTES[newIdx];
}

/** Note name + octave → MIDI note number (e.g. C4 = 60) */
export function noteToMidi(note: ChromaticNote, octave: number): number {
  return (octave + 1) * 12 + pitchClass(note);
}

/** MIDI note number → { note, octave, isAccidental } */
export function midiToNote(midi: number): {
  note: ChromaticNote;
  octave: number;
  isAccidental: boolean;
} {
  const note = CHROMATIC_NOTES[midi % 12]!;
  return {
    note,
    octave: Math.floor(midi / 12) - 1,
    isAccidental: note.includes("#") || note.includes("b"),
  };
}

/** Transpose a MIDI note by semitones */
export function transposeNote(midi: number, semitones: number): number {
  return Math.max(0, Math.min(127, midi + semitones));
}

/** MIDI note → frequency (Hz), A4 = 440 */
export function midiToFrequency(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}

export type ScaleName =
  | "major"
  | "natural minor"
  | "harmonic minor"
  | "melodic minor"
  | "dorian"
  | "phrygian"
  | "lydian"
  | "mixolydian"
  | "locrian"
  | "pentatonic major"
  | "pentatonic minor"
  | "blues";

/** Semitone intervals from the root for each scale */
export const SCALE_INTERVALS: Record<ScaleName, readonly number[]> = {
  major: [0, 2, 4, 5, 7, 9, 11],
  "natural minor": [0, 2, 3, 5, 7, 8, 10],
  "harmonic minor": [0, 2, 3, 5, 7, 8, 11],
  "melodic minor": [0, 2, 3, 5, 7, 9, 11],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  locrian: [0, 1, 3, 5, 6, 8, 10],
  "pentatonic major": [0, 2, 4, 7, 9],
  "pentatonic minor": [0, 3, 5, 7, 10],
  blues: [0, 3, 5, 6, 7, 10],
};

/** Returns the notes (as pitch classes) in a given scale */
export function getScaleNotes(root: ChromaticNote, scale: ScaleName): ChromaticNote[] {
  const rootIdx = pitchClass(root);
  return SCALE_INTERVALS[scale].map((interval) => CHROMATIC_NOTES[(rootIdx + interval) % 12]!);
}

/**
 * Returns the scale degree (1-indexed) of a pitch class in a scale,
 * or null if the note is not in the scale.
 */
export function getScaleDegree(
  note: ChromaticNote,
  root: ChromaticNote,
  scale: ScaleName,
): number | null {
  const scaleNotes = getScaleNotes(root, scale);
  const idx = scaleNotes.indexOf(note);
  return idx === -1 ? null : idx + 1;
}

/** Is a pitch class in a given scale? */
export function isInScale(note: ChromaticNote, root: ChromaticNote, scale: ScaleName): boolean {
  return getScaleDegree(note, root, scale) !== null;
}

export interface ParsedKey {
  root: ChromaticNote;
  scale: ScaleName;
  display: string; /* original string for display */
}

/**
 * Parse a key string like "D major", "A minor", "F# minor", "Bb major"
 * Returns null if unparseable.
 */
export function parseKey(keyString: string): ParsedKey | null {
  const match = keyString
    .trim()
    .match(
      /^([A-Ga-g][b#♭♯]?)\s+(major|minor|natural minor|harmonic minor|melodic minor|dorian|phrygian|lydian|mixolydian|locrian)$/i,
    );
  if (!match) return null;
  const rawRoot = match[1]!;
  const rawScale = match[2]!.toLowerCase();
  const root = normaliseNote(rawRoot);
  const scale: ScaleName = rawScale === "minor" ? "natural minor" : (rawScale as ScaleName);
  return { root, scale, display: keyString };
}

export const INTERVAL_NAMES: Record<number, string> = {
  0: "Unison",
  1: "m2",
  2: "M2",
  3: "m3",
  4: "M3",
  5: "P4",
  6: "A4/d5",
  7: "P5",
  8: "m6",
  9: "M6",
  10: "m7",
  11: "M7",
  12: "Octave",
};

export function intervalName(semitones: number): string {
  const normalised = ((semitones % 12) + 12) % 12;
  return INTERVAL_NAMES[normalised] ?? `${semitones}st`;
}

export type ChordQuality =
  | "major"
  | "minor"
  | "diminished"
  | "augmented"
  | "dominant7"
  | "major7"
  | "minor7"
  | "diminished7"
  | "halfDiminished7"
  | "sus2"
  | "sus4";

/** Semitone intervals from root for each chord quality */
export const CHORD_INTERVALS: Record<ChordQuality, readonly number[]> = {
  major: [0, 4, 7],
  minor: [0, 3, 7],
  diminished: [0, 3, 6],
  augmented: [0, 4, 8],
  dominant7: [0, 4, 7, 10],
  major7: [0, 4, 7, 11],
  minor7: [0, 3, 7, 10],
  diminished7: [0, 3, 6, 9],
  halfDiminished7: [0, 3, 6, 10],
  sus2: [0, 2, 7],
  sus4: [0, 5, 7],
};

export interface Chord {
  root: ChromaticNote;
  quality: ChordQuality;
  notes: ChromaticNote[];
}

export function buildChord(root: ChromaticNote, quality: ChordQuality): Chord {
  const rootIdx = pitchClass(root);
  const notes = CHORD_INTERVALS[quality].map(
    (interval) => CHROMATIC_NOTES[(rootIdx + interval) % 12]!,
  );
  return { root, quality, notes };
}

export function isChordTone(note: ChromaticNote, chord: Chord): boolean {
  return chord.notes.includes(note);
}

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"] as const;

export type HarmonicFunction =
  "Tonic" | "Supertonic" | "Mediant" | "Subdominant" | "Dominant" | "Submediant" | "Leading Tone";

const DEGREE_FUNCTION: HarmonicFunction[] = [
  "Tonic",
  "Supertonic",
  "Mediant",
  "Subdominant",
  "Dominant",
  "Submediant",
  "Leading Tone",
];

export interface ChordAnalysis {
  romanNumeral: string;
  degree: number; /* 1-indexed */
  function: HarmonicFunction;
  quality: ChordQuality;
}

/** Analyse a chord's function within a key */
export function analyseChord(chord: Chord, key: ParsedKey): ChordAnalysis | null {
  const degree = getScaleDegree(chord.root, key.root, key.scale);
  if (degree === null) return null;

  const roman = ROMAN[degree - 1]!;
  const isMinor =
    chord.quality === "minor" ||
    chord.quality === "minor7" ||
    chord.quality === "diminished" ||
    chord.quality === "diminished7" ||
    chord.quality === "halfDiminished7";

  return {
    romanNumeral: isMinor ? roman.toLowerCase() : roman,
    degree,
    function: DEGREE_FUNCTION[degree - 1]!,
    quality: chord.quality,
  };
}

/** Beats per minute → milliseconds per beat */
export function bpmToMs(bpm: number): number {
  return 60_000 / bpm;
}

/** Milliseconds per beat → BPM */
export function msToBpm(ms: number): number {
  return 60_000 / ms;
}

/** Convert ticks to beats given PPQN (pulses per quarter note) */
export function ticksToBeats(ticks: number, ppqn: number): number {
  return ticks / ppqn;
}

/** Convert beats to ticks */
export function beatsToTicks(beats: number, ppqn: number): number {
  return beats * ppqn;
}

/** Get measure and beat from a tick count */
export function ticksToPosition(
  ticks: number,
  ppqn: number,
  beatsPerMeasure: number,
): { measure: number; beat: number; subdivision: number } {
  const totalBeats = ticks / ppqn;
  const measure = Math.floor(totalBeats / beatsPerMeasure) + 1;
  const beat = Math.floor(totalBeats % beatsPerMeasure) + 1;
  const subdivision = totalBeats % 1;
  return { measure, beat, subdivision };
}

/** Snap a tick value to the nearest grid division */
export function snapToGrid(
  ticks: number,
  ppqn: number,
  division: number /* e.g. 4 = quarter note, 8 = eighth note */,
): number {
  const ticksPerDivision = ppqn / (division / 4);
  return Math.round(ticks / ticksPerDivision) * ticksPerDivision;
}

export type MelodicContour = "ascending" | "descending" | "arch" | "valley" | "wave" | "static";

/** Classify a sequence of MIDI pitches into a melodic contour shape */
export function calculateMelodicContour(pitches: number[]): MelodicContour {
  if (pitches.length < 2) return "static";

  const first = pitches[0]!;
  const last = pitches[pitches.length - 1]!;
  const peak = Math.max(...pitches);
  const valley = Math.min(...pitches);
  const range = peak - valley;

  if (range < 2) return "static";

  const peakIdx = pitches.indexOf(peak);
  const valleyIdx = pitches.indexOf(valley);
  const mid = pitches.length / 2;

  if (last > first + 1) return "ascending";
  if (last < first - 1) return "descending";
  if (peakIdx < mid && peakIdx > 0) return "arch";
  if (valleyIdx < mid && valleyIdx > 0) return "valley";

  return "wave";
}

/** Render a scale degree as a superscripted string, e.g. "1", "b3", "#4" */
export function scaleDegreeDisplay(degree: number, alteration?: "flat" | "sharp"): string {
  const alt = alteration === "flat" ? "♭" : alteration === "sharp" ? "♯" : "";
  return `${alt}${degree}`;
}

/** Short chord quality suffix, e.g. "m", "dim", "aug", "maj7" */
export const CHORD_QUALITY_DISPLAY: Record<ChordQuality, string> = {
  major: "",
  minor: "m",
  diminished: "°",
  augmented: "+",
  dominant7: "7",
  major7: "maj7",
  minor7: "m7",
  diminished7: "°7",
  halfDiminished7: "ø7",
  sus2: "sus2",
  sus4: "sus4",
};

/** Format a chord as a readable string, e.g. "Am7", "C", "Bdim" */
export function formatChord(chord: Chord): string {
  return `${chord.root}${CHORD_QUALITY_DISPLAY[chord.quality]}`;
}
