import { useState, useEffect } from "react";
import { useCanvasStore } from "../../canvas/canvas-store";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CHROMATIC_NOTES } from "@/music/theory";
import type { ChromaticNote, ChordQuality } from "@/music/theory";
import { cn } from "@/lib/utils";
import { Music } from "lucide-react";

interface ChordEditorPopoverProps {
  chordId?: string; // If editing an existing chord
  measure: number;
  beat: number;
  children: React.ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const QUALITIES = [
  { value: "major", label: "Major" },
  { value: "minor", label: "Minor" },
  { value: "diminished", label: "Diminished" },
  { value: "augmented", label: "Augmented" },
  { value: "7", label: "Dominant 7" },
  { value: "maj7", label: "Major 7" },
  { value: "m7", label: "Minor 7" },
  { value: "m7b5", label: "Half-Diminished 7" },
  { value: "dim7", label: "Fully Diminished 7" },
];

export function ChordEditorPopover({
  chordId,
  measure,
  beat,
  children,
  open,
  onOpenChange,
}: ChordEditorPopoverProps) {
  const { musicalDocument, updateChords } = useCanvasStore();

  const existingChord = chordId ? musicalDocument.chords.find((c) => c.id === chordId) : null;

  const [root, setRoot] = useState<ChromaticNote>(existingChord?.root ?? "C");
  const [quality, setQuality] = useState<ChordQuality>(existingChord?.quality ?? "major");
  const [bass, setBass] = useState<string>(existingChord?.bass ?? "");

  // Update local state when existing chord changes
  useEffect(() => {
    if (open) {
      if (existingChord) {
        setRoot(existingChord.root);
        setQuality(existingChord.quality);
        setBass(existingChord.bass ?? "");
      } else {
        // Find if there's any active chord context to inherit, otherwise default
        setRoot("C");
        setQuality("major");
        setBass("");
      }
    }
  }, [open, existingChord]);

  const handleSave = () => {
    // Basic validation
    if (!root) return;

    // Instead of replacing all chords, we should just update this specific chord.
    // However, `updateChords` currently replaces the entire chords array.
    let newChords = [...musicalDocument.chords];

    if (existingChord) {
      // Update existing
      newChords = newChords.map((c) => {
        if (c.id === existingChord.id) {
          return { ...c, root, quality, bass: (bass as ChromaticNote) || undefined };
        }
        return c;
      });
    } else {
      // Add new
      newChords.push({
        id: `chord-${Date.now()}`,
        root,
        quality,
        bass: (bass as ChromaticNote) || undefined,
        measure,
        beat,
        duration: 4, // Give a default duration for new chords
      });
    }

    updateChords(newChords);
    onOpenChange(false);
  };

  const handleDelete = () => {
    if (existingChord) {
      const newChords = musicalDocument.chords.filter((c) => c.id !== existingChord.id);
      updateChords(newChords);
    }
    onOpenChange(false);
  };

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="start">
        <div className="p-3 border-b border-border bg-accent/10 flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <Music className="size-3" /> {existingChord ? "Edit Chord" : "Add Chord"}
          </h3>
          <span className="text-[10px] text-muted-foreground/60">
            m.{measure} b.{beat}
          </span>
        </div>

        <div className="p-4 space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground">Root</label>
            <div className="grid grid-cols-6 gap-1">
              {CHROMATIC_NOTES.map((n) => (
                <button
                  key={n}
                  onClick={() => setRoot(n)}
                  className={cn(
                    "h-8 text-xs font-mono rounded border transition-colors",
                    root === n
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-accent/30 border-border hover:bg-accent/60",
                  )}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground">Quality</label>
            <div className="grid grid-cols-2 gap-1">
              {QUALITIES.map((q) => (
                <button
                  key={q.value}
                  onClick={() => setQuality(q.value as ChordQuality)}
                  className={cn(
                    "h-7 text-[10px] font-medium rounded border transition-colors truncate px-2 text-left",
                    quality === q.value
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-accent/30 border-border hover:bg-accent/60",
                  )}
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground">
              Bass Note (Optional)
            </label>
            <Input
              value={bass}
              onChange={(e) => setBass(e.target.value)}
              placeholder="e.g. F#"
              className="h-8 text-xs font-mono"
            />
          </div>

          <div className="flex gap-2 pt-2 border-t border-border mt-2">
            <Button onClick={handleSave} size="sm" className="flex-1 h-8 text-xs">
              Save Chord
            </Button>
            {existingChord && (
              <Button
                onClick={handleDelete}
                size="sm"
                variant="destructive"
                className="h-8 text-xs px-3"
              >
                Remove
              </Button>
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
