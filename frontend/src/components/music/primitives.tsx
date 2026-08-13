/**
 * Verse — Musical UI Primitives
 *
 * Domain-specific components for musical display.
 * These are NOT generic UI components — they carry musical semantics.
 *
 * All styling uses CSS custom properties and utility classes from styles.css.
 * No raw hex values or Tailwind colour strings.
 */

import { cn } from "@/lib/utils";
import type { ParsedKey, HarmonicFunction } from "@/music/theory";
import { CHORD_QUALITY_DISPLAY } from "@/music/theory";
import type { ChordQuality } from "@/music/theory";

interface TempoIndicatorProps {
  bpm: number;
  className?: string;
  onClick?: () => void;
}

export function TempoIndicator({ bpm, className, onClick }: TempoIndicatorProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "font-mono text-sm font-medium tabular-nums text-muted-foreground",
        "flex items-baseline gap-0.5 leading-none",
        onClick && "hover:text-foreground transition-colors cursor-pointer",
        !onClick && "cursor-default",
        className,
      )}
      aria-label={`Tempo: ${bpm} beats per minute`}
      disabled={!onClick}
    >
      <span className="text-xs text-muted-foreground/60">♩=</span>
      <span>{bpm}</span>
    </button>
  );
}

interface KeySignatureProps {
  musicalKey: string; /* display string, e.g. "D major" */
  parsed?: ParsedKey | null;
  compact?: boolean;
  className?: string;
  onClick?: () => void;
}

export function KeySignatureBadge({ musicalKey, compact, className, onClick }: KeySignatureProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "font-mono leading-none",
        compact ? "text-xs" : "text-sm",
        "text-muted-foreground",
        onClick && "hover:text-foreground transition-colors cursor-pointer",
        !onClick && "cursor-default",
        className,
      )}
      aria-label={`Key: ${musicalKey}`}
      disabled={!onClick}
    >
      {musicalKey}
    </button>
  );
}

interface TimeSignatureProps {
  numerator: number;
  denominator: number;
  className?: string;
  onClick?: () => void;
}

export function TimeSignatureDisplay({
  numerator,
  denominator,
  className,
  onClick,
}: TimeSignatureProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "font-mono text-sm font-medium text-muted-foreground leading-none",
        "flex flex-col items-center",
        onClick && "hover:text-foreground transition-colors cursor-pointer",
        !onClick && "cursor-default",
        className,
      )}
      aria-label={`Time signature: ${numerator} over ${denominator}`}
      disabled={!onClick}
    >
      <span className="leading-[1]">{numerator}</span>
      <span className="leading-[1]">{denominator}</span>
    </button>
  );
}

interface MeasureNumberProps {
  number: number;
  active?: boolean;
  className?: string;
}

export function MeasureNumber({ number, active, className }: MeasureNumberProps) {
  return (
    <span
      className={cn(
        "font-mono text-[10px] font-medium leading-none select-none",
        active ? "text-primary" : "text-muted-foreground/50",
        className,
      )}
      aria-label={`Measure ${number}`}
    >
      {number}
    </span>
  );
}

interface ChordSymbolProps {
  root: string;
  quality: ChordQuality;
  bass?: string;
  selected?: boolean;
  highlighted?: boolean;
  className?: string;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  "aria-label"?: string;
}

export function ChordSymbol({
  root,
  quality,
  bass,
  selected,
  highlighted,
  className,
  onClick,
  onMouseEnter,
  onMouseLeave,
  "aria-label": ariaLabel,
}: ChordSymbolProps) {
  const suffix = CHORD_QUALITY_DISPLAY[quality] ?? "";
  const label = ariaLabel ?? `${root}${suffix}${bass ? `/${bass}` : ""} chord`;

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      aria-label={label}
      aria-pressed={selected}
      className={cn(
        "chord-block inline-flex items-baseline gap-px",
        "transition-colors duration-100",
        selected && "border-primary bg-primary/10 text-primary",
        highlighted && "border-harmony bg-harmony text-foreground",
        !selected && !highlighted && "hover:border-muted-foreground/40 hover:bg-surface",
        className,
      )}
    >
      <span className="font-semibold">{root}</span>
      {suffix && <span className="text-[0.7em] text-muted-foreground">{suffix}</span>}
      {bass && <span className="text-[0.7em] text-muted-foreground">/{bass}</span>}
    </button>
  );
}

interface ScaleDegreeProps {
  degree: number;
  alteration?: "flat" | "sharp";
  quality?: "major" | "minor" | "diminished" | "augmented";
  className?: string;
}

