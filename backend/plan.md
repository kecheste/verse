# VERSE BACKEND — INTELLIGENCE & PRODUCTION IMPROVEMENT

You are a senior backend engineer, software architect, music-technology engineer, and API designer.

You are working on Verse.

Verse is a collaborative songwriting platform.

The core backend is already implemented.

DO NOT rebuild the backend.

DO NOT randomly introduce new product features.

DO NOT rewrite working modules just for stylistic reasons.

Your task is to inspect the existing backend and improve it substantially in the following areas:

1. Production quality
2. API architecture
3. External API client infrastructure
4. Bruno API development/testing environment
5. Song/lyric domain modeling
6. Musical intelligence infrastructure
7. Lyric quality analysis
8. Lyric–melody relationship analysis
9. Music notation readiness
10. Developer experience
11. Observability
12. Testing
13. API consistency
14. Security
15. Performance

The goal is to make Verse substantially more useful to songwriters without turning the backend into an uncontrolled AI feature factory.

---

# 1. FIRST: INSPECT THE EXISTING SYSTEM

Before changing anything:

- inspect the repository
- inspect package.json
- inspect NestJS modules
- inspect database schemas
- inspect controllers
- inspect services
- inspect repositories
- inspect DTOs
- inspect guards
- inspect authentication
- inspect authorization
- inspect Redis
- inspect BullMQ
- inspect storage
- inspect tests
- inspect Docker
- inspect environment configuration
- inspect Swagger
- inspect existing API conventions

Do NOT assume the previous architecture is exactly as documented.

The repository is the source of truth.

Create:

docs/backend-audit.md

Document:

- current architecture
- existing strengths
- architectural problems
- security problems
- duplicated logic
- missing abstractions
- API inconsistencies
- database issues
- missing indexes
- testing gaps
- performance risks
- production risks

Then implement improvements.

---

# 2. CORE PRINCIPLE

Verse should not become:

"ChatGPT but for songwriting."

That is not the product.

The product should help a songwriter:

- think
- experiment
- understand
- refine
- compare
- discover
- hear relationships between lyrics and music
- preserve creative ownership

AI should be an assistant, not the author.

The backend should therefore prioritize:

ANALYSIS

FEEDBACK

EXPLANATION

ALTERNATIVES

STRUCTURE

MUSICAL CONTEXT

rather than blindly generating finished songs.

---

# 3. SONGWRITING RESEARCH FOUNDATION

Research around songwriting assistance shows that songwriting workflows commonly involve:

1. Theme setting
2. Ideation
3. Drafting
4. Melody fitting

Design the backend so these stages can eventually be supported explicitly.

Do not force users into a single workflow.

A songwriter may start with:

- lyrics
- melody
- chords
- rhythm
- a title
- a concept
- a voice memo
- a musical motif

The data model should support all of these entry points.

---

# 4. THE NEW DIRECTION

Introduce a backend capability called:

## Song Intelligence

This is NOT a standalone social/product feature.

It is an intelligence layer over existing Verse resources.

It should analyze existing:

- songs
- lyrics
- sections
- melodies
- chords
- notation
- versions

and return useful musical/lyrical observations.

Architecture:

Song
↓
Song Intelligence
↓
┌──────────────────────────────┐
│ Lyric Analysis │
│ Prosody Analysis │
│ Structure Analysis │
│ Rhyme Analysis │
│ Repetition Analysis │
│ Hook Analysis │
│ Melody Analysis │
│ Harmony Analysis │
│ Lyric-Melody Alignment │
│ Song Form Analysis │
└──────────────────────────────┘
↓
Insights
↓
Frontend

The system should explain findings.

Do not produce arbitrary scores without explaining what they mean.

---

# 5. IMPORTANT: ANALYSIS VS GENERATION

Separate these concepts.

Analysis:

"Your chorus introduces a new melodic contour but your lyric stress pattern remains almost identical to the verse."

Generation:

"Here is a new chorus."

The first should be the initial priority.

Generation may be added later through a separate AI provider abstraction.

Do not mix the two.

---

# 6. SONG INTELLIGENCE ARCHITECTURE

Create a module:

modules/song-intelligence

Structure:

song-intelligence/
├── application/
│ ├── services/
│ ├── commands/
│ └── queries/
│
├── domain/
│ ├── entities/
│ ├── value-objects/
│ ├── analyzers/
│ └── repositories/
│
├── infrastructure/
│ ├── analyzers/
│ ├── persistence/
│ └── ai/
│
├── http/
│ ├── controllers/
│ └── dto/
│
└── song-intelligence.module.ts

Do not make the intelligence module depend directly on MongoDB.

---

# 7. ANALYZER INTERFACE

Create a generic analyzer abstraction.

Example:

interface SongAnalyzer<TInput, TResult> {
analyze(input: TInput): Promise<TResult>;
}

Then implement analyzers independently.

Examples:

LyricAnalyzer

ProsodyAnalyzer

