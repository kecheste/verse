The new goal for Verse

I would define it this way:

Verse is a musical problem-solving environment for songwriters.

It helps a musician go from an idea → lyrics → melody → harmony → structure → arrangement → revision, while continuously showing the relationships between those things.

The important word is relationships.

A lyric shouldn't just be text.

A note shouldn't just be a note.

A chord shouldn't just be a chord.

The system should understand:

LYRIC
↓
SYLLABLE
↓
NOTE
↓
RHYTHM
↓
CHORD
↓
HARMONIC FUNCTION
↓
SECTION
↓
SONG STRUCTURE

That is what can make Verse substantially different.

The problems Verse should solve

Before giving the agent the implementation prompt, I want to establish the product requirements.

Problem 1 — "I have an idea but don't know where to start"

Solution:

Idea Capture

Users should be able to capture:

lyric fragment
melody
chord progression
rhythm
voice memo
guitar riff
piano idea
theme
emotion
song title
reference song
structural idea

And then convert that idea into a song.

Problem 2 — "I have lyrics but they don't sing well"

This is a major opportunity.

Verse should analyze:

Prosody

For every syllable:

stress
pitch
duration
rhythmic position
relationship to beat
relationship to chord
melodic emphasis

For example:

I WAITED FOR YOU IN THE RAIN
↑ ↑
stress stress

        ♪ ♪ ♪   ♩   ─────

Then Verse can say:

"The word rain is emphasized by pitch, duration and beat position."

Or:

"This syllable is metrically weak but receives a strong melodic accent."

That is a real songwriting problem.

Problem 3 — "My lyrics don't fit my melody"

This should be a first-class workflow.

Users should be able to attach lyrics to individual notes.

Not merely:

lyrics:
"I waited for you"

but:

I wait ed for you
♪ ♪ ♪ ♩ ♩
C4 D4 E4 E4 G4

And support:

One syllable → one note
I wait for
♪ ♪ ♪
One syllable → multiple notes
love
♪ ♪ ♪
Multiple syllables → phrase
I / will / re / mem / ber
♪ ♪ ♪ ♪ ♪
Empty notes
I waited [rest] for you

This is already something Hookpad does well, including automatic syllabification, custom syllable separation and skipped notes.

Verse needs to go further by making the alignment editable, inspectable and analytically useful.

Problem 4 — "I don't know why this melody sounds wrong"

Give the musician a Melody Doctor.

Not:

Melody score: 73/100

That's meaningless.

Instead:

MELODY CHECK

✓ Mostly in key

✓ Strong chord-tone usage

⚠ Large leap here
+9 semitones

⚠ Repeated rhythm
6 consecutive attacks

💡 Consider resolving this note downward

✓ Chorus has greater melodic range

The user can click each issue.

Problem 5 — "My chorus doesn't feel bigger"

This is another real songwriting problem.

Verse should compare:

VERSE CHORUS

Range
8 semitones 15 semitones

Register
low higher

Rhythm density
42% 68%

Harmony
stable more movement

Lyric repetition
low high

Contour
flat rising

Then:

"Your chorus currently has only a 2-semitone range increase over Verse 1."

That is actionable.

Problem 6 — "My song feels repetitive"

Create:

Repetition Analyzer

Show:

CHORD REPETITION
██████████████░

MELODIC REPETITION
████████████░░░

RHYTHMIC REPETITION
███████████░░░░

LYRIC REPETITION
███████████████

But don't judge repetition as bad.

Explain it:

"The chorus repeats the same melodic motif 4 times."

Then:

Keep repetition
or
Introduce variation

This distinction matters because repetition is often exactly what makes a hook memorable.

Problem 7 — "My song has no memorable hook"

Create:

Hook Finder

Analyze potential hooks based on things such as:

repetition
melodic distinctiveness
rhythmic distinctiveness
lyric repetition
register
duration
phrase position
chorus placement

Then show:

POTENTIAL HOOKS

1. "come back home"
   ██████████

2. "I remember"
   ████████

3. melodic phrase
   ███████

Not:

"This is definitely your hook."

Instead:

"Potential hook candidate."

Problem 8 — "I don't know what chord should come next"

This is where we can compete with Hookpad conceptually.

Hookpad already has Magic Chord, popular progressions, chord compatibility, borrowed chords and secondary chords.

Verse should eventually provide:

NEXT CHORD

Current:
Am

Suggestions:

F
VI
stable / warm

C
III
open / brighter

E
V
strong tension

Bb
borrowed
unexpected / darker

But the important part:

Explain every suggestion.

Not:

AI generated F.

Instead:

F major

Shares two tones with Am.

Diatonic VI in A minor.

Creates low harmonic tension.

Good if you want to maintain the reflective character.

