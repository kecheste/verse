# Implementation Plan

> Phased, prioritized build plan for the Verse frontend.
> Each phase delivers a coherent, testable slice of the product.
> Always builds on the previous phase without breaking existing features.

---

## Guiding constraints

1. **Never fake intelligence** — if backend capability doesn't exist, document it clearly in UI
2. **One MusicalDocument** — all views derive from a single canonical store
3. **Relationships first** — every feature must expose lyric↔note↔chord↔section connections
4. **Teach while working** — theory appears at the point of need, not in a manual
5. **User controls AI** — nothing modifies work without explicit user choice

---

## Phase 0 — Foundation (DONE ✅)

- [x] Design system with musical semantic tokens
- [x] Music theory engine (`src/music/theory/index.ts`)
- [x] MusicalDocument model (`src/music/theory/musical-document.ts`)
- [x] Music UI primitives (ChordSymbol, ScaleDegree, TempoIndicator, etc.)
- [x] Canvas store (Zustand, undo/redo, variations, autosave)
- [x] Playback store (musical clock, tick engine, seek)
- [x] Song Canvas route (replaces tabbed Song Detail)
- [x] Section Navigator
- [x] Lyrics Editor (render + edit modes)
- [x] Playback Bar (transport + timeline)
- [x] Inspector Panel (tabs: Info / Insights / Branch / Tasks / Splits)
- [x] Command Palette with song-aware commands
- [x] Keyboard shortcuts system
- [x] `yarn build` passing — zero TypeScript errors, zero CSS warnings

---

## Phase 1 — Lyric–Note Relationship (Core differentiator)

**Goal**: A click on any lyric word reveals its musical context. A syllable and a note are connected.

### 1.1 — Extend MusicalDocument for real alignment
- [ ] Add `LyricNoteAlignment[]` to `musical-document.ts`
- [ ] Update `LyricSyllable` to include `stress?: "primary" | "secondary" | "unstressed"`
- [ ] Update `canvas-store.ts` to manage alignments as first-class state

### 1.2 — Syllable click → Inspector
- [ ] In `lyrics-editor.tsx`: make each syllable individually clickable
- [ ] On syllable click → `setSelectedSyllableId()` + `setSelectedNoteIds([aligned note])`
- [ ] Inspector panel: new "Syllable" tab showing note / beat / chord / scale degree / stress

### 1.3 — Beat Grid component
- [ ] `src/components/music/beat-grid.tsx`
- [ ] Renders measures × beats as a horizontal grid
- [ ] Notes appear as colored blocks (height = pitch, width = duration)
- [ ] Playhead moves in sync with `usePlaybackStore`
- [ ] Click note → `setSelectedNoteIds`
- [ ] Glow chord-tones when a chord is selected

### 1.4 — Song Concept screen
- [ ] Extend Song creation flow with a "Concept" step
- [ ] `src/features/songs/components/song-concept-form.tsx`
- [ ] Fields: Theme, Mood, POV, Conflict, Imagery, Key Phrases, References
- [ ] Persisted to Song model; surfaced in Inspector "Info" tab

### 1.5 — Contextual Theory Panel
- [ ] When a chord or note is selected, Inspector shows full theory breakdown
- [ ] Chord: root · quality · roman numeral · function · notes · common movements
- [ ] Note: pitch · MIDI · scale degree · chord tone status · aligned syllable
- [ ] Add "Hear it" button (plays chord/note via Web Audio API simple synth stub)

**Deliverable**: A songwriter can click "rain" and see it is G4, duration ½, beat 4 of m.2, over Am, scale degree ♭3, primary stress.

---

## Phase 2 — Beat Grid + Lead Sheet View

**Goal**: Verse has a visual musical canvas, not just a text editor.

### 2.1 — Beat Grid view mode
- [ ] Integrate `BeatGrid` into Song Canvas as the "Melody" mode view
- [ ] Add note drag handles (move by semitone + beat)
- [ ] Add note resize handles (extend/shorten duration)
- [ ] Rubber-band selection of notes

### 2.2 — Chord chart view
- [ ] `src/features/harmony/components/chord-chart.tsx`
- [ ] Renders one chord symbol per measure cell
- [ ] Clicking a chord opens Inspector theory panel
- [ ] Inline chord editing (click empty cell → type chord name)

