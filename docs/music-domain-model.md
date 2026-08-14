# Music Domain Model

> Canonical data model for the Verse frontend.
> All views, stores, and analysis pipelines derive from this model.
> No view may hold its own copy of song data.

---

## Foundational principle

There is exactly **one** authoritative representation of a song in memory at any time:
the `MusicalDocument`. Every view (Lyrics, Lead Sheet, Piano Roll, Chord Chart, Analysis, Song Map)
is a **projection** of this document, not a separate data store.

---

## Entity reference

```
Song
├── id
├── title
├── concept: SongConcept
├── keySignature: KeySignature
├── timeSignature: TimeSignature
├── tempo: Tempo
├── ppqn: number                    // pulses per quarter note
├── sections: Section[]
├── measures: Measure[]
├── tracks: Track[]
│   └── (melody track, harmony track, etc.)
├── notes: Note[]                   // flat, indexed by measure+beat
├── chords: Chord[]                 // flat, indexed by measure+beat
├── lyrics: LyricLine[]
├── alignments: LyricNoteAlignment[]
├── analysis: SongAnalysis
└── variations: Variation[]
```

---

## Entity definitions

### SongConcept
```typescript
interface SongConcept {
  theme?: string;          // "loss and memory"
  mood?: string;           // "melancholic"
  pointOfView?: string;    // "first person"
  narrator?: string;
  conflict?: string;
  desiredFeeling?: string;
  imagery?: string[];
  keyPhrases?: string[];
  wordsToAvoid?: string[];
  references?: string[];   // song references
}
```

### KeySignature
```typescript
interface KeySignature {
  root: ChromaticNote;     // "A", "C#", "Bb" etc
  scale: ScaleName;        // "major" | "natural minor" | "dorian" | ...
}
```

### TimeSignature
```typescript
interface TimeSignature {
  numerator: number;       // 4
  denominator: number;     // 4
}
```

### Tempo
```typescript
interface Tempo {
  bpm: number;             // 92
  swing?: number;          // 0–1, 0 = straight
}
```

### Section
```typescript
interface Section {
  id: string;
  type: "intro" | "verse" | "pre-chorus" | "chorus" | "bridge" | "outro" | "custom";
  label: string;           // "Verse 1"
  startMeasure: number;    // 1-indexed
  endMeasure: number;      // exclusive
  color?: string;          // user-assigned for Song Map display
}
```

### Measure
```typescript
interface Measure {
  number: number;          // 1-indexed
  startTick: number;
  timeSignature: TimeSignature;
  sectionId?: string;
  keySignature?: KeySignature; // mid-song key changes
}
```

### Note
```typescript
interface Note {
  id: string;
  midi: number;            // 0–127, 60 = C4
  startTick: number;
  durationTicks: number;
  measure: number;
  beat: number;            // 1-indexed within measure
  velocity: number;        // 0–127
  trackId?: string;
  // Derived (computed, not stored)
  // pitchClass: ChromaticNote  — via midiToNote()
  // scaleDegree: number | null — via getScaleDegree()
}
```

### Rest
```typescript
interface Rest {
  id: string;
  startTick: number;
  durationTicks: number;
  measure: number;
  beat: number;
}
```

### Chord (in song context — distinct from theory Chord)
```typescript
interface SongChord {
  id: string;
  root: ChromaticNote;
  quality: ChordQuality;
  bass?: ChromaticNote;    // for slash chords, e.g. C/E
  measure: number;
  beat: number;
  duration: number;        // beats
  // Derived
  // romanNumeral: string  — via analyseChord()
  // function: HarmonicFunction
}
```

### LyricLine
```typescript
interface LyricLine {
  id: string;
  sectionId: string;
  lineIndex: number;       // 0-indexed within section
  words: LyricWord[];
  rawText: string;
}
```

### LyricWord
```typescript
interface LyricWord {
  id: string;
  text: string;
  syllables: LyricSyllable[];
}
```

### LyricSyllable
```typescript
interface LyricSyllable {
  id: string;
  text: string;            // "wait" in "I wait·ed"
  stress?: "primary" | "secondary" | "unstressed";
  // Alignment is in LyricNoteAlignment, not here
}
```

### LyricNoteAlignment
```typescript
// This is the critical relationship object.
// One syllable can be bound to one or many notes (melisma).
// One note can be bound to no syllable (instrumental gap).
interface LyricNoteAlignment {
  id: string;
  syllableId: string;
  noteIds: string[];       // [single] or [note1, note2, ...] for melisma
  type: "single" | "melisma" | "skip";
}
```

### Track
```typescript
interface Track {
  id: string;
  type: "melody" | "harmony" | "bass" | "rhythm" | "custom";
  label: string;
  instrument?: string;     // "piano", "guitar", "voice" etc
  clef?: "treble" | "bass" | "alto";
}
```

### SongAnalysis
```typescript
interface SongAnalysis {
  status: "idle" | "queued" | "processing" | "completed" | "failed";
  updatedAt?: string;

  // Populated when status = "completed"
  prosody?: ProsodyResult[];      // per-syllable
  melodyDoctor?: MelodyInsight[];
  sectionComparison?: SectionComparisonResult[];
  repetition?: RepetitionResult;
  songHealth?: SongHealthItem[];
  hookCandidates?: HookCandidate[];
}
```

### Variation
```typescript
interface Variation {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  // Snapshots of the parts being varied
  lyrics?: LyricLine[];
  notes?: Note[];
  chords?: SongChord[];
  sections?: Section[];
}
```

---

## Derived values (compute, never store)

These must always be computed from the canonical model — never stored separately:

| Derived | Source | Function |
|---------|--------|----------|
| Scale notes | KeySignature | `getScaleNotes(root, scale)` |
| Scale degree of a note | Note + KeySignature | `getScaleDegree(note, root, scale)` |
| Roman numeral of a chord | SongChord + KeySignature | `analyseChord(chord, key)` |
| Harmonic function | SongChord + KeySignature | `analyseChord(chord, key).function` |
| Note name from MIDI | Note.midi | `midiToNote(midi)` |
| Playback position | currentTick + ppqn | `ticksToPosition(tick, ppqn, bpm)` |
| Beat of a note | Note.startTick + ppqn | `ticksToPosition(...)` |

---

## Invariants (must never be violated)

1. **One MusicalDocument per active song** — no view holds a copy
2. **Alignments are the source of truth for lyric↔note relationships** — LyricLine.words alone is display-only
3. **Ticks are the canonical time unit** — seconds and measures are derived
4. **Analysis is always async and non-destructive** — analysis results annotate, never mutate the document
5. **Variations snapshot; they do not fork** — the original document always exists independently
