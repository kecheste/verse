/**
 * Verse — Alignment Hook
 *
 * Derives the full musical context of any selected syllable or note
 * from the canonical MusicalDocument. This is the core relationship query:
 *
 *   syllableId → note → beat → chord → measure → section → harmonic function
 *
 * No state is duplicated. Everything is computed from musicalDocument.
 */

import { useMemo } from "react";
import { useCanvasStore } from "@/features/canvas/canvas-store";
import { midiToNote, parseKey, buildChord, analyseChord, getScaleDegree } from "@/music/theory";
import type { ChordAnalysis, ParsedKey } from "@/music/theory";
import type {
  MusicalNote,
  Chord,
  Section,
  Measure,
  LyricNoteAlignment,
  Syllable,
  LyricWord,
  LyricLine,
} from "@/music/theory/musical-document";
import { beatStrength, computeWordStress } from "@/features/lyrics/lib/prosody";
import type { BeatStrength } from "@/features/lyrics/lib/prosody";

// ─────────────────────────────────────────────────────────
// RETURN TYPE
// ─────────────────────────────────────────────────────────

export interface AlignedSyllableContext {
  /** The syllable itself */
  syllable: Syllable;
  word: LyricWord;
  line: LyricLine;

  /** Alignment (if exists) */
  alignment: LyricNoteAlignment | null;

  /** Primary note the syllable is aligned to (first noteId for melisma) */
  note: MusicalNote | null;

  /** Pitch name if note exists */
  noteName: string | null; /* e.g. "G4" */
  midiValue: number | null;

  /** Beat and measure */
  beat: number | null;
  measure: number | null;
  measureObj: Measure | null;
  beatStr: BeatStrength | null;

  /** Chord at this beat/measure */
  chord: Chord | null;

  /** Theory context */
  parsedKey: ParsedKey | null;
  chordAnalysis: ChordAnalysis | null;
  scaleDegree: number | null;

  /** Prosody stress from the word's stress pattern */
  stress: "primary" | "secondary" | "unstressed" | null;
  section: Section | null;
}

export interface AlignedNoteContext {
  note: MusicalNote;
  noteName: string;
  beat: number;
  measure: number;
  measureObj: Measure | null;
  beatStr: BeatStrength;
  chord: Chord | null;
  parsedKey: ParsedKey | null;
  chordAnalysis: ChordAnalysis | null;
  scaleDegree: number | null;
  isChordTone: boolean;
  alignedSyllable: Syllable | null;
  alignedWord: LyricWord | null;
  section: Section | null;
}

// ─────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────

function findChordAt(chords: Chord[], measure: number, beat: number): Chord | null {
  // Find the chord that covers this measure+beat
  // A chord with duration N covers beats [beat, beat+N) within its measure
  return (
    chords.find((c) => {
      if (c.measure !== measure) return false;
      return beat >= c.beat && beat < c.beat + c.duration;
    }) ??
    // Fallback: any chord in this measure
    chords.find((c) => c.measure === measure) ??
    null
  );
}

function findSectionForMeasure(sections: Section[], measure: number): Section | null {
  return sections.find((s) => measure >= s.startMeasure && measure < s.endMeasure) ?? null;
}

// ─────────────────────────────────────────────────────────
// MAIN HOOKS
// ─────────────────────────────────────────────────────────

