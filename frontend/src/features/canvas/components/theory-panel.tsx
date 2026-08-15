/**
 * Verse — Theory Panel
 *
 * Contextual Inspector content for any selected musical object.
 * Shown in Inspector Panel "Selection" tab.
 *
 * Renders three variants based on what's selected:
 *   - Syllable context (most detailed — the Phase 1 centrepiece)
 *   - Note context
 *   - Chord context
 *
 * No hardcoded analysis. All data is computed from the MusicalDocument.
 */

import { useCanvasStore } from "@/features/canvas/canvas-store";
import {
  useSelectedSyllableContext,
  useSelectedNoteContext,
} from "@/features/lyrics/hooks/use-alignment";
import { ChordSymbol, ScaleDegree, HarmonicFunctionLabel } from "@/components/music/primitives";
import {
  CHORD_INTERVALS,
  CHORD_QUALITY_DISPLAY,
  midiToNote,
  buildChord,
  analyseChord,
} from "@/music/theory";
import { parseKey } from "@/music/theory";
import { ChordSuggester } from "@/features/harmony/components/chord-suggester";
import { cn } from "@/lib/utils";
import { Music, Hash, Zap, AlertTriangle, CheckCircle, Info } from "lucide-react";

// ─────────────────────────────────────────────────────────
// SUBCOMPONENTS
// ─────────────────────────────────────────────────────────

function Row({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-2 py-1.5 border-b border-border/60 last:border-0">
      <span className="text-[10px] uppercase tracking-wider text-muted-foreground/70 shrink-0">
        {label}
      </span>
      <span className={cn("text-xs text-foreground font-medium text-right", mono && "font-mono")}>
        {value}
      </span>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-0.5">
      <p className="text-[9px] font-semibold uppercase tracking-widest text-muted-foreground/50 pt-3 pb-1">
        {title}
      </p>
      {children}
    </div>
  );
}

function BeatStrengthBadge({ strength }: { strength: "strong" | "medium" | "weak" | null }) {
  if (!strength) return null;
  const styles = {
    strong: "text-primary border-primary/40",
    medium: "text-melody border-melody/40",
    weak: "text-muted-foreground border-muted-foreground/30",
  };
  return (
    <span
      className={cn(
        "text-[9px] font-mono uppercase tracking-wide border px-1.5 py-0.5 rounded",
        styles[strength],
      )}
    >
      {strength}
    </span>
  );
}

function ProsodyMatchBadge({ level }: { level: "match" | "acceptable" | "mismatch" | null }) {
  if (!level) return null;
  const config = {
    match: { icon: CheckCircle, className: "text-success", label: "Match" },
    acceptable: { icon: Info, className: "text-muted-foreground", label: "Acceptable" },
    mismatch: { icon: AlertTriangle, className: "text-warning", label: "Conflict" },
  };
  const { icon: Icon, className, label } = config[level];
  return (
    <span className={cn("flex items-center gap-1 text-[10px] font-medium", className)}>
      <Icon className="size-3" />
      {label}
    </span>
  );
}

// ─────────────────────────────────────────────────────────
// SYLLABLE CONTEXT PANEL (the Phase 1 centrepiece)
// ─────────────────────────────────────────────────────────

import { evaluateProsodyMatch } from "@/features/lyrics/lib/prosody";

