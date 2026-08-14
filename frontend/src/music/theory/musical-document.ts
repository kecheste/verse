/**
 * Verse — Musical Document Type
 *
 * Canonical frontend representation of a song's musical content.
 * This is the single authoritative model. All views derive from it.
 * No view may hold its own copy of song data.
 */

import type { ChromaticNote, ChordQuality, ScaleName } from "@/music/theory";

// ─────────────────────────────────────────────────────────
// SONG CONCEPT — pre-writing creative constraints
// ─────────────────────────────────────────────────────────

export interface SongConcept {
  theme?: string; /* "loss and memory" */
  mood?: string; /* "melancholic" */
  pointOfView?: string; /* "first person" */
  narrator?: string; /* "a person standing in the rain" */
  conflict?: string; /* "wanting someone to return" */
  desiredFeeling?: string; /* "bittersweet resignation" */
  imagery?: string[]; /* ["rain", "empty rooms", "fading photographs"] */
  keyPhrases?: string[]; /* ["I waited", "come back"] */
  wordsToAvoid?: string[]; /* ["heart", "forever"] */
  references?: string[]; /* ["The Night Will Always Win", "Skinny Love"] */
}

export interface Tempo {
  bpm: number;
  swing?: number; /* 0–1 swing factor */
  description?: string; /* e.g. "Allegro moderato" */
}

export interface TimeSignature {
  numerator: number; /* beats per measure */
  denominator: number; /* note value of one beat (4 = quarter note) */
}

export interface KeySignature {
  root: ChromaticNote;
  scale: ScaleName;
}

export type SectionType =
  | "intro"
  | "verse"
  | "pre-chorus"
  | "chorus"
  | "bridge"
  | "outro"
  | "solo"
  | "breakdown"
  | "hook"
  | "custom";

export interface Section {
  id: string;
  type: SectionType;
  label: string; /* custom display name, e.g. "Verse 1" */
  startMeasure: number;
  endMeasure: number;
  color?: string; /* optional subtle tint */
}

export type NoteDuration = "whole" | "half" | "quarter" | "eighth" | "sixteenth" | "thirty-second";

export interface MusicalNote {
  id: string;
  midi: number; /* MIDI pitch 0–127 */
  startTick: number;
  durationTicks: number;
  velocity: number; /* 0–127 */
  measure: number;
  beat: number;
  tied?: boolean;
}

export interface Measure {
  number: number;
  startTick: number;
  timeSignature: TimeSignature;
  sectionId?: string;
}

export interface Chord {
  id: string;
  root: ChromaticNote;
  quality: ChordQuality;
  measure: number;
  beat: number;
  duration: number; /* in beats */
  bass?: ChromaticNote; /* optional slash bass note */
}

export type SyllableStress = "primary" | "secondary" | "unstressed";

export interface Syllable {
  id: string;
  text: string;
  /** Stress determined by syllabification rules (not stored; computed) */
  stress?: SyllableStress;
}

export interface LyricWord {
  id: string;
  text: string;
  syllables: Syllable[];
}

export interface LyricLine {
  id: string;
  sectionId: string;
  lineIndex: number;
  words: LyricWord[];
  rawText: string; /* original un-tokenised text */
}

export type AlignmentType = "single" | "melisma" | "skip";

export interface LyricNoteAlignment {
  id: string;
  syllableId: string;
  /** One syllable can span multiple notes (melisma) */
  noteIds: string[];
  type: AlignmentType;
}

export type AnalysisStatus = "idle" | "queued" | "processing" | "completed" | "failed";

export interface AnalysisInsight {
  id: string;
  type: "prosody" | "rhyme" | "melody" | "harmony" | "structure" | "hook";
  severity: "info" | "warning" | "suggestion";
  title: string;
  description: string;
  /* contextual anchor */
  syllableId?: string;
  noteId?: string;
  chordId?: string;
  sectionId?: string;
  measure?: number;
}

export interface SongAnalysis {
  status: AnalysisStatus;
  insights: AnalysisInsight[];
  melodicContour?: "ascending" | "descending" | "arch" | "valley" | "wave" | "static";
  hookCandidates?: string[]; /* sectionIds */
  updatedAt?: string;
}

export interface MusicalDocument {
  songId: string;
  tempo: Tempo;
  timeSignature: TimeSignature;
  keySignature: KeySignature;
  ppqn: number; /* pulses per quarter note, default 480 */

  /** Pre-writing creative constraints — drives AI context, not generation */
  concept?: SongConcept;

  sections: Section[];
  measures: Measure[];
  notes: MusicalNote[];
  chords: Chord[];
  lyrics: LyricLine[];

  /**
   * The critical relationship layer.
   * Syllable ↔ Note bindings. Every lyric analysis derives from these.
   * Empty until the user explicitly aligns or the backend infers alignment.
   */
  alignments: LyricNoteAlignment[];

  analysis: SongAnalysis;
}

/** Factory — creates an empty MusicalDocument from basic song metadata */
export function createEmptyMusicalDocument(
  songId: string,
  bpm: number,
  musicalKey: string,
): MusicalDocument {
  return {
    songId,
    tempo: { bpm },
    timeSignature: { numerator: 4, denominator: 4 },
    keySignature: { root: "C", scale: "major" },
    ppqn: 480,
    sections: [],
    measures: [],
    notes: [],
    chords: [],
    lyrics: [],
    alignments: [],
    analysis: { status: "idle", insights: [] },
  };
}

/** Parse a raw lyrics string into structured LyricLines for a section */
export function parseLyricsToLines(rawLyrics: string, sectionId: string): LyricLine[] {
  return rawLyrics.split("\n").map((line, lineIndex) => {
    const words: LyricWord[] = line
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((word, wi) => ({
        id: `${sectionId}-L${lineIndex}-W${wi}`,
        text: word,
        syllables: [{ id: `${sectionId}-L${lineIndex}-W${wi}-S0`, text: word }],
      }));
    return {
      id: `${sectionId}-L${lineIndex}`,
      sectionId,
      lineIndex,
      words,
      rawText: line,
    };
  });
}
