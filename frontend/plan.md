# VERSE FRONTEND — MUSICAL COMPOSITION WORKSPACE

You are a senior frontend architect, music software engineer, UX designer, and interaction designer.

You are working on the frontend of Verse.

Verse is a collaborative songwriting and music composition platform.

The backend is already implemented and is currently being tested.

Your job is NOT to rebuild the backend.

Your job is to inspect the existing Vite/React frontend and transform it into a serious musical composition environment.

This is an existing codebase.

DO NOT blindly rewrite it.

DO NOT throw away working features.

DO NOT introduce random dependencies.

DO NOT create fake backend data when real API endpoints already exist.

First understand the existing implementation.

Then improve it systematically.

---

# PRODUCT VISION

Verse must NOT feel like:

- Notion for musicians
- a generic SaaS dashboard
- an AI chatbot
- a social network
- a miniature Ableton clone
- a generic rich-text editor

Verse should feel like:

A modern musical composition workspace where lyrics, melody, harmony, rhythm, notation, structure, and musical intelligence are connected.

The central idea is:

SONGWRITING + MUSIC THEORY + NOTATION + MUSICAL INTELLIGENCE

in one coherent workspace.

The songwriter remains the author.

Verse should help the musician:

- capture ideas
- write lyrics
- compose melodies
- explore harmony
- understand musical structure
- visualize notation
- compare sections
- discover patterns
- experiment safely
- hear what they are writing
- understand why something works
- refine their song

---

# IMPORTANT PRODUCT PRINCIPLE

Do NOT optimize for generating complete songs.

Optimize for helping musicians make better decisions.

The product should prefer:

"Here is what is happening."

"Here is why it may matter."

"Here are a few directions you could explore."

over:

"AI wrote your song."

Creative ownership must remain with the user.

---

# FIRST TASK — AUDIT THE EXISTING FRONTEND

Before modifying anything:

Inspect:

- package.json
- Vite configuration
- React structure
- routing
- components
- existing pages
- existing editor
- state management
- API layer
- styling system
- design tokens
- icons
- existing music-related components
- existing song pages
- existing collaboration UI
- existing authentication
- existing API types
- existing backend integration
- existing tests

Create:

docs/frontend-audit.md

Document:

1. current architecture
2. current UX
3. reusable components
4. duplicated components
5. state-management problems
6. API problems
7. visual inconsistencies
8. accessibility problems
9. performance problems
10. missing musical primitives
11. migration plan

Do not rewrite everything.

---

# DESIGN DIRECTION

The visual language should feel:

- musical
- sophisticated
- dark
- tactile
- editorial
- studio-inspired
- calm
- focused
- professional

Avoid:

- excessive rounded cards
- excessive gradients
- excessive glassmorphism
- rainbow UI
- giant dashboards
- generic SaaS illustrations
- excessive shadows
- excessive whitespace inside the composition workspace

Think:

modern notation software

-

recording studio hardware

-

editorial typography

-

modern developer-tool precision.

---

# TYPOGRAPHY

Create a proper typography system.

Primary UI:

IBM Plex Sans or Inter.

Preferred:

IBM Plex Sans.

Editorial/song titles:

Instrument Serif or another elegant restrained serif.

Monospace:

IBM Plex Mono or DM Mono.

Use monospace for:

- BPM
- key
- time signature
- measure numbers
- MIDI information
- technical musical metadata
- timestamps

Music notation must use a dedicated SMuFL-compatible music font/rendering system.

DO NOT use a normal text font for musical notation.

---

# COLOR SYSTEM

Use a restrained dark palette.

Suggested direction:

background:
#0D0D0F

surface:
#151518

surface elevated:
#1B1B20

border:
#29292F

primary text:
warm off-white

secondary text:
muted gray

accent:

warm amber/brass

Do not hard-code colors throughout components.

Create semantic design tokens.

Example:

--background

--surface

--surface-elevated

--border

--foreground

--muted

--accent

--melody

--harmony

--rhythm

--lyrics

--analysis

Use semantic colors sparingly.

---

# MUSICAL DESIGN SYSTEM

Create a dedicated music UI layer.

Example:

src/components/music/

    MusicalNote
    ChordSymbol
    KeySignature
    TimeSignature
    TempoIndicator
    MeasureNumber
    BeatGrid
    Playhead
    SectionMarker
    ScaleDegree
    IntervalBadge
    MusicalBadge
    TheoryTooltip