function SyllableContextPanel() {
  const ctx = useSelectedSyllableContext();

  if (!ctx) return null;

  const prosody =
    ctx.stress && ctx.beat && ctx.beatStr ? evaluateProsodyMatch(ctx.stress, ctx.beat) : null;

  const stressLabel: Record<string, string> = {
    primary: "Primary",
    secondary: "Secondary",
    unstressed: "Unstressed",
  };

  return (
    <div className="space-y-0.5">
      <div className="flex items-center gap-2 pb-2 mb-1 border-b border-border">
        <span className="text-base font-serif font-medium text-foreground">
          &ldquo;{ctx.syllable.text}&rdquo;
        </span>
        {ctx.word.text !== ctx.syllable.text && (
          <span className="text-xs text-muted-foreground">in &ldquo;{ctx.word.text}&rdquo;</span>
        )}
      </div>

      <Section title="Lyric">
        <Row label="Syllable" value={ctx.syllable.text} />
        <Row label="Word" value={ctx.word.text} />
        <Row
          label="Line"
          value={ctx.line.rawText.slice(0, 32) + (ctx.line.rawText.length > 32 ? "…" : "")}
        />
        <Row
          label="Stress"
          value={
            ctx.stress ? (
              <span
                className={cn(
                  "font-mono text-[10px]",
                  ctx.stress === "primary"
                    ? "text-primary"
                    : ctx.stress === "secondary"
                      ? "text-melody"
                      : "text-muted-foreground",
                )}
              >
                {stressLabel[ctx.stress] ?? ctx.stress}
              </span>
            ) : (
              "—"
            )
          }
        />
      </Section>

      {ctx.note ? (
        <Section title="Note">
          <Row label="Pitch" value={<span className="font-mono">{ctx.noteName}</span>} />
          <Row label="MIDI" value={ctx.midiValue ?? "—"} mono />
          <Row label="Beat" value={ctx.beat ?? "—"} mono />
          <Row label="Measure" value={ctx.measure ? `m.${ctx.measure}` : "—"} mono />
          <Row label="Beat strength" value={<BeatStrengthBadge strength={ctx.beatStr} />} />
        </Section>
      ) : (
        <Section title="Note">
          <p className="text-xs text-muted-foreground/60 italic py-1">
            No note aligned. Drag a note onto this syllable to align.
          </p>
        </Section>
      )}

      {ctx.chord ? (
        <Section title="Harmony">
          <Row
            label="Chord"
            value={
              <ChordSymbol
                root={ctx.chord.root}
                quality={ctx.chord.quality}
                className="pointer-events-none scale-90"
              />
            }
          />
          {ctx.chordAnalysis && (
            <>
              <Row
                label="Roman numeral"
                value={<span className="font-mono">{ctx.chordAnalysis.romanNumeral}</span>}
              />
              <Row
                label="Function"
                value={<HarmonicFunctionLabel function={ctx.chordAnalysis.function} />}
              />
            </>
          )}
          {ctx.scaleDegree !== null && (
            <Row
              label="Scale degree"
              value={
                <span className="font-mono text-primary">
                  ♩{ctx.scaleDegree} of {ctx.chordAnalysis?.romanNumeral ?? "key"}
                </span>
              }
            />
          )}
        </Section>
      ) : null}

      {ctx.section && (
        <Section title="Location">
          <Row label="Section" value={ctx.section.label} />
          {ctx.measure && <Row label="Measure" value={`m.${ctx.measure}`} mono />}
        </Section>
      )}

      {prosody && (
        <Section title="Prosody">
          <div className="pt-1">
            <ProsodyMatchBadge level={prosody.matchLevel} />
            <p className="text-[11px] text-muted-foreground leading-relaxed mt-2">
              {prosody.explanation}
            </p>
          </div>
        </Section>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// NOTE CONTEXT PANEL
// ─────────────────────────────────────────────────────────

function NoteContextPanel() {
  const ctx = useSelectedNoteContext();
  if (!ctx) return null;

  return (
    <div className="space-y-0.5">
      <div className="flex items-center gap-2 pb-2 mb-1 border-b border-border">
        <span className="text-lg font-mono font-semibold text-primary">{ctx.noteName}</span>
        {ctx.alignedSyllable && (
          <span className="text-xs text-muted-foreground">
            → &ldquo;{ctx.alignedSyllable.text}&rdquo;
          </span>
        )}
      </div>

      <Section title="Note">
        <Row label="Pitch" value={<span className="font-mono">{ctx.noteName}</span>} />
        <Row label="MIDI" value={ctx.note.midi} mono />
        <Row label="Beat" value={ctx.beat} mono />
        <Row label="Measure" value={`m.${ctx.measure}`} mono />
        <Row label="Beat strength" value={<BeatStrengthBadge strength={ctx.beatStr} />} />
        <Row
          label="Chord tone?"
          value={
            <span className={ctx.isChordTone ? "text-primary" : "text-muted-foreground"}>
              {ctx.isChordTone ? "Yes" : "Non-chord tone"}
            </span>
          }
        />
      </Section>

      {ctx.chord && (
        <Section title="Harmony">
          <Row
            label="Chord"
            value={
              <ChordSymbol
                root={ctx.chord.root}
                quality={ctx.chord.quality}
                className="pointer-events-none scale-90"
              />
            }
          />
          {ctx.chordAnalysis && (
            <>
              <Row
                label="Roman numeral"
                value={<span className="font-mono">{ctx.chordAnalysis.romanNumeral}</span>}
              />
              <Row
                label="Function"
                value={<HarmonicFunctionLabel function={ctx.chordAnalysis.function} />}
              />
            </>
          )}
          {ctx.scaleDegree !== null && (
            <Row
              label="Scale degree"
              value={<span className="font-mono text-primary">{ctx.scaleDegree}</span>}
            />
          )}
        </Section>
      )}

      {ctx.section && (
        <Section title="Location">
          <Row label="Section" value={ctx.section.label} />
        </Section>
      )}

      {ctx.alignedWord && (
        <Section title="Lyric">
          <Row label="Word" value={ctx.alignedWord.text} />
          <Row label="Syllable" value={ctx.alignedSyllable?.text ?? "—"} />
        </Section>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// CHORD CONTEXT PANEL
// ─────────────────────────────────────────────────────────

function ChordContextPanel() {
  const { musicalDocument, selectedChordId } = useCanvasStore();
  const chord = musicalDocument.chords.find((c) => c.id === selectedChordId);
  const parsedKey = parseKey(
    `${musicalDocument.keySignature?.root ?? "C"} ${musicalDocument.keySignature?.scale ?? "major"}`,
  );

  if (!chord) return null;

  const builtChord = buildChord(chord.root, chord.quality);
  const analysis = parsedKey ? analyseChord(builtChord, parsedKey) : null;

  const COMMON_MOVEMENTS: Record<string, string[]> = {
    Tonic: ["IV", "V", "vi", "ii"],
    Subdominant: ["V", "ii", "I"],
    Dominant: ["I", "vi"],
    Supertonic: ["V", "IV", "ii°"],
    Mediant: ["IV", "ii", "I"],
    Submediant: ["ii", "IV", "V"],
    "Leading Tone": ["I"],
  };
  const movements = analysis ? (COMMON_MOVEMENTS[analysis.function] ?? []) : [];

  const qualityDisplay = CHORD_QUALITY_DISPLAY[chord.quality];
  const noteNames = builtChord.notes.join(" – ");

  return (
    <div className="space-y-0.5">
      <div className="flex items-center gap-2 pb-2 mb-1 border-b border-border">
        <ChordSymbol
          root={chord.root}
          quality={chord.quality}
          className="pointer-events-none text-base scale-110 origin-left"
        />
      </div>

      <Section title="Chord">
        <Row label="Root" value={<span className="font-mono">{chord.root}</span>} />
        <Row label="Quality" value={qualityDisplay || "major"} />
        <Row label="Notes" value={<span className="font-mono">{noteNames}</span>} />
        {chord.bass && <Row label="Bass" value={<span className="font-mono">{chord.bass}</span>} />}
      </Section>

      {analysis && (
        <Section title="Theory">
          <Row
            label="Roman numeral"
            value={<span className="font-mono text-lg text-primary">{analysis.romanNumeral}</span>}
          />
          <Row label="Function" value={<HarmonicFunctionLabel function={analysis.function} />} />
          <Row label="Measure" value={`m.${chord.measure}, beat ${chord.beat}`} mono />
        </Section>
      )}

      {movements.length > 0 && (
        <Section title="Common next chords">
          <div className="flex flex-wrap gap-1.5 pt-1">
            {movements.map((m) => (
              <span
                key={m}
                className="font-mono text-[10px] px-2 py-0.5 rounded border border-border bg-accent/30 text-foreground"
              >
                {m}
              </span>
            ))}
          </div>
        </Section>
      )}

      <ChordSuggester />
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// EMPTY STATE
// ─────────────────────────────────────────────────────────

function EmptySelectionState() {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center gap-3 text-muted-foreground/50">
      <Music className="size-8 opacity-30" />
      <div className="space-y-1">
        <p className="text-xs font-medium">Nothing selected</p>
        <p className="text-[11px]">
          Click a lyric word, a chord, or a note to inspect its musical context.
        </p>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// MAIN EXPORT
// ─────────────────────────────────────────────────────────

export function TheoryPanel() {
  const { selectedSyllableId, selectedChordId, selectedNoteIds } = useCanvasStore();

  const hasSelection = selectedSyllableId || selectedChordId || selectedNoteIds.length > 0;

  if (!hasSelection) return <EmptySelectionState />;

  // Priority: syllable > note > chord
  if (selectedSyllableId) return <SyllableContextPanel />;
  if (selectedNoteIds.length > 0) return <NoteContextPanel />;
  if (selectedChordId) return <ChordContextPanel />;

  return <EmptySelectionState />;
}
