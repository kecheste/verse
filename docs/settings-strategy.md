# Settings Strategy

> Defines the complete settings architecture for Verse.
> Settings must be persisted, type-safe, and independently controllable.

---

## Settings categories (13 total)

1. Account
2. Profile (musical identity)
3. Appearance
4. Editor
5. Music
6. Playback
7. Notation
8. Lyrics
9. AI
10. Collaboration
11. Privacy
12. Notifications
13. Data / Export
14. Keyboard Shortcuts
15. Accessibility
16. Language

---

## Settings storage strategy

Settings are split across two persistence layers:

| Layer | Store | Scope |
|-------|-------|-------|
| **User settings** | Backend API (server-persisted) | Cross-device |
| **Local UI preferences** | `localStorage` via Zustand persist | Device-only |

The `useSettingsStore` (Zustand) holds local UI settings.
The server profile holds account, collaboration, privacy, notification prefs.

---

## Category definitions

### Appearance
```typescript
interface AppearanceSettings {
  theme: "system" | "dark" | "light";
  accent: "amber" | "blue" | "wine" | "forest" | string; // custom hex
  density: "compact" | "comfortable" | "spacious";
  reduceMotion: boolean;
  highContrast: boolean;
}
```

### Editor
```typescript
interface EditorSettings {
  defaultOpenView: "lyrics" | "lead-sheet" | "piano-roll" | "chord-chart";
  lyricsFontSize: number;          // 14–24px
  notationSize: number;            // 0.5–2.0 scale
  pianoRollHeight: number;         // 120–400px
  gridDensity: "8th" | "16th" | "32nd";
  snapToGrid: boolean;
  defaultNoteDuration: "whole" | "half" | "quarter" | "eighth" | "sixteenth";
  autoSaveInterval: number;        // seconds (5–60)
  showMeasureNumbers: boolean;
  showChordSymbols: boolean;
  showScaleDegrees: boolean;
  showBeatGrid: boolean;
  showAnalysisMarkers: boolean;
}
```

### Music
```typescript
interface MusicSettings {
  defaultKey: string;              // "C major"
  defaultScale: ScaleName;
  defaultTempo: number;            // BPM
  defaultTimeSignature: { numerator: number; denominator: number };
  notationStyle: "modern" | "traditional";
  concertPitch: boolean;
  transposition: number;           // semitones from concert pitch
  defaultClef: "treble" | "bass" | "alto";
  defaultInstrument: string;
  midiInputDevice?: string;
  midiOutputDevice?: string;
}
```

### Playback
```typescript
interface PlaybackSettings {
  countIn: boolean;                // metronome count before playback
  countInBeats: number;            // 1–4
  metronomeEnabled: boolean;
  metronomeSoundUrl?: string;
  defaultPlaybackSpeed: number;    // 0.5–2.0
  loopSections: boolean;
  autoScrollDuringPlayback: boolean;
  highlightPlayingNote: boolean;
  highlightPlayingChord: boolean;
  highlightPlayingSyllable: boolean;
  audioLatencyCompensation: number; // ms
}
```

### Notation
```typescript
interface NotationSettings {
  notationTheme: "light" | "dark" | "manuscript";
  staffSize: number;               // pt
  showKeySignature: boolean;
  showTimeSignature: boolean;
  showClef: boolean;
  showMeasureNumbers: boolean;
  showChordSymbolsInScore: boolean;
  showLyricsInScore: boolean;
  showDynamics: boolean;
  showArticulations: boolean;
  scoreLayout: "continuous" | "paged";
}
```

### Lyrics
```typescript
interface LyricsSettings {
  autoSyllabification: boolean;
  customSyllableSeparator: string; // default "·"
  autoFitSuggestions: boolean;
  rhymeAssistance: boolean;
  stressAnalysis: boolean;
  showSyllableBoundaries: boolean;
  showSyllableCount: boolean;
  showRhymeMarkers: boolean;
}
```