These must not be generic UI components.

---

# CENTRAL EXPERIENCE: SONG CANVAS

Create or evolve:

SongCanvas

This is the central songwriting workspace.

The song canvas should be able to display synchronized layers:

1. timeline
2. sections
3. notation
4. chords
5. melody
6. lyrics
7. analysis overlays

Conceptually:

Timeline
↓
Sections
↓
Notation
↓
Chords
↓
Lyrics
↓
Analysis

All layers should share musical timing.

Do not build separate unrelated editors.

---

# MUSICAL TIMELINE

Create a musical ruler.

Do not use only:

00:00
00:05
00:10

Use:

Measure
Beat
Subdivision

Example:

1 2 3 4
|-------|-------|-------|-------|
1 & 2 & 3 & 4 & 1 & 2 & 3 & 4 &

Support:

- zoom
- horizontal scrolling
- measure numbers
- section boundaries
- playhead
- loop range

---

# SECTION NAVIGATION

Create a horizontal song structure navigator.

Example:

INTRO
VERSE 1
PRE-CHORUS
CHORUS
VERSE 2
BRIDGE
OUTRO

The user should be able to:

- click section
- jump to section
- rename section
- reorder section
- duplicate section
- collapse section where appropriate

Use section colors only subtly.

---

# SONG MAP

Create a compact Song Map.

Show:

- song structure
- section lengths
- melodic range
- rhythmic density
- energy/analysis data when available

Example:

INTRO → VERSE → PRE → CHORUS → VERSE → PRE → CHORUS → BRIDGE → CHORUS

The Song Map should become a high-level visual overview of the composition.

---

# LYRICS EDITOR

The lyric editor must not feel like Notion.

Lyrics are musical content.

Represent:

Song
→ Section
→ Line
→ Syllable

Support:

- section labels
- line editing
- syllable-aware representation
- lyric selection
- inline analysis
- alignment with musical events

The editor must support normal text editing naturally.

Do not force users to manually manage syllables unless they enter musical alignment mode.

---

# SYLLABLE MODE

Add an optional:

"Show syllables"

mode.

Example:

I | wait | ed | for | you | in | the | rain

When musical alignment exists, show the relationship:

syllable → note

Support:

- one syllable → one note
- syllable → multiple notes
- melisma
- rests

Do not assume one word equals one note.

---

# LYRIC-MELODY ALIGNMENT UI

When alignment data exists:

Display:

lyrics

directly underneath or above their corresponding notes.

Example:

    ♪       ♪ ♪       ♩       ─────
    I       wait-ed    for      RAIN

Clicking a syllable should highlight its corresponding musical event.

Clicking a note should highlight its corresponding syllable.

This bidirectional interaction is essential.

---

# MUSIC NOTATION

Use a mature notation renderer.

Evaluate existing libraries before implementation.

Possible technologies:

- VexFlow
- Verovio
- OpenSheetMusicDisplay
- ABCJS

Do not implement music engraving manually.

Create:

NotationRenderer

abstraction.

Example:

interface NotationRenderer {
render(...)
destroy(...)
resize(...)
}

The application must not depend directly on a specific renderer everywhere.

---

# MUSICXML

The backend supports musical representation and MusicXML interoperability.

The frontend should be able to consume the canonical backend music model.

Where MusicXML rendering/import is needed, use a proper parser/renderer.

Do not store raw MusicXML as the frontend's primary state.

Normalize it into:

MusicalDocument

---

# MUSICAL DOCUMENT

Create a canonical frontend representation.

Example:

type MusicalDocument = {
tempo: Tempo;
timeSignature: TimeSignature;
keySignature: KeySignature;

sections: Section[];

measures: Measure[];

notes: Note[];

chords: Chord[];

lyrics: LyricLine[];

alignments: LyricNoteAlignment[];
};

Adapt the exact structure to the backend API contract.

Do not duplicate backend types unnecessarily.

---

# PIANO ROLL

Create a songwriter-focused piano roll.

Requirements:

- pitch grid
- measure grid
- beat grid
- notes
- duration handles
- selection
- drag
- resize
- transpose
- snap-to-grid
- playhead

The piano roll should be clean and minimal.

