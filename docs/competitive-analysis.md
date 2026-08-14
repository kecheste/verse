# Competitive Analysis

> Where Verse sits relative to existing tools, and what it must do differently.

---

## Tools in the space

| Tool | Primary Strength | Key Gap |
|------|-----------------|---------|
| **MuseScore** | Full notation, MusicXML/MIDI interop, continuous score | No lyric-note prosody analysis; no songwriter-centric workflow |
| **Ableton / Logic** | Production, timeline, audio | No lyric or theory intelligence; steep learning curve |
| **Hookpad** | Chord progression builder, Magic Chord, melody entry, MIDI | No prose lyric writing; no syllable-stress analysis; limited song concept |
| **BandLab** | Collaborative DAW, mobile-friendly, voice recording | No theory intelligence; no lyric-melody alignment |
| **Soundslice** | Synchronized notation + audio navigation | Read-only; not a composition environment |
| **CoLyricist / AI lyric tools** | AI-assisted lyric generation | No musical grounding; treats lyrics as text blobs |
| **Rhymezone / RhymeZone** | Rhyme dictionary | No musical context; no stress or prosody awareness |

---

## Where Verse differentiates

### 1. The relationship layer
Every other tool operates on **one domain** at a time.

- MuseScore knows notes; it doesn't know if a syllable lands on a weak beat.
- Hookpad knows chords; it doesn't know if a lyric's stress conflicts with melody.
- AI lyric tools know text; they have no concept of rhythmic fit.

**Verse must be the only tool that makes the relationship between lyric → syllable → note → beat → chord → harmonic function → section inspectable and editable.**

### 2. Explain, don't score
Every existing tool that ventures into "analysis" produces:
- A score (meaningless)
- A generated suggestion (opaque)

Verse must produce **diagnostic language** that teaches:
- "The word *rain* receives melodic emphasis at beat 4 of a G4 over Am — this is the chord's minor third."
- "The strongest lyrical stress falls on a metrically weak position."

### 3. Musical branching without Git
No existing tool gives songwriters a safe way to try alternatives.
Variations in Verse must feel like **musical exploration**, not source control.

### 4. Contextual theory without a course
Theory must appear at the point of need, not in a separate panel or documentation.
Click a chord — see its function. Click a note — see its scale degree. No course required.

---

## What Verse explicitly does NOT replace

| Tool | Reason |
|------|--------|
| MuseScore | Full engraving and orchestral notation |
| Ableton / Logic | Multi-track production and mixing |
| BandLab | Collaborative DAW and mobile recording |
| AI lyric generators | Bulk generation workflows |

Verse targets **the songwriter before production** — from idea to complete song, not from song to finished recording.

---

## Hookpad — closest conceptual competitor

Hookpad is the strongest overlap.

| Feature | Hookpad | Verse target |
|---------|---------|--------------|
| Chord input | ✓ visual piano keyboard | ✓ + functional explanation |
| Magic Chord | ✓ next chord suggestion | ✓ + functional reasoning |
| Melody input | ✓ piano roll style | ✓ + prosody analysis |
| Lyrics | ✓ syllable binding to notes | ✓ + stress / fit / rhyme analysis |
| Music theory | ✓ basic roman numerals | ✓ contextual, interactive, educational |
| Song concept | ✗ | ✓ theme/mood/POV before writing |
| Prosody analysis | ✗ | ✓ Tier 2 |
| Song health review | ✗ | ✓ Tier 2 |
| Branching/variations | ✗ | ✓ Tier 1 |
| Idea vault | ✗ | ✓ Tier 2 |
| AI lyric assistance | ✗ | ✓ Tier 2, contextual only |

**Verse should be Hookpad + lyric intelligence + relationship visibility + songwriter workflow.**
