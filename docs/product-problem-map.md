# Product Problem Map

> Maps each songwriter problem to the Verse feature that solves it,
> its implementation tier, and which domain models it touches.

---

## Core thesis

Verse is not a notation tool, a DAW, or a lyric pad.
It is a **musical problem-solving environment** whose distinguishing capability
is exposing the **relationships** between lyrics, melody, harmony, rhythm and structure —
and making those relationships editable, inspectable, and analytically useful.

---

## Problem → Feature Map

| # | Problem | Feature | Tier | Domain Models Touched |
|---|---------|---------|------|-----------------------|
| 1 | I have an idea but don't know where to start | **Idea Vault** — typed capture (lyric, melody, chord, voice memo, riff, concept, title, reference) | 2 | Idea, Song, Section |
| 2 | My lyrics don't sing well | **Prosody Analyser** — syllable stress vs beat position vs melodic accent | 2 | Syllable, Note, Beat, LyricNoteAlignment |
| 3 | My lyrics don't fit my melody | **Lyric–Note Alignment Editor** — syllable-level binding, melisma, skip | 1 | Syllable, Note, LyricNoteAlignment |
| 4 | I don't know why this melody sounds wrong | **Melody Doctor** — diagnostic list (leaps, rhythm, chord-tone, contour) | 2 | Note, Chord, Analysis, Insight |
| 5 | My chorus doesn't feel bigger | **Section Comparison** — range, register, density, harmony, lyric repetition, contour | 2 | Section, Note, Chord, Analysis |
| 6 | My song feels repetitive | **Repetition Analyser** — per-dimension bars; explain rather than judge | 2 | Note, Chord, LyricLine, Analysis |
| 7 | My song has no memorable hook | **Hook Finder** — scores candidate phrases on repetition + distinctiveness | 3 | Note, LyricLine, Section, Analysis |
| 8 | I don't know what chord should come next | **Next Chord Suggester** — with functional explanation, not AI magic | 2 | Chord, KeySignature, HarmonicFunction, Analysis |
| 9 | I want something unexpected | **Harmonic Explorer** — Safe / Interesting / Unexpected / Experimental with explanation | 2 | Chord, KeySignature, Analysis |
| 10 | I don't understand music theory | **Contextual Theory Panel** — click any chord/note/syllable → theory popup | 1 | Chord, Note, KeySignature, ScaleDegree, HarmonicFunction |
| 11 | I can hear the melody but can't write it | **Hum-to-Melody** — pitch + rhythm detection pipeline | 3 | Note, Track, Audio |
| 12 | I can play it but can't notate it | **MIDI Input** — record → quantize → notation | 3 | Note, Track, Measure |
| 13 | I want to hear what I wrote | **Playback Engine** — chord, melody, section, syllable-granular playback | 1 | Note, Chord, Track, Playback |
| 14 | I need to practice this song | **Rehearsal Mode** — loop, slow, metronome, count-in, transpose, show/hide layers | 2 | Song, Section, PlaybackState |
| 15 | I need to change key | **Global Transposition** — updates notes + chords + notation + MIDI atomically | 1 | Note, Chord, KeySignature, LyricNoteAlignment |
| 16 | I need to see the whole song | **Song Map** — section blocks with energy/range/density/tension overlays | 2 | Song, Section, Analysis |
| 17 | I don't know what to change | **Song Health Review** — actionable checklist, each item links to location | 2 | Song, Section, Analysis, Insight |
| 18 | I want to experiment without ruining my song | **Musical Branching** — per-song variations with preview/compare/apply/discard | 1 | Variation, Song, Section |
| 19 | I have too many ideas | **Idea Vault** — typed vault with drag-drop into song/section | 2 | Idea, Song, Section |
| 20 | I don't know what my song is about | **Song Concept** — theme/emotion/POV/conflict/imagery before writing | 1 | SongConcept, Song |
| 21 | I need help with a specific line | **Line Assistant** — imagery / rhyme / syllable / tone tools; always shows alternatives | 2 | LyricLine, Syllable, Analysis |
| 22 | The rhyme works but sounds cheap | **Rhyme Assistant** — perfect / slant / internal / multisyllabic with semantic quality | 2 | LyricLine, Syllable |
| 23 | The line has too many/few syllables | **Syllable Fit** — target vs actual, with Shorten/Preserve-meaning/rhyme/stress | 2 | LyricLine, Syllable, LyricNoteAlignment |
| 24 | The lyric doesn't match musical stress | **Stress–Beat Alignment** — show mismatch, offer move note / syllable / word | 2 | Syllable, Note, Beat, LyricNoteAlignment |
| 25 | I want to learn while writing | **Contextual Explanations** — every musical object exposes What/Why/What-if | 1 | All |

---

## Priority Tiers

### Tier 1 — Foundation (must work for the core experience)
- Lyric–Note Alignment Editor
- Contextual Theory Panel (click any object → inspect)
- Playback Engine (chord + melody + section granularity)
- Global Transposition
- Musical Branching (Variations)
- Song Concept
- Contextual Explanations

### Tier 2 — Intelligence Layer (what differentiates Verse)
- Prosody Analyser
- Melody Doctor
- Section Comparison
- Repetition Analyser
- Next Chord Suggester
- Harmonic Explorer
- Rehearsal Mode
- Song Map
- Song Health Review
- Idea Vault
- Line Assistant
- Rhyme Assistant
- Syllable Fit
- Stress–Beat Alignment

### Tier 3 — Advanced Capture (requires backend infra)
- Hum-to-Melody (pitch detection)
- MIDI Input
- Hook Finder

---

## What Verse must NOT do

- Present hardcoded analysis results as live intelligence
- Auto-modify the user's work without explicit confirmation
- Treat lyrics as plain text once musical alignment exists
- Score anything with a meaningless number (e.g. "Melody: 73/100")
- Duplicate song state across views — one MusicalDocument drives everything