Do not make it look like a full DAW.

---

# NOTE INSPECTOR

Selecting a note should show:

Pitch

Octave

Duration

Measure

Beat

Interval from previous note

Scale degree

Chord tone status

Example:

C4

Scale degree:
1

Chord:
C major

Role:
Chord tone

Interval:
+2 semitones

Do not show information that is unavailable.

---

# THEORY MODE

Add:

Theory Mode

OFF / ON

When enabled, expose contextual information:

- scale degrees
- chord function
- intervals
- chord tones
- tension/stability
- key relationships

Example:

C major

I
Tonic

G major

V
Dominant

Am

vi
Relative minor

Do not force theory information into the interface when Theory Mode is disabled.

---

# CHORD DISPLAY

Chords should be first-class musical objects.

Example:

| Am | F | C | G |

Clicking a chord opens:

Chord Inspector

Show:

- chord name
- notes
- key
- scale degree
- function
- inversion
- optional extensions
- related chords
- theory explanation

---

# CHORD PREVIEW

Clicking a chord should allow immediate audio preview if audio support exists.

The user should be able to hear the chord before applying it.

Do not make the user navigate away from the song.

---

# FUTURE CHORD SUGGESTIONS

Prepare the UI architecture for backend-driven suggestions.

Create:

ChordSuggestionPopover

It should eventually support:

Current chord

Suggested next chords

Reason

Character

Confidence

Example:

F major

VI

Stable

"Shares two tones with the current chord."

G major

VII

More movement

"Creates stronger motion toward C."

Do not implement fake suggestions.

If backend support is not available, build only the component/state abstraction and connect it later.

---

# MELODY THEORY OVERLAY

When Theory Mode is enabled, allow:

Notes

Scale degrees

Intervals

Chord tones

Tension

to be visualized.

Users should be able to switch between these interpretations.

---

# MELODIC CONTOUR

Create a small visualization:

ASCENDING

DESCENDING

ARCH

VALLEY

WAVE

STATIC

This should eventually be populated from backend analysis.

Do not hard-code analysis results.

---

# SECTION COMPARISON

Create:

SectionCompare

Allow:

Verse 1 vs Chorus

Verse 2 vs Chorus

Bridge vs Chorus

Display:

melodic range

rhythmic density

lyric density

rhyme pattern

chord progression

repetition

hook candidates

when backend analysis is available.

Example:

              VERSE      CHORUS

Range 8 st 14 st

Density 42% 67%

Rhyme ABAB AABB

Hook — ✓

The UI should explain differences, not judge them.

---

# INSIGHT OVERLAYS

Backend analysis provides insights.

Display them directly in musical context.

Do not create only a generic analysis dashboard.

Example:

A lyric insight should appear near the lyric.

A melody insight should appear near the note.

A chord insight should appear near the chord.

A structural insight should appear near the section.

This creates contextual intelligence.

---

# INSIGHT EXAMPLE

Instead of:

"Prosody Score: 78"

display:

"Possible prosodic mismatch"

with an inline marker.

Click:

"rain"

Show:

"‘rain’ is a stressed syllable and receives the longest note in this phrase."

Then:

"Strong musical emphasis."

This is much more useful.

---

# WHY DOES THIS WORK?

Create a contextual:

"Why?"

interaction.

Example:

Why is this chord suggested?

→ Shares two tones with previous chord.
→ Common transition in this harmonic context.
→ Creates moderate tension.
→ Resolves naturally to the current tonic.

This is the educational layer.

---

# SONG MAP ANALYSIS

When backend analysis is available, visualize:

Melodic range

Rhythmic density

Energy

Harmonic movement

Lyric density

Hook locations

Use compact visualizations.

Do not create giant dashboard charts.

---

# FOCUS MODE

Create a distraction-free writing mode.

Hide:

- sidebars
- comments
- navigation
- analysis panels

Keep:

- song title
- lyrics
- optional chords
- minimal playback

Keyboard shortcut:

Cmd/Ctrl + Shift + F

Focus mode should feel like writing music late at night.

---

# PERFORMANCE MODE

Create a rehearsal/performance view.

Show:

Song title

Key

Tempo

Chords

Lyrics

Optional notation

Large readable typography.

Minimal controls.

Example:

Midnight Rain

A minor · 92 BPM