### 2.3 — ABCJS notation renderer
- [ ] Install `abcjs` (lazy-loaded)
- [ ] Implement `src/music/notation/renderer.ts` with ABCJS adapter
- [ ] Render lead sheet view: staff + chord symbols + lyrics
- [ ] Playhead moves through notation during playback
- [ ] "Lead Sheet" mode button in Song Canvas header

### 2.4 — Global Transposition
- [ ] Transpose dialog: semitone stepper + target key selector
- [ ] Atomically updates: all `Note.midi`, all `SongChord.root`, `KeySignature`
- [ ] Preserves `LyricNoteAlignment` (syllables stay bound to correct notes)
- [ ] Undo/redo aware

**Deliverable**: Songwriter can view their song as a lead sheet, click chords, see theory, and transpose the whole song without breaking alignments.

---

## Phase 3 — Analysis Layer (Intelligence)

**Goal**: Verse starts diagnosing. Every diagnosis links to the exact location in the song.

### 3.1 — Prosody analyser (deterministic portion)
- [ ] `src/features/analysis/lib/prosody.ts`
- [ ] Input: `LyricNoteAlignment[]` + `Measure[]`
- [ ] Output: per-syllable `{ stress, beatPosition, beatStrength, match: "strong" | "weak" | "conflict" }`
- [ ] Note: stress detection is rule-based (syllable position in word + English stress patterns), not LLM
- [ ] Show mismatches as orange markers on lyric lines

### 3.2 — Melody Doctor (deterministic portion)
- [ ] `src/features/analysis/lib/melody-doctor.ts`
- [ ] Input: `Note[]` + `KeySignature` + `SongChord[]`
- [ ] Checks: leap size > 7 semitones, repeated rhythm patterns, non-chord-tones on beat 1, range
- [ ] Output: `MelodyInsight[]` with position + description + suggested action
- [ ] Rendered in Analysis mode overlay on beat grid

### 3.3 — Section comparison panel
- [ ] `src/features/analysis/components/section-comparison.tsx`
- [ ] Side-by-side stats for any two sections: range, register, density, chord count, lyric count, contour
- [ ] Accessible in Inspector when a section is selected → "Compare to…" dropdown

### 3.4 — Song Map view
- [ ] `src/features/analysis/components/song-map.tsx`
- [ ] Horizontal blocks per section, proportional to duration
- [ ] Overlay bars: melodic range, note density, chord complexity, lyric density
- [ ] Click section → seek to it
- [ ] New "Song Map" mode button in Song Canvas header

### 3.5 — Song Health Review
- [ ] `src/features/analysis/components/song-health.tsx`
- [ ] Actionable checklist (not a score)
- [ ] Each item links to the relevant section/measure in the canvas
- [ ] Items: strong repetition, range contrast, bridge contrast, hook candidates
- [ ] Shows in Inspector "Insights" tab (replaces current mock data)

**Deliverable**: Songwriter can run a song health check and jump to each flagged location. Prosody mismatches are visible on lyrics. Melody issues are visible on the beat grid.

---

## Phase 4 — Harmony Tools

**Goal**: Verse helps the songwriter make harmonic decisions, not just display existing ones.

### 4.1 — Next Chord Suggester
- [ ] `src/features/harmony/components/chord-suggester.tsx`
- [ ] Input: current chord + key + context (preceding 2–4 chords)
- [ ] Output: ranked suggestions with roman numeral + function + emotional description
- [ ] Backend endpoint: `POST /api/songs/:id/suggest-chord`
- [ ] Frontend stub when backend unavailable: show "Analysis not available" clearly

### 4.2 — Harmonic Explorer
- [ ] Extends chord suggester with "Safe / Interesting / Unexpected / Experimental" modes
- [ ] Each mode returns a different probability distribution of next chords
- [ ] Every suggestion must include explanation text

### 4.3 — Chord editing inline
- [ ] Click a chord block in beat grid or chord chart → inline editor popover
- [ ] Root picker (chromatic keyboard layout) + quality selector
- [ ] Bass note for slash chords
- [ ] Preview (play chord on click)

---

## Phase 5 — Lyric Intelligence

**Goal**: Verse helps the songwriter craft better lines without writing for them.