RhymeAnalyzer

StructureAnalyzer

RepetitionAnalyzer

HookAnalyzer

MelodyAnalyzer

HarmonyAnalyzer

LyricMelodyAnalyzer

Do not create one 2,000-line SongAnalysisService.

Each analyzer should have one responsibility.

---

# 8. ANALYSIS PIPELINE

Create a pipeline capable of running multiple analyzers.

Example:

Song
↓
Normalize
↓
Extract structure
↓
Analyze lyrics
↓
Analyze prosody
↓
Analyze musical structure
↓
Analyze lyric/melody relationship
↓
Generate insights
↓
Persist analysis result

The pipeline should be extensible.

New analyzers should not require modifying the entire system.

---

# 9. ANALYSIS VERSIONING

This is extremely important.

Every analysis result must contain:

analysisId

songId

versionId

analyzerVersion

modelVersion

createdAt

status

Do not overwrite historical analysis results.

Example:

{
"analyzer": "prosody",
"analyzerVersion": "1.0.0",
"songVersion": 12
}

This allows the analysis engine to evolve without invalidating historical results.

---

# 10. ASYNC ANALYSIS

Do not run expensive analysis synchronously inside HTTP requests.

Use BullMQ.

Create:

song-analysis

queue.

Example:

POST /api/v1/songs/:songId/analyze

Response:

202 Accepted

{
"data": {
"analysisId": "...",
"status": "QUEUED"
}
}

Worker:

song-analysis-worker

Flow:

HTTP
↓
create analysis job
↓
BullMQ
↓
worker
↓
analyzers
↓
persist results
↓
emit event
↓
optional realtime notification

---

# 11. ANALYSIS STATUS

Use:

QUEUED

PROCESSING

COMPLETED

FAILED

CANCELLED

Do not make the frontend guess whether analysis finished.

---

# 12. LYRIC ANALYSIS

Implement deterministic analysis before AI analysis.

The backend should be capable of extracting:

- word count
- character count
- line count
- section count
- average words per line
- average syllables per line
- vocabulary diversity
- repeated phrases
- repeated words
- line-length variation
- section-length variation
- rhyme candidates
- rhyme density
- internal rhyme candidates
- end-rhyme patterns
- approximate meter
- stressed/unstressed syllable information where language support exists

Do not pretend these are universal measures of lyric quality.

They are signals.

---

# 13. SYLLABLE ANALYSIS

Create:

SyllableAnalyzer

Input:

lyric text

Output:

{
"lineId": "...",
"syllables": [
{
"text": "something",
"syllableIndex": 0,
"stress": "PRIMARY"
}
]
}

Support a language abstraction.

Do NOT hard-code English assumptions into the core domain.

Example:

LanguageAnalyzer

EnglishLanguageAnalyzer

Future:

AmharicLanguageAnalyzer

ItalianLanguageAnalyzer

etc.

This is especially important because Verse should eventually be useful internationally.

---

# 14. PROSODY

Implement a ProsodyAnalyzer.

Prosody means the relationship between:

- linguistic stress
- syllable timing
- pitch
- rhythm
- phrase boundaries

The system should identify potential mismatches.

Example:

A strongly stressed syllable occurring on a weak rhythmic position.

Or:

An unstressed syllable being assigned a long/highly accented musical note.

The result should be:

{
"type": "PROSODIC_MISMATCH",
"severity": "LOW",
"lineId": "...",
"syllableIndex": 4,
"explanation": "...",
"suggestion": "..."
}

IMPORTANT:

Do not call every mismatch an error.

Songwriters deliberately violate prosody for expressive effect.

Use language such as:

"possible mismatch"

"potentially unusual"

"worth reviewing"

rather than:

"incorrect"

---

# 15. LYRIC-MELODY ALIGNMENT

This is one of the most important parts of the system.

Represent:

Lyric syllable
↓
Musical event

Example:

syllable:

"love"

maps to:

note:
C4

duration:
1 beat

stress:
PRIMARY

The alignment model must support:

- one syllable → one note
- one syllable → multiple notes
- multiple syllables → melisma
- rests
- pickup notes
- tied notes

Do NOT assume:

one word = one note.

That assumption is musically incorrect.

---

# 16. MUSICAL PROSODY ANALYSIS

Compare:

language stress

with:

melodic emphasis.

Potential signals:

- pitch
- duration
- onset
- rhythmic position
- phrase position
- accent
- note density

Return observations.

Example:

"The stressed syllable 'fire' lands on the longest note of the phrase."

This is useful.

Another example:

"A weak syllable appears to carry a sustained note."

This may be intentional but deserves review.

---

# 17. SONG STRUCTURE ANALYSIS

Detect/represent:

INTRO

VERSE

PRE_CHORUS

CHORUS

POST_CHORUS

BRIDGE

OUTRO

INSTRUMENTAL

HOOK

Do not force every song into these structures.

Allow:

CUSTOM

