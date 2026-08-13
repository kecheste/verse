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
} from "@/music/theory/musical-document";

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

export type RendererBackend = "stub" | "vexflow" | "verovio" | "abcjs";

let _activeBackend: RendererBackend = "stub";

export function setRendererBackend(backend: RendererBackend): void {
  _activeBackend = backend;
}

export function createRenderer(): NotationRenderer {
  switch (_activeBackend) {
    case "stub":
    default:
      return createStubRenderer();
    // case "vexflow":
    //   return createVexFlowRenderer();
  }
}
