import { useCanvasStore } from "@/features/canvas/canvas-store";
import { ChordSymbol } from "@/components/music/primitives";
import { ChordEditorPopover } from "@/features/harmony/components/chord-editor-popover";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function ChordChart() {
  const { musicalDocument, selectedChordId, setSelectedChordId, clearSelection } = useCanvasStore();
  const { chords, measures, sections, timeSignature } = musicalDocument;

  const totalMeasures = measures.length > 0 ? Math.max(...measures.map((m) => m.number)) : 8;

  const handleChordClick = (e: React.MouseEvent, chordId: string) => {
    e.stopPropagation();
    setSelectedChordId(chordId);
  };

  const handleBackgroundClick = () => {
    clearSelection();
  };

  return (
    <div className="surface-panel p-5 flex flex-col gap-4 overflow-y-auto h-full min-h-[400px]">
      <div className="flex items-center justify-between border-b border-border pb-3 shrink-0">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Chord Chart
        </h2>
        <div className="text-xs font-mono text-muted-foreground">
          {timeSignature.numerator}/{timeSignature.denominator}
        </div>
      </div>

      <div className="flex-1" onClick={handleBackgroundClick}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: totalMeasures }).map((_, i) => {
            const measureNumber = i + 1;
            const measureChords = chords
              .filter((c) => c.measure === measureNumber)
              .sort((a, b) => a.beat - b.beat);

            const section = sections.find(
              (s) => measureNumber >= s.startMeasure && measureNumber <= s.endMeasure,
            );
            const isSectionStart = section?.startMeasure === measureNumber;

            return (
              <div key={`m-${measureNumber}`} className="flex flex-col">
                {isSectionStart ? (
                  <div className="text-[10px] font-bold uppercase tracking-wider text-primary mb-1 mt-2">
                    {section.label}
                  </div>
                ) : (
                  <div className="h-[22px]" /> // spacer to align with section labels
                )}

                <div className="flex-1 bg-accent/20 border border-border rounded-lg p-3 relative flex items-center justify-center min-h-[80px] group">
                  <span className="absolute top-1.5 left-2 text-[9px] font-mono text-muted-foreground/40">
                    {measureNumber}
                  </span>

                  {measureChords.length === 0 ? (
                    <EmptyMeasureCell measure={measureNumber} />
                  ) : (
                    <div className="flex flex-wrap gap-4 items-center justify-center w-full">
                      {measureChords.map((chord) => (
                        <ChordCell key={chord.id} chord={chord} />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function EmptyMeasureCell({ measure }: { measure: number }) {
  const [open, setOpen] = useState(false);
  return (
    <ChordEditorPopover measure={measure} beat={1} open={open} onOpenChange={setOpen}>
      <button
        className="text-muted-foreground/30 font-serif text-lg group-hover:text-muted-foreground/60 transition-colors w-full h-full flex items-center justify-center"
        onClick={() => setOpen(true)}
      >
        %
      </button>
    </ChordEditorPopover>
  );
}

function ChordCell({ chord }: { chord: any }) {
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
        className="flex flex-col items-center gap-1 cursor-pointer"
        onClick={handleChordClick}
        onDoubleClick={handleDoubleClick}
      >
        <ChordSymbol
          root={chord.root}
          quality={chord.quality}
          bass={chord.bass}
          selected={selectedChordId === chord.id}
          className="text-2xl"
        />
        <span className="text-[8px] font-mono text-muted-foreground opacity-50">
          bt {chord.beat}
        </span>
      </div>
    </ChordEditorPopover>
  );
}
