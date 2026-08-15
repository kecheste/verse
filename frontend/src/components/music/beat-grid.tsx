import { useMemo } from "react";
import { useCanvasStore } from "@/features/canvas/canvas-store";
import { usePlaybackStore } from "@/features/playback/playback-store";
import { midiToNote, buildChord } from "@/music/theory";
import { runMelodyDoctor } from "@/features/analysis/lib/melody-doctor";
import { ChordSymbol } from "@/components/music/primitives";
import { ChordEditorPopover } from "@/features/harmony/components/chord-editor-popover";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { AlertTriangle, Lightbulb } from "lucide-react";

export function BeatGrid() {
  const { musicalDocument, selectedNoteIds, selectedChordId, setSelectedNoteIds, clearSelection } =
    useCanvasStore();
  const { currentTick } = usePlaybackStore();

  const { notes, chords, measures, ppqn, timeSignature } = musicalDocument;

  // Determine grid dimensions
  const minMidi = useMemo(() => {
    if (notes.length === 0) return 60; // C4
    return Math.min(...notes.map((n) => n.midi)) - 2;
  }, [notes]);

  const maxMidi = useMemo(() => {
    if (notes.length === 0) return 72; // C5
    return Math.max(...notes.map((n) => n.midi)) + 2;
  }, [notes]);

  const totalMeasures = measures.length > 0 ? Math.max(...measures.map((m) => m.number)) : 8;
  const beatsPerMeasure = timeSignature.numerator;
  const ticksPerBeat = ppqn;
  const totalTicks = totalMeasures * beatsPerMeasure * ticksPerBeat;

  // Visual constants
  const PITCH_HEIGHT = 16;
  const TICK_WIDTH = 0.05; // pixels per tick (e.g. 480 ticks = 24px)
  const BEAT_WIDTH = ticksPerBeat * TICK_WIDTH;
  const MEASURE_WIDTH = BEAT_WIDTH * beatsPerMeasure;
  const CHORD_TRACK_HEIGHT = 40;

  const gridHeight = (maxMidi - minMidi + 1) * PITCH_HEIGHT;
  const totalHeight = gridHeight + CHORD_TRACK_HEIGHT;
  const gridWidth = totalTicks * TICK_WIDTH;

  // Determine chord tones if a chord is selected
  const activeChordTones = useMemo(() => {
    if (!selectedChordId) return new Set<string>();
    const chord = chords.find((c) => c.id === selectedChordId);
    if (!chord) return new Set<string>();
    const built = buildChord(chord.root, chord.quality);
    return new Set(built.notes); // Set of pitch classes like "C", "G"
  }, [selectedChordId, chords]);

  // Run Melody Doctor
  const melodyInsights = useMemo(() => {
    return runMelodyDoctor(notes, musicalDocument.keySignature, chords);
  }, [notes, musicalDocument.keySignature, chords]);

  const handleNoteClick = (e: React.MouseEvent, noteId: string) => {
    e.stopPropagation();
    setSelectedNoteIds([noteId]);
  };

  const handleBackgroundClick = () => {
    clearSelection();
  };

  return (
    <div className="surface-panel p-5 flex flex-col gap-4 overflow-hidden h-full min-h-[300px]">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Beat Grid
        </h2>
      </div>

      <div
        className="flex-1 overflow-auto relative bg-accent/10 border border-border rounded-lg"
        onClick={handleBackgroundClick}
      >
        <div className="relative" style={{ width: `${gridWidth}px`, height: `${totalHeight}px` }}>
          {/* Background Grid Lines - Measures */}
          {Array.from({ length: totalMeasures }).map((_, i) => (
            <div
              key={`measure-${i}`}
              className="absolute top-0 bottom-0 border-l border-border/60 pointer-events-none"
              style={{ left: `${i * MEASURE_WIDTH}px` }}
            >
              <div className="text-[9px] font-mono text-muted-foreground/50 p-1 mt-10">
                m.{i + 1}
              </div>
            </div>
          ))}

          {/* Background Grid Lines - Beats */}
          {Array.from({ length: totalMeasures * beatsPerMeasure }).map((_, i) => (
            <div
              key={`beat-${i}`}
              className={cn(
                "absolute top-0 bottom-0 border-l pointer-events-none",
                i % beatsPerMeasure === 0 ? "border-transparent" : "border-border/30",
              )}
              style={{ left: `${i * BEAT_WIDTH}px` }}
            />
          ))}

          {/* Background Grid Lines - Pitches */}
          {Array.from({ length: maxMidi - minMidi + 1 }).map((_, i) => {
            const midi = maxMidi - i;
            const { note, isAccidental } = midiToNote(midi);
            return (
              <div
                key={`pitch-${midi}`}
                className={cn(
                  "absolute left-0 right-0 border-b pointer-events-none flex items-center px-2",
                  isAccidental ? "bg-muted-foreground/5 border-transparent" : "border-border/40",
                )}
                style={{
                  top: `${CHORD_TRACK_HEIGHT + i * PITCH_HEIGHT}px`,
                  height: `${PITCH_HEIGHT}px`,
                }}
              >
                {!isAccidental && (
                  <span className="text-[8px] font-mono text-muted-foreground/30">{note}</span>
                )}
              </div>
            );
          })}

          {/* Chord Track */}
          <div
            className="absolute top-0 left-0 right-0 border-b border-border/60 bg-background/95 z-20"
            style={{ height: `${CHORD_TRACK_HEIGHT}px`, width: `${gridWidth}px` }}
          >
            {chords.map((chord) => {
              const tick =
                (chord.measure - 1) * beatsPerMeasure * ticksPerBeat +
                (chord.beat - 1) * ticksPerBeat;
              const left = tick * TICK_WIDTH;
              return (
                <div
                  key={chord.id}
                  className="absolute top-0 bottom-0 flex items-center px-2 border-l border-border/30"
                  style={{ left: `${left}px` }}
                >
                  <ChordTrackCell chord={chord} />
                </div>
              );
            })}
          </div>

          {/* Notes */}
          {notes.map((note) => {
            const isSelected = selectedNoteIds.includes(note.id);
            const pitchClass = midiToNote(note.midi).note;
            const isChordTone = activeChordTones.has(pitchClass);

            const top = CHORD_TRACK_HEIGHT + (maxMidi - note.midi) * PITCH_HEIGHT;
            const left = note.startTick * TICK_WIDTH;
            const width = note.durationTicks * TICK_WIDTH;

            const noteInsights = melodyInsights.filter((i) => i.noteId === note.id);
            const hasWarning = noteInsights.some((i) => i.type === "warning");
            const hasSuggestion = noteInsights.some((i) => i.type === "suggestion");

            return (
              <div
                key={note.id}
                onClick={(e) => handleNoteClick(e, note.id)}
                className={cn(
                  "absolute rounded-sm border cursor-pointer transition-all duration-100 flex items-center justify-center overflow-hidden",
                  isSelected
                    ? "bg-primary border-primary-foreground shadow-[0_0_8px_rgba(255,255,255,0.4)] z-20"
                    : isChordTone
                      ? "bg-melody border-melody-foreground/50 shadow-[0_0_6px_rgba(var(--melody),0.3)] z-10"
                      : hasWarning
                        ? "bg-warning/80 border-warning-foreground z-10"
                        : "bg-primary/40 border-primary/20 hover:bg-primary/60 z-10",
                )}
                style={{
                  top: `${top}px`,
                  left: `${left}px`,
                  width: `${width}px`,
                  height: `${PITCH_HEIGHT - 2}px`,
                  marginTop: "1px",
                }}
              >
                {width > 20 && noteInsights.length === 0 && (
                  <span className="text-[8px] font-mono text-white/80 pointer-events-none">
                    {pitchClass}
                  </span>
                )}
                {hasWarning && (
                  <AlertTriangle className="size-3 text-warning-foreground pointer-events-none" />
                )}
                {!hasWarning && hasSuggestion && (
                  <Lightbulb className="size-3 text-white pointer-events-none" />
                )}
              </div>
            );
          })}

          {/* Playhead */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-destructive shadow-[0_0_4px_rgba(var(--destructive),0.5)] pointer-events-none z-30"
            style={{
              left: `${currentTick * TICK_WIDTH}px`,
              transition: "left 0.1s linear",
            }}
          />
        </div>
      </div>
    </div>
  );
}

function ChordTrackCell({ chord }: { chord: any }) {
  const { selectedChordId, setSelectedChordId } = useCanvasStore();
  const [open, setOpen] = useState(false);

  const handleChordClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedChordId(chord.id);
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setOpen(true);
  };

  return (
    <ChordEditorPopover
      chordId={chord.id}
      measure={chord.measure}
      beat={chord.beat}
      open={open}
      onOpenChange={setOpen}
    >
      <div
        className="flex flex-col items-start cursor-pointer hover:bg-accent/20 p-1 rounded"
        onClick={handleChordClick}
        onDoubleClick={handleDoubleClick}
      >
        <ChordSymbol
          root={chord.root}
          quality={chord.quality}
          bass={chord.bass}
          selected={selectedChordId === chord.id}
        />
      </div>
    </ChordEditorPopover>
  );
}