const DEGREE_COLORS: Record<number, string> = {
  1: "text-primary border-primary/50",
  4: "text-harmony border-harmony/50",
  5: "text-melody border-melody/50",
};

export function ScaleDegree({ degree, alteration, quality, className }: ScaleDegreeProps) {
  const alt = alteration === "flat" ? "♭" : alteration === "sharp" ? "♯" : "";
  const roman =
    quality === "minor" || quality === "diminished"
      ? ["i", "ii", "iii", "iv", "v", "vi", "vii"][degree - 1]
      : ["I", "II", "III", "IV", "V", "VI", "VII"][degree - 1];
  const dim = quality === "diminished" ? "°" : "";
  const aug = quality === "augmented" ? "+" : "";

  return (
    <span
      className={cn(
        "theory-badge",
        DEGREE_COLORS[degree] ?? "text-muted-foreground border-muted-foreground/30",
        className,
      )}
      aria-label={`Scale degree ${degree}`}
    >
      {alt}
      {roman}
      {dim}
      {aug}
    </span>
  );
}

const FUNCTION_STYLES: Record<HarmonicFunction, string> = {
  Tonic: "text-primary",
  Supertonic: "text-muted-foreground",
  Mediant: "text-muted-foreground",
  Subdominant: "text-harmony",
  Dominant: "text-melody",
  Submediant: "text-muted-foreground",
  "Leading Tone": "text-analysis",
};

interface HarmonicFunctionLabelProps {
  function: HarmonicFunction;
  className?: string;
}

export function HarmonicFunctionLabel({ function: fn, className }: HarmonicFunctionLabelProps) {
  return (
    <span
      className={cn(
        "font-mono text-[10px] font-medium uppercase tracking-widest",
        FUNCTION_STYLES[fn],
        className,
      )}
    >
      {fn}
    </span>
  );
}

interface MusicalBadgeProps {
  label: string;
  className?: string;
}

export function MusicalBadge({ label, className }: MusicalBadgeProps) {
  return <span className={cn("music-tag", className)}>{label}</span>;
}

interface IntervalBadgeProps {
  semitones: number;
  label?: string; /* e.g. "M3", "P5" — computed if omitted */
  className?: string;
}

export function IntervalBadge({ semitones, label, className }: IntervalBadgeProps) {
  return (
    <span
      className={cn(
        "font-mono text-[10px] font-medium text-muted-foreground",
        "px-1.5 py-0.5 rounded border border-border",
        className,
      )}
      title={`${semitones} semitones`}
    >
      {label ?? `+${semitones}st`}
    </span>
  );
}

import type { AnalysisStatus } from "@/music/theory/musical-document";

interface AnalysisStatusBadgeProps {
  status: AnalysisStatus;
  className?: string;
}

const STATUS_STYLES: Record<AnalysisStatus, { label: string; className: string }> = {
  idle: { label: "", className: "hidden" },
  queued: { label: "Queued", className: "text-muted-foreground" },
  processing: { label: "Analysing…", className: "text-analysis animate-pulse" },
  completed: { label: "Analysis ready", className: "text-success" },
  failed: { label: "Analysis failed", className: "text-destructive" },
};

export function AnalysisStatusBadge({ status, className }: AnalysisStatusBadgeProps) {
  const { label, className: statusClass } = STATUS_STYLES[status];
  if (!label) return null;

  return (
    <span
      className={cn(
        "font-mono text-[10px] font-medium uppercase tracking-widest",
        statusClass,
        className,
      )}
      aria-live="polite"
    >
      {label}
    </span>
  );
}

export type AutosaveState = "saved" | "saving" | "dirty" | "failed" | "offline";

interface AutosaveIndicatorProps {
  state: AutosaveState;
  className?: string;
}

const AUTOSAVE_STYLES: Record<AutosaveState, { label: string; className: string }> = {
  saved: { label: "Saved", className: "text-muted-foreground/50" },
  saving: { label: "Saving…", className: "text-muted-foreground animate-pulse" },
  dirty: { label: "Unsaved changes", className: "text-warning" },
  failed: { label: "Save failed", className: "text-destructive" },
  offline: { label: "Offline", className: "text-muted-foreground" },
};

export function AutosaveIndicator({ state, className }: AutosaveIndicatorProps) {
  const { label, className: stateClass } = AUTOSAVE_STYLES[state];
  return (
    <span
      className={cn("font-mono text-[10px] tracking-wide select-none", stateClass, className)}
      aria-live="polite"
    >
      {label}
    </span>
  );
}
