import { create } from "zustand";
import type {
  MusicalDocument,
  Section,
  MusicalNote,
  Chord,
  LyricLine,
  SongAnalysis,
} from "@/music/theory/musical-document";
import { createEmptyMusicalDocument } from "@/music/theory/musical-document";
import type { AutosaveState } from "@/components/music/primitives";

export interface Variation {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  lyrics: string;
  chords: Chord[];
  notes: MusicalNote[];
}

interface CanvasState {
  // Document state
  musicalDocument: MusicalDocument;
  originalDocument: MusicalDocument; // To track changes and comparison

  // Selection states
  selectedNoteIds: string[];
  selectedChordId: string | null;
  selectedSectionId: string | null;
  selectedSyllableId: string | null;
  selectedMeasure: number | null;

  // View modes
  focusMode: boolean;
  performanceMode: boolean;
  theoryMode: boolean;
  activeMode: "lyrics" | "chords" | "melody" | "theory" | "lead-sheet" | "chord-chart" | "song-map";

  // Autosave
  autosaveState: AutosaveState;

  // Variations
  variations: Variation[];
  activeVariationId: string | null; // null means original

  // Undo/Redo history stacks
  undoStack: MusicalDocument[];
  redoStack: MusicalDocument[];

  // Actions
  loadSong: (
    songId: string,
    bpm: number,
    key: string,
    rawLyrics: string,
    rawChords?: Chord[],
    rawNotes?: MusicalNote[],
  ) => void;
  loadMusicalDocument: (doc: MusicalDocument) => void;
  updateDocument: (doc: Partial<MusicalDocument>, skipHistory?: boolean) => void;
  updateLyrics: (rawLyrics: string) => void;
  updateChords: (chords: Chord[]) => void;
  updateNotes: (notes: MusicalNote[]) => void;
  updateAlignments: (alignments: MusicalDocument["alignments"]) => void;
  updateConcept: (concept: MusicalDocument["concept"]) => void;
  transposeSong: (semitones: number) => void;

  // View toggles
  setFocusMode: (enabled: boolean) => void;
  setPerformanceMode: (enabled: boolean) => void;
  setTheoryMode: (enabled: boolean) => void;
  setActiveMode: (
    mode: "lyrics" | "chords" | "melody" | "theory" | "lead-sheet" | "chord-chart" | "song-map",
  ) => void;

  // Selection actions
  setSelectedNoteIds: (ids: string[]) => void;
  setSelectedChordId: (id: string | null) => void;
  setSelectedSectionId: (id: string | null) => void;
  setSelectedSyllableId: (id: string | null) => void;
  setSelectedMeasure: (measure: number | null) => void;
  clearSelection: () => void;

  // Undo / Redo
  pushHistory: (doc: MusicalDocument) => void;
  undo: () => void;
  redo: () => void;

  // Autosave action
  setAutosaveState: (state: AutosaveState) => void;

  // Variations actions
  createVariation: (name: string, description: string) => void;
  selectVariation: (id: string | null) => void;
  applyVariation: (id: string) => void;
  deleteVariation: (id: string) => void;

  // Analysis updates
  updateAnalysis: (analysis: Partial<SongAnalysis>) => void;
}