That teaches the musician.

Problem 9 — "I want something unexpected"

Add:

Harmonic Explorer

Modes:

Safe
Interesting
Unexpected
Experimental

For example:

SAFE

Am → F → C → G

INTERESTING

Am → Dm → F → E

UNEXPECTED

Am → Bb → F → E

Again, each suggestion explains why.

Problem 10 — "I don't understand music theory"

This should be solved contextually.

Click:

Dm

and show:

D MINOR

Key:
C major

Roman numeral:
ii

Function:
Predominant

Notes:
D F A

Common movements:
ii → V
ii → IV
ii → vii°

Then:

Hear it

Explain it

Show on keyboard

Show on staff

Show scale

Theory becomes interactive rather than a textbook.

Problem 11 — "I can hear the melody but can't write it"

This is huge.

Eventually:

Hum → Melody
🎙 Record

    ↓

Pitch detection

    ↓

Rhythm detection

    ↓

Quantization

    ↓

Notation

    ↓

Lyrics alignment

This should be part of the architecture even if the backend capability comes later.

Problem 12 — "I can play it but can't notate it"

Support:

MIDI input

MuseScore supports MIDI keyboard input and MusicXML/MIDI interoperability, while Hookpad supports MIDI entry and realtime recording.

Verse should eventually support:

Connect MIDI keyboard
↓
Play
↓
Record
↓
Quantize
↓
Notation
Problem 13 — "I want to hear what I wrote"

Everything should be playable.

Click:

Chord

→ hear chord.

Click:

Melody

→ hear melody.

Select:

Section

→ play section.

Select:

Syllable

→ play corresponding musical phrase.

Soundslice demonstrates how powerful synchronized notation/audio navigation can be.

Problem 14 — "I need to practice this song"

Create:

Rehearsal Mode
MIDNIGHT RAIN

A minor
92 BPM

Am F C G

I waited for you in the rain

        ▶

Options:

loop section
slow down
metronome
count-in
transpose
hide/show lyrics
hide/show chords
hide/show notation
Problem 15 — "I need to change key"

This must be painless.

C major
↓
Transpose
↓
D major

Everything updates:

notes
chords
notation
lyrics alignment
MIDI
playback

MuseScore's current tooling demonstrates how important robust transposition and continuous score workflows are in serious notation software.

Problem 16 — "I need to see the whole song"

Create:

SONG MAP
INTRO
████

VERSE 1
████████

PRE
████

CHORUS
██████████

VERSE 2
████████

BRIDGE
██████

FINAL CHORUS
████████████

Overlay:

energy
range
density
harmonic tension
lyrical density

This becomes the visual "architecture" of the song.

Problem 17 — "I don't know what to change"

Create:

SONG HEALTH / REVIEW

Not a score.

A list:

SONG REVIEW

✓ Strong chorus repetition

✓ Clear tonal center

⚠ Verse and chorus have similar melodic ranges

⚠ Bridge introduces little harmonic contrast

💡 Consider increasing melodic register in final chorus

💡 Bridge could introduce harmonic contrast

✓ Final chorus has strongest lyric repetition

Every item should link directly to the relevant location.

Problem 18 — "I want to experiment without ruining my song"

Create:

Musical Branching
CURRENT

├── Chorus variation A
├── Chorus variation B
└── Chorus variation C

Each variation can change:

lyrics
melody
harmony
rhythm
section

Then:

Preview
Compare
Apply
Discard
Keep as version

This should feel like exploring musical ideas, not Git.

Problem 19 — "I have too many ideas"

Create:

IDEA VAULT

Every idea has:

TYPE
TITLE
CONTENT
AUDIO
MUSICAL DATA
SONG
SECTION
TAGS
MOOD
KEY
TEMPO
CREATED

Types:

lyric
melody
chord
rhythm
riff
voice memo
concept
title
reference

Allow drag/drop:

Idea Vault
↓
Song
↓
Section
Problem 20 — "I don't know what my song is about"

This comes directly from the lyric-writing research.

Create:

SONG CONCEPT

Before writing:

Theme

Emotion

Point of view

Narrator

Conflict

Desired feeling

Imagery

Key phrases

Words to avoid

References

Then Verse can keep these as creative constraints.

The AI should use them as context rather than blindly generating lyrics.

The four-stage workflow identified in the CoLyricist research—theme setting, ideation, drafting and melody fitting—should inform the UX rather than treating lyric writing as one giant text box.

Problem 21 — "I need help with a specific line"

Select:

I walked away from you

Contextual tools:

Improve imagery

Find rhyme

Find slant rhyme

Change syllable count

Make more conversational

Make more poetic

Make darker

Make simpler

Fit melody

Keep meaning

Generate alternatives

Critically:

Never replace the original automatically.

