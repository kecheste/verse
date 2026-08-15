/**
 * Verse — Notation Renderer Abstraction
 *
 * Keeps VexFlow / Verovio / ABCJS APIs from leaking into application code.
 * Components talk to this interface only — never to a renderer directly.
 *
 * Current implementation: stub (no renderer installed yet).
 * Replace the body of `createVexFlowRenderer` when a library is chosen.
 */

import type {
  MusicalNote,
  Measure,
  TimeSignature,
  KeySignature,
  Chord,
} from "@/music/theory/musical-document";
import abcjs from "abcjs";
import { midiToNote } from "@/music/theory";

export interface NotationRenderOptions {
  width?: number;
  height?: number;
  scale?: number; /* zoom factor, 1.0 = 100% */
  showLyrics?: boolean;
  showChords?: boolean;
  selectedNoteIds?: string[];
}

export interface NotationRenderer {
  /** Render or re-render notation into the given container element */
  render(
    container: HTMLElement,
    notes: MusicalNote[],
    measures: Measure[],
    key: KeySignature,
    time: TimeSignature,
    chords: Chord[],
    options?: NotationRenderOptions,
  ): void;

  /** Update only the selection highlight without full re-render */
  updateSelection(selectedNoteIds: string[]): void;

  /** Synchronise the playhead to a specific tick */
  updatePlayhead(tick: number): void;

  /** Resize the canvas — call on container resize */
  resize(width: number, height: number): void;

  /** Destroy the renderer and release resources */
  destroy(): void;
}

/** Transforms backend/external music data into the MusicalDocument model */
export interface NotationDocumentAdapter<TInput> {
  adapt(input: TInput): {
    notes: MusicalNote[];
    measures: Measure[];
    key: KeySignature;
    time: TimeSignature;
  };
}

/**
 * A no-op renderer used until a real notation library is integrated.
 * Renders a placeholder message in the container so the UI remains
 * functional and the integration point is clear.
 */
export function createStubRenderer(): NotationRenderer {
  let _container: HTMLElement | null = null;

  return {
    render(container) {
      _container = container;
      container.innerHTML = "";
      const placeholder = document.createElement("div");
      placeholder.style.cssText = [
        "display: flex",
        "align-items: center",
        "justify-content: center",
        "height: 100%",
        "min-height: 120px",
        "font-family: 'IBM Plex Mono', monospace",
        "font-size: 11px",
        "letter-spacing: 0.05em",
        "text-transform: uppercase",
        "color: var(--color-muted-foreground)",
        "opacity: 0.5",
        "user-select: none",
        "pointer-events: none",
      ].join(";");
      placeholder.textContent = "Notation · attach renderer";
      container.appendChild(placeholder);
    },
    updateSelection(_ids) {
      /* no-op */
    },
    updatePlayhead(_tick) {
      /* no-op */
    },
    resize(_w, _h) {
      /* no-op */
    },
    destroy() {
      if (_container) _container.innerHTML = "";
      _container = null;
    },
  };
}

/**
 * abcjs Renderer Implementation
 */
export function createAbcjsRenderer(): NotationRenderer {
  let _container: HTMLElement | null = null;
  let _visualObj: abcjs.TuneObjectArray | null = null;

  return {
    render(container, notes, measures, key, time, chords, options) {
      _container = container;
      container.innerHTML = "";

      // 1. Build ABC String Header
      // M: Meter
      // L: Unit note length (we'll use 1/4 as base)
      // K: Key
      let abc = `X:1\n`;
      abc += `M:${time.numerator}/${time.denominator}\n`;
      abc += `L:1/4\n`;
      abc += `K:${key.root}${key.scale.includes("minor") ? "m" : ""}\n`;

      // 2. Build Notes and Measures
      const maxMeasure = measures.length > 0 ? Math.max(...measures.map((m) => m.number)) : 0;

      for (let m = 1; m <= maxMeasure; m++) {
        const measureNotes = notes
          .filter((n) => n.measure === m)
          .sort((a, b) => a.startTick - b.startTick);
        const measureChords = chords.filter((c) => c.measure === m).sort((a, b) => a.beat - b.beat);

        let currentBeat = 1;

        // Very basic mapping for Phase 2: just placing notes and chords sequentially
        // A robust ABC generator would handle rests and exact tick timing.

        // Add chords and notes
        for (const chord of measureChords) {
          abc += `"${chord.root}${chord.quality === "minor" ? "m" : ""}" `;
        }

        for (const note of measureNotes) {
          const { note: pitch, octave, isAccidental } = midiToNote(note.midi);

          // ABC pitch mapping:
          // C4 (Middle C) = C
          // C5 = c
          // C3 = C,
          let abcPitch = pitch.toUpperCase();
          if (octave >= 5) {
            abcPitch = pitch.toLowerCase();
            for (let o = 5; o < octave; o++) abcPitch += "'";
          } else if (octave < 4) {
            for (let o = octave; o < 4; o++) abcPitch += ",";
          }

          if (isAccidental) {
            if (pitch.includes("#")) abcPitch = "^" + abcPitch.replace("#", "");
            else if (pitch.includes("b")) abcPitch = "_" + abcPitch.replace("b", "");
          }

          // Duration mapping (relative to L:1/4)
          // 480 ticks = quarter note = 1
          const durationRatio = note.durationTicks / 480;
          let abcDur = "";
          if (durationRatio !== 1) {
            if (durationRatio === 0.5) abcDur = "/2";
            else if (durationRatio === 2) abcDur = "2";
            else if (durationRatio === 4) abcDur = "4";
            else abcDur = durationRatio.toString(); // Fallback
          }

          abc += `${abcPitch}${abcDur} `;
        }

        abc += "| "; // Barline
        if (m % 4 === 0) abc += "\n";
      }

      // 3. Render
      _visualObj = abcjs.renderAbc(container, abc, {
        responsive: "resize",
        scale: options?.scale || 1.2,
        add_classes: true, // Enables CSS styling of SVG elements
      });
    },

    updateSelection(selectedNoteIds) {
      // abcjs selection highlight requires traversing the SVG DOM using the classes it added
      // For phase 2, we leave this as a stub since we need the DOM mapping.
    },

    updatePlayhead(tick) {},

    resize(width, height) {},

    destroy() {
      if (_container) _container.innerHTML = "";
      _container = null;
      _visualObj = null;
    },
  };
}

export type RendererBackend = "stub" | "vexflow" | "verovio" | "abcjs";

let _activeBackend: RendererBackend = "abcjs";

export function setRendererBackend(backend: RendererBackend): void {
  _activeBackend = backend;
}

export function createRenderer(): NotationRenderer {
  switch (_activeBackend) {
    case "abcjs":
      return createAbcjsRenderer();
    case "stub":
    default:
      return createStubRenderer();
  }
}