Analyze:

- section order
- section length
- repeated sections
- contrast between sections
- lyrical repetition
- melodic repetition
- harmonic repetition

---

# 18. HOOK ANALYSIS

Do NOT define a hook merely as:

"the chorus."

A hook can be:

- lyrical
- melodic
- rhythmic
- harmonic
- instrumental

Analyze potential hook candidates.

Signals:

- repetition
- phrase brevity
- memorable contour
- repeated title
- rhythmic distinctiveness
- placement
- contrast

Return:

{
"candidate": "...",
"type": "LYRIC",
"confidence": 0.71,
"reasons": [...]
}

Never claim:

"This is definitely the hook."

Say:

"Potential hook candidate."

---

# 19. RHYME ANALYSIS

Implement rhyme analysis as a pluggable language service.

Support:

Perfect rhyme

Near rhyme

Assonance

Consonance

Internal rhyme

End rhyme

Do not evaluate rhyme purely using spelling.

Phonetic representation is preferred.

Create:

PhoneticAnalyzer

RhymeAnalyzer

The system should eventually use phonemes rather than raw text similarity.

---

# 20. RHYME SCHEMES

Detect patterns such as:

AAAA

ABAB

AABB

ABCB

etc.

Return:

{
"sectionId": "...",
"scheme": "ABAB",
"confidence": 0.82
}

Again:

Do not judge ABAB as better than AABB.

This is analysis, not taste.

---

# 21. REPETITION ANALYSIS

Analyze:

- repeated words
- repeated phrases
- repeated lines
- repeated chorus phrases
- title repetition

Distinguish between:

intentional repetition

and

possibly accidental repetition

Do not simply tell the songwriter:

"You repeat this word too much."

Instead:

"The word 'home' appears 11 times, primarily in the chorus."

The songwriter can decide whether that is good.

---

# 22. LYRIC QUALITY INSIGHTS

Do not create a generic:

"Lyric score: 74/100"

This is misleading.

Instead return multiple dimensions:

clarity

imagery

specificity

repetition

rhythmic consistency

rhyme density

section contrast

emotional language

cliche indicators

narrative progression

Each should have:

metric

evidence

explanation

confidence

The user should be able to understand WHY the system reached the observation.

---

# 23. AI ANALYSIS

Only after deterministic analysis is implemented should AI analysis be introduced.

Create:

AIProvider

interface.

Example:

interface AIProvider {
generate(...)
analyze(...)
}

Implement providers independently:

OpenAIProvider

AnthropicProvider

Future providers.

Never put provider-specific code inside SongIntelligenceService.

---

# 24. AI PROMPTS

AI prompts must be versioned.

Example:

prompts/
├── lyric-analysis/
│ ├── v1.md
│ └── v2.md
│
├── songwriting-feedback/
│ └── v1.md
│
└── melody-analysis/
└── v1.md

Store prompt version in analysis metadata.

---

# 25. AI SHOULD NOT REWRITE AUTOMATICALLY

Never silently modify a user's lyrics.

AI output should be advisory.

Example:

{
"type": "SUGGESTION",
"original": "...",
"alternatives": [
"...",
"..."
],
"reason": "..."
}

The user chooses.

---

# 26. AI CREATIVITY PRINCIPLE

Avoid optimizing purely for:

- grammatical correctness
- rhyme density
- predictable chord progressions
- semantic coherence

Great songwriting often involves deliberate ambiguity, tension, repetition, asymmetry, and rule-breaking.

The system should identify possibilities, not enforce formulas.

---

# 27. MUSICAL REPRESENTATION

Because the frontend will eventually support:

- staff notation
- piano roll
- chords
- guitar tabs
- melody editing

the backend must introduce a proper musical representation.

Do not store music as arbitrary JSON blobs.

Create a normalized symbolic music model.

At minimum:

Score

Part

Measure

Voice

Note

Rest

ChordSymbol

Tempo

TimeSignature

KeySignature

LyricSyllable

LyricNoteAlignment

---

# 28. NOTE MODEL

A note should contain enough information for symbolic analysis.

Example:

{
"pitch": {
"step": "C",
"alter": 0,
"octave": 4
},
"duration": {
"ticks": 480
},
"voice": 1,
"measure": 4,
"beat": 1,
"tie": null,
"articulation": null
}

Do not use only:

"C4"

because this loses rhythmic and structural information.

---

# 29. TIME REPRESENTATION

Use a canonical internal time representation.

Prefer integer ticks / rational musical duration rather than floating-point seconds for symbolic music.

Example:

PPQ = 480

Quarter note = 480 ticks

Half note = 960 ticks

Eighth note = 240 ticks

Avoid floating-point timing errors.

---

# 30. TEMPO

Store tempo separately from note duration.

A note's symbolic duration should not change simply because BPM changes.

Example:

quarter note

at:

80 BPM

and:

120 BPM

is still a quarter note.

---

# 31. KEY AND SCALE

