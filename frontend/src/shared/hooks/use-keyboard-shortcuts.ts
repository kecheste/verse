import { useEffect } from "react";

export interface ShortcutConfig {
  key: string;            // e.g. "Space", "KeyM", "ArrowLeft", "z"
  code?: string;          // exact event.code if preferred
  ctrlKey?: boolean;
  metaKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
  preventDefault?: boolean;
  allowInInputs?: boolean;
  handler: (e: KeyboardEvent) => void;
}

/**
 * Registers global keyboard shortcuts.
 * Automatically checks if focus is inside an input/textarea/editable field
 * to prevent intercepting text entry, unless `allowInInputs` is true.
 */
export function useKeyboardShortcuts(shortcuts: ShortcutConfig[], dependencies: any[] = []) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check if target is a text input field
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable ||
          target.getAttribute("role") === "textbox");

      shortcuts.forEach((cfg) => {
        // Match key or code
        const keyMatch = e.key.toLowerCase() === cfg.key.toLowerCase();
        const codeMatch = cfg.code ? e.code === cfg.code : false;

        if (!(keyMatch || codeMatch)) return;

        // Match modifiers
        if (cfg.ctrlKey !== undefined && e.ctrlKey !== cfg.ctrlKey) return;
        if (cfg.metaKey !== undefined && e.metaKey !== cfg.metaKey) return;
        if (cfg.shiftKey !== undefined && e.shiftKey !== cfg.shiftKey) return;
        if (cfg.altKey !== undefined && e.altKey !== cfg.altKey) return;

        // Handle inputs checking
        if (isInput && !cfg.allowInInputs) return;

        if (cfg.preventDefault) {
          e.preventDefault();
        }

        cfg.handler(e);
      });
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, dependencies);
}
