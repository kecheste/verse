import type { MusicalNote, KeySignature, Chord } from "@/music/theory/musical-document";
import { midiToNote, isInScale, parseKey, isChordTone, buildChord } from "@/music/theory";

export interface MelodyInsight {
  id: string;
  noteId: string;
  type: "warning" | "suggestion" | "success";
  title: string;
  description: string;
  suggestedAction?: string;
}

export function runMelodyDoctor(
  notes: MusicalNote[],
  keySignature: KeySignature,
  chords: Chord[],
): MelodyInsight[] {
  const insights: MelodyInsight[] = [];
  const parsedKey = parseKey(`${keySignature.root} ${keySignature.scale}`);
  if (!parsedKey) return insights;

  // Sort notes chronologically
  const sortedNotes = [...notes].sort((a, b) => a.startTick - b.startTick);

  let consecutiveRhythmPatternCount = 0;
  let lastDuration = 0;

  for (let i = 0; i < sortedNotes.length; i++) {
    const note = sortedNotes[i];
    const prevNote = i > 0 ? sortedNotes[i - 1] : null;
    const { note: pitchClass } = midiToNote(note.midi);

    // 1. Check for large leaps (> 7 semitones)
    if (prevNote) {
      const semitoneDifference = Math.abs(note.midi - prevNote.midi);
      if (semitoneDifference > 7) {
        insights.push({
          id: `leap-${note.id}`,
          noteId: note.id,
          type: "warning",
          title: "Large Leap",
          description: `This note leaps ${semitoneDifference} semitones from the previous note.`,
          suggestedAction: "Consider resolving this note by stepping in the opposite direction.",
        });
      }
    }

    // 2. Check for non-chord tones on strong beats (Beat 1 or 3)
    if (note.beat === 1 || note.beat === 3) {
      // Find active chord
      const activeChord = chords.find((c) => c.measure === note.measure && c.beat <= note.beat); // Basic match

      if (activeChord) {
        const chordObj = buildChord(activeChord.root, activeChord.quality);
        if (!isChordTone(pitchClass, chordObj)) {
          insights.push({
            id: `nct-${note.id}`,
            noteId: note.id,
            type: "warning",
            title: "Non-Chord Tone on Strong Beat",
            description: `The note ${pitchClass} falls on beat ${note.beat} but is not in the active chord (${activeChord.root}${activeChord.quality}).`,
            suggestedAction: "Consider moving it to a weak beat or changing it to a chord tone.",
          });
        }
      }
    }

    // 3. Rhythm repetition check
    if (note.durationTicks === lastDuration) {
      consecutiveRhythmPatternCount++;
      if (consecutiveRhythmPatternCount === 6) {
        insights.push({
          id: `rhythm-${note.id}`,
          noteId: note.id,
          type: "suggestion",
          title: "Repeated Rhythm",
          description: "You have used the same rhythmic duration 6 times in a row.",
          suggestedAction: "Introduce rhythmic variation to keep the melody engaging.",
        });
      }
    } else {
      consecutiveRhythmPatternCount = 1;
    }
    lastDuration = note.durationTicks;

    // 4. Out of key check
    if (!isInScale(pitchClass, parsedKey.root, parsedKey.scale)) {
      insights.push({
        id: `ooc-${note.id}`,
        noteId: note.id,
        type: "suggestion",
        title: "Out of Key",
        description: `The note ${pitchClass} is out of the key of ${keySignature.root} ${keySignature.scale}.`,
        suggestedAction:
          "If this isn't intentional (e.g. blues note or accidental), consider moving it into the scale.",
      });
    }
  }

  return insights;
}