Show alternatives:

Original

Alternative A

Alternative B

Alternative C

User chooses.

Problem 22 — "The rhyme works but sounds cheap"

Create:

Rhyme Assistant

Classify:

perfect rhyme
slant rhyme
internal rhyme
multisyllabic rhyme
vowel rhyme
consonant rhyme

And show:

RAIN

perfect:
pain
train
chain

slant:
name
fade
way

internal:
...

But prioritize semantic quality.

Don't just generate rhyme-dictionary garbage.

Problem 23 — "The line has too many/few syllables"

Create:

Syllable Fit
Target:
8 syllables

Current:
11 syllables

Show:

-3 syllables needed

Then allow:

Shorten

Preserve meaning

Preserve rhyme

Preserve stress

This is much more useful than generic AI rewriting.

Problem 24 — "The lyric doesn't match the musical stress"

Show:

I WANTED YOU TO STAY

    ↓

Musical emphasis:

       WANTED
          ↓
          ↓
       weak beat

Then:

"The strongest lyrical stress falls on a metrically weak position."

Allow:

Move note
Move syllable
Change duration
Change word
Ignore

This is a genuinely musical editing workflow.

Problem 25 — "I want to learn while writing"

Every musical object should optionally expose:

What is this?

Why does it work?

What happens if I change it?

Show theory

Hear example

This turns Verse into a learning environment without turning it into a course platform.

USER PROFILE

The profile should become musically meaningful.

Include:

Identity
display name
username
avatar
bio
location
website
social links
Musician Profile
instruments
vocal range
genres
roles
skill level
songwriting experience
favorite keys
preferred notation
preferred chord notation
preferred solfege system
musical influences
Creative Preferences
writing style
preferred genres
lyric language
rhyme preference
theory depth
AI assistance level
suggestion aggressiveness
USER SETTINGS

Build a serious settings system.

Categories:

ACCOUNT

PROFILE

APPEARANCE

EDITOR

MUSIC

PLAYBACK

NOTATION

LYRICS

AI

COLLABORATION

PRIVACY

NOTIFICATIONS

DATA

KEYBOARD

ACCESSIBILITY

LANGUAGE

APPEARANCE SETTINGS

Support:

Theme:

System
Dark
Light

Accent:

Warm Amber
Cool Blue
Wine
Forest
Custom

Density:

Compact
Comfortable
Spacious

Reduce motion

High contrast

EDITOR SETTINGS

Allow:

default opening view

lyrics font size

notation size

piano roll height

grid density

snap-to-grid

default note duration

auto-save interval

show measure numbers

show chord symbols

show scale degrees

show beat grid

show analysis markers

MUSIC SETTINGS

Default:

key

scale

tempo

time signature

notation style

concert pitch

transposition

clef

instrument

MIDI settings

NOTATION SETTINGS

Allow:

notation theme

staff size

show/hide:

key signature
time signature
clef
measure numbers
chord symbols
lyrics
dynamics
articulations

Continuous score

Paged score

LYRICS SETTINGS

Allow:

automatic syllabification

custom syllable separator

auto-fit suggestions

rhyme assistance

stress analysis

show syllable boundaries

show syllable count

show rhyme markers

AI SETTINGS

This should be much more powerful.

Allow users to control:

AI assistance:

Off
Minimal
Balanced
Proactive

Suggestion frequency:

Low
Medium
High

Allow AI to:

✓ analyze lyrics

✓ analyze melody

✓ suggest chords

✓ suggest rhymes

✓ suggest rewrites

✓ detect prosody issues

✓ suggest structure

✓ generate variations

Each should be independently controllable.

Also:

"Never automatically modify my work"

should be ON by default.

AI CREATIVE CONTROL

Allow:

Creativity

Conservative ←→ Experimental

Preserve meaning

Preserve rhyme

Preserve syllable count

Preserve rhythm

Preserve melody

Preserve chord progression

These become constraints for AI suggestions.

PRIVACY

Users must control:

profile visibility

song visibility

public songs

collaborator access

AI analysis permissions

data usage

analytics

public profile indexing

comments

activity visibility

COLLABORATION SETTINGS

Allow:

who can invite

who can edit

who can comment

who can suggest

who can view

link sharing

guest access

presence visibility

NOTIFICATIONS

Granular controls:

song comments

mentions

collaboration invites

song changes

version changes

analysis completed

AI suggestions

weekly summary

DATA SETTINGS

Provide:

export account data

export songs

export MusicXML

export MIDI

export lyrics

export audio

download project

delete project

delete account

RESPONSIVENESS

The application must not merely "shrink" on mobile.

Create responsive experiences.

Desktop:

full composition environment.

Tablet:

composition + collapsible inspector.

Mobile:

