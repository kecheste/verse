# Verse Frontend — Audit

_Generated: 2026-08-13_

---

## 1. Current Architecture

### Stack

- **Framework**: Vite + React 19 + TanStack Start (SSR-capable file-based router)
- **Routing**: TanStack Router v1 with file-based `routes/` generation
- **Data fetching**: TanStack Query v5 — all server state in typed query hooks
- **State**: Zustand (`ui-store.ts`, `auth-store.ts`) — two lightweight slices only
- **Styling**: Tailwind v4 + `tw-animate-css` + Shadcn components
- **API**: Axios instance in `shared/services/api-client.ts` with auto-retry and token refresh
- **Mock layer**: `mock-adapter.ts` + `mock-db.ts` (in-memory, fully typed)
- **Auth**: JWT stored via `token-storage.ts`, refresh handled in the Axios interceptor

### Directory layout (actual)

```
src/
  app/           — config (appConfig), providers (ThemeProvider)
  components/ui/ — 30 Shadcn primitive components
  features/      — auth, comments, notifications, profile, songs, workspace
  hooks/         — use-mobile.ts only
  layouts/       — AppShell (sidebar + header), AppLayout
  lib/           — error-capture, error-page, utils (cn)
  routes/        — 14 file-based route files
  shared/
    components/  — CommandPalette, EmptyState, ErrorState, PageHeader, Skeletons, StatusBadge, ThemeToggle, UserAvatar
    constants/   — MUSICAL_KEYS, SONG_STATUSES
    services/    — api-client, mock adapter + db, token-storage
    store/       — ui-store (sidebar collapse, command palette, notifications open)
    types/       — api.ts (ApiList, ApiError…), domain.ts (User, Song, Workspace…)
    utils/       — format.ts, navigation.ts
  styles.css     — Tailwind v4 theme + semantic tokens (oklch dark/light)
```

---

## 2. Current UX

The existing app is a **collaborative songwriting management tool**. It currently provides:

- Landing page (marketing-style, dark hero)
- Auth flows: login, register, forgot-password, reset-password
- Workspace list + workspace detail (song list, album list)
- Song detail page with: lyrics textarea, key/status selectors, collaborators, and five tabs (Feedback, Versions, Audio ideas, Tasks, Splits)
- Collapsible sidebar with workspace quick-links, notifications sheet, command palette (stub)
- Profile and Settings pages

The song detail page is the closest thing to a composition workspace, but it is fundamentally a **form + tabs** layout — not a musical composition environment.

---

## 3. Reusable Components

| Component                                                               | Location                                | Status                                                       |
| ----------------------------------------------------------------------- | --------------------------------------- | ------------------------------------------------------------ |
| `Button`, `Input`, `Textarea`, `Select`, `Tabs`, `Checkbox`, `Progress` | `components/ui/`                        | Keep — solid Shadcn primitives                               |
| `Dialog`, `Popover`, `HoverCard`, `DropdownMenu`, `Sheet`               | `components/ui/`                        | Keep — needed for inspectors, popovers                       |
| `ScrollArea`, `Separator`, `Skeleton`                                   | `components/ui/`                        | Keep                                                         |
| `Command` (cmdk)                                                        | `components/ui/command.tsx`             | Keep — forms the command palette base                        |
| `Sonner` (toast)                                                        | `components/ui/sonner.tsx`              | Keep — for autosave/error feedback                           |
| `EmptyState`, `ErrorState`                                              | `shared/components/`                    | Keep — well-structured                                       |
| `PageHeader`                                                            | `shared/components/`                    | Keep for non-canvas pages; not appropriate inside SongCanvas |
| `StatusBadge`                                                           | `shared/components/`                    | Keep                                                         |
| `UserAvatar`                                                            | `shared/components/`                    | Keep                                                         |
| `CommandPalette`                                                        | `shared/components/command-palette.tsx` | Extend significantly — currently a stub                      |
| `ThemeToggle`                                                           | `shared/components/`                    | Keep                                                         |

---

## 4. Duplicated / Missing Components

- No music-specific components exist at all
- `CommandPalette` exists but has no musical commands wired
- The sidebar has no song-level navigation (section navigator, playhead, etc.)
- No `NotationRenderer`, `PianoRoll`, `SongCanvas`, `ChordBar`, `LyricsEditor`, `SongMap`, `TheoryPanel`, or `PlaybackBar`

---

## 5. State Management Problems

- **Single `ui-store`** mixes sidebar state with command palette and notification sheet open states — acceptable for now but will grow chaotic when editor states arrive
- **No `SongState`, `MusicState`, `PlaybackState`, `EditorState`, `SelectionState`, `AnalysisState`** — all of these need to be created as separate Zustand stores
- **`auth-store`** is clean — keep as-is
- Lyrics editing state is local (`useState`) inside the song route — this must move to a proper `EditorState` store
- No undo/redo system exists anywhere

---

## 6. API Problems

