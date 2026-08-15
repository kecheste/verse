import { useMemo } from "react";
import { useCanvasStore } from "@/features/canvas/canvas-store";
import { usePlaybackStore } from "@/features/playback/playback-store";
import type { Section, MusicalNote } from "@/music/theory/musical-document";
import { cn } from "@/lib/utils";

interface SectionMacroStats {
  id: string;
  label: string;
  startMeasure: number;
  endMeasure: number;
  measureCount: number;
  noteDensity: number;
  lyricDensity: number;
  chordComplexity: number;
  melodicRange: number;
}

export function SongMap() {
  const { musicalDocument } = useCanvasStore();
  const { seek, ppqn } = usePlaybackStore();

  const { sections, notes, chords, lyrics, timeSignature } = musicalDocument;

  const totalMeasures = sections.length > 0 ? sections[sections.length - 1].endMeasure : 8;

  const macroStats: SectionMacroStats[] = useMemo(() => {
    return sections.map((section) => {
      const measureCount = section.endMeasure - section.startMeasure + 1;

      const sNotes = notes.filter(
        (n) => n.measure >= section.startMeasure && n.measure <= section.endMeasure,
      );
      const sChords = chords.filter(
        (c) => c.measure >= section.startMeasure && c.measure <= section.endMeasure,
      );
      const sLyrics = lyrics.filter((l) => l.sectionId === section.id);

      const noteDensity = sNotes.length / measureCount;
      const lyricDensity = sLyrics.reduce((acc, line) => acc + line.words.length, 0) / measureCount;

      // Basic complexity measure: number of non-major/minor chords or total unique chords
      const chordComplexity = sChords.length / measureCount;

      const midis = sNotes.map((n) => n.midi);
      const melodicRange = midis.length > 1 ? Math.max(...midis) - Math.min(...midis) : 0;

      return {
        id: section.id,
        label: section.label,
        startMeasure: section.startMeasure,
        endMeasure: section.endMeasure,
        measureCount,
        noteDensity,
        lyricDensity,
        chordComplexity,
        melodicRange,
      };
    });
  }, [sections, notes, chords, lyrics]);

  const maxNoteDensity = Math.max(...macroStats.map((s) => s.noteDensity), 1);
  const maxLyricDensity = Math.max(...macroStats.map((s) => s.lyricDensity), 1);
  const maxChordComplexity = Math.max(...macroStats.map((s) => s.chordComplexity), 1);
  const maxMelodicRange = Math.max(...macroStats.map((s) => s.melodicRange), 1);

  const handleSectionClick = (startMeasure: number) => {
    const ticksPerMeasure = timeSignature.numerator * ppqn;
    seek((startMeasure - 1) * ticksPerMeasure);
  };

  return (
    <div className="surface-panel p-5 flex flex-col gap-6 overflow-y-auto h-full min-h-[400px]">
      <div className="flex items-center justify-between border-b border-border pb-3 shrink-0">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Song Map
        </h2>
        <div className="text-xs text-muted-foreground">Macro Architecture</div>
      </div>

      <div className="flex flex-col gap-8 flex-1">
        {/* Section Blocks */}
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase text-muted-foreground mb-4">Structure</h3>
          <div className="flex h-12 w-full gap-1 rounded overflow-hidden">
            {macroStats.map((stat) => (
              <div
                key={`struct-${stat.id}`}
                className="bg-primary/20 hover:bg-primary/30 transition-colors border-r border-border cursor-pointer flex items-center justify-center relative group"
                style={{ width: `${(stat.measureCount / totalMeasures) * 100}%` }}
                onClick={() => handleSectionClick(stat.startMeasure)}
              >
                <span className="text-[10px] font-bold tracking-wider text-primary truncate px-2">
                  {stat.label}
                </span>
                <div className="absolute -bottom-6 opacity-0 group-hover:opacity-100 text-[9px] text-muted-foreground transition-opacity whitespace-nowrap">
                  m.{stat.startMeasure}-{stat.endMeasure}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Note Density */}
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase text-muted-foreground">Note Density</h3>
          <div className="flex h-8 w-full gap-1 items-end">
            {macroStats.map((stat) => (
              <div
                key={`nd-${stat.id}`}
                className="bg-melody/80 rounded-t"
                style={{
                  width: `${(stat.measureCount / totalMeasures) * 100}%`,
                  height: `${(stat.noteDensity / maxNoteDensity) * 100}%`,
                  minHeight: "2px",
                }}
              />
            ))}
          </div>
        </div>

        {/* Lyric Density */}
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase text-muted-foreground">Lyric Density</h3>
          <div className="flex h-8 w-full gap-1 items-end">
            {macroStats.map((stat) => (
              <div
                key={`ld-${stat.id}`}
                className="bg-purple-500/80 rounded-t"
                style={{
                  width: `${(stat.measureCount / totalMeasures) * 100}%`,
                  height: `${(stat.lyricDensity / maxLyricDensity) * 100}%`,
                  minHeight: "2px",
                }}
              />
            ))}
          </div>
        </div>

        {/* Melodic Range */}
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase text-muted-foreground">Melodic Range</h3>
          <div className="flex h-8 w-full gap-1 items-end">
            {macroStats.map((stat) => (
              <div
                key={`mr-${stat.id}`}
                className="bg-blue-500/80 rounded-t"
                style={{
                  width: `${(stat.measureCount / totalMeasures) * 100}%`,
                  height: `${(stat.melodicRange / maxMelodicRange) * 100}%`,
                  minHeight: "2px",
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