/** Full musical context for the currently selected syllable */
export function useSelectedSyllableContext(): AlignedSyllableContext | null {
  const { musicalDocument, selectedSyllableId } = useCanvasStore();

  return useMemo(() => {
    if (!selectedSyllableId) return null;

    const { lyrics, notes, chords, measures, sections, alignments, keySignature, timeSignature } =
      musicalDocument;

    // Find the syllable across all lines/words
    let syllable: Syllable | null = null;
    let word: LyricWord | null = null;
    let line: LyricLine | null = null;

    outer: for (const l of lyrics) {
      for (const w of l.words) {
        for (const s of w.syllables) {
          if (s.id === selectedSyllableId) {
            syllable = s;
            word = w;
            line = l;
            break outer;
          }
        }
      }
    }

    if (!syllable || !word || !line) return null;

    // Find alignment
    const alignment = alignments.find((a) => a.syllableId === selectedSyllableId) ?? null;

    // Primary note
    const noteId = alignment?.noteIds?.[0] ?? null;
    const note = noteId ? (notes.find((n) => n.id === noteId) ?? null) : null;

    const beat = note?.beat ?? null;
    const measure = note?.measure ?? null;
    const measureObj = measure ? (measures.find((m) => m.number === measure) ?? null) : null;
    const beatStr = beat !== null ? beatStrength(beat, timeSignature.numerator) : null;

    // Pitch name
    let noteName: string | null = null;
    const midiValue = note?.midi ?? null;
    if (midiValue !== null) {
      const { note: pitch, octave } = midiToNote(midiValue);
      noteName = `${pitch}${octave}`;
    }

    // Chord at this position
    const chord = beat !== null && measure !== null ? findChordAt(chords, measure, beat) : null;

    // Theory
    const parsedKey = parseKey(`${keySignature.root} ${keySignature.scale}`);

    let chordAnalysis: ChordAnalysis | null = null;
    let scaleDegree: number | null = null;
    if (parsedKey && chord) {
      chordAnalysis = analyseChord(buildChord(chord.root, chord.quality), parsedKey);
    }
    if (parsedKey && note) {
      const { note: pitchClass } = midiToNote(note.midi);
      scaleDegree = getScaleDegree(pitchClass, parsedKey.root, parsedKey.scale);
    }

    // Section
    const section = measure !== null ? findSectionForMeasure(sections, measure) : null;

    // Stress from word stress pattern
    const wordStress = computeWordStress(word.text);
    const syllableIdx = word.syllables.findIndex((s) => s.id === selectedSyllableId);
    const stress = wordStress.syllables[syllableIdx]?.stress ?? null;

    return {
      syllable,
      word,
      line,
      alignment,
      note,
      noteName,
      midiValue,
      beat,
      measure,
      measureObj,
      beatStr,
      chord,
      parsedKey,
      chordAnalysis,
      scaleDegree,
      stress,
      section,
    };
  }, [selectedSyllableId, musicalDocument]);
}

/** Full musical context for the currently selected note(s) — uses first selected */
export function useSelectedNoteContext(): AlignedNoteContext | null {
  const { musicalDocument, selectedNoteIds } = useCanvasStore();

  return useMemo(() => {
    const noteId = selectedNoteIds[0];
    if (!noteId) return null;

    const { notes, chords, measures, sections, alignments, keySignature, timeSignature, lyrics } =
      musicalDocument;

    const note = notes.find((n) => n.id === noteId);
    if (!note) return null;

    const { note: pitch, octave } = midiToNote(note.midi);
    const noteName = `${pitch}${octave}`;
    const { beat, measure } = note;
    const measureObj = measures.find((m) => m.number === measure) ?? null;
    const beatStr = beatStrength(beat, timeSignature.numerator);

    const chord = findChordAt(chords, measure, beat);
    const section = findSectionForMeasure(sections, measure);

    const parsedKey = parseKey(`${keySignature.root} ${keySignature.scale}`);
    let chordAnalysis: ChordAnalysis | null = null;
    if (parsedKey && chord) {
      chordAnalysis = analyseChord(buildChord(chord.root, chord.quality), parsedKey);
    }
    const scaleDegree = parsedKey ? getScaleDegree(pitch, parsedKey.root, parsedKey.scale) : null;

    // Is chord tone?
    let isChordTone = false;
    if (chord) {
      const builtChord = buildChord(chord.root, chord.quality);
      isChordTone = builtChord.notes.includes(pitch);
    }

    // Aligned syllable
    const alignment = alignments.find((a) => a.noteIds.includes(noteId)) ?? null;
    let alignedSyllable: Syllable | null = null;
    let alignedWord: LyricWord | null = null;
    if (alignment) {
      outer: for (const line of lyrics) {
        for (const w of line.words) {
          for (const s of w.syllables) {
            if (s.id === alignment.syllableId) {
              alignedSyllable = s;
              alignedWord = w;
              break outer;
            }
          }
        }
      }
    }

    return {
      note,
      noteName,
      beat,
      measure,
      measureObj,
      beatStr,
      chord,
      parsedKey,
      chordAnalysis,
      scaleDegree,
      isChordTone,
      alignedSyllable,
      alignedWord,
      section,
    };
  }, [selectedNoteIds, musicalDocument]);
}
