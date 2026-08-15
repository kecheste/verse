import { useEffect, useRef, useState } from "react";
import { useCanvasStore } from "@/features/canvas/canvas-store";
import { usePlaybackStore } from "@/features/playback/playback-store";
import { createRenderer } from "@/music/notation/renderer";
import type { NotationRenderer } from "@/music/notation/renderer";
import "abcjs/abcjs-audio.css";

export function LeadSheet() {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<NotationRenderer | null>(null);
  const [scale, setScale] = useState(1.2);

  const { musicalDocument, selectedNoteIds } = useCanvasStore();
  const { currentTick } = usePlaybackStore();

  // Initialize and clean up renderer
  useEffect(() => {
    rendererRef.current = createRenderer();
    return () => {
      rendererRef.current?.destroy();
      rendererRef.current = null;
    };
  }, []);

  // Render on document change
  useEffect(() => {
    if (!containerRef.current || !rendererRef.current) return;

    rendererRef.current.render(
      containerRef.current,
      musicalDocument.notes,
      musicalDocument.measures,
      musicalDocument.keySignature,
      musicalDocument.timeSignature,
      musicalDocument.chords,
      { scale },
    );
  }, [musicalDocument, scale]);

  // Update selection
  useEffect(() => {
    if (rendererRef.current) {
      rendererRef.current.updateSelection(selectedNoteIds);
    }
  }, [selectedNoteIds]);

  // Update playhead
  useEffect(() => {
    if (rendererRef.current) {
      rendererRef.current.updatePlayhead(currentTick);
    }
  }, [currentTick]);

  return (
    <div className="surface-panel p-5 flex flex-col gap-4 overflow-y-auto h-full min-h-[400px]">
      <div className="flex items-center justify-between border-b border-border pb-3 shrink-0">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Lead Sheet
        </h2>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setScale((s) => Math.max(0.5, s - 0.1))}
            className="text-xs bg-accent hover:bg-accent/80 px-2 py-1 rounded"
          >
            A-
          </button>
          <button
            onClick={() => setScale((s) => Math.min(2.5, s + 0.1))}
            className="text-xs bg-accent hover:bg-accent/80 px-2 py-1 rounded"
          >
            A+
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto bg-white dark:bg-zinc-900 rounded-lg border border-border p-4 text-black dark:text-white">
        <div ref={containerRef} className="w-full min-w-[800px]" />
      </div>
    </div>
  );
}
