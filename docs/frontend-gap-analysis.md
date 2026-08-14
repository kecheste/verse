# Frontend Gap Analysis

> Audits the current frontend implementation against the plan requirements.
> Identifies what exists, what is stubbed, and what is completely missing.

---

## Current state summary

The frontend is a **React/Vite/TanStack Router/TanStack Query/Tailwind v4/Zustand** application.

### What has been built

| Area | Status | Notes |
|------|--------|-------|
| App shell + routing | ✅ Complete | TanStack Router, file-based routes |
| Auth (login/register/forgot/reset) | ✅ Complete | Mock API backed |
| Workspace CRUD | ✅ Complete | List, detail, create |
| Song CRUD | ✅ Complete | List, detail, update, versions |
| Comments | ✅ Complete | Per-song, resolve/reopen |
| Split sheets | ✅ Complete | Entries + progress bars |
| Tasks | ✅ Complete | Checkbox toggle |
| Design system | ✅ Complete | Musical semantic tokens, IBM Plex fonts |
| Music theory engine | ✅ Complete | `src/music/theory/index.ts` — pure, zero-dep |
| MusicalDocument model | ✅ Complete | `src/music/theory/musical-document.ts` |
| Notation renderer abstraction | ✅ Stubbed | `src/music/notation/renderer.ts` — no real library yet |
| Music UI primitives | ✅ Complete | `src/components/music/primitives.tsx` |
| Canvas store | ✅ Complete | `src/features/canvas/canvas-store.ts` |
| Playback store | ✅ Complete | `src/features/playback/playback-store.ts` |
| Song Canvas route | ✅ Wired | Replaces old tabbed Song Detail |
| Section Navigator | ✅ Complete | Horizontal section strip with playhead sync |
| Lyrics Editor | ✅ Partial | Edit + render mode; no syllable-level editing yet |
| Playback Bar | ✅ Complete | Transport, timeline seek, tempo/key display |
| Inspector Panel | ✅ Complete | Details/Insights/Branching/Tasks/Splits |
| Command Palette | ✅ Complete | Song-aware contextual commands |
| Keyboard shortcuts | ✅ Complete | Global hook + song canvas shortcuts |

---

## Critical Gaps (Tier 1 — must fix before Tier 2 intelligence)

### GAP-01: No real lyric–note alignment editor
**Current**: Lyrics are displayed as `rawText` words. Syllable objects exist in the model but are never connected to individual `Note` objects. There is no UI for binding a syllable to a note.
**Needed**: A visual editor where each word/syllable can be dragged or assigned to a note on the beat grid.
**Files to create**: `src/features/lyrics/components/alignment-editor.tsx`, `src/features/lyrics/hooks/use-alignment.ts`

### GAP-02: No real beat grid / piano roll
**Current**: The playback bar has a linear progress slider. There is no visual representation of measures, beats, or notes.
**Needed**: A `BeatGrid` component that renders measures × beats with note blocks and a moving playhead.
**Files to create**: `src/components/music/beat-grid.tsx`

### GAP-03: No real notation rendering
**Current**: `renderer.ts` is a stub. No VexFlow, ABCJS, or equivalent is loaded.
**Needed**: At minimum, integrate ABCJS (lightweight) for lead-sheet rendering; lazy-load it.
**Files to modify**: `src/music/notation/renderer.ts`, add ABCJS integration

### GAP-04: No Song Concept screen
**Current**: Songs are created with only title/key/bpm.
**Needed**: Before writing, a songwriter should define Theme, Mood, POV, Conflict, Key Imagery, Key Phrases.
**Files to create**: `src/features/songs/components/song-concept.tsx`, extend Song model

### GAP-05: Lyric–note click relationship not implemented
**Current**: Clicking a lyric word does nothing musically.
**Needed**: Click a word/syllable → see note, beat, chord, scale degree, stress in the Inspector.
**Files to modify**: `src/features/canvas/components/lyrics-editor.tsx` + Inspector integration

### GAP-06: No domain feature directories per plan spec
**Current**: Only `canvas`, `playback`, `songs`, `profile`, `auth`, `comments`, `workspace`, `notifications` exist.
**Needed** (per plan architecture):
  - `src/features/lyrics/`
  - `src/features/melody/`
  - `src/features/harmony/`
  - `src/features/analysis/`
  - `src/features/ideas/`
  - `src/features/rehearsal/`
  - `src/features/settings/` (extended — currently basic)
  - `src/lib/music/audio/` (audio engine stub)

---

## Intelligence Gaps (Tier 2 — analysis features)

### GAP-07: No Prosody Analyser
No syllable stress computation. No beat–stress comparison.
Backend analysis pipeline exists but frontend has no UI for it.

### GAP-08: No Melody Doctor
No diagnostic output for melodic leaps, rhythm repetition, chord-tone usage.

### GAP-09: No Section Comparison
No side-by-side analysis of verse vs chorus range/density/harmony.

### GAP-10: No Song Map
No visual horizontal map of sections with energy/range/density overlays.

### GAP-11: No Song Health Review
No actionable checklist linking to specific song locations.

### GAP-12: Next Chord Suggester has no real backend
`InspectorPanel` mock insights are hardcoded strings — not real analysis.
The chord suggester needs a backend endpoint that returns ranked suggestions with explanations.

### GAP-13: Rhyme/Syllable/Stress tools — all missing
No Rhyme Assistant, Syllable Fit, Stress–Beat Alignment UI exists.

---

## Settings Gaps (currently minimal)

The plan specifies 13 settings categories (Account, Profile, Appearance, Editor, Music, Playback, Notation, Lyrics, AI, Collaboration, Privacy, Notifications, Data, Keyboard, Accessibility, Language).

**Current**: Only Appearance (theme toggle) and Account (profile form) exist.

---

## Backend Gaps (frontend must document these, not fake them)

| Feature | Backend Needed |
|---------|---------------|
| Prosody analysis | NLP + musical timing pipeline |
| Melody Doctor | Note sequence analyser |
| Next Chord Suggester | Chord probability + functional explanation model |
| Hum-to-Melody | Pitch + rhythm detection |
| MIDI input | MIDI WebAPI + server quantize |
| Hook Finder | Pattern recognition across repetition dimensions |
| AI lyric line tools | LLM with musical constraints |

These must be **clearly documented in the UI as "capability not yet available"** — not faked with hardcoded content.