Represent:

key

mode

tonic

scale

accidentals

Do not infer a key and treat it as absolute truth.

Key detection should return:

key

confidence

evidence

---

# 32. CHORD MODEL

Represent chords structurally.

Example:

{
"root": "C",
"quality": "MAJOR",
"extensions": [],
"bass": null
}

Support:

major

minor

diminished

augmented

sus2

sus4

7

maj7

min7

dim7

etc.

Do not limit the model to simple triads.

---

# 33. ROMAN NUMERAL ANALYSIS

Add optional harmonic analysis.

Example:

C → G → Am → F

could become:

I → V → vi → IV

Store:

detectedKey

romanNumeral

confidence

Do not claim one interpretation is universally correct.

Modal mixture and borrowed chords must be supported eventually.

---

# 34. MELODY ANALYSIS

Implement deterministic analysis for:

- pitch range
- average pitch
- contour
- interval distribution
- step/leap ratio
- repeated motifs
- note density
- phrase length
- highest note
- lowest note
- rhythmic density

Return observations.

Example:

"The chorus reaches the highest pitch of the song."

That is much more useful than:

"Melody score: 82."

---

# 35. MELODIC CONTOUR

Represent contour:

ASCENDING

DESCENDING

ARCH

VALLEY

WAVE

STATIC

MIXED

This can help the frontend visualize why sections feel different.

---

# 36. MOTIF DETECTION

Detect repeated melodic fragments.

A motif may recur:

- exactly
- transposed
- rhythmically transformed
- partially transformed

Do not require exact pitch equality.

Use interval-based representations where appropriate.

---

# 37. HARMONIC ANALYSIS

Analyze:

- chord frequency
- progression
- key stability
- borrowed chords
- harmonic rhythm
- section-level chord differences

Return observations rather than simplistic scores.

Example:

"The chorus introduces a new harmonic progression while retaining the same tonic."

---

# 38. SECTION CONTRAST

One of the most useful songwriting insights should be:

How does the chorus differ from the verse?

Analyze:

lyrics

melody

range

rhythm

harmony

density

repetition

Example:

VERSE:
range = 8 semitones

CHORUS:
range = 14 semitones

Potential insight:

"The chorus expands the melodic range significantly compared with the verse."

This is a useful songwriting observation.

---

# 39. MUSIC NOTATION FORMAT

Use MusicXML as the interchange format.

Do not invent a proprietary XML notation format.

MusicXML is an open standard intended for exchanging digital sheet music between applications and is supported by a large ecosystem. :contentReference[oaicite:2]{index=2}

The internal representation can be optimized for Verse.

But provide adapters:

VerseScore
↕
MusicXML

Later:

VerseScore
↕
MIDI

Do not make MusicXML the internal database representation.

---

# 40. SCORE IMPORT/EXPORT

Create abstractions:

MusicNotationImporter

MusicNotationExporter

Initial implementation:

MusicXMLImporter

MusicXMLExporter

Future:

MidiImporter

MidiExporter

Do not implement every format now.

Make the architecture extensible.

---

# 41. MUSICXML VALIDATION

Validate imported MusicXML.

Never blindly trust uploaded notation files.

Check:

- schema validity
- file size
- malformed XML
- unsupported constructs
- resource exhaustion

Protect against XML attacks such as XXE.

---

# 42. MUSICAL DATA VERSIONING

Musical content must participate in song versioning.

A version may contain:

lyrics

score

chords

metadata

audio references

Do not create unrelated version systems for each subsystem.

Create a coherent song revision model.

---

# 43. SONG REVISION SNAPSHOT

Conceptually:

SongRevision

{
songId
revisionNumber
lyricState
musicalState
metadata
createdBy
createdAt
}

This will make:

comparison

restore

analysis

collaboration

much easier.

---

# 44. ANALYSIS CACHE

Analysis is deterministic for a given revision + analyzer version.

Therefore cache:

songRevisionId

analyzerVersion

inputHash

result

If the exact same input is analyzed again:

reuse the result.

This reduces unnecessary AI/API usage.

---

# 45. HASHING

Generate a deterministic hash of the analysis input.

Example:

SHA-256

Input should include:

normalized lyrics

musical representation

analysis configuration

analyzer version

Do not hash MongoDB object IDs as a substitute for content hashing.

---

# 46. EXTERNAL API CLIENT

Create a proper outbound API client infrastructure.

Do NOT allow modules to directly call:

fetch()

axios()

or third-party SDKs everywhere.

Create:

infrastructure/http

ApiClient

Example:

interface ApiClient {
get<T>(...)
post<T>(...)
put<T>(...)
patch<T>(...)
delete<T>(...)
}

Implement:

HttpApiClient

It must support:

- base URL
- timeout
- headers
- authentication
- retries
- exponential backoff
- abort/cancellation
- structured errors
- request IDs
- logging
- rate-limit handling

---

# 47. OUTBOUND API CLIENT SECURITY

