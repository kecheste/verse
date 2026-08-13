import { useState, useRef, useEffect } from "react";
import { useCanvasStore } from "../canvas-store";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Edit3, Check, Eye } from "lucide-react";
import { ChordSymbol, ScaleDegree } from "@/components/music/primitives";
import { parseKey, buildChord, analyseChord, formatChord } from "@/music/theory";

export function LyricsEditor() {
  const {
    musicalDocument,
    activeMode,
    theoryMode,
    selectedChordId,
    setSelectedChordId,
    updateLyrics,
    updateChords,
  } = useCanvasStore();

  const [isEditing, setIsEditing] = useState(false);
  const [textValue, setTextValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Load raw text representation of document when starting edit
  const getRawText = () => {
    const lines = musicalDocument.lyrics;
    const sections = musicalDocument.sections;
    let output = "";

    // Group lines by sections
    sections.forEach((sec) => {
      output += `[${sec.label}]\n`;
      const secLines = lines.filter((l) => l.sectionId === sec.id);
      secLines.forEach((l) => {
        output += `${l.rawText}\n`;
      });
      output += "\n";
    });

    if (output.trim() === "") {
      // Fallback
      return lines.map((l) => l.rawText).join("\n");
    }
    return output.trim();
  };

  const handleStartEdit = () => {
    setTextValue(getRawText());
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    updateLyrics(textValue);
    setIsEditing(false);
  };

  // Auto-focus textarea on edit mode start
  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isEditing]);

  const parsedKey = parseKey(
    `${musicalDocument.keySignature.root} ${musicalDocument.keySignature.scale}`
  );

  // Handle chord add/modification
  const handleChordClick = (chordId: string) => {
    setSelectedChordId(selectedChordId === chordId ? null : chordId);
  };

  const handleAddChordToLine = (lineId: string, wordIdx: number) => {
    const root = prompt("Enter Chord Root (e.g. C, F#, Ab):", "C");
    if (!root) return;
    const quality = prompt("Enter Chord Quality (major, minor, diminished, dominant7, major7, minor7, sus2, sus4):", "major") as any;
    if (!quality) return;

    // Find measure related to this line roughly
    const line = musicalDocument.lyrics.find(l => l.id === lineId);
    const sec = musicalDocument.sections.find(s => s.id === line?.sectionId);
    const measure = sec ? sec.startMeasure : 1;

    const newChord = {
      id: `chord_${Math.random().toString(36).substring(2, 9)}`,
      root: root as any,
      quality: quality || "major",
      measure,
      beat: Math.min(wordIdx + 1, 4),
      duration: 4,
    };

    updateChords([...musicalDocument.chords, newChord]);
  };

  return (
    <div className="surface-panel p-5 min-h-[500px] flex flex-col gap-4 relative">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Song Canvas — {activeMode.toUpperCase()} VIEW
          </h2>
        </div>
        <div className="flex gap-2">
          {isEditing ? (
            <Button size="sm" variant="default" onClick={handleSaveEdit} className="gap-1.5">
              <Check className="size-3.5" />
              Done Editing
            </Button>
          ) : (
            <Button size="sm" variant="outline" onClick={handleStartEdit} className="gap-1.5">
              <Edit3 className="size-3.5" />
              Write Lyrics & Sections
            </Button>
          )}
        </div>
      </div>

      {isEditing ? (
        <div className="flex-1 flex flex-col gap-2">
          <Textarea
            ref={textareaRef}
            value={textValue}
            onChange={(e) => setTextValue(e.target.value)}
            className="flex-1 min-h-[400px] resize-none font-mono text-sm leading-6 p-4 focus:ring-primary focus:border-primary"
            placeholder="Type lyrics here... Use bracket headers like [Verse 1] or [Chorus] to structure sections."
          />
          <div className="text-xs text-muted-foreground/60 flex justify-between">
            <span>Press Cmd+S / Ctrl+S to save changes</span>
            <span>Structured parsing mode active</span>
          </div>
        </div>
      ) : (
        <div className="flex-1 space-y-6 overflow-y-auto pr-1">
          {musicalDocument.sections.map((section) => {
            const sectionLines = musicalDocument.lyrics.filter((l) => l.sectionId === section.id);

            return (
              <div key={section.id} className="space-y-3 group/section border-l-2 border-border pl-4 hover:border-primary/40 transition-colors">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs uppercase tracking-widest text-primary font-semibold">
                    {section.label}
                  </span>
                  <span className="text-[10px] text-muted-foreground/40 font-mono">
                    m.{section.startMeasure} - {section.endMeasure}
                  </span>
                </div>

                <div className="space-y-4">
                  {sectionLines.map((line) => {
                    return (
                      <div key={line.id} className="space-y-1 relative">
                        {/* Chord track bar above lyrics */}
                        {activeMode !== "lyrics" && (
                          <div className="flex gap-2 min-h-6 items-center flex-wrap">
                            {line.words.map((word, wordIdx) => {
                              // Find chord matching this approximate section position if any
                              const matchedChord = musicalDocument.chords.find(
                                (c) =>
                                  c.measure === section.startMeasure &&
                                  c.beat === Math.min(wordIdx + 1, 4)
                              );

                              if (matchedChord) {
                                const activeAnalysis = parsedKey
                                  ? analyseChord(
                                      buildChord(matchedChord.root, matchedChord.quality),
                                      parsedKey
                                    )
                                  : null;

                                return (
                                  <div key={matchedChord.id} className="flex flex-col items-center">
                                    <ChordSymbol
                                      root={matchedChord.root}
                                      quality={matchedChord.quality}
                                      selected={selectedChordId === matchedChord.id}
                                      onClick={() => handleChordClick(matchedChord.id)}
                                    />
                                    {theoryMode && activeAnalysis && (
                                      <ScaleDegree
                                        degree={activeAnalysis.degree}
                                        quality={
                                          matchedChord.quality.includes("minor") ? "minor" : "major"
                                        }
                                        className="mt-0.5"
                                      />
                                    )}
                                  </div>
                                );
                              }

                              // Allow placing chords on hover
                              return (
                                <button
                                  key={word.id}
                                  onClick={() => handleAddChordToLine(line.id, wordIdx)}
                                  className="opacity-0 hover:opacity-100 focus:opacity-100 text-[10px] font-mono text-muted-foreground/40 hover:text-primary transition-opacity"
                                >
                                  +ch
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {/* Lyrics lines */}
                        <div className="lyric-line font-display text-foreground select-text">
                          {line.words.map((word) => (
                            <span key={word.id} className="mr-1.5 hover:text-primary transition-colors cursor-pointer">
                              {word.text}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {musicalDocument.lyrics.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center gap-2">
              <span className="text-sm text-muted-foreground">This song has no lyrics yet.</span>
              <Button size="sm" variant="outline" onClick={handleStartEdit}>
                Add Lyrics
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
