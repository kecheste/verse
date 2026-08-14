# Responsive Strategy

> How Verse adapts across screen sizes without degrading the songwriter experience.
> The plan explicitly states: "The application must not merely shrink on mobile."

---

## Breakpoints

| Name | Width | Experience Target |
|------|-------|------------------|
| `mobile` | < 640px | Focused capture + rehearsal |
| `tablet` | 640px – 1024px | Composition + collapsible inspector |
| `desktop` | > 1024px | Full composition environment |
| `wide` | > 1440px | Multi-panel + Song Map side-by-side |

---

## Desktop (primary target — > 1024px)

### Layout
```
┌─────────────────────────────────────────────────────┐
│ Header: song title · key · BPM · mode buttons · save│
├─────────────────────────────────────────────────────┤
│ Section Navigator (horizontal strip)                 │
├───────────────────────────────┬─────────────────────┤
│                               │                     │
│  Left workspace (60%)         │  Inspector (40%)    │
│  Lyrics / Piano Roll /        │  Info / Insights /  │
│  Chord Chart / Lead Sheet     │  Branch / Tasks /   │
│                               │  Splits             │
│                               │                     │
├───────────────────────────────┴─────────────────────┤
│ Playback Bar (transport · timeline · key · BPM)      │
└─────────────────────────────────────────────────────┘
```

### Inspector behaviour
- Collapsible via keyboard shortcut (`I`) or chevron button
- When collapsed → main workspace expands to full width
- Inspector state persists in `useUiStore`

---

## Tablet (640px – 1024px)

### Layout
```
┌────────────────────────────────────┐
│ Header (condensed — title + modes) │
├────────────────────────────────────┤
│ Section Navigator                  │
├────────────────────────────────────┤
│                                    │
│  Main workspace (full width)       │
│                                    │
│  [Inspector slides in from right   │
│   as a drawer on demand]           │
│                                    │
├────────────────────────────────────┤
│ Playback Bar (condensed)           │
└────────────────────────────────────┘
```

### Inspector behaviour
- Hidden by default; triggered by tapping/clicking Inspector button
- Renders as a right-side sheet/drawer overlay
- Does not push main content — overlays at 80% width

---

## Mobile (< 640px)

Mobile does NOT render the full composition canvas.
Instead it renders a **focused songwriter experience**:

### Primary mobile views

#### 1. Lyrics View (default)
```
┌─────────────────────────┐
│ Song title · Key · BPM  │
├─────────────────────────┤
│ [Verse 1]               │
│                         │
│ I waited for you        │
│ in the rain             │
│                         │
│ [Chorus]                │
│                         │
│ Come back to me         │
│                         │
├─────────────────────────┤
│ ▶  Am  F  C  G          │
│ [chords for this line]  │
└─────────────────────────┘
```

#### 2. Rehearsal View
```
┌─────────────────────────┐
│ MIDNIGHT RAIN           │
│ A minor · 92 BPM        │
├─────────────────────────┤
│                         │
│    Am    F    C    G    │
│                         │
│  I waited for you       │
│  in the rain            │
│                         │
│        ▶ / ‖            │
│  ────────────────────   │
│  ↩ loop  🐢 slow  ♩ met │
└─────────────────────────┘
```

#### 3. Idea Capture (mobile-first feature)
```
┌─────────────────────────┐
│ + New Idea              │
├─────────────────────────┤
│ Type:                   │
│ ○ lyric  ○ melody       │
│ ○ chord  ● voice memo   │
├─────────────────────────┤
│  🎙 Record              │
│  ──────────────────     │
│  0:00                   │
└─────────────────────────┘
```

### Mobile navigation
- Bottom tab bar: **Songs · Ideas · Rehearsal · Settings**
- No sidebar; no inspector panel
- Full notation/piano roll workspace not available on mobile — shows "Open on desktop for full editing"

---

## Focus Mode (any screen size)

When activated (keyboard `F` or button):
- Header collapses to minimal title bar
- Inspector hides completely
- Section Navigator optionally hides
- Only the writing surface remains
- Playback bar remains (can be dismissed too via `F` again)

Useful for distraction-free lyric writing sessions.

---

## Performance Mode (any screen size)

Optimised for displaying the song during live performance or rehearsal:
- Large font lyrics
- Chord symbols above each line
- Moving playhead highlight (auto-scroll)
- Tap-tempo BPM adjustment
- No inspector, no editing chrome

---

## Touch targets

All interactive musical objects must have a minimum 44×44px touch target on mobile.
For small objects (e.g. syllables, note blocks in piano roll), use a tap-expand pattern:
- First tap → select + show handle
- Second tap on handle → show detail panel

---

## Typography scaling

Use `clamp()` for all musical display text:

```css
/* Section label */
font-size: clamp(0.625rem, 1.5vw, 0.75rem);

/* Chord symbol */
font-size: clamp(0.875rem, 2vw, 1.125rem);

/* Lyric line */
font-size: clamp(1rem, 2.5vw, 1.25rem);
```