### AI
```typescript
interface AISettings {
  assistanceLevel: "off" | "minimal" | "balanced" | "proactive";
  suggestionFrequency: "low" | "medium" | "high";
  // Granular capabilities
  analyzeLyrics: boolean;
  analyzeMelody: boolean;
  suggestChords: boolean;
  suggestRhymes: boolean;
  suggestRewrites: boolean;
  detectProsodyIssues: boolean;
  suggestStructure: boolean;
  generateVariations: boolean;
  // Creative constraints
  neverAutoModify: boolean;         // DEFAULT: true
  creativity: number;               // 0–1 (conservative → experimental)
  preserveMeaning: boolean;
  preserveRhyme: boolean;
  preserveSyllableCount: boolean;
  preserveRhythm: boolean;
  preserveMelody: boolean;
  preserveChordProgression: boolean;
}
```

### Collaboration
```typescript
interface CollaborationSettings {
  whoCanInvite: "owner" | "editors" | "all";
  whoCanEdit: "owner" | "editors" | "invited";
  whoCanComment: "anyone" | "invited" | "editors" | "owner";
  whoCanSuggest: "anyone" | "invited" | "editors";
  whoCanView: "anyone" | "invited" | "editors" | "owner";
  allowLinkSharing: boolean;
  allowGuestAccess: boolean;
  showPresence: boolean;
}
```

### Privacy
```typescript
interface PrivacySettings {
  profileVisibility: "public" | "followers" | "private";
  defaultSongVisibility: "public" | "workspace" | "private";
  allowPublicComments: boolean;
  allowAIAnalysis: boolean;
  allowDataUsageForImprovements: boolean;
  allowAnalytics: boolean;
  allowPublicProfileIndexing: boolean;
  showActivityStatus: boolean;
}
```

### Notifications
```typescript
interface NotificationSettings {
  songComments: boolean;
  mentions: boolean;
  collaborationInvites: boolean;
  songChanges: boolean;
  versionChanges: boolean;
  analysisCompleted: boolean;
  aiSuggestions: boolean;
  weeklySummary: boolean;
  // Delivery
  inApp: boolean;
  email: boolean;
  push: boolean; // future
}
```

### Accessibility
```typescript
interface AccessibilitySettings {
  reduceMotion: boolean;
  highContrast: boolean;
  fontSize: "small" | "medium" | "large" | "xl";
  focusVisible: boolean;           // always show focus ring
  screenReaderOptimized: boolean;
  keyboardNavigation: "standard" | "enhanced";
  colorIndependentInformation: boolean; // always use icons + text, not color alone
}
```

---

## Settings UI layout (desktop)

```
Settings
├── Account
├── Profile
│   ├── Identity
│   └── Musician Profile
├── Appearance
├── Editor
├── Music
├── Playback
├── Notation
├── Lyrics
├── AI
│   ├── Assistance level
│   └── Creative constraints
├── Collaboration
├── Privacy
├── Notifications
├── Data & Export
├── Keyboard Shortcuts
├── Accessibility
└── Language
```

---

## Route mapping

```
/app/settings                → redirect to /app/settings/appearance
/app/settings/account        → Account
/app/settings/profile        → Profile (identity + musician)
/app/settings/appearance     → Appearance
/app/settings/editor         → Editor
/app/settings/music          → Music + MIDI
/app/settings/playback       → Playback
/app/settings/notation       → Notation
/app/settings/lyrics         → Lyrics
/app/settings/ai             → AI
/app/settings/collaboration  → Collaboration
/app/settings/privacy        → Privacy
/app/settings/notifications  → Notifications
/app/settings/data           → Data & Export
/app/settings/keyboard       → Keyboard shortcuts (visual map)
/app/settings/accessibility  → Accessibility
/app/settings/language       → Language
```

---

## Implementation notes

- Settings panel uses a persistent left-nav within the settings route
- Every setting must debounce before persisting (300ms)
- AI settings changes must be reflected immediately in the active canvas without reload
- Export settings (Data) are actions, not toggles — they trigger file generation
- Keyboard shortcuts page renders an interactive shortcut map, editable