### 5.1 — Rhyme Assistant
- [ ] `src/features/lyrics/components/rhyme-assistant.tsx`
- [ ] Select a word → rhyme panel shows: perfect / slant / internal / multisyllabic / vowel
- [ ] Sorted by semantic relevance to song concept (theme + mood)
- [ ] Backend: `POST /api/songs/:id/rhymes` with word + context

### 5.2 — Syllable Fit
- [ ] Select a line → show syllable count + target (from aligned notes)
- [ ] Show +/- delta
- [ ] Offer "Shorten" preserving meaning/rhyme/stress (requires backend)
- [ ] Deterministic part: syllable counter is purely frontend

### 5.3 — Line Assistant (contextual)
- [ ] Right-click or select line → context menu: Improve imagery / Find rhyme / Change syllable count / etc.
- [ ] Always shows: Original + Alternative A / B / C
- [ ] User chooses — nothing auto-applies
- [ ] Backend: `POST /api/songs/:id/suggest-line`

### 5.4 — Stress–Beat Alignment tool
- [ ] Visual overlay on lyrics showing beat strength per syllable position
- [ ] Conflicts highlighted with explanation
- [ ] Quick actions: "Move note earlier" / "Change word" / "Ignore"

---

## Phase 6 — Idea Vault

**Goal**: Songwriter never loses an idea.

### 6.1 — Idea model + backend
- [ ] Idea entity: type / title / content / audioUrl / musicalData / songId / sectionId / tags / mood / key / tempo
- [ ] Backend: CRUD endpoints for Ideas
- [ ] Frontend: `src/features/ideas/`

### 6.2 — Idea Vault page
- [ ] `/app/ideas` — filterable by type, mood, key
- [ ] Types: lyric · melody · chord · rhythm · riff · voice-memo · concept · title · reference
- [ ] Audio player for voice-memo ideas

### 6.3 — Drag idea into song
- [ ] From Idea Vault sidebar panel → drag to section in Song Canvas
- [ ] Prompts: "Insert as new section?" / "Append to existing section?" / "Replace?"

---

## Phase 7 — Rehearsal Mode + Performance Mode

### 7.1 — Rehearsal Mode
- [ ] `src/features/rehearsal/`
- [ ] Loop section controls
- [ ] BPM slow-down (0.5× / 0.75× / 1.0×)
- [ ] Metronome toggle + count-in
- [ ] Hide/show: lyrics / chords / notation
- [ ] Transpose (non-destructive, for rehearsal only)

### 7.2 — Performance Mode
- [ ] Full-screen: large lyrics + chords
- [ ] Auto-scroll with playhead
- [ ] Tap-tempo BPM adjustment
- [ ] Minimal chrome — no editing tools visible

---

## Phase 8 — Settings, Mobile, Export

### 8.1 — Full settings implementation
- [ ] All 16 settings categories from `settings-strategy.md`
- [ ] Settings persist to backend for cross-device sync
- [ ] AI settings immediately affect active canvas behavior
- [ ] Keyboard shortcuts settings page with visual map

### 8.2 — Mobile responsive
- [ ] Implement all mobile layouts from `responsive-strategy.md`
- [ ] Bottom tab nav
- [ ] Idea capture (mobile-first)
- [ ] Rehearsal view (mobile-first)
- [ ] Lyrics view with chord overlay

### 8.3 — Export
- [ ] Lyrics as plain text / PDF
- [ ] Chord chart as PDF
- [ ] MIDI export (Web MIDI or server-generated)
- [ ] MusicXML export (server-generated from MusicalDocument)
- [ ] Project backup (JSON)

---

## Phase 9 — Advanced Capture (Tier 3)

- [ ] Hum-to-Melody: microphone → pitch detection → quantize → notes
- [ ] MIDI keyboard input: Web MIDI API → record → quantize
- [ ] Hook Finder: pattern recognition across repetition dimensions

---

## Cross-cutting requirements (every phase)

- [ ] Every new component: `aria-label` on all interactive elements
- [ ] Every new component: keyboard navigable
- [ ] Every new route: proper `<title>` and `<meta description>`
- [ ] Every backend call: loading + error + empty states
- [ ] No hardcoded colors — only CSS custom property tokens
- [ ] No duplicated song state — one MusicalDocument in canvas-store
- [ ] Every analysis feature: "Analysis not available" state when backend is absent
- [ ] Every AI feature: Original always visible alongside suggestions