Never log:

Authorization

API keys

tokens

secret headers

full request bodies if they contain sensitive information

Provide safe redaction.

---

# 48. RETRY POLICY

Do NOT retry every error.

Retry:

- network failures
- connection resets
- 408
- 429
- 502
- 503
- 504

Do NOT blindly retry:

- 400
- 401
- 403
- 404
- validation errors

Respect:

Retry-After

when available.

---

# 49. EXTERNAL PROVIDER ABSTRACTION

Create provider-specific clients.

Example:

external/
├── openai/
├── anthropic/
├── storage/
└── music-services/

Business logic should depend on:

AIProvider

not:

OpenAI SDK

---

# 50. API CLIENT TESTING

Use a mock HTTP server for testing.

Test:

- timeout
- retry
- 429
- 500
- malformed response
- invalid JSON
- connection failure
- cancellation

Do not test external production APIs in normal unit tests.

---

# 51. BRUNO

Add a committed Bruno collection to the repository.

Recommended:

bruno/

├── collection.bru
│
├── environments/
│ ├── local.bru
│ └── test.bru
│
├── auth/
├── users/
├── workspaces/
├── members/
├── invitations/
├── albums/
├── songs/
├── lyrics/
├── comments/
├── versions/
├── tasks/
├── notifications/
├── audio/
├── split-sheets/
├── intelligence/
├── health/
└── README.md

Bruno is intentionally a good fit here because its collections are git-friendly and stored as readable files, and its CLI can execute collections in CI. :contentReference[oaicite:3]{index=3}

---

# 52. BRUNO ENVIRONMENTS

local.bru:

baseUrl

accessToken

refreshToken

workspaceId

songId

albumId

userId

test.bru:

baseUrl

Do NOT commit secrets.

Bruno environments should contain safe development defaults only.

Bruno supports environment-scoped variables and environment files, which should be used instead of hardcoding localhost URLs throughout requests. :contentReference[oaicite:4]{index=4}

---

# 53. BRUNO AUTH FLOW

Create requests that allow:

Register
↓
Login
↓
Capture access token
↓
Call protected APIs

Use Bruno scripts to automatically store response tokens where appropriate.

Create a reusable authentication workflow.

---

# 54. BRUNO REQUEST ORGANIZATION

Organize by domain, not HTTP method.

Good:

songs/
create.bru
list.bru
get.bru
update.bru
delete.bru
analyze.bru

Bad:

GET/
POST/
PATCH/

The collection should mirror the backend architecture.

---

# 55. BRUNO TESTS

Each important request should have assertions.

Examples:

Status code

Response shape

Required fields

Authentication behavior

Error code

Pagination

Authorization

Bruno supports scripts and CLI execution, so make the collection usable both interactively and in CI. :contentReference[oaicite:5]{index=5}

---

# 56. BRUNO CI

Add a script:

pnpm api:test

which runs the Bruno collection against a test environment.

If practical:

GitHub Actions

    ↓

start test infrastructure
↓
start API
↓
run Bruno CLI
↓
collect results
↓
fail CI on API regression

Do not require a developer to manually open Bruno to validate the API.

---

# 57. BRUNO DOCUMENTATION

Use Bruno collection/folder/request documentation.

Document:

- purpose
- authentication
- parameters
- request body
- response
- errors
- examples

Bruno supports documentation at collection, folder, and request levels, so use that capability to make the API collection self-explanatory. :contentReference[oaicite:6]{index=6}

---

# 58. API CONTRACT TESTING

Make sure:

Swagger/OpenAPI

Bruno

Controllers

DTOs

Response serializers

all agree.

Avoid the situation where:

Swagger says one thing

Bruno tests another

Frontend receives a third format.

---

# 59. API CLIENT FOR FRONTEND CONSUMERS

In addition to the backend's outbound ApiClient, generate an API contract artifact suitable for the future frontend.

Recommended:

OpenAPI specification

Then eventually generate:

TypeScript client

Do NOT hand-maintain hundreds of duplicated frontend interfaces.

The backend should be the contract source.

Possible future pipeline:

NestJS
↓
OpenAPI
↓
openapi-typescript
↓
frontend API types/client

For now, ensure the OpenAPI document is accurate and complete.

---

# 60. RESPONSE CONTRACT

Every endpoint must return stable DTOs.

Never expose Mongoose documents directly.

Never expose internal database fields.

Use:

Response DTO
↓
Serializer
↓
API

---

# 61. ERROR CONTRACT

Every error must expose a stable machine-readable code.

Example:

{
"statusCode": 403,
"code": "SONG_ACCESS_DENIED",
"message": "You do not have permission to access this song"
}

Frontend should use:

code

not:

message

for programmatic behavior.

---

# 62. OBSERVABILITY IMPROVEMENT

Every important operation should be traceable.

Include:

requestId

userId

workspaceId

songId

operation

duration

status

Do not leak secrets.

---