Am F C G

I waited for you in the rain

This should work well on a laptop/tablet.

---

# THEORY MODE

Create a dedicated theory visualization mode.

Example:

A MINOR

i ii° III iv v VI VII

Am Bdim C Dm Em F G

Clicking a chord:

- highlights notes
- shows function
- explains relationship

Do not create textbook-like pages.

Theory should remain contextual.

---

# IDEA INBOX

Create a musical idea capture area.

Ideas have types:

LYRIC

MELODY

RHYTHM

CHORD

RIFF

VOICE

CONCEPT

REFERENCE

The UI should make quick capture extremely fast.

Example:

- New idea

[🎙 Voice]
[📝 Lyric]
[🎵 Melody]
[🎸 Chord]
[💭 Concept]

This is not a generic notes database.

---

# IDEA CARDS

Each idea should contain:

type

title

content

optional audio

optional musical data

createdAt

associated song

associated section

The user should be able to attach an idea to a song section.

---

# EXPLORE MODE

Do NOT build a generic AI chat.

Instead create contextual exploration.

Example:

EXPLORE THIS CHORUS

[Make it bigger]

[Make it darker]

[More tension]

[Simplify melody]

[Find alternate chord]

[Strengthen hook]

These actions should eventually call backend intelligence.

For now create the interaction architecture without fake responses.

---

# VARIATIONS

Support musical experimentation without destroying the original.

Example:

Original

Variation A

Variation B

Variation C

Each variation can represent:

lyrics

melody

chords

or a combination.

Actions:

Apply

Preview

Compare

Discard

Keep original untouched until explicit user action.

---

# VERSION UI

Integrate with the backend's revision system.

Provide:

Current

Previous

Compare

Restore

Create variation

Do not make version control feel like Git.

It should feel like:

"Try this idea."

---

# PLAYBACK

Create a persistent transport.

Show:

Play

Pause

Stop

Previous section

Next section

BPM

Key

Time signature

Loop

Current measure

Playhead

Playback must be synchronized with:

notation

lyrics

chords

piano roll

section navigator

analysis markers

---

# MUSICAL CLOCK

Use a canonical musical clock.

Avoid independently calculating timing in every component.

Central playback state should expose:

currentTick

currentMeasure

currentBeat

currentTime

isPlaying

tempo

loopStart

loopEnd

All musical components consume this state.

---

# AUDIO ARCHITECTURE

Use Web Audio APIs where appropriate.

Do not put expensive audio processing on the main UI thread.

Audio processing that requires custom processing should use AudioWorklet where appropriate.

Do not introduce a full audio engine unnecessarily.

The first goal is:

accurate playback

preview

synchronization

not full DAW functionality.

---

# MIDI ARCHITECTURE

Prepare for future MIDI support.

Create:

MidiService

with capability detection.

The app must still function perfectly if MIDI is unavailable.

Do not make MIDI a hard dependency.

---

# KEYBOARD COMMAND SYSTEM

Implement a centralized command system.

Examples:

Space
play/pause

ArrowLeft
move cursor

ArrowRight
move cursor

ArrowUp
raise pitch

ArrowDown
lower pitch

Cmd/Ctrl + Z
undo

Cmd/Ctrl + Shift + Z
redo

Cmd/Ctrl + K
command palette

M
melody mode

L
lyrics mode

C
chord mode

T
theory mode

F
focus mode

Avoid conflicts with normal text editing.

---

# COMMAND PALETTE

Create:

Song Command Palette

Commands:

Add lyric

Add note

Add chord

Add section

Change key

Change tempo

Transpose

Analyze lyrics

Analyze melody

Show theory

Compare sections

Create variation

Play from here

Export MusicXML

Export MIDI

---

# CONTEXTUAL RIGHT SIDEBAR

The right sidebar must be selection-aware.

Selecting a chord:

show chord inspector.

Selecting a note:

show note inspector.

Selecting lyric:

show lyric/syllable inspector.

Selecting section:

show section analysis.

Selecting nothing:

show useful song overview.

Do not fill the sidebar with unrelated application navigation.

---

# API INTEGRATION

The backend is implemented.

Use the existing API client.

Do NOT create:

fetch()

calls scattered throughout components.

Use:

src/api/

with domain-specific clients.

Example:

songsApi

