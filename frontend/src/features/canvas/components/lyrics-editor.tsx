/**
 * Verse — Lyrics Editor
 *
 * Dual-mode component:
 *   1. Render mode  — interactive canvas. Each SYLLABLE is clickable.
 *                     Clicking a syllable fires setSelectedSyllableId() which
 *                     triggers the full relational lookup in TheoryPanel.
 *   2. Edit mode    — focused textarea for writing; parses sections on save.
 *
 * Chord symbols are shown above lyrics in chords/melody/theory modes.
 * Prosody conflicts are shown as underline indicators.
 */

import { useState, useRef, useEffect, useCallback } from "react";
import { useCanvasStore } from "../canvas-store";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Edit3, Check, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ChordSymbol, ScaleDegree } from "@/components/music/primitives";
import { parseKey, buildChord, analyseChord } from "@/music/theory";
import {
  computeWordStress,
  evaluateProsodyMatch,
  beatStrength,
} from "@/features/lyrics/lib/prosody";
import { cn } from "@/lib/utils";
import type { LyricWord, Syllable } from "@/music/theory/musical-document";

// ─────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────

/** Split a word's text into individual Syllable objects with computed stress */
function enrichWordWithStress(
  word: LyricWord,
): Array<Syllable & { stress: "primary" | "secondary" | "unstressed" }> {
  const stressPattern = computeWordStress(word.text);
  return word.syllables.map((syl, i) => ({
    ...syl,
    stress: stressPattern.syllables[i]?.stress ?? "unstressed",
  }));
}

// ─────────────────────────────────────────────────────────
// SYLLABLE CHIP — the clickable unit
// ─────────────────────────────────────────────────────────

interface SyllableChipProps {
  syllable: Syllable & { stress: "primary" | "secondary" | "unstressed" };
  isSelected: boolean;
  hasAlignment: boolean;
  prosodyConflict: boolean;
  onClick: () => void;
  isLastInWord: boolean;
}