# 63. ANALYSIS OBSERVABILITY

For every analysis job log:

analysisId

songId

revisionId

analyzer

analyzerVersion

duration

status

error

For AI:

provider

model

promptVersion

token usage if available

latency

Do not log user lyrics unnecessarily.

Lyrics are user-generated creative content and should be treated as sensitive application data.

---

# 64. AI COST CONTROL

Create:

AIUsageService

Track:

userId

workspaceId

operation

provider

model

tokens

estimatedCost

createdAt

Do not let an accidentally triggered frontend create unlimited AI requests.

Apply:

rate limits

quotas

timeouts

maximum input size

maximum output size

---

# 65. AI FAILURE MUST NOT BREAK SONGWRITING

If AI is unavailable:

lyrics still work

songs still work

versions still work

comments still work

music notation still works

deterministic analysis still works where possible

AI must be an enhancement, not a critical dependency.

---

# 66. PRIVACY

Before sending lyrics to an external AI provider:

make the provider boundary explicit.

Never send:

passwords

tokens

private metadata

unrelated workspace information

unless required.

Only send the minimum necessary content.

Document which external providers may receive user content.

---

# 67. ANALYSIS RESULT MODEL

Create something similar to:

SongAnalysis

{
id
songId
revisionId

status

analyzers: [
{
name
version
status
result
}
]

createdAt
completedAt
}

Do not put every possible metric as a column.

Analyzer results should be structured documents.

But avoid completely untyped `Record<string, any>`.

Use discriminated unions/types for known analyzer results.

---

# 68. INSIGHT MODEL

Create:

SongInsight

{
id

songId
revisionId
analysisId

type

category

severity

confidence

evidence

explanation

suggestion

createdAt
}

Categories:

LYRIC

PROSODY

RHYME

STRUCTURE

MELODY

HARMONY

RHYTHM

HOOK

ARRANGEMENT

Do not use:

"GOOD"

"BAD"

as the primary classification.

---

# 69. INSIGHT LANGUAGE

Insights should be:

specific

evidence-based

non-judgmental

actionable

Example:

BAD:

"Your chorus is weak."

GOOD:

"The chorus contains fewer repeated lyrical anchors than the verse. Consider whether the title or central phrase should recur more prominently."

Even better:

"The phrase 'come home' appears once in the chorus and three times in the verse. If 'come home' is the central idea, repeating it at the chorus boundary may strengthen its role as an anchor."

The system should explain observations.

---

# 70. CREATIVE CONTROL

Never automatically rewrite:

lyrics

melody

chords

notation

without explicit user action.

Analysis should be reversible.

Suggestions should be alternatives.

The songwriter remains the author.

---

# 71. MUSICAL KNOWLEDGE ENGINE

Create a music-theory abstraction.

Potential future analyzers:

ScaleAnalyzer

ChordAnalyzer

RomanNumeralAnalyzer

CadenceAnalyzer

MelodyAnalyzer

IntervalAnalyzer

RhythmAnalyzer

FormAnalyzer

Do not implement all of them immediately.

Create the architecture so they can be added independently.

---

# 72. RULE ENGINE

Create a lightweight rule engine for deterministic insights.

Example:

Rule:

IF chorus range > verse range

THEN:

"Chorus expands melodic range."

Another:

IF stressed syllable occurs on weak rhythmic position

THEN:

"Potential prosodic mismatch."

Rules should be:

versioned

testable

explainable

independent

Do not encode them as random if-statements throughout services.

---

# 73. RULE SEVERITY

Use:

INFO

SUGGESTION

WARNING

Do NOT use ERROR for artistic choices.

A songwriter breaking a music-theory convention is not necessarily making an error.

---

# 74. LANGUAGE SUPPORT

Do not architect the lyric system around English-only assumptions.

Language-specific services should implement:

syllabification

phonetics

stress

rhyme

tokenization

Future:

English

Amharic

Italian

French

Spanish

etc.

The core lyric model should remain language-neutral.

---

# 75. INTERNATIONALIZATION

Store:

language

locale

writingDirection

where relevant.

Example:

Song:

language = "en"

Future:

language = "am"

Do not assume:

language = English.

---

# 76. MUSIC + LYRIC DATA MODEL

The long-term conceptual model should be:

Song
│
├── Lyrics
│ ├── Sections
│ ├── Lines
│ └── Syllables
│
├── Music
│ ├── Score
│ ├── Parts
│ ├── Measures
│ ├── Notes
│ ├── Chords
│ └── Tempo
│
├── Alignment
│ └── Lyric syllable ↔ musical event
│
├── Versions
│
├── Audio
│
└── Analysis

This is the foundation for the future Verse editor.

77. DO NOT OVERENGINEER MONGODB

Do not create dozens of collections just because the conceptual model has many entities.

Use embedded documents where the data is naturally bounded and queried together.

Use separate collections where:

data grows independently
data is frequently queried
data needs independent lifecycle
data requires independent indexing
data is versioned
data is collaborative