lyricsApi

analysisApi

musicApi

versionsApi

commentsApi

Use typed responses.

Handle:

loading

error

empty

success

202 async analysis states

pagination

optimistic updates where safe

---

# BACKEND ANALYSIS INTEGRATION

Analysis APIs are asynchronous.

When analysis starts:

show:

Analyzing...

Do not freeze the editor.

Allow the user to continue editing if the backend model supports revision-based analysis.

When completed:

update analysis state.

Show contextual insights.

---

# ASYNC ANALYSIS UX

States:

IDLE

QUEUED

PROCESSING

COMPLETED

FAILED

For failed analysis:

"Analysis couldn't be completed."

[Retry]

Do not expose raw backend stack traces.

---

# ERROR HANDLING

Use a centralized error mapping.

Backend returns machine-readable error codes.

Frontend should use error codes rather than parsing error messages.

Example:

SONG_ACCESS_DENIED

SONG_NOT_FOUND

ANALYSIS_FAILED

VERSION_CONFLICT

Show human-readable UI messages.

---

# STATE ARCHITECTURE

Separate:

SongState

MusicState

PlaybackState

EditorState

SelectionState

AnalysisState

CollaborationState

UIState

Do not create one giant global store.

Music state must not depend on component layout.

---

# PERFORMANCE

The musical editor can become large.

Plan for:

virtualized lists where necessary

memoized notation rendering

incremental rendering

debounced persistence

efficient selection state

stable callbacks

Web Workers for expensive non-audio calculations if necessary

Do not re-render the entire SongCanvas because one note changed.

---

# UNDO / REDO

Undo must be first-class.

Support:

lyrics

notes

chords

sections

alignment

notation edits

Do not implement separate unrelated undo stacks unless necessary.

Prefer command-based or transaction-based editing.

---

# AUTOSAVE

Autosave should be:

debounced

revision-aware

failure-safe

visible but unobtrusive.

Example:

Saved

Saving...

Offline

Save failed

Do not show a spinner permanently.

---

# OFFLINE-FIRST DIRECTION

Verse should eventually support offline songwriting.

Prepare abstractions for:

local persistence

pending mutations

sync

conflict handling

Do not fully implement an offline sync engine unless the existing architecture already supports it.

But do not make the frontend architecture fundamentally incompatible with offline editing.

---

# COLLABORATION

Do not rebuild realtime collaboration.

Consume existing backend realtime infrastructure.

The UI should eventually support:

presence

cursors

selection

typing

section changes

comments

analysis completion

Use collaboration state independently from musical state.

---

# ACCESSIBILITY

Music applications often become visually dense.

Maintain:

keyboard navigation

ARIA labels

focus management

screen-reader-friendly controls

sufficient contrast

reduced motion

large click targets

Do not make the musical UI inaccessible.

---

# RESPONSIVE DESIGN

Desktop:

full SongCanvas

notation

piano roll

sidebar

timeline

Mobile:

lyrics

idea capture

playback

chords

rehearsal mode

comments

quick recording

Do not force the full desktop composition interface into mobile.

---

# COMPONENT ARCHITECTURE

Prefer:

features over pages.

Example:

src/features/

songs/

lyrics/

notation/

melody/

harmony/

rhythm/

analysis/

ideas/

playback/

collaboration/

Each feature should contain:

components

hooks

state

types

api

tests

where appropriate.

---

# MUSIC ENGINE

Create a small domain-level music utility layer.

Examples:

pitchToMidi

midiToPitch

transposeNote

calculateInterval

getScaleDegree

getChordTones

calculateMeasurePosition

ticksToBeats

beatsToTicks

snapToGrid

calculateMelodicContour

Do not put music calculations inside React components.

---

# MUSIC THEORY ENGINE

Create:

src/music/theory/

Support:

keys

scales

intervals

chords

roman numerals

scale degrees

transposition

harmonic function

The implementation must be deterministic and unit-tested.

---

# NOTATION ENGINE

Create:

src/music/notation/

Keep rendering implementation isolated.

Example:

NotationRenderer

NotationDocumentAdapter

MusicXmlAdapter

Do not let VexFlow/Verovio APIs leak throughout the application.

---

# VISUALIZATION ENGINE

Create reusable musical visualizations:

MelodicContour

PitchRange

RhythmDensity

