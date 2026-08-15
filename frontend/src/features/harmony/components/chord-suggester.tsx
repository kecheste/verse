import { useState, useMemo } from "react";
import { useCanvasStore } from "../../canvas/canvas-store";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { parseKey, analyseChord, buildChord } from "@/music/theory";
import { Sparkles, ShieldCheck, Zap, HelpCircle } from "lucide-react";
import { ChordSymbol, ScaleDegree } from "@/components/music/primitives";
import { cn } from "@/lib/utils";
import type { ChromaticNote, ChordQuality } from "@/music/theory";

interface Suggestion {
  root: ChromaticNote;
  quality: ChordQuality;
  description: string;
}

const MODES = [
  { id: "safe", label: "Safe", icon: ShieldCheck, color: "text-blue-500" },
  { id: "interesting", label: "Interesting", icon: Sparkles, color: "text-purple-500" },
  { id: "unexpected", label: "Unexpected", icon: Zap, color: "text-orange-500" },
  { id: "experimental", label: "Experimental", icon: HelpCircle, color: "text-red-500" },
];

export function ChordSuggester() {
  const { musicalDocument, selectedChordId } = useCanvasStore();
  const [mode, setMode] = useState<string>("safe");

  const selectedChord = useMemo(() => {
    return musicalDocument.chords.find((c) => c.id === selectedChordId);
  }, [musicalDocument.chords, selectedChordId]);

  const parsedKey = useMemo(() => {
    return parseKey(`${musicalDocument.keySignature.root} ${musicalDocument.keySignature.scale}`);
  }, [musicalDocument.keySignature]);

  const suggestions: Suggestion[] = useMemo(() => {
    if (!parsedKey) return [];

    // MOCK DATA based on key
    const isMajor = parsedKey.scale === "major";

    // Simplistic mock logic just for demonstration
    if (mode === "safe") {
      return isMajor
        ? [
            {
              root: "F",
              quality: "major",
              description: "Diatonic IV. Creates open, brighter movement.",
            },
            { root: "G", quality: "major", description: "Diatonic V. Creates strong tension." },
            { root: "A", quality: "minor", description: "Diatonic vi. Stable and reflective." },
          ]
        : [
            { root: "D", quality: "minor", description: "Diatonic iv. Darker, prepares dominant." },
            { root: "E", quality: "minor", description: "Diatonic v. Natural minor movement." },
            { root: "F", quality: "major", description: "Diatonic VI. Relative major shift." },
          ];
    }

    if (mode === "interesting") {
      return isMajor
        ? [
            {
              root: "D",
              quality: "minor",
              description: "Diatonic ii. Jazzier approach to dominant.",
            },
            { root: "E", quality: "minor", description: "Diatonic iii. Gentle, melancholic." },
            {
              root: "B",
              quality: "halfDiminished7",
              description: "Diatonic vii°. Adds color and tension.",
            },
          ]
        : [
            {
              root: "E",
              quality: "major",
              description: "Major V (Harmonic minor). Stronger resolution.",
            },
            { root: "G", quality: "major", description: "Diatonic VII. Triumphant lift." },
            {
              root: "B",
              quality: "diminished",
              description: "Diatonic ii°. Creates leading tone pull.",
            },
          ];
    }

    if (mode === "unexpected") {
      return isMajor
        ? [
            { root: "A#", quality: "major", description: "Borrowed ♭VII. Bluesy, darker." },
            { root: "E", quality: "major", description: "Secondary dominant (V/vi). Pulls to vi." },
            { root: "G#", quality: "major", description: "Borrowed ♭VI. Epic, cinematic." },
          ]
        : [
            {
              root: "D",
              quality: "major",
              description: "Borrowed IV (Dorian). Brightens the minor.",
            },
            { root: "F", quality: "minor", description: "Minor v (Phrygian). Very dark." },
            { root: "A", quality: "major", description: "Picardy Third preparation." },
          ];
    }

    // experimental
    return [
      {
        root: "F#",
        quality: "major",
        description: "Tritone substitution. Intense jazz tension.",
      },
      { root: "C#", quality: "major", description: "Neapolitan chord. Dramatic chromaticism." },
      { root: "A", quality: "augmented", description: "Symmetrical dissonance. Very floaty." },
    ];
  }, [parsedKey, mode]);

  if (!selectedChord || !parsedKey) {
    return null;
  }

  return (
    <div className="space-y-4 pt-4 border-t border-border mt-4">
      <div className="flex items-center justify-between">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <Sparkles className="size-3" /> Harmonic Explorer
        </h3>
        <span className="text-[9px] text-muted-foreground/60 uppercase tracking-widest border px-1 rounded">
          Beta
        </span>
      </div>

      <Tabs value={mode} onValueChange={setMode} className="w-full">
        <TabsList className="grid w-full grid-cols-4 h-8 bg-accent/30 p-0.5">
          {MODES.map((m) => (
            <TabsTrigger key={m.id} value={m.id} className="text-[10px] h-full capitalize">
              {m.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="space-y-2">
        {suggestions.map((suggestion, idx) => {
          const analysis = analyseChord(buildChord(suggestion.root, suggestion.quality), parsedKey);

          return (
            <div
              key={idx}
              className="flex gap-3 p-3 rounded-lg border border-border bg-accent/10 hover:bg-accent/30 transition-colors cursor-pointer group"
            >
              <div className="shrink-0 pt-0.5 space-y-1">
                <ChordSymbol root={suggestion.root} quality={suggestion.quality} />
                {analysis && (
                  <ScaleDegree
                    degree={analysis.degree}
                    quality={suggestion.quality.includes("minor") ? "minor" : "major"}
                  />
                )}
              </div>
              <div className="space-y-1">
                <div className="text-xs text-muted-foreground leading-relaxed group-hover:text-foreground transition-colors">
                  {suggestion.description}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="text-[10px] text-muted-foreground/60 text-center italic pt-2">
        Click a chord to hear it. Drag to canvas to apply. (Coming soon)
      </div>
    </div>
  );
}