Document why a decision was made.

78. DATABASE INDEX REVIEW

Audit all current indexes.

For each index document:

query it supports
expected cardinality
uniqueness
write overhead

Remove redundant indexes.

Add missing indexes.

Do not add indexes simply because a field exists.

79. N+1 REVIEW

Inspect:

songs

comments

members

notifications

activity

versions

Search for N+1 query patterns.

Use:

projection

batch queries

aggregation

population only where appropriate

Do not blindly use .populate() everywhere.

80. API PERFORMANCE

Review all endpoints for:

unbounded queries

large documents

large lyric payloads

large comment trees

large activity logs

large version payloads

large music notation documents

Set appropriate limits.

81. LARGE MUSICAL DOCUMENTS

Do not return full song history when requesting the current song.

Example:

GET /songs/:id

should return current state.

Version history should be separate.

Likewise:

GET /songs/:id/analysis

should return summary/paginated insights.

Do not return megabytes of analysis data by default.

82. ANALYSIS API

Implement:

POST /api/v1/songs/:songId/analyze

GET /api/v1/songs/:songId/analysis

GET /api/v1/songs/:songId/analysis/:analysisId

GET /api/v1/songs/:songId/insights

The frontend should be able to:

start analysis

check status

retrieve results

retrieve insights

83. ANALYSIS FILTERING

Support:

category

severity

type

revision

Example:

GET /songs/:id/insights?category=PROSODY

GET /songs/:id/insights?severity=WARNING

84. ANALYSIS SHOULD BE REVISION-AWARE

If a songwriter changes lyrics:

the old analysis should remain attached to the old revision.

Do not pretend it applies to the new lyrics.

New revision:

new input hash

new analysis

old analysis remains historical.

85. FUTURE REALTIME INTEGRATION

Analysis results should be publishable as events.

Example:

SongAnalysisCompletedEvent

The realtime layer can eventually broadcast:

song.analysis.completed

But the analysis module must not depend directly on Socket.IO.

Use an application event.

86. FUTURE FRONTEND INTEGRATION

The frontend will eventually provide:

lyric editor
chord editor
piano roll
staff notation
waveform
analysis panel
suggestions
collaboration
presence

The backend must expose clean APIs without coupling itself to frontend implementation details.

87. TESTING

Add tests for:

LyricAnalyzer

SyllableAnalyzer

RhymeAnalyzer

ProsodyAnalyzer

StructureAnalyzer

MelodyAnalyzer

HarmonyAnalyzer

LyricMelodyAnalyzer

RuleEngine

InsightGenerator

AnalysisPipeline

MusicXMLImporter

MusicXMLExporter

ApiClient

AIProvider

Bruno API flows

88. PROPERTY-BASED TESTING WHERE USEFUL

For musical transformations test invariants.

Example:

Transposing a melody should preserve:

rhythmic intervals

note durations

relative intervals

while changing absolute pitch.

For tempo changes:

symbolic durations should remain unchanged.

For lyric normalization:

semantic content should not be unexpectedly modified.

89. GOLDEN TEST DATA

Create test fixtures.

Example:

test/fixtures/music/

simple-scale.musicxml

four-chord-song.musicxml

melody-with-lyrics.musicxml

prosody-example.json

rhyme-example.json

Do not use copyrighted commercial lyrics as test fixtures.

Create original synthetic examples.

90. MUSICXML SECURITY TESTS

Test malformed files.

Test:

oversized documents
deeply nested XML
external entities
invalid schema
unsupported notation
broken references

Never allow malicious XML to compromise the server.

91. BRUNO REGRESSION SUITE

At minimum Bruno must cover:

health

register

login

refresh

workspace creation

member invitation

album creation

song creation

lyrics update

comment creation

version creation

version restore

audio metadata

analysis creation

analysis retrieval

authorization failures

cross-workspace access

92. API CLIENT REGRESSION

Test outbound clients separately from Bruno.

Bruno validates:

Verse's public API.

ApiClient tests validate:

Verse's communication with external services.

Do not confuse these responsibilities.

93. DOCUMENTATION

Update:

README.md

docs/architecture.md

docs/song-intelligence.md

docs/music-model.md

docs/api-client.md

docs/bruno.md

docs/analysis.md

docs/production.md

docs/security.md

94. ARCHITECTURE DIAGRAM

Create:

docs/architecture.md

with diagrams for:

REST

MongoDB

Redis

BullMQ

Storage

Realtime

Song Intelligence

AI providers

External API clients

Example:

                     ┌───────────────┐
                     │   Frontend    │
                     └───────┬───────┘
                             │
                ┌────────────┴────────────┐
                │                         │
              REST                    WebSocket
                │                         │
                ▼                         ▼
         ┌──────────────┐        ┌──────────────┐
         │ NestJS API   │        │ Realtime     │
         └──────┬───────┘        └──────────────┘
                │

