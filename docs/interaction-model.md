# Interaction Model

> Defines how musicians interact with every musical object in Verse.
> Every interaction must answer: what does the user learn, what can they do, what changes?

---

## Core interaction principle

**Every musical object is inspectable, playable, and editable.**

Clicking any object reveals its **relationships** to adjacent objects.
No object should be a dead end.

---

## Object interaction table

### Clicking a Chord symbol (e.g. "Am")

| Panel | Content |
|-------|---------|
| **What** | D minor (or whichever chord) |
| **Key context** | Roman numeral: ii in C major |
| **Function** | Predominant |
| **Notes** | D – F – A |
| **Common next chords** | G (V), C (I), Em (iii) |
| **Actions** | Hear it · Change quality · Change root · Remove |
| **Theory** | Show on keyboard · Show scale · Explain function |

### Clicking a Lyric Syllable (e.g. "rain")

| Panel | Content |
|-------|---------|
| **Syllable** | rain |
| **Note** | G4 |
| **Duration** | half note (2 beats) |
| **Beat** | 4 of measure 2 |
| **Chord at this position** | Am |
| **Scale degree** | ♭3 (minor third of Am) |
| **Stress** | Primary stressed syllable |
| **Musical role** | Melodic peak of phrase |
| **Prosody status** | ✓ Strong word lands on strong beat |
| **Actions** | Move note · Change word · Change duration · Hear phrase |

### Clicking a Note (in piano roll / beat grid)

| Panel | Content |
|-------|---------|
| **Pitch** | G4 (MIDI 67) |
| **Scale degree** | 3 in E minor / ♭7 in A major |
| **Duration** | 480 ticks (quarter note at 480 ppqn) |
| **Beat position** | m.2 beat 4 |
| **Chord at this position** | Am |
| **Chord tone?** | Yes (G is 5th of Am? No — show that it's a passing tone) |
| **Aligned syllable** | "rain" |
| **Actions** | Transpose · Quantize · Delete · Change duration · Hear |

### Clicking a Section label (e.g. "Chorus")

| Panel | Content |
|-------|---------|
| **Range** | m.9 – m.16 |
| **Melodic range** | E3 – D5 (17 semitones) |
| **Rhythm density** | 68% |
| **Chord count** | 4 unique chords |
| **Lyric line count** | 8 lines |
| **Compare to Verse 1** | +5 semitone range, +26% density |
| **Actions** | Play section · Rename · Recolor · Add variation |

### Clicking a Measure number

| Panel | Content |
|-------|---------|
| **Measure** | 4 of 16 |
| **Section** | Verse 1 |
| **Beats** | 4/4 |
| **Active chord** | F major |
| **Notes in measure** | 6 (list pitches) |
| **Actions** | Play measure · Add note · Add chord · Insert measure · Delete measure |

---

## Selection model

### Single-object selection
- Click → select, Inspector updates
- Escape → deselect

### Multi-object selection
- Shift+Click → add to selection
- Click+drag on beat grid → rubber-band selection of notes
- Ctrl/Cmd+A → select all notes in current section

### Cross-type selection
- Selecting a section → all notes and syllables within it become "context-highlighted" (not selected)
- Selecting a chord → notes that are chord tones glow
- Selecting a syllable → its aligned note glows

---

## Playback interaction model

| Trigger | Behavior |
|---------|----------|
| Space | Play / Pause |
| Stop button | Stop and return to beginning |
| Click timeline | Seek to that position |
| Click Section in Navigator | Seek to start of section |
| Click Measure number | Seek to start of measure |
| Click Note | Seek to note, play it |
| Click Chord | Play chord (arpeggio or block) |
| Click Syllable | Play from that syllable's note |
| Shift+Click Section | Loop that section |

---

## Mode switching

Modes switch without losing:
- Current selection
- Playback position
- Inspector panel state

| Mode | Primary view | Overlay |
|------|-------------|---------|
| **Lyrics** | Lyric lines with section labels | Chord symbols above lines |
| **Lead Sheet** | Notation staff + chord symbols + lyrics | Beat grid |
| **Piano Roll** | Note blocks on time grid | Chord bands, beat lines |
| **Chord Chart** | Large chord symbols per measure | Section labels |
| **Analysis** | Lyric lines | Prosody / melody / repetition overlays |
| **Song Map** | Section blocks (horizontal) | Energy/range/density bars |
| **Performance** | Full-screen lyrics + chords | Moving playhead highlight |
| **Focus** | Lyrics editor only, no inspector | Minimal chrome |

---

## Theory interaction model

Theory must be contextual — triggered by the musician, not pushed:

```
Chord click → show roman numeral + function + common movements
Note click  → show scale degree + chord tone status
Syllable    → show stress + beat + musical role
Section     → show structure comparison
```

Never show theory unsolicited. Always offer "Explain this" as an opt-in action.

---

## AI interaction model

AI assistance must:
1. Never auto-modify
2. Always show the original alongside any suggestion
3. Be labelled "Suggestion" not "Result"
4. Expose the reasoning ("This rhymes with *rain*, shares the theme of distance, and maintains the 8-syllable count")
5. Offer Accept / Reject / Try another

If the backend analysis is unavailable:
- Show "Analysis pending" or "Analysis not available" — never fake the result
- Store the request and process when available (optimistic queue)