focused songwriting/rehearsal/capture.

Mobile must support:

lyrics
chords
playback
section navigation
idea capture
voice memo
comments
quick editing

The full notation/piano-roll workspace can use a dedicated compact mode.

ACCESSIBILITY

Support:

keyboard navigation

screen readers

ARIA labels

focus states

reduced motion

high contrast

touch targets

text scaling

color-independent information

Do not communicate musical meaning through color alone.

PERFORMANCE

The SongCanvas is potentially expensive.

Implement:

virtualization where necessary

memoization

incremental rendering

isolated state updates

debounced saves

lazy-loaded notation engine

lazy-loaded audio engine

Web Workers for expensive analysis if appropriate

Do not rerender the entire song when one lyric changes.

ARCHITECTURE

Use domain-driven frontend organization.

Example:

src/

features/

songs/

lyrics/

melody/

harmony/

rhythm/

notation/

analysis/

ideas/

playback/

rehearsal/

collaboration/

profile/

settings/

music-theory/

api/

stores/

components/

music/

ui/

hooks/

lib/

music/

theory/

notation/

audio/

MUSIC DOMAIN MODEL

The frontend must have a canonical musical representation.

At minimum:

Song

Section

Measure

Beat

Note

Rest

Chord

LyricLine

Syllable

LyricNoteAlignment

Tempo

TimeSignature

KeySignature

Track

Analysis

Insight

Variation

Revision

Do not treat lyrics as independent text once musical alignment exists.

CRITICAL: LYRICS + MUSIC RELATIONSHIP

This is mandatory.

The UI must allow:

Lyric syllable
↕
Musical note
↕
Beat
↕
Chord
↕
Measure
↕
Section

Clicking any one should reveal the related objects.

Example:

Click:

"rain"

show:

Syllable:
rain

Note:
G4

Duration:
1/2

Beat:
4

Chord:
Am

Scale degree:
3

Stress:
strong

Musical role:
peak

This relationship is central to Verse.

MULTI-VIEW EDITOR

Implement synchronized views:

LYRICS

LEAD SHEET

NOTATION

PIANO ROLL

CHORDS

ANALYSIS

SONG MAP

The same underlying musical state drives every view.

Do not duplicate song data per view.

VIEW MODES

Allow:

Lyrics

Lead Sheet

Score

Piano Roll

Chord Chart

Analysis

Performance

Focus

Views should be switchable without losing selection or playback position.

EXPORT

Prepare UI for:

MusicXML

MIDI

PDF score

PDF lead sheet

Lyrics

Chord chart

Audio

Project backup

MuseScore's ecosystem demonstrates how important MusicXML/MIDI interoperability is for serious music workflows.

QUALITY BAR

Do not consider the task complete because:

components compile
pages exist
buttons exist
placeholders render
cards look nice

The feature must solve the underlying musician problem.

Every feature must answer:

"What problem does this solve?"

"Where is the user's work?"

"How does this reduce friction?"

"How does this help the musician make a better decision?"

IMPORTANT

Do not build fake intelligence.

If an API does not exist:

create the frontend architecture and clearly document the missing backend capability.

Do not invent fake suggestions and present them as real AI.

Do not hardcode analysis results.

PRODUCT QUALITY TEST

The following scenario must feel natural:

A songwriter opens Verse.

They create:

"Midnight Rain"

They define:

Theme:
loss and memory

Mood:
melancholic

Key:
A minor

Tempo:
92 BPM

They write:

"I waited for you in the rain"

They enter a melody.

Verse automatically represents:

lyrics +
syllables +
notes +
rhythm +
chords

The songwriter clicks "rain".

Verse shows:

the syllable

the note

the duration

the beat

the chord

the scale degree

the stress

Then the songwriter asks:

"Why does this line feel weak?"

Verse highlights:

prosody

melodic contour

rhythmic placement

harmonic relationship

The songwriter tries an alternative.

Verse creates:

Variation A

without destroying the original.

They compare the two.

Then they play the chorus.

Verse shows:

notation

lyrics

chords

playhead

section

analysis

in perfect synchronization.

That is the experience we are building.

FINAL PRINCIPLE

Verse should not try to replace:

MuseScore

Ableton

Logic

BandLab

Hookpad

a DAW

or a lyric notebook.

Instead:

Verse should sit at the intersection of them.

Notation software understands notation.

DAWs understand production.

Lyric tools understand text.

Chord tools understand harmony.

AI tools understand generation.

Verse should understand the CONNECTION between these things.

That is the product.

Build the frontend toward that end state.
First produce:
docs/
product-problem-map.md
competitive-analysis.md
frontend-gap-analysis.md
music-domain-model.md
interaction-model.md
responsive-strategy.md
settings-strategy.md
implementation-plan.md
