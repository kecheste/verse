import { useMemo, useState } from "react";
import { useCanvasStore } from "@/features/canvas/canvas-store";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Section, MusicalNote } from "@/music/theory/musical-document";

interface SectionStats {
  range: number;
  register: number;
  density: number;
  chordCount: number;
  lyricCount: number;
}

function calculateStats(
  section: Section,
  notes: MusicalNote[],
  chords: any[],
  lyrics: any[],
): SectionStats {
  const sectionNotes = notes.filter(
    (n) => n.measure >= section.startMeasure && n.measure <= section.endMeasure,
  );
  const sectionChords = chords.filter(
    (c) => c.measure >= section.startMeasure && c.measure <= section.endMeasure,
  );
  const sectionLyrics = lyrics.filter((l) => l.sectionId === section.id);

  const midis = sectionNotes.map((n) => n.midi);
  const range = midis.length > 0 ? Math.max(...midis) - Math.min(...midis) : 0;
  const register = midis.length > 0 ? midis.reduce((a, b) => a + b, 0) / midis.length : 0;

  const lengthInMeasures = section.endMeasure - section.startMeasure + 1;
  const density = sectionNotes.length / lengthInMeasures;

  const lyricCount = sectionLyrics.reduce((acc, line) => acc + line.words.length, 0);

  return { range, register, density, chordCount: sectionChords.length, lyricCount };
}

interface SectionComparisonProps {
  baseSection: Section;
}

export function SectionComparison({ baseSection }: SectionComparisonProps) {
  const { musicalDocument } = useCanvasStore();
  const [compareToId, setCompareToId] = useState<string>("");

  const otherSections = musicalDocument.sections.filter((s) => s.id !== baseSection.id);
  const compareSection = musicalDocument.sections.find((s) => s.id === compareToId);

  const baseStats = useMemo(
    () =>
      calculateStats(
        baseSection,
        musicalDocument.notes,
        musicalDocument.chords,
        musicalDocument.lyrics,
      ),
    [baseSection, musicalDocument],
  );

  const compareStats = useMemo(
    () =>
      compareSection
        ? calculateStats(
            compareSection,
            musicalDocument.notes,
            musicalDocument.chords,
            musicalDocument.lyrics,
          )
        : null,
    [compareSection, musicalDocument],
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Compare Sections
        </h3>
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm">
        <div className="font-semibold text-primary">{baseSection.label}</div>
        <div>
          <Select value={compareToId} onValueChange={setCompareToId}>
            <SelectTrigger className="h-7 text-xs">
              <SelectValue placeholder="Select section..." />
            </SelectTrigger>
            <SelectContent>
              {otherSections.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {compareStats && (
        <div className="space-y-3 pt-2">
          <ComparisonRow
            label="Melodic Range (semitones)"
            base={baseStats.range}
            compare={compareStats.range}
          />
          <ComparisonRow
            label="Avg Register (MIDI)"
            base={Math.round(baseStats.register)}
            compare={Math.round(compareStats.register)}
          />
          <ComparisonRow
            label="Density (notes/measure)"
            base={Math.round(baseStats.density * 10) / 10}
            compare={Math.round(compareStats.density * 10) / 10}
          />
          <ComparisonRow
            label="Chord Count"
            base={baseStats.chordCount}
            compare={compareStats.chordCount}
          />
          <ComparisonRow
            label="Lyric Count (words)"
            base={baseStats.lyricCount}
            compare={compareStats.lyricCount}
          />
        </div>
      )}
    </div>
  );
}

function ComparisonRow({ label, base, compare }: { label: string; base: number; compare: number }) {
  const diff = compare - base;
  const isPositive = diff > 0;
  const isZero = diff === 0;

  return (
    <div className="flex flex-col gap-1 text-xs">
      <div className="text-muted-foreground">{label}</div>
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-accent/30 rounded p-1.5 px-2 font-mono">{base}</div>
        <div className="bg-accent/30 rounded p-1.5 px-2 font-mono flex justify-between items-center">
          <span>{compare}</span>
          {!isZero && (
            <span className={isPositive ? "text-primary" : "text-melody"}>
              {isPositive ? "+" : ""}
              {typeof diff === "number" && !Number.isInteger(diff) ? diff.toFixed(1) : diff}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