SectionTimeline

EnergyCurve

ChordTimeline

Do not create generic chart dashboards.

These are musical visualizations.

---

# TESTING

Add tests for:

music theory utilities

pitch conversion

interval calculation

transposition

scale degree calculation

chord parsing

timing conversion

snap-to-grid

lyric syllable mapping

lyric-note alignment

selection behavior

undo/redo

playback clock

analysis rendering

API clients

error states

keyboard commands

---

# VISUAL REGRESSION

For important components add visual tests where the existing test infrastructure allows:

SongCanvas

Notation

PianoRoll

ChordBar

LyricsEditor

SongMap

TheoryPanel

PlaybackBar

---

# DO NOT

Do NOT:

- rebuild the backend
- invent fake API responses
- create fake AI features
- build a generic chat interface
- build a generic document editor
- turn the application into a DAW
- implement notation engraving from scratch
- use Unicode characters as a substitute for proper notation rendering
- couple React components directly to VexFlow/Verovio internals
- put all state into one store
- hard-code musical theory inside UI components
- hard-code backend URLs
- duplicate API types unnecessarily
- automatically rewrite user lyrics
- overwrite musical content without explicit user action
- use arbitrary "song quality scores"
- overwhelm users with music theory
- add features just because they sound impressive

---

# IMPLEMENTATION ORDER

Phase 1

AUDIT + DESIGN SYSTEM

- audit existing frontend
- typography
- color tokens
- spacing
- icons
- musical UI primitives
- command system foundation

Phase 2

SONG CANVAS

- timeline
- sections
- lyrics
- chords
- notation
- playback
- selection

Phase 3

MUSIC EDITING

- note editing
- piano roll
- chord editing
- key
- tempo
- time signature
- transposition

Phase 4

THEORY

- theory mode
- chord inspector
- scale inspector
- interval inspector
- scale degrees
- harmonic function

Phase 5

INTELLIGENCE

- analysis states
- insights
- contextual overlays
- section comparison
- song map

Phase 6

EXPLORATION

- variations
- chord suggestions
- contextual suggestions
- compare/apply/discard

Phase 7

AUDIO

- synchronized playback
- waveform
- voice memo
- MIDI capability detection

Phase 8

COLLABORATION

- presence
- cursors
- comments
- realtime musical editing

---

# DEFINITION OF DONE

The frontend should:

[ ] feel like a serious music application

[ ] no longer feel like a generic SaaS dashboard

[ ] have a coherent musical design system

[ ] use proper typography

[ ] use proper music notation rendering

[ ] have a central SongCanvas

[ ] display lyrics and music together

[ ] display chords

[ ] display sections

[ ] have musical timeline

[ ] support playback synchronization

[ ] have contextual selection inspector

[ ] support Theory Mode

[ ] support chord inspection

[ ] support note inspection

[ ] support musical visualization

[ ] support backend analysis states

[ ] show insights contextually

[ ] support section comparison

[ ] support Song Map

[ ] have Focus Mode

[ ] have Performance Mode

[ ] have Idea Inbox

[ ] have contextual Explore UI architecture

[ ] have variation/version UI

[ ] use existing backend APIs

[ ] have typed API integration

[ ] have robust loading/error/empty states

[ ] have keyboard shortcuts

[ ] have undo/redo

[ ] have autosave

[ ] remain responsive

[ ] avoid unnecessary re-renders

[ ] have tests for music logic

[ ] have tests for critical UI

[ ] preserve existing working functionality

[ ] contain no fake backend implementations

[ ] contain no hardcoded production API URLs

[ ] contain no placeholder TODO implementations

---

# FINAL PRODUCT TEST

Open a song.

The user should be able to:

1. See the song structure.

2. Read lyrics.

3. See chords.

4. See musical notation.

5. Play the song.

6. See the playhead move through notation and lyrics.

7. Select a chord and understand its musical function.

8. Select a note and understand its relationship to the key/chord.

9. Toggle Theory Mode.

10. Compare Verse and Chorus.

11. See backend-generated songwriting insights.

12. Create a variation without destroying the original.

13. Focus only on writing lyrics.

14. Switch into rehearsal/performance mode.

15. Capture a new musical idea.

The result should feel like:

A musical instrument disguised as software.

Not:

A document editor with music features added to it.