function SyllableChip({
  syllable,
  isSelected,
  hasAlignment,
  prosodyConflict,
  onClick,
  isLastInWord,
}: SyllableChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Syllable: ${syllable.text}${hasAlignment ? " (aligned to note)" : ""}`}
      aria-pressed={isSelected}
      className={cn(
        // Base
        "inline-block font-display text-base leading-none rounded-sm",
        "transition-all duration-100 cursor-pointer select-none",
        "px-0.5 py-0.5",
        // Selection ring
        isSelected && "bg-primary/15 text-primary ring-1 ring-primary/50",
        // Default
        !isSelected && "hover:bg-accent/40 hover:text-primary text-foreground",
        // Prosody underline indicators
        !isSelected &&
          prosodyConflict &&
          "underline decoration-warning decoration-wavy underline-offset-2",
        // Alignment dot indicator
        hasAlignment && !isSelected && "border-b border-primary/40",
      )}
    >
      {syllable.text}
      {/* No space after syllable if mid-word — handled by the word container */}
    </button>
  );
}

// ─────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────

export function LyricsEditor() {
  const {
    musicalDocument,
    activeMode,
    theoryMode,
    selectedChordId,
    selectedSyllableId,
    setSelectedChordId,
    setSelectedSyllableId,
    clearSelection,
    updateLyrics,
    updateChords,
  } = useCanvasStore();

  const [isEditing, setIsEditing] = useState(false);
  const [textValue, setTextValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [rhymesList, setRhymesList] = useState<any[]>([]);
  const [rhymesLoading, setRhymesLoading] = useState(false);

  const handleSearchRhymes = async (word: string) => {
    if (!word.trim()) return;
    setRhymesLoading(true);
    try {
      const res = await fetch(`https://api.datamuse.com/words?rel_rhy=${encodeURIComponent(word)}`);
      const data = await res.json();
      setRhymesList(data.slice(0, 24));
    } catch (e) {
      console.error(e);
    } finally {
      setRhymesLoading(false);
    }
  };

  // ── Edit mode helpers ──────────────────────────────────

  const getRawText = useCallback(() => {
    const { lyrics, sections } = musicalDocument;
    if (sections.length === 0) return lyrics.map((l) => l.rawText).join("\n");

    let out = "";
    sections.forEach((sec) => {
      out += `[${sec.label}]\n`;
      lyrics
        .filter((l) => l.sectionId === sec.id)
        .forEach((l) => {
          out += `${l.rawText}\n`;
        });
      out += "\n";
    });
    return out.trim();
  }, [musicalDocument]);

  const handleStartEdit = () => {
    setTextValue(getRawText());
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    updateLyrics(textValue);
    setIsEditing(false);
  };

  // Save with Cmd/Ctrl+S
  useEffect(() => {
    if (!isEditing) return;
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        handleSaveEdit();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isEditing, textValue]);

  useEffect(() => {
    if (isEditing && textareaRef.current) textareaRef.current.focus();
  }, [isEditing]);

  // ── Theory helpers ─────────────────────────────────────

  const parsedKey = parseKey(
    `${musicalDocument.keySignature?.root ?? "C"} ${musicalDocument.keySignature?.scale ?? "major"}`,
  );

  // Chord click
  const handleChordClick = (chordId: string) => {
    clearSelection();
    setSelectedChordId(selectedChordId === chordId ? null : chordId);
  };

  // Syllable click → the core Phase 1 interaction
  const handleSyllableClick = (syllableId: string) => {
    clearSelection();
    setSelectedSyllableId(selectedSyllableId === syllableId ? null : syllableId);
  };

  // ── RENDER ─────────────────────────────────────────────

  return (
    <div className="surface-panel p-5 h-full min-h-0 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border pb-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          {activeMode === "lyrics" && "Lyrics"}
          {activeMode === "chords" && "Lyrics + Chords"}
          {activeMode === "melody" && "Melody"}
          {activeMode === "theory" && "Theory Overlay"}
        </h2>
        <div className="flex items-center gap-2">
          {isEditing ? (
            <Button size="sm" onClick={handleSaveEdit} className="gap-1.5">
              <Check className="size-3.5" />
              Done
            </Button>
          ) : (
            <Button size="sm" variant="outline" onClick={handleStartEdit} className="gap-1.5">
              <Edit3 className="size-3.5" />
              Write
            </Button>
          )}
        </div>
      </div>

      {/* Edit mode */}
      {isEditing ? (
        <div className="flex-1 flex flex-col gap-3 min-h-0">
          <Textarea
            ref={textareaRef}
            value={textValue}
            onChange={(e) => setTextValue(e.target.value)}
            className="flex-1 min-h-0 resize-none font-mono text-sm leading-7 p-4 bg-background/50 border-border/50 rounded-xl"
            placeholder={
              "Type your lyrics here.\n\nUse [Section Name] headers like [Verse 1] or [Chorus] to define structure.\n\nExample:\n\n[Verse 1]\nI waited for you in the rain\n\n[Chorus]\nCome back to me"
            }
            spellCheck
          />

          {/* Integrated Rhymes Finder */}
          <div className="border border-border/40 p-4 rounded-xl bg-accent/5 space-y-3 shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <Sparkles className="size-3.5 text-primary" /> Integrated Rhymes Lookup
              </span>
            </div>
            <div className="flex gap-2">
              <Input
                id="rhyme-input"
                placeholder="Type a word (e.g. rain, blue)..."
                className="h-8 text-xs rounded-lg bg-background/50 border-border/50"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleSearchRhymes((e.target as HTMLInputElement).value);
                  }
                }}
              />
              <Button
                type="button"
                size="sm"
                className="h-8 text-xs rounded-lg px-4"
                onClick={() => {
                  const val = (document.getElementById("rhyme-input") as HTMLInputElement)?.value;
                  handleSearchRhymes(val);
                }}
              >
                Find
              </Button>
            </div>
            {rhymesLoading && <div className="text-[11px] text-muted-foreground animate-pulse">Searching rhymes...</div>}
            {rhymesList.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-[10px] font-semibold text-muted-foreground uppercase">Matches:</span>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
                  {rhymesList.map((r: any, idx: number) => (
                    <button
                      key={idx}
                      type="button"
                      className="text-[11px] font-mono bg-background hover:bg-primary/10 border border-border/60 hover:border-primary hover:text-primary px-2 py-0.5 rounded cursor-pointer transition-all focus:outline-none"
                      onClick={() => {
                        setTextValue((prev) => prev + " " + r.word);
                      }}
                      title="Click to insert"
                    >
                      {r.word}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <p className="text-[11px] text-muted-foreground/50">
            * Changes are saved instantly when you click Done.
          </p>
        </div>
      ) : (
        /* Render mode */
        <div className="flex-1 space-y-8 overflow-y-auto pr-1" onClick={() => clearSelection()}>
          {musicalDocument.sections.map((section) => {
            const sectionLines = musicalDocument.lyrics.filter((l) => l.sectionId === section.id);

            return (
              <div
                key={section.id}
                className="space-y-4 border-l-2 border-border pl-4 hover:border-primary/30 transition-colors"
              >
                {/* Section label */}
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-[11px] uppercase tracking-widest font-semibold text-primary">
                    {section.label}
                  </span>
                  <span className="text-[10px] text-muted-foreground/40 font-mono">
                    m.{section.startMeasure}–{section.endMeasure}
                  </span>
                </div>

                {/* Lines */}
                <div className="space-y-5">
                  {sectionLines.map((line) => (
                    <div key={line.id} className="space-y-1" onClick={(e) => e.stopPropagation()}>
                      {/* Chord row (shown in chords / melody / theory modes) */}
                      {activeMode !== "lyrics" && (
                        <div className="flex flex-wrap gap-x-3 gap-y-1 items-end min-h-6 mb-1">
                          {line.words.map((word, wordIdx) => {
                            const matchedChord = musicalDocument.chords.find(
                              (c) =>
                                c.measure === section.startMeasure &&
                                c.beat === Math.min(wordIdx + 1, 4),
                            );

                            if (!matchedChord) {
                              return (
                                <span
                                  key={word.id}
                                  className="text-[10px] text-transparent select-none"
                                >
                                  {word.text}
                                </span>
                              );
                            }

                            const chordAnalysis = parsedKey
                              ? analyseChord(
                                  buildChord(matchedChord.root, matchedChord.quality),
                                  parsedKey,
                                )
                              : null;

                            return (
                              <div
                                key={matchedChord.id}
                                className="flex flex-col items-start gap-0.5"
                              >
                                <ChordSymbol
                                  root={matchedChord.root}
                                  quality={matchedChord.quality}
                                  selected={selectedChordId === matchedChord.id}
                                  onClick={() => handleChordClick(matchedChord.id)}
                                />
                                {theoryMode && chordAnalysis && (
                                  <ScaleDegree
                                    degree={chordAnalysis.degree}
                                    quality={
                                      matchedChord.quality.includes("minor") ? "minor" : "major"
                                    }
                                  />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Lyric syllable row */}
                      <div
                        className="lyric-line flex flex-wrap items-baseline leading-relaxed gap-x-2"
                        role="group"
                        aria-label={`Lyric line: ${line.rawText}`}
                      >
                        <span
                          className="text-[9px] font-mono font-bold text-muted-foreground/45 bg-accent/40 px-1.5 py-0.5 rounded select-none shrink-0"
                          title="Syllables in line"
                        >
                          {line.words.reduce((sum, w) => sum + (w.syllables?.length || 0), 0)}
                        </span>
                        {line.words.map((word, wIdx) => {
                          const enriched = enrichWordWithStress(word);

                          return (
                            <span
                              key={word.id}
                              className="inline-flex items-baseline mr-2"
                              aria-label={word.text}
                            >
                              {enriched.map((syllable, sIdx) => {
                                const alignment = musicalDocument.alignments.find(
                                  (a) => a.syllableId === syllable.id,
                                );
                                const hasAlignment = !!alignment;

                                // Compute prosody conflict if aligned
                                let prosodyConflict = false;
                                if (hasAlignment) {
                                  const noteId = alignment.noteIds[0];
                                  const note = musicalDocument.notes.find((n) => n.id === noteId);
                                  if (note) {
                                    const bStr = beatStrength(
                                      note.beat,
                                      musicalDocument.timeSignature.numerator,
                                    );
                                    const { matchLevel } = evaluateProsodyMatch(
                                      syllable.stress,
                                      note.beat,
                                    );
                                    prosodyConflict = matchLevel === "mismatch";
                                  }
                                }

                                return (
                                  <SyllableChip
                                    key={syllable.id}
                                    syllable={syllable}
                                    isSelected={selectedSyllableId === syllable.id}
                                    hasAlignment={hasAlignment}
                                    prosodyConflict={prosodyConflict}
                                    isLastInWord={sIdx === enriched.length - 1}
                                    onClick={() => handleSyllableClick(syllable.id)}
                                  />
                                );
                              })}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {musicalDocument.lyrics.length === 0 && (
            <div className="flex flex-col items-center justify-center py-24 text-center gap-3">
              <p className="text-sm text-muted-foreground">No lyrics yet.</p>
              <Button size="sm" variant="outline" onClick={handleStartEdit}>
                Write lyrics
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