- `song-api.ts` covers CRUD, versions, audio, split-sheet, tasks — good foundation
- **No music API** endpoints yet: no melody, harmony, chords, analysis, notation, MIDI
- The mock adapter has no analysis/intelligence stubs
- `Song` type has `lyrics: string` only — no `sections`, `measures`, `notes`, `chords` — this must be extended/separated into a `MusicalDocument` model once backend endpoints exist
- No `analysisApi` or `musicApi` exists yet

---

## 7. Visual Inconsistencies

- Font variables in `:root` reference `Space Grotesk` and `DM Sans` (not installed) — actual Tailwind config maps `--font-sans` to `"Noto Sans Variable"` which IS installed, but the CSS variable body uses `--font-family-sans: "DM Sans"` which is a dead reference
- `--font-family-display: "Space Grotesk"` — not installed; headings fall back to system-ui
- `Playfair Display Variable` is imported but only wired to `--font-heading` which nothing uses
- No IBM Plex Sans, IBM Plex Mono, or Instrument Serif as specified by the plan
- Dark mode is applied via `.dark` class (ThemeProvider) — correct
- The `surface-panel` utility is used consistently — good pattern
- No music semantic color tokens: `--melody`, `--harmony`, `--rhythm`, `--lyrics`, `--analysis` are missing

---

## 8. Accessibility Problems

- Skip-to-content link exists in AppShell ✓
- ARIA labels on most interactive elements ✓
- `CommandPalette` is a stub — no keyboard trap or ARIA modal pattern
- Song detail page textarea has no `aria-describedby` linking to save state
- No `prefers-reduced-motion` handling yet
- No focus ring on sidebar links beyond `:focus-visible` default

---

## 9. Performance Problems

- Song detail fetches 6 queries in parallel on mount (song, versions, audio, comments, splitSheet, tasks) — mostly fine for now; will need suspense boundaries
- No virtualised lists anywhere — will become a problem on large lyric/note lists
- No memoized notation rendering (nothing renders notation yet)
- `useUserMap` does a full user list fetch on every page — should be cached globally once

---

## 10. Missing Musical Primitives

Everything in the plan's musical design system is missing:

- `src/music/` — no music engine at all
- `src/music/theory/` — keys, scales, chords, intervals, roman numerals
- `src/music/notation/` — NotationRenderer abstraction
- `src/components/music/` — MusicalNote, ChordSymbol, KeySignature, TimeSignature, TempoIndicator, MeasureNumber, BeatGrid, SectionMarker, ScaleDegree, IntervalBadge
- `MusicalDocument` type — no structured musical representation beyond `lyrics: string`
- `PlaybackState` / musical clock — nothing
- `SongCanvas` — nothing
- `PianoRoll` — nothing
- `LyricsEditor` (musical) — nothing
- `SectionNavigator` — nothing
- `SongMap` — nothing
- `TheoryPanel` — nothing
- `ChordBar` / `ChordInspector` — nothing
- `NoteInspector` — nothing
- Keyboard command system — nothing beyond `⌘K` stub

---

## 11. Migration Plan

### Phase 1 — Design System (CURRENT)

- Fix font imports: IBM Plex Sans, IBM Plex Mono, Instrument Serif
- Extend `styles.css` with missing musical semantic tokens
- Create `src/music/theory/` with deterministic music engine (keys, scales, intervals, chords)
- Create `src/components/music/` primitive components
- Extend command system skeleton
- Wire keyboard shortcuts foundation

### Phase 2 — Song Canvas

- Create `SongCanvas` layout (replaces current song route tabs)
- Implement `SectionNavigator` (horizontal song structure bar)
- Implement `LyricsEditor` (musical-aware, section-structured)
- Implement `ChordBar` (chord display above lyrics)
- Implement `PlaybackBar` (transport controls, persistent bottom bar)
- Implement `MusicalRuler` (timeline with measure/beat)

### Phase 3 — Music Editing

- `PianoRoll` (pitch grid, note drag/resize, snap)
- `NoteInspector` (right sidebar panel)
- Extend domain types for `MusicalDocument`
- Chord editing, key/tempo changes

### Phase 4 — Theory

- `TheoryPanel` with mode ON/OFF
- `ChordInspector` with harmonic function
- Scale degree overlays
- `ChordSuggestionPopover` (architecture only — no fake data)

### Phase 5 — Intelligence

- Analysis state machine (IDLE → QUEUED → PROCESSING → COMPLETED → FAILED)
- Contextual insight overlays
- `SectionCompare` component
- `SongMap` with analysis visualization

### Phase 6 — Exploration

- Variation system (Original / Variation A / B / C)
- Contextual Explore UI (not a chat)
- Compare / Apply / Discard flow

### Phase 7 — Audio

- Web Audio API integration (synchronized playback)
- Musical clock (currentTick, currentMeasure, currentBeat)
- Waveform display
- MIDI capability detection (MidiService)

### Phase 8 — Collaboration

- Presence indicators
- Realtime cursors
- Comments in musical context