┌────────────┼─────────────┐
│ │ │
▼ ▼ ▼

MongoDB Redis Storage
│
▼
BullMQ
│
┌──────────┼───────────┐
▼ ▼ ▼
Analysis Email Notifications
│
▼
Song Intelligence
│
┌──────┼───────────┐
▼ ▼ ▼
Lyrics Melody Harmony

---

# 95. PRODUCTION HARDENING

After implementation run:

pnpm lint

pnpm typecheck

pnpm test

pnpm test:e2e

pnpm build

pnpm api:test

Docker build

Docker Compose validation

Review:

memory

CPU

MongoDB queries

Redis usage

queue failures

API latency

external API timeouts

---

# 96. DO NOT DO THESE THINGS

Do NOT:

- rebuild existing modules unnecessarily
- create microservices
- add arbitrary CRUD modules
- generate a generic AI chatbot
- hardcode OpenAI calls everywhere
- put music theory inside controllers
- store musical data as untyped JSON everywhere
- make English the only supported lyric language
- create fake "song quality scores"
- automatically rewrite lyrics
- trust frontend workspace IDs
- expose Mongoose documents
- use any unnecessarily
- ignore API errors
- ignore queue failures
- ignore rate limits
- put secrets in Bruno
- put secrets in Git
- rely exclusively on AI
- make AI a hard dependency for core songwriting functionality

---

# 97. PRIORITY ORDER

Do not implement everything simultaneously.

Priority 1:

Backend audit

API consistency

security

database indexes

validation

error handling

production configuration

tests

---

Priority 2:

Outbound ApiClient

provider abstractions

retry/timeout/error handling

---

Priority 3:

Bruno collection

Bruno environments

Bruno authentication scripts

Bruno regression tests

Bruno CLI integration

---

Priority 4:

Music domain representation

Score

Measure

Note

Rest

Chord

Tempo

Key

Lyric syllable

Lyric-music alignment

---

Priority 5:

Deterministic Song Intelligence

Lyric analysis

structure

repetition

rhyme

syllables

prosody

melody

harmony

---

Priority 6:

Analysis pipeline

BullMQ

analysis persistence

analysis versioning

cache

insights

---

Priority 7:

AI provider abstraction

AI-assisted interpretation

AI suggestions

AI songwriting assistance

Only after the deterministic foundation is stable.

---

# 98. FINAL QUALITY BAR

When finished, Verse should have moved from:

"Collaborative songwriting CRUD backend"

toward:

"Collaborative songwriting infrastructure with musical intelligence."

The backend should understand that a song is not merely:

title + lyrics + chords.

A song is a relationship between:

language

rhythm

melody

harmony

structure

performance

and creative intent.

The backend should therefore preserve these relationships.

Do not attempt to algorithmically define what makes a song "good."

Instead, build tools that help the songwriter notice:

"What is happening?"

"Why might this be happening?"

"What could I experiment with?"

"What changed between versions?"

"How do my lyrics interact with my melody?"

"How does my chorus differ from my verse?"

"Where are my strongest recurring ideas?"

"What musical patterns am I using?"

"What alternatives could I explore?"

That is the long-term value of Verse.

---

# DEFINITION OF DONE

The work is complete only when:

[ ] Existing backend audited

[ ] Architecture improved without unnecessary rewrites

[ ] API contracts standardized

[ ] Error codes standardized

[ ] Outbound ApiClient implemented

[ ] External provider abstractions implemented

[ ] Retry/timeout/cancellation implemented

[ ] Bruno collection committed

[ ] Bruno environments committed without secrets

[ ] Bruno auth workflow implemented

[ ] Bruno assertions implemented

[ ] Bruno CLI execution works

[ ] Bruno API regression suite works

[ ] CI can run Bruno tests

[ ] Music domain model implemented

[ ] MusicXML adapter architecture implemented

[ ] Musical data versioning supported

[ ] Lyric syllable representation supported

[ ] Lyric-melody alignment model supported

[ ] Song Intelligence module implemented

[ ] Deterministic analyzers implemented

[ ] Analysis pipeline implemented

[ ] Analysis jobs run through BullMQ

[ ] Analysis versioning implemented

[ ] Analysis caching implemented

[ ] Insight model implemented

[ ] AI provider abstraction implemented

[ ] AI is optional

[ ] Security reviewed

[ ] MongoDB indexes reviewed

[ ] N+1 queries reviewed

[ ] API limits reviewed

[ ] Tests added

[ ] E2E tests added

[ ] Documentation updated

[ ] Docker build passes

[ ] Production build passes

[ ] Lint passes

[ ] Typecheck passes

[ ] Bruno regression suite passes

[ ] No secrets committed

[ ] No TODO placeholders

[ ] No fake implementations

[ ] No unbounded queries

[ ] No unhandled external API failures

[ ] No silent AI failures

[ ] No arbitrary "song quality score"

[ ] No automatic modification of user creative work