export const useCanvasStore = create<CanvasState>((set, get) => {
  // Helper to parse structure from text (e.g. [Verse 1] etc)
  const parseSectionsFromLyrics = (
    lyrics: string,
    ppqn: number = 480,
  ): { sections: Section[]; lines: LyricLine[] } => {
    const lines = lyrics.split("\n");
    const sections: Section[] = [];
    const parsedLines: LyricLine[] = [];
    let currentSection: Section | null = null;
    let measureCounter = 1;
    let lineIdx = 0;

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;

      // Section header matching like [Chorus] or [Verse 1]
      const sectionMatch = trimmed.match(/^\[([^\]]+)\]$/);
      if (sectionMatch) {
        if (currentSection) {
          (currentSection as Section).endMeasure = measureCounter;
        }
        const label = sectionMatch[1]!;
        const type = label.toLowerCase().includes("chorus")
          ? "chorus"
          : label.toLowerCase().includes("verse")
            ? "verse"
            : label.toLowerCase().includes("pre")
              ? "pre-chorus"
              : label.toLowerCase().includes("bridge")
                ? "bridge"
                : label.toLowerCase().includes("intro")
                  ? "intro"
                  : label.toLowerCase().includes("outro")
                    ? "outro"
                    : "custom";

        currentSection = {
          id: `sec_${Math.random().toString(36).substring(2, 9)}`,
          type,
          label,
          startMeasure: measureCounter,
          endMeasure: measureCounter + 4, // Default estimate, expanded as lines add
        };
        sections.push(currentSection);
      } else {
        // If no section defined yet, create a default "Intro" or "Verse"
        if (!currentSection) {
          currentSection = {
            id: `sec_${Math.random().toString(36).substring(2, 9)}`,
            type: "custom",
            label: "Intro",
            startMeasure: measureCounter,
            endMeasure: measureCounter + 4,
          };
          sections.push(currentSection);
        }

        // Add line to parsed list
        const words = trimmed.split(/\s+/).map((word, wi) => ({
          id: `${(currentSection as Section).id}-L${lineIdx}-W${wi}`,
          text: word,
          syllables: [
            { id: `${(currentSection as Section).id}-L${lineIdx}-W${wi}-S0`, text: word },
          ],
        }));

        parsedLines.push({
          id: `${(currentSection as Section).id}-L${lineIdx}`,
          sectionId: (currentSection as Section).id,
          lineIndex: lineIdx++,
          words,
          rawText: trimmed,
        });

        // Add to measure counter roughly
        measureCounter += 1;
        (currentSection as Section).endMeasure = measureCounter;
      }
    }

    if (currentSection) {
      (currentSection as Section).endMeasure = measureCounter;
    }

    return { sections, lines: parsedLines };
  };

  return {
    // Initial states
    musicalDocument: createEmptyMusicalDocument("", 120, "C major"),
    originalDocument: createEmptyMusicalDocument("", 120, "C major"),

    selectedNoteIds: [],
    selectedChordId: null,
    selectedSectionId: null,
    selectedSyllableId: null,
    selectedMeasure: null,

    focusMode: false,
    performanceMode: false,
    theoryMode: false,
    activeMode: "lyrics",

    autosaveState: "saved",

    variations: [],
    activeVariationId: null,

    undoStack: [],
    redoStack: [],

    loadSong: (songId, bpm, key, rawLyrics, rawChords = [], rawNotes = []) => {
      const emptyDoc = createEmptyMusicalDocument(songId, bpm, key);
      const { sections, lines } = parseSectionsFromLyrics(rawLyrics, emptyDoc.ppqn);

      // Create measures corresponding to the sections
      const totalMeasures = sections.length > 0 ? sections[sections.length - 1]!.endMeasure : 8;
      const measures = Array.from({ length: totalMeasures }).map((_, i) => ({
        number: i + 1,
        startTick: i * 4 * emptyDoc.ppqn,
        timeSignature: emptyDoc.timeSignature,
        sectionId: sections.find((s) => i + 1 >= s.startMeasure && i + 1 <= s.endMeasure)?.id,
      }));

      // Parse key root and scale
      const keyParts = key.split(" ");
      const root = (keyParts[0] || "C") as any;
      const scale = (keyParts[1] || "major") as any;

      const doc: MusicalDocument = {
        ...emptyDoc,
        keySignature: { root, scale },
        sections,
        measures,
        notes:
          rawNotes.length > 0
            ? rawNotes
            : [
                // Pre-populate some dummy notes so that the canvas has actual music notation to display/play
                {
                  id: "note_1",
                  midi: 60,
                  startTick: 0,
                  durationTicks: 480,
                  measure: 1,
                  beat: 1,
                  velocity: 100,
                },
                {
                  id: "note_2",
                  midi: 64,
                  startTick: 480,
                  durationTicks: 480,
                  measure: 1,
                  beat: 2,
                  velocity: 100,
                },
                {
                  id: "note_3",
                  midi: 67,
                  startTick: 960,
                  durationTicks: 480,
                  measure: 1,
                  beat: 3,
                  velocity: 100,
                },
                {
                  id: "note_4",
                  midi: 72,
                  startTick: 1440,
                  durationTicks: 960,
                  measure: 1,
                  beat: 4,
                  velocity: 100,
                },
                {
                  id: "note_5",
                  midi: 65,
                  startTick: 2400,
                  durationTicks: 480,
                  measure: 2,
                  beat: 1,
                  velocity: 100,
                },
                {
                  id: "note_6",
                  midi: 69,
                  startTick: 2880,
                  durationTicks: 480,
                  measure: 2,
                  beat: 2,
                  velocity: 100,
                },
                {
                  id: "note_7",
                  midi: 72,
                  startTick: 3360,
                  durationTicks: 960,
                  measure: 2,
                  beat: 3,
                  velocity: 100,
                },
              ],
        chords:
          rawChords.length > 0
            ? rawChords
            : [
                // Pre-populate some chords mapped to measures
                { id: "ch_1", root: "C", quality: "major", measure: 1, beat: 1, duration: 4 },
                { id: "ch_2", root: "F", quality: "major", measure: 2, beat: 1, duration: 4 },
                { id: "ch_3", root: "G", quality: "major", measure: 3, beat: 1, duration: 4 },
                { id: "ch_4", root: "A", quality: "minor", measure: 4, beat: 1, duration: 4 },
              ],
        lyrics: lines,
      };

      set({
        musicalDocument: doc,
        originalDocument: doc,
        activeVariationId: null,
        undoStack: [],
        redoStack: [],
        autosaveState: "saved",
      });
    },

    loadMusicalDocument: (doc) => {
      set({
        musicalDocument: doc,
        originalDocument: doc,
        activeVariationId: null,
        undoStack: [],
        redoStack: [],
        autosaveState: "saved",
      });
    },

    updateDocument: (updatedFields, skipHistory = false) => {
      const current = get().musicalDocument;
      const next = { ...current, ...updatedFields } as MusicalDocument;

      if (!skipHistory) {
        get().pushHistory(current);
      }

      set({
        musicalDocument: next,
        autosaveState: "dirty",
      });
    },

    updateLyrics: (rawLyrics) => {
      const current = get().musicalDocument;
      const { sections, lines } = parseSectionsFromLyrics(rawLyrics, current.ppqn);

      get().updateDocument({
        sections: sections.length > 0 ? sections : current.sections,
        lyrics: lines,
      });
    },

    updateChords: (chords) => {
      get().updateDocument({ chords });
    },

    updateNotes: (notes) => {
      get().updateDocument({ notes });
    },

    updateSections: (sections: Section[]) => {
      get().updateDocument({ sections });
    },

    updateAlignments: (alignments) => {
      get().updateDocument({ alignments });
    },

    updateConcept: (concept) => {
      get().updateDocument({ concept });
    },

    transposeSong: (semitones) => {
      const current = get().musicalDocument;

      // We need to transpose the key signature, all notes, and all chords.
      import("@/music/theory").then(({ transposeChromaticNote, transposeNote }) => {
        const nextKey = {
          ...current.keySignature,
          root: transposeChromaticNote(current.keySignature.root, semitones),
        };

        const nextNotes = current.notes.map((n) => ({
          ...n,
          midi: transposeNote(n.midi, semitones),
        }));

        const nextChords = current.chords.map((c) => ({
          ...c,
          root: transposeChromaticNote(c.root, semitones),
          bass: c.bass ? transposeChromaticNote(c.bass, semitones) : undefined,
        }));

        get().updateDocument({
          keySignature: nextKey,
          notes: nextNotes,
          chords: nextChords,
        });
      });
    },

    setFocusMode: (focusMode) => set({ focusMode }),
    setPerformanceMode: (performanceMode) => set({ performanceMode }),
    setTheoryMode: (theoryMode) => set({ theoryMode }),
    setActiveMode: (activeMode) => set({ activeMode }),

    setSelectedNoteIds: (selectedNoteIds) => set({ selectedNoteIds }),
    setSelectedChordId: (selectedChordId) => set({ selectedChordId }),
    setSelectedSectionId: (selectedSectionId) => set({ selectedSectionId }),
    setSelectedSyllableId: (selectedSyllableId) => set({ selectedSyllableId }),
    setSelectedMeasure: (selectedMeasure) => set({ selectedMeasure }),

    clearSelection: () =>
      set({
        selectedNoteIds: [],
        selectedChordId: null,
        selectedSectionId: null,
        selectedSyllableId: null,
        selectedMeasure: null,
      }),

    pushHistory: (doc) => {
      const undoStack = [...get().undoStack, doc];
      // Limit size of undo stack
      if (undoStack.length > 50) undoStack.shift();
      set({
        undoStack,
        redoStack: [], // Clear redo stack on new action
      });
    },

    undo: () => {
      const undoStack = [...get().undoStack];
      const prev = undoStack.pop();
      if (!prev) return;

      const current = get().musicalDocument;
      set({
        musicalDocument: prev,
        undoStack,
        redoStack: [...get().redoStack, current],
        autosaveState: "dirty",
      });
    },

    redo: () => {
      const redoStack = [...get().redoStack];
      const next = redoStack.pop();
      if (!next) return;

      const current = get().musicalDocument;
      set({
        musicalDocument: next,
        redoStack,
        undoStack: [...get().undoStack, current],
        autosaveState: "dirty",
      });
    },

    setAutosaveState: (autosaveState) => set({ autosaveState }),

    // Variation management
    createVariation: (name, description) => {
      const current = get().musicalDocument;
      const newVar: Variation = {
        id: `var_${Math.random().toString(36).substring(2, 9)}`,
        name,
        description,
        createdAt: new Date().toISOString(),
        lyrics: current.lyrics.map((l) => l.rawText).join("\n"),
        chords: [...current.chords],
        notes: [...current.notes],
      };

      set((state) => ({
        variations: [...state.variations, newVar],
        activeVariationId: newVar.id,
      }));
    },

    selectVariation: (id) => {
      const state = get();
      if (id === null) {
        // Revert to original document
        set({
          musicalDocument: state.originalDocument,
          activeVariationId: null,
        });
      } else {
        const variation = state.variations.find((v) => v.id === id);
        if (variation) {
          const adaptedDoc: MusicalDocument = {
            ...state.musicalDocument,
            chords: variation.chords,
            notes: variation.notes,
            // Re-parse lyrics from raw text to structured lines
            ...parseSectionsFromLyrics(variation.lyrics, state.musicalDocument.ppqn),
          };
          set({
            musicalDocument: adaptedDoc,
            activeVariationId: id,
          });
        }
      }
    },

    applyVariation: (id) => {
      const state = get();
      const variation = state.variations.find((v) => v.id === id);
      if (variation) {
        const { sections, lines } = parseSectionsFromLyrics(
          variation.lyrics,
          state.musicalDocument.ppqn,
        );
        const nextDoc: MusicalDocument = {
          ...state.musicalDocument,
          chords: variation.chords,
          notes: variation.notes,
          sections,
          lyrics: lines,
        };

        set({
          originalDocument: nextDoc,
          musicalDocument: nextDoc,
          activeVariationId: null,
          variations: state.variations.filter((v) => v.id !== id),
          autosaveState: "dirty",
        });
      }
    },

    deleteVariation: (id) => {
      set((state) => ({
        variations: state.variations.filter((v) => v.id !== id),
        activeVariationId: state.activeVariationId === id ? null : state.activeVariationId,
        musicalDocument:
          state.activeVariationId === id ? state.originalDocument : state.musicalDocument,
      }));
    },

    updateAnalysis: (updatedAnalysis) => {
      set((state) => ({
        musicalDocument: {
          ...state.musicalDocument,
          analysis: {
            ...state.musicalDocument.analysis,
            ...updatedAnalysis,
          },
        },
      }));
    },
  };
});
